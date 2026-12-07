import { business } from './config.js';
import { $, brl, escape, whatsappUrl } from './utils.js';
import { deliveryFee, getCart, getCoupon, lineDetails, lineName, lineTotal, orderMinimum, totals } from './store.js';
import { detailsMarkup, empty, icon, toast } from './components.js';

export function parseChange(text) {
  const input = String(text ?? '').trim();
  if (!/^\d{1,6}([,.]\d{1,2})?$/.test(input)) return null;
  const [whole, fraction = ''] = input.split(/[,.]/);
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function validateCheckout(data, calculated, config = business) {
  const errors = {};
  if (String(data.name ?? '').trim().split(/\s+/).filter(Boolean).length < 2) errors.name = 'Informe o nome e o sobrenome.';
  if (!/^\d{10,11}$/.test(String(data.phone ?? '').replace(/\D/g, ''))) errors.phone = 'Informe um telefone com DDD e 10 ou 11 dígitos.';
  if (!['entrega', 'retirada'].includes(data.method)) errors.method = 'Escolha entrega ou retirada.';
  if (data.method === 'entrega') {
    if (!/^\d{5}-?\d{3}$/.test(String(data.cep ?? '').trim())) errors.cep = 'Informe um CEP de 8 dígitos.';
    for (const [key, label] of [['street', 'a rua'], ['number', 'o número'], ['district', 'o bairro'], ['city', 'a cidade']]) {
      if (!String(data[key] ?? '').trim()) errors[key] = 'Informe ' + label + '.';
    }
  }
  if (!config.payments.includes(data.payment)) errors.payment = 'Escolha a forma de pagamento pretendida.';
  if (data.payment === 'Dinheiro' && data.changeNeeded) {
    const change = parseChange(data.change);
    if (change === null || change <= 0 || change < calculated.total) errors.change = 'Informe um valor em reais igual ou superior ao total estimado.';
  }
  const minimum = orderMinimum(data.method, config);
  if (calculated.subtotal < minimum) errors.order = `O pedido mínimo para ${data.method} é ${brl(minimum)}.`;
  return errors;
}

export function orderMessage(data, cart, calculated, coupon = '') {
  const delivery = data.method === 'entrega';
  const safe = value => String(value ?? '').trim();
  const productLines = cart.map(item => [
    `${item.quantity}× ${lineName(item)}`,
    ...lineDetails(item).map(([label, value]) => `${label}: ${value}`),
    `Valor: ${brl(lineTotal(item))}`
  ].join('\n'));
  return [
    '*NOVO PEDIDO — FORNO 72*',
    `Cliente: ${safe(data.name)}\nTelefone: ${safe(data.phone)}`,
    '*PRODUTOS*\n' + productLines.join('\n\n'),
    [
      '*RESUMO*', `Subtotal: ${brl(calculated.subtotal)}`, `Desconto: ${brl(calculated.discount)}`,
      coupon ? `Cupom: ${coupon}${calculated.issue ? ' (pendente: ' + calculated.issue + ')' : ''}` : '',
      `Entrega: ${delivery ? calculated.fee === null ? 'A confirmar' : brl(calculated.fee) : 'Retirada no estabelecimento'}`,
      `Total estimado: ${brl(calculated.total)}${delivery && calculated.fee === null ? ' + taxa de entrega a confirmar' : ''}`
    ].filter(Boolean).join('\n'),
    delivery ? [
      '*ENTREGA*', `${safe(data.street)}, ${safe(data.number)}`, safe(data.complement),
      `${safe(data.district)} — ${safe(data.city)} · CEP ${safe(data.cep)}`,
      data.reference ? 'Referência: ' + safe(data.reference) : ''
    ].filter(Boolean).join('\n') : '*RETIRADA*\nRetirada no estabelecimento.',
    `*PAGAMENTO*\n${data.payment}${data.payment === 'Dinheiro' && data.changeNeeded ? '\nTroco para ' + brl(parseChange(data.change)) : ''}`,
    data.notes?.trim() ? 'Observações gerais: ' + safe(data.notes) : '', 'Aguardando confirmação da pizzaria.'
  ].filter(Boolean).join('\n\n');
}

export function totalsMarkup(calculated, deliveryLabel = null) {
  return `<dl class="totals-list"><div><dt>Subtotal</dt><dd>${brl(calculated.subtotal)}</dd></div>
    <div><dt>Desconto</dt><dd>${calculated.discount ? '− ' : ''}${brl(calculated.discount)}</dd></div>
    <div><dt>Entrega</dt><dd>${deliveryLabel ?? (calculated.fee === null ? 'A confirmar' : brl(calculated.fee))}</dd></div>
    <div class="grand-total"><dt>Total estimado</dt><dd>${brl(calculated.total)}${calculated.fee === null ? '<small>+ entrega a confirmar</small>' : ''}</dd></div></dl>`;
}

const field = (name, label, attributes = '', required = true) =>
  `<label class="field" for="check-${name}"><span>${label}${required ? '' : ' <small class="quiet">(opcional)</small>'}</span>
   <input id="check-${name}" name="${name}" aria-describedby="error-${name}" ${attributes} ${required ? 'required' : ''}><small class="error-text" id="error-${name}"></small></label>`;

export function initCheckout() {
  const root = $('[data-checkout]');
  if (!getCart().length) {
    root.innerHTML = empty('Seu carrinho está vazio', 'Adicione um produto antes de finalizar.', 'cardapio.html', 'Explorar cardápio');
    return;
  }
  root.innerHTML = `<div class="order-layout"><form class="checkout-form" novalidate>
    <fieldset class="order-panel"><legend>Dados do cliente</legend><div class="form-grid">
    ${field('name', 'Nome completo', 'autocomplete="name" maxlength="100"')}
    ${field('phone', 'Telefone com DDD', 'type="tel" autocomplete="tel-national" maxlength="20" placeholder="(51) 00000-0000"')}
    </div></fieldset>
    <fieldset class="order-panel"><legend>Recebimento</legend><div class="delivery-options">
    <label class="tile-option"><input type="radio" name="method" value="entrega" checked><span>${icon('pin', 19)} <strong>Entrega</strong></span></label>
    <label class="tile-option"><input type="radio" name="method" value="retirada"><span>${icon('bag', 19)} <strong>Retirada</strong></span></label></div>
    <div data-delivery-fields><p class="help" data-fee-status aria-live="polite"></p><div class="form-grid">
    ${field('cep', 'CEP', 'inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"')}
    ${field('district', 'Bairro', 'autocomplete="address-level3" maxlength="90"')}
    ${field('street', 'Rua', 'autocomplete="address-line1" maxlength="120"')}
    ${field('number', 'Número', 'maxlength="12" placeholder="Ex.: 45 ou s/n"')}
    ${field('complement', 'Complemento', 'autocomplete="address-line2" maxlength="100"', false)}
    ${field('city', 'Cidade', `autocomplete="address-level2" maxlength="90" value="${escape(business.deliveryCity)}"`)}
    ${field('reference', 'Ponto de referência', 'maxlength="140"', false)}
    </div></div><p class="help" data-pickup-info hidden>${escape(business.address || 'O local e o horário de retirada serão informados pelo atendimento.')}</p></fieldset>
    <fieldset class="order-panel"><legend>Pagamento pretendido</legend>
    <label class="field" for="check-payment">Forma de pagamento<select name="payment" id="check-payment" required aria-describedby="error-payment"><option value="">Selecione</option>${business.payments.map(method => `<option>${escape(method)}</option>`).join('')}</select><small class="error-text" id="error-payment"></small></label>
    <div data-cash hidden><label class="line-option"><input type="checkbox" name="changeNeeded"><span>Preciso de troco</span></label><div data-change hidden>${field('change', 'Troco para quanto?', 'inputmode="decimal" placeholder="Ex.: 100,00"')}</div></div>
    </fieldset>
    <fieldset class="order-panel"><legend>Observações gerais</legend><label class="field"><span>Instruções para o pedido <small class="quiet">(opcional)</small></span><textarea name="notes" rows="3" maxlength="350"></textarea></label></fieldset>
    <p class="error-text" role="alert" data-form-error></p>
    <button class="button primary checkout-submit" type="submit">Revisar mensagem do pedido ${icon('arrow', 16)}</button>
    </form><aside class="order-summary" data-checkout-summary aria-label="Resumo do pedido"></aside></div>
    <section class="order-panel order-message" data-message hidden tabindex="-1" aria-labelledby="message-title"><h2 id="message-title">Mensagem do pedido</h2>
    <p class="quiet">${whatsappUrl(business.whatsapp, '') ? 'Revise e encaminhe o pedido. Aguarde a confirmação da pizzaria.' : 'WhatsApp comercial a configurar. Você pode visualizar e copiar a mensagem.'}</p>
    <label class="field">Pedido para o atendimento<textarea readonly rows="11"></textarea></label>
    <div class="actions"><button type="button" class="button secondary" data-copy>Copiar mensagem</button><a class="button primary" data-whatsapp hidden target="_blank" rel="noopener">Abrir WhatsApp ${icon('diagonal', 17)}</a></div></section>`;
  const form = $('form', root);
  const preview = $('[data-message]', root);
  const output = $('textarea', preview);
  let current;

  function update() {
    preview.hidden = true;
    output.value = '';
    $('[data-whatsapp]', preview).removeAttribute('href');
    const data = Object.fromEntries(new FormData(form));
    const delivery = data.method === 'entrega';
    const fee = deliveryFee(data.method, data.district, business, data.city);
    const items = getCart();
    const coupon = getCoupon();
    const calculated = totals(items, coupon, fee);
    $('[data-delivery-fields]', form).hidden = !delivery;
    $('[data-pickup-info]', form).hidden = delivery;
    $('[data-cash]', form).hidden = data.payment !== 'Dinheiro';
    $('[data-change]', form).hidden = !data.changeNeeded || data.payment !== 'Dinheiro';
    $('[data-fee-status]', form).textContent = fee === null ?
      'Taxa de entrega a confirmar com o atendimento.' : `Taxa demonstrativa do bairro: ${brl(fee)}.`;
    const minimum = orderMinimum(data.method);
    $('[data-checkout-summary]', root).innerHTML = `<h2>Seu pedido</h2><ul class="checkout-items">${items.map(item =>
      `<li><strong>${item.quantity}× ${escape(lineName(item))}</strong><span>${brl(lineTotal(item))}</span>${detailsMarkup(item)}</li>`).join('')}</ul>
      ${totalsMarkup(calculated, delivery ? null : 'Retirada')}
      <p class="help">Recebimento: ${delivery ? 'Entrega' : 'Retirada'}<br>Pagamento: ${escape(data.payment || 'A selecionar')}</p>
      ${calculated.issue ? `<p class="help">${escape(calculated.issue)}</p>` : ''}
      ${minimum ? `<p class="help">Pedido mínimo: ${brl(minimum)}.</p>` : ''}
      <p class="help">Valores demonstrativos. O pedido depende da confirmação da pizzaria.</p><a class="inline-link" href="carrinho.html">Editar carrinho ${icon('diagonal', 15)}</a>`;
    current = { data, calculated, items, coupon };
  }

  form.addEventListener('input', event => {
    if (event.target.name) {
      const error = $('#error-' + event.target.name, form);
      if (error) error.textContent = '';
      event.target.removeAttribute('aria-invalid');
    }
    $('[data-form-error]', form).textContent = '';
    update();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
    const { data, calculated, items, coupon } = current;
    const errors = validateCheckout(data, calculated);
    if (!items.length) errors.order = 'Seu carrinho está vazio.';
    for (const fieldName of ['name', 'phone', 'cep', 'street', 'number', 'district', 'city', 'payment', 'change']) {
      const message = errors[fieldName];
      $('#error-' + fieldName, form).textContent = message ?? '';
      if (message) form.elements[fieldName].setAttribute('aria-invalid', 'true');
      else form.elements[fieldName].removeAttribute('aria-invalid');
    }
    const first = Object.keys(errors)[0];
    if (first) {
      $('[data-form-error]', form).textContent = errors.order || 'Confira os campos indicados para continuar.';
      form.elements[first]?.focus?.();
      return;
    }
    const message = orderMessage(data, items, calculated, coupon);
    output.value = message;
    const wa = $('[data-whatsapp]', preview);
    const url = whatsappUrl(business.whatsapp, message);
    wa.hidden = !url;
    if (url) wa.href = url;
    preview.hidden = false;
    preview.focus();
  });
  $('[data-copy]', preview).addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      toast('Mensagem copiada.');
    } catch {
      output.focus();
      output.select();
      toast(document.execCommand('copy') ? 'Mensagem copiada.' : 'Mensagem selecionada. Use o comando de copiar do seu dispositivo.');
    }
  });
  window.addEventListener('storage', update);
  window.addEventListener('forno72:cart', update);
  window.addEventListener('forno72:coupon', update);
  update();
}
