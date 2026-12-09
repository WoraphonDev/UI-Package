/* Range slider with two thumbs: pick a low and a high value on one track (a price filter, opening
   hours). Drag a thumb, press the track to send the nearest thumb there, or drag the filled middle to
   move both at once. The thumbs never cross and keep `minGap` apart; when they sit on top of each
   other, the way you drag decides which one moves.
   How it moves: a grabbed thumb grows with a spring and a bubble with the value pops up above it;
   pressing the track or calling set() glides the thumbs over; bars of an optional histogram behind
   the track light up as they come inside the range and fade as they leave it, and grow up from the
   track when it first shows. With reduced motion everything jumps straight to its place. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('rangeSlider', { min: 'Minimum', max: 'Maximum', to: 'to', range: (a, b) => `${a} – ${b}` });
let seq = 0;

/**
 * const rs = rangeSlider(el, {
 *   min: 0, max: 100, step: 1,
 *   value: [20, 80],                    // [low, high]; default: the whole range
 *   minGap: 0,                          // the least the two may be apart
 *   format: (v) => string,              // bubble, aria-valuetext, marks, inputs (default: grouped digits)
 *   parse: (text) => number,            // reads the number inputs (default: the digits in the text)
 *   marks: [0, 50, 100] | 25,           // ticks + labels under the track (a number: every n)
 *   histogram: [3, 8, 12, …],           // bars behind the track, spread evenly from min to max;
 *                                       // a bar whose middle is inside the range lights up
 *   inputs: false,                      // two number boxes under the track (commit on blur / Enter)
 *   name: 'price',                      // two hidden inputs: price_min and price_max
 *   label: 'Price',                     // a heading with the range written out next to it
 *   disabled: false,
 *   words: { min, max, to, range },
 *   onInput(value, rs),                 // every change while dragging
 *   onChange(value, rs),                // when a drag ends, a key is pressed, a box is committed
 * })
 * rs.value → [low, high] · rs.set([low, high], { silent }) · rs.destroy()
 */
