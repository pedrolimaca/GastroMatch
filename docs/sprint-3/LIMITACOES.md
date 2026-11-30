# Limitações e propostas de evolução

| Limitação observada | Proposta de evolução |
|---|---|
| Pagamento usa PIX ou cartão fictício. Assinatura de demonstração não renova nem expira automaticamente. | Integrar gateway, recorrência, idempotência, conciliação e webhooks. |
| A distância usa endereço localizado ou GPS e é calculada em linha reta. Alguns CEPs ou números ficam sem coordenadas nas bases. | Validar endereço de entrega no servidor e integrar rota viária quando for necessária. |
| Curadoria recebe nome do comprovante. Não valida sua autenticidade digital. Fotos são armazenadas como texto. | Armazenar comprovantes em bucket privado com auditoria e regras de acesso. Armazenar imagens separadamente. |
| O cadastro de kit registra porção, unidade e orientação em texto. Kits legados conservam os dados que tinham. O MVP não mede estoque nem aproveitamento real. | Estruturar as unidades para cálculo de estoque e acompanhar o uso das porções. |
| A API entrega links de aulas publicadas conforme autorização. Ingredientes e instruções ainda integram os dados do catálogo. Links hospedados externamente seguem as regras do provedor e podem ser compartilhados. | Separar metadados públicos do restante do conteúdo. Integrar hospedagem privada de vídeos com links temporários e envio de arquivos pela plataforma. |
| Aplicação web responsiva com recursos externos (algumas imagens, fontes e jsPDF). | Completar a distribuição local dos ativos essenciais para conexão instável e avaliar PWA ou aplicativo móvel. |
| Dados do modo local ficam no navegador e não são transferidos para a nuvem. | Exibir status explícito e oferecer migração controlada ou seleção de ambiente. |
| Ambiente público existente e dados históricos de demonstração dependem do projeto Supabase e dos administradores. | Homologar a migração em um projeto isolado e conferir que contas públicas de demonstração não têm privilégios na implantação compartilhada. |
| Eventos de negócio são gravados e recursos de acesso têm unicidade. Falta uma chave de idempotência no checkout. | Introduzir chave por tentativa e testes de repetição e concorrência antes de uma cobrança real. |
