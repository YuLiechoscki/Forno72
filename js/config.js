export const business = {
  city: 'Porto Alegre, RS',
  whatsapp: '',
  address: '',
  hours: '',
  instagram: '',
  deliveryMinimum: 0,
  pickupMinimum: 0,
  deliveryCity: 'Porto Alegre',
  demoDelivery: true,
  deliveryFees: { 'cidade baixa': 800, 'bom fim': 900, 'moinhos de vento': 1100, 'menino deus': 1000 },
  payments: ['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro']
};

export const sizes = [
  { id: 'p', name: 'Pequena', cm: 25, slices: 4, max: 1 },
  { id: 'm', name: 'Média', cm: 30, slices: 6, max: 2 },
  { id: 'g', name: 'Grande', cm: 35, slices: 8, max: 3 },
  { id: 'f', name: 'Família', cm: 40, slices: 12, max: 4 }
];

export const categories = {
  tradicionais: 'Tradicionais', signature: 'Signature', doces: 'Doces',
  entradas: 'Entradas', bebidas: 'Bebidas', combos: 'Combos'
};
