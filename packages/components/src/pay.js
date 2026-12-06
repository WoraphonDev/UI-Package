/* Pay button: the busy-state button (a .gk-btn that locks while it works, then says how it went) made for
   checkout. Press it and the label slides up and away, a thin card-reader slot opens in the middle, a small
   card swipes through it (the slot glows as it passes) and "Processing" slides in with three bouncing dots.
   Your onPay() runs meanwhile. When it resolves, the button turns green, "Paid" springs in with a tick that
   draws itself and the button gives a small happy bounce; after a few seconds it goes back to the start.
   When it fails (throws, rejects or returns false), the button turns red, shakes and offers "Try again".
   A polite live region says "Processing payment…", then "Payment complete" or the failure, and the button
   has aria-busy while it works. It never takes the focus away: while busy it is aria-disabled and ignores
   presses instead of being disabled. Under reduced motion the faces simply swap and nothing slides. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  label: 'Pay now', busy: 'Processing', done: 'Paid', retry: 'Try again',
  sayBusy: 'Processing payment…', sayDone: 'Payment complete', sayFail: (error) => 'Payment failed. Try again.',
};
const TICK = '<svg class="gk-pay__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/></svg>';

/**
 * payBtn({ label, variant, size, block, icon, words, cls, attrs }) → HTML string
 * label: 'Pay $49.00' (default words.label). variant: 'dark' (default) | 'primary'. size: 'lg' (default) | '' | 'sm'.
 * block: fill the row. icon: an icon name before the label ('card' by default, '' = none).
 */
export const payBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const variant = opts.variant ?? 'dark', size = opts.size ?? 'lg', ic = opts.icon ?? 'card';
  return `<button type="button" class="gk-btn${variant ? ` gk-btn--${esc(variant)}` : ''}${size ? ` gk-btn--${esc(size)}` : ''}${opts.block ? ' gk-btn--block' : ''} gk-pay${opts.cls ? ` ${esc(opts.cls)}` : ''}"${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<span class="gk-pay__face gk-pay__idle">${ic ? icon(ic) : ''}<span class="gk-pay__label">${esc(opts.label || W.label)}</span></span>`
    + `<span class="gk-pay__face gk-pay__busy" aria-hidden="true"><span>${esc(W.busy)}</span><span class="gk-pay__dots"><i></i><i></i><i></i></span></span>`
    + `<span class="gk-pay__face gk-pay__done" aria-hidden="true">${TICK}<span>${esc(W.done)}</span></span>`
    + `<span class="gk-pay__face gk-pay__fail" aria-hidden="true">${icon('alert')}<span>${esc(W.retry)}</span></span>`
    + '<span class="gk-pay__slot" aria-hidden="true"><i></i></span><span class="gk-pay__card" aria-hidden="true"></span>'
    + '</button>';
};

/**
 * const pay = payButton(el, {
 *   onPay: async (pay) => { … },   // resolve = paid; throw / reject / return false = failed
 *   label: 'Pay $49.00', variant: 'dark', size: 'lg', block: false, icon: 'card',   // when it builds the button
 *   card: true,                    // the card swiping through the slot
 *   minBusy: 1.4,                  // seconds "Processing" shows at least, so the swipe is seen
 *   back: 3,                       // seconds before it returns to the start after paying (0 = stays "Paid")
 *   words: { label, busy, done, retry, sayBusy, sayDone, sayFail(error) },
 *   onDone(result, pay), onFail(error, pay),
 * })
 * pay.state ('idle' | 'busy' | 'done' | 'failed') · pay.pay() · pay.reset() · pay.setLabel(text) · pay.destroy()
 *
 * el is a .gk-pay button from payBtn() or an empty element to build one in.
 */
