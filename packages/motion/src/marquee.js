/* Marquee: a strip of logos (or any items) that slides sideways forever. The list is copied as many
   times as it takes to fill the strip (the copies are hidden from screen readers and can't be
   tabbed into), and the track moves exactly one list-width before it starts over, so the loop has
   no seam. Hovering or focusing the strip slows it to a gentle stop instead of freezing it, and it
   picks up speed again when the pointer leaves. It also stops while the strip is off screen.
   With reduced motion nothing moves: the items sit in one row you can scroll by hand. */
import { g } from './core.js';
import { RM, D, $$ } from './util.js';

const WORDS = { pause: 'Pause scrolling', play: 'Play scrolling' };

/**
 * marquee(el, options) → { play(), pause(), toggle(), set(options), refresh(), destroy(), paused }
 *
 *   <div class="gk-marquee" aria-label="Our customers">
 *     <ul><li>Lumen</li><li>Orbitly</li>…</ul>
 *   </div>
 *   marquee('.gk-marquee', { speed: 50, direction: 'left' })
 *   marquee(row2, { direction: 'right', speed: 40, button: '#pause-logos' })
 *
 * Options:
 *   speed: 50              pixels per second
 *   direction: 'left'      'left' | 'right'
 *   pauseOnHover: true     hover or keyboard focus slows the strip to a stop
 *   gap: null              space between items (number = px, or any CSS length); default --gk-marquee-gap (40px)
 *   fade: true             soften the left and right edges
 *   button: null           a button (or selector) that pauses and plays; gets aria-pressed and a label,
 *                          and is hidden while nothing moves. One button may drive several strips.
 *   words: { pause, play } the button's label in another language
 * One element child is the list; several children are wrapped into one list for you.
 */
export const marquee = (el, opts = {}) => {
  el = $$(el)[0];
  const noop = { play() {}, pause() {}, toggle() {}, set() {}, refresh() {}, destroy() {}, paused: true };
  if (!el) return noop;
  let o = { speed: 50, direction: 'left', pauseOnHover: true, gap: null, fade: true, button: null, words: null, ...opts };
  const words = { ...WORDS, ...(o.words || {}) };
  const kids = [...el.childNodes];               // destroy() puts these very nodes back (not a copy)

  // destroy() puts back the class and the gap the element had before
  const hadClass = el.classList.contains('gk-marquee'), gap0 = el.style.getPropertyValue('--gk-marquee-gap');
  el.classList.add('gk-marquee');
  el.classList.toggle('gk-marquee--fade', !!o.fade);
  if (o.gap != null) el.style.setProperty('--gk-marquee-gap', typeof o.gap === 'number' ? `${o.gap}px` : o.gap);

  // the list, inside a track
  let list = el.children.length === 1 ? el.firstElementChild : null;
  if (!list) { list = document.createElement('div'); list.append(...el.childNodes); }
  const listClass = list.classList.contains('gk-marquee__list');
  list.classList.add('gk-marquee__list');
  const track = document.createElement('div');
  track.className = 'gk-marquee__track';
  track.append(list);
  el.replaceChildren(track);

  const st = { user: false, hover: false, focus: false, off: false };
  let tween = null, width = 0, raf = 0;

  const sync = () => {
    if (!tween) return;
    if (st.off) { tween.pause(); return; }
    tween.resume();
    const stop = st.user || (o.pauseOnHover && (st.hover || st.focus));
    if (st.user) { g.killTweensOf(tween); tween.timeScale(0); return; }  // a pause button stops at once
    g.to(tween, { timeScale: stop ? 0 : 1, duration: D(stop ? 0.6 : 0.9), ease: stop ? 'power2.out' : 'power2.in', overwrite: true });
  };

  const build = () => {
    raf = 0;
    const progress = tween ? tween.progress() : 0;
    tween?.kill(); tween = null;
    g.killTweensOf(track);
    track.querySelectorAll('.gk-marquee__list[data-copy]').forEach((c) => c.remove());
    g.set(track, { clearProps: 'transform' });
    width = list.getBoundingClientRect().width;
    const still = RM() || !width;
    el.classList.toggle('gk-is-static', still);
    if (btn) btn.hidden = still;                                  // nothing to pause
    // a strip you can scroll by hand gets keyboard focus when it overflows
    if (still && el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0; else el.removeAttribute('tabindex');
    if (still) return;
    const copies = Math.max(1, Math.ceil(el.clientWidth / width));
    for (let i = 0; i < copies; i++) {
      const c = list.cloneNode(true);
      c.dataset.copy = '';
      c.setAttribute('aria-hidden', 'true');
      c.inert = true;
      track.append(c);
    }
    const left = o.direction !== 'right';
    tween = g.fromTo(track, { x: left ? 0 : -width }, { x: left ? -width : 0, duration: width / Math.max(1, o.speed), ease: 'none', repeat: -1 });
    tween.progress(progress);
    tween.timeScale(st.user || (o.pauseOnHover && (st.hover || st.focus)) ? 0 : 1);
    if (st.off) tween.pause();
  };
  const later = () => { if (!raf) raf = requestAnimationFrame(build); };

  // events
  const enter = (e) => { if (e.pointerType !== 'touch') { st.hover = true; sync(); } };
  const leave = () => { st.hover = false; sync(); };
  const fin = () => { st.focus = true; sync(); };
  const fout = (e) => { if (!el.contains(e.relatedTarget)) { st.focus = false; sync(); } };
  el.addEventListener('pointerenter', enter);
  el.addEventListener('pointerleave', leave);
  el.addEventListener('focusin', fin);
  el.addEventListener('focusout', fout);
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(later) : null;
  ro?.observe(el); ro?.observe(list);
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => { st.off = !e.isIntersecting; sync(); }) : null;
  io?.observe(el);

  const btn = o.button ? $$(o.button)[0] : null;
  const label = () => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(st.user));
    btn.setAttribute('aria-label', st.user ? words.play : words.pause);
    btn.classList.toggle('gk-is-paused', st.user);
  };
  const setUser = (v) => { st.user = v; label(); sync(); };
  const onBtn = () => setUser(!st.user);
  btn?.addEventListener('click', onBtn);
  label();

  build();

  return {
    play: () => setUser(false),
    pause: () => setUser(true),
    toggle: () => setUser(!st.user),
    get paused() { return st.user; },
    /** Change speed, direction, gap or fade; the strip keeps its place. */
    set: (next = {}) => {
      o = { ...o, ...next };
      el.classList.toggle('gk-marquee--fade', !!o.fade);
      if (next.gap != null) el.style.setProperty('--gk-marquee-gap', typeof o.gap === 'number' ? `${o.gap}px` : o.gap);
      build();
    },
    /** Measure again (after you change the items). */
    refresh: build,
    destroy: () => {
      cancelAnimationFrame(raf);
      tween?.kill(); g.killTweensOf(track);
      ro?.disconnect(); io?.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusin', fin);
      el.removeEventListener('focusout', fout);
      btn?.removeEventListener('click', onBtn);
      if (btn) btn.hidden = false;
      el.classList.remove('gk-marquee--fade', 'gk-is-static');
      if (!hadClass) el.classList.remove('gk-marquee');
      if (gap0) el.style.setProperty('--gk-marquee-gap', gap0); else el.style.removeProperty('--gk-marquee-gap');
      el.removeAttribute('tabindex');
      if (!listClass) list.classList.remove('gk-marquee__list');
      el.replaceChildren(...kids);
    },
  };
};
