const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const fmtErr = e => '<div class="field-error">' + esc(e.message || 'Erro inesperado.') + '</div>';
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const KIND_LABEL = { amador:'Cozinheiro', criador:'Criador', admin:'Administrador' };
let D = null, dashTab = 'visao', editingId = null, nrImg = '', adminData = null, adminTab = 'cur', payCtx = null, payMetodo = 'pix', payCupom = '', payCardScenario = 'approved';
window.draftRecipes = [];

async function loadSession(){
  const me = await API.get('/me');
  currentUser = me.user ? { ...me.user, creator: me.creator, orders: me.orders || [], tx: me.tx || [] } : null;
  unlockedRecipes.clear(); (me.access || []).forEach(i => unlockedRecipes.add(i));
  subscribedChefs.clear(); (me.subs || []).forEach(i => subscribedChefs.add(i));
  renderAuthArea();
}
function ensureChef(id, name, raio){
  if(!chefs[id]) chefs[id] = { name:esc(name), person:esc(name), initial:(name || '?').charAt(0).toUpperCase(), city:'Localização não cadastrada', radius:raio + ' km',
    stats:{ receitas:0, alunos:0, avaliacao:0 }, bio:'Perfil aprovado pela curadoria do GastroMatch.', cover: IMG.kitchen };
  else chefs[id].radius = raio + ' km';
  if(id === Demo.restaurant.chefId){
    Object.assign(chefs[id], { city:Demo.restaurant.city, bio:Demo.restaurant.bio, cover:Demo.restaurant.cover });
  }
}
function toFrontRecipe(r, fromCatalog = false){
  const kit = r.ingredientes && r.ingredientes.length ? r.ingredientes.map(i => [esc(i), '']) : [['Ingredientes a definir', '']];
  return { id:r.id, custom:true, name:esc(r.name), chef:r.chefId, time:esc(r.time), minutes:r.minutes, difficulty:'média', portions:'2 pessoas', price:r.price,
    cat:r.categoria || 'alta', rating:0, reviews:0, kitPrice:r.kitPrice || 0, kitsLeft:5, img:r.img || IMG.risoto, hasVideo:r.hasVideo ?? !!r.video, legacyVideo:fromCatalog && r.hasVideo === undefined ? r.video : '', restricao:r.restricao, kit, kitPortions:r.kitPortions, kitGuide:r.kitGuide, videoCredit:r.videoCredit,
    instrucoes: r.instrucoes && r.instrucoes.length ? r.instrucoes.map(esc) : [esc(r.desc) || 'Modo de preparo em edição.'],
    testi:{ quote:'Em breve as primeiras avaliações.', name:'GastroMatch' }, status:r.status };
}
let deliveryCoordinatesAvailable = false;
async function loadCatalog(){
  const d = await API.get('/recipes');
  deliveryCoordinatesAvailable = API.mode() !== 'supabase' || d.deliveryCoordinates === true;
  for(let i = recipes.length - 1; i >= 0; i--) if(recipes[i].custom) recipes.splice(i, 1);
  d.creators.forEach(c => {
    ensureChef(c.chefId, c.name, c.raio);
    chefs[c.chefId].coords = c.coords;
    chefs[c.chefId].addressCity = c.city;
  });
  d.recipes.forEach(r => recipes.push(toFrontRecipe(r, true)));
  const posts = (await API.get('/posts')).posts;
  communityPosts.length = 0; communityPosts.push(...posts);
}
async function bootstrap(){
  try{
    await API.init();
    const results = await Promise.allSettled([loadSession(), loadCatalog()]);
    if(results.some(result => result.status === 'rejected')) showToast('Alguns dados estão indisponíveis. Recarregue para tentar novamente.');
  }catch(e){ showToast('Não foi possível iniciar a conexão. Recarregue para tentar novamente.'); }
  render();
}
const ownsRecipe = r => !!currentUser && (currentUser.kind === 'admin' || (currentUser.creator && currentUser.creator.chefId === r.chef));
const landingFor = k => k === 'admin' ? 'admin' : k === 'criador' ? 'dashboard' : 'home';

function renderAuthArea(){
  const area = document.getElementById('authArea'), dr = document.getElementById('drawerAuthArea');
  if(currentUser){
    const k = currentUser.kind, panel = k === 'admin' ? 'admin' : k === 'criador' ? 'dashboard' : '';
    const panelLabel = k === 'admin' ? 'Administração' : 'Meu painel';
    if(area) area.innerHTML = `<div class="userchip" role="button" tabindex="0" onclick="goToTab('profile')" onkeydown="if(event.key==='Enter')goToTab('profile')" title="Meu perfil - ${esc(currentUser.email)}"><span class="av">${esc(currentUser.name.charAt(0).toUpperCase())}</span><span>${esc(currentUser.name.split(' ')[0])} <small class="role-tag">${KIND_LABEL[k]}</small></span></div>${panel ? `<button class="nav-btn-ghost panel-btn" style="display:inline-block" onclick="goToTab('${panel}')">${panelLabel}</button>` : ''}<button class="nav-btn-ghost logout-btn" style="display:inline-block" onclick="logout()">Sair</button>`;
    if(dr) dr.innerHTML = `<button class="ghost" onclick="closeDrawer(); goToTab('profile')">Meu perfil</button>${panel ? `<button class="ghost" onclick="closeDrawer(); goToTab('${panel}')">${panelLabel}</button>` : ''}<button class="primary" onclick="closeDrawer(); logout()">Sair</button>`;
  } else {
    if(area) area.innerHTML = `<button class="nav-btn-ghost" style="display:inline-block" onclick="goToTab('login')">Entrar</button><button class="nav-btn-solid" style="display:inline-block" onclick="goToTab('register-choice')">Criar conta</button>`;
    if(dr) dr.innerHTML = `<button class="ghost" onclick="closeDrawer(); goToTab('login')">Entrar</button><button class="primary" onclick="closeDrawer(); goToTab('register-choice')">Criar conta</button>`;
  }
}
async function logout(){ resetNearby(); kitLocation = null; kitLookup++; try{ await API.post('/auth/logout'); }catch(e){} currentUser = null; unlockedRecipes.clear(); subscribedChefs.clear(); D = null; window.draftRecipes = []; adminData = null; renderAuthArea(); showToast('Você saiu da sua conta.'); goToTab('home'); }

