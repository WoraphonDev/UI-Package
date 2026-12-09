/* Money and phone fields that tidy themselves while you type.
   moneyInput: digits get their thousands commas as you go ("1250" → "1,250"), the caret stays exactly where you
   were, a second decimal point or a letter is refused with a small shake, and leaving the field fills in the
   cents ("1,250" → "1,250.00") and keeps it inside min / max. The currency sign sits inside the field.
   phoneInput: digits fall into their groups ("0812345678" → "081-234-5678") following a pattern, and a small
   tick pops in at the end once the number is complete. Both are real <input>s with inputmode for the phone's
   number pad; onChange gets the clean value (a number, or the digits). With reduced motion nothing shakes or pops. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, takeOver, own } from './util.js';


/* put the caret after the same number of "kept" characters it was after before tidying */
const keepCaret = (inp, kept, isKept) => {
  let n = 0, at = 0;
  const v = inp.value;
  if (kept > 0) for (at = 0; at < v.length; at++) { if (isKept(v[at])) n++; if (n === kept) { at++; break; } }
  if (document.activeElement === inp) inp.setSelectionRange(at, at);
};

/**
 * const price = moneyInput(el, {
 *   value: 1250,             // a number, or null for empty
 *   currency: '฿',           // the sign; '' for none
 *   after: false,            // the sign after the number (12.50 €)
 *   decimals: 2,             // digits after the point (0 = whole numbers)
 *   locale: 'en-US',         // how groups and the point are written (th-TH, de-DE…)
 *   min: null, max: null,    // kept inside on blur
 *   placeholder: '0.00', label: 'Price', size: '' | 'sm',
 *   onChange(number | null, text),
 * })
 * price.value · price.text · price.set(n) · price.focus() · price.el · price.destroy()
 */
