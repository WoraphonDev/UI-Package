/* Scroll reveal: blocks (or the words of a paragraph) stay hidden until they scroll into view, then
   arrive: they fade, rise, slide, zoom or come into focus from a blur. Blocks that enter together
   arrive one after the other, top to bottom; with words: true the words of each block come in one by
   one. It watches with an IntersectionObserver, so nothing runs while you scroll. once: true plays
   each block a single time; once: false hides it again when it leaves, so it plays every time.
   blurIn() is the same word-by-word blur, played straight away. scrollProgress() fills a bar with how
   far a page (or a scrolling box) has been read.
   Screen readers always get the whole text: split words sit in an aria-hidden copy beside a hidden
   plain one. With reduced motion everything is simply visible. */
import { g } from './core.js';
import { RM, D, $$ } from './util.js';

/* ---------------- splitting a block into words ---------------- */
const INTERACTIVE = 'a, button, input, select, textarea, [tabindex], [contenteditable]';

/** Wrap every word of el's text in <span class="gk-reveal__w"> (inline markup such as <b> or <a> survives).
    Returns the word spans; a second call returns the same spans. The original nodes are kept (only their
    text nodes are swapped for word spans), so unsplit() puts back the very same nodes: a framework that
    owns them (React) never loses track of them. */
const splitWords = (el) => {
  if (el.__words) return el.__words.list;
  const words = [], swaps = [], kids = [...el.childNodes];
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      if (!n.textContent.trim()) return;
      const frag = document.createDocumentFragment(), parts = [];
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        let p;
        if (!part.trim()) p = document.createTextNode(part);
        else { p = document.createElement('span'); p.className = 'gk-reveal__w'; p.textContent = part; words.push(p); }
        parts.push(p); frag.append(p);
      });
      n.replaceWith(frag);
      swaps.push([n, parts]);
    } else if (n.nodeType === 1 && !/^(svg|script|style|img|br)$/i.test(n.tagName)) walk(n);
  });
  let moved = false;
  if (el.querySelector(INTERACTIVE)) {
    walk(el);                                   // links must stay reachable: split in place
  } else {
    // a plain copy of the text for screen readers, the split words (the original nodes) for the eyes
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    const shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    shown.append(...kids);
    walk(shown);
    const sr = document.createElement('span');
    sr.className = 'gk-reveal__sr';
    sr.textContent = text;
    el.replaceChildren(sr, shown);
    moved = true;
  }
  el.__words = { list: words, swaps, kids, moved };
  return words;
};
const unsplit = (el) => {
  const w = el.__words; if (!w) return;
  delete el.__words;
  w.swaps.forEach(([text, parts]) => { if (parts[0]?.parentNode) parts[0].before(text); parts.forEach((p) => p.remove()); });
  if (w.moved) el.replaceChildren(...w.kids);
};

/* ---------------- where each piece starts from ---------------- */
const fromOf = (o, words) => {
  const s = { opacity: 0 };
  const e = o.effect;
  if (e === 'rise') Object.assign(s, words ? { yPercent: 60 } : { y: o.y });
  if (e === 'slide') Object.assign(s, words ? { xPercent: o.x < 0 ? -40 : 40 } : { x: o.x });
  if (e === 'zoom') s.scale = words ? 0.7 : o.scale;
  if (e === 'blur') Object.assign(s, { filter: `blur(${o.blur}px)` }, words ? { yPercent: 25 } : { y: o.y * 0.4 });
  return s;
};
const toOf = (from) => {
  const end = { opacity: 1, x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, filter: 'blur(0px)' };
  return Object.fromEntries(Object.keys(from).map((k) => [k, end[k]]));
};
const CLEAR = 'opacity,transform,filter';

/**
 * scrollReveal(targets, options) → { els, show(), reset(), destroy() }
 *
 *   scrollReveal('.feature')                                  // each .feature rises into view once
 *   scrollReveal('.step', { effect: 'slide', x: -40, once: false, root: panel })
 *   scrollReveal('.quote', { effect: 'blur', words: true })    // the words come into focus one by one
 *
 * Options:
 *   effect: 'rise'          'fade' | 'rise' | 'slide' | 'zoom' | 'blur'
 *   words: false            split each target into words and reveal them one after another
 *   y: 28, x: -32           px to rise / slide from (x < 0 = from the left)
 *   scale: 0.94, blur: 10   zoom start size, blur in px
 *   duration                seconds per block (0.8) or per word (0.7)
 *   stagger: 0.08           seconds between blocks that enter together
 *   wordStagger: 0.04       seconds between words
 *   delay: 0, ease          ease: 'expo.out' for blocks, 'power3.out' for words
 *   once: true              false = hide again on leaving, play every time
 *   threshold: 0.2          how much of a block must be visible (0–1) before it plays
 *   rootMargin, root        IntersectionObserver options; root = the scrolling box (default the page)
 *   onEnter(el), onLeave(el)
 * Add data-reveal to the targets in your HTML so they are hidden before the script runs (motion.css).
 */
