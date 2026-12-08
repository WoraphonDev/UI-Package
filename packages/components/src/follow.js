/* Follow button: "Follow" → "Following" for a shop, a lender, a person or a topic. Off, it is a filled button
   with a +. Press it: the + spins away, a tick draws itself in its place, the word rolls up to "Following" and the
   button eases to its new width while it turns into a quiet outlined button. Point at (or Tab to) a button you
   already follow and it offers "Unfollow" in a warning colour, its tick turning into an ×; right after you
   pressed it, it waits until the pointer (or focus) has left before offering that, so it never says "Unfollow"
   straight after you followed. An optional count (followers) rolls up or down a digit at a time.
   If your onChange returns a promise that fails, the button goes back the way it was and gives a small shake.
   It is a real <button aria-pressed>; its name for screen readers stays "Follow …" and the state is in
   aria-pressed. followBtn() writes the HTML, followButton() wires one up, bindAll(root) wires every .gk-fol
   inside root. With reduced motion the words and icons swap at once and the count does not roll. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  follow: 'Follow', following: 'Following', unfollow: 'Unfollow',
  name: (who) => `Follow ${who}`, count: (n) => `${n} followers`,
};
/* words travel with the markup (data-words), so bindAll() and server-rendered HTML keep them; a function
   word is kept as a template with {n} where its one argument goes */
const packWords = (w) => (w ? esc(JSON.stringify(Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === 'function' ? { t: String(v('{n}')) } : v])))) : '');
const unpackWords = (s) => {
  try { return Object.fromEntries(Object.entries(JSON.parse(s || '{}')).map(([k, v]) => [k, v && typeof v === 'object' && 't' in v ? (n) => v.t.split('{n}').join(n) : v])); } catch { return {}; }
};
const VARIANTS = ['primary', 'dark', 'soft'];
const SIZES = ['sm', 'lg'];
const PLUS = '<svg class="gk-fol__plus" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
const TICK = '<svg class="gk-fol__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></svg>';

/**
 * followBtn({ following, count, name, size, variant, block, iconOnly, format, words, cls, attrs }) → HTML string
 * following: starts on. count: a number shows a rolling count after the word (leave it out for none).
 * name: who is followed, for screen readers ("Follow Chiang Mai Rentals"). size: '' | 'sm' | 'lg'.
 * variant: the look while off — 'primary' (default) | 'dark' | 'soft'. format(n): the count's text (default n.toLocaleString()).
 */
export const followBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const on = !!opts.following, hasCount = opts.count != null && opts.count !== '';
  const count = hasCount ? Math.max(0, Math.round(+opts.count || 0)) : null;
  const fmt = (n) => (opts.format ? String(opts.format(n)) : n.toLocaleString());
  const variant = VARIANTS.includes(opts.variant) ? opts.variant : 'primary';
  const srName = opts.name ? W.name(opts.name) : W.follow;
  return `<button type="button" class="gk-fol gk-fol--${variant}${SIZES.includes(opts.size) ? ` gk-fol--${opts.size}` : ''}${opts.block ? ' gk-fol--block' : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}"`
    + ` aria-pressed="${on}"${hasCount ? ` data-count="${count}"` : ''}${opts.name ? ` data-name="${esc(opts.name)}"` : ''}${opts.words ? ` data-words="${packWords(opts.words)}"` : ''}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<span class="gk-fol__icon" aria-hidden="true">${PLUS}${TICK}</span>`
    + `<span class="gk-fol__sr">${esc(srName)}</span>`
    + `<span class="gk-fol__label" aria-hidden="true"><span>${esc(on ? W.following : W.follow)}</span></span>`
    + (hasCount ? `<span class="gk-fol__count"><span class="gk-fol__sr">, ${esc(W.count(fmt(count)))}</span><span class="gk-fol__num" aria-hidden="true">${esc(fmt(count))}</span></span>` : '')
    + '</button>';
};

