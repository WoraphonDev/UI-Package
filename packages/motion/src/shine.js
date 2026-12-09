/* Shine text: a band of light sweeps across the letters, like light catching a shiny sign.
   The text itself is painted with a background clipped to the letters: the bottom layer is the
   text's colour (or a gradient), the top layer is a narrow, slanted band of light that slides
   from one side to the other. It can repeat forever with a rest between sweeps, sweep once when
   it scrolls into view, or sweep when the pointer (or keyboard focus) arrives. Three looks:
   'gradient' (brand gradient letters with a white glint), 'ink' (soft grey letters with a band of
   full-strength ink: the "loading…" shimmer, fine in light and dark) and 'color' (keeps the
   text's own colour, the band is a lighter mix of it). No JavaScript? Add the classes
   shine shine--loop and CSS repeats the sweep on its own. With reduced motion there is no sweep. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const state = new WeakMap();
const LOOKS = new Set(['gradient', 'ink', 'color']);

/**
 * const s = shine(el, {
 *   look: 'gradient' | 'ink' | 'color',
 *   trigger: 'loop' | 'view' | 'hover',   // forever (paused off screen) · once each time it scrolls into view · on pointer / focus
 *   duration: 1.4,       // seconds one sweep takes
 *   repeatDelay: 1.8,    // 'loop': seconds of rest between sweeps
 *   delay: 0,            // seconds before the first sweep
 *   ease: 'power2.inOut',
 *   angle: 110,          // slant of the band in degrees (90 = upright)
 *   width: 12,           // band width (percent of the sweep layer; 6 thin … 24 wide)
 *   color: '#fff',       // colour of the band (default: from the look)
 * })
 * s.play() (one sweep now) · s.pause() · s.destroy() · s.tween
 * CSS knobs: --gk-shine-c (band), --gk-shine-base (bottom layer, any background-image), --gk-shine-angle, --gk-shine-w.
 */
export const shine = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  state.get(el)?.destroy();
  const o = { look: 'gradient', trigger: 'loop', duration: 1.4, repeatDelay: 1.8, delay: 0, ease: 'power2.inOut', angle: 110, width: 12, color: null, ...opts };
  const look = LOOKS.has(o.look) ? o.look : 'gradient';
  el.classList.add('gk-shine', `gk-shine--${look}`);
  el.style.setProperty('--gk-shine-angle', o.angle + 'deg');
  el.style.setProperty('--gk-shine-w', o.width + '%');
  if (o.color) el.style.setProperty('--gk-shine-c', o.color);

  // The band sits in the middle of a layer 2.5× as wide as the text; these positions put it just
  // off the left edge (start) and just off the right edge (end), so no time is spent off screen.
  const half = (o.width / 100) * 2.5 * 1.25;   // a little extra for the slant
  const from = ((1.25 + half) / 1.5) * 100, to = ((0.25 - half) / 1.5) * 100;
  const set = (x) => el.style.setProperty('--gk-shine-x', x.toFixed(2));
  set(from);

  const loop = o.trigger === 'loop';
  const tween = g.fromTo(el, { '--gk-shine-x': from }, {
    '--gk-shine-x': to, duration: o.duration, ease: o.ease, paused: true,
    repeat: loop ? -1 : 0, repeatDelay: o.repeatDelay, delay: loop ? o.delay : 0,
    onComplete: () => set(from),
  });
  const play = () => { if (!RM()) tween.restart(true); };

  let io = null;
  const on = () => { if (!tween.isActive()) play(); };
  if (o.trigger === 'hover') { el.addEventListener('pointerenter', on); el.addEventListener('focusin', on); }
  else if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver(([e]) => {
      if (loop) { if (e.isIntersecting && !RM()) (tween.progress() === 0 && !tween.isActive() ? tween.restart(true) : tween.resume()); else tween.pause(); }
      else if (e.isIntersecting) play();
    }, { threshold: loop ? 0 : 0.6 });
    io.observe(el);
  } else if (loop && !RM()) tween.restart(true);

  const h = {
    el, tween,
    play() { tween.restart(); if (RM()) tween.pause(0); return h; },
    pause() { tween.pause(); return h; },
    destroy() {
      tween.kill(); io?.disconnect();
      el.removeEventListener('pointerenter', on); el.removeEventListener('focusin', on);
      el.classList.remove('gk-shine', `gk-shine--${look}`);
      ['--gk-shine-x', '--gk-shine-angle', '--gk-shine-w', '--gk-shine-c'].forEach((k) => el.style.removeProperty(k));
      state.delete(el);
    },
  };
  state.set(el, h);
  return h;
};
