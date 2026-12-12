# Prompts das fotos do cardápio

Prompts para gerar as fotos do cardápio do CoffeBook num gerador de imagem (ChatGPT, Gemini, Midjourney, Firefly). O CoffeBook é fictício, então as fotos são ilustrativas.

## Como usar

1. Gere tudo **na mesma conversa** do gerador. Comece pelo primeiro prompt; quando gostar do resultado, peça os próximos dizendo "mesmo estilo, mesma luz e mesmo fundo da primeira imagem" junto com o prompt.
2. Formato **quadrado (1:1)**, 1024px ou mais. O site recorta para retrato, paisagem ou quadrado, por isso o prato fica no centro com espaço em volta.
3. Salve cada imagem com o **nome exato** indicado em "Arquivo" (minúsculas, sem acento).
4. Coloque os arquivos em `src/assets/menu/`. A foto aparece sozinha no cardápio, no lugar certo. Depois me avise que eu converto tudo para `.webp` e reduzo o peso (um `.png` gerado tem 1–3 MB; o `.webp` final fica com ~60 KB).

Os prompts estão em inglês porque os geradores seguem melhor; o nome do item está em português no título.

## Parte 1: itens que ainda não têm imagem (56)

Hoje esses itens aparecem só em texto. Com a foto, ganham uma miniatura ao lado do nome (nos cards, a foto em cima).


## Cafés

### Macchiato
Arquivo: `macchiato.png`

```text
A single espresso macchiato in a small white ceramic demitasse: dark espresso topped with a small cloud of milk foam, glossy crema visible at the edge, on a matching saucer with a small spoon. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Bebidas quentes

### Cappuccino Clássico
Arquivo: `cappuccino-classico.png`

```text
A classic cappuccino in a wide cream ceramic cup with a simple heart latte art in thick microfoam, on a saucer. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cappuccino da Casa
Arquivo: `cappuccino-casa.png`

```text
A creamy chocolate cappuccino in a cream ceramic cup, dusted with cinnamon and cocoa, a cinnamon stick and a vanilla pod lying beside the saucer. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Caramel Latte
Arquivo: `caramel-latte.png`

```text
A caramel latte in a clear tall glass showing layers of milk and espresso, drizzled with glossy salted caramel sauce running down the inside of the glass, foam on top. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Mocha
Arquivo: `mocha.png`

```text
A mocha in a terracotta ceramic mug, milk foam on top with a swirl of dark chocolate sauce, a few chocolate shavings scattered on the saucer. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Café Doce de Leite
Arquivo: `cafe-doce-de-leite.png`

```text
A small glass cup of espresso layered over a thick ribbon of dulce de leche at the bottom, dusted with ground cinnamon, a small spoon on the saucer. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Chá da Casa
Arquivo: `cha-da-casa.png`

```text
A clear glass teapot and a glass cup of deep red berry tea with orange slices, a cinnamon stick and cloves floating, a few red berries beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Chá Artesanal
Arquivo: `cha-artesanal.png`

```text
A ceramic teacup of golden herbal tea next to small open tins of loose-leaf tea blends with dried flowers and leaves. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Chá Mate Gelado com Limão
Arquivo: `cha-mate-gelado.png`

```text
A tall glass of iced Brazilian mate tea with ice cubes and lime wedges, condensation on the glass, a paper straw. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Chai Latte
Arquivo: `chai-latte.png`

```text
A chai latte in a cream ceramic mug with milk foam dusted with spices, star anise, cinnamon sticks and cardamom pods arranged beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Sucos e bebidas

### Suco de Uva Integral
Arquivo: `suco-uva.png`

```text
A glass of deep purple whole grape juice with a small bunch of dark grapes beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Suco Mix
Arquivo: `suco-mix.png`

```text
Two glasses of fresh juice side by side: strawberry-orange (coral pink) and passion fruit-mango (golden yellow), halved fruits around them. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Sucos Naturais
Arquivo: `suco-natural.png`

