/* Resend countdown: the "Resend code" button that sits under a one-time-code field. Press it (or start it
   counting straight away with startCounting) and it rests for a while: it says "Resend in 0:30", the digits
   roll down one second at a time and a thin line under the words drains from full to empty. When the time is
   up the words swap back to "Resend code" with a small pop and it can be pressed again.
   If your onResend() returns a promise, the button shows a little spinner and "Sending…" until it settles:
   when it resolves the countdown starts; when it fails (throws, rejects or returns false) the button shakes
   and is ready again at once. While it waits it is aria-disabled (it keeps the keyboard focus, unlike
   disabled), and a polite status next to it says when a new code can be asked for, so screen readers are not
   read the ticking digits. The time is worked out from the clock, so a phone that sleeps comes back right.
   With reduced motion the digits and words simply swap and the line steps once a second. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, D, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { speak } from './util.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const WORDS = localized('resendButton', {
  label: 'Resend code', wait: 'Resend in {time}', busy: 'Sending…', time: clock,
  sayWait: (s) => `You can ask for a new code in ${s} seconds.`, sayReady: 'You can ask for a new code now.',
  saySent: 'A new code is on its way.', sayFail: "Couldn't send the code. Try again.",
});
const SPIN = '<svg class="gk-resend__spin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" pathLength="1"/></svg>';
const chars = (t) => [...String(t)].map((ch) => `<span class="gk-resend__ch${/\d/.test(ch) ? ' gk-resend__ch--d' : ''}"><span>${esc(ch)}</span></span>`).join('');
const waitHTML = (W, s) => {
  const [a, b = ''] = String(W.wait).split('{time}');
  return `${a ? `<span>${esc(a)}</span>` : ''}<span class="gk-resend__time">${chars(W.time(s))}</span>${b ? `<span>${esc(b)}</span>` : ''}`;
};
const secs = (n, d = 30) => Math.max(0, Math.round(Number.isFinite(+n) ? +n : d));

/**
 * resendBtn({ label, seconds, startCounting, variant, size, icon, block, words, cls, attrs }) → HTML string
 * variant: 'link' (default: plain accent text) | '' (soft button) | 'ghost' | 'primary' | 'dark'. size: '' | 'sm' | 'lg'.
 * icon: an icon name before the label ('refresh'; '' = none). startCounting: it starts resting (data-start).
 */
export const resendBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const variant = opts.variant ?? 'link', ic = opts.icon ?? 'refresh', s = secs(opts.seconds);
  const cls = ['gk-btn', variant && variant !== 'link' ? `gk-btn--${esc(variant)}` : '', variant === 'link' ? 'gk-resend--link' : '',
    opts.size ? `gk-btn--${esc(opts.size)}` : '', opts.block ? 'gk-btn--block' : '', 'gk-resend', opts.cls ? esc(opts.cls) : ''].filter(Boolean).join(' ');
  return `<button type="button" class="${cls}" data-seconds="${s}"${opts.startCounting ? ' data-start' : ''}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<span class="gk-resend__face gk-resend__ready">${ic ? `<span class="gk-resend__icon">${icon(ic)}</span>` : ''}<span class="gk-resend__label">${esc(opts.label || W.label)}</span></span>`
    + `<span class="gk-resend__face gk-resend__wait" aria-hidden="true">${waitHTML(W, s)}</span>`
    + `<span class="gk-resend__face gk-resend__busy" aria-hidden="true">${SPIN}<span>${esc(W.busy)}</span></span>`
    + '<span class="gk-resend__bar" aria-hidden="true"></span></button>';
};

/**
 * const r = resendButton(el, {
 *   seconds: 30,              // how long it rests after each send
 *   startCounting: false,     // true = it starts resting (the first code was just sent)
 *   onResend: async (r) => { … },   // send a new code; resolve = sent (countdown starts), throw / reject / false = failed
 *   onReady(r),               // the wait is over
 *   onTick(remaining, r),     // every whole second while it waits
 *   label, variant: 'link', size: '', icon: 'refresh', block,   // when it builds the button
 *   words: { label, wait: 'Resend in {time}', busy, time(s), sayWait(s), sayReady, saySent, sayFail },
 * })
 * r.state ('ready' | 'busy' | 'counting') · r.remaining (whole seconds left) · r.start(seconds?) · r.reset()
 * r.resend() (as if pressed) · r.update(opts) · r.el · r.destroy()
 *
 * el is a .gk-resend button from resendBtn() or an empty element to build one in.
 * Calling it again on the same button returns the same handle with the new options merged in.
 */
