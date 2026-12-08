/* Segmented progress: a row of short bars, one per step, like the bars on top of a story or a
   slide show ("Step 2 of 4"). Finished steps are full, the current one is filling, the ones after it
   are empty. The current bar fills either to the share you give it, or by itself over `duration`
   seconds like a story; then the next one starts (onStep) and after the last one it stops (onEnd).
   It can be paused and played, and a small pause button comes with timed playback so nobody is
   rushed. The optional "Step 2 of 4" label rolls its number when the step changes. With `jump`
   every bar is also a button: tap one (or use the arrow keys) to go to that step.
   For screen readers the bars are one role="progressbar" whose text says "Step 2 of 4"; it is
   updated when the step changes, not on every frame. With reduced motion the bars still fill over
   time (that is the information), but nothing rolls or springs. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, D, $$ } = M;
const WORDS = { step: 'Step {n} of {total}', label: 'Progress', steps: 'Steps', goTo: 'Go to step {n}', pause: 'Pause', play: 'Play' };
const say = (w, v = {}) => (typeof w === 'function' ? w(v) : String(w ?? '').replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m)));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * const sp = segProgress(el, {
 *   count: 4,                 // how many steps (or give `steps`)
 *   steps: ['Bike', 'Dates', 'Extras', 'Pay'],   // optional names: shown after the label and read out
 *   value: 1,                 // the current step (0-based), or { index: 1, fraction: 0.4 }
 *   duration: 0,              // seconds per step: > 0 fills by itself like stories (0 = you set the fraction)
 *   autoplay: true,           // with duration: start playing at once
 *   loop: false,              // with duration: after the last step start again
 *   jump: false,              // every bar is a button that goes to its step (arrow keys too)
 *   label: true,              // the "Step 2 of 4" line above the bars
 *   toggle: null,             // the pause / play button (default: shown when duration > 0)
 *   look: '',                 // '' | 'media' (white bars for on top of a photo or video)
 *   size: '',                 // '' | 'sm' | 'lg' (bar thickness)
 *   words: { step, label, steps, goTo, pause, play },   // strings with {n} / {total}, or functions
 *   onStep(index, sp),        // a new step started (by time, next(), prev() or a tap)
 *   onEnd(sp),                // the last step is full
 *   onChange({ index, fraction }),   // the step changed (not on every frame)
 * })
 * sp.value → { index, fraction } · sp.index · sp.playing · sp.ended
 * sp.set(index | { index, fraction }, { animate, silent }) · sp.next() · sp.prev() · sp.play() · sp.pause()
 * sp.update({ count, steps, duration, … }) · sp.el · sp.destroy()
 */