export const scrollReveal = (targets, opts = {}) => {
  const words = !!opts.words;
  const o = {
    effect: 'rise', y: 28, x: -32, scale: 0.94, blur: 10,
    duration: words ? 0.7 : 0.8, stagger: 0.08, wordStagger: 0.04, delay: 0,
    ease: words ? 'power3.out' : 'expo.out', once: true, threshold: 0.2,
    rootMargin: '0px 0px -6% 0px', root: null, onEnter: null, onLeave: null, ...opts,
  };
  const els = $$(targets);
  const from = fromOf(o, words), to = toOf(from);
  const st = new Map();                                        // el → { pieces, shown, tween }
  const pieces = (el) => (words ? splitWords(el) : [el]);

  const hide = (el) => {
    const s = st.get(el); if (!s) return;
    s.tween?.kill(); s.shown = false;
    el.classList.remove('gk-is-shown');
    if (!RM()) g.set(s.pieces, from);
  };
  const show = (el, delay = 0) => {
    const s = st.get(el); if (!s || s.shown) return;
    s.shown = true;
    el.classList.add('gk-is-shown');
    o.onEnter?.(el);
    if (RM()) { g.set(s.pieces, { clearProps: CLEAR }); return; }
    s.tween = g.fromTo(s.pieces, from, {
      ...to, duration: D(o.duration), ease: o.ease, delay: D(o.delay + delay),
      stagger: words ? D(o.wordStagger) : 0, clearProps: CLEAR,
    });
  };

  // thresholds from 0 up to `threshold`, so a block taller than the window still reaches its mark
  const steps = [0];
  for (let t = 0.05; t < o.threshold; t += 0.05) steps.push(+t.toFixed(2));
  steps.push(o.threshold);
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    const entering = [];
    entries.forEach((e) => {
      const s = st.get(e.target); if (!s) return;
      const tall = e.boundingClientRect.height > 0 && e.rootBounds ? e.rootBounds.height / e.boundingClientRect.height : 1;
      const need = Math.min(o.threshold, tall * 0.6);
      if (e.isIntersecting && e.intersectionRatio >= need - 0.001) { if (!s.shown) entering.push(e.target); }
      else if (!e.isIntersecting && s.shown && !o.once) { hide(e.target); o.onLeave?.(e.target); }
    });
    // blocks that arrive together play top to bottom
    entering.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    let at = 0;
    entering.forEach((el) => {
      show(el, at);
      at += words ? Math.min(0.5, st.get(el).pieces.length * o.wordStagger * 0.5) : o.stagger;
      if (o.once) io.unobserve(el);
    });
  }, { root: o.root ? $$(o.root)[0] : null, rootMargin: o.rootMargin, threshold: steps }) : null;

  const arm = () => els.forEach((el) => {
    st.set(el, { pieces: pieces(el), shown: false, tween: null });
    hide(el);
    el.classList.add('gk-is-armed');                               // from here on the inline styles do the hiding
    if (RM() || !io) show(el);
    if (io && !(RM() && o.once)) io.observe(el);
  });
  arm();

  return {
    els,
    /** Reveal everything now (for example before printing). */
    show: () => els.forEach((el, i) => { show(el, i * o.stagger); io?.unobserve(el); }),
    /** Hide everything again and wait for it to scroll into view (a replay). */
    reset: () => { io?.disconnect(); els.forEach((el) => st.get(el)?.tween?.kill()); arm(); },
    destroy: () => {
      io?.disconnect();
      els.forEach((el) => {
        const s = st.get(el); s?.tween?.kill();
        if (s) g.set(s.pieces, { clearProps: CLEAR });
        el.classList.remove('gk-is-armed', 'gk-is-shown');
        if (words) unsplit(el);
      });
      st.clear();
    },
  };
};

/**
 * blurIn(targets, options) → GSAP tween
 * The words of each target come into focus one after another, right now (scrollReveal with
 * { effect: 'blur', words: true } does the same when it scrolls into view).
 *   blurIn('.hero p', { blur: 12, stagger: 0.05, delay: 0.3 })
 * Options: blur (10 px), y (25 = a quarter of a line), duration (0.7), stagger (0.04), delay, ease ('power3.out').
 * blurIn.clear(targets) stops it and joins the words again.
 */
export const blurIn = (targets, { blur = 10, y = 25, duration = 0.7, stagger = 0.04, delay = 0, ease = 'power3.out' } = {}) => {
  const ws = $$(targets).flatMap(splitWords);
  if (!ws.length) return g.timeline();
  if (RM()) { g.set(ws, { clearProps: CLEAR }); return g.timeline(); }
  return g.fromTo(ws, { opacity: 0, filter: `blur(${blur}px)`, yPercent: y },
    { opacity: 1, filter: 'blur(0px)', yPercent: 0, duration: D(duration), stagger: D(stagger), delay: D(delay), ease, clearProps: CLEAR });
};
/** blurIn.clear(targets): stop the blur and put the original text back (the words are joined again). */
blurIn.clear = (targets) => $$(targets).forEach((el) => {
  const ws = el.__words?.list || [];
  g.killTweensOf(ws); g.set(ws, { clearProps: CLEAR });
  unsplit(el);
});

/**
 * scrollProgress(bar, { root, onChange }) → { destroy() }
 * Sets --gk-progress (0 → 1) on bar as the page (or the scrolling box root) is read; .gk-scroll-progress in
 * motion.css draws it as a thin line that fills from the left. It follows the scroll directly, so it
 * also runs with reduced motion.
 */
export const scrollProgress = (bar, { root = null, onChange = null } = {}) => {
  bar = $$(bar)[0];
  const box = root ? $$(root)[0] : null;
  if (!bar) return { destroy() {} };
  let raf = 0;
  const read = () => {
    raf = 0;
    const top = box ? box.scrollTop : scrollY;
    const max = box ? box.scrollHeight - box.clientHeight : document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, top / max)) : 1;
    bar.style.setProperty('--gk-progress', p.toFixed(4));
    onChange?.(p);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(read); };
  const target = box || window;
  target.addEventListener('scroll', on, { passive: true });
  addEventListener('resize', on, { passive: true });
  read();
  return { destroy: () => { cancelAnimationFrame(raf); target.removeEventListener('scroll', on); removeEventListener('resize', on); } };
};
