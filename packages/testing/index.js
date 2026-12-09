/* @gecko-ui-kit/testing: test an app that uses Gecko, in Vitest / Jest (jsdom or happy-dom) or in a real browser.

   import { setupGecko, mount, settle, cleanup } from '@gecko-ui-kit/testing';
   setupGecko();                       // once (a setup file): motion off, the browser bits jsdom lacks
   afterEach(cleanup);                 // take down what mount() put up

   const { el } = mount(`<div data-gk="rating" data-gk-opts='{"value":3}'></div>`);
   await settle();                     // pieces built, every animation at its end
   el.querySelector('[role="radio"][aria-checked="true"]')

   Motion: with setupGecko() every Gecko motion runs at once (reduced motion), and settle() puts any animation still
   running at its end, so a test never waits for, or has to tick, GSAP. Nothing here runs when the file loads. */
import { reduceMotion, gsap } from '@gecko-ui-kit/motion';
import { hydrate } from '@gecko-ui-kit/components/hydrate';

const mounted = new Set();
let restore = null;

/** Missing browser features, added only where the environment lacks them (jsdom, happy-dom). */
function polyfill(w, { visible }) {
  const added = [];
  const add = (obj, key, value) => { if (obj && !(key in obj)) { obj[key] = value; added.push(() => { delete obj[key]; }); } };
  add(w, 'matchMedia', (q) => ({
    matches: /prefers-reduced-motion:\s*reduce/.test(q), media: q, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  }));
  add(w, 'IntersectionObserver', class {
    constructor(cb) { this.cb = cb; }
    // visible: true says every element is on screen at once (pieces with when="visible", scroll reveals)
    observe(el) { if (visible) queueMicrotask(() => this.cb([{ target: el, isIntersecting: true, intersectionRatio: 1 }], this)); }
    unobserve() {} disconnect() {} takeRecords() { return []; }
  });
  add(w, 'ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  add(w, 'requestIdleCallback', (fn) => setTimeout(() => fn({ didTimeout: false, timeRemaining: () => 50 }), 0));
  add(w, 'cancelIdleCallback', (id) => clearTimeout(id));
  if (w?.Element) {
    add(w.Element.prototype, 'scrollTo', function scrollTo() {});
    add(w.Element.prototype, 'scrollIntoView', function scrollIntoView() {});
  }
  return () => added.splice(0).forEach((f) => f());
}

/**
 * setupGecko({ motion: false, visible: true }) → restore()
 * motion: false (default) turns Gecko's motion off (reduced motion), so changes show at once; true keeps it on.
 * visible: true (default) makes every observed element count as on screen at once.
 */
export function setupGecko({ motion = false, visible = true } = {}) {
  restore?.();
  // the page's global scope (in Vitest / Jest with jsdom that is also window)
  const scopes = [globalThis, ...(typeof window !== 'undefined' && window !== globalThis ? [window] : [])];
  const undos = scopes.map((w) => polyfill(w, { visible }));
  const undo = () => undos.forEach((f) => f());
  if (!motion) reduceMotion(true);
  restore = () => { undo(); if (!motion) reduceMotion(null); restore = null; };
  return restore;
}

/**
 * mount(html or element, { bind: true, with, pieces, into }) → { el, islands, unmount() }
 * Puts the HTML into a fresh <div> in the page (or into), then builds its pieces and wires its controls the way an
 * app does (hydrate: every [data-gk], then bindAll for plain controls). await settle() before you look.
 */
export function mount(html, { bind = true, with: extra, pieces, into } = {}) {
  const el = document.createElement('div');
  el.setAttribute('data-gk-test', '');
  if (typeof html === 'string') el.innerHTML = html; else if (html) el.append(html);
  (into || document.body).append(el);
  const islands = hydrate(el, { bind, with: extra, pieces });
  const m = { el, islands, unmount() { islands.destroy(); el.remove(); mounted.delete(m); } };
  mounted.add(m);
  return m;
}

/** Every GSAP animation that can end is put at its end (endless loops are left alone). */
export function finishMotion() {
  for (const t of gsap.globalTimeline.getChildren(false, true, true)) {
    if (t.repeat?.() === -1 || !t.isActive?.() && t.progress() === 1) continue;
    t.progress(1);
  }
}

/**
 * await settle() → pieces that were loading are built (their code is fetched with import()), then every animation is
 * at its end. Waits a few rounds, because a piece that is built may start an animation, and an animation may add one.
 */
export async function settle({ rounds = 5 } = {}) {
  for (let i = 0; i < rounds; i++) {
    await Promise.all([...mounted].map((m) => m.islands.ready));
    await new Promise((r) => setTimeout(r, 0));
    finishMotion();
  }
}

/** Take down everything mount() put up and stop every animation. Use it in afterEach. */
export function cleanup() {
  [...mounted].forEach((m) => m.unmount());
  gsap.globalTimeline.clear();
}