function localModeMessage(){
  return API.mode() === 'local'
    ? '<p class="alert-box" role="status">Modo demonstração. Os dados ficam neste navegador. Use uma conta de teste.</p>' : '';
}
function passwordField(id, placeholder, login = false){
  return `<div class="field">
    <label for="${id}">Senha</label>
    <div class="password-field">
      <input id="${id}" type="password" autocomplete="${login ? 'current-password' : 'new-password'}"
        placeholder="${placeholder}" ${login ? "onkeydown=\"if(event.key==='Enter')doLogin()\"" : ''}>
      <button type="button" class="password-toggle" aria-controls="${id}" aria-label="Mostrar senha"
        onclick="togglePasswordVisibility(this)">Mostrar</button>
    </div>
  </div>`;
}
function togglePasswordVisibility(button){
  const field = document.getElementById(button.getAttribute('aria-controls'));
  const show = field.type === 'password';
  field.type = show ? 'text' : 'password';
  button.textContent = show ? 'Ocultar' : 'Mostrar';
  button.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
}
function renderLogin(){
  return `<div class="auth-wrap"><div class="auth-card">
    <h1 class="auth-title">Bem-vindo de volta</h1>
    <p class="auth-sub">Entre com seu e-mail e senha para acessar sua conta GastroMatch.</p>
    ${localModeMessage()}
    ${API.isDemo() ? '' : '<p class="auth-sub"><a class="link-inline" href="?demo=1#login">Abrir ambiente de demonstração</a></p>'}
    <div class="field"><label for="loginEmail">E-mail</label><input id="loginEmail" type="email" autocomplete="email" placeholder="voce@email.com"></div>
    ${passwordField('loginPass', 'Sua senha', true)}
    <div id="loginError"></div>
    <button class="auth-submit" id="loginBtn" onclick="doLogin()">Entrar</button>
    <p class="auth-switch">Não tem conta? <span class="link-inline" onclick="goToTab('register-choice')">Criar conta</span></p>
    ${API.mode() !== 'supabase' ? `<div class="demo-box"><b>Contas de teste</b>
      <span class="link-inline" onclick="fillLogin('marina@email.com','123456')">Cozinheira</span>,
      <span class="link-inline" onclick="fillLogin('chef@gastromatch.com','chef123')">Chef aprovado</span>,
      <span class="link-inline" onclick="fillLogin('beatriz@email.com','123456')">Chef pendente</span>,
      ${API.isDemo() ? `<button class="link-inline" type="button" onclick="fillLogin(Demo.restaurant.email,Demo.restaurant.password)">Restaurante Quintal do Vale</button>,` : ''}
      <span class="link-inline" onclick="fillLogin('admin@gastromatch.com','admin123')">Administrador</span></div>` : ''}
  </div></div>`;
}
function fillLogin(e, p){ document.getElementById('loginEmail').value = e; document.getElementById('loginPass').value = p; }
function afterAuth(){
  if(pendingAfterLogin){ const act = pendingAfterLogin; pendingAfterLogin = null; act(); }
  else goToTab(landingFor(currentUser.kind));
}
async function doLogin(){
  const email = document.getElementById('loginEmail').value.trim(), pass = document.getElementById('loginPass').value, box = document.getElementById('loginError');
  if(!EMAIL_RE.test(email)){ box.innerHTML = '<div class="field-error">Informe um e-mail válido.</div>'; return; }
  if(!pass){ box.innerHTML = '<div class="field-error">Informe sua senha.</div>'; return; }
  const btn = document.getElementById('loginBtn'); btn.disabled = true;
  try{ await API.post('/auth/login', { email, password:pass }); await loadSession(); showToast('Login realizado com sucesso.'); afterAuth(); }
  catch(e){ box.innerHTML = fmtErr(e); btn.disabled = false; }
}
async function doRegisterAmador(){
  const name = document.getElementById('regName').value.trim(), email = document.getElementById('regEmail').value.trim(), password = document.getElementById('regPass').value, box = document.getElementById('regError');
  if(!name || !email || !password){ box.innerHTML = '<div class="field-error">Preencha todos os campos.</div>'; return; }
  try{ await API.post('/auth/register', { name, email, password, kind:'amador' }); await loadSession(); showToast('Conta criada. Bem-vindo(a), ' + name.split(' ')[0] + '.'); afterAuth(); }
  catch(e){ box.innerHTML = fmtErr(e); }
}
async function doRegisterCriador(button){
  const g = id => document.getElementById(id), box = g('regCError');
  const name = g('regCName').value.trim(), email = g('regCEmail').value.trim(), password = g('regCPass').value;
  if(!name || !email || !password){ box.innerHTML = '<div class="field-error">Preencha todos os campos obrigatórios.</div>'; return; }
  button.disabled = true;
  box.replaceChildren();
  try{
    const profile = { name, email, password, kind:'criador', tipo:g('regTipo').value, raio:g('regCRadius').value || 5,
      termo:g('regCSanit').checked, doc:g('regCLinkedIn').value };
    await API.post('/auth/register', profile);
    await loadSession();
    goToTab('dashboard');
    showToast('Cadastro enviado para a curadoria.');
  }catch(e){ box.innerHTML = fmtErr(e); }
  finally{ button.disabled = false; }
}

const CAT_OF = { 'risoto-funghi':'alta', 'tagliatelle-ragu':'massas', 'cordeiro-porto':'carnes', 'curry-verde':'alta', 'pao-fermentacao':'alta', 'torta-limao':'sobremesas', 'feijoada-completa':'brasileiras', 'hamburguer-artesanal':'carnes', 'bowl-vegetariano':'vegetarianas', 'mousse-chocolate':'sobremesas' };
const catOf = r => r.cat || CAT_OF[r.id] || 'alta';
function minutesOf(r){
  if(r.minutes) return r.minutes;
  const t = String(r.time).toLowerCase(), h = +((/(\d+)\s*h/.exec(t) || [])[1] || 0);
  const m = +((/h\s*(\d+)/.exec(t) || /(\d+)\s*min/.exec(t) || [])[1] || 0);
  return h * 60 + m;
}

let cookSize = 15;
function cookFont(d){ cookSize = Math.max(13, Math.min(24, cookSize + d * 2)); const b = document.querySelector('.unlocked-recipe-body'); if(b) b.style.fontSize = cookSize + 'px'; }
function toggleStep(el){ el.classList.toggle('done'); }

const money = n => 'R$ ' + Number(n).toFixed(2).replace('.', ',');
let paymentInProgress = false;

function openPayment(ctx){
  if(paymentInProgress) return;
  payCtx = { ...ctx, from:{ page:currentPage, id:currentId } };
  payMetodo = 'pix'; payCupom = ''; payCardScenario = 'approved';
  goToTab('payment');
}

function renderPayment(){
  if(!payCtx || currentUser?.kind !== 'amador'){
    return infoWrap('<h1>Pagamento de demonstração</h1><p>Abra uma receita ou um kit para iniciar uma compra simulada.</p><a href="#recipes" class="btn-primary">Ver receitas</a>');
  }
  return `<main class="auth-wrap payment-page"><div class="auth-card">
    <h1 class="auth-title">Pagamento de demonstração</h1>
    <p class="auth-sub">${esc(payCtx.title)}</p>
    <p class="note-box">Nenhum valor será cobrado. Use apenas opções de teste. O GastroMatch registra o resultado no seu histórico.</p>
    <div id="payBox">${paymentFormHtml()}</div>
    <p class="auth-sub"><a class="link-inline" href="#privacy" target="_blank" rel="noopener">Privacidade e dados do pagamento</a></p>
  </div></main>`;
}

function closePayment(){
  if(paymentInProgress || !payCtx) return;
  const {page, id} = payCtx.from;
  payCtx = null;
  goTo(page, id, true);
}