/**
 * const f = followButton(el, {
 *   following: false, count: 1280, name: 'Chiang Mai Rentals',
 *   size: '' | 'sm' | 'lg', variant: 'primary' | 'dark' | 'soft', block: false,
 *   format: (n) => n.toLocaleString(),
 *   words: { follow, following, unfollow, name(who), count(n) },
 *   onChange(following, count, f),   // return a promise: if it fails, the button goes back and shakes
 * })
 * f.following · f.count · f.set(on, { silent, animate }) · f.toggle() · f.setCount(n) · f.update(opts) · f.el · f.destroy()
 *
 * el is a .gk-fol button from followBtn() (its state is read from the markup) or an empty element to build one in.
 * Calling it again on the same button returns the same handle with the new options applied.
 */
export const followButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__fol) return el.__fol.update(opts);
  let b = el, built = false;
  if (!el.matches('.gk-fol')) { el.innerHTML = followBtn(opts); b = el.firstElementChild; built = true; }
  const o = { onChange: null, format: null, ...opts };
  const marked = unpackWords(b.dataset.words);
  const W = () => ({ ...WORDS, ...marked, ...o.words });
  const fmt = (n) => (o.format ? String(o.format(n)) : n.toLocaleString());
  const $ = (s) => b.querySelector(s);
  const box = $('.gk-fol__label'), plus = $('.gk-fol__plus'), tick = $('.gk-fol__tick'), tickPath = $('.gk-fol__tick path');
  const ac = new AbortController(), on = { signal: ac.signal };
  let following = b.getAttribute('aria-pressed') === 'true';
  let count = b.dataset.count != null ? Math.max(0, +b.dataset.count || 0) : null;
  let fresh = false, warn = false, odoReady = false;
  const numEl = () => $('.gk-fol__num'), countSr = () => $('.gk-fol__count .gk-fol__sr');

  /* the word rolls to the new one and the box eases to its width (like the copy button) */
  const roll = (text, up = true, animate = true) => {
    const old = box.lastElementChild;
    if (old && old.textContent === text && !old.classList.contains('gk-fol__old')) return;
    g.killTweensOf([box, ...box.children]);
    [...box.children].filter((c) => c !== old).forEach((c) => c.remove());
    if (!animate || RM() || !old) { box.innerHTML = `<span>${esc(text)}</span>`; g.set(box, { clearProps: 'width' }); return; }
    g.set(old, { clearProps: 'all' });
    const w0 = box.offsetWidth;
    const next = document.createElement('span'); next.textContent = text;
    box.append(next);
    old.classList.add('gk-fol__old');
    const w1 = next.offsetWidth, d = up ? 1 : -1;
    g.fromTo(box, { width: w0 }, { width: w1, duration: 0.38, ease: 'power3.out', clearProps: 'width' });
    g.to(old, { yPercent: -100 * d, opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: () => old.remove() });
    g.fromTo(next, { yPercent: 100 * d, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, delay: 0.05, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  };
  const wordNow = () => (!following ? W().follow : warn ? W().unfollow : W().following);
  const showWarn = (v, animate = true) => {
    v = v && following && !fresh;
    if (v === warn) return;
    warn = v;
    b.classList.toggle('gk-is-warn', warn);
    roll(wordNow(), !warn, animate);
  };

  const icons = (animate) => {
    g.killTweensOf([plus, tick, tickPath]);
    g.set([plus, tick], { clearProps: 'transform,opacity' });
    if (!animate || RM()) { tickPath.setAttribute('stroke-dashoffset', following ? '0' : '1'); return; }
    if (following) {
      g.fromTo(plus, { rotation: 0, scale: 1, opacity: 1 }, { rotation: 90, scale: 0.3, opacity: 0, duration: 0.25, ease: 'power2.in', clearProps: 'transform,opacity' });
      g.fromTo(tickPath, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.4, delay: 0.12, ease: 'power2.out' });
      g.fromTo(b, { scale: 0.96 }, { keyframes: { scale: [0.96, 1.04, 1] }, duration: 0.45, ease: 'power2.out', clearProps: 'scale' });
    } else {
      tickPath.setAttribute('stroke-dashoffset', '1');
      g.fromTo(plus, { rotation: -90, scale: 0.3, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(2.4)', clearProps: 'transform,opacity' });
    }
  };
  const rollCount = (animate) => {
    const n = numEl();
    if (count == null || !n) return;
    b.dataset.count = String(count);
    const sr = countSr(); if (sr) sr.textContent = `, ${W().count(fmt(count))}`;
    const tl = M.odometer(n, count, { format: fmt, duration: 0.55, stagger: 0.05 });
    if (!odoReady || !animate) tl.progress(1);
    odoReady = true;
  };
  rollCount(false);

  const draw = (animate) => {
    b.setAttribute('aria-pressed', String(following));
    warn = false; b.classList.remove('gk-is-warn');
    roll(wordNow(), following, animate);
    icons(animate);
    rollCount(animate);
  };

  const api = {
    el: b, opts: o,
    get following() { return following; },
    get count() { return count; },
    /** Turn it on or off (the count moves ±1 like a click). silent (true) skips onChange. */
    set(v, { silent = true, animate = true } = {}) {
      v = !!v;
      if (v === following) return api;
      following = v;
      if (count != null) count = Math.max(0, count + (v ? 1 : -1));
      fresh = v && (b.matches(':hover') || document.activeElement === b);
      draw(animate);
      if (!silent) changed();
      return api;
    },
    toggle() { return api.set(!following, { silent: false }); },
    /** Set the count (rolls up or down to it). */
    setCount(n, animate = true) {
      if (count == null || !numEl()) return api;
      count = Math.max(0, Math.round(+n || 0));
      rollCount(animate);
      return api;
    },
    /** New options in place: following, count, name, size, variant, block, words, format. */
    update(next = {}) {
      Object.assign(o, next);
      const w = W();
      if ('variant' in next) { VARIANTS.forEach((x) => b.classList.remove(`gk-fol--${x}`)); b.classList.add(`gk-fol--${VARIANTS.includes(o.variant) ? o.variant : 'primary'}`); }
      if ('size' in next) SIZES.forEach((x) => b.classList.toggle(`gk-fol--${x}`, o.size === x));
      if ('block' in next) b.classList.toggle('gk-fol--block', !!o.block);
      if ('name' in next || 'words' in next) { const nm = o.name ?? b.dataset.name; b.querySelector(':scope > .gk-fol__sr').textContent = nm ? w.name(nm) : w.follow; }
      if ('following' in next) api.set(next.following, { animate: false });
      if ('count' in next && next.count != null) api.setCount(next.count, false);
      if ('words' in next || 'format' in next) { roll(wordNow(), true, false); if (count != null) { M.odometer.clear(numEl()); odoReady = false; rollCount(false); } }
      return api;
    },
    destroy() {
      ac.abort();
      g.killTweensOf([b, box, ...box.children, plus, tick, tickPath]);
      const n = numEl(); if (n) M.odometer.clear(n);
      b.classList.remove('gk-is-warn');
      delete b.__fol;
      if (built) { delete el.__fol; el.innerHTML = ''; }
    },
  };
  const changed = () => {
    const was = following, wasCount = count;
    let r;
    try { r = o.onChange?.(following, count, api); } catch { r = Promise.reject(); }
    if (r && typeof r.then === 'function') {
      Promise.resolve(r).catch(() => {
        if (!b.isConnected || following !== was) return;   // already changed again: leave it
        following = !was; count = wasCount == null ? null : Math.max(0, wasCount + (was ? -1 : 1));
        fresh = false;
        draw(true);
        M.shake(b);
      });
    }
  };

  b.addEventListener('click', () => api.toggle(), on);
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showWarn(true); }, on);
  b.addEventListener('pointerleave', () => { fresh = false; showWarn(false); }, on);
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) showWarn(true); }, on);
  b.addEventListener('blur', () => { fresh = false; showWarn(false); }, on);
  tickPath.setAttribute('stroke-dashoffset', following ? '0' : '1');
  b.__fol = api;
  if (built) el.__fol = api;
  return api;
};

/** Wires every .gk-fol button inside root (bindAll does this for you). Returns the handles. */
export const bindFollows = (root = document) =>
  $$(root.matches?.('.gk-fol') ? [root] : $$('.gk-fol', root)).map((b) => b.__fol || followButton(b));