export const segProgress = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { count: 4, steps: null, value: 0, duration: 0, autoplay: true, loop: false, jump: false, label: true, toggle: null, look: '', size: '', words: null, onStep: null, onEnd: null, onChange: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let idx = 0, frac = 0, playing = false, ended = false, play = null, dead = false;
  let root, track, fills = [], hits = [], numEl, titleEl, btn;
  let ac = new AbortController();
  const total = () => Math.max(1, o.steps?.length || Math.round(+o.count) || 1);
  const timed = () => +o.duration > 0;
  const name = (i) => o.steps?.[i] ?? '';

  /* ---------- markup ---------- */
  const labelHTML = () => {
    const t = W.step;
    let line;
    if (typeof t === 'string' && t.includes('{n}')) {
      const [a, b] = t.split('{n}');
      line = `${esc(say(a, { total: total() }))}<span class="gk-sgp__n"><span>${idx + 1}</span></span>${esc(say(b, { total: total() }))}`;
    } else line = `<span class="gk-sgp__n"><span>${esc(say(t, { n: idx + 1, total: total() }))}</span></span>`;
    return `<span class="gk-sgp__label" aria-hidden="true">${line}<span class="gk-sgp__title">${name(idx) ? esc(name(idx)) : ''}</span></span>`;
  };
  const build = () => {
    const n = total(), withToggle = o.toggle ?? timed();
    const toggleHTML = () => `<button type="button" class="gk-sgp__toggle" aria-label="${esc(W.pause)}">${icon('pause')}${icon('play')}</button>`;
    el.innerHTML = `<div class="gk-sgp${!o.label && withToggle ? ' gk-sgp--inline' : ''}${o.look === 'media' ? ' gk-sgp--media' : ''}${o.size ? ` gk-sgp--${esc(o.size)}` : ''}${o.jump ? ' gk-sgp--jump' : ''}" style="--gk-sgp-n:${n}">`
      + (o.label ? `<div class="gk-sgp__top">${labelHTML()}${withToggle ? toggleHTML() : ''}</div>` : '')
      + '<div class="gk-sgp__bar">'
      + `<div class="gk-sgp__track" role="progressbar" aria-label="${esc(W.label)}" aria-valuemin="0" aria-valuemax="100">`
      + '<span class="gk-sgp__seg"><i class="gk-sgp__fill"></i></span>'.repeat(n) + '</div>'
      + (o.jump ? `<div class="gk-sgp__hits" role="group" aria-label="${esc(W.steps)}">${Array.from({ length: n }, (_, i) => `<button type="button" class="gk-sgp__hit" data-i="${i}" tabindex="-1" aria-label="${esc(say(W.goTo, { n: i + 1, total: n }))}${name(i) ? `: ${esc(name(i))}` : ''}"></button>`).join('')}</div>` : '')
      + '</div>' + (!o.label && withToggle ? toggleHTML() : '') + '</div>';
    root = el.firstElementChild;
    track = root.querySelector('.gk-sgp__track');
    fills = [...root.querySelectorAll('.gk-sgp__fill')];
    hits = [...root.querySelectorAll('.gk-sgp__hit')];
    numEl = root.querySelector('.gk-sgp__n'); titleEl = root.querySelector('.gk-sgp__title');
    btn = root.querySelector('.gk-sgp__toggle');
  };

  /* ---------- drawing ---------- */
  const target = (k) => (k < idx ? 1 : k === idx ? frac : 0);
  const paint = (animate) => {
    g.killTweensOf(fills);
    if (!animate || RM()) { fills.forEach((f, k) => g.set(f, { scaleX: target(k) })); return; }
    fills.forEach((f, k) => {
      const to = target(k), now = +g.getProperty(f, 'scaleX');
      if (Math.abs(to - now) < 0.001) return;
      g.to(f, { scaleX: to, duration: D(0.35), delay: D(Math.abs(k - idx) * 0.03), ease: 'power2.out' });
    });
  };
  const aria = () => {
    const n = total(), pct = Math.round(((idx + (ended ? 1 : frac)) / n) * 100);
    track.setAttribute('aria-valuenow', String(clamp(pct, 0, 100)));
    track.setAttribute('aria-valuetext', say(W.step, { n: idx + 1, total: n }) + (name(idx) ? `: ${name(idx)}` : ''));
    hits.forEach((h, k) => { h.tabIndex = k === idx ? 0 : -1; if (k === idx) h.setAttribute('aria-current', 'step'); else h.removeAttribute('aria-current'); });
    root.querySelectorAll('.gk-sgp__seg').forEach((s, k) => { s.classList.toggle('gk-is-done', k < idx || (ended && k === idx)); s.classList.toggle('gk-is-now', k === idx && !ended); });
  };
  let shown = -1;
  const relabel = (animate) => {
    if (!numEl || shown === idx) return;
    const up = idx > shown, inner = numEl.firstElementChild;
    const text = typeof W.step === 'string' && W.step.includes('{n}') ? String(idx + 1) : say(W.step, { n: idx + 1, total: total() });
    shown = idx;
    g.killTweensOf([inner, titleEl]);
    if (!animate || RM()) { inner.textContent = text; g.set(inner, { clearProps: 'all' }); if (titleEl) titleEl.textContent = name(idx); return; }
    const d = up ? -1 : 1;
    g.timeline()
      .to(inner, { yPercent: d * 100, opacity: 0, duration: 0.14, ease: 'power2.in' })
      .add(() => { inner.textContent = text; })
      .fromTo(inner, { yPercent: -d * 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'back.out(2)', clearProps: 'all' });
    if (titleEl && titleEl.textContent !== name(idx)) {
      g.timeline().to(titleEl, { opacity: 0, x: -d * 6, duration: 0.14, ease: 'power2.in' })
        .add(() => { titleEl.textContent = name(idx); })
        .fromTo(titleEl, { opacity: 0, x: d * 6 }, { opacity: 1, x: 0, duration: 0.26, ease: 'power2.out', clearProps: 'all' });
    }
  };
  const showToggle = () => {
    if (!btn) return;
    btn.setAttribute('aria-label', playing ? W.pause : W.play);
    root.classList.toggle('gk-is-paused', !playing);
  };

  /* ---------- timed playback ---------- */
  const stopRun = () => { play?.kill(); play = null; };
  const run = () => {
    stopRun();
    if (!timed() || !playing || ended || dead) return;
    const st = { f: frac }, f = fills[idx];
    g.killTweensOf(f);
    play = g.to(st, {
      f: 1, duration: +o.duration * (1 - frac), ease: 'none',
      onUpdate: () => { frac = st.f; g.set(f, { scaleX: frac }); },
      onComplete: () => { play = null; frac = 1; step(1, true); },
    });
  };
  const changed = () => o.onChange?.(api.value);
  /* go forward / back one step; `auto`: the timer did it */
  const step = (dir, auto = false) => {
    if (dir > 0 && idx >= total() - 1) {
      if (auto && o.loop) { goTo(0, true); return; }
      frac = 1; ended = true; playing = false; stopRun();
      paint(!auto); aria(); showToggle();
      o.onEnd?.(api);
      return;
    }
    goTo(clamp(idx + dir, 0, total() - 1), true);
  };
  const goTo = (n, loud) => {
    const moved = n !== idx;
    idx = n; frac = 0; ended = false;
    paint(true); aria(); relabel(true);
    if (moved && loud) { o.onStep?.(idx, api); changed(); }
    run();
  };

  /* ---------- events ---------- */
  const wire = () => {
    btn?.addEventListener('click', () => (playing ? api.pause() : api.play()), { signal: ac.signal });
    hits.forEach((h) => h.addEventListener('click', () => { if (+h.dataset.i !== idx || ended) goTo(+h.dataset.i, true); }, { signal: ac.signal }));
    root.querySelector('.gk-sgp__hits')?.addEventListener('keydown', (e) => {
      const n = total(), map = { ArrowRight: idx + 1, ArrowDown: idx + 1, ArrowLeft: idx - 1, ArrowUp: idx - 1, Home: 0, End: n - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      const to = clamp(map[e.key], 0, n - 1);
      if (to !== idx) goTo(to, true);
      hits[to]?.focus();
    }, { signal: ac.signal });
  };

  const read = (v) => (v && typeof v === 'object' ? { index: +v.index || 0, fraction: +v.fraction || 0 } : { index: +v || 0, fraction: 0 });
  const api = {
    get el() { return root; },
    get value() { return { index: idx, fraction: ended ? 1 : frac }; },
    get index() { return idx; },
    get playing() { return playing; },
    get ended() { return ended; },
    /** Go to a step (and how full the current bar is). Quiet unless { silent: false }. */
    set(v, { animate = true, silent = true } = {}) {
      const { index, fraction } = read(v), n = clamp(Math.round(index), 0, total() - 1), moved = n !== idx;
      stopRun();
      idx = n; frac = clamp(fraction, 0, 1); ended = frac >= 1 && n === total() - 1;
      paint(animate); aria(); relabel(animate);
      if (!silent && moved) { o.onStep?.(idx, api); changed(); }
      run();
      return api;
    },
    next() { step(1); return api; },
    prev() { if (ended) { ended = false; frac = 0; paint(true); aria(); run(); return api; } goTo(Math.max(0, idx - 1), true); return api; },
    play() {
      if (!timed()) return api;
      if (ended) { idx = 0; frac = 0; ended = false; paint(true); aria(); relabel(true); o.onStep?.(0, api); changed(); }
      playing = true; showToggle(); run();
      return api;
    },
    pause() { playing = false; stopRun(); showToggle(); return api; },
    /** New options in place. */
    update(next = {}) {
      Object.assign(o, next);
      W = { ...WORDS, ...o.words };
      if (['count', 'steps', 'jump', 'label', 'toggle', 'look', 'size', 'words'].some((k) => k in next)) {
        stopRun(); ac.abort(); ac = new AbortController();
        idx = clamp(idx, 0, total() - 1);
        shown = -1; build(); wire(); paint(false); aria(); relabel(false); showToggle();
      }
      if ('value' in next) api.set(next.value);
      else if ('duration' in next) { if (!timed()) { playing = false; stopRun(); } else if (o.autoplay && !ended) playing = true; showToggle(); run(); }
      return api;
    },
    destroy() {
      dead = true; stopRun(); ac.abort();
      g.killTweensOf([...fills, numEl?.firstElementChild, titleEl].filter(Boolean));
      el.innerHTML = '';
    },
  };
  const v0 = read(o.value);
  idx = clamp(Math.round(v0.index), 0, total() - 1); frac = clamp(v0.fraction, 0, 1);
  build(); wire();
  playing = timed() && o.autoplay !== false;
  paint(false); aria(); relabel(false); showToggle();
  if (!RM() && !timed()) fills.forEach((f, k) => g.from(f, { scaleX: 0, duration: 0.5, delay: 0.1 + k * 0.05, ease: 'power3.out' }));
  run();
  return api;
};
