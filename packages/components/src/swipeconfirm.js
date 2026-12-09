/* Swipe to confirm: for a step that should be deliberate but quick (return a bike, end a rental, release a
   deposit). A long pill with a round handle at its left end. Drag the handle to the right end: a soft fill
   follows it and the words in the track fade and drift away as you go. Let go early and the handle springs
   back with a little wobble. Reach the end and it snaps home; if your onConfirm() returns a promise a spinner
   turns in the handle while it runs, then the whole track floods with colour, a tick draws itself in the
   handle and "Confirmed" rises in. If it fails (throws, rejects or returns false) the track shakes, says so
   for a moment and the handle springs back.
   Unlike hold-to-confirm (a button you keep pressed while time runs) this is about distance: nothing happens
   until the handle has travelled the whole way, so a stray tap or a scroll can never set it off.
   Keyboard: Tab to the handle (it is a role="slider"), then hold Space or Enter and it glides to the end (let
   go early and it springs back), or press → about five times (← goes back, Esc lets go). Left alone half-way
   it springs back after a moment. Screen readers hear the label, the progress in % and the result.
   With reduced motion the handle follows your finger but jumps back instead of springing, and nothing wobbles. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, speak } from './util.js';

const WORDS = localized('swipeConfirm', {
  label: 'Slide to confirm', busy: 'Confirming…', done: 'Confirmed', failed: "Couldn't confirm. Try again",
  hint: 'Drag the handle to the end. With a keyboard, hold Space or press the right arrow until it reaches the end.',
  value: (pct) => `${pct}%`,
});
const TONES = ['accent', 'good', 'bad', 'warn'];
const TICK = '<svg class="gk-swc__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>';
let uid = 0;

/**
 * const s = swipeConfirm(el, {
 *   label: 'Slide to confirm return',   // the words in the track and the handle's name (words.label)
 *   onConfirm: async (s) => { … },      // runs at the end; a promise shows the spinner; throw / reject / false = failed
 *   resetAfter: 0,                      // ms after "Confirmed" before it goes back by itself (0 = stays)
 *   threshold: 0.9,                     // let go past this share of the way and it finishes the trip
 *   tone: 'accent' | 'good' | 'bad' | 'warn',
 *   disabled: false,
 *   haptic: true,                       // small buzzes on phones that support it
 *   words: { label, busy, done, failed, hint, value(pct) },
 *   onCancel(progress, s),              // let go too early
 * })
 * s.state ('idle' | 'busy' | 'done') · s.progress (0–1) · s.confirm() · s.reset() · s.update(opts) · s.el · s.destroy()
 */
