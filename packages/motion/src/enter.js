/* Entrances: rise (cards), slide (rows), deal (tilted cards) */
import { g } from './core.js';
import { D, $$ } from './util.js';

export const rise = (els, { y = 26, stagger = 0.06, delay = 0, duration = 0.8 } = {}) => {
  els = $$(els); const tl = g.timeline({ delay: D(delay) });
  if (els.length) tl.fromTo(els, { opacity: 0, y, scale: 0.985 },
    { opacity: 1, y: 0, scale: 1, duration: D(duration), ease: 'expo.out', stagger: D(stagger), clearProps: 'transform,opacity' });
  return tl;
};

export const slide = (els, { x = 0, y = 12, stagger = 0.04, delay = 0, duration = 0.55 } = {}) => {
  els = $$(els); if (!els.length) return g.timeline();
  return g.fromTo(els, { opacity: 0, x, y },
    { opacity: 1, x: 0, y: 0, duration: D(duration), ease: 'power3.out', stagger: D(stagger), delay: D(delay), clearProps: 'transform,opacity' });
};

export const deal = (els, { delay = 0, stagger = 0.07, tilt = 2.5 } = {}) => {
  els = $$(els); if (!els.length) return g.timeline();
  return g.fromTo(els, { opacity: 0, y: 40, rotation: (i) => (i % 2 ? tilt : -tilt), scale: 0.95 },
    { opacity: 1, y: 0, rotation: 0, scale: 1, duration: D(0.85), ease: 'back.out(1.4)', stagger: D(stagger), delay: D(delay), clearProps: 'transform,opacity' });
};

/** Small fade-down used for accordion bodies. */
export const reveal = (el, y = -4) => (el ? g.fromTo(el, { opacity: 0, y }, { opacity: 1, y: 0, duration: D(0.3), ease: 'power3.out', clearProps: 'transform,opacity' }) : g.timeline());