function payTotal(){ return Checkout.total(payCtx.amount, payCupom); }
function paintPayment(msg){
  const box = document.getElementById('payBox'); if(!box) return;
  box.innerHTML = paymentFormHtml(msg);
}
function paymentFormHtml(msg){
  const discount = payCtx.amount - payTotal();
  const busy = paymentInProgress ? 'disabled' : '';
  return `<div class="chip-row" role="group" aria-label="Forma de pagamento">
      <button type="button" class="chip ${payMetodo === 'pix' ? 'on' : ''}" aria-pressed="${payMetodo === 'pix'}" onclick="selectPayMethod('pix')">Pix</button>
      <button type="button" class="chip ${payMetodo === 'cartao' ? 'on' : ''}" aria-pressed="${payMetodo === 'cartao'}" onclick="selectPayMethod('cartao')">Cartão</button>
    </div>
    ${payMetodo === 'cartao' ? `<div class="field"><label for="payCardScenario">Resultado do cartão de teste</label>
      <select id="payCardScenario" onchange="payCardScenario=this.value">
        <option value="approved" ${payCardScenario === 'approved' ? 'selected' : ''}>Aprovar cartão</option>
        <option value="refused" ${payCardScenario === 'refused' ? 'selected' : ''}>Recusar cartão</option>
      </select></div>` : '<p class="auth-sub">Pix de teste. A confirmação é imediata e não gera QR Code.</p>'}
    <div class="field"><label for="payCupom">Cupom de desconto</label><div style="display:flex;gap:8px">
      <input id="payCupom" autocomplete="off" value="${esc(payCupom)}" placeholder="GASTRO10" style="flex:1">
      <button type="button" class="tiny-btn" onclick="applyCupom()">Aplicar</button></div></div>
    ${discount > 0 ? `<div class="kit-line"><span>Subtotal</span><span>${money(payCtx.amount)}</span></div>
      <div class="kit-line"><span>Desconto (${esc(payCupom)})</span><span>−${money(discount)}</span></div>` : ''}
    <div class="total-row"><span>Total simulado</span><b>${money(payTotal())}</b></div>
    <div id="payError" role="status" tabindex="-1">${msg || ''}</div>
    <div class="modal-actions"><button type="button" class="cancel" onclick="closePayment()">Cancelar</button>
      <button type="button" class="submit" id="payBtn" onclick="confirmPayment()" ${busy}>${paymentInProgress ? 'Processando…' : 'Simular pagamento'}</button></div>`;
}
function selectPayMethod(method){
  const coupon = document.getElementById('payCupom').value;
  payMetodo = method;
  paintPayment();
  document.getElementById('payCupom').value = coupon;
  document.querySelector('#payBox [aria-pressed="true"]').focus();
}
function applyCupom(){
  const input = document.getElementById('payCupom');
  const v = input.value.trim().toUpperCase();
  if(v && !Object.hasOwn(API.CUPONS, v)){
    document.getElementById('payError').innerHTML = fmtErr({message:'Cupom inválido.'});
    input.focus();
    return;
  }
  payCupom = v;
  paintPayment(v ? '<div class="geo-ok"><span class="geo-dot"></span> Cupom aplicado.</div>' : '');
  document.getElementById('payBtn').focus();
}
async function confirmPayment(){
  const c = payCtx;
  const btn = document.getElementById('payBtn');
  if(!c || paymentInProgress || !btn || btn.disabled) return;
  const couponInput = document.getElementById('payCupom');
  const error = document.getElementById('payError');
  if(couponInput.value.trim().toUpperCase() !== payCupom){
    error.innerHTML = fmtErr({message:'Clique em Aplicar para atualizar o cupom e conferir o total.'});
    couponInput.focus();
    return;
  }
  const fieldset = document.getElementById('payBox');
  paymentInProgress = true;
  btn.disabled = true;
  btn.textContent = 'Processando…';
  fieldset.inert = true;
  try{
    await API.post('/checkout', { ...c.body, amount:c.amount, metodo:payMetodo, cardScenario:payMetodo === 'cartao' ? payCardScenario : undefined, cupom:payCupom });
  }catch(e){
    if(currentPage !== 'payment'){ payCtx = null; return; }
    const message = fmtErr(e.status === 402 ? { message:'Erro 402: ' + e.message } : e);
    paymentInProgress = false;
    paintPayment(message);
    document.getElementById('payError')?.focus();
    return;
  }finally{
    paymentInProgress = false;
    fieldset.inert = false;
    btn.disabled = false;
    btn.textContent = 'Simular pagamento';
  }

  payCtx = null;
  let synchronized = true;
  try{ await loadSession(); }
  catch(e){ synchronized = false; }
  if(currentPage !== 'payment') return;
  if(c.body.type === 'kit') goTo('profile', null, true);
  else goTo(c.from.page, c.from.id, true);
  if(c.body.type === 'receita' && unlockedRecipes.has(c.body.refId)){
    document.querySelector('.detail-main .tabs button:nth-child(2)')?.click();
  }
  showToast(synchronized ? c.okMsg : 'Operação registrada. Recarregue a página para atualizar a conta.');
}
function buyRecipe(id){
  requireLogin(() => {
    if(currentUser.kind !== 'amador'){ showToast('Somente contas de cozinheiro amador compram receitas.'); return; }
    const r = findRecipe(id);
    if(!r || isRecipeUnlocked(r)) return;
    openPayment({ title:'Acesso à receita: ' + r.name, amount:r.price, body:{ type:'receita', refId:id, chefId:r.chef }, okMsg:'Pagamento aprovado. Receita liberada.' });
  });
}
function subscribeChef(chefId){
  requireLogin(() => {
    if(currentUser.kind !== 'amador'){ showToast('Somente contas de cozinheiro amador assinam catálogos.'); return; }
    openPayment({ title:'Assinatura de demonstração: ' + chefs[chefId].name, amount:API.ASSINATURA, body:{ type:'assinatura', refId:chefId, chefId }, okMsg:'Assinatura ativada. Todo o catálogo foi liberado.' });
  });
}
function startKitPayment(recipeId){
  const r = recipes.find(recipe => recipe.id === recipeId);
  if(!r || r.kitPrice <= 0){ showToast('Kit indisponível.'); return; }
  if(!currentUser || currentUser.kind !== 'amador'){ showToast('Entre com uma conta de cozinheiro amador para pedir o kit.'); return; }
  if(!document.getElementById('terms').checked){ showToast('É obrigatório aceitar as normas da Vigilância Sanitária para prosseguir.'); return; }
  const option = document.querySelector('#kitSlots .chip.on');
  const slot = option.textContent, retirada = option.hasAttribute('data-pickup');
  if(!retirada && (!deliveryCoordinatesAvailable || kitLocation?.id !== recipeId)){
    showToast('Verifique o endereço de entrega antes de continuar.');
    return;
  }
  const cep = retirada ? '' : kitLocation.cep;
  const origin = retirada ? undefined : kitLocation.coords;
  openPayment({ title:'Kit de ingredientes: ' + r.name, amount:r.kitPrice, okMsg:'Pedido simulado registrado. Consulte o status no seu perfil.',
    body:{ type:'kit', refId:recipeId, chefId:r.chef, entrega: retirada ? 'retirada' : 'entrega', slot, cep, origin, termo:true } });
}

