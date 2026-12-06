/* Like & bookmark: an on / off icon button that celebrates when it turns on. Three looks share one API:
   - heart (Like): the heart pops in from small with a little overshoot, a ring bursts out and thins away,
     and eight dots fly out in a circle (two colours, a random twist each time).
   - star: the same pop and burst with a star.
   - bookmark (Save): the ribbon fills with colour from the top, dips down a little and throws four sparks
     up and out. It can say "Save" / "Saved".
   An optional count rolls up (or down when the like is taken back). Turning it off is quiet: a small dip.
   It is a real <button> with aria-pressed. If your onChange returns a promise that fails (the server said
   no), the button goes back to how it was and gives a small shake. likeBtn() writes the HTML; likeButton()
   wires one up; bindAll(root) wires every .gk-lk button inside root for you. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = { like: 'Like', star: 'Star', save: 'Save', saved: 'Saved', withCount: (label, count) => `${label}, ${count}` };

/* the outline shapes (24 × 24) */
const SHAPES = {
  heart: 'M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z',
  star: 'm12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z',
  bookmark: 'M6.5 4.6c0-.9.7-1.6 1.6-1.6h7.8c.9 0 1.6.7 1.6 1.6V21L12 17.2 6.5 21z',
};
const KINDS = Object.keys(SHAPES);
const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const toColor = (t) => (!t ? '' : TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : String(t)));
const kindOf = (k) => (KINDS.includes(k) ? k : 'heart');
const defaults = (kind, W) => (kind === 'bookmark' ? [W.save, W.saved] : [kind === 'star' ? W.star : W.like, '']);
const svg = (kind) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${SHAPES[kind]}"/></svg>`;

/**
 * likeBtn({ kind, pressed, count, label, onLabel, iconOnly, size, tone, format, words, cls, attrs }) → HTML string
 * kind: 'heart' (default) | 'star' | 'bookmark'. count: a number shows a rolling count (null = none).
 * label / onLabel: the text (onLabel replaces it while on, e.g. Save → Saved). size: '' | 'sm' | 'lg'.
 * iconOnly: a round icon button (the label becomes its aria-label). tone: 'accent' | 'rose' | any CSS colour.
 */
export const likeBtn = (opts = {}) => {
  const kind = kindOf(opts.kind), W = { ...WORDS, ...opts.words };
  const [l0, on0] = defaults(kind, W);
  const label = opts.label ?? l0, onLabel = opts.onLabel ?? on0;
  const pressed = !!opts.pressed, hasCount = opts.count != null && opts.count !== '';
  const count = hasCount ? Math.max(0, Math.round(+opts.count || 0)) : null;
  const fmt = (n) => (opts.format ? String(opts.format(n)) : n.toLocaleString());
  const c = toColor(opts.tone);
  const swap = !opts.iconOnly && onLabel && onLabel !== label;
  const name = opts.iconOnly ? ` aria-label="${esc(hasCount ? W.withCount(label, fmt(count)) : label)}"` : '';
  const bits = '<i></i>'.repeat(kind === 'bookmark' ? 4 : 8);
  return `<button type="button" class="gk-lk gk-lk--${kind}${opts.iconOnly ? ' gk-lk--icon' : ''}${opts.size ? ` gk-lk--${esc(opts.size)}` : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}"`
    + ` aria-pressed="${pressed}" data-kind="${kind}" data-label="${esc(label)}"${onLabel ? ` data-on-label="${esc(onLabel)}"` : ''}${hasCount ? ` data-count="${count}"` : ''}`
    + `${c ? ` style="--gk-lk-c:${esc(c)}"` : ''}${name}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<span class="gk-lk__icon" aria-hidden="true">${kind === 'bookmark' ? '' : '<span class="gk-lk__ring"></span>'}<span class="gk-lk__bits">${bits}</span>`
    + `<span class="gk-lk__glyph"><span class="gk-lk__line">${svg(kind)}</span><span class="gk-lk__solid">${svg(kind)}</span></span></span>`
    + (opts.iconOnly ? '' : `${swap ? `<span class="gk-lk__sr">${esc(label)}</span>` : ''}<span class="gk-lk__label"${swap ? ' aria-hidden="true"' : ''}>${esc(pressed && swap ? onLabel : label)}</span>`
      + (hasCount ? `<span class="gk-lk__count"><span class="gk-lk__num">${esc(fmt(count))}</span></span>` : ''))
    + '</button>';
};

