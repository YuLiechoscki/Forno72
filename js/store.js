import { business, sizes } from './config.js';
import { products } from './data/products.js';
import { promotions } from './data/promotions.js';
import { crusts, doughs, extras } from './data/ingredients.js';
import { normalize, quantity } from './utils.js';

export const catalog = [...products, ...promotions];
export const byId = id => catalog.find(product => product.id === id && product.available);
export const pizzas = products.filter(product => product.prices && product.available);
export const pizzaType = id => byId(id)?.category === 'doces' ? 'doce' : 'salgada';
export const initialPizza = id => ({
  size: id ? 'p' : 'm', flavors: [pizzas.some(p => p.id === id) ? id : 'margherita'],
  dough: 'artesanal', crust: 'tradicional', extras: [], removed: {}, notes: '', quantity: 1
});

export function cleanPizza(value) {
  const size = sizes.find(option => option.id === value?.size) ?? sizes[1];
  const flavors = [...new Set(Array.isArray(value?.flavors) ? value.flavors : [])].filter(id => byId(id)?.prices);
  const type = flavors.length ? pizzaType(flavors[0]) : 'salgada';
  const selected = flavors.filter(id => pizzaType(id) === type).slice(0, size.max);
  return {
    size: size.id, flavors: selected,
    dough: doughs.find(option => option.id === value?.dough)?.id ?? 'artesanal',
    crust: crusts.find(option => option.id === value?.crust && (!option.type || option.type === type))?.id ?? 'tradicional',
    extras: extraOptions(selected).map(option => option.id).filter(id => Array.isArray(value?.extras) && value.extras.includes(id)),
    removed: Object.fromEntries(selected.map(id => [id, byId(id).ingredients.filter(item =>
      Array.isArray(value?.removed?.[id]) && value.removed[id].includes(item)
    )]).filter(([, items]) => items.length)),
    notes: typeof value?.notes === 'string' ? value.notes.slice(0, 240).trim() : '',
    quantity: quantity(value?.quantity)
  };
}

export function extraOptions(flavors) {
  return flavors.length && pizzaType(flavors[0]) === 'salgada' ? extras : [];
}

export function pizzaPrice(pizza) {
  const clean = cleanPizza(pizza);
  if (!clean.flavors.length) return 0;
  const index = sizes.findIndex(size => size.id === clean.size);
  return Math.max(...clean.flavors.map(id => byId(id).prices[index]))
    + doughs.find(option => option.id === clean.dough).price
    + crusts.find(option => option.id === clean.crust).price
    + extras.filter(option => clean.extras.includes(option.id)).reduce((sum, option) => sum + option.price, 0);
}

export function pizzaDetails(pizza) {
  return [
    ['Tamanho', sizes.find(size => size.id === pizza.size)?.name],
    ['Sabores', pizza.flavors.map(id => byId(id).name).join(' e ')],
    ['Massa', doughs.find(item => item.id === pizza.dough)?.name],
    ['Borda', crusts.find(item => item.id === pizza.crust)?.name],
    ['Adicionais', extras.filter(option => pizza.extras.includes(option.id)).map(option => option.name).join(', ')],
    ['Remoções', Object.entries(pizza.removed).map(([id, list]) => `${byId(id).name}: ${list.join(', ')}`).join(' · ')],
    ['Observações', pizza.notes]
  ].filter(([, value]) => value);
}

const memory = new Map();
const key = name => `forno72.${name}.v1`;
function read(name, fallback) {
  let raw = memory.get(name);
  if (!memory.has(name)) {
    try { raw = localStorage.getItem(key(name)); } catch { return fallback; }
  }
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function write(name, value) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(key(name), raw);
    memory.delete(name);
  } catch {
    memory.set(name, raw);
  }
  globalThis.dispatchEvent?.(new Event('forno72:' + name));
}

function cleanCombo(product, input) {
  if (!Array.isArray(input) || input.length !== product.slots.length) return null;
  const selections = product.slots.map((slot, index) => {
    const choice = input[index];
    if (!slot.ids.includes(choice?.id) || !byId(choice.id)) return null;
    if (slot.flavors) return slot.flavors.includes(choice.flavor) ? { id: choice.id, flavor: choice.flavor } : null;
    return { id: choice.id };
  });
  return selections.includes(null) ? null : selections;
}

export function normalizeItem(item) {
  if (item?.type === 'pizza') {
    const pizza = cleanPizza({ ...item.pizza, quantity: item.quantity });
    if (!pizza.flavors.length) return null;
    const { quantity: count, ...configuration } = pizza;
    return { type: 'pizza', pizza: configuration, quantity: count };
  }
  const product = byId(item?.id);
  if (!product || product.prices) return null;
  if (product.slots) {
    const selections = cleanCombo(product, item.selections);
    return selections ? { type: 'combo', id: product.id, selections, quantity: quantity(item.quantity) } : null;
  }
  return { type: 'product', id: product.id, quantity: quantity(item.quantity) };
}

export function getCart() {
  const items = read('cart', []);
  return Array.isArray(items) ? items.filter(item => typeof item?.key === 'string').flatMap(item => {
    const clean = normalizeItem(item);
    return clean ? [{ ...clean, key: item.key }] : [];
  }) : [];
}

