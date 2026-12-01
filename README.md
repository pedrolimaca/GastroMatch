# GastroMatch

O GastroMatch é um protótipo acadêmico que conecta cozinheiros amadores a chefs e restaurantes. A plataforma reúne receitas, videoaulas, kits de ingredientes e uma comunidade para avaliações e dúvidas. O projeto foi desenvolvido para o Projeto Integrador de Análise e Desenvolvimento de Sistemas do SENAI.

[Abrir o site](https://gastro-match.vercel.app/) · [Experimentar a demonstração](https://gastro-match.vercel.app/?demo=1#recipes) · **[Manual ilustrado da aplicação](docs/sprint-3/MANUAL-APLICACAO.md)** · [Entregáveis da Sprint 3](docs/sprint-3/README.md)

## O que cada perfil pode fazer

| Perfil | Recursos |
|---|---|
| Cozinheiro amador | Buscar por prato, chef ou ingrediente, combinar filtros, favoritar, simular compra avulsa ou assinatura, assistir à aula liberada, usar o modo cozinha, baixar a ficha em PDF, pedir kit e acompanhar o histórico. |
| Chef ou restaurante | Cadastrar o perfil, enviar ou reenviar comprovante para curadoria, publicar ou salvar rascunhos, adicionar videoaula e kit, configurar o raio, acompanhar pedidos e responder dúvidas. |
| Administrador | Revisar cadastros pendentes e comprovantes disponíveis, aprovar ou rejeitar criadores e consultar usuários e transações. |

**Pagamento e entrega são simulados.** O Pix de demonstração aprova imediatamente. O cartão permite testar aprovação e recusa sem preencher dados bancários. O cupom `GASTRO10` aplica 10%. O preço registrado vem do catálogo na camada de dados. Fora do raio, o cozinheiro pode escolher retirada.

### Primeiro teste

1. Abra o [Quintal do Vale](https://gastro-match.vercel.app/?demo=1#chef/quintal-do-vale), restaurante fictício de Taubaté com três receitas. Use o atalho **Cozinheira** no login da demonstração ou crie uma conta de teste.
2. Abra uma receita, clique no preço e simule **Cartão → Recusar cartão**. Depois aprove usando **Pix**, para conferir a liberação.
3. Abra [Restaurantes](https://gastro-match.vercel.app/?demo=1#nearby) e consulte o CEP de exemplo **12020-050**. Confira a distância em linha reta e a indicação de raio.
4. Para testar como criador, saia e use **Restaurante Quintal do Vale** no login de demonstração. Abra **Meu painel → Receitas**. O [manual ilustrado](docs/sprint-3/MANUAL-APLICACAO.md) detalha publicação, kit e curadoria.

## Instalação e execução

Requisitos para executar o servidor local ou os testes: **Git** e **Node.js 22.5 ou posterior**. A aplicação usa o SQLite integrado ao Node e dispensa a instalação de dependências para a execução padrão.

```bash
git clone https://github.com/pedrolimaca/GastroMatch.git
cd GastroMatch
npm start
```

Abra **http://localhost:3000**. O servidor serve a interface e a API e inicializa `server/gastromatch.db`. Use **Criar conta** ou os atalhos de teste da tela de login. O endereço **http://localhost:3000/api/health** confirma se o servidor e a API estão respondendo.

| Variável do servidor | Uso |
|---|---|
| `PORT` | Porta HTTP. Padrão `3000`. |
| `DB_FILE` | Caminho do SQLite. Use um caminho novo para começar com uma base de teste independente. |
| `JWT_SECRET` | Segredo para assinatura da sessão do Node. Quando ausente, o servidor usa um valor aleatório a cada reinício. |

Veja comandos para usar um banco descartável no **PowerShell, Linux ou macOS** e instruções de implantação no [manual técnico](docs/sprint-3/MANUAL.md).

## Arquitetura e dados

A interface usa **HTML, CSS e JavaScript**. O roteamento e as telas chamam uma camada de dados comum, que escolhe o ambiente disponível.

| Modo | Quando usar | Onde persistem os dados |
|---|---|---|
| Vercel + Supabase | Site estático conectado a um banco configurado | Supabase Auth e PostgreSQL. A aplicação usa funções RPC para aplicar regras e controlar acesso. |
| Node + SQLite | Desenvolvimento, apresentação e avaliação do fluxo completo | Arquivo SQLite servido pela API Node. Perfis de teste podem interagir na mesma base. |
| Demonstração no navegador | Experimentar sem configurar servidor | Armazenamento separado no navegador. A opção `?demo=1` força esse modo. Use dados fictícios. |

O servidor Node da mesma origem tem prioridade fora de `?demo=1`. Se o ambiente configurado estiver indisponível, o aplicativo pode usar armazenamento local. Os dados desse modo ficam no navegador e não são transferidos automaticamente para a nuvem.

### Estrutura de arquivos

```text
GastroMatch/
├── index.html                       # Entrada da aplicação
├── package.json                     # Comandos de execução e testes
├── css/
│   └── style.css                    # Estilos e layout responsivo
├── assets/                          # Imagens e mídia de demonstração
├── js/
│   ├── script.js                    # Navegação e catálogo
│   ├── features.js                  # Formulários, pagamento e painéis
│   ├── pages.js                     # Perfil, ajuda e privacidade
│   ├── api.js                       # Seleção do modo de dados e API local
│   ├── config.js                    # Configuração das conexões
│   ├── supabase.js                  # Adaptador para Supabase Auth e PostgreSQL
│   ├── checkout.js                  # Regras de compra e preços
│   ├── geo.js                       # Busca por endereço e cálculo de distância
│   ├── certificates.js             # Validação de comprovantes
│   ├── video.js                     # Validação e resolução de links de videoaulas
│   ├── community.js                 # Regras da comunidade
│   └── demo.js                      # Restaurante e receitas de demonstração
├── server/
│   ├── index.js                     # Servidor HTTP e API Node.js
│   ├── schema.sql                   # Estrutura do SQLite
│   ├── supabase.sql                 # Estrutura e funções do PostgreSQL
│   └── supabase-contas-demo.sql      # Preparação de contas de teste
├── tests/                           # Testes de negócio, integração e interface
└── docs/
    ├── ERS.md                       # Especificação de requisitos
    ├── API.md                       # Contrato da API
    ├── TESTES.md                    # Relatório e evidências
    ├── diagramas/                   # Arquitetura, DER e fluxos
    └── sprint-3/
        ├── MANUAL-APLICACAO.md        # Guia ilustrado para cozinheiro e chef
        ├── MANUAL.md                  # Instalação e implantação
        └── imagens-manual/            # Capturas de tela do guia
```

[Ver o diagrama de arquitetura](docs/diagramas/arquitetura.svg)

Para configurar a nuvem, aplique `server/supabase.sql` pelo SQL Editor do projeto Supabase de homologação e use somente as credenciais públicas adequadas em `js/config.js`. Valide as contas e permissões antes de atualizar o projeto publicado. A curadoria de arquivos e a validação de entrega por endereço dependem da versão atual do SQL no banco hospedado. [Roteiro de homologação](docs/sprint-3/HOMOLOGACAO.md)

## Testes

```bash
npm test
```

A suíte padrão cobre regras de negócio na demonstração local e chamadas do adaptador Supabase com respostas simuladas. A suíte de negócio também pode rodar contra o servidor SQLite usando `API_URL`. Os testes adicionais exercitam Chromium e PostgreSQL isolado. [Comandos, cobertura e evidências](docs/TESTES.md)

## Documentação da Sprint 3

| Material | Onde consultar |
|---|---|
| Manual de uso com capturas | [Cozinheiro, chef e curadoria](docs/sprint-3/MANUAL-APLICACAO.md) |
| Instalação e implantação | [Manual técnico](docs/sprint-3/MANUAL.md) |
| Requisitos, arquitetura e dados | [ERS](docs/ERS.md) · [Conferência da ERS](docs/sprint-3/CONFERENCIA-ERS.md) · [Diagramas e DER](docs/diagramas/README.md) |
| API e testes | [Contrato da API](docs/API.md) · [Relatório de testes](docs/TESTES.md) |
| Escopo e evolução | [Backlog](docs/BACKLOG.md) · [Limitações](docs/sprint-3/LIMITACOES.md) · [Matriz de rastreabilidade](docs/sprint-3/MATRIZ.md) |
| Mostra e participação | [Slides editáveis](docs/sprint-3/GastroMatch-Mostra.pptx) · [Roteiro](docs/sprint-3/ROTEIRO-MOSTRA.md) · [Participação individual](docs/sprint-3/PARTICIPACAO.md) |

**Equipe:** Kauan Alejandro da Rosa, Pedro de Lima Cavalcanti e Renan Ramos Capeleti. **Orientação:** Prof. Wesley Fioreze.
