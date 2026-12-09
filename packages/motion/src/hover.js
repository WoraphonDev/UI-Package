/* Hover: magnetic buttons (.gk-magnetic) and lift ([data-lift]) */
import { g } from './core.js';
import { RM, fine, ready, $$ } from './util.js';

/* Both return { els, destroy() }: destroy() removes the listeners and puts the elements back,
   so they can be wired again later (with other settings). */
const wired = (offs, els) => ({ els, destroy: () => { offs.splice(0).forEach((f) => f()); } });

export const magnetic = (root = document, { strength = 0.2, strengthY = 0.28 } = {}) => {
  const offs = [], els = [];
  if (!fine.matches) return wired(offs, els);
  $$(root.matches?.('.gk-magnetic') ? [root] : $$('.gk-magnetic', root)).forEach((el) => {
    if (el.__mag) return; el.__mag = true; els.push(el);
    const qx = g.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const qy = g.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e) => {
      if (RM()) return; const r = el.getBoundingClientRect();
      const k = +(el.dataset.magnet || 1);
      qx((e.clientX - r.left - r.width / 2) * strength * k); qy((e.clientY - r.top - r.height / 2) * strengthY * k);
    };
    const leave = () => { qx(0); qy(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    offs.push(() => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave);
      g.killTweensOf(el); g.set(el, { clearProps: 'transform' }); delete el.__mag;
    });
  });
  return wired(offs, els);
};

export const lift = (root = document, y = -4) => {
  const offs = [], els = [];
  if (!fine.matches) return wired(offs, els);
  $$(root.matches?.('[data-lift]') ? [root] : $$('[data-lift]', root)).forEach((el) => {
    if (el.__lift) return; el.__lift = true; els.push(el);
    const enter = () => { if (!RM() && ready.v) g.to(el, { y: +(el.dataset.lift || y), duration: 0.45, ease: 'power3.out', overwrite: 'auto' }); };
    const leave = () => { if (ready.v) g.to(el, { y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' }); };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    offs.push(() => {
      el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave);
      g.killTweensOf(el); g.set(el, { clearProps: 'transform' }); delete el.__lift;
    });
  });
  return wired(offs, els);
};
