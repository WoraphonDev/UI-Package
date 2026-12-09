/* Number stepper: − and + round a number whose digits roll like an odometer — up when it goes up,
   down when it goes down, and only the digits that change. Hold a button and it keeps counting,
   faster and faster. At the limit the number gives a small elastic nudge instead of moving.
   Click (or start typing on) the number to type a value straight in. */
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { speak, takeOver, own } from './util.js';

const WORDS = localized('stepper', { label: 'Amount', less: 'Decrease', more: 'Increase', min: (n) => `The least is ${n}`, max: (n) => `The most is ${n}` });
const STRIP = Array.from({ length: 20 }, (_, i) => `<i>${i % 10}</i>`).join('');

/**
 * const st = stepper(el, {
 *   value: 1, min: 0, max: 99, step: 1,     // step 0.5 shows one decimal, 0.25 two
 *   unit: 'days' | (n) => (n === 1 ? 'day' : 'days'),   // after the number
 *   prefix: '฿',                             // before the number
 *   format: (n) => string,                   // default: grouped digits for the locale (1,250)
 *   locale: undefined,
 *   size: '' | 'sm' | 'lg',
 *   name: 'days',                            // a hidden input, so a plain <form> sends the value
 *   disabled: false,
 *   words: { label, less, more, min, max },
 *   onChange(value, st)
 * })
 * st.value · st.set(n) · st.stepBy(±1) · st.setRange({ min, max }) · st.destroy()
 */
