# Relatório de testes — Sprint 3

**Data da revisão** — 27/11/2026
**Ambientes** — Node.js 24.22.3, SQLite temporário, Chromium 156 / Playwright 1.62.1 e PostgreSQL local via PGlite 0.6.1 com Auth simulado.

| Execução | Resultado | Evidência |
|---|---|---|
| Regras de negócio em armazenamento local | 28 cenários passaram | [Log](sprint-3/evidencias/local.txt) |
| Adaptador Supabase com respostas simuladas | 15 cenários passaram | [Log](sprint-3/evidencias/local.txt) |
| As mesmas regras de negócio na API Node, sobre SQLite | 28 cenários passaram | [Log](sprint-3/evidencias/sqlite.txt) |
| SQL completo aplicado duas vezes, com catálogo, checkout e exclusão | Cinco grupos de verificações passaram | [Log](sprint-3/evidencias/postgres.txt) |
| Chromium sobre SQLite | Cinco fluxos de interface passaram, sem erros de execução do JavaScript capturados | [Log](sprint-3/evidencias/chromium.txt) |

## Jornada de restaurante e comprador

O Chromium cadastrou e aprovou um restaurante, publicou três receitas, retomou o checkout após o cadastro de cozinheiro e registrou recusa, Pix com cupom, assinatura e pedido de kit. O teste também verificou que o modo de demonstração não usa a API nem o Supabase. Os endereços do YouTube vêm dos vídeos públicos do canal indicado. A reprodução externa encontrou erro de certificado no navegador de teste. [Guia](sprint-3/JORNADA-DEMONSTRACAO.md) · [Evidências](sprint-3/evidencias/jornada/)

## Fechamento da ERS 3.0

| Verificação | Resultado | Evidência |
|---|---|---|
| Regras locais, SQLite e adaptador Supabase | 29 cenários no local, 29 no SQLite e 15 no adaptador simulado. Incluem rejeição de foto, nota inválida, falta de acesso e campos obrigatórios do kit. | [Local](sprint-3/evidencias/fechamento-ers/local.txt) · [SQLite](sprint-3/evidencias/fechamento-ers/sqlite.txt) |
| PostgreSQL e autenticação | Aplicação do SQL, autorização, kit, publicação com acesso, perfil e exclusão. | [GoTrue e PostgREST](sprint-3/evidencias/fechamento-ers/auth-integracao.txt) · [PGlite](sprint-3/evidencias/fechamento-ers/postgres.txt) |
| Migração de base existente | Kits e pedidos da versão anterior mantiveram os dados no SQLite e no PostgreSQL. | [Migração](sprint-3/evidencias/fechamento-ers/migracao.txt) |
| Chromium | 18 rotas em três larguras. Vídeo, compra, foto inválida e válida, dúvida sem nota, porções e orientação no pedido. | [Log](sprint-3/evidencias/fechamento-ers/chromium.txt) |

## Revisão de videoaulas

| Execução | Resultado | Evidência |
|---|---|---|
| Armazenamento local e SQLite | 29 cenários em cada ambiente, incluindo acesso à videoaula | [Local e adaptador](sprint-3/evidencias/revisao-video/local.txt) · [SQLite](sprint-3/evidencias/revisao-video/sqlite.txt) |
| PostgreSQL (PGlite) | Migração reaplicada, com validação de URL e autorização da RPC de aula | [Log](sprint-3/evidencias/revisao-video/postgres.txt) |
| GoTrue e PostgREST com PostgreSQL descartável | Migração aplicada duas vezes. Autenticação, compra, vídeo, kit, comunidade, senha e exclusão passaram | [Log](sprint-3/evidencias/revisao-video/auth-integracao.txt) |
| Chromium | 18 rotas a 360, 768 e 1280 px. WebM reproduzido, publicação com prévia e vídeo liberado após compra. YouTube e Vimeo testados com o destino incorporado simulado | [Log](sprint-3/evidencias/revisao-video/browser.txt) |
| Regressão Chromium | Catálogo, compra, PDF, retirada e exclusão | [Log](sprint-3/evidencias/revisao-video/browser-base.txt) |

O [roteiro de homologação](sprint-3/HOMOLOGACAO.md) explica como reproduzir o teste com GoTrue e PostgREST reais e concluir a etapa hospedada.

## Casos e evidências

| Caso | Resultado da revisão |
|---|---|
| CT005–CT009, cadastro, duplicidade, login, credenciais inválidas e campos obrigatórios | Testes de validação, autenticação e duplicidade em Node e SQLite. Criação de conta e início de sessão conferidos na interface. |
| Curadoria e publicação | Perfil pendente bloqueado, aprovação exigida, publicação e rascunho testados na API. |
| Checkout e cupom | Backend determina valor e nome do item. Referência inexistente, criador divergente e cupom inválido são recusados. Cartão recusado grava transação sem liberar acesso. [Recusa](sprint-3/evidencias/02-pagamento-recusado.png) |
| Catálogo e modo cozinha | Busca por ingrediente, navegação direta e recarga. Pagamento simulado libera ingredientes e passos. [Catálogo](sprint-3/evidencias/01-catalogo.png), [Modo cozinha](sprint-3/evidencias/03-modo-cozinha.png) |
| Kits | CEP fora do raio, falta de termo, receita sem kit e modalidade inválida bloqueiam a compra. A retirada válida cria pedido. [Checkout a 390 px](sprint-3/evidencias/04-retirada-mobile.png) |
| Comunidade e painel | Publicação, resposta, pedido no painel do criador e mudança de status testados pela API. |
| Perfil e exclusão | Nome, senha e exclusão conferidos pelas suítes. Chromium confirma exclusão e falha de novo login. SQL verifica senha atual e exclusão dos dados em cascata. |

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
npm install --prefix "$qa_dir" playwright@1.62.1 @electric-sql/pglite@0.6.1
NODE_PATH="$qa_dir/node_modules" node tests/sprint3-postgres.test.cjs
NODE_PATH="$qa_dir/node_modules" CHROMIUM_BIN=/usr/bin/chromium \
  GM_TEST_EVIDENCE=/tmp/gm-sprint3-evidencias node tests/sprint3-browser.test.cjs
```

Use um Chromium instalado, indicando seu caminho em `CHROMIUM_BIN`. O teste de interface cria dados em um banco descartável. Para um teste sem acesso à CDN, baixe o arquivo jsPDF 2.5.1 usado pelo front e defina `GM_TEST_JSPDF` com o caminho da cópia local. O teste SQL cria um banco em memória com o formato mínimo de `auth.users` e `auth.uid()`, além das funções e tabelas reais do projeto.

## Homologação da versão publicada

O [registro histórico](EVIDENCIAS_SUPABASE.md) tem capturas de conta, compra e administração da versão anterior. A aplicação do SQL e do front no Supabase hospedado continua pendente. GoTrue e PostgREST reais já foram exercitados em contêineres locais. Use contas descartáveis e registre data, usuário de teste e resultado destes fluxos:

1. Cadastro, autenticação e abertura da mesma conta em segundo navegador.
2. Aprovação de criador, publicação e despublicação de receita.
3. Compra da receita-base e de receita publicada, com cupom, recusa de cartão e acesso liberado via PIX.
4. Kit com CEP interno, externo e retirada, com conferência do pedido no painel.
5. Post, resposta, atualização de perfil, senha e exclusão de conta com tentativa de login posterior.
6. Download da ficha e leitura da marca d’água, navegação por teclado e compatibilidade em celular real.
