/* Count-up numbers */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const state = new WeakMap();
/** count(el, 1234, v => '฿' + Math.round(v), { duration, delay, from }) */
export const count = (el, to, fmt = (v) => Math.round(v), { duration = 1.2, delay = 0, from } = {}) => {
  if (!el) return g.timeline();
  let s = state.get(el); if (!s) state.set(el, (s = { v: from ?? 0 }));
  if (from !== undefined) s.v = from;
  g.killTweensOf(s);
  if (RM() || !duration || s.v === to) { s.v = to; el.textContent = fmt(to); return g.timeline(); }
  el.textContent = fmt(s.v);
  return g.to(s, { v: to, duration, delay, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(s.v)), onComplete: () => (el.textContent = fmt(to)) });
};

/** Every [data-count="1234" data-pre="฿" data-suf="h" data-dec="1"] inside root counts up from 0. */
export const countAll = (root = document, sel = '[data-count]') => $$(sel, root).forEach((el, i) => {
  const to = parseFloat(el.dataset.count); const dec = +(el.dataset.dec || 0);
  const pre = el.dataset.pre || ''; const suf = el.dataset.suf || '';
  count(el, to, (v) => pre + Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf, { delay: 0.15 + i * 0.05, from: 0 });
});