export const stepper = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { value: 0, min: -Infinity, max: Infinity, step: 1, unit: '', prefix: '', format: null, locale: getLocale(), size: '', name: '', disabled: false, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const dec = () => (String(o.step).split('.')[1] || '').length;
  const nf = () => new Intl.NumberFormat(o.locale, { minimumFractionDigits: dec(), maximumFractionDigits: dec() });
  const fmt = (n) => (o.format ? String(o.format(n)) : nf().format(n));
  const unitOf = (n) => (typeof o.unit === 'function' ? o.unit(n) : o.unit) || '';
  const snap = (n) => { const base = Number.isFinite(o.min) ? o.min : 0; const s = +o.step || 1; return +(base + Math.round((n - base) / s) * s).toFixed(dec()); };
  const clamp = (n) => Math.min(o.max, Math.max(o.min, n));

  el.innerHTML = `<div class="gk-st${o.size ? ` gk-st--${esc(o.size)}` : ''}${o.disabled ? ' gk-is-disabled' : ''}">`
    + `<button type="button" class="gk-st__btn" data-d="-1" aria-label="${esc(W.less)}"${o.disabled ? ' disabled' : ''}>${icon('minus')}</button>`
    + `<div class="gk-st__val" role="spinbutton" tabindex="${o.disabled ? -1 : 0}" aria-label="${esc(W.label)}"${o.disabled ? ' aria-disabled="true"' : ''}>`
    + `<span class="gk-st__face" aria-hidden="true">${o.prefix ? `<span class="gk-st__pre">${esc(o.prefix)}</span>` : ''}<span class="gk-st__odo"></span><span class="gk-st__unit"></span></span>`
    + `<input class="gk-st__input" type="text" inputmode="${dec() ? 'decimal' : 'numeric'}" tabindex="-1" aria-hidden="true" autocomplete="off"></div>`
    + `<button type="button" class="gk-st__btn" data-d="1" aria-label="${esc(W.more)}"${o.disabled ? ' disabled' : ''}>${icon('plus')}</button>`
    + `${o.name ? `<input type="hidden" name="${esc(o.name)}">` : ''}<span class="gk-st__sr" role="status"></span></div>`;
  const root = el.firstElementChild, val = root.querySelector('.gk-st__val'), odo = root.querySelector('.gk-st__odo'), unitEl = root.querySelector('.gk-st__unit');
  const input = root.querySelector('.gk-st__input'), [less, more] = root.querySelectorAll('.gk-st__btn');
  const say = (t) => speak(root.querySelector('.gk-st__sr'), t);

  let value = clamp(snap(+o.value || 0)), shown = '';

  /* ---------- the odometer ---------- */
  const isDigit = (c) => c >= '0' && c <= '9';
  const cell = (c) => {
    const s = document.createElement('span');
    if (isDigit(c)) { s.className = 'gk-st__d'; s.innerHTML = `<span class="gk-st__strip">${STRIP}</span>`; g.set(s.firstChild, { yPercent: -(+c) * 5 }); }
    else { s.className = 'gk-st__c'; s.textContent = c; }
    s.dataset.c = c;
    return s;
  };
  /** Roll one digit strip to c, the short way round in the direction the number moved. */
  const roll = (span, c, dir, delay) => {
    const strip = span.firstChild, n = +c;
    let p = -g.getProperty(strip, 'yPercent') / 5;              // where it shows now (0…20)
    p = ((p % 10) + 10) % 10; g.killTweensOf(strip); g.set(strip, { yPercent: -p * 5 });
    span.dataset.c = c;
    if (RM()) { g.set(strip, { yPercent: -n * 5 }); return; }
    let to = n;
    if (dir > 0) { if (n < p - 0.001) to = n + 10; }
    else if (n > p + 0.001) { g.set(strip, { yPercent: -(p + 10) * 5 }); }
    g.to(strip, { yPercent: -to * 5, duration: 0.45, delay, ease: 'power3.out', onComplete: () => g.set(strip, { yPercent: -n * 5 }) });
  };
  const draw = (text, dir, animate) => {
    const leaving = [...odo.children].filter((x) => x.classList.contains('gk-is-gone'));   // still on their way out
    const old = [...odo.children].filter((x) => !x.classList.contains('gk-is-gone'));
    const chars = [...text], seq = [], fresh = [], gone = [];
    const w0 = odo.offsetWidth;
    // line the two up from the right, so units stay units and tens stay tens
    for (let k = 1; k <= Math.max(old.length, chars.length); k++) {
      const span = old[old.length - k], c = chars[chars.length - k];
      if (span && c != null && isDigit(c) && span.classList.contains('gk-st__d')) {
        if (span.dataset.c !== c) roll(span, c, dir, animate ? (k - 1) * 0.03 : 0);
        seq.unshift(span);
      } else if (span && c != null && span.dataset.c === c) seq.unshift(span);
      else {
        if (c != null) { const n = cell(c); fresh.push(n); seq.unshift(n); }
        if (span) { span.classList.add('gk-is-gone'); gone.push(span); seq.unshift(span); }
      }
    }
    odo.replaceChildren(...leaving, ...seq);
    if (!animate || RM()) { gone.forEach((x) => x.remove()); return; }
    gone.forEach((x) => g.to(x, { yPercent: dir > 0 ? 70 : -70, opacity: 0, width: 0, duration: 0.3, ease: 'power2.in', onComplete: () => x.remove() }));
    fresh.forEach((x) => { const w = x.offsetWidth; g.fromTo(x, { yPercent: dir > 0 ? -70 : 70, opacity: 0, width: 0 }, { yPercent: 0, opacity: 1, width: w, duration: 0.38, ease: 'power3.out', clearProps: 'width,opacity,transform' }); });
    const w1 = odo.offsetWidth;
    if (Math.abs(w1 - w0) > 1 && !fresh.length && !gone.length) g.fromTo(odo, { width: w0 }, { width: w1, duration: 0.3, ease: 'power3.out', clearProps: 'width' });
  };

  const paint = (dir = 1, animate = true) => {
    const text = fmt(value);
    if (text !== shown) { draw(text, dir, animate && !!shown); shown = text; }
    const u = unitOf(value);
    if (unitEl.textContent !== u) {
      unitEl.textContent = u; unitEl.hidden = !u;
      if (animate && !RM() && u) g.fromTo(unitEl, { y: dir > 0 ? -6 : 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    const full = `${o.prefix || ''}${text}${u ? ` ${u}` : ''}`;
    val.setAttribute('aria-valuenow', String(value)); val.setAttribute('aria-valuetext', full);
    if (Number.isFinite(o.min)) val.setAttribute('aria-valuemin', String(o.min)); else val.removeAttribute('aria-valuemin');
    if (Number.isFinite(o.max)) val.setAttribute('aria-valuemax', String(o.max)); else val.removeAttribute('aria-valuemax');
    less.classList.toggle('gk-is-end', value <= o.min); more.classList.toggle('gk-is-end', value >= o.max);
    less.setAttribute('aria-disabled', String(value <= o.min || o.disabled)); more.setAttribute('aria-disabled', String(value >= o.max || o.disabled));
    const h = root.querySelector('input[type="hidden"]'); if (h) h.value = String(value);
  };

  /** Pushing past the limit: the number leans that way and springs back. */
  const bump = (dir) => {
    say(dir > 0 ? W.max(fmt(o.max)) : W.min(fmt(o.min)));
    if (RM()) return;
    const face = root.querySelector('.gk-st__face');
    g.fromTo(face, { y: 0 }, { keyframes: { y: [0, -dir * 5, 0] }, duration: 0.42, ease: 'power2.out', overwrite: true, clearProps: 'transform' });
    const b = dir > 0 ? more : less;
    g.fromTo(b, { x: 0 }, { keyframes: { x: [0, dir * 3, -dir * 2, 0] }, duration: 0.3, ease: 'power2.out', clearProps: 'transform' });
  };

  const set = (n, { silent = false, animate = true } = {}) => {
    if (!Number.isFinite(n)) return false;
    const next = clamp(snap(n));
    if (next === value) return false;
    const dir = next > value ? 1 : -1;
    value = next; paint(dir, animate);
    if (!silent) o.onChange?.(value, api);
    return true;
  };
  const stepBy = (dir) => {
    if (o.disabled) return false;
    const moved = set(value + dir * (+o.step || 1));
    if (!moved) bump(dir);
    return moved;
  };

  /* ---------- typing a value in ---------- */
  const edit = (seed) => {
    if (o.disabled || root.classList.contains('gk-is-editing')) return;
    root.classList.add('gk-is-editing');
    input.value = seed ?? String(value); input.tabIndex = 0;
    input.focus(); if (seed == null) input.select(); else input.setSelectionRange(input.value.length, input.value.length);
  };
  const endEdit = (keep) => {
    if (!root.classList.contains('gk-is-editing')) return;
    root.classList.remove('gk-is-editing'); input.tabIndex = -1;
    if (keep) {
      const raw = input.value.replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.');
      const n = parseFloat(raw);
      if (Number.isFinite(n)) { const want = snap(n); if (!set(n) && want !== value) bump(want > value ? 1 : -1); }
    }
    val.focus({ preventScroll: true });
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  let timer = null, pressed = false;
  const stopRepeat = () => { clearTimeout(timer); timer = null; };
  [less, more].forEach((b) => {
    const dir = +b.dataset.d;
    b.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || o.disabled) return;
      e.preventDefault(); pressed = true;                       // keep the focus where it is
      stepBy(dir);
      let gap = 380;                                             // hold: wait, then repeat faster and faster
      const again = () => { if (!stepBy(dir)) { stopRepeat(); return; } gap = Math.max(40, gap * 0.82); timer = setTimeout(again, gap); };
      timer = setTimeout(again, 420);
      try { b.setPointerCapture(e.pointerId); } catch { /* fine */ }
    }, on);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => b.addEventListener(t, stopRepeat, on));
    b.addEventListener('click', () => { if (pressed) { pressed = false; return; } stepBy(dir); }, on);   // keyboard Enter/Space
  });
  val.addEventListener('keydown', (e) => {
    if (e.target === input || root.classList.contains('gk-is-editing')) return;   // keys typed into the box are the box's
    const big = (+o.step || 1) * 10;
    const map = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
    if (map[e.key]) { e.preventDefault(); stepBy(map[e.key]); }
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); const d = e.key === 'PageUp' ? 1 : -1; if (!set(value + d * big)) bump(d); }
    else if (e.key === 'Home' && Number.isFinite(o.min)) { e.preventDefault(); if (!set(o.min)) bump(-1); }
    else if (e.key === 'End' && Number.isFinite(o.max)) { e.preventDefault(); if (!set(o.max)) bump(1); }
    else if (e.key === 'Enter') { e.preventDefault(); edit(); }
    else if (/^[\d.,-]$/.test(e.key) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); edit(e.key); }
  }, on);
  val.addEventListener('click', (e) => { if (e.target !== input) edit(); }, on);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); endEdit(true); }
    else if (e.key === 'Escape') { e.preventDefault(); endEdit(false); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); endEdit(true); stepBy(e.key === 'ArrowUp' ? 1 : -1); }
  }, on);
  input.addEventListener('blur', () => endEdit(true), on);
  ac.signal.addEventListener('abort', stopRepeat);

  const api = {
    el: root, opts: o,
    get value() { return value; },
    /** Go to a number (clamped and snapped to the step). */
    set(n, { silent = false } = {}) { set(+n, { silent }); return api; },
    /** One step up (1) or down (-1); returns false at the limit (after the nudge). */
    stepBy,
    /** Change the limits; the value is pulled inside them if needed. */
    setRange({ min = o.min, max = o.max } = {}) { o.min = min; o.max = max; if (!set(value)) paint(1, false); return api; },
    destroy() { ac.abort(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  paint(1, false);
  return own(el, api);
};
