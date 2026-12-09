/* Spotlight cards: a soft round light follows the pointer across a group of cards. Where it passes,
   the edges of every card it touches light up in the accent colour and a faint glow fills the card
   underneath, so the light seems to slide behind the whole grid, not just the card under the pointer.
   The light glides a moment behind the pointer and fades in and out as the pointer comes and goes.
   Tabbing to a card moves the light onto it, so keyboard users see it too. Touch is ignored (no
   hover there). With reduced motion the light sits on the pointer without gliding or fading. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

/**
 * spotlight(group, options) → { moveTo(x, y), destroy() }
 *
 *   <div class="gk-spotlight">
 *     <div class="gk-card gk-spotlight__card">…</div>
 *     <div class="gk-card gk-spotlight__card">…</div>
 *   </div>
 *   spotlight('.gk-spotlight')
 *   spotlight(grid, { items: '.plan', size: 300, follow: 0 })
 *
 * Options:
 *   items: null       the cards (selector inside group, or elements); default the group's children
 *   size: 240         px across the light
 *   follow: 0.2       seconds the light takes to catch up with the pointer (0 = glued to it)
 *   border: true      light up the edges
 *   fill: true        a faint glow inside the cards
 *   focus: true       a focused card pulls the light onto itself
 * Colour: --gk-spot-c (default --gk-accent); edge thickness: --gk-spot-ring (1.5px).
 */
export const spotlight = (group, opts = {}) => {
  group = $$(group)[0];
  if (!group) return { moveTo() {}, destroy() {} };
  const o = { items: null, size: 240, follow: 0.2, border: true, fill: true, focus: true, ...opts };
  const cards = o.items ? $$(o.items, typeof o.items === 'string' ? group : document) : [...group.children];
  // destroy() takes off only the classes added here (markup that already had them keeps them)
  const hadGroup = group.classList.contains('gk-spotlight'), hadCard = cards.map((c) => c.classList.contains('gk-spotlight__card'));
  group.classList.add('gk-spotlight');
  group.classList.toggle('gk-spotlight--no-ring', !o.border);
  group.classList.toggle('gk-spotlight--no-fill', !o.fill);
  group.style.setProperty('--gk-spot-size', `${o.size}px`);
  cards.forEach((c) => c.classList.add('gk-spotlight__card'));

  const p = { x: -9999, y: -9999 };
  let rects = [], inside = false;
  const measure = () => { rects = cards.map((c) => c.getBoundingClientRect()); };
  const paint = () => cards.forEach((c, i) => {
    const r = rects[i]; if (!r) return;
    c.style.setProperty('--gk-spot-x', `${(p.x - r.left).toFixed(1)}px`);
    c.style.setProperty('--gk-spot-y', `${(p.y - r.top).toFixed(1)}px`);
  });
  const go = (x, y, jump) => {
    if (jump || RM() || !o.follow) { g.killTweensOf(p); p.x = x; p.y = y; paint(); return; }
    g.to(p, { x, y, duration: o.follow, ease: 'power3.out', overwrite: true, onUpdate: paint });
  };
  const lit = (on) => group.classList.toggle('gk-is-lit', on);

  const enter = (e) => { if (e.pointerType === 'touch') return; inside = true; measure(); go(e.clientX, e.clientY, !group.classList.contains('gk-is-lit')); lit(true); };
  const move = (e) => { if (e.pointerType === 'touch') return; if (!inside) enter(e); else go(e.clientX, e.clientY); };
  const leave = () => { inside = false; if (!group.contains(document.activeElement) || !o.focus) lit(false); };
  const focusin = (e) => {
    if (!o.focus || inside) return;
    const i = cards.findIndex((c) => c.contains(e.target)); if (i < 0) return;
    measure();
    const r = rects[i];
    go(r.left + r.width / 2, r.top + r.height / 2, !group.classList.contains('gk-is-lit'));
    lit(true);
  };
  const focusout = (e) => { if (!inside && !group.contains(e.relatedTarget)) lit(false); };
  const rescroll = () => { if (group.classList.contains('gk-is-lit')) { measure(); paint(); } };

  group.addEventListener('pointerenter', enter);
  group.addEventListener('pointermove', move);
  group.addEventListener('pointerleave', leave);
  group.addEventListener('focusin', focusin);
  group.addEventListener('focusout', focusout);
  addEventListener('scroll', rescroll, { passive: true, capture: true });
  addEventListener('resize', rescroll, { passive: true });

  return {
    /** Put the light at a point on screen (client coordinates), e.g. for a demo. */
    moveTo: (x, y) => { measure(); go(x, y, !group.classList.contains('gk-is-lit')); lit(true); },
    destroy: () => {
      g.killTweensOf(p);
      group.removeEventListener('pointerenter', enter);
      group.removeEventListener('pointermove', move);
      group.removeEventListener('pointerleave', leave);
      group.removeEventListener('focusin', focusin);
      group.removeEventListener('focusout', focusout);
      removeEventListener('scroll', rescroll, { capture: true });
      removeEventListener('resize', rescroll);
      group.classList.remove('gk-is-lit', 'gk-spotlight--no-ring', 'gk-spotlight--no-fill');
      if (!hadGroup) group.classList.remove('gk-spotlight');
      group.style.removeProperty('--gk-spot-size');
      cards.forEach((c, i) => { c.style.removeProperty('--gk-spot-x'); c.style.removeProperty('--gk-spot-y'); if (!hadCard[i]) c.classList.remove('gk-spotlight__card'); });
    },
  };
};
