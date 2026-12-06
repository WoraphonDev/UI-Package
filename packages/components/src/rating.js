/* Rating: stars (or hearts) to pick a score, or to show one. Moving over them fills a preview;
   picking pops the filled stars one after another and throws a few sparks from the last one.
   Drag along them on a phone. Half steps if you like, and click the same score again to clear.
   Read-only shows any number, so 4.3 fills the fifth star by a third. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = { label: 'Rating', of: (v, max) => `${v} out of ${max}`, none: 'No rating', cleared: 'Rating cleared' };

/**
 * const r = rating(el, {
 *   value: 0, max: 5,
 *   half: false,              // pick in halves (3.5)
 *   readOnly: false,          // show a score; any number fills partly (4.3)
 *   clearable: true,          // picking the same score again clears it
 *   icon: 'star' | 'heart' | any icon name,
 *   size: '' | 'sm' | 'lg',
 *   labels: ['Bad', 'Poor', 'Okay', 'Good', 'Great'],   // a word beside the stars
 *   showValue: false,         // the number beside the stars
 *   name: 'score',            // a hidden input, so a plain <form> sends it
 *   disabled: false,
 *   words: { label, of, none, cleared },
 *   onChange(value, r)
 * })
 * r.value · r.set(n) · r.setReadOnly(bool) · r.destroy()
 */
