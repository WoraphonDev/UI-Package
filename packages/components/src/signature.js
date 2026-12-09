/* Signature pad: sign with a finger, a pen or the mouse. The line gets thinner when you move fast
   and thicker when you slow down (or press harder with a pen), like ink. The "Sign here" hint fades
   out with the first stroke. Undo lifts the last stroke off, Clear dissolves the whole signature,
   and replay() draws it again stroke by stroke at the speed it was signed. Export it as a PNG
   (trimmed, any background) or an SVG, or save the strokes as JSON and load them back. */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, speak, takeOver, own } from './util.js';

const WORDS = localized('signaturePad', { label: 'Signature', hint: 'Sign here', undo: 'Undo last stroke', clear: 'Clear signature', signed: 'Signed', empty: 'Not signed yet', cleared: 'Signature cleared' });

/**
 * const sig = signaturePad(el, {
 *   color: 'currentColor' (follows the text colour, so it works in dark mode) | '#1f3a93',
 *   width: [1.2, 3.6],       // thinnest and thickest line in px
 *   pressure: true,          // fast = thin, slow or pressed hard = thick (false: one even width)
 *   guide: true,             // the line and × to sign on
 *   tools: true,             // undo and clear buttons in the corner
 *   readOnly: false,         // show a signature that can't be changed
 *   words: { label, hint, undo, clear, … },
 *   onChange(isEmpty, sig), onEnd(sig)          // after every change / after each stroke
 * })
 * sig.isEmpty · sig.undo() · sig.clear() · sig.replay() · sig.toJSON() · sig.fromJSON(data, { animate })
 * sig.toImage({ type: 'image/png', background: '#fff', color: '#14161c', trim: true, scale: 2 }) → data URL
 * sig.toSVG({ color }) → '<svg …>' · sig.destroy()
 * Shape: --gk-sig-ratio (3 / 1) on the pad or a parent.
 */
