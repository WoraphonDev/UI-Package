/* Hold to confirm: for actions that should not happen by accident (delete, end, pay, sign out).
   Press and hold: colour floods the button from the left (the label turns white where it has
   passed), the button sinks in a little and the icon starts to tremble harder as it nears the end.
   Let go too early and the colour drains away, the button gives a small shake and says "Hold to
   confirm" for a moment. Hold to the end and it bursts: a ring flies out, the icon turns into a
   tick that draws itself and the label changes. The 'ring' look draws the progress as a circle
   round a round icon button instead. Space or Enter held down works the same. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const TICK = '<svg class="gk-hold__tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>';
const RING = '<svg class="gk-hold__ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="gk-hold__track" cx="50" cy="50" r="47" pathLength="1"/><circle class="gk-hold__arc" cx="50" cy="50" r="47" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>';
const TONES = new Set(['accent', 'bad', 'good', 'warn']);

/**
 * const h = holdConfirm(button, {
 *   duration: 1.2,           // seconds to hold
 *   look: 'fill' | 'ring',   // colour floods the button, or a circle fills round it (round icon buttons)
 *   tone: 'bad' | 'accent' | 'good' | 'warn',
 *   hint: 'Hold to confirm', // shown for a moment after letting go too early ('' = none)
 *   done: 'Done',            // the label afterwards
 *   back: 0,                 // seconds until it resets by itself (0 = stays done until h.reset())
 *   haptic: true,            // small buzzes on phones that support it
 *   onConfirm(button, h), onCancel(button, h, progress)
 * })
 * Use onConfirm instead of a click listener: a normal click does nothing on its own.
 * h.progress · h.state ('idle' | 'holding' | 'done') · h.confirm() · h.reset() · h.destroy()
 */