async function submitPost(){
  const recipeId = document.getElementById('postRecipeSel').value;
  const caption = document.getElementById('postCaption').value.trim();
  const error = document.getElementById('postError'), submit = document.getElementById('postSubmit');
  if(!caption){ error.textContent = 'Escreva um comentário antes de publicar.'; return; }
  submit.disabled = true;
  try{
    const {post} = await API.post('/posts', { recipeId, caption, stars:postDraftStars, img:postDraftImg });
    communityPosts.unshift(post);
    closePostModal(); showToast('Resultado publicado na comunidade.'); goToTab('community');
  }catch(e){ error.textContent = e.message; submit.disabled = false; }
}

function renderDashboard(){
  if(!currentUser) return renderLoginGate('painel do criador');
  if(currentUser.kind === 'admin') return renderAdmin();
  if(currentUser.kind !== 'criador') return `<div class="wrap" style="padding-top:140px; max-width:520px; text-align:center"><h2 style="font-family:'Fraunces',serif;font-size:22px;font-weight:500">Área exclusiva para criadores</h2><p style="color:var(--ink-soft);font-size:13.5px;line-height:1.7;margin:12px 0 22px">Sua conta é de Cozinheiro Amador. Para publicar receitas e vender kits, cadastre-se como Chef ou Restaurante.</p><button class="btn-primary" onclick="goToTab('register-criador')">Cadastrar como criador</button></div>`;
  setTimeout(loadDashboard, 0);
  return `<div class="wrap" id="dash-root" style="padding-top:120px;max-width:980px"><p class="auth-sub">Carregando painel...</p></div>`;
}
async function loadDashboard(){
  const root = document.getElementById('dash-root'); if(!root) return;
  const user = currentUser;
  let data;
  try{ data = await API.get('/dashboard'); }catch(e){ root.innerHTML = fmtErr(e); return; }
  if(!root.isConnected || currentUser !== user) return;
  D = data;
  currentUser.creator = D.creator;
  if(D.creator.status === 'APROVADO') ensureChef(D.creator.chefId, currentUser.name, D.creator.raio);
  window.draftRecipes = D.recipes.map(recipe => toFrontRecipe(recipe)); paintDashboard();
}
function profileLinkedInLink(value){
  const link = LinkedIn.normalize(value);
  return link ? `<a class="link-inline" href="${esc(link)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir LinkedIn em nova aba">Abrir LinkedIn</a>` : '';
}
function restaurantAddressForm(address){
  return `<form class="dash-post" onsubmit="saveRestaurantAddress(event)">
    <h3 class="dash-h3">Endereço do restaurante</h3>
    <p class="location-note">Informe o endereço comercial para calcular a distância até o cozinheiro. O catálogo exibe a cidade e usa as coordenadas na consulta de entrega.</p>
    <div class="field"><label for="restaurantCep">CEP do restaurante</label>
      <input id="restaurantCep" name="cep" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${esc(address?.cep)}" required></div>
    <div class="field"><label for="restaurantNumber">Número do imóvel</label>
      <input id="restaurantNumber" name="number" maxlength="9" value="${esc(address?.number)}" required></div>
    <button class="tiny-btn" type="submit">Salvar endereço</button>
    <p class="location-note" role="status">${address ? 'Endereço salvo: ' + esc(address.label) : ''}</p>
  </form>`;
}
async function saveRestaurantAddress(event){
  event.preventDefault();
  const form = event.currentTarget, button = event.submitter || form.querySelector('button'), user = currentUser;
  const status = form.querySelector('[role="status"]');
  const cep = form.elements.cep.value, number = form.elements.number.value.trim();
  if(!number){ status.textContent = 'Informe o número do imóvel.'; return; }
  button.disabled = true;
  status.textContent = 'Buscando endereço comercial…';
  try{
    const address = await GEO.lookup(cep, number);
    if(!form.isConnected || currentUser !== user) return;
    const { creator } = await API.patch('/creator/address', address);
    if(currentUser !== user) return;
    currentUser.creator = creator;
    if(D?.creator.id === creator.id) D.creator = creator;
    if(creator.status === 'APROVADO' && chefs[creator.chefId]){
      chefs[creator.chefId].coords = creator.address.coords;
      chefs[creator.chefId].addressCity = creator.address.city;
    }
    status.textContent = 'Endereço salvo: ' + creator.address.label;
  }catch(e){ status.textContent = e.message; }
  finally{ button.disabled = false; }
}

