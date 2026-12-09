/* core: the GSAP instance and speed(). The helpers without GSAP live in util.js (re-exported here for old imports). */
import { gsap } from 'gsap';

export const g = gsap;
export { gsap };
export { RM, D, reduceMotion, fine, $$, esc, graphemes, ready } from './util.js';
/** Play every animation faster/slower: speed(0.5) = half speed, speed(1) = normal. */
export const speed = (v) => { gsap.globalTimeline.timeScale(v); };