function fingerprint(item) {
  const { key: ignored, quantity: count, ...options } = item;
  if (options.pizza) {
    const pizza = options.pizza;
    const flavors = [...pizza.flavors].sort();
    options.pizza = { ...pizza, flavors, removed: Object.fromEntries(flavors.filter(id => pizza.removed[id]).map(id => [id, pizza.removed[id]])) };
  }
  return JSON.stringify(options);
}

export function addItem(item, editKey) {
  const clean = normalizeItem(item);
  if (!clean) return false;
  const cart = getCart();
  const index = editKey ? cart.findIndex(line => line.key === editKey) : -1;
  if (editKey && index < 0) return false;
  if (index >= 0) {
    cart[index] = { ...clean, key: editKey };
  } else {
    const existing = cart.find(line => fingerprint(line) === fingerprint(clean));
    if (existing) {
      if (existing.quantity + clean.quantity > 99) return false;
      existing.quantity += clean.quantity;
    } else {
      cart.push({ ...clean, key: crypto.randomUUID?.() ?? String(Date.now()) + Math.random() });
    }
  }
  write('cart', cart);
  return true;
}

export function updateItem(id, count) {
  write('cart', getCart().flatMap(item =>
    item.key !== id ? [item] : count > 0 ? [{ ...item, quantity: quantity(count) }] : []));
}

export function clearCart() {
  write('cart', []);
  setCoupon('');
}

export function lineProduct(item) {
  return byId(item.type === 'pizza' ? item.pizza.flavors[0] : item.id);
}

export function lineName(item) {
  return item.type === 'pizza' ? item.pizza.flavors.map(id => byId(id).name).join(' + ') : lineProduct(item).name;
}

export function lineDetails(item) {
  if (item.type === 'pizza') return pizzaDetails(item.pizza).filter(([label]) => label !== 'Sabores');
  if (item.type === 'combo') return item.selections.map((selection, i) => {
    const slot = lineProduct(item).slots[i];
    const name = slot.flavors ? `${selection.flavor} 2 L` : byId(selection.id).name;
    return [slot.label, name];
  });
  return [];
}

export const lineUnit = item => item.type === 'pizza' ? pizzaPrice(item.pizza) : lineProduct(item).price;
export const lineTotal = item => lineUnit(item) * item.quantity;

export function getFavorites() {
  const ids = read('favorites', []);
  return Array.isArray(ids) ? [...new Set(ids.filter(byId))] : [];
}

export function toggleFavorite(id) {
  const ids = getFavorites();
  if (!byId(id)) return false;
  const selected = !ids.includes(id);
  write('favorites', selected ? [...ids, id] : ids.filter(item => item !== id));
  return selected;
}

export const couponDefinitions = {
  FORNO10: '10% nos produtos do cardápio, exceto combos.',
  PRIMEIRAPIZZA: 'R$ 10,00 de desconto a partir de R$ 80,00 em produtos.',
  FRETEGRATIS: 'Isenção de uma taxa de entrega conhecida a partir de R$ 120,00.'
};
export const getCoupon = () => {
  const code = read('coupon', '');
  return typeof code === 'string' && Object.hasOwn(couponDefinitions, code) ? code : '';
};
export const setCoupon = code => write('coupon', Object.hasOwn(couponDefinitions, code) ? code : '');

export function deliveryFee(method, district = '', config = business, city = config.deliveryCity) {
  if (method === 'retirada') return 0;
  const normalized = normalize(district);
  if (!config.demoDelivery || normalize(city) !== normalize(config.deliveryCity)) return null;
  return Object.hasOwn(config.deliveryFees, normalized) ? config.deliveryFees[normalized] : null;
}

export function totals(cart, code, fee = null) {
  const subtotal = cart.reduce((sum, item) => sum + lineTotal(item), 0);
  const eligible = cart.filter(item => item.type !== 'combo').reduce((sum, item) => sum + lineTotal(item), 0);
  let discount = 0;
  let appliedFee = fee;
  let issue = '';
  if (code === 'FORNO10') {
    discount = Math.round(eligible / 10);
    if (!eligible) issue = 'Inclua um produto elegível para usar FORNO10.';
  } else if (code === 'PRIMEIRAPIZZA') {
    if (subtotal >= 8000) discount = 1000;
    else issue = 'PRIMEIRAPIZZA exige R$ 80,00 em produtos.';
  } else if (code === 'FRETEGRATIS') {
    if (subtotal < 12000) issue = 'FRETEGRATIS exige R$ 120,00 em produtos.';
    else if (fee === null) issue = 'Informe o bairro no checkout para validar FRETEGRATIS.';
    else if (fee === 0) issue = 'FRETEGRATIS se aplica a pedidos com taxa de entrega.';
    else appliedFee = 0;
  }
  return { subtotal, discount, fee: appliedFee, total: Math.max(0, subtotal - discount + (appliedFee ?? 0)), issue };
}

export const orderMinimum = (method, config = business) => method === 'entrega' ? config.deliveryMinimum : config.pickupMinimum;
