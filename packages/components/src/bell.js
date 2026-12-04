/* Notification bell: an on / off switch for notifications that shows its state with the bell itself.
   Turning it on fills the circle with colour and rings the bell: it swings from the top a few times,
   each swing smaller, the clapper following a beat later, and two small sound waves flash beside it.
   Turning it off draws a slash across the bell from corner to corner (a thin gap in the background colour
   cuts the bell where the slash crosses it). The small line under the label rolls to "On" / "Off".
   It is a real <button role="switch"> with aria-checked, named by its label; the state line is for the eyes
   (screen readers already hear "on" / "off"). If your onChange returns a promise that fails, it switches
   back and shakes. bellBtn() writes the HTML; bellSwitch() wires one up; bindAll(root) wires every
   .nbell inside root for you. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = { label: 'Notifications', on: 'On', off: 'Off' };
const TONES = { accent: 'var(--accent)', good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const toColor = (t) => (!t ? '' : TONES[t] || (HUES.includes(t) ? `var(--hue-${t})` : String(t)));
let uid = 0;

const SVG = (on) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<g class="nbell__waves"><path d="M3.6 6.2a8.6 8.6 0 0 0-1 4.3"/><path d="M20.4 6.2a8.6 8.6 0 0 1 1 4.3"/></g>'
  + '<g class="nbell__body"><path d="M6 9.5a6 6 0 1 1 12 0c0 5.6 2.4 7.2 2.4 7.2H3.6S6 15.1 6 9.5"/>'
  + '<path class="nbell__clap" d="M10 20.2a2.2 2.2 0 0 0 4 0"/></g>'
  + `<path class="nbell__halo" d="M4 3.5 20 19.5" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${on ? 1 : 0}"/>`
  + `<path class="nbell__slash" d="M4 3.5 20 19.5" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${on ? 1 : 0}"/></svg>`;

/**
 * bellBtn({ on, label, iconOnly, tone, words, cls, attrs }) → HTML string
 * label: the visible name (default words.label, "Notifications"). iconOnly: just the round bell (label
 * becomes its aria-label). tone: 'accent' | 'good' | a palette name | any CSS colour.
 */
export const bellBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words }, on = !!opts.on, label = opts.label || W.label;
  const id = `nbell-${++uid}`, c = toColor(opts.tone);
  return `<button type="button" class="nbell${opts.iconOnly ? ' nbell--icon' : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}" role="switch" aria-checked="${on}"`
    + (opts.iconOnly ? ` aria-label="${esc(label)}"` : ` aria-labelledby="${id}"`)
    + ` data-on-text="${esc(W.on)}" data-off-text="${esc(W.off)}"${c ? ` style="--nb-c:${esc(c)}"` : ''}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<span class="nbell__icon">${SVG(on)}</span>`
    + (opts.iconOnly ? '' : `<span class="nbell__text"><b class="nbell__label" id="${id}">${esc(label)}</b><small class="nbell__state" aria-hidden="true"><span>${esc(on ? W.on : W.off)}</span></small></span>`)
    + '</button>';
};

/**
 * const bell = bellSwitch(el, {
 *   on: false, label: 'Notifications', iconOnly: false, tone: '',
 *   words: { label, on, off },
 *   onChange(on, bell),            // return a promise: if it fails, the switch goes back
 * })
 * bell.on · bell.set(on, { silent, animate }) · bell.toggle() · bell.ring() · bell.destroy()
 *
 * el is a .nbell button from bellBtn() (its state is read from the markup) or an empty element to build one in.
 * Calling it again on the same button returns the same handle with the new options merged in.
 */