export const moneyInput = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { value: null, currency: '฿', after: false, decimals: 2, locale: getLocale() ?? 'en-US', min: null, max: null, placeholder: '', label: '', size: '', onChange: null, ...opts };
  const dec = clamp(+o.decimals || 0, 0, 6);
  const parts = new Intl.NumberFormat(o.locale).formatToParts(12345.6);
  const GROUP = parts.find((p) => p.type === 'group')?.value ?? ',';
  const POINT = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const sign = o.currency ? `<span class="gk-money__sign" aria-hidden="true">${esc(o.currency)}</span>` : '';
  el.innerHTML = `<label class="gk-money${o.after ? ' gk-money--after' : ''}${o.size ? ` gk-money--${esc(o.size)}` : ''}">${o.after ? '' : sign}`
    + `<input class="gk-input gk-money__input" type="text" inputmode="${dec ? 'decimal' : 'numeric'}" autocomplete="off" spellcheck="false"`
    + ` placeholder="${esc(o.placeholder || (dec ? `0${POINT}${'0'.repeat(dec)}` : '0'))}" aria-label="${esc(`${o.label || 'Amount'}${o.currency ? ` (${o.currency})` : ''}`)}">${o.after ? sign : ''}</label>`;
  const root = el.firstElementChild, inp = root.querySelector('input');
  const isKept = (ch) => /\d/.test(ch) || ch === POINT;
  const signEl = root.querySelector('.gk-money__sign');
  if (signEl) requestAnimationFrame(() => { if (signEl.isConnected && signEl.offsetWidth) root.style.setProperty('--gk-money-pad', `${signEl.offsetWidth + 6}px`); });

  const group = (int) => int.replace(/\B(?=(\d{3})+(?!\d))/g, GROUP);
  const show = (n, pad) => {
    if (n == null || Number.isNaN(n)) return '';
    const [i, f = ''] = Math.abs(n).toFixed(dec).split('.');
    const fr = pad ? f : f.replace(/0+$/, '');
    return (n < 0 ? '-' : '') + group(i) + (dec && fr ? POINT + fr : '');
  };
  const read = () => {
    const raw = inp.value.split(GROUP).join('').replace(POINT, '.');
    if (raw === '' || raw === '.' || raw === '-') return null;
    const n = parseFloat(raw);
    return Number.isNaN(n) ? null : n;
  };
  let last = o.value == null || o.value === '' ? null : +o.value;
  inp.value = show(last, true);

  const emit = () => { const n = read(); if (n !== last) { last = n; o.onChange?.(n, inp.value); } };
  const tidy = () => {
    const before = inp.value, at = inp.selectionStart ?? before.length;
    let kept = 0, bad = false, seenPoint = false, out = '';
    for (let i = 0; i < before.length; i++) {
      let ch = before[i];
      // the phone's own point key; where '.' also groups thousands (de-DE), only the '.' just typed is a point
      if (ch === '.' && POINT !== '.' && !before.includes(POINT) && (GROUP !== '.' || i === at - 1)) ch = POINT;
      if (/\d/.test(ch)) out += ch;
      else if (ch === POINT && dec && !seenPoint) { seenPoint = true; out += ch; }
      else if (ch === GROUP || ch === ' ') { /* our own commas */ }
      else bad = true;
      if (i < at && isKept(ch) && out.endsWith(ch)) kept++;
    }
    let [int, frac] = out.split(POINT);
    int = int.replace(/^0+(?=\d)/, '');
    if (frac != null && frac.length > dec) { frac = frac.slice(0, dec); bad = true; }
    if (int === '' && frac != null) int = '0';
    inp.value = group(int) + (frac != null ? POINT + frac : '');
    keepCaret(inp, kept, isKept);
    if (bad) M.shake(root);
    emit();
  };
  const blur = () => {
    let n = read();
    if (n == null) { inp.value = ''; emit(); return; }
    if (o.min != null && n < o.min) { n = +o.min; M.shake(root); }
    if (o.max != null && n > o.max) { n = +o.max; M.shake(root); }
    inp.value = show(n, true);
    emit();
  };
  const focus = () => { if (!RM() && o.currency) g.fromTo(root.querySelector('.gk-money__sign'), { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' }); };
  inp.addEventListener('input', tidy);
  inp.addEventListener('blur', blur);
  inp.addEventListener('focus', focus);

  const api = {
    el: root,
    get value() { return read(); },
    get text() { return inp.value; },
    set(n) { last = n == null || n === '' ? null : +n; inp.value = show(last, true); return api; },
    focus() { inp.focus(); return api; },
    destroy() { inp.removeEventListener('input', tidy); inp.removeEventListener('blur', blur); inp.removeEventListener('focus', focus); el.innerHTML = ''; },
  };
  return own(el, api);
};

/**
 * const phone = phoneInput(el, {
 *   value: '0812345678',          // digits (anything else is dropped)
 *   pattern: '###-###-####',      // # = one digit; or (digits) => pattern, e.g. for landlines
 *   prefix: '',                   // shown before the field, e.g. '+66'
 *   placeholder: '081-234-5678', label: 'Phone', size: '' | 'sm',
 *   onChange(digits, text), onComplete(digits),
 * })
 * phone.value (digits) · phone.text · phone.complete · phone.set(digits) · phone.focus() · phone.el · phone.destroy()
 */
export const phoneInput = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { value: '', pattern: '###-###-####', prefix: '', placeholder: '', label: '', size: '', onChange: null, onComplete: null, ...opts };
  const pat = (d) => String((typeof o.pattern === 'function' ? o.pattern(d) : o.pattern) || '###');
  const slots = (p) => (p.match(/#/g) || []).length;
  el.innerHTML = `<label class="gk-phone${o.size ? ` gk-phone--${esc(o.size)}` : ''}">${o.prefix ? `<span class="gk-phone__prefix">${esc(o.prefix)}</span>` : ''}`
    + `<input class="gk-input gk-phone__input" type="tel" inputmode="tel" autocomplete="tel-national" spellcheck="false"`
    + ` placeholder="${esc(o.placeholder || pat('').replace(/#/g, '0'))}" aria-label="${esc(o.label || 'Phone number')}">`
    + `<span class="gk-phone__ok" aria-hidden="true">${icon('check')}</span></label>`;
  const root = el.firstElementChild, inp = root.querySelector('input'), tick = root.querySelector('.gk-phone__ok');
  const pre = root.querySelector('.gk-phone__prefix');
  if (pre) requestAnimationFrame(() => { if (pre.isConnected && pre.offsetWidth) inp.style.paddingLeft = `${pre.offsetWidth + 22}px`; });
  const digitsOf = (s) => String(s ?? '').replace(/\D/g, '');
  const layout = (d) => {
    const p = pat(d); let out = '', i = 0;
    for (const ch of p) {
      if (i >= d.length) break;
      out += ch === '#' ? d[i++] : ch;
    }
    return out;
  };
  const cap = (d) => d.slice(0, slots(pat(d)) || d.length);
  let digits = cap(digitsOf(o.value)), full = false;
  inp.value = layout(digits);

  const mark = (quiet) => {
    const now = digits.length > 0 && digits.length === slots(pat(digits));
    if (now === full) return;
    full = now;
    root.classList.toggle('gk-is-full', full);
    if (full && !quiet) {
      if (!RM()) g.fromTo(tick, { scale: 0.3, rotate: -30 }, { scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
      o.onComplete?.(digits);
    }
  };
  mark(true);
  const tidy = () => {
    const at = inp.selectionStart ?? inp.value.length;
    const typed = inp.value;
    let kept = digitsOf(typed.slice(0, at)).length;
    let all = digitsOf(typed);
    // backspace over a dash only removed the dash: take the digit before it too
    if (all === digits && typed.length < layout(digits).length && kept > 0) { all = all.slice(0, kept - 1) + all.slice(kept); kept--; }
    const bad = /[^\d\s()+\-.]/.test(typed) || all.length > slots(pat(all));
    digits = cap(all);
    inp.value = layout(digits);
    keepCaret(inp, Math.min(kept, digits.length), (ch) => /\d/.test(ch));
    if (bad) M.shake(root);
    mark(false);
    o.onChange?.(digits, inp.value);
  };
  inp.addEventListener('input', tidy);

  const api = {
    el: root,
    get value() { return digits; },
    get text() { return inp.value; },
    get complete() { return full; },
    set(v) { digits = cap(digitsOf(v)); inp.value = layout(digits); mark(true); return api; },
    focus() { inp.focus(); return api; },
    destroy() { inp.removeEventListener('input', tidy); el.innerHTML = ''; },
  };
  return own(el, api);
};