export const resendButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__rs) { el.__rs.update(opts); return el.__rs; }
  let b = el, built = false;
  if (!el.matches('.gk-resend')) { el.innerHTML = resendBtn(opts); b = el.firstElementChild; built = true; }
  const o = { seconds: secs(b.dataset.seconds), startCounting: b.hasAttribute('data-start'), onResend: null, onReady: null, onTick: null, words: null, ...opts };
  const W = () => ({ ...WORDS, ...o.words });
  const $ = (s) => b.querySelector(s);
  const faces = { ready: $('.gk-resend__ready'), counting: $('.gk-resend__wait'), busy: $('.gk-resend__busy') };
  const bar = $('.gk-resend__bar');
  const sr = document.createElement('span');
  sr.className = 'gk-resend__sr'; sr.setAttribute('role', 'status'); sr.setAttribute('aria-live', 'polite');
  b.after(sr);
  const say = (t) => speak(sr, t);
  const ac = new AbortController();
  let state = 'ready', shown = faces.ready, end = 0, left = 0, timer = 0, barTween = null, run = 0;

  /* ---------- faces ---------- */
  const swapTo = (key, animate = true) => {
    const next = faces[key], from = shown;
    shown = next;
    Object.values(faces).forEach((f) => { if (f !== next && f !== from) { g.killTweensOf(f); g.set(f, { autoAlpha: 0, yPercent: 0 }); } });
    if (from === next) { g.set(next, { autoAlpha: 1 }); return; }
    g.killTweensOf([from, next]);
    if (!animate || RM()) { g.set(from, { autoAlpha: 0, yPercent: 0 }); g.set(next, { autoAlpha: 1, yPercent: 0 }); return; }
    const up = key !== 'ready';     // going to rest slides up; coming back drops in from above
    g.to(from, { yPercent: up ? -60 : 60, autoAlpha: 0, duration: 0.2, ease: 'power2.in' });
    g.fromTo(next, { yPercent: up ? 60 : -60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.34, delay: 0.08, ease: 'back.out(2)' });
  };
  /* the digits that changed roll down: the old one drops away, the new one comes from above */
  const roll = (s, animate) => {
    const box = faces.counting.querySelector('.gk-resend__time');
    if (!box) return;
    const t = [...String(W().time(s))], slots = [...box.children];
    if (slots.length !== t.length) { box.innerHTML = chars(t.join('')); return; }
    slots.forEach((slot, i) => {
      const cur = slot.lastElementChild;
      if (cur.textContent === t[i]) return;
      [...slot.children].slice(0, -1).forEach((x) => { g.killTweensOf(x); x.remove(); });
      const nx = document.createElement('span'); nx.textContent = t[i];
      slot.append(nx);
      if (!animate || RM()) { cur.remove(); return; }
      g.to(cur, { yPercent: 100, opacity: 0, duration: 0.26, ease: 'power2.in', onComplete: () => cur.remove() });
      g.fromTo(nx, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.36, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
    });
  };
  const setBar = (p) => { g.killTweensOf(bar); g.set(bar, { scaleX: p }); };
  const drainBar = (full) => {
    barTween?.kill();
    const p = full > 0 ? Math.max(0, (end - Date.now()) / (full * 1000)) : 0;
    if (RM()) { setBar(p); return; }
    g.set(bar, { scaleX: p });
    barTween = g.to(bar, { scaleX: 0, duration: Math.max(0, (end - Date.now()) / 1000), ease: 'none' });
  };
  let total = 0;
  /* the waiting words: from words when given, else the ones already in the markup (resendBtn's words) */
  const fillWait = (s) => {
    const t = faces.counting.querySelector('.gk-resend__time');
    if (o.words || !t) faces.counting.innerHTML = waitHTML(W(), s);
    else t.innerHTML = chars(W().time(s));
  };
  const tick = () => {
    const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (s === left) return;
    left = s;
    if (s > 0) {
      roll(s, true);
      if (RM()) setBar(total > 0 ? (end - Date.now()) / (total * 1000) : 0);
      api.opts.onTick?.(s, api);
    } else ready(true);
  };

  const ready = (animate) => {
    clearInterval(timer); timer = 0; barTween?.kill(); barTween = null;
    const was = state;
    state = 'ready'; left = 0;
    b.removeAttribute('aria-disabled'); b.removeAttribute('aria-busy');
    b.classList.remove('gk-is-counting', 'gk-is-busy');
    swapTo('ready', animate);
    g.killTweensOf(bar); g.to(bar, { autoAlpha: 0, duration: D(0.2), onComplete: () => g.set(bar, { scaleX: 1 }) });
    if (was === 'counting' && animate) {
      if (!RM()) g.fromTo(faces.ready, { scale: 0.86 }, { scale: 1, duration: 0.5, delay: 0.1, ease: 'back.out(3)', clearProps: 'scale' });
      say(W().sayReady);
      api.opts.onReady?.(api);
    }
  };
  const start = (seconds, { announce = true } = {}) => {
    run++;
    const s = secs(seconds ?? o.seconds, o.seconds);
    if (s <= 0) { ready(false); return api; }
    clearInterval(timer);
    total = s; end = Date.now() + s * 1000; left = s;
    state = 'counting';
    b.setAttribute('aria-disabled', 'true'); b.removeAttribute('aria-busy');
    b.classList.add('gk-is-counting'); b.classList.remove('gk-is-busy');
    fillWait(s);
    swapTo('counting');
    g.killTweensOf(bar); g.set(bar, { autoAlpha: 1, scaleX: 1 });
    drainBar(s);
    timer = setInterval(tick, 200);
    if (announce) say(W().sayWait(s));
    return api;
  };
  const resend = async () => {
    if (state !== 'ready') return false;
    const mine = ++run;
    let r;
    try { r = api.opts.onResend?.(api); } catch (err) { r = Promise.reject(err); }
    if (r && typeof r.then === 'function') {
      state = 'busy';
      b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-busy', 'true'); b.classList.add('gk-is-busy');
      swapTo('busy');
      let ok;
      try { ok = (await r) !== false; } catch { ok = false; }
      if (mine !== run || !b.isConnected) return ok;   // reset() / start() happened meanwhile
      if (!ok) { ready(false); M.shake(b); say(W().sayFail); return false; }
    } else if (r === false) { M.shake(b); return false; }
    start(o.seconds, { announce: false });
    say(`${W().saySent} ${W().sayWait(o.seconds)}`);
    return true;
  };

  const api = {
    el: b, opts: o,
    get state() { return state; },
    get remaining() { return state === 'counting' ? left : 0; },
    /** Start resting for seconds (default opts.seconds), e.g. right after the first code was sent. */
    start: (seconds) => start(seconds),
    /** Stop the wait (or a send that is still running) and make it ready at once. */
    reset() { run++; ready(false); return api; },
    /** Do what a press does (only when ready). Resolves to true when a code was sent. */
    resend,
    /** New options; words / seconds show from the next wait (a running wait keeps going). */
    update(next = {}) {
      Object.assign(o, next);
      if (next.label != null || next.words) { const l = b.querySelector('.gk-resend__label'); if (l) l.textContent = next.label || W().label; const bz = faces.busy.lastElementChild; if (bz) bz.textContent = W().busy; }
      if ((next.words || next.seconds != null) && state !== 'counting') faces.counting.innerHTML = waitHTML(W(), secs(o.seconds));
      return api;
    },
    destroy() {
      run++; ac.abort(); clearInterval(timer); barTween?.kill();
      g.killTweensOf([bar, ...Object.values(faces), ...b.querySelectorAll('.gk-resend__ch span')]);
      sr.remove();
      b.removeAttribute('aria-disabled'); b.removeAttribute('aria-busy'); b.classList.remove('gk-is-counting', 'gk-is-busy');
      delete b.__rs;
      if (built) { delete el.__rs; el.innerHTML = ''; }
    },
  };
  b.addEventListener('click', (e) => { if (state !== 'ready') { e.preventDefault(); return; } resend(); }, { signal: ac.signal });
  b.__rs = api;
  if (built) el.__rs = api;
  g.set([faces.counting, faces.busy], { autoAlpha: 0 }); g.set(bar, { autoAlpha: 0 });
  if (o.startCounting) start(o.seconds, { announce: false });
  return api;
};

/** Wires every .gk-resend button inside root (bindAll does this for you). Returns the handles. */
export const bindResends = (root = document) =>
  $$(root.matches?.('.gk-resend') ? [root] : $$('.gk-resend', root)).map((b) => b.__rs || resendButton(b));