const pill = (s, label = s) => `<span class="status-pill s-${String(s).toLowerCase()}">${esc(label)}</span>`;
function paintDashboard(){
  const root = document.getElementById('dash-root'); if(!root || !D) return;
  const c = D.creator, name = (chefs[c.chefId] || {}).name || currentUser.name;
  let h = `<h2 class="dash-title">${esc(name)}, painel do criador</h2><p class="dash-sub">${esc(currentUser.email)} ${pill(c.status === 'PENDENTE' ? 'PENDENTE DE VALIDAÇÃO' : c.status)} <small>${API.mode() === 'local' ? 'dados salvos no navegador' : 'dados no banco de dados'}</small></p>`;
  if(c.status !== 'APROVADO'){
    h += `<div class="alert-box">${c.status === 'PENDENTE' ? 'Seu cadastro está em análise pela curadoria. Publicar receitas e cadastrar kits será liberado após a aprovação.' : 'Seu cadastro foi rejeitado pela curadoria.'}</div>
      <div class="rev-cards"><div class="rev-card"><small>LinkedIn</small><b style="font-size:15px">${profileLinkedInLink(c.doc) || 'Sem perfil vinculado'}</b></div><div class="rev-card"><small>termo sanitário</small><b style="font-size:15px">${c.termo ? 'Aceito' : 'Pendente'}</b></div><div class="rev-card"><small>raio de entrega</small><b>${c.raio} km</b></div></div>`;
    root.innerHTML = h + restaurantAddressForm(c.address); return;
  }
  const tabs = [['visao', 'Visão geral'], ['rec', 'Receitas'], ['ped', 'Pedidos de kit'], ['com', 'Comunidade'], ['ent', 'Entrega']];
  h += `<div class="tabs-bar">${tabs.map(t => `<span class="${dashTab === t[0] ? 'on' : ''}" onclick="dashTab='${t[0]}';paintDashboard()">${t[1]}</span>`).join('')}</div>` + dashTabHtml();
  root.innerHTML = h;
}
function dashTabHtml(){
  const c = D.creator, base = recipes.filter(r => r.chef === c.chefId && !r.custom), tx = D.tx, rev = tx.reduce((a, t) => a + t.valor, 0);
  const sales = id => tx.filter(t => t.type === 'receita' && t.refId === id).length;
  if(dashTab === 'visao'){
    const pend = D.orders.filter(o => o.status === 'AGUARDANDO').length, all = base.concat(D.recipes.filter(r => r.status === 'publicada').map(recipe => toFrontRecipe(recipe))), mx = Math.max(1, ...all.map(r => sales(r.id)));
    return `<div class="rev-cards"><div class="rev-card"><small>receita total</small><b>${money(rev)}</b><em>${tx.length} transações aprovadas</em></div><div class="rev-card"><small>receitas vendidas</small><b>${tx.filter(t => t.type === 'receita').length}</b></div><div class="rev-card"><small>kits pedidos</small><b>${D.orders.length}</b></div><div class="rev-card"><small>assinantes</small><b>${D.subs}</b></div></div>
      ${pend ? `<div class="alert-box">${pend} pedido(s) de kit aguardando confirmação de estoque.</div>` : ''}
      <h3 class="dash-h3">Vendas por receita</h3>${all.map(r => `<div class="bar-row"><span>${r.name}</span><div class="bar"><i style="width:${sales(r.id) / mx * 100}%"></i></div><b>${sales(r.id)}</b></div>`).join('') || '<p class="empty-note">Nenhuma receita publicada.</p>'}
      <h3 class="dash-h3">Últimas transações</h3>${txTable(tx.slice(-5).reverse())}`;
  }
  if(dashTab === 'rec'){
    return `<button class="new-recipe-btn" style="margin:0 0 16px" onclick="goTo('new-recipe')">+ Nova receita</button><div class="table-scroll"><table class="data-table"><tr><th>Receita</th><th>Preço</th><th>Vendas</th><th>Status</th><th></th></tr>
      ${base.map(r => `<tr><td>${r.name}</td><td>${brl(r.price)}</td><td>${sales(r.id)}</td><td>${pill('PUBLICADA')}</td><td><span class="link-inline" onclick="goTo('recipe','${r.id}')">ver</span></td></tr>`).join('')}
      ${D.recipes.map(r => `<tr><td>${esc(r.name)}</td><td>${brl(r.price)}</td><td>${sales(r.id)}</td><td>${pill(r.status === 'publicada' ? 'PUBLICADA' : 'RASCUNHO')}</td><td class="acts"><span class="link-inline" onclick="goTo('new-recipe','${r.id}')">editar</span><span class="link-inline" onclick="togglePublish('${r.id}','${r.status === 'publicada' ? 'rascunho' : 'publicada'}')">${r.status === 'publicada' ? 'despublicar' : 'publicar'}</span><span class="link-inline" onclick="goTo('recipe','${r.id}')">ver</span><span class="link-inline" onclick="deleteRecipe('${r.id}')">excluir</span></td></tr>`).join('')}</table></div>`;
  }
  if(dashTab === 'ped'){
    return D.orders.length ? `<div class="table-scroll"><table class="data-table"><tr><th>Data</th><th>Cliente</th><th>Receita</th><th>Entrega</th><th>Valor</th><th>Status</th></tr>${D.orders.map(o => `<tr><td>${o.date}</td><td>${esc(o.buyer)}</td><td>${esc(o.recipeName)}</td><td>${o.entrega === 'retirada' ? 'Retirada' : esc(o.slot) + (o.cep ? ', CEP ' + esc(o.cep) : '')}</td><td>${money(o.valor)}</td><td><select onchange="setOrderStatus(${o.id},this.value)">${['AGUARDANDO', 'CONFIRMADO', 'ENTREGUE'].map(s => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</table></div>` : '<p class="empty-note">Nenhum pedido de kit ainda. Os pedidos dos cozinheiros aparecem aqui.</p>';
  }
  if(dashTab === 'com'){
    return D.posts.length ? D.posts.map(p => `<div class="dash-post"><b>${esc(p.name)}</b> em <i>${esc(recipeById(p.recipeId).name)}</i> <span class="stars">${'★'.repeat(p.stars)}</span><p>${esc(p.caption)}</p>${p.reply ? `<p class="post-reply">Sua resposta: ${esc(p.reply)}</p>` : `<div style="display:flex;gap:8px"><input id="rp-${p.id}" placeholder="Responder ao cozinheiro" style="flex:1;padding:9px;border:1px solid var(--line);background:var(--paper);color:var(--ink)"><button class="tiny-btn" onclick="replyPost(${p.id})">enviar</button></div>`}</div>`).join('') : '<p class="empty-note">Ainda não há posts nas suas receitas.</p>';
  }
  return restaurantAddressForm(c.address) + `<div class="dash-post"><div class="field"><label for="raioInput">Raio de entrega dos kits (km, máximo 15)</label><input id="raioInput" type="number" min="1" max="15" value="${c.raio}" style="max-width:160px"></div><div id="raioMsg"></div><button class="auth-submit" style="width:auto;padding:11px 22px" onclick="saveRaio()">Salvar raio</button></div>`;
}
const txTable = list => list.length ? `<div class="table-scroll"><table class="data-table"><tr><th>Data</th><th>Tipo</th><th>Valor</th><th>Método</th></tr>${list.map(t => `<tr><td>${t.date}</td><td>${t.type}</td><td>${money(t.valor)}</td><td>${t.metodo}</td></tr>`).join('')}</table></div>` : '<p class="empty-note">Sem transações ainda.</p>';
async function dashAct(fn, msg){ try{ await fn(); await loadCatalog(); D = await API.get('/dashboard'); window.draftRecipes = D.recipes.map(recipe => toFrontRecipe(recipe)); if(msg) showToast(msg); if(currentPage === 'dashboard') paintDashboard(); }catch(e){ showToast(e.message); } }
const togglePublish = (id, status) => dashAct(() => API.patch('/recipes/' + id, { status }), status === 'publicada' ? 'Receita publicada no marketplace.' : 'Receita voltou para rascunho.');
const deleteRecipe = id => { if(confirm('Excluir esta receita? Essa ação não pode ser desfeita.')) dashAct(() => API.del('/recipes/' + id), 'Receita excluída.'); };
const setOrderStatus = (id, status) => dashAct(() => API.patch('/orders/' + id, { status }), 'Pedido atualizado para ' + status.toLowerCase() + '.');
const replyPost = id => { const v = document.getElementById('rp-' + id).value.trim(); if(!v){ showToast('Escreva a resposta.'); return; } dashAct(() => API.post('/posts/' + id + '/reply', { text:v }), 'Resposta enviada.'); };
async function saveRaio(){
  try{ const r = await API.patch('/creator', { raio:document.getElementById('raioInput').value }); chefs[D.creator.chefId].radius = r.creator.raio + ' km'; D.creator = r.creator; showToast('Raio de entrega salvo.'); }
  catch(e){ document.getElementById('raioMsg').innerHTML = fmtErr(e); }
}

function renderNewRecipe(id){
  if(!currentUser || currentUser.kind !== 'criador') return renderLoginGate('publicação de receitas');
  if(!D){
    API.get('/dashboard').then(d => {
      D = d;
      if(currentPage === 'new-recipe') render();
    }).catch(e => {
      if(currentPage === 'new-recipe') document.getElementById('recipeLoad').textContent = e.message;
    });
    return '<div class="wrap" style="padding-top:140px"><p id="recipeLoad" class="auth-sub">Carregando...</p></div>';
  }
  if(D.creator.status !== 'APROVADO') return `<div class="wrap" style="padding-top:140px;max-width:520px;text-align:center"><h2 style="font-family:'Fraunces',serif;font-size:22px;font-weight:500">Perfil ainda não aprovado</h2><p class="auth-sub">A publicação de receitas é liberada somente após a aprovação da curadoria.</p><button class="btn-primary" onclick="goToTab('dashboard')">Voltar ao painel</button></div>`;
  editingId = id || null;
  const r = id ? D.recipes.find(x => x.id === id) : { name:'', desc:'', restricao:'sem restrição', minutes:'', price:'', kitPrice:'', video:'', ingredientes:[], instrucoes:[], img:'' };
  if(!r) return unavailableRecipe('Receita indisponível para edição');
  nrImg = r.img || '';
  const opts = ['sem restrição', 'vegano', 'vegetariano', 'sem glúten', 'sem lactose', 'zero açúcar'].map(o => `<option ${o === r.restricao ? 'selected' : ''}>${o}</option>`).join('');
  return `<div class="auth-wrap" style="max-width:600px"><button class="back-link" onclick="goToTab('dashboard')">voltar ao painel</button><div class="auth-card">
    <h1 class="auth-title">${id ? 'Editar receita' : 'Publicar nova receita'}</h1><p class="auth-sub">Categorize por restrição alimentar e tempo de preparo.</p>
    <div class="field"><label for="nrTitle">Título da receita</label><input id="nrTitle" value="${esc(r.name)}" placeholder="Ex: Risoto de Camarão"></div>
    <div class="field"><label for="nrDesc">Descrição</label><textarea id="nrDesc">${esc(r.desc)}</textarea></div>
    <div class="field"><label for="nrRestricao">Restrição alimentar</label><select id="nrRestricao">${opts}</select></div>
    <div class="field"><label for="nrCategoria">Categoria</label><select id="nrCategoria">${categories.map(c => `<option value="${c.key}" ${(r.categoria || 'alta') === c.key ? 'selected' : ''}>${c.label}</option>`).join('')}</select></div>
    <div class="field"><label for="nrTempo">Tempo de preparo (minutos)</label><input id="nrTempo" type="number" min="1" value="${r.minutes}" placeholder="40"></div>
    <div class="field"><label for="nrPreco">Preço de acesso avulso, Pay-Per-View (R$)</label><input id="nrPreco" type="number" step="0.10" min="0" value="${r.price}" placeholder="29.90"></div>
    <div class="field"><label for="nrKit">Valor do kit de ingredientes (R$, deixe vazio se não houver kit)</label><input id="nrKit" type="number" step="0.10" min="0" value="${r.kitPrice || ''}"></div>
    <div class="field"><label for="nrKitPortions">Porções do kit</label><textarea id="nrKitPortions" rows="3" placeholder="Arroz | 200 g">${esc((r.kitPortions || []).join('\n'))}</textarea><small class="hint">Obrigatório ao oferecer um kit. Use uma linha por item no formato ingrediente | quantidade unidade.</small></div>
    <div class="field"><label for="nrKitGuide">Orientações de aproveitamento do kit</label><textarea id="nrKitGuide" rows="3" maxlength="1200" placeholder="Como aproveitar os ingredientes que sobrarem?">${esc(r.kitGuide)}</textarea><small class="hint">Obrigatório ao oferecer um kit.</small></div>
    <div class="field"><label for="nrIng">Ingredientes (um por linha, ex: Arroz arbóreo, 200g)</label><textarea id="nrIng" rows="4">${esc((r.ingredientes || []).join('\n'))}</textarea></div>
    <div class="field"><label for="nrPassos">Modo de preparo (um passo por linha)</label><textarea id="nrPassos" rows="4">${esc((r.instrucoes || []).join('\n'))}</textarea></div>
    <div class="field"><label for="nrVideo">Link da videoaula (opcional)</label>
      <input id="nrVideo" value="${esc(r.video)}" placeholder="https://..." inputmode="url" maxlength="4096" aria-describedby="nrVideoHint" oninput="document.getElementById('nrVideoPreview').replaceChildren()">
      <small class="hint" id="nrVideoHint">Use o link de um vídeo público ou não listado, com incorporação permitida. Publique apenas conteúdo seu ou que você tem autorização para compartilhar.</small>
      <button class="tiny-btn" type="button" onclick="previewRecipeVideo()">Testar videoaula</button>
      <div id="nrVideoPreview" aria-live="polite"></div>
    </div>
    <div class="field"><label for="nrFoto">Foto do prato</label><input type="file" id="nrFoto" accept="image/*" onchange="handleRecipeImg(event)"><img id="nrPreview" class="preview-img" style="${nrImg ? '' : 'display:none'}" src="${esc(nrImg)}" alt="Prévia da foto do prato"></div>
    <div id="nrError"></div>
    <div class="modal-actions" style="justify-content:flex-start"><button class="auth-submit" style="width:auto" onclick="publishRecipe(false)">Publicar</button><button class="cancel" style="padding:10px 16px" onclick="publishRecipe(true)">Salvar rascunho</button></div>
  </div></div>`;
}
function handleRecipeImg(ev){
  const f = ev.target.files[0]; if(!f) return;
  const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 800 / im.width), cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); nrImg = cv.toDataURL('image/jpeg', .75); const p = document.getElementById('nrPreview'); p.src = nrImg; p.style.display = 'block'; }; im.src = fr.result; };
  fr.readAsDataURL(f);
}
function previewRecipeVideo(){
  const field = document.getElementById('nrVideo');
  const preview = document.getElementById('nrVideoPreview');
  const source = LinksVideo.parse(field.value, field.value === field.defaultValue);
  if(!source){
    preview.innerHTML = fmtErr({ message:field.value.trim() ? LinksVideo.message : 'Cole o link da videoaula para testar.' });
    return;
  }
  mountLessonVideo(preview, source);
}
async function publishRecipe(asDraft){
  const g = id => document.getElementById(id).value;
  const body = { name:g('nrTitle'), desc:g('nrDesc'), restricao:g('nrRestricao'), categoria:g('nrCategoria'), minutes:g('nrTempo'), price:g('nrPreco'), kitPrice:g('nrKit'), kitPortions:g('nrKitPortions'), kitGuide:g('nrKitGuide'), ingredientes:g('nrIng'), instrucoes:g('nrPassos'), video:g('nrVideo'), img:nrImg, draft:asDraft };
  const field = document.getElementById('nrVideo'), error = document.getElementById('nrError');
  error.replaceChildren();
  const video = body.video.trim();
  if(video && video !== field.defaultValue && !LinksVideo.parse(video)){
    document.getElementById('nrVideoPreview').innerHTML = fmtErr({ message:LinksVideo.message });
    field.focus();
    return;
  }
  try{ Checkout.kitDetails(body, null, (status, message) => { throw new Error(message); }); }
  catch(e){ error.innerHTML = fmtErr(e); return; }
  body.video = video;
  const buttons = error.nextElementSibling.querySelectorAll('button');
  buttons.forEach(button => { button.disabled = true; });
  try{
    if(editingId) await API.patch('/recipes/' + editingId, { ...body, status: asDraft ? 'rascunho' : 'publicada' }); else await API.post('/recipes', body);
    const [catalog, dashboard] = await Promise.allSettled([loadCatalog(), API.get('/dashboard')]);
    D = dashboard.status === 'fulfilled' ? dashboard.value : null;
    window.draftRecipes = D?.recipes.map(recipe => toFrontRecipe(recipe)) || [];
    const message = catalog.status === 'rejected'
      ? 'Receita salva. Recarregue a página para atualizar o catálogo.'
      : asDraft ? 'Receita salva como rascunho.' : 'Receita publicada no marketplace.';
    showToast(message); dashTab = 'rec'; goToTab('dashboard');
  }catch(e){ error.innerHTML = fmtErr(e); }
  finally{ buttons.forEach(button => { button.disabled = false; }); }
}

function renderAdmin(){
  if(!currentUser || currentUser.kind !== 'admin') return renderLoginGate('o painel de administração');
  setTimeout(loadAdmin, 0);
  return `<div class="wrap" id="admin-root" style="padding-top:120px;max-width:980px"><p class="auth-sub">Carregando painel...</p></div>`;
}
async function loadAdmin(){
  const root = document.getElementById('admin-root'); if(!root) return;
  try{ adminData = await API.get('/admin/overview'); }catch(e){ root.innerHTML = fmtErr(e); return; }
  paintAdmin();
}
let certificateUrl = null;
function clearCertificatePreview(){
  if(!certificateUrl) return;
  const dialog = document.getElementById('certificateDialog');
  dialog?.querySelector('.certificate-preview').replaceChildren();
  dialog?.querySelectorAll('a').forEach(link => link.removeAttribute('href'));
  URL.revokeObjectURL(certificateUrl);
  certificateUrl = null;
}
async function viewCertificate(button, id){
  const status = button.parentElement.querySelector('[role="status"]');
  button.disabled = true;
  status.textContent = 'Carregando comprovante…';
  try{
    const data = await API.get('/admin/creators/' + id + '/document');
    if(!button.isConnected || currentUser?.kind !== 'admin') return;
    const file = Certificates.validate(data.document || {}, () => {
      throw new Error('O comprovante está inválido. Solicite ao criador um novo arquivo.');
    });
    const bytes = Uint8Array.from(atob(file.content), value => value.charCodeAt(0));
    const dialog = document.getElementById('certificateDialog');
    clearCertificatePreview();
    certificateUrl = URL.createObjectURL(new Blob([bytes], { type:file.mime }));
    dialog.querySelector('.certificate-open').href = certificateUrl;
    const download = dialog.querySelector('.certificate-download');
    download.href = certificateUrl;
    download.download = file.name;
    const preview = document.createElement(file.mime === 'application/pdf' ? 'iframe' : 'img');
    if(preview.tagName === 'IFRAME') preview.title = 'Prévia do comprovante em PDF';
    else preview.alt = 'Comprovante de qualificação enviado pelo criador';
    preview.src = certificateUrl;
    dialog.querySelector('.certificate-preview').replaceChildren(preview);
    dialog.querySelector('.certificate-filename').textContent = file.name;
    dialog.showModal();
    status.textContent = '';
  }catch(e){ status.textContent = e.message; }
  finally{ button.disabled = false; }
}
function adminQualificationCell(creator){
  const linkedin = profileLinkedInLink(creator.doc);
  if(linkedin) return `<td class="certificate-cell">${linkedin}</td>`;
  return `<td class="certificate-cell"><span>${esc(creator.doc || 'Sem perfil vinculado')}</span>
    ${creator.hasDocument ? `<button class="link-inline" type="button" onclick="viewCertificate(this,${creator.id})">Ver certificado</button><small role="status"></small>`
      : creator.doc ? '<small>Cadastro antigo sem link do LinkedIn.</small>' : ''}
    </td>`;
}
function paintAdmin(){
  const root = document.getElementById('admin-root'); if(!root || !adminData) return;
  clearCertificatePreview();
  const A = adminData, pend = A.creators.filter(c => c.status === 'PENDENTE').length, tabs = [['cur', 'Curadoria'], ['usr', 'Usuários'], ['tx', 'Transações']];
  let b = '';
  if(adminTab === 'cur') b = `<div class="table-scroll"><table class="data-table"><tr><th>Criador</th><th>Tipo</th><th>Perfil profissional</th><th>Declaração sanitária</th><th>Status da curadoria</th><th>Ações</th></tr>${A.creators.map(c => `<tr><td>${esc(c.user.name)}<br><small>${esc(c.user.email)}</small></td><td>${esc(c.tipo)}</td>${adminQualificationCell(c)}<td>${c.termo ? 'Marcada no cadastro' : 'Não marcada'}</td><td>${pill(c.status, c.status === 'PENDENTE' ? 'Aguardando aprovação' : c.status)}</td><td class="acts">${c.status === 'PENDENTE' ? `<span class="link-inline" onclick="adminAct(${c.id},'approve')">aprovar</span><span class="link-inline" onclick="adminAct(${c.id},'reject')">rejeitar</span>` : ''}</td></tr>`).join('')}</table></div>`;
  if(adminTab === 'usr') b = `<div class="table-scroll"><table class="data-table"><tr><th>Nome</th><th>E-mail</th><th>Perfil</th></tr>${A.users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${KIND_LABEL[u.kind]}</td></tr>`).join('')}</table></div>`;
  if(adminTab === 'tx') b = A.tx.length ? `<div class="table-scroll"><table class="data-table"><tr><th>#</th><th>Data</th><th>Tipo</th><th>Valor</th><th>Status</th></tr>${A.tx.map(t => `<tr><td>${t.id}</td><td>${t.date}</td><td>${t.type}</td><td>${money(t.valor)}</td><td>${pill(t.status)}${t.status === 'APROVADA' ? '' : ` (${t.http})`}</td></tr>`).join('')}</table></div>` : '<p class="empty-note">Nenhuma transação registrada.</p>';
  root.innerHTML = `<h2 class="dash-title">Administração</h2><div class="rev-cards"><div class="rev-card"><small>criadores pendentes</small><b>${pend}</b></div><div class="rev-card"><small>usuários</small><b>${A.users.length}</b></div><div class="rev-card"><small>transações</small><b>${A.tx.length}</b></div></div>
    <div class="tabs-bar">${tabs.map(t => `<span class="${adminTab === t[0] ? 'on' : ''}" onclick="adminTab='${t[0]}';paintAdmin()">${t[1]}</span>`).join('')}</div>${b}
    <dialog id="certificateDialog" class="certificate-dialog" aria-labelledby="certificateTitle" onclose="clearCertificatePreview()">
      <h2 id="certificateTitle">Comprovante da curadoria</h2>
      <p class="certificate-filename"></p>
      <div class="certificate-preview"></div>
      <div class="modal-actions"><form method="dialog"><button class="cancel">Fechar</button></form>
        <a class="tiny-btn certificate-open" target="_blank" rel="noopener">Abrir em nova aba</a>
        <a class="tiny-btn certificate-download">Baixar comprovante</a></div>
    </dialog>`;
}
async function adminAct(id, acao){
  try{ await API.post('/admin/creators/' + id + '/' + acao); adminData = await API.get('/admin/overview'); showToast(acao === 'approve' ? 'Criador aprovado.' : 'Cadastro rejeitado.'); paintAdmin(); }
  catch(e){ showToast(e.message); }
}

function switchTab(name, el){
  const detail = el.closest('.detail-main');
  detail.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.dataset.p !== name; });
  detail.querySelectorAll('.tabs button').forEach(button => {
    button.classList.toggle('active', button === el);
    button.setAttribute('aria-pressed', String(button === el));
  });
  const panel = detail.querySelector('[data-p="video"]');
  if(name === 'video' && panel.dataset.recipe) loadLessonVideo(panel, panel.dataset.recipe);
  else {
    panel.querySelector('video')?.pause();
    if(panel.dataset.recipe && panel.querySelector('iframe, video')){
      panel.replaceChildren();
      delete panel.dataset.state;
    }
  }
}
function reviewsHtml(r){
  const ps = communityPosts.filter(p => p.recipeId === r.id), rated = ps.filter(p => p.stars > 0), avg = rated.length ? rated.reduce((a, p) => a + p.stars, 0) / rated.length : 0;
  return `<div class="review-head"><b>${avg ? avg.toFixed(1).replace('.', ',') + ' de 5' : 'Sem notas ainda'}</b><span>${ps.length} comentário(s) da comunidade</span><button class="tiny-btn" onclick="openPostModal('${r.id}')">postar avaliação</button></div>`
    + ps.map(p => `<div class="review"><div class="review-top"><b>${esc(p.name)}</b>${p.stars ? '<span class="stars">' + '★'.repeat(p.stars) + '</span>' : ''}</div><p>${esc(p.caption)}</p>${p.reply ? '<p class="post-reply">Resposta do restaurante: ' + esc(p.reply) + '</p>' : ''}</div>`).join('')
    + `<div class="testi-card"><span class="stars">${STARS5}</span><p>"${r.testi.quote}"</p><span class="who">${r.testi.name}, fez esta receita</span></div>`;
}

const N = { origin:null, cep:'', number:'', message:'', request:0 };
function nearbyList(){
  const demo = Demo.restaurant;
  const entries = API.isDemo()
    ? Object.entries(chefs).filter(([id]) => id === demo.chefId)
    : [[demo.chefId, {...demo, radius:demo.raio + ' km', isShowcase:true}], ...Object.entries(chefs)];
  return entries.map(([id, c]) => ({
    id, c, distance:GEO.distanceKm(N.origin?.coords, id, c.coords), radius:parseFloat(c.radius),
    count:c.isShowcase ? Demo.recipes.length : recipes.filter(recipe => recipe.chef === id).length
  })).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
}
function nearbyListHtml(){
  const label = N.message || (N.origin ? 'Em linha reta a partir de: ' + N.origin.label : 'Informe seu endereço ou use sua localização para medir a distância.');
  return `<p class="near-label" role="status">${esc(label)}</p><div class="near-grid">${nearbyList().map(item => {
    const {id, c, distance, radius, count} = item;
    const href = (c.isShowcase ? '?demo=1' : '') + '#chef/' + id;
    const result = distance === null
      ? (N.origin ? '<small>Localização indisponível</small>' : '')
      : `<span>${GEO.kmLabel(distance)}</span><em class="${distance <= radius ? 'in' : 'out'}">${distance <= radius ? 'dentro do raio' : 'fora do raio'}</em>`;
    return `<a class="near-card" href="${esc(href)}"><div><b>${c.isShowcase ? esc(c.name) : c.name}</b><small>${esc(c.addressCity || c.city)} · ${count} receita(s)${c.isShowcase || id === Demo.restaurant.chefId ? ' · demonstração' : ''}</small></div>
    ${result ? `<div class="near-meta">${result}</div>` : ''}</a>`;
  }).join('')}</div>`;
}
function renderNearby(){
  return '<section id="nearby" class="wrap page-top">' + nearbyHtml() + '</section>';
}
function nearbyHtml(){
  return `<div class="sec-head reveal"><h2>Restaurantes perto de você</h2><p>Veja a distância em linha reta a partir do seu endereço.</p></div>
    <form class="near-form" onsubmit="event.preventDefault(); nearbyCep()">
      <input id="nearCep" inputmode="numeric" maxlength="9" placeholder="CEP, ex. 12020-050" aria-label="CEP do cozinheiro" value="${esc(N.cep)}" oninput="invalidateNearby()">
      <input id="nearNumber" inputmode="numeric" maxlength="9" placeholder="Número (opcional)" aria-label="Número do endereço" value="${esc(N.number)}" oninput="invalidateNearby()">
      <button type="submit" class="tiny-btn">Buscar endereço</button>
      <button type="button" class="tiny-btn alt" onclick="nearbyGeo()">Usar minha localização</button>
    </form>
    <p class="location-note">O CEP é consultado na BrasilAPI. Se informar o número, a rua, a cidade e o número são consultados no Photon. A opção de localização pede permissão ao navegador e calcula a distância nesta aba.</p>
    <button class="link-inline" type="button" onclick="clearNearby()">Limpar localização</button>
    <div id="nearby-list">${nearbyListHtml()}</div>`;
}
function paintNearby(){ const el = document.getElementById('nearby-list'); if(el) el.innerHTML = nearbyListHtml(); }
function invalidateNearby(){
  N.request++;
  N.cep = document.getElementById('nearCep').value;
  N.number = document.getElementById('nearNumber').value;
  N.origin = null;
  N.message = '';
  paintNearby();
}
function resetNearby(){
  N.request++;
  N.cep = ''; N.number = ''; N.origin = null; N.message = '';
}
function clearNearby(){
  document.getElementById('nearCep').value = '';
  document.getElementById('nearNumber').value = '';
  invalidateNearby();
  document.getElementById('nearCep').focus();
}
async function nearbyCep(){
  invalidateNearby();
  const request = N.request;
  N.message = 'Buscando o endereço…';
  paintNearby();
  try{
    const result = await GEO.lookup(N.cep, N.number);
    if(request !== N.request) return;
    N.origin = result;
    N.message = '';
  }catch(e){
    if(request !== N.request) return;
    N.message = e.message;
  }
  paintNearby();
}
function nearbyGeo(){
  const request = ++N.request;
  N.origin = null;
  N.message = 'Obtendo sua localização…';
  paintNearby();
  function complete(origin, message = ''){
    if(request !== N.request) return;
    N.origin = origin;
    N.message = message;
    paintNearby();
  }
  if(!navigator.geolocation){
    complete(null, 'Seu navegador não oferece geolocalização. Informe o CEP.');
    return;
  }
  navigator.geolocation.getCurrentPosition(position => {
    const coords = [position.coords.latitude, position.coords.longitude];
    if(request !== N.request) return;
    N.cep = ''; N.number = '';
    const cep = document.getElementById('nearCep'), number = document.getElementById('nearNumber');
    if(cep) cep.value = '';
    if(number) number.value = '';
    complete({ coords, label:'sua localização do aparelho' });
  }, () => complete(null, 'Não foi possível obter sua localização. Informe o CEP.'), { timeout:8000, enableHighAccuracy:true });
}
