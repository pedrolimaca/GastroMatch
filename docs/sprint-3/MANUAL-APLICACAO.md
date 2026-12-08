# Manual da aplicação GastroMatch

O GastroMatch permite encontrar receitas, assistir a videoaulas, simular compras e pedir kits de ingredientes. Chefs e restaurantes usam o painel do criador para publicar conteúdo e acompanhar pedidos.

**Abra o ambiente de demonstração e use dados fictícios.** As compras, cobranças e entregas são simuladas. As imagens são capturas da aplicação no Chromium, com contas e pedidos fictícios. As telas de cadastro, curadoria e pedidos foram exercitadas em SQLite. As telas de catálogo e distância usam o ambiente de demonstração, que já traz o Quintal do Vale com um ponto cadastrado. A captura da consulta usa uma resposta controlada para o CEP de exemplo.

[Abrir a demonstração](https://gastro-match.vercel.app/?demo=1#recipes) · [Abrir o site](https://gastro-match.vercel.app/) · [Manual de instalação](MANUAL.md)

- [Cozinheiro amador](#cozinheiro-amador)
- [Chef ou restaurante](#chef-ou-restaurante)
- [Curadoria administrativa](#curadoria-administrativa)
- [Problemas comuns](#problemas-comuns)

## Cozinheiro amador

### 1. Criar conta e entrar

Em **Criar conta → Cozinheiro Amador**, preencha nome, e-mail e senha. O aviso de privacidade explica como os dados da conta são usados e abre a política em outra aba. Use **Mostrar** para conferir o que digitou e **Ocultar** para voltar a mascarar a senha. Esses controles também estão na tela de login. Se o ambiente exigir confirmação por e-mail, conclua essa etapa antes de entrar.

Para experimentar sem criar conta, a tela de login da demonstração oferece o atalho **Cozinheira**. Se você planeja testar a compra duas vezes, use uma conta de teste nova para começar com a receita bloqueada.

![Cadastro de cozinheiro com opção de mostrar a senha e aviso de privacidade](imagens-manual/15-cadastro-cozinheiro.webp)

### 2. Encontrar uma receita ou restaurante

Em **Receitas**, pesquise por prato, chef ou ingrediente. Você pode combinar filtros de categoria, restrição alimentar, tempo e preço. Abra uma receita para conferir as opções de acesso e, quando disponível, o kit. A compra avulsa libera uma receita. A assinatura simulada libera o catálogo do criador escolhido.

![Catálogo de receitas com barra de busca e filtros](imagens-manual/14-catalogo.webp)

Em **Restaurantes**, informe um CEP e, se desejar, o número. Você também pode autorizar a localização do aparelho. A lista mostra a distância estimada em linha reta a partir do ponto localizado. No exemplo, o CEP **12020-050** fica a cerca de **2,3 km** do restaurante fictício **Quintal do Vale**, cujo raio é de **5 km**. Use **Limpar localização** para limpar os resultados e a origem da consulta. [Como a distância é calculada](LOCALIZACAO.md)

![Busca por endereço mostrando 2,3 km até o Quintal do Vale, em Taubaté](imagens-manual/07-distancia-taubate.webp)

### 3. Simular uma compra e assistir à aula

1. Abra a receita e clique no preço em **Desbloquear receita**.
2. Na página **Pagamento de demonstração**, escolha Pix ou Cartão. Para testar a recusa, selecione **Cartão → Recusar cartão** e simule. A recusa aparece na tela e o acesso permanece bloqueado.
3. Para aprovar, use **Pix** ou **Cartão → Aprovar cartão**. Se quiser aplicar o cupom `GASTRO10`, escreva o código, clique em **Aplicar** e confira o total antes de **Simular pagamento**. O fluxo dispensa dados bancários.
4. Quando aprovado, o site abre a aba **Vídeo**. Escolha **Carregar vídeo aqui** ou **Abrir no YouTube**, conforme a aula. Um provedor pode restringir a incorporação. Quando isso acontecer, use o link direto.
5. Na aba **Receita**, confira ingredientes, preparo, **Modo cozinha** e ficha em PDF. Em **Avaliações**, uma conta de cozinheiro com acesso pode publicar dúvida ou avaliação. A ficha identifica a conta que fez o download.

![Página de pagamento de demonstração com recusa de cartão](imagens-manual/03-cartao-recusado.webp)

![Pix simulado com cupom aplicado e total atualizado](imagens-manual/04-pix-com-cupom.webp)

![Aba de videoaula liberada com opção de carregar o player ou abrir o YouTube](imagens-manual/11-videoaula-liberada.webp)

### 4. Pedir um kit e acompanhar o status

Abra uma receita com kit e selecione **pedir**. Confira os itens e a orientação de aproveitamento. Para entrega simulada, informe o CEP e, se desejar, o número. Verifique o raio e escolha uma janela. Se estiver fora do raio ou a consulta estiver indisponível, escolha **Retirar no local**. Leia o termo sanitário, marque a caixa, confirme e simule o pagamento.

Depois da aprovação, consulte **Perfil → Pedidos de kit**. O pedido inicia em **Aguardando**. O chef pode passar para **Confirmado** e **Entregue** no painel. Os status fazem parte da demonstração acadêmica e o pedido não é despachado.

![Pedido de kit com retirada, itens e termo sanitário](imagens-manual/12-kit-retirada.webp)

![Perfil do cozinheiro com histórico do kit e status aguardando](imagens-manual/05-historico-comprador.webp)

## Chef ou restaurante

### 1. Cadastrar o perfil com LinkedIn

Em **Criar conta → Chef / Restaurante**, escolha o tipo de perfil, preencha os dados e indique um raio de entrega de **1 a 15 km**. Cole o endereço do seu perfil profissional ou da página do restaurante no LinkedIn, marque o termo sanitário e envie o cadastro para a curadoria.

Enquanto o perfil estiver **Pendente de validação**, a publicação de receitas permanece bloqueada. O link enviado já fica disponível para a equipe de curadoria. Se receber um e-mail de confirmação, confirme a conta para entrar.

Para testar com um perfil já aprovado, entre na demonstração pelo atalho **Restaurante Quintal do Vale**. O cardápio inicial inclui três receitas fictícias. [Abrir o login de demonstração](https://gastro-match.vercel.app/?demo=1#login)

### 2. Criar, testar e publicar a receita

1. Abra **Meu painel → Receitas → Nova receita**.
2. Informe título, descrição, categoria, tempo de preparo, preço avulso, ingredientes e modo de preparo. Você pode incluir uma foto.
3. Para oferecer kit, informe o preço do kit, as porções com unidade no formato exibido pelo formulário, como `Arroz | 200 g`, e a orientação de aproveitamento.
4. Em **Link da videoaula**, cole um endereço HTTPS de um vídeo que você tem autorização para compartilhar. Clique em **Testar videoaula**. Use **Carregar vídeo aqui** ou abra o link do provedor.
5. Clique em **Salvar rascunho** para continuar editando ou em **Publicar** para incluir a receita na vitrine. Na lista de receitas, você pode editar, abrir ou voltar a publicação para rascunho.

![Formulário Nova receita no painel do chef](imagens-manual/10-nova-receita.webp)

![Painel do criador com três receitas e status de publicação](imagens-manual/02-tres-receitas.webp)

### 3. Acompanhar pedidos e responder dúvidas

- Em **Meu painel → Pedidos de kit**, confira a receita, a modalidade e o status. Use o seletor para atualizar a confirmação e a conclusão do pedido.
- Em **Meu painel → Entrega**, informe o CEP e o número do endereço comercial e clique em **Salvar endereço**. O cadastro pendente também permite informar esse endereço. Ajuste o raio de **1 a 15 km** em **Salvar raio**. A distância em linha reta é medida a partir do endereço comercial salvo. [Como a distância é calculada](LOCALIZACAO.md)
- Em **Comunidade**, responda dúvidas nas receitas do seu próprio catálogo. Em **Visão geral**, acompanhe pedidos, vendas e assinaturas simulados.

![Painel do restaurante com um pedido de retirada confirmado](imagens-manual/13-painel-pedido.webp)

## Curadoria administrativa

Com uma conta administrativa, abra **Administração → Curadoria**. Localize o perfil pendente e clique em **Abrir LinkedIn**, na coluna **Perfil profissional**. Revise o perfil e o aceite do termo antes de aprovar ou rejeitar. Cadastros anteriores à mudança podem exibir o nome do comprovante registrado na época.

## Problemas comuns

| Sintoma | Como continuar |
|---|---|
| Receita ou aula bloqueada | Entre como cozinheiro e confira a compra ou assinatura. Na aula de terceiros, use o link do provedor se o player não carregar. |
| Chef sem opção de publicar | Confira se o perfil está aprovado em **Meu painel**. |
| CEP ou número sem coordenadas | Tente um CEP de rua, consulte somente pelo CEP ou autorize a posição do aparelho na busca. Para o kit, a retirada continua disponível. |
| As contas de teste não aparecem | Abra o site com `?demo=1` ou use o servidor local conforme o manual de instalação. |
| O administrador não encontra um cadastro da demonstração | No modo de demonstração, use a mesma origem e o mesmo perfil de navegador para alternar as contas. No servidor local, as contas compartilham o SQLite. |

[Voltar ao README](../../README.md) · [Índice da Sprint 3](README.md)
