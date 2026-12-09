/* Back to top: a round floating button with an up arrow that appears once you have scrolled down a long page
   (or a long scrolling box), and takes you back to the top when pressed. A thin ring around it fills as you
   read, so it also shows how far down you are. It springs up from below when it appears and sinks away again
   near the top. A press sends the arrow shooting up (a fresh one rises in behind it) and glides the page back
   up; touching the wheel or the screen on the way stops the glide where you are. Afterwards the keyboard
   focus goes to the top of the page (the box, or main / h1), so keyboard users land where the eyes did.
   It sits fixed in a corner of the window, or, with target, in a corner of that scrolling box (the button is
   put right after the box and kept over its corner). The ring follows the scroll directly, so it also works
   with reduced motion; the springs and the glide do not run then (the page jumps). */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc } from './core.js';

const WORDS = localized('backToTop', { label: 'Back to top' });
const SIZES = { sm: 40, '': 48, lg: 56 };
const UP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5m-6.5 6.5L12 5l6.5 6.5"/></svg>';

/**
 * const top = backToTop({
 *   target: window,           // or a scrolling element / selector: the button then sits over that box's corner
 *   offset: 400,              // px scrolled before it appears (it hides again above this)
 *   side: 'right',            // 'right' | 'left'
 *   bottom: 24, inset: 24,    // px from the bottom and from the side
 *   size: '',                 // '' (48px) | 'sm' (40px) | 'lg' (56px)
 *   ring: true,               // the ring that fills as you scroll
 *   variant: 'card',          // 'card' (light, bordered) | 'dark' | 'primary'
 *   label: 'Back to top',     // its name (aria-label and tooltip); or words: { label }
 *   container: null,          // where the button element goes (default: body for window, right after the box)
 *   focusTo: null,            // element / selector that gets the focus after the trip up (default: the box, or main / h1)
 *   onTop(top),               // the trip up has finished
 * })
 * top.show() · top.hide() · top.toTop() · top.visible · top.progress (0 → 1) · top.update(opts) · top.el · top.destroy()
 */
