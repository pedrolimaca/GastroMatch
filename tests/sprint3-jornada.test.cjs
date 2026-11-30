/* Testa os três perfis, cadastrando dados em uma instância SQLite descartável. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const Demo = require('../js/demo.js');
const origin = new URL(process.env.GM_TEST_URL || 'http://127.0.0.1:3951');
assert.ok(['localhost','127.0.0.1'].includes(origin.hostname), 'Use uma instância descartável em loopback.');
const stamp = Date.now();
const restaurantEmail = 'restaurante-'+stamp+'@example.test';
const buyerEmail = 'comprador-'+stamp+'@example.test';
const password = 'JornadaQA123';
const screenshots = process.env.GM_TEST_EVIDENCE;
async function save(page, name){
  if(!screenshots) return;
  fs.mkdirSync(screenshots,{recursive:true});
  await page.screenshot({path:path.join(screenshots,name),animations:'disabled'});
}
const pageURL = (section, demo = false) => new URL('/'+(demo ? '?demo=1' : '')+'#'+section,origin).href;
async function open(page, section, demo = false){
  await page.goto(pageURL(section,demo),{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => document.querySelector('#content')?.classList.contains('page-in'));
}
async function login(page, email, pass){
  await page.locator('#loginEmail').fill(email);
  await page.locator('#loginPass').fill(pass);
  await page.locator('#loginBtn').click();
  await page.locator('#authArea .userchip').waitFor({state:'attached'});
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_BIN || undefined,args:['--no-sandbox']});
  const errors = [];
  async function newPage(){
    const page = await browser.newPage({viewport:{width:1280,height:900}});
    page.setDefaultTimeout(10000);
    page.on('pageerror',e => { errors.push(e.message); console.error(e.stack); });
    await page.route('https://www.youtube-nocookie.com/embed/**',route =>
      route.fulfill({body:'<!doctype html><title>Destino do YouTube em verificação</title>',contentType:'text/html'}));
    return page;
  }
  try{
    const chef = await newPage();
    await open(chef,'register-criador');
    await chef.locator('#regTipo').selectOption('restaurante');
    await chef.locator('#regCName').fill(Demo.restaurant.name);
    await chef.locator('#regCEmail').fill(restaurantEmail);
    await chef.locator('#regCPass').fill(password);
    await chef.locator('#regCRadius').fill('5');
    await chef.locator('#regCDoc').setInputFiles({name:'comprovante-ficticio.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n% Referência fictícia')});
    await chef.locator('#regCSanit').check();
    await chef.getByRole('button',{name:'Enviar cadastro para curadoria'}).click();
    await chef.getByText('PENDENTE DE VALIDAÇÃO',{exact:true}).waitFor();
    assert.equal(await chef.getByRole('button',{name:'Nova receita'}).count(),0);
    await save(chef,'01-restaurante-pendente.png');

    const admin = await newPage();
    await open(admin,'admin');
    await admin.getByRole('button',{name:'Ir para o login'}).click();
    await login(admin,'admin@gastromatch.com','admin123');
    const row = admin.locator('#admin-root tr').filter({hasText:restaurantEmail});
    await row.getByText('aprovar',{exact:true}).click();
    await row.getByText('APROVADO',{exact:true}).waitFor();
    await chef.reload({waitUntil:'domcontentloaded'});
    await chef.getByText('APROVADO',{exact:true}).waitFor();
    console.log('PASS  Restaurante cadastrado com dados fictícios, bloqueado enquanto pendente e aprovado pelo administrador.');

    const ids = [];
    for(const recipe of Demo.recipes){
      await chef.locator('#dash-root .tabs-bar').getByText('Receitas',{exact:true}).click();
      await chef.getByRole('button',{name:'Nova receita'}).click();
      for(const [field,value] of Object.entries({
        nrTitle:recipe.name,nrDesc:recipe.desc,nrTempo:String(recipe.minutes),nrPreco:String(recipe.price),
        nrIng:recipe.ingredientes,nrPassos:recipe.instrucoes,nrVideo:recipe.video
      })) await chef.locator('#'+field).fill(value);
      await chef.locator('#nrCategoria').selectOption(recipe.categoria);
      await chef.locator('#nrRestricao').selectOption(recipe.restricao);
      if(recipe.kitPrice){
        await chef.locator('#nrKit').fill(String(recipe.kitPrice));
        await chef.locator('#nrKitPortions').fill(recipe.kitPortions);
        await chef.locator('#nrKitGuide').fill(recipe.kitGuide);
      }
      await chef.getByRole('button',{name:'Testar videoaula'}).click();
      const videoId = new URL(recipe.video).searchParams.get('v');
      assert.equal(await chef.locator('#nrVideoPreview iframe').getAttribute('src'),'https://www.youtube-nocookie.com/embed/'+videoId);
      await chef.getByRole('button',{name:'Publicar',exact:true}).press('Enter');
      const recipeRow = chef.locator('#dash-root tr').filter({hasText:recipe.name});
      const formError = chef.locator('#nrError .field-error');
      await recipeRow.getByText('PUBLICADA',{exact:true}).or(formError).first().waitFor().catch(async error => {
        console.error('Tela ao publicar:', chef.url(), await chef.locator('#content').innerText());
        throw error;
      });
      if(await formError.isVisible()) assert.fail(await formError.textContent());
      await recipeRow.getByText('ver',{exact:true}).click();
      await chef.getByRole('heading',{name:recipe.name,exact:true}).waitFor();
      ids.push(new URL(chef.url()).hash.split('/')[1]);
      await open(chef,'dashboard');
    }
    await chef.locator('#dash-root .tabs-bar').getByText('Receitas',{exact:true}).click();
    await save(chef,'02-tres-receitas.png');
    console.log('PASS  Três receitas publicadas com ingredientes, preparo e URLs oficiais do YouTube. Incorporação testada com destino simulado.');

    const buyer = await newPage();
    await open(buyer,'recipe/'+ids[0]);
    await buyer.getByRole('button',{name:'Vídeo',exact:true}).click();
    await buyer.getByText('Videoaula exclusiva',{exact:true}).waitFor();
    await buyer.locator('.purchase-panel').getByRole('button',{name:'R$ 24,90',exact:true}).click();
    await buyer.locator('#content .auth-switch').getByText('Criar conta',{exact:true}).click();
    await buyer.getByText('Cozinheiro Amador',{exact:true}).click();
    await buyer.locator('#regName').fill('Cozinheiro de demonstração');
    await buyer.locator('#regEmail').fill(buyerEmail);
    await buyer.locator('#regPass').fill(password);
    await buyer.locator('#content').getByRole('button',{name:'Criar conta',exact:true}).click();
    const payment = buyer.locator('#payBox');
    await payment.getByText('Nenhum valor será cobrado.',{exact:true}).waitFor();
    assert.ok(buyer.url().endsWith('#recipe/'+ids[0]));
    await payment.getByRole('button',{name:'Cartão',exact:true}).click();
    await payment.locator('#payCardScenario').selectOption('refused');
    await payment.getByRole('button',{name:'Simular pagamento',exact:true}).click();
    await payment.getByText(/Erro 402/).waitFor();
    await save(buyer,'03-cartao-recusado.png');
    assert.equal(await buyer.locator('.unlocked-recipe-body').count(),0);

    await payment.getByRole('button',{name:'Pix',exact:true}).click();
    await payment.locator('#payCupom').fill('GASTRO10');
    await payment.getByRole('button',{name:'Simular pagamento',exact:true}).click();
    await payment.getByText(/Clique em Aplicar/).waitFor();
    await payment.getByRole('button',{name:'Aplicar',exact:true}).click();
    assert.equal(await payment.locator('.total-row b').textContent(),'R$ 22,41');
    await save(buyer,'04-pix-com-cupom.png');
    await payment.getByRole('button',{name:'Simular pagamento',exact:true}).click();
    await buyer.locator('.unlocked-recipe-body').waitFor();
    await buyer.getByRole('button',{name:'Vídeo',exact:true}).click();
    assert.equal(await buyer.locator('[data-p="video"] iframe').getAttribute('src'),'https://www.youtube-nocookie.com/embed/P43TRvriTOo');
    console.log('PASS  Visitante se cadastra, volta à receita, simula cartão recusado e libera aula por Pix de R$ 22,41 com GASTRO10.');

    await open(buyer,'recipe/'+ids[1]);
    await buyer.locator('.purchase-panel').getByRole('button',{name:/29.*simulação/}).click();
    await payment.getByRole('button',{name:'Cartão',exact:true}).click();
    await payment.locator('#payCardScenario').selectOption('approved');
    await payment.getByRole('button',{name:'Simular pagamento',exact:true}).click();
    await buyer.locator('.unlocked-recipe-body').waitFor();
    await open(buyer,'recipe/'+ids[2]);
    await buyer.locator('.unlocked-recipe-body').waitFor();
    await open(buyer,'checkout/'+ids[0]);
    await buyer.locator('[data-pickup]').click();
    await buyer.locator('#terms').check();
    await buyer.locator('#kitBuyBtn').click();
    await payment.getByRole('button',{name:'Simular pagamento',exact:true}).click();
    await buyer.waitForURL('**/#community');
    await open(buyer,'profile');
    await buyer.getByText(/Aproveitamento: Separe as folhas/).waitFor();
    await save(buyer,'05-historico-comprador.png');
    await open(chef,'dashboard');
    await chef.locator('#dash-root').getByText('Pedidos de kit',{exact:true}).click();
    const order = chef.locator('#dash-root tr').filter({hasText:'Cozinheiro de demonstração'});
    const update = chef.waitForResponse(response => response.request().method() === 'PATCH' && new URL(response.url()).pathname.startsWith('/api/orders/'));
    await order.locator('select').selectOption('CONFIRMADO');
    const updated = await update;
    assert.ok(updated.ok());
    assert.equal((await updated.json()).order.status,'CONFIRMADO');
    console.log('PASS  Cartão aprovado libera a assinatura. Kit é pedido por Pix, consta no perfil e o restaurante confirma a retirada.');

    const demo = await newPage();
    const calls = [];
    demo.on('request',req => {if(/\/rest\/v1|\/auth\/v1|\/api\//.test(req.url())) calls.push(req.url());});
    await open(demo,'chef/cozinha-da-vila',true);
    for(const recipe of Demo.recipes) await demo.getByText(recipe.name,{exact:true}).first().waitFor();
    assert.equal(await demo.evaluate(()=>API.mode()),'local');
    assert.deepEqual(calls,[]);
    await save(demo,'06-cardapio-demo.png');
    console.log('PASS  Cardápio de demonstração já vem pronto e não envia dados ao Supabase ou ao SQLite.');
    assert.deepEqual(errors,[]);
  }finally{ await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
