# Distância a partir do endereço do cozinheiro

[Abrir a busca de restaurantes](https://gastro-match.vercel.app/#nearby) · [Abrir a demonstração em Taubaté](https://gastro-match.vercel.app/?demo=1#nearby)

1. Informe um CEP de rua. Preencha o número para consultar o ponto do imóvel, quando ele estiver disponível no mapa.
2. Clique em **Buscar endereço**. O resultado indica a origem usada e ordena os restaurantes por distância em linha reta.
3. Use **Usar minha localização** como alternativa. O navegador pede permissão para fornecer a posição do aparelho.
4. Antes de escolher entrega no checkout, confira o endereço e o raio. A retirada permanece disponível.

Exemplo de teste: o CEP **12020-050**, sem número, retorna um ponto de referência na Rua Duque de Caxias, em Taubaté. A distância aproximada desse ponto ao **Quintal do Vale** é **2,3 km** em linha reta. Para a Osteria Torino de demonstração, em Joinville, fica perto de **493 km**. O Quintal do Vale é fictício, com três receitas e quatro imagens ilustrativas novas.

## Origem, precisão e dados

- O criador cadastra o CEP e o número do endereço comercial em **Meu painel → Entrega**. As coordenadas desse endereço são usadas no catálogo e no checkout após a aprovação do perfil. Os estabelecimentos de demonstração têm coordenadas de referência.
- [BrasilAPI CEP v2](https://brasilapi.com.br/docs#tag/CEP-V2) consulta o CEP. Sem número, a distância usa o ponto de referência da rua retornado pelo serviço.
- [Photon](https://github.com/komoot/photon/blob/master/docs/api-v1.md) consulta a combinação de rua, cidade e número. Quando não há correspondência, o site mostra o erro. A busca não salta para um centro de cidade.
- A origem da busca fica em memória na aba. Use **Limpar localização** para apagar a origem e as distâncias da tela. A consulta externa usa os dados necessários ao endereço e o recurso de localização do aparelho segue a permissão do navegador.
- A estimativa usa linha reta, sem rota ou tempo de trânsito. Estabelecimentos sem coordenadas cadastradas não recebem uma distância inventada.

## Checkout no Supabase

A entrega no modo de demonstração e no Node usa a nova verificação. Na implantação Supabase, aplique [`server/supabase.sql`](../../server/supabase.sql) para ativar a forma nova de calcular o raio. O front libera a entrega por endereço somente quando a RPC do catálogo indica suporte a coordenadas. A aba de retirada continua disponível durante a transição.

O checkout é simulado. A API confirma o raio com as coordenadas informadas pelo aplicativo e os pontos configurados dos restaurantes. Uma operação de entrega real requer geocodificação autenticada no servidor e armazenamento do endereço completo.

## Verificação

O Chromium verificou a tela inicial sem distância, a resposta de CEP e número, o erro para número desconhecido e a posição do aparelho. Também verificou o cardápio, compra e retirada. As respostas de geocodificação do teste de interface são controladas para reprodução dos cenários. A consulta pública do CEP de exemplo foi conferida separadamente.

[Cardápio em Taubaté](evidencias/taubate/06-cardapio-demo.webp) · [Distância a partir do CEP](evidencias/taubate/07-distancia-taubate.webp) · [Log do navegador](evidencias/taubate/chromium.txt) · [Log da base](evidencias/taubate/auth-integracao.txt)