export const rangeSlider = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { min: 0, max: 100, step: 1, value: null, minGap: 0, format: null, parse: null, marks: null, histogram: null, inputs: false, name: '', label: '', disabled: false, onInput: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const id = `gk-rs${++seq}`;
  const min = +o.min, max = Math.max(+o.max, min + 1e-9), span = max - min, step = Math.abs(+o.step) || 1;
  const gap = Math.max(0, +o.minGap || 0);
  const dec = (String(step).split('.')[1] || '').length;
  const nf = new Intl.NumberFormat(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const fmt = (v) => (o.format ? String(o.format(v)) : nf.format(v));
  const parse = (t) => (o.parse ? +o.parse(t) : parseFloat(String(t).replace(/[^\d.-]/g, '')));
  const snap = (v) => +(min + Math.round((v - min) / step) * step).toFixed(dec);
  const clamp = (v, a = min, b = max) => Math.min(b, Math.max(a, v));
  const pct = (v) => ((v - min) / span) * 100;

  /* ---------- the first value ---------- */
  const start = Array.isArray(o.value) ? o.value : [min, max];
  let lo = clamp(snap(+start[0])), hi = clamp(snap(+start[1]));
  if (!Number.isFinite(lo)) lo = min;
  if (!Number.isFinite(hi)) hi = max;
  if (lo > hi) [lo, hi] = [hi, lo];
  if (hi - lo < gap) { hi = Math.min(max, lo + gap); lo = Math.max(min, hi - gap); }
  let val = [lo, hi];

  /* ---------- markup ---------- */
  const hist = Array.isArray(o.histogram) && o.histogram.length ? o.histogram.map((n) => Math.max(0, +n || 0)) : null;
  const top = hist ? Math.max(...hist) || 1 : 1;
  const marks = (typeof o.marks === 'number' && o.marks > 0
    ? Array.from({ length: Math.floor(span / o.marks + 1e-9) + 1 }, (_, i) => min + i * o.marks)
    : Array.isArray(o.marks) ? o.marks.map(Number) : []).filter((v) => Number.isFinite(v) && v >= min && v <= max);
  const thumb = (i) => `<div class="gk-rs__thumb" data-i="${i}" role="slider" tabindex="${o.disabled ? -1 : 0}" aria-label="${esc(i ? W.max : W.min)}" aria-orientation="horizontal"${o.disabled ? ' aria-disabled="true"' : ''}><span class="gk-rs__knob"></span><span class="gk-rs__bubble" aria-hidden="true"></span></div>`;
  const box = (i) => `<label class="gk-rs__in"><small>${esc(i ? W.max : W.min)}</small><input class="gk-input gk-input--sm gk-rs__num" data-i="${i}" type="text" inputmode="decimal" autocomplete="off"${o.disabled ? ' disabled' : ''}></label>`;
  el.innerHTML = `<div class="gk-rs${hist ? ' gk-has-hist' : ''}${marks.length ? ' gk-has-marks' : ''}${o.disabled ? ' gk-is-disabled' : ''}${RM() ? ' gk-is-still' : ''}" role="group"${o.label ? ` aria-labelledby="${id}-l"` : ''}>`
    + (o.label ? `<div class="gk-rs__head"><span class="gk-rs__label" id="${id}-l">${esc(o.label)}</span><output class="gk-rs__out" aria-hidden="true"></output></div>` : '')
    + '<div class="gk-rs__body">'
    + (hist ? `<div class="gk-rs__hist" aria-hidden="true">${hist.map((n) => `<i class="gk-rs__bar"${styleAttr(`height:${Math.max(4, (n / top) * 100)}%`)}></i>`).join('')}</div>` : '')
    + `<div class="gk-rs__rail"><div class="gk-rs__track"><div class="gk-rs__fill"></div></div>${thumb(0)}${thumb(1)}</div>`
    + (marks.length ? `<div class="gk-rs__marks" aria-hidden="true">${marks.map((v) => `<button type="button" class="gk-rs__mark${v === min ? ' gk-is-start' : v === max ? ' gk-is-end' : ''}" tabindex="-1" data-v="${v}"${styleAttr(`left:${pct(v)}%`)}${o.disabled ? ' disabled' : ''}><i></i><small>${esc(fmt(v))}</small></button>`).join('')}</div>` : '')
    + '</div>'
    + (o.inputs ? `<div class="gk-rs__inputs">${box(0)}<span class="gk-rs__to">${esc(W.to)}</span>${box(1)}</div>` : '')
    + (o.name ? `<input type="hidden" name="${esc(o.name)}_min"><input type="hidden" name="${esc(o.name)}_max">` : '')
    + '</div>';
  const root = el.firstElementChild, rail = root.querySelector('.gk-rs__rail');
  const thumbs = [...root.querySelectorAll('.gk-rs__thumb')], knobs = thumbs.map((t) => t.querySelector('.gk-rs__knob')), bubbles = thumbs.map((t) => t.querySelector('.gk-rs__bubble'));
  const nums = [...root.querySelectorAll('.gk-rs__num')], bars = [...root.querySelectorAll('.gk-rs__bar')], markEls = [...root.querySelectorAll('.gk-rs__mark')];
  const hidden = [...root.querySelectorAll('input[type="hidden"]')], out = root.querySelector('.gk-rs__out');

  /* ---------- drawing ---------- */
  const pos = { a: pct(lo), b: pct(hi) };                     // what is on screen (tweened), in %
  const place = () => {
    const w = rail.clientWidth, near = ((pos.b - pos.a) / 100) * w < (bubbles[0].offsetWidth + bubbles[1].offsetWidth) / 2 + 6;
    root.style.setProperty('--gk-a', `${pos.a}%`); root.style.setProperty('--gk-b', `${pos.b}%`);
    root.classList.toggle('gk-is-near', near);
  };
  const glide = (animate) => {
    g.killTweensOf(pos);
    const a = pct(val[0]), b = pct(val[1]);
    if (!animate || RM()) { pos.a = a; pos.b = b; place(); return; }
    g.to(pos, { a, b, duration: 0.34, ease: 'power3.out', onUpdate: place });
  };
  const paint = (animate = false) => {
    const [a, b] = val;
    thumbs.forEach((t, i) => {
      const v = val[i];
      t.setAttribute('aria-valuemin', String(i ? Math.min(max, a + gap) : min));
      t.setAttribute('aria-valuemax', String(i ? max : Math.max(min, b - gap)));
      t.setAttribute('aria-valuenow', String(v));
      t.setAttribute('aria-valuetext', fmt(v));
      bubbles[i].textContent = fmt(v);
    });
    if (out) out.textContent = W.range(fmt(a), fmt(b));
    nums.forEach((n, i) => { if (document.activeElement !== n) n.value = fmt(val[i]); });
    if (hidden.length) { hidden[0].value = String(a); hidden[1].value = String(b); }
    const w = span / (bars.length || 1);
    bars.forEach((x, k) => { const mid = min + (k + 0.5) * w; x.classList.toggle('gk-is-in', mid >= a && mid <= b); });
    markEls.forEach((m) => { const v = +m.dataset.v; m.classList.toggle('gk-is-in', v >= a && v <= b); });
    glide(animate);
  };

  /* ---------- changing the value ---------- */
  const same = (x, y) => x[0] === y[0] && x[1] === y[1];
  /** Where thumb i may go: inside the track and minGap away from the other one. */
  const fit = (i, v) => (i ? clamp(snap(v), Math.min(max, val[0] + gap), max) : clamp(snap(v), min, Math.max(min, val[1] - gap)));
  /** Set a new pair; returns true when it changed. input: call onInput. */
  const put = (next, { animate = false, silent = false } = {}) => {
    if (same(next, val)) return false;
    val = next; paint(animate);
    if (!silent) o.onInput?.([...val], api);
    return true;
  };
  const changed = () => o.onChange?.([...val], api);
  const moveThumb = (i, v, how) => { const next = [...val]; next[i] = fit(i, v); return put(next, how); };
  const valueAt = (x) => { const r = rail.getBoundingClientRect(); return min + clamp((x - r.left) / (r.width || 1), 0, 1) * span; };
  const nearest = (v) => (v <= val[0] ? 0 : v >= val[1] ? 1 : v - val[0] <= val[1] - v ? 0 : 1);
  const front = (i) => thumbs.forEach((t, k) => t.classList.toggle('gk-is-top', k === i));

  /* ---------- grab motion ---------- */
  const grab = (i, on) => {
    thumbs[i].classList.toggle('gk-is-drag', on);
    if (RM()) return;
    g.to(knobs[i], on ? { scale: 1.32, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: true } : { scale: 1, duration: 0.35, ease: 'back.out(2.2)', overwrite: true, clearProps: 'transform' });
  };

  /* ---------- pointer ---------- */
  const ac = new AbortController();
  const on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  let drag = null;               // { mode: 'thumb' | 'middle' | 'pick', i, x0, v0, from, id }
  const begin = (i) => { drag.mode = 'thumb'; drag.i = i; front(i); grab(i, true); thumbs[i].focus({ preventScroll: true }); };
  on(rail, 'pointerdown', (e) => {
    if (o.disabled || e.button > 0 || drag) return;
    e.preventDefault();
    const v = valueAt(e.clientX), t = e.target.closest('.gk-rs__thumb');
    drag = { mode: '', i: -1, x0: e.clientX, v0: v, from: [...val], id: e.pointerId };
    try { rail.setPointerCapture(e.pointerId); } catch { /* fine */ }
    if (t) {
      const w = rail.clientWidth, overlap = ((pos.b - pos.a) / 100) * w < knobs[0].offsetWidth;
      if (overlap) { drag.mode = 'pick'; thumbs[+t.dataset.i].focus({ preventScroll: true }); thumbs.forEach((x, k) => grab(k, true)); return; }   // the drag direction decides
      begin(+t.dataset.i);
    } else if (v > val[0] && v < val[1]) {
      drag.mode = 'middle';                                     // drag both, or a click moves the nearest
    } else {
      const i = nearest(v);
      begin(i); moveThumb(i, v, { animate: true });
    }
  });
  on(rail, 'pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (drag.mode === 'pick') {
      if (Math.abs(dx) < 2) return;
      const i = dx < 0 ? 0 : 1;
      thumbs.forEach((x, k) => { if (k !== i) grab(k, false); });
      drag.mode = 'thumb'; drag.i = i; front(i); thumbs[i].focus({ preventScroll: true });
    }
    if (drag.mode === 'middle') {
      if (Math.abs(dx) < 3 && !drag.moved) return;
      if (!drag.moved) { drag.moved = true; root.classList.add('gk-is-grab'); grab(0, true); grab(1, true); }
      const width = drag.from[1] - drag.from[0];
      const a = clamp(snap(drag.from[0] + valueAt(e.clientX) - drag.v0), min, max - width);
      put([a, +(a + width).toFixed(dec)]);
      return;
    }
    if (drag.mode === 'thumb') moveThumb(drag.i, valueAt(e.clientX));
  });
  const end = (e) => {
    if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    root.classList.remove('gk-is-grab');
    if (d.mode === 'middle' && !d.moved) {                      // a click inside the range: the nearest thumb glides there
      const i = Math.abs(d.v0 - val[0]) <= Math.abs(d.v0 - val[1]) ? 0 : 1;
      front(i); thumbs[i].focus({ preventScroll: true }); moveThumb(i, d.v0, { animate: true });
    }
    thumbs.forEach((x, k) => { if (x.classList.contains('gk-is-drag')) grab(k, false); });
    if (!same(d.from, val)) changed();
  };
  on(rail, 'pointerup', end);
  on(rail, 'pointercancel', end);
  on(rail, 'lostpointercapture', end);

  /* ---------- keyboard ---------- */
  thumbs.forEach((t, i) => {
    on(t, 'keydown', (e) => {
      if (o.disabled) return;
      const k = e.key, big = step * 10;
      let v = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') v = val[i] + step;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') v = val[i] - step;
      else if (k === 'PageUp') v = val[i] + big;
      else if (k === 'PageDown') v = val[i] - big;
      else if (k === 'Home') v = min;
      else if (k === 'End') v = max;
      if (v === null) return;
      e.preventDefault(); front(i);
      if (moveThumb(i, v, { animate: true })) changed();
    });
    on(t, 'focus', () => front(i));
  });
  markEls.forEach((m) => on(m, 'click', () => {
    if (o.disabled) return;
    const v = +m.dataset.v, i = v <= val[0] ? 0 : v >= val[1] ? 1 : nearest(v);
    front(i); if (moveThumb(i, v, { animate: true })) changed();
  }));

  /* ---------- number boxes ---------- */
  nums.forEach((n, i) => {
    /** Read the box; raw: leave the plain number in it (still typing) rather than the formatted one. */
    const commit = (raw) => {
      const v = parse(n.value);
      if (!Number.isFinite(v)) { n.value = raw ? String(val[i]) : fmt(val[i]); M.shake(n.closest('.gk-rs__in')); return; }
      if (moveThumb(i, v, { animate: true })) changed();
      n.value = raw ? String(val[i]) : fmt(val[i]);
      if (snap(clamp(v)) !== val[i]) M.flash(n);                 // it was pulled inside the limits
    };
    on(n, 'focus', () => { n.value = String(val[i]); n.select(); });
    on(n, 'blur', () => commit(false));
    on(n, 'keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); commit(true); n.select(); }
      else if (e.key === 'Escape') { e.preventDefault(); n.value = String(val[i]); n.select(); }
    });
  });

  let ro = null;
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => place()); ro.observe(rail); }

  const api = {
    el: root, opts: o,
    get value() { return [...val]; },
    /** Go to [low, high] (snapped, kept in the limits and minGap apart); the thumbs glide there. */
    set(next = [], { silent = false } = {}) {
      let [a, b] = [+next[0], +next[1]];
      if (!Number.isFinite(a)) a = val[0];
      if (!Number.isFinite(b)) b = val[1];
      a = clamp(snap(a)); b = clamp(snap(b));
      if (a > b) [a, b] = [b, a];
      if (b - a < gap) { b = Math.min(max, a + gap); a = Math.max(min, b - gap); }
      if (put([a, b], { animate: true, silent }) && !silent) changed();
      return api;
    },
    destroy() {
      ac.abort(); ro?.disconnect();
      g.killTweensOf([pos, ...knobs, ...bars]);
      el.innerHTML = '';
    },
  };

  paint(false);
  front(1);
  if (bars.length && !RM()) g.from(bars, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.6, ease: 'power3.out', stagger: { each: 0.018, from: 'start' }, clearProps: 'transform' });
  return own(el, api);
};