export const holdConfirm = (btn, opts = {}) => {
  btn = $$(btn)[0];
  if (!btn) return null;
  if (btn.__hold) { Object.assign(btn.__hold.opts, opts); return btn.__hold; }
  const o = { duration: 1.2, look: 'fill', tone: 'bad', hint: 'Hold to confirm', done: 'Done', back: 0, haptic: true, onConfirm: null, onCancel: null, ...opts };
  const ring = o.look === 'ring';

  const label0 = btn.querySelector(':scope > span')?.textContent ?? '';
  const icon0 = btn.querySelector(':scope > svg')?.outerHTML ?? '';
  const aria0 = btn.getAttribute('aria-label');
  btn.classList.add('gk-hold', `gk-hold--${ring ? 'ring' : 'fill'}`, `gk-hold--${TONES.has(o.tone) ? o.tone : 'bad'}`);

  // the coloured copy of the button's face that floods in (fill look), or the circle (ring look)
  let fill = null;
  if (ring) btn.insertAdjacentHTML('beforeend', RING);
  else { fill = document.createElement('span'); fill.className = 'gk-hold__fill'; fill.setAttribute('aria-hidden', 'true'); fill.innerHTML = `<span class="gk-hold__face">${btn.innerHTML}</span>`; btn.append(fill); }
  const arc = btn.querySelector(':scope > .gk-hold__ring .gk-hold__arc');
  const sr = document.createElement('span'); sr.className = 'gk-hold__sr'; sr.setAttribute('role', 'status'); btn.append(sr);
  if (o.hint && !btn.title) { btn.dataset.holdTitle = '1'; btn.title = o.hint; }

  const faces = () => [btn, fill?.firstChild].filter(Boolean);
  const icons = () => faces().map((f) => f.querySelector(':scope > svg:not(.gk-hold__ring)')).filter(Boolean);
  const labels = () => faces().map((f) => f.querySelector(':scope > span:not(.gk-hold__fill):not(.gk-hold__sr)')).filter(Boolean);

  const p = { v: 0 };
  let state = 'idle', run = null, hintT = null, backT = null, pid = null;
  const draw = () => {
    const v = p.v;
    if (fill) fill.style.clipPath = `inset(0 ${(100 - v * 100).toFixed(2)}% 0 0)`;
    if (arc) arc.setAttribute('stroke-dashoffset', String(1 - v));
    if (!RM() && state === 'holding') {                    // the icon trembles harder as it nears the end
      const a = v * v * 1.8;
      icons().forEach((i) => g.set(i, { x: (Math.random() - 0.5) * 2 * a, y: (Math.random() - 0.5) * 2 * a, rotation: (Math.random() - 0.5) * a * 4 }));
    }
  };
  /** The tick on a face goes back to the original icon (or away, if there was none). */
  const untick = (f) => { const t = f.querySelector(':scope > .gk-hold__tick'); if (t) { if (icon0) { const x = document.createElement('template'); x.innerHTML = icon0; t.replaceWith(x.content.firstElementChild); } else t.remove(); } };
  const settleIcons = () => icons().forEach((i) => g.to(i, { x: 0, y: 0, rotation: 0, duration: 0.2, overwrite: true }));

  /** Change the label on both faces; the button glides to its new width. */
  const setLabel = (t) => {
    const ls = labels(); if (!ls.length || ls[0].textContent === t) return;
    const w0 = btn.offsetWidth; btn.style.width = '';
    ls.forEach((l) => { l.textContent = t; });
    const w1 = btn.offsetWidth;
    if (!RM() && Math.abs(w1 - w0) > 1) g.fromTo(btn, { width: w0 }, { width: w1, duration: 0.3, ease: 'power3.out', clearProps: 'width' });
    if (!RM()) g.fromTo(ls, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
  const buzz = (pattern) => { if (o.haptic) navigator.vibrate?.(pattern); };

  const start = () => {
    if (state === 'done' || state === 'holding' || btn.disabled) return;
    hintT?.kill(); state = 'holding';
    if (labels()[0]?.textContent !== label0) setLabel(label0);
    run?.kill();
    run = g.to(p, { v: 1, duration: o.duration * (1 - p.v), ease: 'none', onUpdate: draw, onComplete: () => api.confirm() });
    if (!RM()) g.to(btn, { scale: 0.965, duration: 0.18, ease: 'power2.out' });
    buzz(6);
  };
  const stop = () => {
    if (state !== 'holding') return;
    state = 'idle'; run?.kill();
    const left = p.v;
    if (!RM()) { g.to(btn, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' }); settleIcons(); }
    run = g.to(p, { v: 0, duration: RM() ? 0 : 0.18 + left * 0.3, ease: 'power2.out', onUpdate: draw });
    if (!RM()) g.fromTo(btn, { x: 0 }, { keyframes: { x: [0, -4, 3, -2, 0] }, duration: 0.32, ease: 'power2.out', clearProps: 'x' });
    if (o.hint) {
      setLabel(o.hint); sr.textContent = o.hint;
      hintT = g.delayedCall(1.4, () => { if (state === 'idle') setLabel(label0); });
    }
    o.onCancel?.(btn, api, left);
  };

  const api = {
    el: btn, opts: o,
    get progress() { return p.v; },
    get state() { return state; },
    /** Finish straight away (also what holding to the end does). */
    confirm() {
      if (state === 'done') return api;
      state = 'done'; run?.kill(); hintT?.kill(); p.v = 1; draw();
      btn.classList.add('gk-is-done'); btn.setAttribute('aria-disabled', 'true');
      if (aria0) btn.setAttribute('aria-label', o.done);
      // the icon becomes a tick that draws itself
      faces().forEach((f) => { const i = f.querySelector(':scope > svg:not(.gk-hold__ring)'); const t = document.createElement('template'); t.innerHTML = TICK; const tick = t.content.firstElementChild; i ? i.replaceWith(tick) : f.prepend(tick); });
      const paths = faces().map((f) => f.querySelector(':scope > .gk-hold__tick path'));
      setLabel(o.done); sr.textContent = o.done; buzz([12, 50, 18]);
      if (RM()) paths.forEach((x) => x.setAttribute('stroke-dashoffset', '0'));
      else {
        g.to(paths, { attr: { 'stroke-dashoffset': 0 }, duration: 0.4, ease: 'power2.out', delay: 0.08 });
        g.fromTo(btn, { scale: 0.96 }, { keyframes: { scale: [0.96, 1.06, 1] }, duration: 0.5, ease: 'power2.out', clearProps: 'scale' });
        const burst = document.createElement('span'); burst.className = 'gk-hold__burst'; burst.setAttribute('aria-hidden', 'true'); btn.append(burst);
        g.fromTo(burst, { scale: 1, opacity: 0.55 }, { scale: ring ? 1.7 : 1.25, opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: () => burst.remove() });
      }
      o.onConfirm?.(btn, api);
      if (o.back > 0) backT = g.delayedCall(o.back, () => api.reset());
      return api;
    },
    /** Back to the start: the colour drains, the icon and label come back. */
    reset() {
      backT?.kill(); hintT?.kill(); run?.kill();
      state = 'idle'; btn.classList.remove('gk-is-done'); btn.removeAttribute('aria-disabled');
      if (aria0) btn.setAttribute('aria-label', aria0);
      faces().forEach(untick);
      setLabel(label0); sr.textContent = '';
      if (RM()) { p.v = 0; draw(); } else run = g.to(p, { v: 0, duration: 0.4, ease: 'power2.inOut', onUpdate: draw });
      return api;
    },
    destroy() {
      backT?.kill(); hintT?.kill(); run?.kill(); ac.abort();
      // put back what a confirm or a hint changed: the tick becomes the icon again, the label and aria come back
      g.killTweensOf([btn, ...icons(), ...labels()]); g.set([btn, ...icons(), ...labels()], { clearProps: 'transform,opacity,width' });
      untick(btn); btn.querySelector(':scope > .gk-hold__burst')?.remove();
      const lb = labels()[0]; if (lb && lb.textContent !== label0) lb.textContent = label0;
      btn.removeAttribute('aria-disabled'); if (aria0) btn.setAttribute('aria-label', aria0);
      fill?.remove(); btn.querySelector(':scope > .gk-hold__ring')?.remove(); sr.remove();
      if (btn.dataset.holdTitle) { btn.removeAttribute('title'); delete btn.dataset.holdTitle; }
      btn.classList.remove('gk-hold', 'gk-hold--ring', 'gk-hold--fill', 'gk-is-done', ...[...TONES].map((t) => `gk-hold--${t}`));
      delete btn.__hold;
    },
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  btn.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    pid = e.pointerId; try { btn.setPointerCapture(pid); } catch { /* fine */ }
    start();
  }, on);
  const end = (e) => { if (e.pointerId === pid) { pid = null; stop(); } };
  btn.addEventListener('pointerup', end, on);
  btn.addEventListener('pointercancel', end, on);
  btn.addEventListener('pointermove', (e) => {   // sliding the finger off the button lets go
    if (e.pointerId !== pid || state !== 'holding') return;
    const r = btn.getBoundingClientRect(), m = 16;
    if (e.clientX < r.left - m || e.clientX > r.right + m || e.clientY < r.top - m || e.clientY > r.bottom + m) { pid = null; stop(); }
  }, on);
  btn.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault(); if (!e.repeat) start();
  }, on);
  btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } }, on);
  btn.addEventListener('blur', stop, on);
  btn.addEventListener('contextmenu', (e) => e.preventDefault(), on);
  btn.addEventListener('click', (e) => { if (state !== 'done') e.preventDefault(); }, on);

  draw();
  btn.__hold = api;
  return api;
};
