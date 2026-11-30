# Conferência da ERS 3.0 com o GastroMatch

A conferência usa o documento entregue pela equipe, identificado como **GastroMatch_ERS.docx, versão 3.0 da Sprint 3**, e a versão do GitHub no commit `58d731b`, que integrou o PR de videoaulas. A revisão preserva os códigos e o escopo de demonstração da especificação.

## Requisitos funcionais

| ID | Estado na revisão | Onde verificar |
|---|---|---|
| RF01 | Cadastro pendente, termo e curadoria funcionam. O comprovante continua como referência ao nome do arquivo. A conferência documental real depende da equipe. | [Cadastro e painel](../../js/features.js), [API](../API.md) |
| RF02 | Rascunho, publicação e vídeo por link HTTPS funcionam. YouTube e Vimeo abrem no player quando o provedor permite. A API autoriza a entrega do link das aulas dos criadores. | [Guia de vídeo](VIDEOAULAS.md) |
| RF03 | Compra, recusa, cupom e assinatura de demonstração funcionam. O preço vem do catálogo validado na camada de dados. Gateway e cobrança recorrente são evolução. | [Logs de integração](evidencias/fechamento-ers/) |
| RF04 | Entrega estimada por CEP, retirada e pedido funcionam. A revisão adiciona porções e orientações de aproveitamento. As coordenadas de entrega permanecem aproximadas. | [Verificação no Chromium](evidencias/fechamento-ers/chromium.txt) |
| RF05 | Cadastro, duplicidade, login, senha incorreta e fluxo com Auth verificados. | [Logs de integração](evidencias/fechamento-ers/) |
| RF06 | Publicação para cozinheiro com acesso à receita por compra ou assinatura. Arquivo incompatível gera alerta. Nota de 0 a 5, dúvida sem nota, foto opcional e resposta do criador estão disponíveis. A compra ou assinatura comprova acesso para publicar. | [API](../API.md), [verificação no Chromium](evidencias/fechamento-ers/chromium.txt) |
| RF07 | Perfil, atualização de nome e troca de senha verificados. | [Log GoTrue e PostgREST](evidencias/fechamento-ers/auth-integracao.txt) |
| RF08 | Busca, filtros, catálogo, links diretos e recarga conferidos. | [Relatório](../TESTES.md) |
| RF09 | Exclusão verificada no modo local, no SQLite e com GoTrue e PostgREST em isolamento. A verificação no projeto hospedado continua pendente. | [Roteiro de homologação](HOMOLOGACAO.md) |

## Requisitos não funcionais e regras

| ID | Estado na revisão |
|---|---|
| RNF01 | Aplicação web responsiva. PWA ou aplicativo móvel ficam como evolução. |
| RNF02 | O acesso à fonte da aula de criadores é autorizado pela API. A proteção contra compartilhamento e cópia depende da hospedagem. |
| RNF03 | Ficha PDF com identificação da conta, conferida em Chromium. |
| RNF04 | Modo cozinha e navegação conferidos em larguras de celular, tablet e desktop. |
| RNF05 | Hash, sessão, RLS e controle de acesso testados. O segredo Node é aleatório por inicialização quando `JWT_SECRET` está ausente. |
| RNF06 | SQLite, PostgreSQL e acesso compartilhado em dois clientes verificados. A implantação hospedada desta revisão requer homologação. |
| RNF07 | A aplicação oferece modo local de demonstração. A interface informa que esses dados ficam no navegador. |
| RNF08 | Exclusão de conta e dados verificada em ambiente isolado com o Auth real. |
| RNF09 | `npm test` executa 29 cenários de negócio e 15 do adaptador. As suítes adicionais testam SQLite, PostgreSQL, Auth e navegador. |
| RN01 | Somente criadores aprovados publicam. A autenticidade do comprovante é responsabilidade da curadoria. |
| RN02 | A entrega é bloqueada fora do raio, com retirada como alternativa. |
| RN03 | Termo sanitário obrigatório no cadastro do criador e no pedido. |
| RN04 | Para cadastrar ou editar um kit, o criador informa quantidade e unidade por item e orientação de aproveitamento. O checkout mostra ambas, e a orientação da compra permanece no histórico do pedido. Kits e pedidos antigos ficam disponíveis com os dados que já tinham. |
| RN05 | Recusa é registrada e devolvida como erro 402 à interface. |
| RN06 | Conta administrativa é provisionada no banco. A exclusão pelo site é bloqueada. |
| RN07 | Exclusão do criador retira receitas, kits e respostas. Os históricos de compra dos demais usuários são preservados. |

## Fechamento

O preço aceito do navegador, a ausência de player incorporado e a falta de testes do SQL no Apêndice G descrevem uma versão anterior ao código já integrado. A comunidade e as orientações de kit foram tratadas nesta revisão.

O repositório já inclui [README](../../README.md), [diagramas](../diagramas/README.md), [API](../API.md), [matriz](MATRIZ.md), [manual](MANUAL.md), [backlog](../BACKLOG.md) e [apresentação editável](GastroMatch-Mostra.pptx). Para concluir a etapa hospedada, aplique o SQL da revisão em homologação, valide com contas descartáveis e só então coordene a atualização do banco e do front publicado. Cada integrante confirma a própria contribuição na ficha de participação. [Homologação](HOMOLOGACAO.md) · [Ficha individual](PARTICIPACAO.md)
