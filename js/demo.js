/* Cardápio fictício para a jornada de demonstração do GastroMatch. */
(function(root){
  const restaurant = {
    name:'Cozinha da Vila', email:'restaurante@exemplo.test', password:'DemoVila123',
    chefId:'cozinha-da-vila', raio:5
  };
  const recipes = [
    {
      name:'Linguine ao tomate e manjericão', categoria:'massas', desc:'Massa finalizada na frigideira com molho de tomate e ervas.',
      restricao:'vegetariano', price:24.90, kitPrice:39.90, minutes:30, img:'assets/tagliatelle.webp',
      video:'https://www.youtube.com/watch?v=P43TRvriTOo',
      ingredientes:'200 g de linguine\n1 lata de tomate pelado\n1 dente de alho\nAzeite e manjericão\nQueijo ralado opcional',
      instrucoes:'Perfume o azeite com alho e junte o tomate.\nCozinhe a massa até ficar firme e reserve um pouco da água.\nTermine a massa no molho, soltando a mistura com a água reservada. Finalize com manjericão.',
      kitPortions:'Linguine | 200 g\nTomate pelado | 1 lata\nAlho | 1 unidade\nManjericão | 1 maço',
      kitGuide:'Separe as folhas de manjericão antes do preparo. Use o restante para temperar uma salada.'
    },
    {
      name:'Legumes assados com alecrim', categoria:'vegetarianas', desc:'Legumes dourados no forno com azeite e ervas.',
      restricao:'vegano', price:19.90, kitPrice:0, minutes:40,
      video:'https://www.youtube.com/watch?v=2Kw_IPbiBRg',
      ingredientes:'1 abobrinha\n1 cenoura\n1 cebola roxa\n2 colheres de azeite\nAlecrim, sal e pimenta',
      instrucoes:'Aqueça o forno a 220 °C e corte os legumes em pedaços parecidos.\nTempere com azeite, alecrim, sal e pimenta. Espalhe os legumes numa assadeira.\nAsse até ficarem macios e dourados, virando na metade do tempo.'
    },
    {
      name:'Mousse de chocolate meio amargo', categoria:'sobremesas', desc:'Sobremesa de chocolate com creme batido, servida gelada.',
      restricao:'vegetariano', price:17.90, kitPrice:0, minutes:25,
      video:'https://www.youtube.com/watch?v=A_fnqvDg7Co',
      ingredientes:'150 g de chocolate meio amargo\n250 ml de creme de leite fresco gelado\nRaspas de chocolate para servir',
      instrucoes:'Derreta o chocolate e espere amornar.\nBata o creme até formar picos suaves e incorpore-o delicadamente ao chocolate.\nDivida em taças e leve à geladeira até firmar. Sirva com raspas.'
    }
  ];
  const demo = { restaurant, recipes };
  if(typeof module !== 'undefined') module.exports = demo;
  else root.Demo = demo;
})(globalThis);