```text
A glass of freshly squeezed orange juice with a halved orange and a citrus squeezer beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Suco Detox
Arquivo: `suco-detox.png`

```text
A glass of vibrant green detox juice made with pineapple, kale, apple, mint and ginger, a mint sprig on top, a few of the ingredients beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Água
Arquivo: `agua.png`

```text
A clear glass bottle of water and a glass with water and a slice of lemon, small bubbles in the glass. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Vitaminas
Arquivo: `vitamina.png`

```text
A thick creamy banana and strawberry milk smoothie in a glass, fruit pieces beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Refrigerante
Arquivo: `refrigerante.png`

```text
A tall glass of dark cola over ice with a lemon slice, condensation on the glass, an unbranded plain glass bottle beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Smoothie de Morango
Arquivo: `smoothie-morango.png`

```text
A pink strawberry yogurt smoothie in a glass, topped with a fresh strawberry, a drizzle of honey and a mint leaf. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Água de Coco
Arquivo: `agua-de-coco.png`

```text
A glass of clear coconut water with ice next to a halved green coconut. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Lanches e leves

### Toast de banana
Arquivo: `toast-banana.png`

```text
A slice of toasted rustic bread topped with banana slices, honey drizzle and a dusting of cinnamon, on a small plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Toast de queijo com requeijão
Arquivo: `toast-queijo-requeijao.png`

```text
A slice of golden toasted bread with melted cheese and creamy Brazilian requeijão, on a small plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Toast de peru e queijo
Arquivo: `toast-peru-queijo.png`

```text
A slice of toasted bread with thin turkey breast slices and melted cheese, on a small plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Panqueca funcional
Arquivo: `panqueca-funcional.png`

```text
A small stack of oat and banana pancakes with banana slices, a drizzle of honey and a dusting of cinnamon. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Salgado de batata doce
Arquivo: `salgado-batata-doce.png`

```text
Golden baked sweet potato savory pastries filled with shredded chicken and carrot, one cut open to show the filling. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bolo vegano de banana
Arquivo: `bolo-banana-vegano.png`

```text
A moist slice of vegan banana cinnamon cake on a small plate, a banana beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bolo de maçã
Arquivo: `bolo-maca.png`

```text
A slice of apple cake with a spoonful of apple compote on the side, on a small plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Ovos e waffles

### Mexidos com bacon
Arquivo: `ovos-mexidos-bacon.png`

```text
Creamy soft scrambled eggs with crispy bacon strips on a plate, chives on top. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Omelete Italiano
Arquivo: `omelete-italiano.png`

```text
A folded omelette with ham, cheese and tomato, sprinkled with oregano, on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Croissant Caprese
Arquivo: `croissant-caprese.png`

```text
A flaky butter croissant sliced and filled with ricotta, green pesto, confit cherry tomatoes and arugula. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Croissant de morango com chocolate
Arquivo: `croissant-morango-chocolate.png`

```text
A butter croissant filled with fresh strawberries and melted chocolate, chocolate dripping slightly. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Croissant de peru e queijo
Arquivo: `croissant-peru-queijo.png`

```text
A butter croissant filled with turkey breast and melted cheese. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Croissant de banana com doce de leite
Arquivo: `croissant-banana-doce-de-leite.png`

```text
A butter croissant filled with banana slices and dulce de leche, dusted with cinnamon. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle Italiano
Arquivo: `waffle-italiano.png`

```text
A savory Belgian waffle topped with ham, melted cheese, tomato slices and oregano. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle com ovos e bacon
Arquivo: `waffle-ovos-bacon.png`

```text
A Belgian waffle topped with scrambled eggs and crispy bacon, a small dish of cream cheese beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle Crispy
Arquivo: `waffle-crispy.png`

```text
A savory Belgian waffle with ham, cheese, a fried egg, bacon and a pile of crispy fried onions on top. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle Caprese
Arquivo: `waffle-caprese.png`

```text
A Belgian waffle topped with ricotta, green pesto, confit cherry tomatoes and fresh arugula. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle com manteiga e mel
Arquivo: `waffle-manteiga-mel.png`

