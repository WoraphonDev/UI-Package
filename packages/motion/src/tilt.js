/* Tilt card: the card leans toward the pointer in 3D, as if you pressed the corner nearest to it,
   and grows a touch. A soft glare slides across it from the side the light comes from, and layers
   marked data-depth float above the card and drift a little against the tilt (parallax). When the
   pointer leaves, the card springs back flat with a small wobble. Only for a mouse or trackpad
   (touch screens scroll as normal) and never with reduced motion. */
import { g } from './core.js';
import { RM, fine, $$ } from './util.js';

/**
 * tilt(targets, options) → { els, reset(), destroy() }
 *
 *   <article class="gk-card" data-tilt>
 *     <img data-depth="40" src="lamp.png" alt="">     ← floats 40px above the card
 *     <h3 data-depth="20">Ember lamp</h3>
 *   </article>
 *   tilt('[data-tilt]', { max: 12, glare: true })
 *
 * Options:
 *   max: 12             degrees at the card's edge
 *   scale: 1.03         size while the pointer is on it
 *   perspective: 900    px; smaller = stronger 3D
 *   glare: true         a soft light that follows the pointer (colour: --gk-tilt-glare)
 *   parallax: 0.25      how far data-depth layers drift, as a share of their depth (0 = none)
 *   follow: 0.35        seconds the card takes to catch up with the pointer
 *   spring: 1           seconds it takes to settle back; ease 'elastic.out(1, 0.5)'
 * Keep overflow visible on the card and anything between it and a data-depth layer, or the layers flatten.
 */
export const tilt = (targets, opts = {}) => {
  const o = { max: 12, scale: 1.03, perspective: 900, glare: true, parallax: 0.25, follow: 0.35, spring: 1, ...opts };
  const els = $$(targets);
  const offs = [];

  els.forEach((el) => {
    if (el.__tilt) return;
    const layers = [...el.querySelectorAll('[data-depth]')];
    const s = { rx: 0, ry: 0, sc: 1, gx: 50, gy: 50, ga: 0 };
    el.classList.add('gk-tilt');
    let glare = null;
    if (o.glare && fine.matches) {
      glare = el.querySelector(':scope > .gk-tilt__glare');
      if (!glare) { glare = document.createElement('span'); glare.className = 'gk-tilt__glare'; glare.setAttribute('aria-hidden', 'true'); glare.dataset.made = ''; el.append(glare); }
    }
    g.set(el, { transformPerspective: o.perspective });
    layers.forEach((l) => g.set(l, { z: +l.dataset.depth || 0 }));
    // the glare floats just above the highest layer (depths add up when layers sit inside layers)
    const top = layers.reduce((m, l) => { let d = 0; for (let n = l; n && n !== el; n = n.parentElement) d += +n.dataset.depth || 0; return Math.max(m, d); }, 0);
    if (glare) g.set(glare, { z: top + 1, scale: (o.perspective - top - 1) / o.perspective });   // shrunk so it still covers just the card

    const apply = () => {
      g.set(el, { rotationX: s.rx, rotationY: s.ry, scale: s.sc });
      if (glare) { glare.style.setProperty('--gk-gx', `${s.gx}%`); glare.style.setProperty('--gk-gy', `${s.gy}%`); glare.style.opacity = s.ga; }
      if (o.parallax) layers.forEach((l) => {
        const d = (+l.dataset.depth || 0) * o.parallax;
        g.set(l, { x: (-s.ry / o.max) * d, y: (s.rx / o.max) * d });
      });
    };
    const move = (e) => {
      if (e.pointerType === 'touch' || !fine.matches || RM()) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;   // 0 … 1
      g.to(s, { rx: (0.5 - py) * 2 * o.max, ry: (px - 0.5) * 2 * o.max, sc: o.scale, gx: px * 100, gy: py * 100, ga: 1,
        duration: o.follow, ease: 'power3.out', overwrite: true, onUpdate: apply });
    };
    const back = () => {
      if (!s.ga && !s.rx && !s.ry && s.sc === 1) return;
      g.to(s, { rx: 0, ry: 0, sc: 1, duration: RM() ? 0 : o.spring, ease: 'elastic.out(1, 0.5)', overwrite: true, onUpdate: apply });
      g.to(s, { ga: 0, duration: RM() ? 0 : 0.4, ease: 'power2.out', onUpdate: apply });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', back);
    el.addEventListener('pointercancel', back);
    el.__tilt = { back };
    offs.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', back);
      el.removeEventListener('pointercancel', back);
      g.killTweensOf(s);
      g.set(el, { clearProps: 'transform' });
      g.set(layers, { clearProps: 'transform' });
      if (glare) g.set(glare, { clearProps: 'transform,opacity' });
      if (glare?.dataset.made !== undefined) glare.remove();
      el.classList.remove('gk-tilt');
      delete el.__tilt;
    });
  });

  return {
    els,
    /** Spring every card back to flat. */
    reset: () => els.forEach((el) => el.__tilt?.back()),
    destroy: () => { offs.forEach((f) => f()); offs.length = 0; },
  };
};
