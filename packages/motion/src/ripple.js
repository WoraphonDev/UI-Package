/* Ripple: press a button, a row or a card and a soft ring of colour spreads out from the exact spot the finger
   (or pointer) touched, filling the element, then fades as you let go. If you keep holding, it stays filled until
   you release, so a press feels "held". Enter / Space start it from the middle. The ripple is drawn in its own
   clipped layer inside the element, so the element keeps its own overflow, shadows and badges. With reduced motion
   nothing spreads. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

/**
 * ripple(targets, options) → { els, play(el, x, y), destroy() }
 *
 *   ripple('.gk-btn')                                  // every button there is now
 *   ripple(list, { items: '.row' })                    // rows inside list, also rows added later
 *   ripple(card, { color: 'var(--gk-accent)', opacity: .18, center: true })
 *
 * Options:
 *   items: null        a selector inside each target: press a match to ripple it (rows added later count too)
 *   color: null        the ripple's colour (default: the element's text colour; --gk-ripple-c)
 *   opacity: 0.22      how strong it is at the start
 *   duration: 0.55     seconds to fill the element
 *   center: false      always start from the middle, not from the pointer
 *   keys: true         Enter / Space start a ripple from the middle
 */
export const ripple = (targets, opts = {}) => {
  const o = { items: null, color: null, opacity: 0.22, duration: 0.55, center: false, keys: true, ...opts };
  const els = $$(targets);
  const offs = [];

  /** Draw one ripple in `el` from (x, y) in screen coordinates; returns a function that lets it fade. */
  const play = (el, x, y) => {
    if (RM() || !el?.isConnected) return () => {};
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return () => {};
    if (getComputedStyle(el).position === 'static') { el.style.position = 'relative'; el.dataset.gkRipplePos = ''; }
    let box = [...el.children].find((c) => c.classList.contains('gk-ripple'));
    if (!box) { box = document.createElement('span'); box.className = 'gk-ripple'; box.setAttribute('aria-hidden', 'true'); el.prepend(box); }
    const cx = o.center || x == null ? r.width / 2 : x - r.left, cy = o.center || y == null ? r.height / 2 : y - r.top;
    const size = 2 * Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy));
    const dot = document.createElement('span');
    dot.className = 'gk-ripple__dot';
    Object.assign(dot.style, { width: `${size}px`, height: `${size}px`, left: `${cx - size / 2}px`, top: `${cy - size / 2}px` });
    if (o.color) dot.style.background = o.color;
    box.append(dot);
    const grow = g.fromTo(dot, { scale: 0, opacity: o.opacity }, { scale: 1, duration: o.duration, ease: 'power2.out' });
    let gone = false;
    return () => {
      if (gone) return; gone = true;
      // let it spread at least a little before it fades, so a quick tap is still seen
      const wait = Math.max(0, o.duration * 0.35 - grow.time());
      g.to(dot, { opacity: 0, duration: 0.4, delay: wait, ease: 'power1.out', onComplete: () => { grow.kill(); dot.remove(); if (!box.children.length) box.remove(); } });
    };
  };

  els.forEach((root) => {
    const pick = (t) => (o.items ? t.closest?.(o.items) : root);
    const inside = (el) => el && (el === root || root.contains(el));
    let held = new Map();   // pointerId → release function
    const down = (e) => {
      if (e.button > 0) return;
      const el = pick(e.target); if (!inside(el) || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      held.get(e.pointerId)?.();
      held.set(e.pointerId, play(el, e.clientX, e.clientY));
    };
    const up = (e) => { const f = held.get(e.pointerId); if (f) { f(); held.delete(e.pointerId); } };
    const key = (e) => {
      if (!o.keys || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
      const el = pick(e.target); if (!inside(el) || el !== e.target) return;
      const done = play(el);
      const lift = () => { done(); el.removeEventListener('keyup', lift); el.removeEventListener('blur', lift); };
      if (e.key === ' ') { el.addEventListener('keyup', lift); el.addEventListener('blur', lift); } else done();
    };
    root.addEventListener('pointerdown', down);
    addEventListener('pointerup', up, true);
    addEventListener('pointercancel', up, true);
    root.addEventListener('keydown', key);
    offs.push(() => {
      root.removeEventListener('pointerdown', down);
      removeEventListener('pointerup', up, true);
      removeEventListener('pointercancel', up, true);
      root.removeEventListener('keydown', key);
      held.forEach((f) => f()); held = new Map();
      [root, ...root.querySelectorAll('[data-gk-ripple-pos]')].forEach((el) => {
        if (el.dataset && 'gkRipplePos' in el.dataset) { el.style.position = ''; delete el.dataset.gkRipplePos; }
      });
      root.querySelectorAll('.gk-ripple').forEach((b) => { g.killTweensOf(b.children); b.remove(); });
    });
  });

  return { els, play: (el, x, y) => play($$(el)[0], x, y), destroy: () => offs.splice(0).forEach((f) => f()) };
};
