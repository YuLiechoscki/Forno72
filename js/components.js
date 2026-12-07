import { business, categories, sizes } from './config.js';
import { $, $$, brl, escape, image } from './utils.js';
import {
  addItem, byId, getCart, getFavorites, initialPizza, lineDetails, lineName, lineTotal,
  toggleFavorite, updateItem
} from './store.js';

const paths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  heart: '<path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/>',
  bag: '<path d="M5 8h14l1.5 13h-17L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  fire: '<path d="M12 22c-4.1 0-7-2.9-7-6.5 0-3 2.1-5 3.3-6.1-.1 2.2 1.6 3.1 1.6 3.1 2.1-3 2.1-6.7 1.3-10.5 4.9 3 7.8 8.1 7.8 13.2 0 3.9-2.8 6.8-7 6.8Z"/><path d="M9 18a3 3 0 0 0 6 0c0-1.8-1.5-3.1-2.6-4.2-.6 2-3.4 2.1-3.4 4.2Z"/>',
  star: '<path d="M12 1.5c0 6.5 4 10.5 10.5 10.5C16 12 12 16 12 22.5 12 16 8 12 1.5 12 8 12 12 8 12 1.5Z" fill="currentColor" stroke="none"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  play: '<path d="m8 5 12 7-12 7V5Z"/>',
  slice: '<path d="m4 19 5-16a24 24 0 0 1 12 12L4 19Zm4-11a18 18 0 0 1 8 8"/><path d="M10 13h.01m2-3h.01"/>'
};

export const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? ''}</svg>`;

const nav = [
  ['index.html', 'Início', 'home'], ['cardapio.html', 'Cardápio', 'menu'], ['monte-sua-pizza.html', 'Monte sua pizza', 'builder'],
  ['promocoes.html', 'Promoções', 'promotions'], ['sobre.html', 'Sobre nós', 'about']
];

const link = ([href, label, page]) => `<a href="${href}"${document.body.dataset.page === page ? ' aria-current="page"' : ''}>${label}</a>`;
export const brand = () => `<a class="wordmark" href="index.html">
  <img src="assets/images/brand/mark.svg" alt="" width="48" height="52">
  <span><strong>FORNO <em>72</em></strong><small>PIZZARIA ARTESANAL</small></span>
