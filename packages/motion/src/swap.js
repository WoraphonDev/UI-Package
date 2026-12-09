/* Page swap: the old page leaves (cards fade + drop, header lifts, column nudges back),
   the new page slides in from the direction of travel. dir = 1 forward, -1 back. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

export const swapTiming = { out: 0.18, in: 0.7, shift: 16, enter: 26 };

/** await swap(view, 1, () => { view.innerHTML = next }) */
export const swap = (view, dir, render, { leave = '.gk-card, .gk-kpi, .lane, [data-swap]', head = '.gk-phead, .gk-tabs, .gk-toolbar, .gk-chips' } = {}) => {
  const T = swapTiming;
  if (RM() || !view.children.length) { render(); return Promise.resolve(); }
  if (view.__swapping) { view.__pending = render; return view.__swapping; }
  const vh = innerHeight;
  const cards = $$(leave, view).filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; });
  if (cards.length) g.to(cards, { opacity: 0, y: 8, scale: 0.985, duration: T.out, ease: 'power2.in', stagger: 0.008, overwrite: true });
  const heads = $$(head, view);
  if (heads.length) g.to(heads, { opacity: 0, y: -6, duration: T.out * 0.8, ease: 'power1.in' });
  view.__swapping = new Promise((res) => {
    g.to(view, { x: -dir * T.shift, duration: T.out, ease: 'power2.in', overwrite: true, onComplete: () => {
      const r = view.__pending || render; view.__pending = null; r();
      g.fromTo(view, { x: dir * T.enter }, { x: 0, duration: T.in, ease: 'expo.out', overwrite: true, clearProps: 'transform' });
      view.__swapping = null; res();
    } });
  });
  return view.__swapping;
};
