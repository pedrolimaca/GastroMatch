/* Restaurante e cardápio ilustrativos de Taubaté, disponíveis no modo de teste. */
(function(root){
  const restaurant = {
    name:'Quintal do Vale', email:'restaurante@exemplo.test', password:'DemoVale123',
    chefId:'quintal-do-vale', raio:5, city:'Taubaté, SP', cover:'assets/quintal-do-vale.webp',
    bio:'Restaurante fictício de Taubaté inspirado na cozinha do Vale do Paraíba. O cardápio de demonstração reúne frango com fubá, feijão com mandioca e a combinação de queijo com goiabada.'
  };
  const recipes = [
    {
      name:'Frango crocante com polenta e couve', categoria:'brasileiras', desc:'Frango com crosta de fubá acompanhado de polenta cremosa e couve.',
      restricao:'sem restrição', price:24.90, kitPrice:39.90, minutes:45, img:'assets/quintal-frango.webp',
      video:'https://www.youtube.com/watch?v=BB0UKa1sTEc',
      ingredientes:'400 g de filé de frango\n90 g de fubá para empanar\n120 g de fubá para polenta\n1 maço de couve\nAlho, limão, sal e azeite',
      instrucoes:'Tempere o frango com limão, alho e sal. Passe os filés no fubá.\nRegue com azeite e asse a 220 °C até dourar e o centro chegar a 74 °C.\nCozinhe o fubá da polenta em água, mexendo até ficar cremoso. Refogue a couve e sirva junto.',
      kitPortions:'Filé de frango | 400 g\nFubá | 210 g\nCouve | 1 maço\nLimão | 1 unidade',
      kitGuide:'Separe o fubá da polenta antes de empanar o frango. Aproveite os talos da couve picados em um refogado.'
    },
    {
      name:'Feijão com mandioca e legumes', categoria:'vegetarianas', desc:'Feijão temperado com mandioca macia e legumes salteados.',
      restricao:'vegano', price:19.90, kitPrice:0, minutes:40, img:'assets/quintal-feijao.webp',
      video:'https://www.youtube.com/watch?v=6s_IUd6bLWo',
      ingredientes:'2 xícaras de feijão cozido\n350 g de mandioca descascada\n1 pimentão\n1 cebola\n150 g de quiabo\nAlho, azeite e sal',
      instrucoes:'Cozinhe a mandioca em água até ficar macia e retire o fio central.\nRefogue cebola e alho, junte o feijão com caldo e deixe encorpar.\nSalteie o pimentão e o quiabo em azeite e sirva com o feijão e a mandioca.'
    },
    {
      name:'Goiabada com queijo Minas', categoria:'sobremesas', desc:'Queijo Minas fresco, goiabada em cubos e fatias de goiaba.',
      restricao:'vegetariano', price:17.90, kitPrice:0, minutes:10, img:'assets/quintal-goiabada.webp',
      video:'https://www.youtube.com/watch?v=BLyedCFqacY',
      ingredientes:'180 g de queijo Minas frescal\n120 g de goiabada\n1 goiaba madura',
      instrucoes:'Corte a goiabada e o queijo em porções.\nLave a goiaba e faça fatias finas.\nMonte as porções com o queijo, a goiabada e a fruta fresca.'
    }
  ];
  const demo = { restaurant, recipes };
  if(typeof module !== 'undefined') module.exports = demo;
  else root.Demo = demo;
})(globalThis);
