import { sizes } from './config.js';
import { crusts, doughs } from './data/ingredients.js';
import { $, $$, brl, escape, normalize, quantity } from './utils.js';
import { addItem, byId, cleanPizza, extraOptions, getCart, initialPizza, pizzaDetails, pizzaPrice, pizzas, pizzaType } from './store.js';
import { icon, stepper, toast } from './components.js';

const sectorColors = ['#dfad64', '#ed785f', '#a7b783', '#ddac8d'];

function sector(start, end) {
  const point = angle => [240 + 230 * Math.cos(angle), 240 + 230 * Math.sin(angle)].map(value => value.toFixed(4)).join(' ');
  return `M240 240 L${point(start)} A230 230 0 ${end - start > Math.PI ? 1 : 0} 1 ${point(end)} Z`;
}

function pizzaVisual(flavors) {
  const names = flavors.map(id => byId(id).name);
  if (!flavors.length) return `<div class="visual-empty">${icon('slice', 62)}<p>Selecione um sabor para ver a pizza.</p></div>`;
  return `<svg class="pizza-display" viewBox="0 0 480 480" role="img" aria-label="${escape('Pizza dividida em ' + names.length + (names.length === 1 ? ' sabor: ' : ' setores iguais: ') + names.join(', '))}">
    <defs>${flavors.map((id, i) => {
      const span = 2 * Math.PI / flavors.length;
      const start = -Math.PI / 2 + i * span;
      return `<clipPath id="pizza-sector-${i}">${flavors.length === 1 ? '<circle cx="240" cy="240" r="229"/>' : `<path d="${sector(start, start + span)}"/>`}</clipPath>`;
    }).join('')}</defs>
    ${flavors.map((id, i) => `<image href="assets/images/pizzas/${id}-top.webp" x="9" y="9" width="462" height="462" clip-path="url(#pizza-sector-${i})"/>`).join('')}
    ${flavors.length > 1 ? flavors.map((id, i) => {
      const span = 2 * Math.PI / flavors.length;
      const start = -Math.PI / 2 + i * span;
      const x = 240 + 222 * Math.cos(start);
      const y = 240 + 222 * Math.sin(start);
      const labelAngle = start + span / 2;
      const labelX = 240 + 157 * Math.cos(labelAngle);
      const labelY = 240 + 157 * Math.sin(labelAngle);
      return `<path d="M240 240 L${x} ${y}" stroke="#fff2dc" stroke-width="1.5" stroke-dasharray="4 5" opacity=".88"/>
      <circle cx="${labelX}" cy="${labelY}" r="15" fill="${sectorColors[i]}" stroke="#171412" stroke-width="2"/>
      <text x="${labelX}" y="${labelY}" fill="#171412" dominant-baseline="central" text-anchor="middle" font-size="14" font-weight="700">${i + 1}</text>`;
    }).join('') : ''}</svg>`;
}

const checked = value => value ? ' checked' : '';
const section = (title, id, open = false) => `<details class="build-step" ${open ? 'open' : ''}><summary><span>${title}</span>${icon('down', 18)}</summary><div class="step-content" data-panel="${id}"></div></details>`;
const option = (name, id, label, price, isChecked) => `<label class="line-option"><input data-field="${name}" type="${name === 'extra' ? 'checkbox' : 'radio'}" name="${name}" value="${id}"${checked(isChecked)}><span>${label}</span><small>${price ? '+ ' + brl(price) : 'Incluso'}</small></label>`;