export const backToTop = (opts = {}) => {
  const o = { target: null, offset: 400, side: 'right', bottom: 24, inset: 24, size: '', ring: true, variant: 'card', label: '', words: null, container: null, focusTo: null, onTop: null, ...opts };
  const W = () => ({ ...WORDS, ...o.words });
  const box = o.target && o.target !== window ? $$(o.target)[0] || null : null;
  const win = !box;
  const b = document.createElement('button');
  b.type = 'button';
  const r = 20;   // ring radius in a 48 × 48 box
  b.innerHTML = `<svg class="gk-btt__ring" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="gk-btt__track" cx="24" cy="24" r="${r}"/><circle class="gk-btt__fill" cx="24" cy="24" r="${r}" pathLength="1"/></svg>`
    + `<span class="gk-btt__arrows" aria-hidden="true"><span class="gk-btt__arrow">${UP}</span><span class="gk-btt__arrow gk-btt__arrow--next">${UP}</span></span>`;
  const fill = b.querySelector('.gk-btt__fill'), arrows = [...b.querySelectorAll('.gk-btt__arrow')];
  const host = o.container ? $$(o.container)[0] : null;
  if (host) host.append(b); else if (win) document.body.append(b); else box.after(b);
  const ac = new AbortController(), on = { signal: ac.signal, passive: true };
  let visible = false, progress = 0, raf = 0, trip = null, ro = null;

  const draw = () => {
    const name = o.label || W().label;
    b.className = `gk-btt gk-btt--${o.side === 'left' ? 'left' : 'right'}${o.size && SIZES[o.size] ? ` gk-btt--${esc(o.size)}` : ''}${o.variant && o.variant !== 'card' ? ` gk-btt--${esc(o.variant)}` : ''}${o.ring ? '' : ' gk-btt--no-ring'}${win ? ' gk-btt--fixed' : ' gk-btt--in'}${visible ? ' gk-is-shown' : ''}`;
    b.setAttribute('aria-label', name); b.title = name;
    b.style.setProperty('--gk-btt-b', `${+o.bottom || 0}px`);
    b.style.setProperty('--gk-btt-x', `${+o.inset || 0}px`);
  };
  /* keep the button over the box's corner (it is a sibling of the box, placed in the same positioned parent) */
  const place = () => {
    if (win) return;
    const p = b.offsetParent;
    if (!p) return;
    const pr = p.getBoundingClientRect(), tr = box.getBoundingClientRect();
    const sb = box.offsetWidth - box.clientWidth - (parseFloat(getComputedStyle(box).borderLeftWidth) || 0) - (parseFloat(getComputedStyle(box).borderRightWidth) || 0);   // the scrollbar
    const s = b.offsetWidth || SIZES[o.size] || 48;
    const top = tr.bottom - pr.top - p.clientTop + p.scrollTop - (+o.bottom || 0) - s;
    const left = o.side === 'left' ? tr.left - pr.left - p.clientLeft + p.scrollLeft + (+o.inset || 0) : tr.right - pr.left - p.clientLeft + p.scrollLeft - (+o.inset || 0) - s - Math.max(0, sb);
    b.style.top = `${Math.round(top)}px`; b.style.left = `${Math.round(left)}px`;
  };
  const read = () => {
    raf = 0;
    const top = win ? scrollY : box.scrollTop;
    const max = win ? document.documentElement.scrollHeight - innerHeight : box.scrollHeight - box.clientHeight;
    progress = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    fill.style.strokeDashoffset = String(1 - progress);
    if (!trip) { if (top > o.offset && !visible) show(); else if (top <= o.offset && visible) hide(); }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(read); };

  const show = () => {
    visible = true; place();
    b.classList.add('gk-is-shown'); b.removeAttribute('inert');
    g.killTweensOf(b);
    if (RM()) { g.set(b, { autoAlpha: 1, y: 0, scale: 1 }); return api; }
    g.fromTo(b, { autoAlpha: 0, y: 18, scale: 0.6 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(2.2)' });
    return api;
  };
  const hide = () => {
    visible = false;
    b.classList.remove('gk-is-shown');
    g.killTweensOf(b);
    const done = () => { if (!visible) b.setAttribute('inert', ''); };
    if (RM()) { g.set(b, { autoAlpha: 0 }); done(); return api; }
    g.to(b, { autoAlpha: 0, y: 14, scale: 0.7, duration: 0.26, ease: 'power2.in', onComplete: done });
    return api;
  };
  /* the arrow shoots up and out; a fresh one rises in from below */
  const launch = () => {
    if (RM()) return;
    const [a, n] = arrows;
    g.killTweensOf(arrows);
    g.timeline()
      .to(a, { yPercent: -130, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
      .fromTo(n, { yPercent: 130, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'back.out(2)' }, 0.18)
      .add(() => { g.set(a, { clearProps: 'all' }); g.set(n, { clearProps: 'all' }); });
  };
  const scroller = () => (win ? document.scrollingElement || document.documentElement : box);
  const jump = (y) => (win ? scrollTo({ top: y, behavior: 'instant' }) : box.scrollTo({ top: y, behavior: 'instant' }));
  const landFocus = () => {
    let f = o.focusTo ? $$(o.focusTo)[0] : win ? document.querySelector('main, [role="main"], h1') : box;
    if (!f) return;
    if (!f.matches('a[href], button, input, select, textarea, [tabindex]')) {
      f.setAttribute('tabindex', '-1');
      f.addEventListener('blur', () => f.removeAttribute('tabindex'), { once: true });
    }
    f.focus({ preventScroll: true });
  };
  const toTop = () => {
    const from = win ? scrollY : box.scrollTop, hadFocus = document.activeElement === b;
    trip?.kill(); trip = null;
    launch();
    const finish = () => {
      trip = null; stopListen.abort();
      read();
      if (hadFocus) landFocus();
      o.onTop?.(api);
    };
    const stopListen = new AbortController();
    if (RM() || from <= 0) { jump(0); finish(); return api; }
    const p = { y: from };
    trip = g.to(p, { y: 0, duration: Math.min(1.1, Math.max(0.45, from / 2600)), ease: 'power3.inOut', onUpdate: () => jump(p.y), onComplete: finish });
    hide();
    const cut = () => { if (trip) { trip.kill(); trip = null; stopListen.abort(); read(); } };
    const where = win ? window : box;
    ['wheel', 'touchstart', 'pointerdown'].forEach((t) => where.addEventListener(t, (e) => { if (!b.contains(e.target)) cut(); }, { signal: stopListen.signal, passive: true }));
    addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| $)/.test(e.key)) cut(); }, { signal: stopListen.signal });
    return api;
  };

  b.addEventListener('click', () => toTop(), { signal: ac.signal });
  (win ? window : box).addEventListener('scroll', queue, on);
  addEventListener('resize', () => { place(); queue(); }, on);
  if (!win && typeof ResizeObserver === 'function') { ro = new ResizeObserver(() => { place(); queue(); }); ro.observe(box); if (box.parentElement) ro.observe(box.parentElement); }
  const api = {
    get el() { return b; },
    get visible() { return visible; },
    get progress() { return progress; },
    show, hide, toTop,
    /** New options (side, bottom, inset, size, ring, variant, label, words, offset, focusTo, onTop). target and container stay. */
    update(next = {}) { Object.assign(o, next, { target: opts.target, container: opts.container }); draw(); place(); read(); return api; },
    destroy() {
      ac.abort(); cancelAnimationFrame(raf); trip?.kill(); trip = null; ro?.disconnect();
      g.killTweensOf([b, ...arrows]);
      b.remove();
    },
  };
  draw();
  g.set(b, { autoAlpha: 0 }); b.setAttribute('inert', '');
  read();
  return api;
};
