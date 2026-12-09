/* @gecko-ui-kit/motion — every animation helper. Needs GSAP 3 (peer dependency). */
export { g, gsap, speed } from './src/core.js';
export { RM, D, $$, esc, fine, ready, reduceMotion } from './src/util.js';
export { strictCsp, isStrictCsp, styleAttr, applyCss, strictCspScript } from './src/csp.js';
/** Shared words: setLocale('th', dict…) switches every piece's built-in text; getLocale, addWords, wordsFor, onLocale, localized. See src/locale.js. */
export { setLocale, getLocale, addWords, wordsFor, onLocale, localized } from './src/locale.js';
export { split, title, retitle } from './src/text.js';
export { rise, slide, deal, reveal } from './src/enter.js';
export { flash, tick, pop, shake, wiggle } from './src/feedback.js';
export { count, countAll } from './src/count.js';
export { magnetic, lift } from './src/hover.js';
export { indicator, trackIndicator, indicatorTiming } from './src/indicator.js';
export { meter, growX, growY, bars, ring, steps, switchKnob, isRtl } from './src/charts.js';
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
/** Typewriter: text typed letter by letter behind a caret; several phrases are deleted and retyped in turn (screen readers get the whole text). See src/typewriter.js. */
export { typewriter } from './src/typewriter.js';
/** Word rotator: one word in a sentence keeps changing (roll, drop, slide, blur or letters) while its width glides to fit. See src/rotator.js. */
export { rotator } from './src/rotator.js';
/** Shine text: a slanted band of light sweeps across the letters (loop, on view or on hover; CSS-only with shine--loop). See src/shine.js. */
export { shine } from './src/shine.js';
/** Highlighter: a marker stroke draws behind (or under) the words in <mark>, one after another, when they scroll into view. See src/highlighter.js. */
export { highlighter } from './src/highlighter.js';
/** Scroll reveal: blocks (or their words) fade, rise, slide, zoom or blur in when they scroll into view, once or every time; blurIn plays the word blur now; scrollProgress fills a reading bar. See src/scrollreveal.js. */
export { scrollReveal, blurIn, scrollProgress } from './src/scrollreveal.js';
/** Marquee: an endless sideways strip of logos or items, seamless loop, eases to a stop on hover/focus, static scrollable row with reduced motion. See src/marquee.js. */
export { marquee } from './src/marquee.js';
/** Tilt card: leans toward the pointer in 3D with a soft glare and data-depth layers, springs back on leave (mouse/trackpad only). See src/tilt.js. */
export { tilt } from './src/tilt.js';
/** Spotlight cards: a soft light follows the pointer across a group of cards and lights up their edges. See src/spotlight.js. */
export { spotlight } from './src/spotlight.js';
/** Card expand: a card grows into its detail panel (shared parts marked data-expand fly across, the rest rises in) and shrinks back; the panel is a dialog with focus, Esc and backdrop. See src/expand.js. */
export { expand } from './src/expand.js';
/** Ripple: a ring of colour spreads from where you pressed a button, row or card and fades as you let go (Enter / Space from the middle). See src/ripple.js. */
export { ripple } from './src/ripple.js';
/** Stack cards: on scroll each card slides up onto the one before it; covered cards shrink back and dim. See src/stack.js. */
export { stackCards } from './src/stack.js';
/** Pull to refresh: drag a list down at the top, a badge fills and spins while onRefresh() runs, then it slides back. See src/pull.js. */
export { pullRefresh } from './src/pull.js';