export const bellSwitch = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__nbell) { Object.assign(el.__nbell.opts, opts); return el.__nbell; }
  let b = el, built = false;
  if (!el.matches('.nbell')) { el.innerHTML = bellBtn(opts); b = el.firstElementChild; built = true; }
  const o = { onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const onText = b.dataset.onText || W.on, offText = b.dataset.offText || W.off;
  const $ = (s) => b.querySelector(s);
  const body = $('.nbell__body'), clap = $('.nbell__clap'), waves = [...b.querySelectorAll('.nbell__waves path')];
  const lines = [$('.nbell__halo'), $('.nbell__slash')], stateEl = $('.nbell__state > span');
  const ac = new AbortController();
  let on = b.getAttribute('aria-checked') === 'true';

  /** Ring the bell: big swing first, each one smaller, the clapper a beat behind. */
  const ring = () => {
    g.killTweensOf([body, clap, ...waves]);
    if (RM()) return g.timeline();
    const swing = [0, 22, -18, 12, -8, 4, 0];
    const tl = g.timeline();
    tl.to(body, { keyframes: { rotation: swing }, svgOrigin: '12 3.5', duration: 0.9, ease: 'power1.out' }, 0)
      .to(clap, { keyframes: { rotation: swing.map((r) => r * 0.6) }, svgOrigin: '12 3.5', duration: 0.9, ease: 'power1.out' }, 0.06);
    waves.forEach((w, i) => tl.fromTo(w, { opacity: 0, x: i ? -2 : 2 }, { keyframes: { opacity: [0, 1, 1, 0] }, x: 0, duration: 0.55, ease: 'power1.out' }, 0.05 + i * 0.08));
    return tl;
  };
  const draw = (animate) => {
    b.setAttribute('aria-checked', String(on));
    g.killTweensOf(lines);
    const off = on ? 1 : 0;
    if (!animate || RM()) lines.forEach((l) => l.setAttribute('stroke-dashoffset', String(off)));
    else g.to(lines, { attr: { 'stroke-dashoffset': off }, duration: on ? 0.2 : 0.38, ease: on ? 'power2.in' : 'power2.out', delay: on ? 0 : 0.05 });
    if (stateEl) {
      const t = on ? onText : offText;
      if (stateEl.textContent !== t) {
        stateEl.textContent = t;
        if (animate && !RM()) g.fromTo(stateEl, { yPercent: on ? 80 : -80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'back.out(2)', clearProps: 'all' });
      }
    }
    if (on && animate) ring();
    else if (!on) { g.killTweensOf([body, clap, ...waves]); g.set([body, clap], { rotation: 0, svgOrigin: '12 3.5' }); g.set(waves, { opacity: 0 }); }
  };

  const api = {
    el: b, opts: o,
    get on() { return on; },
    /** Switch it on or off. silent (default) skips onChange. */
    set(next, { silent = true, animate = true } = {}) {
      next = !!next;
      if (next === on) return api;
      on = next; draw(animate);
      if (!silent) changed();
      return api;
    },
    toggle() { return api.set(!on, { silent: false }); },
    /** Ring it again (for example when a new notification comes in). */
    ring,
    destroy() {
      ac.abort();
      g.killTweensOf([body, clap, stateEl, ...waves, ...lines].filter(Boolean));
      delete b.__nbell;
      if (built) { delete el.__nbell; el.innerHTML = ''; }
    },
  };
  const changed = () => {
    const was = on;
    let r;
    try { r = api.opts.onChange?.(on, api); } catch { r = Promise.reject(); }
    if (r && typeof r.then === 'function') {
      Promise.resolve(r).catch(() => {
        if (!b.isConnected || on !== was) return;
        on = !was; draw(false); M.shake(b);
      });
    }
  };
  b.addEventListener('click', () => api.toggle(), { signal: ac.signal });
  b.__nbell = api;
  if (built) el.__nbell = api;
  return api;
};

/** Wires every .nbell switch inside root (bindAll does this for you). Returns the handles. */
export const bindBells = (root = document) =>
  $$(root.matches?.('.nbell') ? [root] : $$('.nbell', root)).map((b) => b.__nbell || bellSwitch(b));
