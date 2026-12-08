/* Quantity button ("Add" → − 1 +): the add-to-cart button of a shop or rental list. At first it is one button
   that says "Add". Press it and it stretches open from the middle: the word fades away, a − slides out to the
   left, a + spins in on the right and the number rolls up to 1 like a little meter. − and + then change the
   number (it rolls up or down, only the digits that change). At the lowest amount the − turns into a bin, and
   pressing it folds the box back into "Add". At the most allowed the + refuses with a small nudge.
   Keyboard: Enter / Space on "Add" opens it and moves the focus to +; the arrow keys (and + / −) change the
   number from either button. A polite status says "2 in cart" (or "Removed") after each change.
   qtyBtn() writes the HTML, qtyButton() wires one up, bindAll(root) wires every .gk-qty inside root.
   With reduced motion the faces swap and the number changes without rolling. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  add: 'Add', less: 'Remove one', more: 'Add one', remove: 'Remove', label: 'Quantity',
  addItem: (item) => `Add ${item}`, itemLabel: (item) => `${item}, quantity`,
  count: (n) => `${n} in cart`, removed: 'Removed', max: (n) => `The most is ${n}`,
};
const VARIANTS = ['primary', 'dark', 'soft'];
const SIZES = ['sm', 'lg'];
/* words travel with the markup (data-words), so bindAll() and server-rendered HTML keep them; a function
   word is kept as a template with {n} where its one argument goes */
const packWords = (w) => (w ? esc(JSON.stringify(Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === 'function' ? { t: String(v('{n}')) } : v])))) : '');
const unpackWords = (s) => {
  try { return Object.fromEntries(Object.entries(JSON.parse(s || '{}')).map(([k, v]) => [k, v && typeof v === 'object' && 't' in v ? (n) => v.t.split('{n}').join(n) : v])); } catch { return {}; }
};
const n0 = (v, d) => (v === '' || v == null || !Number.isFinite(+v) ? d : +v);

/* min / max / step / start from options (falling back to data-* on existing markup) */
const rangeOf = (o, ds = {}) => {
  const min = n0(o.min ?? ds.min, 0);
  const max = Math.max(min, n0(o.max ?? ds.max, Infinity));
  const step = Math.abs(n0(o.step ?? ds.step, 1)) || 1;
  const dec = (String(step).split('.')[1] || '').length;
  const snap = (n) => +(min + Math.round((n - min) / step) * step).toFixed(dec);
  const clamp = (n) => Math.min(max, Math.max(min, snap(n0(n, min))));
  const start = clamp(n0(o.start ?? ds.start, min + step));
  return { min, max, step, start, clamp };
};

/**
 * qtyBtn({ value, min, max, step, start, label, icon, item, size, variant, block, bin, disabled, format, words, cls, attrs }) → HTML string
 * value: the amount (min = not added, shows "Add"). min (0). max (Infinity). step (1). start: what "Add" puts in (min + step).
 * label: the word on it (words.add). icon: 'plus' before the word ('' = none). item: 'Helmet' names the buttons for
 * screen readers ("Add Helmet"). size: '' | 'sm' | 'lg'. variant: 'primary' (default) | 'dark' | 'soft'.
 * bin (true): at the lowest amount the − is a bin. format(n): the number's text (default n.toLocaleString()).
 */
