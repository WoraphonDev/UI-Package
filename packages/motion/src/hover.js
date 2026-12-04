/* Hover: magnetic buttons (.magnetic) and lift ([data-lift]) */
import { g, RM, fine, ready, $$ } from './core.js';

export const magnetic = (root = document, { strength = 0.2, strengthY = 0.28 } = {}) => {
  if (!fine.matches) return;
  $$(root.matches?.('.magnetic') ? [root] : $$('.magnetic', root)).forEach((el) => {
    if (el.__mag) return; el.__mag = true;
    const qx = g.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const qy = g.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      if (RM()) return; const r = el.getBoundingClientRect();
      const k = +(el.dataset.magnet || 1);
      qx((e.clientX - r.left - r.width / 2) * strength * k); qy((e.clientY - r.top - r.height / 2) * strengthY * k);
    });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });
};

export const lift = (root = document, y = -4) => {
  if (!fine.matches) return;
  $$(root.matches?.('[data-lift]') ? [root] : $$('[data-lift]', root)).forEach((el) => {
    if (el.__lift) return; el.__lift = true;
    el.addEventListener('pointerenter', () => { if (!RM() && ready.v) g.to(el, { y: +(el.dataset.lift || y), duration: 0.45, ease: 'power3.out', overwrite: 'auto' }); });
    el.addEventListener('pointerleave', () => { if (ready.v) g.to(el, { y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' }); });
  });
};
