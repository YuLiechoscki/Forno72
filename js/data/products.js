const pizzas = [
  ['forno-72', 'Forno 72 Signature', 'signature', [5990, 6990, 8490, 9990], 'Burrata, Presunto parma, Tomates-cereja, Manjericão fresco, Azeite extravirgem', true],
  ['di-parma', 'Di Parma', 'signature', [5490, 6490, 7990, 9490], 'Presunto parma, Rúcula, Muçarela, Parmesão em lascas, Azeite', true],
  ['margherita', 'Margherita', 'tradicionais', [3990, 4990, 6490, 7990], 'Molho de tomate, Muçarela, Tomates frescos, Manjericão, Azeite', true],
  ['calabresa', 'Calabresa', 'tradicionais', [3990, 4990, 6490, 7990], 'Molho artesanal de tomate, Muçarela, Calabresa fatiada, Cebola roxa, Orégano', true],
  ['portuguesa', 'Portuguesa', 'tradicionais', [4490, 5490, 6990, 8490], 'Muçarela, Presunto, Ovos, Cebola, Pimentão, Azeitonas, Orégano'],
  ['frango', 'Frango com Catupiry', 'tradicionais', [4490, 5490, 6990, 8490], 'Frango desfiado temperado, Muçarela, Catupiry'],
  ['quatro-queijos', 'Quatro Queijos', 'tradicionais', [4490, 5490, 6990, 8490], 'Muçarela, Parmesão, Provolone, Gorgonzola'],
  ['pepperoni', 'Pepperoni', 'tradicionais', [4490, 5490, 6990, 8490], 'Molho artesanal, Muçarela, Pepperoni, Orégano'],
  ['dolce-gorgonzola', 'Dolce Gorgonzola', 'signature', [5490, 6490, 7990, 9490], 'Gorgonzola, Pera, Nozes, Muçarela, Mel'],
  ['brasa', 'Brasa Brasileira', 'signature', [5490, 6490, 7990, 9490], 'Carne-seca, Queijo coalho, Cebola roxa, Requeijão cremoso'],
  ['tartufo', 'Tartufo', 'signature', [5990, 6990, 8490, 9990], 'Cogumelos, Muçarela, Parmesão, Azeite trufado'],
  ['diavola', 'Diavola', 'signature', [4990, 5990, 7490, 8990], 'Salame picante, Muçarela, Pimenta calabresa, Mel apimentado'],
  ['cioccolato', 'Cioccolato & Fragola', 'doces', [4490, 5490, 6990, 8490], 'Chocolate ao leite, Morangos, Raspas de chocolate'],
  ['banana', 'Banana & Canela', 'doces', [3990, 4990, 6490, 7990], 'Banana, Leite condensado, Açúcar, Canela'],
  ['cookies', 'Cookies & Cream', 'doces', [4490, 5490, 6990, 8490], 'Chocolate branco, Biscoitos Oreo, Calda de chocolate'],
  ['romeu', 'Romeu & Julieta', 'doces', [3990, 4990, 6490, 7990], 'Muçarela, Goiabada, Leite condensado'],
  ['pistacchio', 'Pistacchio', 'doces', [5490, 6490, 7990, 9490], 'Creme de pistache, Chocolate branco, Pistaches triturados']
];

const starters = [
  ['pao-alho', 'Pão de Alho Artesanal', 1990, 'Pão artesanal com alho'],
  ['bruschettas', 'Bruschettas Italianas', 2990, 'Fatias de pão com tomate e manjericão'],
  ['burrata', 'Burrata da Casa', 3990, 'Burrata cremosa'],
  ['focaccia', 'Focaccia Artesanal', 2490, 'Pão italiano de massa macia']
];

const drinks = [
  ['coca', 'Coca-Cola 350 ml', 690, undefined, 'jpg'],
  ['coca-zero', 'Coca-Cola Zero 350 ml', 690, undefined, 'png'],
  ['guarana', 'Guaraná Antarctica 350 ml', 690, undefined, 'jpg'],
  ['guarana-zero', 'Guaraná Antarctica Zero 350 ml', 690, undefined, 'jpg'],
  ['sprite', 'Sprite 350 ml', 690, undefined, 'jpg'],
  ['sprite-zero', 'Sprite Zero 350 ml', 690, undefined, 'jpg'],
  ['refri-600', 'Refrigerante 600 ml', 990, undefined, 'jpg', 'Garrafa de Coca-Cola Original 600 ml'],
  ['refri-2l', 'Refrigerante 2 L', 1490, undefined, 'jpg', 'Garrafa de Coca-Cola Original 2 L'],
  ['agua', 'Água mineral 500 ml', 490, undefined, 'jpg'],
  ['agua-gas', 'Água com gás 500 ml', 590, undefined, 'jpg'],
  ['suco', 'Suco natural de laranja', 1290],
  ['soda-verde', 'Soda italiana de maçã verde', 1690],
  ['soda-vermelha', 'Soda italiana de frutas vermelhas', 1690, undefined, 'png']
];

const productsFrom = (rows, category) => rows.map(([id, name, price, description, imageFormat = 'webp', alt = name]) => ({
  id, slug: id, name, price, description: description ?? name, ingredients: [], category, available: true,
  image: `assets/images/${category}/${id}.${imageFormat}`, alt
}));

export const products = [
  ...pizzas.map(([id, name, category, prices, ingredients, featured]) => ({
    id, slug: id, name, category, prices, ingredients: ingredients.split(', '),
    description: ingredients, featured: Boolean(featured), available: true,
    image: `assets/images/pizzas/${id}.webp`, alt: `Pizza ${name} vista de cima`
  })),
  ...productsFrom(starters, 'entradas'), ...productsFrom(drinks, 'bebidas')
];
