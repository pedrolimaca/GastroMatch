# Documentação da API

Base: `/api` (mesmo endereço do site quando se usa `npm start`, ou o valor de `GM_API_BASE` em `js/config.js`).
Formato: JSON. Autenticação: cabeçalho `Authorization: Bearer <token>`, recebido no login ou no cadastro (validade de 7 dias, token HMAC da API Node).
Erros: resposta `{ "message": "texto para o usuário" }` com o status HTTP correspondente.

| Status | Significado |
|---|---|
| 200 | Sucesso |
| 400 | JSON inválido |
| 401 | Sem login ou credenciais incorretas |
| 402 | Pagamento recusado ("Transação não autorizada") |
| 403 | Sem permissão (perfil errado ou criador não aprovado) |
| 404 | Recurso inexistente ou de outro criador |
| 409 | E-mail já cadastrado |
| 413 | Requisição maior que 8 MB |
| 422 | Dado inválido (validação de negócio) |

## Autenticação

| Método e rota | Acesso | Corpo | Resposta e erros |
|---|---|---|---|
| `POST /auth/register` | Público | `name`, `email`, `password` (mín. 6), `kind` (`amador` ou `criador`). Para criador: `tipo`, `doc`, `raio` (1 a 15), `termo` (obrigatório `true`) | `{ token, user }`. 422 (nome, e-mail, senha, termo sanitário, documento, raio), 409 |
| `POST /auth/login` | Público | `email`, `password` | `{ token, user }`. 401 |
| `POST /auth/logout` | Qualquer | vazio | `{}` |
| `GET /me` | Qualquer | | `{ user, creator, access[], subs[], orders[], tx[] }`. `user` é `null` sem login |
| `PATCH /me` | Logado | `{ name }` | Atualiza o nome. 422 se tiver menos de 3 letras. Devolve `{ user }` |
| `POST /me/password` | Logado | `{ current, password }` | Troca a senha. 401 se a atual estiver errada, 422 se a nova tiver menos de 6 caracteres |
| `POST /me/delete` | Logado | `{ password, confirm }` | Exclui a própria conta e todos os dados dela. `confirm` deve ser `EXCLUIR`. 401 se a senha estiver errada, 422 se a confirmação não for `EXCLUIR`, 403 para administrador. Devolve `{}` |

## Receitas e catálogo

| Método e rota | Acesso | Corpo | Resposta e erros |
|---|---|---|---|
| `GET /recipes` | Público | | `{ recipes[], creators[] }` somente receitas publicadas de criadores aprovados. Fornece `hasVideo` |
| `GET /recipes/:id/video` | Administrador, criador da receita, comprador ou assinante | | `{ video }`. 401 (sem sessão), 403 (sem acesso), 404 (receita indisponível). |
| `POST /recipes` | Criador aprovado | `name`, `price` > 0, `minutes` > 0, `restricao`, `categoria`, `desc`, `ingredientes` e `instrucoes` (um por linha), `video`, `img`, `kitPrice`, `kitPortions`, `kitGuide`, `draft` | `{ recipe }`. 403 se pendente ou rejeitado, 422 |
| `PATCH /recipes/:id` | Dono da receita | mesmos campos, ou só `status` (`publicada` ou `rascunho`) | `{ recipe }`. 404 se for de outro criador |
| `DELETE /recipes/:id` | Dono da receita | | `{}`. 404 |

O campo `video` aceita um endereço HTTPS ou texto vazio para remover o link. O dono pode continuar editando receitas com links antigos e substituí-los quando necessário.

Para kit com preço positivo, envie `kitPortions` como texto de uma linha por item (por exemplo, `Arroz | 200 g`) e `kitGuide` com a orientação de aproveitamento. O histórico do pedido inclui `kitGuide` com o texto da compra.

Categorias aceitas: `alta`, `massas`, `carnes`, `brasileiras`, `vegetarianas`, `sobremesas`.

## Compras (RF03, RF04, RN02, RN03, RN05)

`POST /checkout`, acesso: cozinheiro amador.

| Campo | Descrição |
|---|---|
| `type` | `receita`, `assinatura` ou `kit` |
| `refId` | ID da receita-base ou publicada. Para assinatura, ID do criador |
| `chefId` | Opcional, conferido com o criador associado ao item |
| `metodo` | `cartao` ou `pix` |
| `cardScenario` | Para cartão de demonstração, escolha `approved` ou `refused` |
| `card` | Campo legado para clientes de teste que usam 13 a 19 dígitos fictícios. Final `0000` simula recusa. |
| `cupom` | `GASTRO10` (10%) ou `CHEF20` (20%) |
| Só para kit | `termo` (obrigatório), `entrega` (`entrega` ou `retirada`), `cep` e `origin` como par numérico [latitude, longitude] (exigidos para entrega), `slot` (janela) |

O total é apurado pela API a partir do catálogo e do cupom. O preço e o título enviados por clientes antigos são ignorados. Pagamentos são simulados.

