/* Shared motions for things that pop over the page */
import { g } from './core.js';
import { D, RM } from './util.js';

export const popIn = (el, origin = '50% 0%') => g.fromTo(el, { scale: 0.92, opacity: 0, y: -6, transformOrigin: origin }, { scale: 1, opacity: 1, y: 0, duration: D(0.4), ease: 'back.out(2)', clearProps: 'transform,opacity' });
export const popOut = (el, done) => { if (RM()) return done?.(); return g.to(el, { scale: 0.96, opacity: 0, duration: 0.15, ease: 'power2.in', onComplete: done }); };
/** Zoom in from an anchor element (used by modal). */
export const zoomFrom = (el, anchor) => {
  const a = anchor?.getBoundingClientRect(), r = el.getBoundingClientRect();
  const ox = a && a.width ? a.left + a.width / 2 - r.left : r.width / 2, oy = a && a.width ? a.top + a.height / 2 - r.top : r.height / 2;
  return g.fromTo(el, { scale: 0.86, opacity: 0, transformOrigin: `${ox}px ${oy}px` }, { scale: 1, opacity: 1, duration: D(0.5), ease: 'back.out(1.5)', clearProps: 'transform,opacity' });
};
export const fadeIn = (el, d = 0.3) => g.fromTo(el, { opacity: 0 }, { opacity: 1, duration: D(d) });