export const payButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__pay) { Object.assign(el.__pay.opts, opts); return el.__pay; }
  let b = el, built = false;
  if (!el.matches('.gk-pay')) { el.innerHTML = payBtn(opts); b = el.firstElementChild; built = true; }
  const o = { onPay: null, card: true, minBusy: 1.4, back: 3, onDone: null, onFail: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const $ = (s) => b.querySelector(s);
  const faces = { idle: $('.gk-pay__idle'), busy: $('.gk-pay__busy'), done: $('.gk-pay__done'), failed: $('.gk-pay__fail') };
  const slot = $('.gk-pay__slot'), glow = $('.gk-pay__slot i'), card = $('.gk-pay__card'), tick = $('.gk-pay__tick path'), label = $('.gk-pay__label');
  const sr = document.createElement('span');
  sr.className = 'gk-pay__sr'; sr.setAttribute('role', 'status');
  b.after(sr);
  const say = (t) => { sr.textContent = ''; requestAnimationFrame(() => { sr.textContent = t; }); };
  const ac = new AbortController();
  let state = 'idle', shown = faces.idle, tl = null, backCall = null, run = 0;

  /** Slide the face that shows now up and away, and the next one in from below. */
  const swapTo = (next, t, at = 0, inAt = '>-0.02') => {
    const from = shown; shown = next;
    if (from === next) return;
    g.set(Object.values(faces).filter((f) => f !== from && f !== next), { autoAlpha: 0, yPercent: 0 });
    if (RM()) { g.set(from, { autoAlpha: 0, yPercent: 0 }); g.set(next, { autoAlpha: 1, yPercent: 0 }); return; }
    t.to(from, { yPercent: -70, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, at)
      .fromTo(next, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.38, ease: 'back.out(2)' }, inAt);
  };
  const fresh = () => { tl?.kill(); tl = g.timeline(); return tl; };
  const setBusy = (on) => {
    if (on) { b.setAttribute('aria-busy', 'true'); b.setAttribute('aria-disabled', 'true'); }
    else b.removeAttribute('aria-busy');
  };

  const api = {
    el: b, opts: o,
    get state() { return state; },
    /** Start paying, as if pressed. Resolves with true (paid) or false (failed). */
    async pay() {
      if (state === 'busy' || state === 'done') return false;
      const me = ++run;
      backCall?.kill();
      state = 'busy'; setBusy(true);
      b.classList.remove('gk-is-done', 'gk-is-failed'); b.classList.add('gk-is-busy'); b.classList.toggle('gk-is-still', RM());
      say(W.sayBusy);
      const w = b.offsetWidth, t = fresh();
      if (!RM() && api.opts.card) {
        t.fromTo(slot, { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: 0.2, ease: 'power2.out' }, 0.12)
          .fromTo(card, { x: -w / 2 - 30, rotation: -10, autoAlpha: 1 }, { x: w / 2 + 30, rotation: 5, duration: 0.8, ease: 'power2.inOut' }, 0.22)
          .fromTo(glow, { opacity: 0 }, { keyframes: { opacity: [0, 1, 1, 0] }, duration: 0.5, ease: 'none' }, 0.42)
          .to(slot, { scaleY: 0, duration: 0.2, ease: 'power2.in' }, 0.98)
          .set([slot, card], { autoAlpha: 0 });
        swapTo(faces.busy, t, 0, 0.95);   // the label leaves first; "Processing" comes after the swipe
      } else swapTo(faces.busy, t, 0);
      const wait = new Promise((r) => setTimeout(r, (+api.opts.minBusy || 0) * 1000));
      const intro = t.duration() ? new Promise((r) => t.eventCallback('onComplete', r)) : null;   // GSAP time: also right when the page's speed is changed
      const [res] = await Promise.allSettled([Promise.resolve().then(() => api.opts.onPay?.(api)), wait, intro]);
      if (me !== run || !b.isConnected) return false;
      const ok = res.status === 'fulfilled' && res.value !== false;
      return ok ? finish(res.value) : fail(res.status === 'rejected' ? res.reason : null);
    },
    /** Back to the start (the label you set). */
    reset() {
      run++; backCall?.kill();
      if (state === 'idle') return api;
      state = 'idle'; setBusy(false); b.removeAttribute('aria-disabled');
      b.classList.remove('gk-is-busy', 'gk-is-done', 'gk-is-failed');
      const t = fresh(); swapTo(faces.idle, t, 0);
      t.add(() => tick?.setAttribute('stroke-dashoffset', '1'));
      return api;
    },
    /** Change the label (for example a new total). */
    setLabel(text) { if (label) label.textContent = text; return api; },
    destroy() {
      run++; ac.abort(); tl?.kill(); backCall?.kill();
      g.killTweensOf([b, slot, glow, card, tick, ...Object.values(faces)].filter(Boolean));
      sr.remove(); delete b.__pay;
      if (built) { delete el.__pay; el.innerHTML = ''; }
    },
  };

  const finish = (result) => {
    state = 'done'; setBusy(false);
    b.classList.remove('gk-is-busy'); b.classList.add('gk-is-done');
    say(W.sayDone);
    const t = fresh();
    swapTo(faces.done, t, 0);
    if (RM()) tick?.setAttribute('stroke-dashoffset', '0');
    else {
      t.fromTo(tick, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.4, ease: 'power2.out' }, 0.3)
        .fromTo(b, { scale: 1 }, { keyframes: { scale: [1, 1.05, 1] }, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }, 0.2);
    }
    api.opts.onDone?.(result, api);
    if (+api.opts.back > 0) backCall = g.delayedCall(+api.opts.back, () => api.reset());
    return true;
  };
  const fail = (error) => {
    state = 'failed'; setBusy(false); b.removeAttribute('aria-disabled');
    b.classList.remove('gk-is-busy'); b.classList.add('gk-is-failed');
    say(typeof W.sayFail === 'function' ? W.sayFail(error) : W.sayFail);
    const t = fresh();
    swapTo(faces.failed, t, 0);
    if (!RM()) t.add(() => M.shake(b), 0.15);
    api.opts.onFail?.(error, api);
    return false;
  };

  b.addEventListener('click', () => { if (state !== 'busy' && state !== 'done') api.pay(); }, { signal: ac.signal });
  b.__pay = api;
  if (built) el.__pay = api;
  return api;
};