```text
A golden Belgian waffle with a melting pat of butter and honey being drizzled over it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle com banana e mel
Arquivo: `waffle-banana-mel.png`

```text
A golden Belgian waffle topped with banana slices and a honey drizzle. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle de morango com chocolate
Arquivo: `waffle-morango-chocolate.png`

```text
A Belgian waffle topped with fresh strawberries and glossy chocolate sauce. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle Sundae
Arquivo: `waffle-sundae.png`

```text
A Belgian waffle topped with a scoop of vanilla ice cream, strawberries and hot chocolate sauce running down. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Pão francês com carne de panela
Arquivo: `sanduiche-carne-de-panela.png`

```text
A Brazilian pão francês roll filled with shredded slow-cooked beef and melted cheese, cut in half. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Baguete de frango
Arquivo: `baguete-frango.png`

```text
A baguette sandwich with grilled chicken, cream cheese, crispy bacon and tomato slices, cut in half. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Cuscuz e tapiocas

### Cuscuz com manteiga e queijo
Arquivo: `cuscuz-manteiga-queijo.png`

```text
Brazilian northeastern corn couscous (cuscuz nordestino) molded in a round shape, topped with melting butter and grilled coalho cheese, on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cuscuz Doce
Arquivo: `cuscuz-doce.png`

```text
Brazilian corn couscous with sugarcane molasses drizzled on top, banana slices and grilled coalho cheese, on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cuscuz com ovos mexidos e queijo
Arquivo: `cuscuz-ovos-queijo.png`

```text
Brazilian corn couscous with soft scrambled eggs and melted cheese on top, on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cuscuz com carne de panela
Arquivo: `cuscuz-carne-de-panela.png`

```text
Brazilian corn couscous topped with shredded slow-cooked beef and melted cheese, on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cuscuz Completo
Arquivo: `cuscuz-completo.png`

```text
Brazilian corn couscous with shredded beef, a small black-eyed bean salad and grilled coalho cheese cubes, on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Tapioca de carne com banana da terra
Arquivo: `tapioca-carne-banana.png`

```text
A Brazilian tapioca crepe folded in half, filled with shredded beef and caramelized plantain slices, on a plate. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Tapioca de manteiga e queijo
Arquivo: `tapioca-manteiga-queijo.png`

```text
A Brazilian tapioca crepe folded in half with butter and melted cheese, on a plate. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Tapioca de ovos mexidos e queijo
Arquivo: `tapioca-ovos-queijo.png`

```text
A Brazilian tapioca crepe folded in half, filled with scrambled eggs and melted cheese, on a plate. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Tapioca de peru e queijo
Arquivo: `tapioca-peru-queijo.png`

```text
A Brazilian tapioca crepe folded in half, filled with turkey breast and melted cheese, on a plate. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Tapioca de tomate seco
Arquivo: `tapioca-tomate-seco.png`

```text
A Brazilian tapioca crepe folded in half, filled with sun-dried tomatoes, melted cheese and fresh basil, on a plate. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Pratos da casa

### Salada Caesar
Arquivo: `salada-caesar.png`

```text
A Caesar salad with romaine, croutons, shaved parmesan, creamy dressing and grilled chicken strips, in a wide bowl. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Salada da Casa
Arquivo: `salada-da-casa.png`

```text
A fresh garden salad with mixed greens, cherry tomatoes, cucumber, carrot ribbons and seeds, a small jug of dressing beside it, in a wide bowl. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Massa Gratinada
Arquivo: `massa-gratinada.png`

```text
Baked pasta gratin in a small ceramic baking dish, golden bubbling cheese crust on top. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Nhoque ao sugo
Arquivo: `nhoque-sugo.png`

```text
Potato gnocchi in a bright tomato sugo sauce with fresh basil and grated parmesan, in a shallow bowl. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```


## Parte 2: trocar as ilustrações atuais por fotos (48)

As imagens que já existem no cardápio são ilustrações planas. Se a Parte 1 virar foto, elas vão destoar. Gere estas também e salve com o mesmo nome em `src/assets/menu/`: o `.png` novo passa na frente do `.webp` antigo automaticamente, não precisa apagar nada.

### Espresso
Arquivo: `espresso.png`

```text
A single espresso in a small white ceramic demitasse with thick hazelnut crema, on a saucer. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Coador de Pano
Arquivo: `coado.png`

