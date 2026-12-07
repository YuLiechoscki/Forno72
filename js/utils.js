export const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format;
export const brl = cents => money(cents / 100);
export const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
export const quantity = value => Math.min(99, Math.max(1, Math.trunc(Number(value)) || 1));
export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

export function whatsappUrl(phone, message) {
  if (!/^55[1-9]\d{9,10}$/.test(phone)) return '';
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function image(src, alt, { width = 480, height = 480, loading = 'lazy', className = '' } = {}) {
  return `<img src="${escape(src)}" alt="${escape(alt)}" width="${width}" height="${height}" loading="${loading}" decoding="async" class="${className}">`;
}
