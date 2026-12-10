// Conteúdo da página inicial (CoffeBook é FICTÍCIO; nomes e textos são exemplos para portfólio).
// Preços e volumes batem com src/data/menu.js.

// Preparos que o visitante escolhe ao lado da caneca 3D.
// fill = volume ÷ 300 ml (capacidade da caneca); color/crema = cor do café na cena.
export const brews = [
  { id: 'prensa', img: 'prensa', name: 'Prensa francesa', volume: '300 ml', price: 'R$17', fill: 1, color: '#2a1408', crema: '#a8774f',
    desc: 'Quatro minutos de infusão. Corpo denso, aroma de chocolate e uma borra fina no fundo.' },
  { id: 'v60', img: 'v60', name: 'Hario V60', volume: '150 ml', price: 'R$14', fill: 0.5, color: '#4a2410', crema: '#a87346',
    desc: 'Filtrado em papel, servido limpo. Dá para ver a luz atravessar a xícara.' },
  { id: 'coador', img: 'coado', name: 'Coador de pano', volume: '80 ml', price: 'R$7', fill: 0.27, color: '#3d1d0c', crema: '#9b6a44',
    desc: 'O jeito da casa da avó: doce, leve e passado na hora, no pano que a gente ferve todo dia.' },
]

export const letter = {
  title: 'Por que café e livros',
  paragraphs: [
    'Abrimos o CoffeBook em 2020 numa casa antiga da Rua das Palmeiras, com quatro mesas, um moinho e as caixas de livros que não cabiam mais no nosso apartamento.',
    'A ideia era simples: um lugar onde ninguém tem pressa de pedir a conta. O moinho liga às 7h20, dez minutos antes de abrir a porta, e o primeiro café sai para quem chega com um livro debaixo do braço.',
    'A estante é de todo mundo. Leve um livro, deixe outro no lugar. Muitos títulos já passaram por ela, e alguns voltaram com bilhetes entre as páginas.',
    'Os grãos vêm de pequenos produtores, torra média e clara, e cada xícara é preparada na hora, no método que você escolher.',
  ],
  sign: 'Helena Duarte',
  role: 'Fundadora do CoffeBook',
}

// Favoritos da casa: grade de cards com foto (imagens de src/assets/menu).
export const highlights = [
  { name: 'Espresso', cat: 'Café', price: 'R$8', img: 'espresso', desc: 'Grão especial, 50 ml. Também temos descafeinado por R$9.' },
  { name: 'Cappuccino da casa', cat: 'Café', price: 'R$15', img: 'cappuccino', desc: 'Leite, chocolate 50%, canela e um toque de baunilha. 220 ml.' },
  { name: 'Matcha latte', cat: 'Chá', price: 'R$18', img: 'matcha-latte', desc: 'Matcha batido na hora com leite vaporizado. 220 ml.' },
  { name: 'Brunch Capítulo 1', cat: 'Brunch', price: 'R$52', img: 'brunch-1', desc: 'Mini panquecas, mini waffles, ovos mexidos com bacon, parfait e suco ou cappuccino.' },
  { name: 'Croissant de morango com chocolate', cat: 'Forno', price: 'R$24', img: 'croissant', desc: 'Folhado na manteiga, servido quente. Também nas versões caprese, peru e queijo, e banana com doce de leite.' },
  { name: 'Waffle Caprese', cat: 'Brunch', price: 'R$36', img: 'waffle-1', desc: 'Ricota, pesto, tomate confit e rúcula. Peça a massa sem glúten e sem lactose.' },
  { name: 'Affogato', cat: 'Sobremesa', price: 'R$18', img: 'affogato', desc: 'Sorvete de creme, espresso e biscoito crocante.' },
  { name: 'Bolo vegano de banana', cat: 'Doce', price: 'R$11', img: 'bolo', desc: 'Úmido, com canela, sem nada de origem animal.' },
]

// Depoimentos em cards. Todos FICTÍCIOS (projeto de portfólio).
export const reviews = [
  { name: 'Camila Torres', role: 'Frequenta o clube do livro', text: 'Vim pelo brunch e fiquei pelo clube do livro. Passei a tarde numa mesa perto da janela e ninguém me apressou.' },
  { name: 'Rafael Mendes', role: 'Trabalha no Centro', text: 'O V60 daqui é o motivo de eu sair dez minutos mais cedo de casa. Limpo, doce e sempre na mesma medida.' },
  { name: 'Beatriz Lima', role: 'Vem aos sábados', text: 'Deixei três livros na estante e levei dois. O waffle caprese sem glúten é o melhor que já comi na cidade.' },
]
