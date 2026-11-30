# Jornada de demonstração do GastroMatch

O modo de demonstração abre um cardápio fictício no navegador. A sessão e os pedidos desse modo usam armazenamento separado da aplicação conectada. Use apenas dados de teste.

[Abrir a Cozinha da Vila no modo de demonstração](https://gastro-match.vercel.app/?demo=1#chef/cozinha-da-vila)

## Restaurante e curadoria

1. Em **Criar conta → Chef / Restaurante**, selecione **Restaurante**. Informe nome, e-mail de teste, senha e raio de entrega. Anexe um comprovante fictício e aceite o termo sanitário para testar o cadastro.
2. Entre como **Administrador** pelo atalho de contas de teste. Na aba **Curadoria**, localize o novo cadastro e aprove-o.
3. Entre pelo perfil criado. Em **Meu painel → Receitas → Nova receita**, informe título, categoria, tempo, preço, ingredientes e preparo. Para oferecer kit, adicione preço, porções e orientação. Cole o link da aula, clique em **Testar videoaula** e publique.
4. A Cozinha da Vila já vem aprovada no modo de demonstração. Para editar as três receitas de exemplo, abra [o login de demonstração](https://gastro-match.vercel.app/?demo=1#login) e selecione **Restaurante Cozinha da Vila**.

| Receita | Acesso avulso | Aula de referência |
|---|---|---|
| Linguine ao tomate e manjericão | R$ 24,90 | [Macarrão com molho de tomate rápido, Panelinha](https://www.youtube.com/watch?v=P43TRvriTOo) |
| Legumes assados com alecrim | R$ 19,90 | [Receitas de forno, Panelinha](https://www.youtube.com/watch?v=2Kw_IPbiBRg) |
| Mousse de chocolate meio amargo | R$ 17,90 | [Como fazer mousse de chocolate, Panelinha](https://www.youtube.com/watch?v=A_fnqvDg7Co) |

## Cozinheiro e pagamento

1. Abra uma das receitas e clique no preço de acesso. Quando necessário, entre como cozinheiro ou crie uma conta de teste. A plataforma retorna à receita e abre o checkout.
2. Em **Cartão**, selecione **Recusar cartão** e clique em **Simular pagamento**. A recusa fica no histórico e a aula continua bloqueada.
3. Selecione **Pix**, aplique o cupom `GASTRO10` e simule novamente. No linguine, o total cai de R$ 24,90 para R$ 22,41. A aprovação libera a aula, o passo a passo e a ficha técnica. Em **Cartão → Aprovar cartão**, a aprovação também é imediata.
4. A assinatura simulada do restaurante custa R$ 29 e libera as três receitas do catálogo. O kit do linguine custa R$ 39,90 em pedido separado. Escolha retirada ou entrega, aceite o termo e acompanhe o pedido no perfil. O restaurante pode confirmar a retirada pelo painel.

O checkout de demonstração não solicita número de cartão e não emite QR Code. Para cobrar de verdade, a plataforma precisa de uma conta em um provedor de pagamentos e de integração que confirme o pagamento no servidor antes de liberar o acesso.

## Reproduzir o teste

Inicie a aplicação com SQLite descartável, por exemplo `PORT=3951 DB_FILE=/tmp/gastromatch-jornada.sqlite npm start`. Em outro terminal, execute `node tests/sprint3-jornada.test.cjs` com Playwright instalado e, se necessário, informe o Chromium em `CHROMIUM_BIN`. O teste cria restaurante, aprovação, receitas, comprador e pedidos. Para gerar capturas, defina `GM_TEST_EVIDENCE` com uma pasta de sua escolha.

[Evidências da jornada](evidencias/jornada/)
