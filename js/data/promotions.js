const classic = ['calabresa', 'margherita', 'portuguesa', 'frango', 'quatro-queijos', 'pepperoni'];
const sweets = ['cioccolato', 'banana', 'cookies', 'romeu', 'pistacchio'];
const cans = ['coca', 'coca-zero', 'guarana', 'sprite'];
const flavors = ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná Antarctica', 'Sprite'];
const sharedSoda = { ids: ['refri-2l'], flavors };

export const promotions = [
  { id: 'due', name: 'Combo Due', price: 5990, description: 'Uma pizza média tradicional e dois refrigerantes de 350 ml.', slots: [
    { label: 'Pizza média tradicional', ids: classic, size: 'm' }, { label: 'Primeiro refrigerante', ids: cans }, { label: 'Segundo refrigerante', ids: cans }
  ] },
  { id: 'famiglia', name: 'Combo Famiglia', price: 10990, description: 'Uma pizza grande tradicional, uma pizza doce pequena e um refrigerante de 2 L.', slots: [
    { label: 'Pizza grande tradicional', ids: classic, size: 'g' }, { label: 'Pizza doce pequena', ids: sweets, size: 'p' }, { label: 'Refrigerante de 2 L', ...sharedSoda }
  ] },
  { id: 'amici', name: 'Combo Amici', price: 15990, description: 'Duas pizzas grandes tradicionais, pão de alho e um refrigerante de 2 L.', slots: [
    { label: 'Primeira pizza grande', ids: classic, size: 'g' }, { label: 'Segunda pizza grande', ids: classic, size: 'g' },
    { label: 'Entrada', ids: ['pao-alho'] }, { label: 'Refrigerante de 2 L', ...sharedSoda }
  ] },
  { id: 'experiencia', name: 'Experiência Forno 72', price: 12990, description: 'Uma Forno 72 Signature grande, bruschettas e duas sodas italianas.', slots: [
    { label: 'Pizza grande', ids: ['forno-72'], size: 'g' }, { label: 'Entrada', ids: ['bruschettas'] },
    { label: 'Primeira soda italiana', ids: ['soda-verde', 'soda-vermelha'] }, { label: 'Segunda soda italiana', ids: ['soda-verde', 'soda-vermelha'] }
  ] }
].map(combo => ({
  ...combo, slug: combo.id, category: 'combos', ingredients: [], available: true,
  image: `assets/images/combos/${combo.id}.webp`, alt: combo.name
}));
