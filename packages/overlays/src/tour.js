/* Product tour: walks someone through a screen one stop at a time. The page dims except for a
   cut-out, the spotlight, around the thing being explained, and a bubble beside it says what it is.
   The tour opens like an iris closing in on the first stop. On Next the spotlight glides to the next
   stop with a small spring, changing its size and corners on the way; the bubble glides along beside
   it and its text slides in from the side you are heading. A stop that is off screen is scrolled into
   view first: the spotlight follows it while it scrolls, the bubble waits and then pops out of the
   target's side. The spotlight keeps up with scrolling and resizing. Stops whose target is not on the
   page are skipped; a step without a target shows the bubble in the middle (a welcome step).
   ← → move, Esc ends, Tab stays inside the bubble, focus goes back where it was when the tour ends.
   With reduced motion everything jumps into place. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '@gecko-ui-kit/components';
import { stack } from '../index.js';

const { g, RM } = M;
const WORDS = { label: 'Product tour', next: 'Next', back: 'Back', skip: 'Skip', done: 'Done', stepOf: 'Step {n} of {total}' };
const GAP = 12;    // px between the spotlight and the bubble (the arrow sits in it)
const EDGE = 10;   // px the bubble keeps from the edges of the window
const SIDES = ['bottom', 'top', 'right', 'left'];
let uid = 0;

const host = () => {
  let h = document.getElementById('gk-layers');
  if (!h) { h = document.createElement('div'); h.id = 'gk-layers'; document.body.appendChild(h); }
  return h;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (A, B, t) => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), w: lerp(A.w, B.w, t), h: lerp(A.h, B.h, t), r: lerp(A.r, B.r, t) });
const fmt = (w, n, total) => (typeof w === 'function' ? w(n, total) : String(w).replace('{n}', n).replace('{total}', total));
/** a rectangle a bit bigger than the window: the spotlight starts and ends here (nothing dimmed) */
const iris = () => ({ x: -40, y: -40, w: innerWidth + 80, h: innerHeight + 80, r: 48 });
/** true when el is fully on screen and not cut off by a scrolling parent */
const inView = (el) => {
  const r = el.getBoundingClientRect();
  const tall = r.height > innerHeight - EDGE * 2;
  if (tall ? r.top > innerHeight * 0.35 || r.top < -r.height + innerHeight * 0.5 : r.top < EDGE || r.bottom > innerHeight - EDGE) return false;
  if (r.left < 0 || r.right > innerWidth) return false;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (!/(auto|scroll)/.test(s.overflowY + s.overflowX) || (p.scrollHeight <= p.clientHeight && p.scrollWidth <= p.clientWidth)) continue;
    const b = p.getBoundingClientRect();
    if (r.top < b.top - 1 || r.bottom > b.bottom + 1 || r.left < b.left - 1 || r.right > b.right + 1) return false;
  }
  return true;
};

/**
 * const t = tour(steps, {
 *   start: 0,              // the step it opens on; false = don't open yet (call t.start() later)
 *   placement: 'auto',     // default side for the bubble: 'auto' | 'top' | 'bottom' | 'left' | 'right'
 *   padding: 8,            // px between the target and the edge of the spotlight
 *   radius: null,          // spotlight corners in px; null = the target's own corners + padding
 *   backdrop: true,        // dim the page and block clicks on it; false = only a ring, the page stays usable
 *   scroll: true,          // scroll each target into view
 *   words: { label, next, back, skip, done, stepOf: 'Step {n} of {total}' },   // stepOf may be (n, total) => text
 *   onStep(index, step, t),          // after each step is shown
 *   onEnd(finished, t),              // finished = true when Done was pressed on the last step
 * })
 * steps: [{ target, title, text, html, placement, padding, radius }]
 *   target: element or selector. Not on the page (or hidden) → the step is skipped.
 *           Left out → the bubble sits in the middle of the screen and nothing is cut out.
 *   html: trusted HTML instead of text, or a DOM element to show (it is moved inside the bubble).
 * t.start(i) · t.next() · t.prev() · t.go(i) · t.stop() · t.destroy() · t.index (-1 when closed) · t.active
 */
