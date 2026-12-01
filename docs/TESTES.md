# Relatório de testes — Sprint 3

**Execução de referência anterior** — 30/11/2026, horário de Brasília. Código no commit [bea3a05](https://github.com/pedrolimaca/GastroMatch/tree/bea3a05).

**Ambientes** — Node.js 24.22.3, SQLite descartável, Chromium 156 com Playwright 1.65.1 e PostgreSQL isolado em PGlite 0.6.1 com Auth simulado. O adaptador Supabase usa respostas de teste em `npm test`.

## Resumo da execução

A [reexecução complementar de segurança](#testes-de-segurança) registra os novos testes e resultados.

| Execução | Resultado | Evidência |
|---|---|---|
| `npm test` | **46 aprovados**. 30 cenários de negócio no modo local e 16 do adaptador Supabase. | [Log][log-api] |
| API Node com SQLite | **30 aprovados**. A mesma suíte de negócio foi executada contra a API HTTP. | [Log][log-sqlite] |
| PostgreSQL isolado | SQL reaplicado duas vezes. Catálogo, certificado privado, acesso a videoaula, checkout e exclusão verificados. | [Log][log-postgres] |
| Chromium com SQLite e demonstração | Regressão, jornada de chef e cozinheiro e fluxos de videoaula concluídos. | [Regressão][log-browser] · [Jornada][log-jornada] · [Vídeo][log-video] |

## Requisitos funcionais

Os identificadores seguem a [ERS](ERS.md#requisitos-funcionais). Em cada linha, os resultados se referem aos cenários indicados e aos ambientes listados acima.

| ID e requisito | Procedimento e resultado esperado | Resultado e evidência |
|---|---|---|
| **RF01 — Cadastro e curadoria** | Cadastrar com termo e comprovante. Verificar que o perfil nasce pendente e recebe 403 ao tentar publicar. Reenviar um PDF de teste, abrir como administrador e confirmar que visitante e criador não podem consultar o arquivo. | **Aprovado em teste.** A listagem administrativa recebe apenas nome e indicador de disponibilidade. [API SQLite][log-sqlite] · [Permissões PostgreSQL][log-postgres] · [Captura da curadoria][print-certificado] |
| **RF02 — Receitas e videoaulas** | Criar rascunho, publicar e despublicar. Conferir visibilidade na vitrine. Rejeitar preço ou tempo inválido. Testar link HTTPS e acesso à aula após a compra. | **Aprovado em teste.** WebM foi reproduzido. A incorporação de YouTube e Vimeo usou destinos simulados no Chromium. [API SQLite][log-sqlite] · [Jornada][log-jornada] · [Vídeo no Chromium][log-video] |
| **RF03 — Compra e assinatura** | Simular recusa e verificar que o acesso fica bloqueado. Aprovar com Pix, validar cupom de 10%, rejeitar cupom inválido e confirmar que a assinatura libera o catálogo. Conferir o valor calculado na camada de dados. | **Aprovado no fluxo simulado.** A tentativa recusada registra a transação e retorna 402. [API SQLite][log-sqlite] · [Registro no PostgreSQL][log-postgres] · [Captura da recusa][print-recusa] · [Captura com cupom][print-pix] |
| **RF04 — Kit, raio e retirada** | Testar endereço no raio e fora do raio, termo ausente, retirada e confirmação do pedido. Na busca, conferir origem por CEP, número ou posição e testar número indisponível. | **Aprovado no fluxo simulado.** O exemplo controlado mostra cerca de 2,3 km até o Quintal do Vale. [API SQLite][log-sqlite] · [Jornada e geolocalização][log-jornada] · [Captura da distância][print-distancia] · [Pedido no painel][print-pedido] |
| **RF05 — Cadastro e login do cozinheiro** | Testar cadastro válido, nome abaixo de três caracteres, senha abaixo de seis, e-mail inválido ou duplicado e login com senha incorreta. | **Aprovado em teste.** O cadastro válido permite continuar para o checkout. [API local e adaptador][log-api] · [API SQLite][log-sqlite] · [Jornada][log-jornada] |
| **RF06 — Comunidade** | Tentar publicar sem acesso à receita, com comentário vazio ou com arquivo incompatível. Publicar dúvida com foto válida após a compra e responder como criador da receita. | **Aprovado em teste.** Os casos inválidos foram bloqueados. [API SQLite][log-sqlite] · [Fluxo no Chromium][log-video] |
| **RF07 — Perfil da conta** | Alterar o nome e verificar a atualização em `/me`. Testar troca de senha com senha atual inválida e válida. Conferir histórico de pedidos e transações. | **Aprovado em teste.** O perfil reflete a alteração. [API SQLite][log-sqlite] · [Integração anterior com Supabase Auth][log-auth] · [Histórico do cozinheiro][print-historico] |
| **RF08 — Catálogo e filtros** | Buscar por ingrediente, abrir uma receita por link direto, recarregar e consultar um link inexistente. Conferir a tela de catálogo com seus filtros. | **Aprovado nos cenários exercitados.** [Regressão no Chromium][log-browser] · [Captura do catálogo][print-catalogo] |
| **RF09 — Exclusão de conta** | Rejeitar senha ou confirmação incorreta. Excluir com a senha atual e `EXCLUIR`. Conferir remoção dos dados associados e falha ao tentar entrar novamente. | **Aprovado em ambiente isolado.** A validação da revisão no Supabase hospedado segue no roteiro de homologação. [Chromium][log-browser] · [API SQLite][log-sqlite] · [PostgreSQL][log-postgres] |

## Requisitos não funcionais

| ID e requisito | Procedimento e critério de aceite | Resultado e evidência |
|---|---|---|
| **RNF01 — Web e aplicativo móvel** | Carregar as páginas principais no navegador em larguras de celular, tablet e desktop. | **Parcial no escopo da ERS.** A versão web foi verificada a 360, 768 e 1280 px. O aplicativo móvel separado permanece futuro. [Rotas no Chromium][log-video] |
| **RNF02 — Proteção de videoaula** | Solicitar o link de aula de criador sem acesso e após compra. Investigar o uso do player externo no navegador. | **Parcial no escopo da ERS.** A API restringe a entrega do link. Compartilhamento e incorporação seguem as regras do provedor. [API SQLite][log-sqlite] · [PostgreSQL][log-postgres] · [Player no Chromium][log-video] |
| **RNF03 — Identificação na ficha PDF** | Baixar a ficha após desbloquear a receita e verificar o formato PDF e o e-mail da conta no arquivo. | **Aprovado em Chromium.** [Log de download][log-browser] |
| **RNF04 — Modo cozinha** | Simular compra e abrir a aba Receita para verificar a liberação da interface de preparo. | **Aprovado no cenário de acesso.** A captura mostra o checklist e os controles de fonte. [Liberação no Chromium][log-browser] · [Captura do modo cozinha](sprint-3/evidencias/03-modo-cozinha.png) |
| **RNF-R — Responsividade** | Verificar rotas em 360, 768 e 1280 px e concluir o checkout a 390 px sem transbordamento horizontal da página. | **Aprovado nas larguras verificadas.** [Rotas e larguras][log-video] · [Checkout móvel][log-browser] · [Captura a 390 px](sprint-3/evidencias/04-retirada-mobile.png) |
| **RNF05 — Conta e sessão** | Testar rota protegida sem login, senha incorreta, renovação de sessão e bloqueio de acesso ao comprovante por perfis sem permissão. | **Aprovado nos cenários de segurança testados.** A renovação foi exercitada com adaptador simulado. A permissão do comprovante foi verificada em PostgreSQL isolado. [API e adaptador][log-api] · [Permissões do PostgreSQL][log-postgres] |
| **RNF06 — Persistência compartilhada** | Consultar pedido e transação em perfis diferentes usando o mesmo SQLite. Entrar em um segundo cliente com o Supabase Auth local e recuperar um acesso comprado. | **Aprovado em ambiente isolado.** A evidência do segundo cliente vem da integração anterior em contêineres. [Jornada SQLite][log-jornada] · [Integração com Auth][log-auth] |
| **RNF07 — Continuidade** | Simular falha no ping do Supabase e abrir a demonstração com `?demo=1`. | **Aprovado em teste.** O adaptador desativa o modo Supabase se o ping falha e a demonstração funciona sem chamadas ao banco. Os dados locais ficam naquele navegador. [Adaptador simulado][log-api] · [Demonstração no Chromium][log-jornada] |
| **RNF08 — Privacidade da conta** | Confirmar exclusão autenticada, remoção do comprovante junto ao perfil e restrição de leitura do arquivo à administração. | **Aprovado para os controles testados em ambiente isolado.** [API SQLite][log-sqlite] · [Exclusão e permissões no PostgreSQL][log-postgres] · [Aviso de privacidade no cadastro][print-cadastro] |
| **RNF09 — Testabilidade** | Executar `npm test` e repetir as suítes adicionais conforme os comandos de reprodução. | **Aprovado.** O comando padrão executou 46 testes na referência anterior. As suítes de SQLite, SQL e Chromium têm logs próprios. [Saída do npm test][log-api] · [Suítes do projeto](../tests/) |

## Testes de segurança

A revisão complementar cobre **RNF05 — Conta e sessão**, **RNF08 — Privacidade da conta** e os controles de acesso de **RF01**, **RF02** e **RF09**. Foram usados bancos descartáveis, contas fictícias e respostas simuladas no adaptador Supabase.

| Controle | Resultado esperado e observado | Evidência |
|---|---|---|
| Cadastro e privilégios | O cadastro público que solicita perfil administrativo cria uma conta de cozinheiro. A tentativa de abrir a curadoria com essa conta retorna **403**. O gatilho do Supabase local também registra o perfil como amador. | [API Node com SQLite][seg-sqlite] · [Verificação no PostgreSQL][seg-postgres] |
| Autenticação e sessão | A senha incorreta e o acesso a rotas protegidas sem login retornam **401**. O adaptador renova sessões expiradas e limpa a sessão quando o Supabase simulado rejeita o token. | [API local e adaptador][seg-api] |
| Autorização por perfil e propriedade | Um chef não edita receita de outro criador. O comprovante de qualificação só pode ser lido pela administração, e o link de uma videoaula de criador exige autorização. | [API Node com SQLite][seg-sqlite] · [Verificação no PostgreSQL][seg-postgres] |
| Acesso direto ao banco | As 11 tabelas da aplicação estão com **Row Level Security** habilitado no esquema testado. Os papéis `anon` e `authenticated` não têm permissão direta para ler, inserir, atualizar ou excluir nessas tabelas. | [Verificação no PostgreSQL][seg-postgres] |
| Exclusão e privacidade | O sistema exige senha e confirmação para excluir a conta. Os cenários verificam a remoção dos dados associados, o bloqueio de um novo login e a exclusão do comprovante vinculado ao criador. | [API Node com SQLite][seg-sqlite] · [Verificação no PostgreSQL][seg-postgres] · [Fluxo no navegador][log-browser] |

Na reexecução complementar, `npm test` passou com **47 testes**. Foram 31 cenários de negócio e 16 do adaptador. Os 31 cenários de negócio também passaram na API HTTP sobre SQLite. A suíte de PostgreSQL isolado passou com as novas verificações de RLS e de perfil de cadastro. Os resultados se referem aos controles listados. A validação com as configurações e permissões atuais do Supabase hospedado ainda precisa ser realizada.

[seg-api]: sprint-3/evidencias/seguranca/01-local-e-adaptador.txt
[seg-sqlite]: sprint-3/evidencias/seguranca/02-sqlite.txt
[seg-postgres]: sprint-3/evidencias/seguranca/03-postgres.txt

## Evidências da execução

Os logs desta revisão estão em [evidencias/requisitos](sprint-3/evidencias/requisitos/). As capturas complementam os logs e usam contas e dados fictícios. O [manual ilustrado](sprint-3/MANUAL-APLICACAO.md) mostra os fluxos completos de cozinheiro, criador e administração.

A geocodificação e a incorporação de YouTube e Vimeo foram simuladas nos testes de navegador que dependem desses serviços. A validação hospedada do SQL e dos fluxos está no [roteiro de homologação](sprint-3/HOMOLOGACAO.md).

[log-api]: sprint-3/evidencias/requisitos/01-local-e-adaptador.txt
[log-sqlite]: sprint-3/evidencias/requisitos/02-sqlite.txt
[log-postgres]: sprint-3/evidencias/requisitos/03-postgres.txt
[log-browser]: sprint-3/evidencias/requisitos/04-chromium.txt
[log-jornada]: sprint-3/evidencias/requisitos/05-jornada.txt
[log-video]: sprint-3/evidencias/requisitos/06-video.txt
[log-auth]: sprint-3/evidencias/taubate/auth-integracao.txt
[print-certificado]: sprint-3/imagens-manual/09-curadoria-certificado.webp
[print-recusa]: sprint-3/imagens-manual/03-cartao-recusado.webp
[print-pix]: sprint-3/imagens-manual/04-pix-com-cupom.webp
[print-distancia]: sprint-3/imagens-manual/07-distancia-taubate.webp
[print-pedido]: sprint-3/imagens-manual/13-painel-pedido.webp
[print-historico]: sprint-3/imagens-manual/05-historico-comprador.webp
[print-catalogo]: sprint-3/imagens-manual/14-catalogo.webp
[print-cadastro]: sprint-3/imagens-manual/15-cadastro-cozinheiro.webp

## Histórico de verificações da Sprint

### Jornada de restaurante e comprador

O Chromium cadastrou e aprovou um restaurante, publicou três receitas, retomou o checkout após o cadastro de cozinheiro e registrou recusa, Pix com cupom, assinatura e pedido de kit. O teste também verificou que o modo de demonstração não usa a API nem o Supabase. Os endereços do YouTube vêm dos vídeos públicos do canal indicado. A reprodução externa encontrou erro de certificado no navegador de teste. [Guia](sprint-3/JORNADA-DEMONSTRACAO.md) · [Evidências](sprint-3/evidencias/jornada/)

### Fechamento da ERS 3.0

| Verificação | Resultado | Evidência |
|---|---|---|
| Regras locais, SQLite e adaptador Supabase | 29 cenários no local, 29 no SQLite e 15 no adaptador simulado. Incluem rejeição de foto, nota inválida, falta de acesso e campos obrigatórios do kit. | [Local](sprint-3/evidencias/fechamento-ers/local.txt) · [SQLite](sprint-3/evidencias/fechamento-ers/sqlite.txt) |
| PostgreSQL e autenticação | Aplicação do SQL, autorização, kit, publicação com acesso, perfil e exclusão. | [GoTrue e PostgREST](sprint-3/evidencias/fechamento-ers/auth-integracao.txt) · [PGlite](sprint-3/evidencias/fechamento-ers/postgres.txt) |
| Migração de base existente | Kits e pedidos da versão anterior mantiveram os dados no SQLite e no PostgreSQL. | [Migração](sprint-3/evidencias/fechamento-ers/migracao.txt) |
| Chromium | 18 rotas em três larguras. Vídeo, compra, foto inválida e válida, dúvida sem nota, porções e orientação no pedido. | [Log](sprint-3/evidencias/fechamento-ers/chromium.txt) |

### Revisão de videoaulas

| Execução | Resultado | Evidência |
|---|---|---|
| Armazenamento local e SQLite | 29 cenários em cada ambiente, incluindo acesso à videoaula | [Local e adaptador](sprint-3/evidencias/revisao-video/local.txt) · [SQLite](sprint-3/evidencias/revisao-video/sqlite.txt) |
| PostgreSQL (PGlite) | Migração reaplicada, com validação de URL e autorização da RPC de aula | [Log](sprint-3/evidencias/revisao-video/postgres.txt) |
| GoTrue e PostgREST com PostgreSQL descartável | Migração aplicada duas vezes. Autenticação, compra, vídeo, kit, comunidade, senha e exclusão passaram | [Log](sprint-3/evidencias/revisao-video/auth-integracao.txt) |
| Chromium | 18 rotas a 360, 768 e 1280 px. WebM reproduzido, publicação com prévia e vídeo liberado após compra. YouTube e Vimeo testados com o destino incorporado simulado | [Log](sprint-3/evidencias/revisao-video/browser.txt) |
| Regressão Chromium | Catálogo, compra, PDF, retirada e exclusão | [Log](sprint-3/evidencias/revisao-video/browser-base.txt) |

O [roteiro de homologação](sprint-3/HOMOLOGACAO.md) explica como reproduzir o teste com GoTrue e PostgREST reais e concluir a etapa hospedada.

## Reproduzir

Na raiz do repositório:

```bash
npm test
DB_FILE=/tmp/gm-sprint3-qa.sqlite PORT=3811 npm start
```

Em outro terminal:

```bash
API_URL=http://127.0.0.1:3811/api node tests/api.test.js
```

Para executar os testes opcionais com dependências instaladas fora do código da aplicação:

```bash
qa_dir=$(mktemp -d)
npm install --prefix "$qa_dir" playwright@1.65.1 @electric-sql/pglite@0.6.1
NODE_PATH="$qa_dir/node_modules" node tests/sprint3-postgres.test.cjs
NODE_PATH="$qa_dir/node_modules" CHROMIUM_BIN=/usr/bin/chromium \
  GM_TEST_EVIDENCE=/tmp/gm-sprint3-evidencias node tests/sprint3-browser.test.cjs
NODE_PATH="$qa_dir/node_modules" CHROMIUM_BIN=/usr/bin/chromium \
  GM_TEST_URL=http://127.0.0.1:3811 node tests/sprint3-jornada.test.cjs
NODE_PATH="$qa_dir/node_modules" CHROMIUM_BIN=/usr/bin/chromium \
  GM_TEST_URL=http://127.0.0.1:3811 node tests/sprint3-video-browser.test.cjs
```

Use um Chromium instalado, indicando seu caminho em `CHROMIUM_BIN`. O teste de interface cria dados em um banco descartável. Para um teste sem acesso à CDN, baixe o arquivo jsPDF 2.5.1 usado pelo front e defina `GM_TEST_JSPDF` com o caminho da cópia local. O teste SQL cria um banco em memória com o formato mínimo de `auth.users` e `auth.uid()`, além das funções e tabelas reais do projeto.

## Homologação da versão publicada

O [registro histórico](EVIDENCIAS_SUPABASE.md) tem capturas de conta, compra e administração da versão anterior. A homologação do SQL e dos fluxos da revisão no Supabase hospedado continua pendente. GoTrue e PostgREST reais já foram exercitados em contêineres locais. Use contas descartáveis e registre data, usuário de teste e resultado destes fluxos:

1. Cadastro, autenticação e abertura da mesma conta em segundo navegador.
2. Envio de comprovante fictício, leitura pela administração, bloqueio para outros perfis, aprovação do criador, publicação e despublicação de receita.
3. Compra da receita-base e de receita publicada, com cupom, recusa de cartão e acesso liberado via PIX.
4. Kit com CEP interno, externo e retirada, com conferência do pedido no painel.
5. Post, resposta, atualização de perfil, senha e exclusão de conta com tentativa de login posterior.
6. Download da ficha e leitura da marca d’água, navegação por teclado e compatibilidade em celular real.
