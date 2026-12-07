/* Stack cards: as you scroll, each card slides up and settles on top of the one before it, like a deck being
   dealt onto a pile. Cards stick a little lower than the one under them, so a thin edge of every earlier card
   still shows, and the cards underneath shrink back and dim the more cards cover them. It follows the scroll
   exactly (no timers), in the page or in any scrolling box. With reduced motion the cards still stack but do not
   shrink or dim. */
import { RM, $$ } from './core.js';

/**
 * stackCards(list, options) → { els, refresh(), destroy() }
 *
 *   <div class="steps"><article class="gk-card">…</article><article class="gk-card">…</article>…</div>
 *   stackCards('.steps')
 *   stackCards(list, { top: 72, peek: 14, shrink: 0.05, dim: 0.3 })
 *
 * Options:
 *   items: null     the cards (selector inside list, or elements); default the list's children
 *   top: 24         px from the top of the scrolling area where the first card stops (add your header's height)
 *   peek: 12        px of each earlier card that stays visible above the next
 *   shrink: 0.04    how much smaller a card gets for each card on top of it
 *   dim: 0.25       how much darker a covered card gets (0 = not at all, 1 = black); it fades out with depth
 * Colour of the dimming: --gk-stack-shade (default black).
 */
export const stackCards = (list, opts = {}) => {
  list = $$(list)[0];
  if (!list) return { els: [], refresh() {}, destroy() {} };
  const o = { items: null, top: 24, peek: 12, shrink: 0.04, dim: 0.25, ...opts };
  const cards = () => (o.items ? $$(o.items, typeof o.items === 'string' ? list : document) : [...list.children]);
  let els = [], raf = 0;

  const setup = () => {
    els = cards();
    list.classList.add('gk-stack');
    els.forEach((c, i) => {
      c.classList.add('gk-stack__card');
      c.style.top = `${o.top + i * o.peek}px`;
      c.style.zIndex = String(i + 1);
    });
  };
  const paint = () => {
    raf = 0;
    const n = els.length;
    const rects = els.map((c) => c.getBoundingClientRect());
    els.forEach((c, i) => {
      // depth = how many later cards are lying on this one (0..n-1, fractions while one slides in)
      let depth = 0;
      for (let j = i + 1; j < n; j++) {
        const h = rects[i].height || 1;
        const travel = rects[j].top - rects[i].top - (j - i) * o.peek;   // 0 when card j has landed on card i
        depth += Math.min(1, Math.max(0, 1 - travel / h));
      }
      const still = RM() || depth <= 0;
      c.style.transform = still ? '' : `scale(${(1 - depth * o.shrink).toFixed(4)})`;
      c.style.setProperty('--gk-stack-dim', still ? '0' : Math.min(0.5, depth * o.dim).toFixed(3));
    });
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };

  setup(); paint();
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', queue, { passive: true });

  return {
    get els() { return els; },
    /** Pick up added or removed cards. */
    refresh: () => { els.forEach((c) => { if (!cards().includes(c)) clear(c); }); setup(); paint(); },
    destroy: () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', queue, { capture: true });
      removeEventListener('resize', queue);
      els.forEach(clear);
      list.classList.remove('gk-stack');
    },
  };
};
const clear = (c) => {
  c.classList.remove('gk-stack__card');
  ['top', 'z-index', 'transform', '--gk-stack-dim'].forEach((p) => c.style.removeProperty(p));
};