Resposta 200: `{ tx, order }` (`order` só no kit). Erros: 402 pagamento recusado (a transação fica registrada como RECUSADA e nada é liberado), 422 (cupom inválido, termo sanitário, CEP inválido, endereço fora do raio), 403 (conta de criador ou admin), 404 (item indisponível ou criador não aprovado).

Exemplo de recusa:

```
curl -X POST http://localhost:3000/api/checkout -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"type":"receita","refId":"risoto-funghi","chefId":"torino","metodo":"cartao","cardScenario":"refused"}'
# 402 {"message":"Transação não autorizada. Tente outro cartão ou PIX."}
```

## Comunidade (RF06)

| Método e rota | Acesso | Corpo | Resposta e erros |
|---|---|---|---|
| `GET /posts` | Público | | `{ posts[] }` |
| `POST /posts` | Cozinheiro com compra da receita ou assinatura do criador | `recipeId`, `caption`, `stars` (inteiro de 0 a 5, zero para dúvida), `img` opcional | `{ post }`. 403 sem acesso, 404 se a receita estiver indisponível e 422 para dados inválidos. O criador é identificado pela receita. |
| `POST /posts/:id/reply` | Criador aprovado dono do chef | `text` | `{ post }`. 403 se o post for de outro restaurante |

## Painel do criador

| Método e rota | Acesso | Corpo | Resposta e erros |
|---|---|---|---|
| `GET /dashboard` | Criador | | `{ creator, recipes[], orders[], tx[], posts[], subs }`. Listas vazias se não aprovado |
| `PATCH /creator` | Criador aprovado | `raio` (1 a 15) | `{ creator }`. 422 |
| `PATCH /orders/:id` | Criador aprovado dono do pedido | `status` (`AGUARDANDO`, `CONFIRMADO`, `ENTREGUE`) | `{ order }`. 404, 422 |

## Administração (RN01)

| Método e rota | Acesso | Resposta e erros |
|---|---|---|
| `GET /admin/overview` | Admin | `{ creators[], users[], tx[], recipes[] }`. 403 para outros perfis |
| `POST /admin/creators/:id/approve` | Admin | `{ creator }` com status `APROVADO` |
| `POST /admin/creators/:id/reject` | Admin | `{ creator }` com status `REJEITADO` |

## Utilitário

`GET /health` devolve `{ "ok": true, "db": "sqlite" }`. O front usa essa rota para detectar o servidor.

## Contas de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@gastromatch.com | admin123 |
| Chef aprovado | chef@gastromatch.com | chef123 |
| Chef pendente | beatriz@email.com | 123456 |
| Cozinheira | marina@email.com | 123456 |

## Supabase

O adaptador `js/supabase.js` conserva o contrato acima para a interface. A autenticação usa `/auth/v1`. O restante usa `POST /rest/v1/rpc/<funcao>` com chave pública no cabeçalho `apikey` e, nos fluxos restritos, token Bearer do Auth.

| Operação | RPC |
|---|---|
| Disponibilidade, catálogo e perfil | `gm_ping`, `gm_recipes`, `gm_me` |
| Nome e exclusão | `gm_update_name(p_name)`, `gm_delete_account(p_confirm, p_password)` |
| Videoaula | `gm_recipe_video(p_id)` |
| Receitas | `gm_recipe_create(p_data)`, `gm_recipe_update(p_id, p_data)`, `gm_recipe_delete(p_id)` |
| Checkout | `gm_checkout(p_data)` |
| Comunidade | `gm_posts`, `gm_post_create(p_data)`, `gm_post_reply(p_id, p_text)` |
| Painéis | `gm_dashboard`, `gm_creator_radius(p_raio)`, `gm_order_status(p_id, p_status)`, `gm_admin_overview`, `gm_admin_creator(p_id, p_acao)` |

O checkout RPC recebe `card_ok` em vez do número de cartão. Uma recusa devolve `refused: true` para preservar a transação no PostgreSQL. O adaptador apresenta status 402 à interface. Códigos PostgreSQL `GMxxx` são traduzidos para o status equivalente na aplicação. A troca de senha usa Supabase Auth. A exclusão verifica a senha novamente no PostgreSQL e remove a conta autenticada.

### Comprovante de qualificação

- `POST /creator/document` recebe `{ name, content }`, onde `content` é o arquivo em Base64. A conta autenticada envia apenas para o próprio perfil de criador. Formatos aceitos: PDF, PNG e JPEG de até 2 MB.
- `GET /admin/creators/:id/document` devolve `{ document: { name, mime, content } }`. O acesso exige conta administrativa. A listagem da curadoria recebe apenas nome e indicador de disponibilidade.
- Comprovantes registrados antes deste recurso têm apenas o nome. O criador pode reenviar pelo painel. No Supabase, reaplique `server/supabase.sql` para instalar as funções e a tabela privada; no SQLite, a tabela é criada ao iniciar o servidor.
