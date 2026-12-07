const options = rows => rows.map(([id, name, price, type]) => ({ id, name, price, type }));

export const doughs = options([
  ['artesanal', 'Tradicional artesanal', 0], ['fina', 'Fina e crocante', 0],
  ['napolitana', 'Napolitana', 0], ['integral', 'Integral', 590]
]);

export const crusts = options([
  ['tradicional', 'Tradicional', 0], ['catupiry', 'Catupiry', 990, 'salgada'],
  ['cheddar', 'Cheddar', 990, 'salgada'], ['mucarela', 'Muçarela', 990, 'salgada'],
  ['cream-cheese', 'Cream cheese', 1290, 'salgada'], ['chocolate', 'Chocolate', 1290, 'doce'],
  ['pistache', 'Pistache', 1690, 'doce']
]);

export const extras = options([
  ['cebola', 'Cebola', 290], ['tomate', 'Tomate', 390], ['azeitonas', 'Azeitonas', 390],
  ['manjericao', 'Manjericão', 390], ['mucarela', 'Muçarela extra', 590], ['bacon', 'Bacon', 690],
  ['calabresa', 'Calabresa', 690], ['frango', 'Frango', 690], ['pepperoni', 'Pepperoni', 890],
  ['catupiry', 'Catupiry', 890], ['gorgonzola', 'Gorgonzola', 990], ['parma', 'Presunto parma', 1290],
  ['burrata', 'Burrata', 1990]
]);
