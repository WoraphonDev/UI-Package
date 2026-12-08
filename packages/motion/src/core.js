/* core: GSAP instance, reduced-motion helpers, small utils */
import { gsap } from 'gsap';

export const g = gsap;
export { gsap };
const rmq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
/** Pointer can hover precisely (mouse/trackpad). Magnetic + lift only run when this matches. */
export const fine = typeof matchMedia === 'function' ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };

let forceReduced = null;
/** true when motion should be skipped (OS setting, or forced with reduceMotion(true)). */
export const RM = () => (forceReduced ?? rmq.matches);
/** A duration/delay that collapses to 0 under reduced motion. */
export const D = (v) => (RM() ? 0 : v);
/** Force reduced motion on/off (null = follow the OS). */
export const reduceMotion = (v) => { forceReduced = v; };
/** Play every animation faster/slower: speed(0.5) = half speed, speed(1) = normal. */
export const speed = (v) => { gsap.globalTimeline.timeScale(v); };

/** Elements from a selector, NodeList, array or single element. */
export const $$ = (sel, root = document) =>
  typeof sel === 'string' ? [...root.querySelectorAll(sel)] : !sel ? [] : sel.nodeType ? [sel] : [...sel];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Split text into the letters people see (a Thai consonant keeps its vowel and tone marks); locale is optional. */
export const graphemes = (s, locale) => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) return [...new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  return [...s];
};

/** Hover effects wait for this (set true after your intro animation). */
export const ready = { v: true };