export const signaturePad = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const W = { ...WORDS, ...opts.words };
  const o = { color: 'currentColor', width: [1.2, 3.6], pressure: true, guide: true, tools: true, readOnly: false, ...opts };
  const [wMin, wMax] = o.width;

  el.innerHTML = `<div class="gk-sig${o.readOnly ? ' gk-is-readonly' : ''}">`
    + `<canvas class="gk-sig__pad" role="img" aria-label="${esc(W.label)}: ${esc(W.empty)}"></canvas><canvas class="gk-sig__fx" aria-hidden="true"></canvas>`
    + (o.guide ? `<div class="gk-sig__guide" aria-hidden="true"><span class="gk-sig__x">×</span><i></i><span class="gk-sig__hint">${esc(W.hint)}</span></div>` : '')
    + (o.tools && !o.readOnly ? `<div class="gk-sig__tools"><button type="button" class="gk-sig__tool" data-t="undo" aria-label="${esc(W.undo)}" title="${esc(W.undo)}" disabled>${icon('refresh')}</button><button type="button" class="gk-sig__tool" data-t="clear" aria-label="${esc(W.clear)}" title="${esc(W.clear)}" disabled>${icon('close')}</button></div>` : '')
    + '<span class="gk-sig__sr" role="status"></span></div>';
  const root = el.firstElementChild, pad = root.querySelector('.gk-sig__pad'), fx = root.querySelector('.gk-sig__fx');
  const ctx = pad.getContext('2d'), fctx = fx.getContext('2d');

  /** Strokes are kept as points in a 1000-wide space, so the signature scales with the pad. */
  let strokes = [], cur = null, box = { w: 1, h: 1 }, dpr = 1, replaying = null;
  const k = () => box.w / 1000;
  const ink = () => (o.color === 'currentColor' ? getComputedStyle(root).color : o.color);

  const size = () => {
    const r = pad.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(3, window.devicePixelRatio || 1); box = { w: r.width, h: r.height };
    [pad, fx].forEach((c) => { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
    redraw();
  };

  /** Draw one stroke (or its first n points) onto a canvas context, in CSS px. */
  const paint = (c, s, scale, color, n = s.pts.length) => {
    const p = s.pts, m = Math.min(n, p.length); if (!m) return;
    c.fillStyle = c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
    if (m === 1) { c.beginPath(); c.arc(p[0].x * scale, p[0].y * scale, (p[0].w * scale) * 0.75, 0, Math.PI * 2); c.fill(); return; }   // a dot (a tap), a little bolder than the line
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    for (let i = 1; i < m; i++) {                    // smooth curves through the midpoints, each with its own width
      const a = p[i - 1], b = p[i], m0 = i > 1 ? mid(p[i - 2], a) : a, m1 = mid(a, b);
      c.beginPath(); c.lineWidth = ((a.w + b.w) / 2) * scale;
      c.moveTo(m0.x * scale, m0.y * scale); c.quadraticCurveTo(a.x * scale, a.y * scale, m1.x * scale, m1.y * scale); c.stroke();
    }
    if (m === p.length) {                             // the last half-step to the end of the stroke
      const a = p[m - 2], b = p[m - 1], m1 = mid(a, b);
      c.beginPath(); c.lineWidth = b.w * scale; c.moveTo(m1.x * scale, m1.y * scale); c.lineTo(b.x * scale, b.y * scale); c.stroke();
    }
  };
  const redraw = () => { ctx.clearRect(0, 0, box.w, box.h); const color = ink(); strokes.forEach((s) => paint(ctx, s, k(), color)); };

  const say = (t) => speak(root.querySelector('.gk-sig__sr'), t);
  const changed = () => {
    const empty = !strokes.length;
    root.classList.toggle('gk-is-signed', !empty);
    pad.setAttribute('aria-label', `${W.label}: ${empty ? W.empty : W.signed}`);
    root.querySelectorAll('.gk-sig__tool').forEach((b) => { b.disabled = empty; });
    o.onChange?.(empty, api);
  };

  /* ---------- drawing ---------- */
  const at = (e) => { const r = pad.getBoundingClientRect(); return { x: (e.clientX - r.left) / k(), y: (e.clientY - r.top) / k() }; };
  const widthFor = (e, last, pt, t) => {
    if (!o.pressure) return (wMin + wMax) / 2;
    if (e.pointerType === 'pen' && e.pressure > 0) return wMin + (wMax - wMin) * e.pressure;
    if (!last) return (wMin + wMax) / 2;
    const v = Math.hypot(pt.x - last.x, pt.y - last.y) * k() / Math.max(1, t - last.t);   // CSS px per ms
    const target = clamp(wMax - v * (wMax - wMin) * 0.9, wMin, wMax);
    const was = last.w * k();                                                             // stored widths are in the 1000-wide space
    return was + (target - was) * 0.35;                                                   // ease towards it, no sudden jumps
  };
  const add = (e) => {
    const pt = at(e), last = cur.pts[cur.pts.length - 1], t = e.timeStamp || performance.now();
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) * k() < 1.2) return;
    const w = widthFor(e, last, pt, t) / k();                                             // stored in the 1000-wide space
    cur.pts.push({ x: pt.x, y: pt.y, t, w });
    const n = cur.pts.length;
    if (n >= 2) paint(ctx, { pts: cur.pts.slice(Math.max(0, n - 3)) }, k(), ink(), n >= 3 ? 3 : 2);   // just the newest piece
  };

  let pid = null;
  const ac = new AbortController(), on = { signal: ac.signal };
  pad.addEventListener('pointerdown', (e) => {
    if (o.readOnly || replaying || e.button > 0) return;
    e.preventDefault(); pid = e.pointerId; try { pad.setPointerCapture(pid); } catch { /* fine */ }
    cur = { pts: [] }; strokes.push(cur); add(e);
    if (strokes.length === 1) root.classList.add('gk-is-signed');
  }, on);
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid || !cur) return;
    const all = e.getCoalescedEvents?.();          // the in-between points the screen sampled (can be empty)
    (all?.length ? all : [e]).forEach(add);
  }, on);
  const finish = (e) => {
    if (e.pointerId !== pid || !cur) return;
    pid = null;
    redraw();                                       // finishes the stroke's tail (and draws a dot for a tap)
    cur = null; changed(); say(W.signed); o.onEnd?.(api);
  };
  pad.addEventListener('pointerup', finish, on);
  pad.addEventListener('pointercancel', finish, on);
  root.addEventListener('click', (e) => { const t = e.target.closest('.gk-sig__tool'); if (t) (t.dataset.t === 'undo' ? api.undo() : api.clear()); }, on);

  const ro = new ResizeObserver(() => size());
  ro.observe(pad);
  // the ink follows the text colour: draw again when the theme changes
  const mo = o.color === 'currentColor' ? new MutationObserver(() => requestAnimationFrame(redraw)) : null;
  mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

  /** Fade something drawn on the effects layer away (used by undo and clear). */
  const lift = (draw, { y = -6, duration = 0.45 } = {}) => {
    fctx.clearRect(0, 0, box.w, box.h); draw(fctx);
    g.killTweensOf(fx);
    g.fromTo(fx, { opacity: 1, y: 0, scaleY: 1 }, { opacity: 0, y, scaleY: 0.97, duration, ease: 'power2.in', transformOrigin: '50% 60%', onComplete: () => { fctx.clearRect(0, 0, box.w, box.h); g.set(fx, { clearProps: 'all' }); } });
  };

  const api = {
    el: root, opts: o,
    get isEmpty() { return !strokes.length; },
    /** Take the last stroke off; it lifts away. */
    undo() {
      if (!strokes.length || replaying) return api;
      const s = strokes.pop(); redraw(); changed(); say(strokes.length ? W.signed : W.empty);
      if (!RM()) lift((c) => paint(c, s, k(), ink()), { y: -4, duration: 0.35 });
      return api;
    },
    /** Clear everything; the signature dissolves upwards. */
    clear() {
      replaying?.kill(); replaying = null;
      if (!strokes.length) return api;
      const old = strokes; strokes = []; redraw(); changed(); say(W.cleared);
      if (!RM()) lift((c) => old.forEach((s) => paint(c, s, k(), ink())), { y: -10, duration: 0.5 });
      return api;
    },
    /** Draw the signature again, stroke by stroke, at the speed it was signed (at most ~2.5 s). */
    replay() {
      if (!strokes.length) return Promise.resolve(api);
      replaying?.kill();
      if (RM()) { redraw(); return Promise.resolve(api); }
      const all = strokes.map((s) => ({ s, d: Math.max(0.12, (s.pts[s.pts.length - 1].t - s.pts[0].t) / 1000) }));
      const total = all.reduce((a, x) => a + x.d + 0.12, 0), speed = Math.max(1, total / 2.5);
      ctx.clearRect(0, 0, box.w, box.h);
      return new Promise((res) => {
        // clear(), destroy() or a new replay() kill it: the promise still resolves
        const tl = g.timeline({ onComplete: () => { replaying = null; redraw(); res(api); }, onInterrupt: () => { if (replaying === tl) replaying = null; res(api); } });
        const color = ink();
        all.forEach(({ s, d }) => {
          const p = { n: 1 };
          tl.to(p, { n: s.pts.length, duration: d / speed, ease: 'none', onUpdate: () => { redraw0(); paint(ctx, s, k(), color, Math.round(p.n)); } }, `+=${0.12 / speed}`);
          const done = strokes.indexOf(s);
          // strokes before this one stay drawn
          function redraw0() { ctx.clearRect(0, 0, box.w, box.h); strokes.slice(0, done).forEach((x) => paint(ctx, x, k(), color)); }
        });
        replaying = tl;
      });
    },
    /** The strokes as plain data (points in a 1000-wide space), to save and load back with fromJSON(). */
    toJSON() { return { v: 1, ratio: box.h / box.w, strokes: strokes.map((s) => s.pts.map((p) => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.w * 100) / 100, Math.round(p.t)])) }; },
    fromJSON(data, { animate = false } = {}) {
      strokes = (data?.strokes || []).map((s) => ({ pts: s.map(([x, y, w, t]) => ({ x, y, w, t })) }));
      redraw(); changed();
      if (animate) return api.replay();
      return Promise.resolve(api);
    },
    /** A picture of the signature. trim cuts it to the ink (plus a margin); background '' keeps it transparent. */
    toImage({ type = 'image/png', background = '', color = '#14161c', trim = true, scale = 2, margin = 12 } = {}) {
      const c = document.createElement('canvas');
      let x0 = 0, y0 = 0, w = box.w, h = box.h;
      if (trim && strokes.length) {
        const pts = strokes.flatMap((s) => s.pts), m = margin / k();
        x0 = Math.min(...pts.map((p) => p.x - p.w)) - m; y0 = Math.min(...pts.map((p) => p.y - p.w)) - m;
        w = (Math.max(...pts.map((p) => p.x + p.w)) + m - x0) * k(); h = (Math.max(...pts.map((p) => p.y + p.w)) + m - y0) * k();
      }
      c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
      const cc = c.getContext('2d'); cc.setTransform(scale, 0, 0, scale, 0, 0);
      if (background) { cc.fillStyle = background; cc.fillRect(0, 0, w, h); }
      cc.translate(-x0 * k(), -y0 * k());
      strokes.forEach((s) => paint(cc, s, k(), color));
      return c.toDataURL(type);
    },
    /** The signature as an SVG string (each stroke one smooth path). */
    toSVG({ color = '#14161c' } = {}) {
      const path = (p) => { if (p.length < 2) return `M${p[0].x} ${p[0].y}h0.01`; let d = `M${p[0].x} ${p[0].y}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].x} ${p[i].y} ${((p[i].x + p[i + 1].x) / 2).toFixed(1)} ${((p[i].y + p[i + 1].y) / 2).toFixed(1)}`; return `${d}L${p[p.length - 1].x} ${p[p.length - 1].y}`; };
      const H = Math.round(1000 * box.h / box.w);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${H}" fill="none" stroke="${esc(color)}" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s) => `<path d="${path(s.pts)}" stroke-width="${(s.pts.reduce((a, p) => a + p.w, 0) / s.pts.length).toFixed(2)}"/>`).join('')}</svg>`;
    },
    destroy() { ac.abort(); ro.disconnect(); mo?.disconnect(); replaying?.kill(); el.innerHTML = ''; },
  };
  size();
  return own(el, api);
};