export const qtyBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const r = rangeOf(opts), v = r.clamp(opts.value ?? r.min), open = v > r.min;
  const variant = VARIANTS.includes(opts.variant) ? opts.variant : 'primary';
  const size = SIZES.includes(opts.size) ? ` gk-qty--${opts.size}` : '';
  const ic = opts.icon ?? 'plus', dis = opts.disabled ? ' disabled' : '';
  const fmt = (n) => (opts.format ? String(opts.format(n)) : n.toLocaleString());
  const last = opts.bin !== false && v - r.step <= r.min;
  const group = opts.item ? W.itemLabel(opts.item) : W.label;
  return `<div class="gk-qty gk-qty--${variant}${size}${opts.block ? ' gk-qty--block' : ''}${open ? ' gk-is-open' : ''}${last ? ' gk-is-last' : ''}${v >= r.max ? ' gk-is-max' : ''}${opts.disabled ? ' gk-is-disabled' : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}"`
    + ` role="group" aria-label="${esc(group)}" data-value="${v}" data-min="${r.min}"${Number.isFinite(r.max) ? ` data-max="${r.max}"` : ''} data-step="${r.step}" data-start="${r.start}"${opts.bin === false ? ' data-bin="false"' : ''}${opts.words ? ` data-words="${packWords(opts.words)}"` : ''}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<button type="button" class="gk-qty__add"${opts.item ? ` aria-label="${esc(W.addItem(opts.item))}"` : ''}${open ? ' hidden' : ''}${dis}>${ic ? icon(ic) : ''}<span class="gk-qty__word">${esc(opts.label || W.add)}</span></button>`
    + `<span class="gk-qty__ctl"${open ? '' : ' hidden'}>`
    + `<button type="button" class="gk-qty__btn gk-qty__less" aria-label="${esc(last ? W.remove : W.less)}"${dis}><span class="gk-qty__ico" aria-hidden="true"><span class="gk-qty__minus">${icon('minus')}</span><span class="gk-qty__bin">${icon('trash')}</span></span></button>`
    + `<span class="gk-qty__num" aria-hidden="true">${esc(fmt(v))}</span>`
    + `<button type="button" class="gk-qty__btn gk-qty__more" aria-label="${esc(W.more)}"${v >= r.max ? ' aria-disabled="true"' : ''}${dis}><span class="gk-qty__ico" aria-hidden="true">${icon('plus')}</span></button>`
    + '</span><span class="gk-qty__sr" role="status" aria-live="polite"></span></div>';
};

/**
 * const q = qtyButton(el, {
 *   value: 0, min: 0, max: 10, step: 1, start: 1,   // start: what "Add" puts in (min + step)
 *   label: 'Add', icon: 'plus', item: 'Helmet',     // item names it for screen readers
 *   size: '' | 'sm' | 'lg', variant: 'primary' | 'dark' | 'soft', block: false,
 *   bin: true,                                      // the − is a bin at the lowest amount
 *   disabled: false,
 *   format: (n) => n.toLocaleString(),
 *   words: { add, less, more, remove, label, addItem(item), itemLabel(item), count(n), removed, max(n) },
 *   onChange(n, q),
 * })
 * q.value · q.open · q.set(n, { silent, animate }) · q.stepBy(±1) · q.update(opts) · q.el · q.destroy()
 *
 * el is a .gk-qty from qtyBtn() (its state is read from the markup) or an empty element to build one in.
 * Calling it again on the same element returns the same handle with the new options applied.
 */