```text
A traditional Brazilian cloth coffee filter on a wooden stand dripping coffee into an enamel pot, a small cup of coffee beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Prensa Francesa
Arquivo: `prensa.png`

```text
A glass French press full of dark coffee with the plunger up, a ceramic cup beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Hario V60
Arquivo: `v60.png`

```text
A ceramic pour-over dripper with a paper filter on top of a glass carafe with coffee, a gooseneck kettle in the background. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Brunch Capítulo 1
Arquivo: `brunch-1.png`

```text
A brunch board: two mini pancakes, two mini waffles, scrambled eggs with bacon, a small fruit parfait in a glass and a glass of orange juice. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Brunch Entrelinhas
Arquivo: `brunch-2.png`

```text
A brunch board: a mini caprese waffle, a mini chicken cream cheese sandwich, a mini turkey and cheese sandwich, seasonal fruits and a cappuccino. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Brunch Epílogo
Arquivo: `brunch-3.png`

```text
A brunch board: a croissant with butter, French toast with honey and fruit, natural yogurt with red berry jam and a cappuccino. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cappuccino
Arquivo: `cappuccino.png`

```text
A cappuccino with rosetta latte art in a cream ceramic cup, on a saucer. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Chá
Arquivo: `cha.png`

```text
A glass teapot of amber tea and a ceramic cup, loose tea leaves beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Matcha Latte
Arquivo: `matcha-latte.png`

```text
A hot matcha latte in a ceramic cup with green latte art, a bamboo whisk and matcha powder beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Chocolate Quente
Arquivo: `chocolate-quente.png`

```text
A thick hot chocolate in a ceramic cup topped with milk chocolate shavings. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Iced Coffee
Arquivo: `iced-coffee.png`

```text
A tall glass of iced coffee with milk swirling into the coffee, ice cubes and caramel drizzle. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Frappé
Arquivo: `frappe.png`

```text
A blended coffee frappé in a tall glass topped with whipped cream and a light caramel drizzle. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Affogato
Arquivo: `affogato.png`

```text
Espresso being poured over a scoop of vanilla ice cream in a small glass, a crunchy biscuit beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Matcha Gelado
Arquivo: `matcha-gelado.png`

```text
An iced matcha latte in a tall glass with a layer of red berry jam at the bottom, green matcha on top, ice. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Milkshake de maracujá
Arquivo: `shake-1.png`

```text
A passion fruit milkshake in a tall glass topped with whipped cream and passion fruit pulp. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Milkshake de morango
Arquivo: `shake-2.png`

```text
A pink strawberry milkshake in a tall glass with whipped cream and a fresh strawberry. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Milkshake de chocolate
Arquivo: `shake-3.png`

```text
A chocolate milkshake in a tall glass with whipped cream and chocolate sauce dripping down. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Milkshake de matcha
Arquivo: `shake-4.png`

```text
A pale green matcha milkshake in a tall glass with whipped cream and a dusting of matcha. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Drinks da casa
Arquivo: `drinks.png`

```text
A coffee caipirinha in a short glass with crushed ice and lime, next to a small glass of coffee liqueur. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Limonada Rosa
Arquivo: `limonada.png`

```text
A tall glass of pink lemonade with Sicilian lemon slices, red berries and ice. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Mocktail de Romã
Arquivo: `mocktail.png`

```text
A non-alcoholic pomegranate and cherry mocktail in a coupe glass, pomegranate seeds on top. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Sangria de Frutas
Arquivo: `drink-especial.png`

```text
A glass pitcher and a wine glass of rosé sangria with red berries and citrus slices. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Pão de queijo
Arquivo: `paes.png`

