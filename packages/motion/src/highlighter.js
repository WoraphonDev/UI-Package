/* Highlighter: key words get a marker stroke drawn behind them, left to right, one after another,
   when the paragraph scrolls into view, as if someone went over the page with a highlighter pen.
   The stroke has soft, slightly uneven ends and rounded corners so it looks hand-made, and when
   a highlighted phrase wraps onto two lines each line gets its own stroke. Wrap the words in
   <mark> (or any element you pick with `selector`). Two looks: 'marker' (behind the words) and
   'underline' (a thick stroke under them). Colours follow the theme (accent, or a tone such as
   amber), or any colour you pass. <mark> keeps its meaning for screen readers; nothing is hidden.
   Without JavaScript, or with reduced motion, the words are simply highlighted. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const state = new WeakMap();
const TONES = new Set(['accent', 'amber', 'green', 'rose', 'sky', 'violet']);

/**
 * const hl = highlighter(el, {
 *   selector: 'mark',     // which words inside el get the stroke
 *   look: 'marker' | 'underline',
 *   tone: 'accent' | 'amber' | 'green' | 'rose' | 'sky' | 'violet',
 *   color: null,          // any CSS colour instead of a tone (keep it see-through so the text stays readable)
 *   trigger: 'view' | 'now' | 'manual',   // when it scrolls into view · straight away · only when you call hl.play()
 *   threshold: 0.6,       // 'view': how much of el must be on screen (0–1)
 *   once: true,           // 'view': false draws it again every time it comes back
 *   duration: 0.8,        // seconds one stroke takes
 *   stagger: 0.35,        // seconds between strokes
 *   delay: 0,
 *   ease: 'power2.inOut',
 * })
 * hl.play() · hl.reset() · hl.destroy() · hl.marks
 * Or just add class="gk-hl" to a <mark> for a still highlight (CSS only).
 */
export const highlighter = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  state.get(el)?.destroy();
  const o = { selector: 'mark', look: 'marker', tone: 'accent', color: null, trigger: 'view', threshold: 0.6, once: true, duration: 0.8, stagger: 0.35, delay: 0, ease: 'power2.inOut', ...opts };
  const marks = $$(o.selector, el);
  const cls = ['gk-hl', `gk-hl--${o.look === 'underline' ? 'underline' : 'marker'}`, `gk-hl--${TONES.has(o.tone) ? o.tone : 'accent'}`];
  marks.forEach((m) => { m.classList.add(...cls); if (o.color) m.style.setProperty('--gk-hl-c', o.color); });

  let tl = null;
  const reset = () => { tl?.kill(); tl = null; g.set(marks, { '--gk-hl-p': RM() ? 100 : 0 }); };
  const play = () => {
    tl?.kill();
    if (RM()) { g.set(marks, { '--gk-hl-p': 100 }); return; }
    tl = g.fromTo(marks, { '--gk-hl-p': 0 }, { '--gk-hl-p': 100, duration: o.duration, stagger: o.stagger, delay: o.delay, ease: o.ease });
  };

  let io = null;
  if (o.trigger === 'now') play();
  else {
    reset();
    if (o.trigger === 'view' && typeof IntersectionObserver === 'function') {
      let shown = false;
      io = new IntersectionObserver(([e]) => {
        // tall blocks may never be 60% on screen: half the screen filled counts too
        const enough = e.intersectionRatio >= o.threshold || (e.rootBounds && e.intersectionRect.height >= e.rootBounds.height * 0.5);
        if (e.isIntersecting && enough && !shown) { shown = true; play(); if (o.once) io.disconnect(); }
        else if (!e.isIntersecting && !o.once) { shown = false; reset(); }
      }, { threshold: [0, o.threshold, 1] });
      io.observe(el);
    } else if (o.trigger === 'view') play();
  }

  const h = {
    el, marks,
    play() { play(); return h; },
    reset() { reset(); return h; },
    destroy() {
      tl?.kill(); io?.disconnect();
      marks.forEach((m) => { m.classList.remove(...cls); m.style.removeProperty('--gk-hl-c'); m.style.removeProperty('--gk-hl-p'); });
      state.delete(el);
    },
  };
  state.set(el, h);
  return h;
};
