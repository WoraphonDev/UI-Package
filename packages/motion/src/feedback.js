/* Feedback: flash (value changed), tick up/down, pop (press), shake (no), wiggle (bell) */
import { g } from './core.js';
import { RM } from './util.js';

export const flash = (el) => {
  if (!el) return g.timeline();
  el.classList.remove('gk-is-flash'); void el.offsetWidth; el.classList.add('gk-is-flash');
  if (RM()) return g.timeline();
  return g.fromTo(el, { y: -4, scale: 1.08 }, { y: 0, scale: 1, duration: 0.55, ease: 'back.out(2.4)', overwrite: 'auto', clearProps: 'transform' });
};
/** The colour pulse is CSS (motion.css); returns an empty timeline so calls can be chained like the others. */
export const tick = (el, up) => { if (!el) return g.timeline(); el.classList.remove('gk-tick-up', 'gk-tick-down'); void el.offsetWidth; el.classList.add(up ? 'gk-tick-up' : 'gk-tick-down'); return g.timeline(); };

/** Springs the icon (or the element) back after a press. */
export const pop = (el) => {
  if (!el || RM()) return g.timeline();
  const t = el.querySelector?.('svg') ?? el;
  return g.fromTo(t, { scale: 0.7 }, { scale: 1, duration: 0.55, ease: 'back.out(3)', overwrite: true });
};
export const shake = (el) => {
  if (!el || RM()) return g.timeline();
  return g.fromTo(el, { x: 0 }, { keyframes: { x: [0, -8, 7, -5, 3, 0] }, duration: 0.42, ease: 'power2.out', clearProps: 'transform' });
};
/** Bell-style wiggle, swinging from the top. */
export const wiggle = (el) => {
  if (!el || RM()) return g.timeline();
  return g.fromTo(el, { rotation: 0 }, { keyframes: { rotation: [0, 16, -14, 10, -6, 0] }, duration: 0.8, ease: 'power2.out', transformOrigin: '50% 10%' });
};