export function initBuilder() {
  const root = $('[data-builder]');
  const params = new URLSearchParams(location.search);
  const editKey = params.get('editar');
  const editing = editKey && getCart().find(item => item.key === editKey && item.type === 'pizza');
  if (editKey && !editing) {
    root.innerHTML = `<div class="empty-state"><h2>Pizza indisponível para edição</h2><p>Confira os itens atuais do seu pedido.</p><a class="button primary" href="carrinho.html">Ver carrinho</a></div>`;
    return;
  }
  const start = initialPizza(params.get('sabor'));
  if (sizes.some(size => size.id === params.get('tamanho'))) start.size = params.get('tamanho');
  let state = editing ? { ...editing.pizza, quantity: editing.quantity } : start;
  let filter = '';
  let mode = state.flavors.length ? pizzaType(state.flavors[0]) : 'salgada';
  let status = '';
  root.innerHTML = `<div class="builder-layout">
    <aside class="pizza-preview"><div class="preview-top"><span class="eyebrow"><span class="signal"></span> Prévia da sua pizza</span><span data-dimensions></span></div>
    <div class="preview-plate"><div class="plate-lines"></div><div data-visual></div></div>
    <div class="preview-labels" data-labels></div><p class="visual-note">Imagens ilustrativas dos sabores.</p></aside>
    <div class="builder-controls">
      ${section('Tamanho', 'size', true)}${section('Sabores', 'flavors', true)}
      ${section('Massa', 'dough')}${section('Borda', 'crust')}${section('Ingredientes', 'extras')}
      <details class="build-step"><summary><span>Observações</span>${icon('down', 18)}</summary><div class="step-content"><label class="field"><span>Instruções para a pizzaria <small class="quiet">(opcional)</small></span><textarea rows="3" maxlength="240" data-notes placeholder="Ex.: cortar em fatias menores"></textarea></label><p class="help">Até 240 caracteres. Solicitações especiais dependem da confirmação da pizzaria.</p></div></details>
      ${section('Resumo', 'summary', true)}
      <div class="builder-total"><div><span class="eyebrow">Total estimado</span><strong data-builder-total aria-live="polite"></strong></div>
      <button class="button primary" type="button" data-save>${editing ? 'Salvar alterações' : 'Adicionar ao carrinho'} ${icon('bag', 17)}</button></div>
    </div></div>`;
  const target = id => $(`[data-panel="${id}"]`, root);
  const notes = $('[data-notes]', root);
  notes.value = state.notes;

  target('flavors').innerHTML = `<div class="flavor-bar"><div class="segmented" aria-label="Tipo de sabor">
    <button type="button" data-mode="salgada" aria-pressed="false">Salgadas</button><button type="button" data-mode="doce" aria-pressed="false">Doces</button></div>
    <label class="search-field">${icon('search', 18)}<input type="search" data-flavor-search aria-label="Buscar sabores" placeholder="Buscar sabores"></label></div>
    <p class="help" data-flavor-help aria-live="polite"></p><div class="flavor-list" data-flavor-list></div>`;

  function renderFlavors() {
    $$('[data-mode]', root).forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    const size = sizes.find(item => item.id === state.size);
    $('[data-flavor-help]', root).textContent = status || `${state.flavors.length} de ${size.max} ${size.max === 1 ? 'sabor selecionado' : 'sabores selecionados'}. Doces e salgados ficam em pizzas separadas.`;
    const matches = pizzas.filter(pizza => pizzaType(pizza.id) === mode && normalize(pizza.name + ' ' + pizza.description).includes(normalize(filter)));
    const list = $('[data-flavor-list]', root);
    const scroll = list.scrollTop;
    list.innerHTML = matches.length ? matches.map(pizza => {
      const selected = state.flavors.includes(pizza.id);
      const index = sizes.indexOf(size);
      return `<button type="button" class="flavor-row" data-flavor="${pizza.id}" aria-pressed="${selected}">
        <img src="assets/images/pizzas/${pizza.id}-thumb.webp" alt="" width="45" height="45" loading="lazy" decoding="async"><span><strong>${escape(pizza.name)}</strong><small>${brl(pizza.prices[index])}</small></span>${icon(selected ? 'check' : 'plus', 17)}</button>`;
    }).join('') : '<p class="help">Nenhum sabor encontrado.</p>';
    list.scrollTop = scroll;
  }

  function renderSummary() {
    const price = pizzaPrice(state);
    target('summary').innerHTML = `<dl class="line-details">${pizzaDetails(state).map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}
      <div><dt>Preço unitário</dt><dd>${brl(price)}</dd></div></dl>
      <div class="summary-quantity"><strong>Quantidade</strong>${stepper(state.quantity)}</div>`;
    $('[data-builder-total]', root).textContent = brl(price * state.quantity);
    $('[data-save]', root).disabled = !state.flavors.length;
  }

  function render({ visual = false } = {}) {
    const size = sizes.find(item => item.id === state.size);
    if (visual) {
      $('[data-visual]', root).innerHTML = pizzaVisual(state.flavors);
      $('[data-labels]', root).innerHTML = state.flavors.map((id, i) =>
        `<span><i style="--sector:${sectorColors[i]}">${state.flavors.length > 1 ? i + 1 : ''}</i>${escape(byId(id).name)}</span>`).join('');
    }
    $('[data-dimensions]', root).textContent = `${size.cm} cm · ${size.slices} fatias`;
    target('size').innerHTML = `<div class="size-grid">${sizes.map((item, i) => `<label class="tile-option"><input type="radio" name="size" data-field="size" value="${item.id}"${checked(state.size === item.id)}>
      <span><i style="--disc:${22 + i * 5}px"></i><strong>${item.name}</strong><small>${item.cm} cm · ${item.slices} fatias</small><small>Até ${item.max} ${item.max === 1 ? 'sabor' : 'sabores'}</small><small>De ${brl(Math.min(...pizzas.filter(pizza => pizzaType(pizza.id) === mode).map(pizza => pizza.prices[i])))} </small></span></label>`).join('')}</div>`;
    renderFlavors();
    target('dough').innerHTML = doughs.map(item => option('dough', item.id, item.name, item.price, state.dough === item.id)).join('');
    const activeType = state.flavors.length ? pizzaType(state.flavors[0]) : mode;
    target('crust').innerHTML = crusts.filter(item => !item.type || item.type === activeType).map(item => option('crust', item.id, item.name, item.price, state.crust === item.id)).join('');
    const availableExtras = extraOptions(state.flavors);
    target('extras').innerHTML = `<h3>Adicionar</h3>${availableExtras.length ? availableExtras.map(item => option('extra', item.id, item.name, item.price, state.extras.includes(item.id))).join('') : '<p class="help">Os sabores selecionados estão disponíveis sem adicionais.</p>'}
      <h3>Remover</h3><p class="help">A remoção de ingredientes é gratuita e mantém o preço base.</p>
      ${state.flavors.map(id => `<fieldset class="removal-group"><legend>${escape(byId(id).name)}</legend>${byId(id).ingredients.map((name, index) =>
        `<label class="line-option"><input type="checkbox" data-field="removed" data-removal="${id}-${index}" data-pizza="${id}" value="${index}"${checked(state.removed[id]?.includes(name))}><span>Sem ${escape(name.toLocaleLowerCase('pt-BR'))}</span></label>`).join('')}</fieldset>`).join('')}`;
    renderSummary();
  }

  root.addEventListener('input', event => {
    if (event.target.matches('[data-flavor-search]')) {
      filter = event.target.value;
      renderFlavors();
    }
    if (event.target === notes) {
      state.notes = notes.value;
      renderSummary();
    }
  });
  root.addEventListener('change', event => {
    const field = event.target.dataset.field;
    if (!field) return;
    const { value, checked: isChecked } = event.target;
    const { pizza, removal } = event.target.dataset;
    status = '';
    if (field === 'extra') state.extras = isChecked ? [...state.extras, value] : state.extras.filter(id => id !== value);
    else if (field === 'removed') {
      const part = byId(pizza).ingredients[Number(value)];
      const removed = state.removed[pizza] ?? [];
      state.removed = { ...state.removed, [pizza]: isChecked ? [...removed, part] : removed.filter(name => name !== part) };
    } else state[field] = value;
    const previous = state.flavors.length;
    state = cleanPizza(state);
    if (previous > state.flavors.length) {
      status = 'Os últimos sabores selecionados foram removidos para caber no novo tamanho.';
      toast(status);
    }
    render({ visual: field === 'size' });
    $$('[data-field]', root).find(input => input.dataset.field === field && input.value === value && input.dataset.removal === removal)?.focus();
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { flavor, mode: selectedMode, step } = button.dataset;
    if (flavor) {
      const limit = sizes.find(size => size.id === state.size).max;
      status = '';
      if (state.flavors.includes(flavor)) state.flavors = state.flavors.filter(id => id !== flavor);
      else if (state.flavors.length && pizzaType(state.flavors[0]) !== pizzaType(flavor)) status = 'Remova os sabores atuais para trocar entre doce e salgada.';
      else if (state.flavors.length >= limit) status = 'Limite do tamanho atingido. Remova um sabor ou escolha um tamanho maior.';
      else state.flavors = [...state.flavors, flavor];
      state = cleanPizza(state);
      if (status) toast(status);
      render({ visual: true });
      $(`[data-flavor="${flavor}"]`, root)?.focus();
    } else if (selectedMode) {
      mode = selectedMode;
      filter = '';
      status = '';
      $('[data-flavor-search]', root).value = '';
      render();
    } else if (step) {
      state.quantity = quantity(state.quantity + Number(step));
      renderSummary();
      $$(`[data-step]`, root).find(button => button.dataset.step === step && !button.disabled)?.focus();
    } else if ('save' in button.dataset) {
      if (addItem({ type: 'pizza', pizza: state, quantity: state.quantity }, editKey)) {
        if (editing) location.assign('carrinho.html');
        else toast('Sua pizza foi adicionada ao carrinho.');
      } else toast('A pizza não pôde ser salva. Confira o carrinho e a quantidade.');
    }
  });
  render({ visual: true });
}
