/* Confetti: a burst of paper shoots up from a button (or any point), slows in the air, then
   flutters down over the page: every piece spins, sways from side to side and flips over like
   real paper, then fades out. It draws on one fixed canvas laid over the page that ignores the
   mouse; the canvas and its animation frame are removed as soon as the last piece is gone, and
   several bursts at once share the same canvas. With reduced motion nothing flies: a few soft
   sparkles twinkle at the origin for half a second (or nothing at all with reduced: 'none'). */
import { RM, $$ } from './util.js';

const FALLBACK = ['#5b4cf0', '#e39a14', '#0f9f9a', '#e25577', '#2b8fd6', '#9b51e0', '#16a36a'];
const TOKENS = ['--gk-accent', '--gk-hue-amber', '--gk-hue-teal', '--gk-hue-rose', '--gk-hue-sky', '--gk-hue-violet', '--gk-good'];
const SHAPES = ['rect', 'circle', 'strip', 'star'];
const MAX = 600;

/* one shared layer for every burst */
let layer = null, ctx = null, frame = 0, last = 0, W = 0, H = 0;
const pieces = new Set(), bursts = new Set();
const size = () => {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  layer.width = Math.round(W * dpr); layer.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};
const open = (z) => {
  if (!layer) {
    layer = document.createElement('canvas');
    layer.className = 'gk-confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
    document.body.append(layer);
    ctx = layer.getContext('2d');
    size();
    addEventListener('resize', size);
  }
  layer.style.zIndex = String(Math.max(z, +layer.style.zIndex || 0));
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
};
const close = () => {
  cancelAnimationFrame(frame); frame = 0;
  removeEventListener('resize', size);
  layer?.remove(); layer = null; ctx = null;
};

const star = (r) => {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
};
const draw = (p) => {
  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.fillStyle = p.color;
  if (p.shape === 'spark') {                       // reduced motion: a soft four-point twinkle, no movement
    const r = p.s * (0.6 + 0.4 * p.alpha);
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill();
  } else {
    ctx.scale(1, Math.cos(p.flip));                 // turning over: the piece looks thinner, then thicker
    if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.4, 0, Math.PI * 2); ctx.fill(); }
    else if (p.shape === 'strip') ctx.fillRect(-p.s * 0.16, -p.s * 0.8, p.s * 0.32, p.s * 1.6);
    else if (p.shape === 'star') star(p.s / 1.7);
    else ctx.fillRect(-p.s / 2, -p.s / 3.2, p.s, p.s / 1.6);
  }
  ctx.restore();
};

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;   // a hidden tab must not make pieces jump
  ctx.clearRect(0, 0, W, H);
  for (const p of pieces) {
    p.t += dt;
    if (p.t < 0) continue;                          // waiting for its delay
    if (p.shape === 'spark') p.alpha = Math.sin(Math.PI * Math.min(1, p.t / p.life)) * 0.9;
    else {
      const drag = Math.exp(-p.k * dt);            // air slows the piece; gravity pulls it towards a gentle falling speed
      p.vx *= drag; p.vy = p.vy * drag + p.g * dt;
      p.wob += p.ws * dt;
      p.x += (p.vx + Math.sin(p.wob) * p.sway) * dt; p.y += p.vy * dt;
      p.rot += p.spin * dt; p.flip += p.fs * dt;
      const left = p.life - p.t;
      p.alpha = left < 0.6 ? Math.max(0, left / 0.6) : 1;
    }
    if (p.t >= p.life || p.y > H + 60) { pieces.delete(p); p.b.left--; if (!p.b.left) p.b.end(); continue; }
    draw(p);
  }
  if (pieces.size) frame = requestAnimationFrame(tick);
  else close();
}

/** Colours from the theme: the accent plus the palette hues, read where the burst starts. */
const themeColors = (el) => {
  const cs = getComputedStyle(el || document.documentElement);
  const out = TOKENS.map((t) => cs.getPropertyValue(t).trim()).filter(Boolean);
  return out.length > 2 ? out : FALLBACK;
};
const pointOf = (origin) => {
  if (origin && typeof origin.x === 'number' && typeof origin.y === 'number' && !origin.nodeType) return [origin, null];
  const el = $$(origin)[0];
  if (!el) return [{ x: innerWidth / 2, y: innerHeight * 0.6 }, null];
  const r = el.getBoundingClientRect();
  return [{ x: r.left + r.width / 2, y: r.top + r.height / 2 }, el];
};
const rnd = (a, b) => a + Math.random() * (b - a);