export const rating = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { value: 0, max: 5, half: false, readOnly: false, clearable: true, icon: 'star', size: '', labels: null, showValue: false, name: '', disabled: false, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const max = Math.max(1, Math.round(+o.max || 5)), step = () => (o.half ? 0.5 : 1);
  const snap = (v) => Math.min(max, Math.max(0, Math.round(v / step()) * step()));
  let value = o.readOnly ? Math.min(max, Math.max(0, +o.value || 0)) : snap(+o.value || 0), shown = -1, ro = !!o.readOnly;

  const star = `<span class="gk-rt__s">${icon(o.icon)}<span class="gk-rt__f">${icon(o.icon)}</span></span>`;
  el.innerHTML = `<div class="gk-rt gk-rt--${esc(o.icon)}${o.size ? ` gk-rt--${esc(o.size)}` : ''}${o.disabled ? ' gk-is-disabled' : ''}">`
    + `<span class="gk-rt__stars">${star.repeat(max)}</span>`
    + `${o.showValue ? '<b class="gk-rt__num"></b>' : ''}${o.labels ? '<span class="gk-rt__word"><span></span></span>' : ''}`
    + `${o.name ? `<input type="hidden" name="${esc(o.name)}">` : ''}<span class="gk-rt__sr" role="status"></span></div>`;
  const root = el.firstElementChild, row = root.querySelector('.gk-rt__stars'), stars = [...row.children];
  const num = root.querySelector('.gk-rt__num'), word = root.querySelector('.gk-rt__word > span'), hidden = root.querySelector('input[type="hidden"]');
  const say = (t) => { root.querySelector('.gk-rt__sr').textContent = t; };
  const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, ''));
  const label = (v) => (o.labels && v > 0 ? o.labels[Math.min(o.labels.length, Math.max(1, ro ? Math.round(v) : Math.ceil(v))) - 1] ?? '' : '');   // read-only 4.3 reads as 4

  /* ---------- drawing ---------- */
  const fills = (v) => stars.map((_, i) => Math.min(1, Math.max(0, v - i)));
  const draw = (v, animate = true, dur = 0.18) => {
    const f = fills(v);
    stars.forEach((s, i) => {
      g.killTweensOf(s, '--gk-f');
      if (!animate || RM()) g.set(s, { '--gk-f': f[i] });
      else g.to(s, { '--gk-f': f[i], duration: dur, ease: 'power2.out' });
    });
    if (num) num.textContent = v > 0 ? fmt(v) : '–';
    if (word) {
      const t = label(v);
      if (word.textContent !== t) {
        const up = v > shown;
        word.textContent = t;
        if (animate && !RM() && t) g.fromTo(word, { y: up ? 6 : -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    }
    root.classList.toggle('gk-is-empty', v <= 0);
    shown = v;
  };
  const aria = () => {
    if (ro) {
      row.setAttribute('role', 'img'); row.removeAttribute('tabindex');
      ['aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-valuetext', 'aria-disabled'].forEach((a) => row.removeAttribute(a));
      row.setAttribute('aria-label', `${W.label}: ${value > 0 ? W.of(fmt(value), max) : W.none}`);
      return;
    }
    row.setAttribute('role', 'slider'); row.tabIndex = o.disabled ? -1 : 0;
    row.setAttribute('aria-label', W.label);
    row.setAttribute('aria-valuemin', '0'); row.setAttribute('aria-valuemax', String(max)); row.setAttribute('aria-valuenow', String(value));
    row.setAttribute('aria-valuetext', value > 0 ? `${W.of(fmt(value), max)}${label(value) ? ` (${label(value)})` : ''}` : W.none);
    if (o.disabled) row.setAttribute('aria-disabled', 'true'); else row.removeAttribute('aria-disabled');
  };
  const sync = () => { aria(); root.classList.toggle('gk-is-ro', ro); if (hidden) hidden.value = value > 0 ? String(value) : ''; };

  /** Picked: the filled stars pop one after another, the last throws a few sparks. */
  const celebrate = (v, from) => {
    if (RM()) return;
    const n = Math.ceil(v);
    if (v < from || v <= 0) {
      stars.slice(n).reverse().forEach((s, k) => g.fromTo(s.querySelector('svg'), { scale: 0.86 }, { scale: 1, duration: 0.35, delay: k * 0.03, ease: 'back.out(3)', clearProps: 'transform' }));
      return;
    }
    stars.slice(0, n).forEach((s, k) => g.fromTo(s, { scale: 1 }, { keyframes: { scale: [1, k === n - 1 ? 1.32 : 1.16, 1] }, duration: 0.42, delay: k * 0.045, ease: 'power2.out', clearProps: 'transform' }));
    const last = stars[n - 1], burst = document.createElement('span');
    burst.className = 'gk-rt__burst';
    burst.innerHTML = '<i></i>'.repeat(6);
    last.append(burst);
    const d = (n - 1) * 0.045 + 0.08;
    [...burst.children].forEach((p, k) => {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2, r = 16 + (k % 2) * 6;
      g.fromTo(p, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: Math.cos(a) * r, y: Math.sin(a) * r, scale: 0.2, opacity: 0, duration: 0.55, delay: d, ease: 'power2.out' });
    });
    g.delayedCall(d + 0.6, () => burst.remove());
  };

  const commit = (v, { tell = true, animate = true, toggle = false } = {}) => {
    v = ro ? Math.min(max, Math.max(0, +v || 0)) : snap(v);
    const from = value;
    if (!ro && o.clearable && toggle && v === value && v > 0) v = 0;
    if (v === value) { draw(value, animate); return false; }
    value = v; draw(value, animate, 0.22); sync();
    if (animate) celebrate(value, from);
    if (tell) { say(value > 0 ? W.of(fmt(value), max) : W.cleared); o.onChange?.(value, api); }
    return true;
  };

  /* ---------- pointer: hover preview, click or drag to pick ---------- */
  const at = (x) => {
    const r = row.getBoundingClientRect(), w = r.width / max;
    const raw = Math.min(max, Math.max(0, (x - r.left) / w));
    return o.half ? Math.max(0.5, Math.ceil(raw * 2) / 2) : Math.max(1, Math.ceil(raw));
  };
  const live = () => !ro && !o.disabled;
  let drag = null;
  on(row, 'pointermove', (e) => {
    if (!live()) return;
    if (drag && e.pointerId !== drag) return;
    const v = at(e.clientX); if (v !== shown) draw(v);
    root.classList.add('gk-is-hover');
  });
  on(row, 'pointerleave', () => { if (!live() || drag) return; root.classList.remove('gk-is-hover'); draw(value); });
  on(row, 'pointerdown', (e) => {
    if (!live() || e.button > 0) return;
    if (e.pointerType !== 'mouse') { drag = e.pointerId; try { row.setPointerCapture(e.pointerId); } catch {} draw(at(e.clientX)); }
  });
  on(row, 'pointerup', (e) => {
    if (!live()) return;
    const touch = drag !== null; drag = null;
    if (touch) { try { row.releasePointerCapture(e.pointerId); } catch {} root.classList.remove('gk-is-hover'); }
    commit(at(e.clientX), { toggle: true });
    if (!touch) draw(value === 0 ? 0 : value);
  });
  on(row, 'pointercancel', () => { drag = null; root.classList.remove('gk-is-hover'); draw(value); });
  on(row, 'keydown', (e) => {
    if (!live()) return;
    const k = e.key, s = step();
    let v = null;
    if (k === 'ArrowRight' || k === 'ArrowUp') v = Math.min(max, value + s);
    else if (k === 'ArrowLeft' || k === 'ArrowDown') v = Math.max(0, value - s);
    else if (k === 'Home') v = 0;
    else if (k === 'End') v = max;
    else if (k === 'Delete' || k === 'Backspace' || k === '0') v = 0;
    else if (/^[1-9]$/.test(k) && +k <= max) v = +k;
    if (v == null) return;
    e.preventDefault();
    if (v !== value) { const from = value; value = v; draw(value, true, 0.2); sync(); celebrate(value, from); o.onChange?.(value, api); }
  });

  draw(value, false); sync();
  if (o.disabled) row.setAttribute('aria-disabled', 'true');

  const api = {
    root,
    get value() { return value; },
    set: (v, { silent = false } = {}) => commit(+v || 0, { tell: !silent && !ro, animate: true }),
    setReadOnly(b) { ro = !!b; root.classList.remove('gk-is-hover'); draw(value, false); sync(); },
    destroy() { ac.abort(); g.killTweensOf(root.querySelectorAll('*')); stars.forEach((s) => g.killTweensOf(s)); el.innerHTML = ''; },
  };
  return api;
};