/**
 * const like = likeButton(el, {
 *   kind: 'heart' | 'star' | 'bookmark',
 *   pressed: false, count: 128,          // count: null = no number
 *   label: 'Like', onLabel: '',          // bookmark defaults: 'Save' / 'Saved'
 *   iconOnly: false, size: '', tone: '',
 *   format: (n) => n.toLocaleString(),
 *   words: { like, star, save, saved, withCount },
 *   onChange(pressed, count, like),      // return a promise: if it fails, the button goes back
 * })
 * like.pressed · like.count · like.set(pressed, { silent }) · like.toggle() · like.setCount(n) · like.destroy()
 *
 * el is a .gk-lk button from likeBtn() (its state is read from the markup) or an empty element to build one in.
 * Calling it again on the same button returns the same handle with the new options merged in.
 */
export const likeButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__lk) { Object.assign(el.__lk.opts, opts); return el.__lk; }
  let b = el, built = false;
  if (!el.matches('.gk-lk')) { el.innerHTML = likeBtn(opts); b = el.firstElementChild; built = true; }
  const o = { onChange: null, format: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const kind = kindOf(b.dataset.kind || o.kind);
  const label = b.dataset.label ?? defaults(kind, W)[0], onLabel = b.dataset.onLabel || '';
  const icon = b.querySelector('.gk-lk__icon'), glyph = b.querySelector('.gk-lk__glyph'), solid = b.querySelector('.gk-lk__solid');
  const ring = b.querySelector('.gk-lk__ring'), bits = [...b.querySelectorAll('.gk-lk__bits i')];
  const labelEl = b.querySelector('.gk-lk__label'), num = b.querySelector('.gk-lk__num');
  const iconOnly = b.classList.contains('gk-lk--icon');
  const ac = new AbortController();
  let pressed = b.getAttribute('aria-pressed') === 'true';
  let count = b.dataset.count != null ? Math.max(0, +b.dataset.count || 0) : null;
  const fmt = (n) => (api.opts.format ? String(api.opts.format(n)) : n.toLocaleString());

  /* ---------- the little shows ---------- */
  const burst = () => {
    const s = icon.offsetWidth || 20, tl = g.timeline();
    tl.fromTo(glyph, { scale: 0.2 }, { scale: 1, duration: 0.55, ease: 'back.out(2.8)', clearProps: 'transform' }, 0);
    if (ring) {
      const d = s + 16;
      tl.fromTo(ring, { scale: 0.2, opacity: 1, borderWidth: d / 2 }, { scale: 1.15, borderWidth: 0, duration: 0.45, ease: 'power2.out' }, 0)
        .set(ring, { opacity: 0 });
    }
    const twist = Math.random() * 40 - 20;
    bits.forEach((dot, i) => {
      const a = ((i * 360) / bits.length + twist) * (Math.PI / 180);
      const r0 = s * 0.45, r1 = s * (i % 2 ? 1 : 1.25);
      tl.fromTo(dot, { x: Math.sin(a) * r0, y: -Math.cos(a) * r0, scale: 1, opacity: 1 },
        { x: Math.sin(a) * r1, y: -Math.cos(a) * r1, scale: 0.3, opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.12);
    });
    return tl;
  };
  const fill = () => {
    const s = icon.offsetWidth || 20, tl = g.timeline();
    tl.fromTo(solid, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, ease: 'power2.inOut', clearProps: 'clipPath' }, 0)
      .to(glyph, { keyframes: { y: [0, s * 0.18, 0], scaleY: [1, 1.12, 1] }, transformOrigin: '50% 0%', duration: 0.55, ease: 'power1.out', clearProps: 'transform' }, 0.2);
    [-55, -20, 20, 55].forEach((deg, i) => {
      const a = deg * (Math.PI / 180), x0 = (i < 2 ? -1 : 1) * s * (i % 3 ? 0.18 : 0.42);
      tl.fromTo(bits[i], { x: x0, y: 0, rotation: deg, scaleY: 1, opacity: 1 },
        { x: x0 + Math.sin(a) * s * 0.55, y: -Math.cos(a) * s * 0.55, scaleY: 0.3, opacity: 0, duration: 0.5, ease: 'power2.out' }, 0.3);
    });
    return tl;
  };
  const quiet = () => {
    const tl = g.timeline();
    tl.fromTo(glyph, { scale: 1 }, { keyframes: { scale: [1, 0.75, 1] }, duration: 0.35, ease: 'power1.inOut', clearProps: 'transform' }, 0);
    if (kind === 'bookmark' && !pressed) tl.fromTo(solid, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.25, ease: 'power2.in', clearProps: 'clipPath' }, 0);
    return tl;
  };
  const roll = (n, up, animate) => {
    if (!num) return;
    g.killTweensOf(num);
    const t = fmt(n);
    if (!animate || RM()) { num.textContent = t; g.set(num, { clearProps: 'all' }); return; }
    const d = up ? -1 : 1;
    g.timeline()
      .to(num, { yPercent: d * 100, opacity: 0, duration: 0.16, ease: 'power2.in' })
      .add(() => { num.textContent = t; })
      .fromTo(num, { yPercent: -d * 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'back.out(2.2)', clearProps: 'all' });
  };
  const relabel = (animate) => {
    if (!labelEl || !onLabel || onLabel === label) return;
    const t = pressed ? onLabel : label;
    if (labelEl.textContent === t) return;
    labelEl.textContent = t;
    if (animate && !RM()) g.fromTo(labelEl, { y: pressed ? 6 : -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out', clearProps: 'all' });
  };
  const draw = (animate, up, cheer = true) => {
    b.setAttribute('aria-pressed', String(pressed));
    if (count != null) b.dataset.count = String(count);
    if (iconOnly) b.setAttribute('aria-label', count != null ? W.withCount(label, fmt(count)) : label);
    relabel(animate);
    g.killTweensOf([glyph, solid, ring, ...bits].filter(Boolean));
    g.set([glyph, solid, ring, ...bits].filter(Boolean), { clearProps: 'all' });
    if (animate && !RM()) (pressed && cheer ? (kind === 'bookmark' ? fill() : burst()) : quiet());
    if (count != null) roll(count, up, animate);
  };

  const api = {
    el: b, opts: o,
    get pressed() { return pressed; },
    get count() { return count; },
    /** Turn it on or off (counts ±1 like a click). silent: true skips onChange. */
    set(on, { silent = true, animate = true } = {}) {
      on = !!on;
      if (on === pressed) return api;
      pressed = on;
      if (count != null) count = Math.max(0, count + (on ? 1 : -1));
      draw(animate, on);
      if (!silent) changed();
      return api;
    },
    toggle() { return api.set(!pressed, { silent: false }); },
    /** Set the number (rolls up or down to it). */
    setCount(n, animate = true) {
      if (count == null || !num) return api;
      const next = Math.max(0, Math.round(+n || 0)), up = next > count;
      count = next; b.dataset.count = String(count);
      if (iconOnly) b.setAttribute('aria-label', W.withCount(label, fmt(count)));
      roll(count, up, animate);
      return api;
    },
    destroy() {
      ac.abort();
      g.killTweensOf([glyph, solid, ring, num, labelEl, ...bits].filter(Boolean));
      delete b.__lk;
      if (built) { delete el.__lk; el.innerHTML = ''; }
    },
  };
  const changed = () => {
    const was = pressed, wasCount = count;
    let r;
    try { r = api.opts.onChange?.(pressed, count, api); } catch { r = Promise.reject(); }
    if (r && typeof r.then === 'function') {
      Promise.resolve(r).catch(() => {
        if (!b.isConnected || pressed !== was) return;   // already changed again: leave it
        pressed = !was; count = wasCount == null ? null : Math.max(0, wasCount + (was ? -1 : 1));
        draw(true, !was, false);   // back without the celebration
        M.shake(b);
      });
    }
  };
  b.addEventListener('click', () => api.toggle(), { signal: ac.signal });
  b.__lk = api;
  if (built) el.__lk = api;
  return api;
};

/** Wires every .gk-lk button inside root (bindAll does this for you). Returns the handles. */
export const bindLikes = (root = document) =>
  $$(root.matches?.('.gk-lk') ? [root] : $$('.gk-lk', root)).map((b) => b.__lk || likeButton(b));