</a>`;

export function mountShell() {
  $('[data-header]').innerHTML = `<div class="wrap nav-shell">
    <button type="button" class="icon-button mobile-menu" data-mobile aria-label="Abrir navegação">${icon('menu')}</button>
    ${brand()}
    <nav class="primary-nav" aria-label="Navegação principal">${nav.map(link).join('')}</nav>
    <div class="header-actions">
      <a class="icon-button header-favorites" href="favoritos.html" aria-label="Favoritos" ${document.body.dataset.page === 'favorites' ? 'aria-current="page"' : ''}>${icon('heart')}</a>
      <button class="icon-button header-cart" type="button" data-drawer aria-label="Carrinho, 0 produtos">${icon('bag')}<span data-count aria-hidden="true">0</span></button>
      <a class="button primary header-order" href="cardapio.html">Pedir agora ${icon('diagonal', 14)}</a>
    </div>
  </div>`;
  $('[data-footer]').innerHTML = `<div class="wrap">
    <div class="footer-grid">
      <div>${brand()}<p>A arte de fazer pizza.</p></div>
      <div><h2>Explore</h2><nav aria-label="Navegação do rodapé">${nav.slice(1).map(link).join('')}<a href="favoritos.html">Favoritos</a></nav></div>
      <div><h2>Atendimento</h2><p>${escape(business.city)}</p><p>${escape(business.hours || 'Horários a confirmar')}</p><a href="contato.html">Contato e entrega ${icon('diagonal', 14)}</a>
      ${business.instagram ? `<a href="${escape(business.instagram)}">Instagram</a>` : ''}</div>
      <div><h2>Pagamento</h2><p>Opções demonstrativas</p><p>${escape(business.payments.join(' · '))}</p><a href="carrinho.html">Ver carrinho ${icon('diagonal', 14)}</a></div>
    </div>
    <div class="footer-bottom"><small>© ${new Date().getFullYear()} Forno 72. Todos os direitos reservados.</small><small>Cardápio e operação demonstrativos.</small></div>
  </div>`;
  const surfaces = document.createElement('div');
  surfaces.innerHTML = `<dialog class="drawer mobile-drawer" id="mobile-dialog" aria-labelledby="mobile-title"><div class="dialog-head">
  <h2 id="mobile-title">Navegação</h2><button type="button" class="icon-button" data-close aria-label="Fechar navegação">${icon('close')}</button></div>
  <nav aria-label="Navegação móvel">${nav.map(link).join('')}<a href="favoritos.html">Favoritos</a><a href="contato.html">Contato</a></nav></dialog>
  <dialog class="drawer" id="cart-dialog" aria-labelledby="cart-title"><div class="dialog-head">
  <h2 id="cart-title">Seu carrinho</h2><button type="button" class="icon-button" data-close aria-label="Fechar carrinho">${icon('close')}</button></div><div data-drawer-content></div></dialog>
  <dialog class="product-dialog" id="product-dialog" aria-labelledby="item-title"></dialog>
  <div class="toast" role="status" aria-live="polite" aria-atomic="true"></div>`;
  document.body.append(surfaces);
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => { if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    } });
    dialog.addEventListener('close', () => {
      if (!$('dialog[open]')) document.body.classList.remove('dialog-open');
      if (dialog.opener?.isConnected) dialog.opener.focus();
    });
  });
  document.addEventListener('click', onAction);
  window.addEventListener('forno72:cart', refreshCart);
  window.addEventListener('forno72:favorites', refreshFavorites);
  window.addEventListener('storage', () => { refreshCart(); refreshFavorites(); });
  refreshCart();
  const header = $('[data-header]');
  const scrollHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
  scrollHeader();
  window.addEventListener('scroll', scrollHeader, { passive: true });
}

function openDialog(dialog, opener) {
  dialog.opener = opener;
  dialog.showModal();
  document.body.classList.add('dialog-open');
  $('[data-close]', dialog)?.focus();
}

let toastTimer;
export function toast(message) {
  const target = $('.toast');
  target.textContent = message;
  target.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => target.classList.remove('visible'), 2800);
}

export const empty = (title, description, href, label) => `<div class="empty-state">${icon('slice', 38)}<h2>${title}</h2><p>${description}</p>${href ? `<a class="button primary" href="${href}">${label} ${icon('arrow', 16)}</a>` : ''}</div>`;
export const fromPrice = product => product.prices?.[0] ?? product.price;

export function card(product, { home = false } = {}) {
  const favorite = getFavorites().includes(product.id);
  const label = product.prices ? 'Personalizar' : product.slots ? 'Configurar combo' : 'Adicionar';
  return `<article class="product-card ${product.slots ? 'combo-card' : ''}"${home ? ' data-reveal' : ''}>
    <div class="product-photo">
      <button type="button" class="photo-trigger" data-product="${product.id}" aria-label="Ver ${escape(product.name)}">${image(product.image, product.alt)}</button>
      <button type="button" class="icon-button favorite-button ${favorite ? 'selected' : ''}" data-favorite="${product.id}" aria-label="Favoritar ${escape(product.name)}" aria-pressed="${favorite}">${icon('heart', 19)}</button>
    </div>
    <div class="product-copy">
      <p class="eyebrow category">${product.featured && !home ? 'Destaque · ' : ''}${categories[product.category]}</p>
      <h3><button type="button" class="text-button" data-product="${product.id}">${escape(product.name)}</button></h3>
      <p class="ingredients-copy">${escape(product.description)}</p>
      <div class="product-bottom"><div>${product.prices ? '<small>A partir de</small>' : ''}<strong>${brl(fromPrice(product))}</strong></div>
      ${product.prices && home ? `<a class="mini-button" href="monte-sua-pizza.html?sabor=${product.id}" aria-label="Personalizar ${escape(product.name)}">${label} ${icon('diagonal', 15)}</a>` :
        `<button type="button" class="mini-button" data-${product.prices || product.slots ? 'product' : 'quick'}="${product.id}">${product.prices ? 'Adicionar' : label} ${icon(product.slots ? 'diagonal' : 'plus', 15)}</button>`}
      </div>
    </div>
  </article>`;
}

export function detailsMarkup(item) {
  const details = lineDetails(item);
  return details.length ? `<dl class="line-details">${details.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>` : '';
}

export function stepper(value, id = '') {
  return `<div class="stepper" aria-label="Quantidade"><button type="button" data-step="-1" data-line="${escape(id)}" aria-label="Diminuir quantidade" ${value <= 1 ? 'disabled' : ''}>${icon('minus', 15)}</button><output aria-live="polite">${value}</output><button type="button" data-step="1" data-line="${escape(id)}" aria-label="Aumentar quantidade" ${value >= 99 ? 'disabled' : ''}>${icon('plus', 15)}</button></div>`;
}

function refreshCart() {
  const items = getCart();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const countTarget = $('[data-count]');
  countTarget.textContent = count;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) countTarget.animate(
    [{ transform: 'scale(1.23)' }, { transform: 'scale(1)' }], { duration: 230 });
  $('[data-drawer]').setAttribute('aria-label', `Carrinho, ${count} ${count === 1 ? 'produto' : 'produtos'}`);
  $('[data-drawer-content]').innerHTML = items.length ? `<ul class="drawer-list">${items.map(item =>
    `<li><div><strong>${item.quantity}× ${escape(lineName(item))}</strong>${detailsMarkup(item)}</div><span>${brl(lineTotal(item))}</span></li>`).join('')}</ul>
    <div class="drawer-total"><div><span>Subtotal</span><strong>${brl(items.reduce((sum, item) => sum + lineTotal(item), 0))}</strong></div><a class="button primary" href="carrinho.html">Ver carrinho ${icon('arrow', 16)}</a></div>`
    : empty('Seu carrinho está vazio', 'Explore o cardápio e escolha seus favoritos.', 'cardapio.html', 'Explorar cardápio');
}

function refreshFavorites() {
  const favorites = getFavorites();
  $$('[data-favorite]').forEach(button => {
    const selected = favorites.includes(button.dataset.favorite);
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', selected);
  });
}

function onAction(event) {
  const action = event.target.closest('button');
  if (!action) return;
  const data = action.dataset;
  if ('mobile' in data) openDialog($('#mobile-dialog'), action);
  if ('drawer' in data) openDialog($('#cart-dialog'), action);
  if ('close' in data) action.closest('dialog')?.close();
  if (data.favorite) toast(toggleFavorite(data.favorite) ? 'Produto favoritado.' : 'Produto removido dos favoritos.');
  if (data.product) showProduct(byId(data.product), action);
  if (data.quick) toast(addItem({ id: data.quick, quantity: 1 }) ? 'Produto adicionado ao carrinho.' : 'Limite de quantidade atingido.');
  if (data.step && data.line) {
    const item = getCart().find(line => line.key === data.line);
    if (item) {
      updateItem(item.key, item.quantity + Number(data.step));
      $$('[data-step]').find(button => button.dataset.line === data.line && button.dataset.step === data.step && !button.disabled)?.focus();
    }
  }
}

function showProduct(product, opener) {
  if (!product) return;
  const dialog = $('#product-dialog');
  const sizeOptions = product.prices ? `<fieldset><legend>Tamanho</legend><div class="detail-sizes">${sizes.map((size, i) =>
    `<label class="tile-option"><input type="radio" name="size" value="${size.id}" ${i === 0 ? 'checked' : ''}><span><strong>${size.name}</strong><small>${size.cm} cm · ${size.slices} fatias</small><small>${brl(product.prices[i])}</small></span></label>`).join('')}</div></fieldset>` : '';
  const comboOptions = product.slots?.map((slot, index) => `<label class="field">${slot.label}<select name="slot-${index}">${(slot.flavors ?? slot.ids).map(value =>
    `<option value="${escape(value)}">${escape(slot.flavors ? value : byId(value).name)}</option>`).join('')}</select></label>`).join('') ?? '';
  dialog.innerHTML = `<div class="dialog-head"><p class="eyebrow">${categories[product.category]}</p><button class="icon-button" type="button" data-close aria-label="Fechar detalhes">${icon('close')}</button></div>
    <div class="dialog-product-image">${image(product.image, product.alt, { loading: 'eager' })}</div>
    <form class="detail-form"><h2 id="item-title">${escape(product.name)}</h2><p class="quiet">${escape(product.description)}</p>
    ${sizeOptions}${comboOptions}
    ${product.prices ? `<a class="inline-link" data-customize href="monte-sua-pizza.html?sabor=${product.id}&amp;tamanho=p">Personalizar ingredientes, massa e borda ${icon('diagonal', 16)}</a>` : ''}
    <div class="detail-submit"><strong data-detail-price>${brl(fromPrice(product))}</strong><button type="submit" class="button primary">Adicionar ao carrinho ${icon('plus', 17)}</button></div></form>`;
  const form = $('form', dialog);
  form.addEventListener('change', () => {
    if (!product.prices) return;
    const size = form.elements.size.value;
    $('[data-detail-price]', form).textContent = brl(product.prices[sizes.findIndex(option => option.id === size)]);
    $('[data-customize]', form).href = `monte-sua-pizza.html?sabor=${product.id}&tamanho=${size}`;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    let item = { id: product.id, quantity: 1 };
    if (product.prices) item = { type: 'pizza', quantity: 1, pizza: { ...initialPizza(product.id), size: form.elements.size.value } };
    if (product.slots) item = { ...item, type: 'combo', selections: product.slots.map((slot, index) => {
      const value = form.elements['slot-' + index].value;
      return slot.flavors ? { id: slot.ids[0], flavor: value } : { id: value };
    }) };
    dialog.close();
    toast(addItem(item) ? 'Produto adicionado ao carrinho.' : 'Limite de quantidade atingido.');
  });
  openDialog(dialog, opener);
}