export const qtyButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__qty) return el.__qty.update(opts);
  let root = el, built = false;
  if (!el.matches('.gk-qty')) { el.innerHTML = qtyBtn(opts); root = el.firstElementChild; built = true; }
  const o = { onChange: null, format: null, ...opts };
  const ds = root.dataset;
  if (o.bin === undefined && ds.bin === 'false') o.bin = false;
  let r = rangeOf(o, ds);
  // keep what the markup said, so update() later works from the same numbers
  Object.assign(o, { min: r.min, max: r.max, step: r.step });
  if (o.start == null && ds.start != null && +ds.start !== r.min + r.step) o.start = r.start;
  const $ = (s) => root.querySelector(s);
  const add = $('.gk-qty__add'), ctl = $('.gk-qty__ctl'), less = $('.gk-qty__less'), more = $('.gk-qty__more');
  const num = $('.gk-qty__num'), sr = $('.gk-qty__sr'), word = $('.gk-qty__word');
  const marked = unpackWords(ds.words);
  const W = () => ({ ...WORDS, ...marked, ...o.words });
  const fmt = (n) => (o.format ? String(o.format(n)) : n.toLocaleString());
  const ac = new AbortController(), on = { signal: ac.signal };
  let value = r.clamp(o.value ?? ds.value), isOpen = value > r.min, morphing = null;

  const say = (t) => { sr.textContent = ''; requestAnimationFrame(() => { sr.textContent = t; }); };
  const roll = (n, animate) => {
    const tl = M.odometer(num, n, { format: fmt, duration: 0.5, stagger: 0.05 });
    if (!animate) tl.progress(1);
  };
  roll(value, false);   // first call places the digits

  /* the little bits that follow the value: bin or minus, + at the limit, labels */
  const marks = () => {
    const last = o.bin !== false && value - r.step <= r.min, atMax = value >= r.max;
    const wasLast = root.classList.contains('gk-is-last');
    root.classList.toggle('gk-is-last', last);
    root.classList.toggle('gk-is-max', atMax);
    less.setAttribute('aria-label', last ? W().remove : W().less);
    atMax ? more.setAttribute('aria-disabled', 'true') : more.removeAttribute('aria-disabled');
    root.dataset.value = String(value);
    if (wasLast !== last && isOpen && !RM()) {
      g.fromTo(less.firstElementChild, { scale: 0.6, rotation: last ? -20 : 20 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.6)', clearProps: 'transform' });
    }
  };

  /* open ↔ closed: the box eases from one width to the other while the faces cross over */
  const morph = (toOpen, animate) => {
    morphing?.kill(); morphing = null;
    g.killTweensOf([root, add, word, less, more, num]);
    g.set([root, add, word, less, more, num], { clearProps: 'width,transform,opacity' });
    const focusIn = root.contains(document.activeElement);
    const w0 = root.offsetWidth;
    add.hidden = false; ctl.hidden = false;
    root.classList.toggle('gk-is-open', toOpen);
    isOpen = toOpen;
    if (focusIn) (toOpen ? more : add).focus({ preventScroll: true });
    const done = () => { morphing = null; (toOpen ? add : ctl).hidden = true; g.set([root, add, word, less, more, num], { clearProps: 'width,transform,opacity' }); };
    if (!animate || RM()) { done(); return; }
    const w1 = root.offsetWidth;
    const tl = g.timeline({ onComplete: done });
    tl.fromTo(root, { width: w0 }, { width: w1, duration: toOpen ? 0.5 : 0.4, ease: toOpen ? 'back.out(1.5)' : 'power3.inOut' }, 0);
    if (toOpen) {
      tl.to(add, { opacity: 0, scale: 0.85, duration: 0.16, ease: 'power2.in' }, 0)
        .fromTo(less, { x: w1 * 0.18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, 0.05)
        .fromTo(more, { x: -w1 * 0.18, opacity: 0, rotation: -120 }, { x: 0, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)' }, 0.05)
        .fromTo(num, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.4)' }, 0.08);
    } else {
      tl.to(less, { x: w0 * 0.16, opacity: 0, duration: 0.24, ease: 'power2.in' }, 0)
        .to(more, { x: -w0 * 0.16, opacity: 0, rotation: 90, duration: 0.24, ease: 'power2.in' }, 0)
        .to(num, { scale: 0.6, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0)
        .fromTo(word, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'back.out(2)' }, 0.16)
        .fromTo(add.querySelector('svg') || word, { scale: 0.4, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.42, ease: 'back.out(2.4)' }, 0.12);
    }
    morphing = tl;
  };

  const nudge = () => {
    say(W().max(fmt(r.max)));
    if (!RM()) g.fromTo(num, { x: 0 }, { keyframes: { x: [0, 4, -3, 2, 0] }, duration: 0.32, ease: 'power2.out', clearProps: 'x' });
  };

  const apply = (n, { silent = true, animate = true } = {}) => {
    const next = r.clamp(n);
    if (next === value) return false;
    const prev = value;
    value = next;
    const toOpen = value > r.min;
    if (toOpen !== isOpen) {
      if (toOpen) { roll(r.min, false); morph(true, animate); roll(value, animate); }
      else { morph(false, animate); }
    } else if (toOpen) roll(value, animate);
    if (!toOpen) roll(value, false);
    marks();
    if (!silent) {
      say(value > r.min ? W().count(fmt(value)) : W().removed);
      o.onChange?.(value, api);
    }
    return prev !== value;
  };
  const press = (d) => {
    if (o.disabled) return;
    if (d > 0 && value >= r.max) { nudge(); return; }
    apply(value + d * r.step, { silent: false });
  };

  const api = {
    el: root, opts: o,
    get value() { return value; },
    get open() { return isOpen; },
    /** Set the amount (min folds it back to "Add"). silent (true) skips onChange. */
    set(n, { silent = true, animate = true } = {}) { apply(n, { silent, animate }); return api; },
    /** One step up (+1) or down (−1), as if pressed (calls onChange). */
    stepBy(d = 1) { press(Math.sign(d) || 1); return api; },
    /** New options in place: min / max / step / start, label, icon, item, size, variant, block, bin, disabled, words, format, value. */
    update(next = {}) {
      Object.assign(o, next);
      r = rangeOf(o, {});
      const w = W();
      if ('label' in next || 'words' in next) word.textContent = o.label || w.add;
      if ('icon' in next) { add.querySelector('svg')?.remove(); if (o.icon !== '') add.insertAdjacentHTML('afterbegin', icon(o.icon || 'plus')); }
      if ('item' in next || 'words' in next) {
        root.setAttribute('aria-label', o.item ? w.itemLabel(o.item) : w.label);
        o.item ? add.setAttribute('aria-label', w.addItem(o.item)) : add.removeAttribute('aria-label');
        more.setAttribute('aria-label', w.more);
      }
      if ('variant' in next) { VARIANTS.forEach((x) => root.classList.remove(`gk-qty--${x}`)); root.classList.add(`gk-qty--${VARIANTS.includes(o.variant) ? o.variant : 'primary'}`); }
      if ('size' in next) { SIZES.forEach((x) => root.classList.remove(`gk-qty--${x}`)); if (SIZES.includes(o.size)) root.classList.add(`gk-qty--${o.size}`); }
      if ('block' in next) root.classList.toggle('gk-qty--block', !!o.block);
      if ('disabled' in next) { root.classList.toggle('gk-is-disabled', !!o.disabled); [add, less, more].forEach((b) => { b.disabled = !!o.disabled; }); }
      Object.assign(ds, { min: String(r.min), step: String(r.step), start: String(r.start) });
      Number.isFinite(r.max) ? (ds.max = String(r.max)) : delete ds.max;
      if ('format' in next) { num.textContent = ''; M.odometer.clear(num); roll(value, false); }
      if (!apply('value' in next ? next.value : value, { animate: false })) marks();
      return api;
    },
    destroy() {
      ac.abort(); morphing?.kill();
      g.killTweensOf([root, add, word, less, more, num, less.firstElementChild]);
      M.odometer.clear(num);
      delete root.__qty;
      if (built) { delete el.__qty; el.innerHTML = ''; }
    },
  };

  add.addEventListener('click', () => { if (!o.disabled) apply(r.start, { silent: false }); }, on);
  less.addEventListener('click', () => { press(-1); if (isOpen && !RM()) M.pop(less.querySelector('.gk-qty__ico')); }, on);
  more.addEventListener('click', () => { const was = value; press(1); if (value !== was && !RM()) M.pop(more.querySelector('.gk-qty__ico')); }, on);
  root.addEventListener('keydown', (e) => {
    if (o.disabled || e.altKey || e.ctrlKey || e.metaKey) return;
    const up = ['ArrowUp', 'ArrowRight', '+', '='].includes(e.key), down = ['ArrowDown', 'ArrowLeft', '-', '_'].includes(e.key);
    if (!up && !down) return;
    e.preventDefault();
    if (!isOpen) { if (up) apply(r.start, { silent: false }); return; }
    press(up ? 1 : -1);
  }, on);

  marks();
  root.__qty = api;
  if (built) el.__qty = api;
  return api;
};

/** Wires every .gk-qty inside root (bindAll does this for you). Returns the handles. */
export const bindQtys = (root = document) =>
  $$(root.matches?.('.gk-qty') ? [root] : $$('.gk-qty', root)).map((b) => b.__qty || qtyButton(b));
