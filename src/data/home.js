// Conteúdo da página inicial (CoffeBook é FICTÍCIO; nomes e textos são exemplos para portfólio).
// Preços e volumes batem com src/data/menu.js.

// Preparos que o visitante escolhe ao lado do copo 3D. sleeve = cor da cinta do copo na cena.
export const brews = [
  { id: 'prensa', img: 'prensa', name: 'Prensa francesa', volume: '300 ml', price: 'R$17', sleeve: '#a0441c',
    desc: 'Quatro minutos de infusão. Corpo denso, aroma de chocolate e uma borra fina no fundo.' },
  { id: 'v60', img: 'v60', name: 'Hario V60', volume: '150 ml', price: 'R$14', sleeve: '#b98a57',
    desc: 'Filtrado em papel, servido limpo. Dá para ver a luz atravessar a xícara.' },
  { id: 'coador', img: 'coado', name: 'Coador de pano', volume: '80 ml', price: 'R$7', sleeve: '#3d5546',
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
  { name: 'Croissant de peru e queijo', cat: 'Forno', price: 'R$24', img: 'croissant', desc: 'Folhado na manteiga, servido quente. Também nas versões caprese, morango com chocolate, e banana com doce de leite.' },
  { name: 'Waffle Sundae', cat: 'Sobremesa', price: 'R$28', img: 'waffle-2', desc: 'Morango, sorvete e calda quente de chocolate. Peça a massa sem glúten e sem lactose.' },
  { name: 'Iced Coffee', cat: 'Café', price: 'R$15', img: 'iced-coffee', desc: 'Café gelado com leite e caramelo. 250 ml.' },
  { name: 'Bolo de chocolate', cat: 'Doce', price: 'R$12', img: 'bolo', desc: 'Fatia com calda quente de chocolate por cima.' },
]

// Depoimentos no carrossel. Todos FICTÍCIOS (projeto de portfólio). stars: nota de 0 a 5.
export const reviews = [
  { name: 'Camila Torres', role: 'Frequenta o clube do livro', stars: 5, text: 'Vim pelo brunch e fiquei pelo clube do livro. Passei a tarde numa mesa perto da janela e ninguém me apressou.' },
  { name: 'Rafael Mendes', role: 'Trabalha no Centro', stars: 5, text: 'O V60 daqui é o motivo de eu sair dez minutos mais cedo de casa. Limpo, doce e sempre na mesma medida.' },
  { name: 'Beatriz Lima', role: 'Vem aos sábados', stars: 4.5, text: 'Deixei três livros na estante e levei dois. O waffle caprese sem glúten é o melhor que já comi na cidade.' },
  { name: 'Diego Fernandes', role: 'Pede pelo delivery', stars: 5, text: 'O brunch chega quentinho e bem embalado. O cappuccino da casa com canela virou o meu café de domingo.' },
  { name: 'Luana Prado', role: 'Estudante', stars: 4.5, text: 'Tomada em todas as mesas, wi-fi que funciona e um chai latte que dura a tarde inteira de estudo.' },
]

// Filtros dos favoritos: cada aba junta categorias de highlights.
export const highlightTabs = [
  { label: 'Tudo', cats: null },
  { label: 'Bebidas', cats: ['Café', 'Chá'] },
  { label: 'Brunch e forno', cats: ['Brunch', 'Forno'] },
  { label: 'Doces', cats: ['Sobremesa', 'Doce'] },
]

// Novidades do cardápio (cards com foto). Preços batem com src/data/menu.js.
export const novidades = [
  { name: 'Bowl de Pitaya', price: 'R$19', img: 'bowl-pitaya', desc: 'Pitaya batida com banana, finalizada com frutas frescas e granola crocante.' },
  { name: 'French Toast', price: 'R$22', img: 'french-toast', desc: 'Pão brioche dourado na manteiga, com frutas da estação e um fio de mel.' },
  { name: 'Matcha Gelado', price: 'R$22', img: 'matcha-gelado', desc: 'Matcha batido na hora sobre leite gelado e geleia de frutas vermelhas. 300 ml.' },
]

// Números da casa (contam ao aparecer na tela).
export const numbers = [
  { value: 6, suffix: '+', label: 'anos abrindo a porta às 7h30' },
  { value: 3, suffix: '', label: 'métodos de café filtrado' },
  { value: 88, suffix: '', label: 'itens no cardápio' },
  { value: 7, suffix: '', label: 'dias por semana' },
]