export function tour(steps, opts = {}) {
  const o = { start: 0, placement: 'auto', padding: 8, radius: null, backdrop: true, scroll: true, words: null, onStep: null, onEnd: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const list = (steps || []).filter(Boolean);
  const id = `gk-tour-${++uid}`;
  let R = null;            // the open tour: elements + state (null when closed)
  let index = -1, dead = false;

  /* ---------- targets ---------- */
  const elOf = (s) => {
    let el = s.target;
    if (typeof el === 'string') { try { el = document.querySelector(el); } catch { el = null; } }
    return el?.isConnected && el.getClientRects().length ? el : null;
  };
  const floating = (s) => s.target == null;
  const usable = (s) => floating(s) || !!elOf(s);
  const find = (from, dir) => { for (let j = from; j >= 0 && j < list.length; j += dir) if (usable(list[j])) return j; return -1; };

  /** the spotlight rectangle for the current step, measured now */
  const rectNow = () => {
    const c = R.cur;
    if (!c.el) return { x: innerWidth / 2, y: innerHeight / 2, w: 0, h: 0, r: 0, none: true };
    if (!c.el.isConnected) return c.last || iris();
    const b = c.el.getBoundingClientRect(), p = c.s.padding ?? o.padding;
    const w = b.width + p * 2, h = b.height + p * 2;
    return (c.last = { x: b.left - p, y: b.top - p, w, h, r: Math.max(0, Math.min(c.s.radius ?? o.radius ?? c.own + p, w / 2, h / 2)) });
  };

  /* ---------- where the bubble goes ---------- */
  const size = () => ({ pw: R.card.offsetWidth, ph: R.card.offsetHeight });
  const fits = (T, side, { pw, ph }) => (side === 'bottom' ? innerHeight - (T.y + T.h) - GAP - EDGE >= ph
    : side === 'top' ? T.y - GAP - EDGE >= ph
      : side === 'right' ? innerWidth - (T.x + T.w) - GAP - EDGE >= pw
        : side === 'left' ? T.x - GAP - EDGE >= pw : false);
  const pickSide = (T, keep) => {
    if (T.none) return 'none';
    const want = R.cur.s.placement || o.placement, sz = size();
    if (SIDES.includes(want) && fits(T, want, sz)) return want;
    if (keep && SIDES.includes(keep) && (want === 'auto' || !SIDES.includes(want)) && fits(T, keep, sz)) return keep;   // don't flip-flop while scrolling
    return SIDES.find((s) => fits(T, s, sz)) || 'over';
  };
  const layout = (T, side) => {
    const { pw, ph } = size(), cx = T.x + T.w / 2, cy = T.y + T.h / 2;
    const fx = (x) => clamp(x, EDGE, innerWidth - pw - EDGE), fy = (y) => clamp(y, EDGE, innerHeight - ph - EDGE);
    if (side === 'bottom' || side === 'top') {
      const x = fx(cx - pw / 2), y = fy(side === 'bottom' ? T.y + T.h + GAP : T.y - GAP - ph);
      return { x, y, a: clamp(cx - x, 18, pw - 18), side };
    }
    if (side === 'left' || side === 'right') {
      const y = fy(cy - ph / 2), x = fx(side === 'right' ? T.x + T.w + GAP : T.x - GAP - pw);
      return { x, y, a: clamp(cy - y, 18, ph - 18), side };
    }
    if (side === 'over') return { x: fx(cx - pw / 2), y: fy(Math.min(T.y + T.h, innerHeight) - ph - 16), a: 0, side };   // no room around it: sit inside, near its bottom
    return { x: fx(innerWidth / 2 - pw / 2), y: fy(innerHeight / 2 - ph / 2), a: 0, side: 'none' };
  };

  /* ---------- drawing ---------- */
  const putSpot = (r, T) => { r.S = T; g.set(r.spot, { x: T.x, y: T.y, width: Math.max(0, T.w), height: Math.max(0, T.h), borderRadius: Math.max(0, T.r) }); };
  const putPop = (Q) => {
    R.P = Q; g.set(R.pop, { x: Q.x, y: Q.y });
    R.card.style.setProperty('--gk-a', `${Q.a}px`);
    if (R.pop.dataset.side !== Q.side) {
      R.pop.dataset.side = Q.side;
      if (!RM() && R.popOn) g.fromTo(R.arrow, { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.15 });
    }
  };
  const place = () => { const T = rectNow(); putPop(layout(T, pickSide(T, R.pop.dataset.side))); };
  /** glide the spotlight (and the bubble, if popTo is given) towards the live target */
  const glide = ({ duration = 0.6, ease = 'back.out(1.15)', popTo = null } = {}) => {
    R.tw?.kill();
    const from = { ...R.S }, pf = { ...R.P }, p = { t: 0 }, r = R;
    r.tw = g.to(p, { t: 1, duration, ease, onUpdate: () => {
      if (R !== r) return;
      const T = rectNow(); putSpot(r, mix(from, T, p.t));
      if (popTo) { const Q = popTo(T); putPop({ x: lerp(pf.x, Q.x, p.t), y: lerp(pf.y, Q.y, p.t), a: pf.side === Q.side ? lerp(pf.a, Q.a, p.t) : Q.a, side: Q.side }); }
    } });
  };
  /** call back once el has stopped moving (smooth scrolling finished), at most ~1.2 s later */
  const settle = (el, cb) => {
    const r = R, t0 = performance.now();
    let last = '', still = 0;
    const loop = () => {
      if (R !== r) return;
      const b = el?.getBoundingClientRect(), k = b ? `${Math.round(b.top)},${Math.round(b.left)}` : '';
      still = k === last ? still + 1 : 0; last = k;
      if (still >= 3 || performance.now() - t0 > 1200) { r.wait = 0; cb(); } else r.wait = requestAnimationFrame(loop);
    };
    r.wait = requestAnimationFrame(loop);
  };
  const popIn = () => {
    const s = R.P.side, a = `${R.P.a}px`;
    const origin = s === 'bottom' ? `${a} 0%` : s === 'top' ? `${a} 100%` : s === 'right' ? `0% ${a}` : s === 'left' ? `100% ${a}` : '50% 50%';
    g.killTweensOf(R.card);
    if (RM()) { g.set(R.card, { opacity: 1, scale: 1 }); return; }
    g.fromTo(R.card, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)', transformOrigin: origin, clearProps: 'transform' });
  };
  const nudge = () => {
    if (RM()) return;
    g.killTweensOf(R.card, 'scale');
    g.to(R.card, { keyframes: [{ scale: 1.035, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }], transformOrigin: '50% 50%' });
  };
  const refresh = () => {
    const r = R;
    if (!r || r.closing || r.raf) return;
    r.raf = requestAnimationFrame(() => {
      r.raf = 0;
      if (R !== r || r.closing || r.tw?.isActive()) return;
      putSpot(r, rectNow());
      if (r.popOn) place();
    });
  };

  /* ---------- the bubble's text ---------- */
  const fill = (i) => {
    const avail = list.map((_, j) => j).filter((j) => usable(list[j]));
    const pos = avail.indexOf(i), total = avail.length, s = list[i];
    const stepText = fmt(W.stepOf, pos + 1, total);
    R.stepEl.textContent = stepText;
    R.titleEl.textContent = s.title || ''; R.titleEl.hidden = !s.title;
    if (s.html instanceof Node) R.textEl.replaceChildren(s.html); else if (s.html != null) R.textEl.innerHTML = s.html; else R.textEl.textContent = s.text || '';
    if (s.title) { R.card.setAttribute('aria-labelledby', `${id}-t`); R.card.removeAttribute('aria-label'); }
    else { R.card.removeAttribute('aria-labelledby'); R.card.setAttribute('aria-label', W.label); }
    if (R.dots.children.length !== total) R.dots.innerHTML = '<i></i>'.repeat(total);
    [...R.dots.children].forEach((d, j) => { d.classList.toggle('gk-is-on', j === pos); d.classList.toggle('gk-is-done', j < pos); });
    R.dots.hidden = total < 2;
    const backHadFocus = document.activeElement === R.backBtn;
    R.backBtn.hidden = pos <= 0;
    R.nextBtn.textContent = pos >= total - 1 ? W.done : W.next;
    if (backHadFocus && R.backBtn.hidden) R.nextBtn.focus({ preventScroll: true });
    return [stepText, s.title, R.textEl.textContent].filter(Boolean).join('. ');
  };

  /* ---------- showing a step ---------- */
  const show = (i, dir = 1) => {
    const s = list[i], el = elOf(s), first = R.first;
    R.first = false; index = i;
    R.tw?.kill(); cancelAnimationFrame(R.wait); R.wait = 0;
    R.cur = { s, el, own: el ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 : 0, last: null };
    const said = fill(i);
    if (!first) R.sr.textContent = said;     // the first step is read out when focus moves into the bubble
    R.spot.classList.toggle('gk-is-empty', !el);
    R.ro.disconnect(); R.ro.observe(R.card); if (el) R.ro.observe(el);
    const scrolls = !!(o.scroll && el && !inView(el));
    if (scrolls) el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: RM() ? 'instant' : 'smooth' });

    if (RM()) {
      putSpot(R, rectNow()); g.set(R.spot, { opacity: 1 });
      R.popOn = true; place(); g.set(R.card, { opacity: 1, scale: 1 });
    } else if (first || scrolls) {
      // the spotlight follows the target while it scrolls; the bubble waits, then pops out beside it
      R.popOn = false;
      if (first) { putSpot(R, iris()); g.fromTo(R.spot, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out' }); g.set(R.card, { opacity: 0 }); }
      else g.to(R.card, { opacity: 0, scale: 0.96, duration: 0.15, ease: 'power2.in', overwrite: 'auto' });
      glide(first ? { duration: 0.8, ease: 'expo.out' } : {});
      const r = R;
      settle(el, () => { if (R !== r || r.closing) return; r.popOn = true; place(); popIn(); });
    } else {
      const side = pickSide(rectNow(), null);
      if (!R.popOn) { R.popOn = true; place(); popIn(); glide(); }
      else glide({ popTo: (T) => layout(T, side) });
      g.fromTo([R.stepEl, R.titleEl, R.textEl], { opacity: 0, x: 14 * dir }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
    if (first) R.nextBtn.focus({ preventScroll: true });
    o.onStep?.(i, s, api);
  };

  /* ---------- opening and closing ---------- */
  const build = () => {
    const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
    const root = document.createElement('div');
    root.className = `gk-tour${o.backdrop ? '' : ' gk-tour--bare'}`;
    root.innerHTML = `${o.backdrop ? '<div class="gk-tour__block"></div>' : ''}<div class="gk-tour__spot" aria-hidden="true"></div>`
      + `<div class="gk-tour__pop" data-side="none"><div class="gk-tour__card" role="dialog" aria-modal="${o.backdrop ? 'true' : 'false'}" aria-describedby="${id}-d" tabindex="-1">`
      + '<span class="gk-tour__arrow" aria-hidden="true"></span>'
      + '<div class="gk-tour__top"><p class="gk-tour__step"></p><span class="gk-tour__dots" aria-hidden="true"></span></div>'
      + `<h3 class="gk-tour__title" id="${id}-t"></h3><div class="gk-tour__text" id="${id}-d"></div>`
      + `<div class="gk-tour__foot"><button type="button" class="gk-btn gk-btn--ghost gk-btn--sm gk-tour__skip">${esc(W.skip)}</button><span class="gk-tour__fill"></span>`
      + `<button type="button" class="gk-btn gk-btn--sm gk-tour__back">${esc(W.back)}</button><button type="button" class="gk-btn gk-btn--primary gk-btn--sm gk-tour__next">${esc(W.next)}</button></div>`
      + '</div></div><span class="gk-tour__sr" role="status" aria-live="polite"></span>';
    host().append(root);
    const q = (s) => root.querySelector(s);
    R = {
      ac, root, first: true, popOn: false, closing: false, tw: null, raf: 0, wait: 0,
      back: document.activeElement, block: q('.gk-tour__block'), spot: q('.gk-tour__spot'), pop: q('.gk-tour__pop'), card: q('.gk-tour__card'), arrow: q('.gk-tour__arrow'),
      stepEl: q('.gk-tour__step'), dots: q('.gk-tour__dots'), titleEl: q('.gk-tour__title'), textEl: q('.gk-tour__text'), sr: q('.gk-tour__sr'),
      skipBtn: q('.gk-tour__skip'), backBtn: q('.gk-tour__back'), nextBtn: q('.gk-tour__next'),
      S: iris(), P: { x: 0, y: 0, a: 0, side: 'none' }, ro: new ResizeObserver(refresh),
    };
    R.layer = { kind: 'tour', el: root, close: () => end(false) };
    stack.push(R.layer);
    on(R.nextBtn, 'click', () => next());
    on(R.backBtn, 'click', () => prev());
    on(R.skipBtn, 'click', () => end(false));
    if (R.block) on(R.block, 'pointerdown', (e) => { e.preventDefault(); nudge(); });
    on(document, 'keydown', (e) => {
      if (!R || stack[stack.length - 1] !== R.layer) return;
      if (!o.backdrop && !R.card.contains(document.activeElement)) return;   // the page is usable: leave its keys alone
      const k = e.key;
      if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(false); }
      else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); if (k === 'ArrowRight') next(); else prev(); }
      else if (k === 'Tab' && o.backdrop) {
        const fs = [...R.card.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((b) => !b.disabled && !b.hidden && b.offsetParent);
        if (!fs.length) return;
        e.preventDefault();
        fs[(fs.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + fs.length) % fs.length].focus();
      }
    }, { capture: true });
    on(window, 'resize', refresh);
    on(window, 'scroll', refresh, { capture: true, passive: true });
  };

  const teardown = (r) => {
    r.ac.abort(); r.ro.disconnect(); cancelAnimationFrame(r.raf); cancelAnimationFrame(r.wait);
    r.tw?.kill(); r.out?.kill();
    g.killTweensOf([r.spot, r.card, r.pop, r.arrow, r.stepEl, r.titleEl, r.textEl]);
    const k = stack.indexOf(r.layer); if (k > -1) stack.splice(k, 1);
    r.root.remove();
    if (R === r) R = null;
  };
  /** focus goes back to where it was before the tour (if it is still inside the bubble) */
  const giveBack = (r) => {
    const a = document.activeElement;
    if (a && a !== document.body && !r.root.contains(a)) return;
    if (r.back?.isConnected && r.back !== document.body) r.back.focus({ preventScroll: true }); else a?.blur?.();
  };
  /** close the tour: the bubble shrinks away and the spotlight opens back out to the whole window */
  function end(finished = false) {
    const r = R;
    if (!r || r.closing) return;
    r.closing = true; index = -1;
    const k = stack.indexOf(r.layer); if (k > -1) stack.splice(k, 1);
    r.ac.abort(); r.ro.disconnect(); cancelAnimationFrame(r.raf); cancelAnimationFrame(r.wait); r.tw?.kill();
    giveBack(r);
    if (RM()) teardown(r);
    else {
      const from = { ...r.S }, to = iris(), p = { t: 0 };
      g.killTweensOf(r.card);
      r.out = g.timeline({ onComplete: () => teardown(r) })
        .to(r.card, { opacity: 0, scale: 0.94, duration: 0.18, ease: 'power2.in' }, 0)
        .to(p, { t: 1, duration: 0.45, ease: 'power2.in', onUpdate: () => putSpot(r, mix(from, to, p.t)) }, 0.05)
        .to(r.spot, { opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.1);
    }
    o.onEnd?.(finished, api);
  }

  /* ---------- moving ---------- */
  const open = () => !!R && !R.closing;
  function next() {
    if (!open()) return;
    const j = find(index + 1, 1);
    if (j < 0) end(true); else show(j, 1);
  }
  function prev() {
    if (!open()) return;
    const j = find(index - 1, -1);
    if (j < 0) nudge(); else show(j, -1);
  }
  function go(i) {
    if (!open()) return;
    i = clamp(Math.round(+i || 0), 0, list.length - 1);
    if (i === index) return;
    const dir = i > index ? 1 : -1;
    let j = find(i, dir); if (j < 0) j = find(i, -dir);
    if (j > -1 && j !== index) show(j, j > index ? 1 : -1);
  }
  function start(i = o.start === false ? 0 : o.start) {
    if (dead || !list.length) return false;
    i = clamp(Math.round(+i || 0), 0, list.length - 1);
    if (open()) { go(i); return true; }
    let j = find(i, 1); if (j < 0) j = find(i, -1);
    if (j < 0) return false;
    if (R) teardown(R);      // still closing from last time: finish that at once
    build(); show(j, 1);
    return true;
  }

  const api = {
    start,
    next,
    prev,
    go,
    stop: () => end(false),
    destroy() { if (R) { if (!R.closing) giveBack(R); teardown(R); } index = -1; dead = true; },
    get index() { return index; },
    get active() { return open(); },
    get steps() { return list; },
  };
  if (o.start !== false) start(o.start);
  return api;
}
