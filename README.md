# ☕ CoffeBook — Café e Livraria

Landing page e cardápio digital de uma cafeteria com livraria. A entrada do site é uma cena conduzida pela rolagem: o café cai na xícara, a câmera mergulha na crema e os grãos montam o preparo que o visitante escolher.

> Projeto **fictício**, criado para portfólio. Marca, endereço, preços, contatos e depoimentos são exemplos.

---

## 📸 Demonstração do Projeto

<div align="center">
  <img src="docs/imagens/abertura.jpg" alt="Abertura do CoffeBook: xícara de vidro com café sobre uma pilha de livros, ao lado do título Todo capítulo começa com café" width="100%" />
</div>

<br />

| Mergulho no café | Redemoinho com grãos |
| :---: | :---: |
| <img src="docs/imagens/coroa.jpg" alt="Coroa de café subindo na frente da frase sem pressa" /> | <img src="docs/imagens/redemoinho.jpg" alt="Redemoinho de café com grãos, gotas e marcadores de página" /> |
| **Preparo: prensa francesa** | **Preparo: Hario V60** |
| <img src="docs/imagens/preparos.jpg" alt="Seção Escolha o seu preparo com a xícara da prensa francesa" /> | <img src="docs/imagens/preparo-v60.jpg" alt="Seção Escolha o seu preparo com a xícara do Hario V60" /> |

<div align="center">

**No celular**

<img src="docs/imagens/celular-abertura.jpg" alt="Abertura no celular" width="23%" />
<img src="docs/imagens/celular-preparos.jpg" alt="Escolha do preparo no celular" width="23%" />
<img src="docs/imagens/celular-novidades.jpg" alt="Novidades em leque no celular" width="23%" />
<img src="docs/imagens/celular-cardapio.jpg" alt="Cardápio no celular" width="23%" />

</div>

---

## ⚙️ Principais Funcionalidades

**Página inicial**

- **Entrada animada pela rolagem:** fotos em camadas, movidas por shaders, com grãos de café em 3D por cima.
- **Escolha do preparo:** prensa francesa, Hario V60 ou coador de pano. Ao trocar, a xícara se desfaz em grãos e monta a próxima, com o café na cor de cada método.
- **Favoritos da casa:** carrossel 3D infinito, com filtro por categoria, setas, arraste e teclado.
- **Prévia do cardápio:** o começo da primeira folha, com link para a versão completa.
- **Novidades:** cards que inclinam com o mouse no computador; no celular, fotos em leque que abrem um pop-up do produto.
- **Depoimentos, agenda e dúvidas:** carrossel automático e listas em sanfona.
- **Aberto agora:** o cabeçalho mostra se a casa está aberta, pelo horário de Brasília.

**Cardápio (`/cardapio`)**

- Sete seções, com abas que acompanham a rolagem e paginação flutuante.
- Selos de sem lactose, sem glúten e vegano nos itens.

**No site inteiro**

- **Responsivo:** layout próprio para celular, tablet e computador.
- **Movimento reduzido:** respeita a preferência do sistema de quem não quer animações.
- **Desempenho:** a cena 3D carrega separada do resto da página, para de desenhar fora da tela e baixa a resolução em aparelhos mais lentos.

---

## 🚀 Tecnologias Utilizadas

- **Interface:** React 18 e JavaScript
- **Rotas:** React Router 6
- **3D e shaders:** three.js
- **Estilização:** CSS puro, um arquivo por componente, com variáveis de tema
- **Fonte:** Outfit (Google Fonts)
- **Build:** Vite 5
- **Deploy:** configurado para a Vercel (`vercel.json`)

---

## 💻 Como Rodar

É preciso ter o [Node.js](https://nodejs.org/) 18, ou 20 em diante.

```bash
git clone https://github.com/gidelmarjr-art/CoffeBook.git
cd CoffeBook
npm install
npm run dev
```

O site abre em `http://localhost:5173`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão final em `dist/` |
| `npm run preview` | Abre a versão final para conferir |

---

## 📁 Estrutura

```text
src/
├── assets/
│   ├── abertura/     fotos da entrada (xícara, coroa, redemoinho, gotas)
│   ├── preparo/      uma xícara para cada método de preparo
│   ├── objetos/      objetos realistas usados na história, agenda e contato
│   ├── menu/         fotos do cardápio
│   └── photos/       fotos de ambiente e seus créditos
├── components/       uma pasta por seção, com o .jsx e o .css juntos
│   ├── Hero/         entrada e escolha do preparo
│   └── Mug3D/        cena da entrada
│       ├── scene.js      grãos em 3D e as fases da animação
│       ├── fotos.js      fotos em camadas e shaders da entrada
│       └── preparo.js    xícara de cada preparo
├── data/             textos, preços e contatos
├── pages/            página inicial e cardápio
├── styles/           tema, botões e estilos globais
└── utils/            horário de funcionamento e carregamento de imagens
```

### Onde editar o conteúdo

| Arquivo | Conteúdo |
| --- | --- |
| `src/data/site.js` | Links, horários, endereço, contato e agenda |
| `src/data/home.js` | Preparos, favoritos, novidades, história e depoimentos |
| `src/data/menu.js` | Cardápio completo |
| `src/data/faq.js` | Perguntas frequentes |

O aviso de "Aberto agora" usa os horários de `src/utils/hours.js`. Se mudar o horário em `site.js`, mude lá também.

---

## 🖼️ Créditos das Imagens

- **Entrada, preparos e objetos:** imagens geradas por IA para este projeto.
- **Fotos de ambiente:** bancos de imagem com licença livre. Autores, licenças e links estão em [`src/assets/photos/credits.json`](src/assets/photos/credits.json).
- **Cardápio:** os prompts preparados para as fotos estão em [`docs/prompts-fotos-cardapio.md`](docs/prompts-fotos-cardapio.md).