export const swipeConfirm = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__swc) return el.__swc.update(opts);
  const o = { label: '', onConfirm: null, onCancel: null, resetAfter: 0, threshold: 0.9, tone: 'accent', disabled: false, haptic: true, ...opts };
  const W = () => ({ ...WORDS, ...o.words });
  const label = () => o.label || W().label;
  const id = `gk-swc-${++uid}`;
  const tone = () => (TONES.includes(o.tone) ? o.tone : 'accent');

  el.innerHTML = `<div class="gk-swc gk-swc--${tone()}${o.disabled ? ' gk-is-disabled' : ''}${RM() ? ' gk-is-still' : ''}">`
    + '<span class="gk-swc__fill" aria-hidden="true"></span>'
    + `<span class="gk-swc__label" aria-hidden="true"><span class="gk-swc__text">${esc(label())}</span></span>`
    + `<span class="gk-swc__done" aria-hidden="true">${esc(W().done)}</span>`
    + `<span class="gk-swc__knob" role="slider" tabindex="${o.disabled ? -1 : 0}" aria-label="${esc(label())}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="${esc(W().value(0))}" aria-describedby="${id}"${o.disabled ? ' aria-disabled="true"' : ''}>`
    + `<span class="gk-swc__arrow">${icon('chevR')}</span><span class="gk-swc__spin"></span>${TICK}</span>`
    + `<span class="gk-swc__hint" id="${id}">${esc(W().hint)}</span><span class="gk-swc__sr" role="status" aria-live="polite"></span></div>`;
  const root = el.firstElementChild, $ = (s) => root.querySelector(s);
  const fill = $('.gk-swc__fill'), lab = $('.gk-swc__label'), text = $('.gk-swc__text'), doneEl = $('.gk-swc__done');
  const knob = $('.gk-swc__knob'), arrow = $('.gk-swc__arrow'), tick = $('.gk-swc__tick path'), hint = $('.gk-swc__hint'), sr = $('.gk-swc__sr');

  const st = { x: 0 };
  let aim = 0, max = 1, pad = 4, state = 'idle', run = null, drag = null, idleT = 0, backT = 0, msgT = 0, token = 0, holding = false, lastPct = -1;
  const say = (t) => speak(sr, t);
  const buzz = (p) => { if (o.haptic) navigator.vibrate?.(p); };
  const measure = () => {
    pad = parseFloat(getComputedStyle(root).paddingLeft) || 0;
    max = Math.max(1, root.clientWidth - knob.offsetWidth - pad * 2);
  };
  const prog = () => clamp(st.x / max, 0, 1);

  /* everything that follows the handle */
  const draw = () => {
    const x = st.x < 0 ? st.x * 0.35 : Math.min(st.x, max), p = prog();
    knob.style.transform = `translateX(${x.toFixed(2)}px)`;
    fill.style.width = `${(knob.offsetWidth + pad * 2 + Math.max(0, x)).toFixed(2)}px`;
    if (state === 'idle') {
      lab.style.opacity = String(Math.max(0, 1 - p * 1.7));
      lab.style.transform = `translateX(${(p * 28).toFixed(2)}px)`;
    }
    const pct = Math.round(p * 100);
    if (pct !== lastPct) { lastPct = pct; knob.setAttribute('aria-valuenow', String(pct)); if (state === 'idle') knob.setAttribute('aria-valuetext', W().value(pct)); }
  };
  const to = (x, duration, ease, then) => {
    run?.kill(); aim = x;
    if (!duration || RM()) { run = null; st.x = x; draw(); then?.(); return; }
    run = g.to(st, { x, duration, ease, onUpdate: draw, onComplete: () => { run = null; then?.(); } });
  };
  const springBack = () => {
    clearTimeout(idleT);
    const p = prog();
    if (p > 0.001) o.onCancel?.(p, api);
    to(0, 0.75, 'elastic.out(1, 0.55)');
  };

  /* the label shows a message for a moment, then the label again */
  const flashText = (t, ms) => {
    clearTimeout(msgT);
    text.textContent = t;
    if (!RM()) g.fromTo(text, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    if (ms) msgT = setTimeout(() => { if (state === 'idle') text.textContent = label(); }, ms);
  };

  const done = () => {
    state = 'done';
    root.classList.remove('gk-is-busy'); root.classList.add('gk-is-done'); root.removeAttribute('aria-busy');
    knob.setAttribute('aria-valuetext', W().done); knob.setAttribute('aria-disabled', 'true');
    say(W().done); buzz([12, 50, 18]);
    if (RM()) tick.setAttribute('stroke-dashoffset', '0');
    else {
      g.fromTo(tick, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.42, ease: 'power2.out', delay: 0.1 });
      g.fromTo(knob.querySelector('.gk-swc__tick'), { scale: 0.5 }, { scale: 1, duration: 0.5, ease: 'back.out(2.6)', clearProps: 'transform' });
      g.fromTo(doneEl, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.08, ease: 'back.out(2)', clearProps: 'transform,opacity' });
      g.fromTo(root, { scale: 1 }, { keyframes: { scale: [1, 1.025, 1] }, duration: 0.45, ease: 'power2.out', clearProps: 'scale' });
    }
    if (o.resetAfter > 0) backT = setTimeout(() => api.reset(), o.resetAfter);
  };
  const fail = () => {
    state = 'idle';
    root.classList.remove('gk-is-busy', 'gk-is-end'); root.removeAttribute('aria-busy');
    knob.setAttribute('aria-valuetext', W().failed);
    say(W().failed);
    M.shake(root);
    flashText(W().failed, 1800);
    to(0, 0.75, 'elastic.out(1, 0.55)');
  };

  /** Reaching the end: snap home, run onConfirm, then done or fail. */
  const finish = () => {
    if (state !== 'idle' || o.disabled) return;
    clearTimeout(idleT); holding = false; drag = null;
    state = 'busy';
    const my = ++token;
    root.classList.add('gk-is-end');
    to(max, 0.16, 'power3.out');
    lab.style.opacity = '0';
    buzz(8);
    let r;
    try { r = o.onConfirm?.(api); } catch (e) { r = Promise.reject(e); }
    if (r && typeof r.then === 'function') {
      root.classList.add('gk-is-busy'); root.setAttribute('aria-busy', 'true');
      knob.setAttribute('aria-valuetext', W().busy); say(W().busy);
      text.textContent = W().busy; lab.style.transform = '';
      if (RM()) lab.style.opacity = '1'; else g.to(lab, { opacity: 1, duration: 0.25, delay: 0.1 });
      Promise.resolve(r).then((v) => { if (my === token) (v === false ? fail() : done()); }, () => { if (my === token) fail(); });
    } else if (r === false) fail();
    else done();
  };

  /* ---------- pointer ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  knob.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || state !== 'idle' || o.disabled) return;
    e.preventDefault();
    run?.kill(); run = null; clearTimeout(idleT);
    measure();
    drag = { id: e.pointerId, from: e.clientX - st.x };
    try { knob.setPointerCapture(e.pointerId); } catch { /* fine */ }
    root.classList.add('gk-is-grab');
  }, on);
  knob.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    st.x = clamp(e.clientX - drag.from, 0, max);
    draw();
    if (st.x >= max - 0.5) { root.classList.remove('gk-is-grab'); finish(); }
  }, on);
  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null; root.classList.remove('gk-is-grab');
    if (state !== 'idle') return;
    if (prog() >= o.threshold && e.type === 'pointerup') finish(); else springBack();
  };
  knob.addEventListener('pointerup', up, on);
  knob.addEventListener('pointercancel', up, on);

  /* ---------- keyboard ---------- */
  const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => { if (state === 'idle' && !holding && !drag) springBack(); }, 2200); };
  knob.addEventListener('keydown', (e) => {
    if (state !== 'idle' || o.disabled) { if ([' ', 'Enter', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault(); return; }
    measure();
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (e.repeat || holding) return;
      holding = true; clearTimeout(idleT);
      root.classList.add('gk-is-grab');
      run?.kill();   // the glide keeps its pace under reduced motion too: it is the progress, not decoration
      run = g.to(st, { x: max, duration: 0.9 * (1 - prog()) + 0.05, ease: 'power1.in', onUpdate: draw, onComplete: () => { run = null; finish(); } });
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const x = Math.min(max, (run ? aim : st.x) + max * 0.2 + 0.5);   // from where the last press was heading
      if (x >= max - 0.5) to(max, 0.16, 'power2.out', finish); else { to(x, 0.22, 'power2.out'); idle(); }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      to(Math.max(0, (run ? aim : st.x) - max * 0.2), 0.22, 'power2.out'); idle();
    } else if (e.key === 'Home' || e.key === 'Escape') {
      if (st.x > 0) { e.preventDefault(); springBack(); }
    }
  }, on);
  knob.addEventListener('keyup', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && holding) {
      e.preventDefault(); holding = false; root.classList.remove('gk-is-grab');
      if (state === 'idle') springBack();
    }
  }, on);
  knob.addEventListener('blur', () => {
    if (holding) { holding = false; root.classList.remove('gk-is-grab'); }
    if (state === 'idle' && !drag && st.x > 0) springBack();
  }, on);

  /* keep the handle at the right place when the track changes width */
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { measure(); if (state !== 'idle') st.x = max; draw(); }) : null;
  ro?.observe(root);

  const api = {
    el: root, opts: o,
    get state() { return state; },
    get progress() { return state === 'idle' ? prog() : 1; },
    /** Finish straight away, as if dragged to the end (runs onConfirm). */
    confirm() { measure(); finish(); return api; },
    /** Back to the start: the colour drains and the handle slides home. */
    reset() {
      token++; clearTimeout(backT); clearTimeout(msgT); clearTimeout(idleT);
      holding = false; drag = null;
      state = 'idle';
      root.classList.remove('gk-is-done', 'gk-is-busy', 'gk-is-end', 'gk-is-grab'); root.removeAttribute('aria-busy');
      o.disabled ? knob.setAttribute('aria-disabled', 'true') : knob.removeAttribute('aria-disabled');
      tick.setAttribute('stroke-dashoffset', '1');
      g.killTweensOf([doneEl, lab, text]); g.set([doneEl, text], { clearProps: 'all' });
      text.textContent = label();
      lastPct = -1;
      to(0, 0.5, 'power3.inOut');   // the label fades back in as the handle slides home
      return api;
    },
    /** New options in place: label, words, tone, disabled, resetAfter, threshold, onConfirm … */
    update(next = {}) {
      Object.assign(o, next);
      const w = W();
      knob.setAttribute('aria-label', label());
      if (state === 'idle') text.textContent = label();
      doneEl.textContent = w.done; hint.textContent = w.hint;
      TONES.forEach((t) => root.classList.remove(`gk-swc--${t}`)); root.classList.add(`gk-swc--${tone()}`);
      root.classList.toggle('gk-is-disabled', !!o.disabled);
      root.classList.toggle('gk-is-still', RM());
      knob.tabIndex = o.disabled ? -1 : 0;
      if (o.disabled || state === 'done') knob.setAttribute('aria-disabled', 'true'); else knob.removeAttribute('aria-disabled');
      if (o.disabled && state === 'idle' && st.x > 0) to(0, 0.3, 'power2.out');
      return api;
    },
    destroy() {
      token++; ac.abort(); ro?.disconnect(); run?.kill();
      clearTimeout(idleT); clearTimeout(backT); clearTimeout(msgT);
      g.killTweensOf([st, root, lab, text, doneEl, tick, knob.querySelector('.gk-swc__tick')]);
      delete el.__swc; el.innerHTML = '';
    },
  };
  measure(); draw();
  el.__swc = api;
  return api;
};