```text
Four golden Brazilian cheese breads (pão de queijo) in a small ceramic bowl, one torn open showing the stretchy inside. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Biscoito de polvilho
Arquivo: `biscoitos.png`

```text
Four crunchy Brazilian polvilho rings (biscoito de polvilho) on a small plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bolinho de chuva
Arquivo: `bolinhos.png`

```text
Six Brazilian bolinhos de chuva coated in cinnamon sugar with a small bowl of dulce de leche. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Toast
Arquivo: `toast.png`

```text
Three different toasts side by side on a board: banana with honey, cheese with requeijão, turkey and cheese. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Parfait de frutas
Arquivo: `parfait.png`

```text
A fruit parfait in a glass with layers of Greek yogurt, granola, berries and honey. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bowl de Pitaya
Arquivo: `bowl-pitaya.png`

```text
A bright pink pitaya smoothie bowl topped with sliced fruits and granola. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Sanduíche Natural
Arquivo: `sanduiche.png`

```text
A natural sandwich with chicken cream cheese spread, tomato and lettuce on whole-grain bread, cut diagonally. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Croissant
Arquivo: `croissant.png`

```text
A golden flaky butter croissant on a plate with a small dish of butter. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Panquecas americanas
Arquivo: `panquecas.png`

```text
A stack of fluffy American pancakes with fresh fruit and chocolate syrup. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle salgado
Arquivo: `waffle-1.png`

```text
A savory Belgian waffle topped with eggs, bacon and fresh herbs. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Waffle doce
Arquivo: `waffle-2.png`

```text
A sweet Belgian waffle with strawberries, banana and chocolate sauce. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Croque Madame
Arquivo: `croque.png`

```text
A croque madame sandwich with ham, cheese, bubbling béchamel and a sunny-side-up egg on top. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cuscuz com carne
Arquivo: `cuscuz-1.png`

```text
Brazilian corn couscous topped with shredded beef and cheese on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Cuscuz completo
Arquivo: `cuscuz-2.png`

```text
Brazilian corn couscous with shredded beef, bean salad and grilled coalho cheese on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Tapioca
Arquivo: `tapioca.png`

```text
A Brazilian tapioca crepe folded in half with a savory filling, on a plate. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Torta de Chocolate com Café
Arquivo: `torta.png`

```text
A slice of dark chocolate coffee tart on a plate, a few coffee beans beside it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bolo de Chocolate com calda quente
Arquivo: `bolo.png`

```text
A slice of chocolate cake with hot chocolate sauce poured over it. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### French Toast
Arquivo: `french-toast.png`

```text
French toast slices with honey and fresh fruit on a plate. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Sobremesa Tropical
Arquivo: `sobremesa.png`

```text
A scoop of vanilla ice cream with flambéed banana and pineapple and lime zest, in a shallow bowl. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Salada
Arquivo: `salada.png`

```text
A colorful fresh salad in a wide bowl. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Massa gratinada
Arquivo: `massa-1.png`

```text
Baked pasta gratin with a golden cheese crust in a ceramic dish. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Espaguete de legumes
Arquivo: `massa-2.png`

```text
Vegetable spaghetti made of zucchini and carrot ribbons with a light sauce, in a shallow bowl. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Talharim
Arquivo: `massa-3.png`

```text
Tagliatelle twirled in a shallow bowl with pomodoro sauce and basil. Shot at a 35-degree angle, subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bruschettas de tomate seco
Arquivo: `bruschetta-1.png`

```text
Six bruschettas with sun-dried tomato, cheese and basil on a wooden board. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```

### Bruschettas de banana da terra
Arquivo: `bruschetta-2.png`

```text
Six bruschettas with caramelized plantain, sun-dried tomato and cheese on a wooden board. Shot from directly above (flat lay), subject centered with generous empty space around it so the image can be cropped square, portrait or landscape. Warm light-grey linen on a pale stone table, matte off-white handmade stoneware, soft natural window light from the left, soft shadows, shallow depth of field, warm muted palette of espresso brown, terracotta and cream. Editorial food photography for a cozy specialty coffee shop and bookstore. Photorealistic and appetizing. No text, no logos, no brand labels, no hands, no people. Square 1:1.
```
