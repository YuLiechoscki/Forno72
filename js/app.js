import { business, categories } from './config.js';
import { $, $$, brl, escape, normalize, whatsappUrl } from './utils.js';
import { catalog, getFavorites } from './store.js';
import { card, empty, fromPrice, icon, mountShell } from './components.js';

const page = document.body.dataset.page;
mountShell();
if (page === 'error' && $('base')) {
  const currentUrl = new URL(location.href);
  currentUrl.hash = 'conteudo';
  $('.skip-link').href = currentUrl.href;
}
$$('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon, Number(element.dataset.size) || 19); });

if (page === 'home') {
  $('[data-specialties]').innerHTML = catalog.filter(item => item.featured).map(product => card(product, { home: true })).join('');
  $('[data-home-combos]').innerHTML = catalog.filter(item => item.slots).slice(0, 2).map(product => card(product, { home: true })).join('');
  const ticker = ['Massa artesanal', 'Ingredientes selecionados', 'Tradição italiana', 'Sabor autêntico', 'Personalidade brasileira'];
  $('[data-ticker]').innerHTML = [0, 1, 2, 3].map((group, i) =>
    `<span class="ticker-group"${i ? ' aria-hidden="true"' : ''}>${ticker.map(label => `<span>${label}</span>${icon('star', 13)}`).join('')}</span>`).join('');
  const tickerControl = $('[data-ticker-control]');
  tickerControl.innerHTML = icon('pause', 18);
  tickerControl.hidden = false;
  tickerControl.addEventListener('click', () => {
    const paused = tickerControl.getAttribute('aria-pressed') === 'false';
    tickerControl.setAttribute('aria-pressed', paused);
    tickerControl.innerHTML = icon(paused ? 'play' : 'pause', 18);
    tickerControl.closest('.ticker').classList.toggle('ticker-paused', paused);
  });
}
if (page === 'promotions') $('[data-promotions]').innerHTML = catalog.filter(item => item.slots).map(product => card(product)).join('');
if (page === 'builder') (await import('./builder.js')).initBuilder();
if (page === 'cart') (await import('./cart.js')).initCart();
if (page === 'checkout') (await import('./checkout.js')).initCheckout();

if (page === 'favorites') {
  const target = $('[data-favorites]');
  const render = () => {
    const favorites = getFavorites();
    const products = catalog.filter(product => favorites.includes(product.id));
    target.innerHTML = products.length ? `<div class="product-grid">${products.map(product => card(product)).join('')}</div>` :
      empty('Seus favoritos aparecem aqui', 'Toque no coração de um produto para guardá-lo para depois.', 'cardapio.html', 'Explorar cardápio');
  };
  window.addEventListener('forno72:favorites', () => {
    const before = $$('[data-favorite]', target);
    const index = before.indexOf(document.activeElement);
    render();
    const after = $$('[data-favorite]', target);
    if (index >= 0) (after[index] ?? after.at(-1) ?? $('a', target))?.focus();
  });
  window.addEventListener('storage', render);
  render();
}

if (page === 'menu') {
  const filters = $('[data-categories]');
  const search = $('[data-search]');
  const sort = $('[data-sort]');
  const grid = $('[data-menu]');
  let category = '';
  filters.innerHTML = Object.entries({ '': 'Todas', ...categories }).map(([value, label]) =>
    `<button type="button" data-filter="${value}" aria-pressed="${value === category}">${label}</button>`).join('');
  function render() {
    const query = normalize(search.value);
    const results = catalog.filter(product => {
      const words = normalize(`${product.name} ${product.description}`);
      return product.available && (!category || category === product.category) && query.split(/\s+/).every(term => words.includes(term));
    });
    if (sort.value === 'asc') results.sort((a, b) => fromPrice(a) - fromPrice(b));
    if (sort.value === 'desc') results.sort((a, b) => fromPrice(b) - fromPrice(a));
    if (sort.value === 'name') results.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    $('[data-results]').textContent = `${results.length} ${results.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
    grid.innerHTML = results.length ? `<div class="product-grid">${results.map(product => card(product)).join('')}</div>` :
      empty('Nenhum produto encontrado', 'Experimente outro termo ou limpe os filtros.') + '<div class="center"><button class="button secondary" type="button" data-reset>Limpar filtros</button></div>';
  }
  search.addEventListener('input', render);
  sort.addEventListener('change', render);
  filters.addEventListener('click', event => {
    const option = event.target.closest('[data-filter]');
    if (!option) return;
    category = option.dataset.filter;
    $$('[data-filter]', filters).forEach(button => button.setAttribute('aria-pressed', button === option));
    render();
  });
  grid.addEventListener('click', event => {
    if (!event.target.closest('[data-reset]')) return;
    category = '';
    search.value = '';
    sort.value = '';
    $$('[data-filter]', filters).forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === ''));
    render();
    search.focus();
  });
  render();
}

if (page === 'contact') {
  const wa = whatsappUrl(business.whatsapp, '');
  $('[data-contact]').innerHTML = `<article class="contact-card">${icon('pin', 26)}<h2>Localização</h2><p>${escape(business.city)}</p><p class="quiet">${escape(business.address || 'Endereço comercial a confirmar.')}</p></article>
    <article class="contact-card">${icon('clock', 26)}<h2>Horários</h2><p class="quiet">${escape(business.hours || 'Horário de atendimento a confirmar.')}</p></article>
    <article class="contact-card">${icon('bag', 26)}<h2>Pedidos</h2><p class="quiet">Escolha entrega ou retirada no checkout. Confirme o recebimento com a pizzaria.</p>${wa ? `<a class="inline-link" href="${wa}">Abrir WhatsApp ${icon('diagonal', 17)}</a>` : '<p class="quiet">WhatsApp comercial a configurar.</p>'}</article>
    <article class="contact-card">${icon('slice', 26)}<h2>Entrega</h2><p class="quiet">${business.demoDelivery ? 'Consulte as taxas demonstrativas no checkout.' : 'As taxas de entrega devem ser confirmadas com o atendimento.'}</p>
    ${business.demoDelivery ? `<ul>${Object.entries(business.deliveryFees).map(([name, fee]) => `<li><span>${escape(name)}</span><strong>${brl(fee)}</strong></li>`).join('')}</ul>` : ''}</article>`;
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) { target.classList.add('revealed'); observer.unobserve(target); }
  }), { threshold: .12 });
  $$('[data-reveal]').forEach(target => { target.classList.add('will-reveal'); observer.observe(target); });
}
const exploded = $('[data-exploded]');
if (exploded) {
  const hero = $('.hero');
  let pending = false;
  const animate = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (motion.matches) {
        hero.style.removeProperty('--parallax');
        exploded.style.removeProperty('--spread');
        return;
      }
      if (scrollY < hero.offsetHeight) hero.style.setProperty('--parallax', Math.min(scrollY * .12, 66) + 'px');
      const box = exploded.getBoundingClientRect();
      const progress = ((innerHeight * .86) - (box.top + box.height / 2)) / (innerHeight * .67);
      const spread = Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, progress))));
      exploded.style.setProperty('--spread', spread.toFixed(3));
    });
  };
  window.addEventListener('scroll', animate, { passive: true });
  window.addEventListener('resize', animate);
  motion.addEventListener('change', animate);
  animate();
}