/**
 * const party = confetti(buttonOrPoint, {
 *   count: 120,                  // pieces of paper (at most 600)
 *   spread: 100,                 // width of the burst, in degrees
 *   angle: 90,                   // which way it shoots: 90 = straight up, 45 = up and right, 135 = up and left
 *   velocity: 1,                 // how hard it shoots (1 = normal; it also scales with the window height)
 *   colors: ['#…', 'var(--gk-accent)'],   // default: --gk-accent and the theme hues
 *   shapes: ['rect', 'circle', 'strip', 'star'],   // picked at random for each piece
 *   gravity: 1,                  // how fast it falls (0.5 = floats, 2 = drops)
 *   duration: 3,                 // seconds a piece lives at most (it fades out at the end)
 *   zIndex: 9999,
 *   reduced: 'sparkle' | 'none', // what happens with reduced motion
 * })
 * origin: an element or selector (its centre), or { x, y } in viewport pixels (default: the middle of the screen).
 * Returns a promise that resolves when the last piece is gone, with party.stop() to clear this burst now.
 * confetti.clear() stops every burst.
 */
export const confetti = (origin, opts = {}) => {
  const o = { count: 120, spread: 100, angle: 90, velocity: 1, colors: null, shapes: ['rect', 'circle', 'strip'], gravity: 1, duration: 3, zIndex: 9999, reduced: 'sparkle', ...opts };
  let done;
  const promise = new Promise((res) => { done = res; });
  const b = { left: 0, end: () => { bursts.delete(b); done(); } };
  promise.stop = () => { for (const p of pieces) if (p.b === b) pieces.delete(p); if (bursts.has(b)) b.end(); if (!pieces.size && layer) close(); };
  if (typeof document === 'undefined') { done(); return promise; }

  const [pt, el] = pointOf(origin);
  const cs = getComputedStyle(el || document.documentElement);
  const colors = (Array.isArray(o.colors) && o.colors.length ? o.colors : themeColors(el))
    .map((c) => { const m = /^var\((--[\w-]+)\)$/.exec(String(c).trim()); return m ? cs.getPropertyValue(m[1]).trim() || '#888' : c; });
  const shapes = (Array.isArray(o.shapes) ? o.shapes : [o.shapes]).filter((s) => SHAPES.includes(s));
  if (!shapes.length) shapes.push('rect');
  const reduced = RM();
  if (reduced && o.reduced === 'none') { done(); return promise; }

  const add = (p) => { p.b = b; b.left++; pieces.add(p); };
  if (reduced) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd(-0.3, 0.3), r = rnd(12, 40);
      add({ shape: 'spark', x: pt.x + Math.cos(a) * r, y: pt.y + Math.sin(a) * r * 0.8, s: rnd(4, 8), rot: 0, alpha: 0, t: -rnd(0, 0.2), life: rnd(0.45, 0.7), color: colors[i % colors.length] });
    }
  } else {
    const n = Math.max(0, Math.min(MAX, Math.round(o.count))), base = Math.PI * (o.angle / 180), half = (Math.PI * Math.max(0, Math.min(360, o.spread)) / 180) / 2;
    const v0 = 1500 * o.velocity * Math.max(0.6, Math.min(1.15, innerHeight / 850));
    for (let i = 0; i < n; i++) {
      const a = base + rnd(-half, half), v = v0 * rnd(0.45, 1), k = rnd(2.6, 4.2);
      add({
        shape: shapes[(Math.random() * shapes.length) | 0], color: colors[i % colors.length],
        x: pt.x + rnd(-6, 6), y: pt.y + rnd(-4, 4), vx: Math.cos(a) * v, vy: -Math.sin(a) * v,
        k, g: 900 * o.gravity, s: rnd(7, 13), rot: rnd(0, Math.PI * 2), spin: rnd(2, 7) * (Math.random() < 0.5 ? -1 : 1),
        flip: rnd(0, Math.PI * 2), fs: rnd(5, 12), wob: rnd(0, Math.PI * 2), ws: rnd(3, 7), sway: rnd(20, 55),
        t: -rnd(0, 0.06), life: o.duration * rnd(0.7, 1), alpha: 1,
      });
    }
  }
  if (!b.left) { done(); return promise; }
  bursts.add(b);
  open(o.zIndex);
  return promise;
};

/** Stop every burst and remove the canvas. */
confetti.clear = () => { [...bursts].forEach((b) => b.end()); pieces.clear(); if (layer) close(); };
