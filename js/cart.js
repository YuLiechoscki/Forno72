import { $, $$, brl, escape, image } from './utils.js';
import { clearCart, couponDefinitions, getCart, getCoupon, lineName, lineProduct, lineTotal, lineUnit, setCoupon, totals, updateItem } from './store.js';
import { detailsMarkup, empty, icon, stepper, toast } from './components.js';
import { totalsMarkup } from './checkout.js';

export function initCart() {
  const root = $('[data-cart]');
  let couponError = '';
  let typedCoupon = getCoupon();
  function render() {
    const items = getCart();
    if (!items.length) {
      root.innerHTML = empty('Seu carrinho está vazio', 'Encontre seu sabor favorito ou monte uma pizza do seu jeito.', 'cardapio.html', 'Explorar cardápio');
      return;
    }
    const coupon = getCoupon();
    const calculated = totals(items, coupon);
    root.innerHTML = `<div class="order-layout"><div><div class="cart-heading"><a class="inline-link" href="cardapio.html">${icon('back', 17)} Continuar comprando</a><button type="button" class="text-button quiet" data-clear>Limpar carrinho</button></div>
      <div class="cart-lines">${items.map(item => {
        const product = lineProduct(item);
        return `<article class="cart-line">${image(product.image, '', { width: 110, height: 110 })}
        <div><h2>${escape(lineName(item))}</h2><p class="help">${brl(lineUnit(item))} por unidade</p>${detailsMarkup(item)}
          <div class="cart-edit">${item.type === 'pizza' ? `<a href="monte-sua-pizza.html?editar=${encodeURIComponent(item.key)}">Editar pizza</a>` : ''}<button type="button" class="text-button" data-remove="${escape(item.key)}">Remover</button></div></div>
        <div class="cart-price">${stepper(item.quantity, item.key)}<strong>${brl(lineTotal(item))}</strong></div></article>`;
      }).join('')}</div></div>
      <aside class="order-summary"><h2>Resumo do pedido</h2>${totalsMarkup(calculated, 'No checkout')}
        <form class="coupon-form"><label class="field">Cupom demonstrativo<input name="coupon" maxlength="32" value="${escape(typedCoupon)}" placeholder="Digite o código" aria-describedby="coupon-status"></label><button class="button secondary" type="submit">Aplicar</button></form>
        ${coupon ? `<div class="active-coupon"><span>${icon('check', 15)} ${coupon}</span><button type="button" class="text-button" data-remove-coupon>Remover cupom</button></div>` : ''}
        <p id="coupon-status" class="${couponError ? 'error-text' : 'help'}" aria-live="polite">${escape(couponError || calculated.issue)}</p>
        <details class="coupon-details"><summary>Condições dos cupons</summary><ul>${Object.entries(couponDefinitions).map(([code, label]) => `<li><strong>${code}</strong> · ${label}</li>`).join('')}</ul></details>
        <a class="button primary" href="checkout.html">Continuar para checkout ${icon('arrow', 16)}</a><p class="help">Os valores serão confirmados pelo atendimento.</p>
      </aside></div>`;
  }
  root.addEventListener('input', event => {
    if (event.target.name === 'coupon') typedCoupon = event.target.value;
  });
  root.addEventListener('submit', event => {
    if (!event.target.matches('.coupon-form')) return;
    event.preventDefault();
    const code = typedCoupon.trim().toUpperCase();
    if (!Object.hasOwn(couponDefinitions, code)) couponError = 'Cupom inválido. Confira o código digitado.';
    else {
      const trial = totals(getCart(), code);
      if (trial.issue && !(code === 'FRETEGRATIS' && trial.subtotal >= 12000)) couponError = trial.issue;
      else {
        couponError = '';
        typedCoupon = code;
        setCoupon(code);
        toast(code === 'FRETEGRATIS' ? 'Cupom salvo. Confira a taxa no checkout.' : 'Cupom aplicado.');
      }
    }
    render();
    $('[name="coupon"]', root)?.focus();
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if ('clear' in button.dataset && confirm('Remover todos os produtos do carrinho?')) {
      typedCoupon = '';
      couponError = '';
      clearCart();
      toast('Carrinho limpo.');
      $('.empty-state a', root)?.focus();
    }
    if (button.dataset.remove) {
      const buttons = $$('[data-remove]', root);
      const index = buttons.indexOf(button);
      updateItem(button.dataset.remove, 0);
      toast('Produto removido.');
      ($$('[data-remove]', root)[index] ?? $$('[data-remove]', root).at(-1) ?? $('.empty-state a', root))?.focus();
    }
    if ('removeCoupon' in button.dataset) {
      couponError = '';
      typedCoupon = '';
      setCoupon('');
      toast('Cupom removido.');
      $('[name="coupon"]', root)?.focus();
    }
  });
  window.addEventListener('storage', render);
  window.addEventListener('forno72:cart', render);
  window.addEventListener('forno72:coupon', render);
  render();
}
