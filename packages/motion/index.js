/* @gecko-ui-kit/motion — every animation helper. Needs GSAP 3 (peer dependency). */
export { g, gsap, RM, D, $$, esc, fine, ready, reduceMotion, speed } from './src/core.js';
export { split, title, retitle } from './src/text.js';
export { rise, slide, deal, reveal } from './src/enter.js';
export { flash, tick, pop, shake, wiggle } from './src/feedback.js';
export { count, countAll } from './src/count.js';
export { magnetic, lift } from './src/hover.js';
export { indicator, trackIndicator, indicatorTiming } from './src/indicator.js';
export { meter, growX, growY, bars, ring, steps, switchKnob } from './src/charts.js';
export { landFrom, drag, sortable } from './src/drag.js';
export { theme, toggleTheme, getTheme, restoreTheme } from './src/theme.js';
export { swap, swapTiming } from './src/swap.js';
export { popIn, popOut, zoomFrom, fadeIn } from './src/overlay.js';
export { sendOff } from './src/fly.js';
export { binEat, binIcon } from './src/bin.js';
export { edgeProgress, downloadIcon } from './src/edge.js';
export { expandSearch, searchField } from './src/search.js';
export { liquidTabs, liquidBar } from './src/liquid.js';
export { holdConfirm } from './src/hold.js';
/** Odometer: numbers roll digit by digit (one reel per digit, staggered from the right; width glides when the length changes). See src/odometer.js. */
export { odometer } from './src/odometer.js';
/** Confetti: a paper burst from an element or point on one shared fixed canvas, removed when the last piece lands; returns a promise with stop(). See src/confetti.js. */
export { confetti } from './src/confetti.js';
/** Burger icon: three lines that morph to ✕ and back (burger), with click/Escape wiring and aria-expanded (bindBurger). See src/burger.js. */
export { burgerIcon, burger, bindBurger } from './src/burger.js';
