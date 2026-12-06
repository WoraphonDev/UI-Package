/* Line / area chart: one or more series over the same labels (months, days, weeks), drawn as SVG.
   On first show each line draws itself from left to right and the area under it rises and fades in.
   Moving over the chart (or dragging a finger, or ← → on the keyboard) shows a crosshair that snaps
   to the nearest label; the dots on each line grow in and a small card follows, flipping to the other
   side near the edges. Legend keys hide and show a series: the line fades and the y-axis rescales
   smoothly. update() morphs every point from the old value to the new one; series that are added or
   removed fade in and out. Smooth lines use a monotone curve, so they never overshoot between points.
   A missing value (null) leaves a gap. Screen readers get a summary, the full data as a hidden table,
   and each point read out as the crosshair moves. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const NS = 'http://www.w3.org/2000/svg';
const WORDS = {
  label: 'Chart',
  keys: 'Use the left and right arrow keys to read each point.',
  x: '',                       // heading of the label column in the hidden data table
  total: 'Total',
  none: '—',                   // a missing value
  shown: (name) => `${name} shown`,
  hidden: (name) => `${name} hidden`,
  point: (label, parts) => `${label}: ${parts.join(', ')}`,
  range: (name, first, last, lo, hi) => `${name} goes from ${first} to ${last}, lowest ${lo}, highest ${hi}`,
  summary: (label, n, parts) => `${label}. ${n} points. ${parts.join('. ')}.`,
};
const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)', ink: 'var(--gk-ink-2)', muted: 'var(--gk-muted)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const AUTO = ['var(--gk-accent)', 'var(--gk-hue-teal)', 'var(--gk-hue-amber)', 'var(--gk-hue-rose)', 'var(--gk-hue-sky)', 'var(--gk-hue-violet)', 'var(--gk-hue-green)'];
const toColor = (t, k) => (!t ? AUTO[k % AUTO.length] : TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : String(t)));
let uid = 0;

const lerp = (a, b, p) => a + (b - a) * p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = (v) => Math.round(v * 100) / 100;
const num = (v) => (v == null || v === '' || !Number.isFinite(+v) ? null : +v);
const norm = (data, n) => Array.from({ length: n }, (_, i) => num(data?.[i]));

/* "Nice" axis steps: 1, 2 or 5 × 10ⁿ */
const niceStep = (raw) => {
  if (!(raw > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
};
const niceScale = (lo, hi, ticks, fixLo, fixHi) => {
  if (fixLo != null) lo = +fixLo;
  if (fixHi != null) hi = +fixHi;
  if (!(hi > lo)) hi = lo + (Math.abs(lo) || 1);
  const step = niceStep((hi - lo) / Math.max(1, ticks));
  const a = fixLo != null ? lo : Math.floor(lo / step + 1e-9) * step;
  const b = fixHi != null ? hi : Math.ceil(hi / step - 1e-9) * step;
  const list = [];
  for (let k = Math.ceil(a / step - 1e-9); k * step <= b + step * 1e-6 && list.length < 60; k++) list.push(+(k * step).toPrecision(12));
  return { lo: a, hi: b, ticks: list };
};

/* Monotone cubic (Fritsch–Butland tangents): the curve stays between its neighbouring points. */
const tangents = (p) => {
  const n = p.length, m = [], t = new Array(n);
  for (let i = 0; i < n - 1; i++) { const dx = p[i + 1][0] - p[i][0]; m[i] = dx ? (p[i + 1][1] - p[i][1]) / dx : 0; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = m[i - 1], b = m[i];
    if (a * b <= 0) { t[i] = 0; continue; }
    const h0 = p[i][0] - p[i - 1][0], h1 = p[i + 1][0] - p[i][0];
    t[i] = (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
  }
  return t;
};
const pathOf = (pts, smooth, cont = false) => {
  const n = pts.length;
  if (!n) return '';
  let d = `${cont ? 'L' : 'M'}${r2(pts[0][0])},${r2(pts[0][1])}`;
  if (n === 1) return cont ? d : `${d}h0`;               // a lone point between gaps: a round cap shows it
  if (!smooth) { for (let i = 1; i < n; i++) d += `L${r2(pts[i][0])},${r2(pts[i][1])}`; return d; }
  const t = tangents(pts);
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = (x1 - x0) / 3;
    d += `C${r2(x0 + h)},${r2(y0 + t[i] * h)} ${r2(x1 - h)},${r2(y1 - t[i + 1] * h)} ${r2(x1)},${r2(y1)}`;
  }
  return d;
};
const runs = (vals) => {   // groups of neighbouring indices that have a value
  const out = []; let cur = null;
  vals.forEach((v, i) => { if (v == null) { cur = null; return; } if (!cur) out.push((cur = [])); cur.push(i); });
  return out;
};
const mk = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.append(n);
  return n;
};

/**
 * const chart = lineChart(el, {
 *   labels: ['Jan', 'Feb', …],
 *   series: [{ name, data: [numbers | null], tone: 'accent'|'good'|'warn'|'bad'|'teal'|'rose'|… or any CSS colour, hidden }],
 *   area: true,            // fill under each line
 *   smooth: true,          // monotone curve (never overshoots); false = straight segments
 *   stacked: false,        // each series sits on top of the ones before it
 *   height: 240,           // px; the width follows the element
 *   yMin, yMax,            // fix the axis ends (default: 0, or a nice value below the lowest point)
 *   ticks: 4,              // about how many steps on the y-axis (values are 1, 2 or 5 × 10ⁿ)
 *   format: (v) => string, // values in the tooltip, table and announcements
 *   axisFormat: (v) => string,   // y-axis labels (default: format)
 *   grid: true,            // horizontal guide lines
 *   dots: 'hover' | true | false, // dots on hover only, always, or never
 *   tooltip: true, legend: true,
 *   label: 'Revenue',      // name for screen readers
 *   words: { label, keys, x, total, none, shown, hidden, point, range, summary },
 *   onPoint(index, info, chart)  // the crosshair moved (index -1 when it hides); info = { label, values }
 * })
 * chart.update({ labels, series })   // points morph to the new values; added / removed series fade
 * chart.highlight(index | -1) · chart.toggle(name, on?) → shown · chart.destroy()
 */
export const lineChart = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { labels: [], series: [], area: true, smooth: true, stacked: false, height: 240, yMin: null, yMax: null, ticks: 4,
    format: null, axisFormat: null, grid: true, dots: 'hover', tooltip: true, legend: true, label: '', words: null, onPoint: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const fmt = (v) => (v == null ? W.none : o.format ? String(o.format(v)) : Number(v).toLocaleString());
  const afmt = (v) => (o.axisFormat ? String(o.axisFormat(v)) : fmt(v));
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = `gk-lc${++uid}`, name = o.label || W.label;

  el.innerHTML = `<div class="gk-lc${o.stacked ? ' gk-lc--stacked' : ''}${o.grid ? '' : ' gk-lc--nogrid'}">`
    + `${o.legend ? '<div class="gk-lc__legend"></div>' : ''}`
    + `<div class="gk-lc__plot" tabindex="0" role="group" aria-label="${esc(name)}" aria-describedby="${base}-k">`
    + `<svg class="gk-lc__svg" role="img" aria-label="${esc(name)}" xmlns="${NS}" height="${+o.height || 240}"><defs><clipPath id="${base}-clip"><rect/></clipPath></defs>`
    + '<g class="gk-lc__grid"></g><g class="gk-lc__xs" aria-hidden="true"></g>'
    + `<g class="gk-lc__ser" clip-path="url(#${base}-clip)"></g><line class="gk-lc__base"/><line class="gk-lc__cross"/><g class="gk-lc__hds"></g></svg>`
    + `${o.tooltip ? '<div class="gk-lc__tip" aria-hidden="true"></div>' : ''}</div>`
    + `<span class="gk-lc__sr" id="${base}-k">${esc(W.keys)}</span><table class="gk-lc__sr"></table><span class="gk-lc__sr" role="status"></span></div>`;
  const root = el.firstElementChild, $ = (s) => root.querySelector(s);
  const legend = $('.gk-lc__legend'), plot = $('.gk-lc__plot'), svg = $('.gk-lc__svg'), defs = $('defs'), clipRect = $('clipPath rect');
  const gridG = $('.gk-lc__grid'), xsG = $('.gk-lc__xs'), ser = $('.gk-lc__ser'), baseLine = $('.gk-lc__base'), cross = $('.gk-lc__cross'), hds = $('.gk-lc__hds');
  const tip = $('.gk-lc__tip'), table = $('table.gk-lc__sr'), live = $('[role="status"]');
  const say = (t) => { live.textContent = ''; live.textContent = t; };

  /* ---------- model ---------- */
  let labels = (o.labels || []).map(String);
  let S = [];
  let ci = 0, gid = 0;
  const make = (d, k) => {
    const n = labels.length;
    const s = { name: String(d.name ?? `Series ${k + 1}`), color: toColor(d.tone ?? d.color, ci++), on: !d.hidden, leaving: false,
      b: norm(d.data, n), a: null, va: d.hidden ? 0 : 1, vb: d.hidden ? 0 : 1, py: [] };
    s.a = s.b.slice();
    s.gid = `${base}-g${++gid}`;
    s.grad = mk('linearGradient', { id: s.gid, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    mk('stop', { offset: 0, class: 'gk-lc__g0' }, s.grad); mk('stop', { offset: 1, class: 'gk-lc__g1' }, s.grad);
    s.g = mk('g', { class: 'gk-lc__s' });
    s.area = mk('path', { class: 'gk-lc__area', fill: `url(#${s.gid})` }, s.g);
    s.line = mk('path', { class: 'gk-lc__line' }, s.g);
    s.dots = o.dots === true ? mk('g', { class: 'gk-lc__dots' }, s.g) : null;
    s.hd = mk('circle', { class: 'gk-lc__hd', r: 0 }, hds);
    paintColor(s);
    return s;
  };
  const paintColor = (s) => [s.grad, s.g, s.hd].forEach((n) => n.style.setProperty('--gk-c', s.color));
  const dropSeries = (s) => { g.killTweensOf([s.line, s.area, s.hd]); s.g.remove(); s.hd.remove(); s.grad.remove(); };
  const shown = () => S.filter((s) => s.on && !s.leaving);

  /* ---------- scales + layout ---------- */
  const domain = () => {
    let lo = Infinity, hi = -Infinity;
    const vis = shown();
    if (o.stacked) {
      for (let i = 0; i < labels.length; i++) {
        let c = 0;
        vis.forEach((s) => { const v = s.b[i]; if (v != null) { c += v; lo = Math.min(lo, c, v); hi = Math.max(hi, c); } });
      }
    } else vis.forEach((s) => s.b.forEach((v) => { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }));
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    return niceScale(o.yMin ?? Math.min(0, lo), hi, Math.max(1, +o.ticks || 4), o.yMin, o.yMax);
  };
  let dA = domain(), dB = dA;                       // from → to while a change animates
  let L = { w: 600, h: +o.height || 240, top: 10, bot: (+o.height || 240) - 24, r: 12 };
  let lA = 40, lB = 40;                             // left edge of the plot (room for the y labels)
  let xText = [];
  let ctx = null, font = '';
  const tw = (s) => { ctx ||= document.createElement('canvas').getContext('2d'); if (!ctx) return String(s).length * 7; ctx.font = font; return ctx.measureText(String(s)).width; };

  const layout = () => {
    const cs = getComputedStyle(svg);
    font = `500 ${parseFloat(cs.getPropertyValue('--gk-fs-xs')) || 11.5}px ${cs.fontFamily}`;
    const w = Math.max(160, Math.round(plot.clientWidth || 600)), h = Math.max(80, +o.height || 240), n = labels.length;
    const yl = Math.max(0, ...dB.ticks.map((v) => tw(afmt(v))));
    const fx = n ? tw(labels[0]) : 0, lx = n ? tw(labels[n - 1]) : 0;
    lB = Math.ceil(Math.max(yl + 12, fx / 2 + 2));
    L = { w, h, top: 10, bot: h - 24, r: Math.ceil(Math.max(12, lx / 2 + 2)) };
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('height', h);
    clipRect.setAttribute('x', 0); clipRect.setAttribute('y', L.top - 6); clipRect.setAttribute('width', w); clipRect.setAttribute('height', L.bot - L.top + 12);
    // x labels: skip some when they would touch
    const pw = w - lB - L.r, step = n > 1 ? pw / (n - 1) : pw, widest = Math.max(0, ...labels.map(tw));
    const every = Math.max(1, Math.ceil((widest + 10) / (step || 1)));
    xsG.textContent = '';
    xText = labels.map((s, i) => {
      if (i % every) return null;
      const t = mk('text', { y: h - 6, 'text-anchor': 'middle' }, xsG); t.textContent = s; return t;
    });
  };

  /* ---------- y-axis ticks (old ones fade out, new ones fade in, all slide with the scale) ---------- */
  const tickMap = new Map();
  const syncTicks = (animate) => {
    const want = new Set(dB.ticks.map(String));
    tickMap.forEach((t, k) => {
      if (want.has(k) || t.dead) return;
      t.dead = true;
      if (animate && !RM()) g.to(t.g, { opacity: 0, duration: 0.3, ease: 'power1.out', onComplete: () => { if (t.dead) { t.g.remove(); tickMap.delete(k); } } });
      else { t.g.remove(); tickMap.delete(k); }
    });
    dB.ticks.forEach((v) => {
      const k = String(v);
      let t = tickMap.get(k);
      if (t) { if (t.dead) { t.dead = false; g.killTweensOf(t.g); g.to(t.g, { opacity: 1, duration: RM() ? 0 : 0.3 }); } return; }
      t = { v, dead: false, g: mk('g', { class: 'gk-lc__tick' }, gridG) };
      t.line = mk('line', { class: 'gk-lc__gl' }, t.g);
      t.text = mk('text', { 'text-anchor': 'end', dy: '0.32em' }, t.g); t.text.textContent = afmt(v);
      tickMap.set(k, t);
      if (animate && !RM()) g.fromTo(t.g, { opacity: 0 }, { opacity: 1, duration: 0.45, delay: 0.12, ease: 'power1.out' });
    });
  };

  /* ---------- drawing (runs every frame while something animates) ---------- */
  const T = { p: 1 };
  let tween = null, geo = null;
  const valAt = (s, i, p) => { const b = s.b[i]; if (b == null) return null; const a = s.a[i]; return a == null ? b : lerp(a, b, p); };
  const draw = () => {
    const p = T.p, n = labels.length, { w, top, bot, r } = L;
    const lo = lerp(dA.lo, dB.lo, p), hi = lerp(dA.hi, dB.hi, p), l = lerp(lA, lB, p);
    const pw = Math.max(1, w - l - r), ph = Math.max(1, bot - top), step = n > 1 ? pw / (n - 1) : 0;
    const X = (i) => (n > 1 ? l + i * step : l + pw / 2);
    const Y = (v) => top + ((hi - v) / (hi - lo || 1)) * ph;
    geo = { X, Y, l, step, top, bot, w, n };
    tickMap.forEach((t) => {
      const y = Math.round(Y(t.v)) + 0.5;
      t.line.setAttribute('x1', l); t.line.setAttribute('x2', w - r); t.line.setAttribute('y1', y); t.line.setAttribute('y2', y);
      t.text.setAttribute('x', l - 8); t.text.setAttribute('y', y);
      t.g.style.visibility = y < top - 2 || y > bot + 2 ? 'hidden' : '';
    });
    baseLine.setAttribute('x1', l); baseLine.setAttribute('x2', w - r); baseLine.setAttribute('y1', bot + 0.5); baseLine.setAttribute('y2', bot + 0.5);
    xText.forEach((t, i) => t?.setAttribute('x', r2(X(i))));
    const yb = Y(clamp(0, lo, hi)), cum = new Array(n).fill(0);
    S.forEach((s) => {
      const vis = lerp(s.va, s.vb, p), vals = Array.from({ length: n }, (_, i) => valAt(s, i, p));
      let ld = '', ad = '';
      if (o.stacked) {
        const tops = vals.map((v, i) => (v == null ? null : cum[i] + v * vis));
        runs(vals).forEach((run) => {
          const up = run.map((i) => [X(i), Y(tops[i])]);
          ld += pathOf(up, o.smooth);
          if (o.area && up.length > 1) ad += pathOf(up, o.smooth) + pathOf(run.map((i) => [X(i), Y(cum[i])]).reverse(), o.smooth, true) + 'Z';
        });
        tops.forEach((v, i) => { if (v != null) cum[i] = v; });
        s.py = tops;
        s.g.style.opacity = Math.min(1, vis * 1.6);
      } else {
        runs(vals).forEach((run) => {
          const pts = run.map((i) => [X(i), Y(vals[i])]);
          const d = pathOf(pts, o.smooth);
          ld += d;
          if (o.area && pts.length > 1) ad += `${d}L${r2(pts[pts.length - 1][0])},${r2(yb)}L${r2(pts[0][0])},${r2(yb)}Z`;
        });
        s.py = vals;
        s.g.style.opacity = vis;
      }
      s.line.setAttribute('d', ld || 'M0,0');
      s.area.setAttribute('d', ad || 'M0,0');
      if (s.dots) {
        const ds = s.dots.children;
        while (ds.length < n) mk('circle', { class: 'gk-lc__dot', r: 3 }, s.dots);
        while (ds.length > n) s.dots.lastChild.remove();
        for (let i = 0; i < n; i++) {
          const v = s.py[i], c = ds[i];
          if (v == null) { c.setAttribute('visibility', 'hidden'); continue; }
          c.removeAttribute('visibility'); c.setAttribute('cx', r2(X(i))); c.setAttribute('cy', r2(Y(v)));
        }
      }
    });
    placeHover();
  };

  /* ---------- first show: lines draw left → right, areas rise ---------- */
  let introOn = false;
  const killIntro = () => {
    if (!introOn) return;
    introOn = false;
    S.forEach((s) => {
      g.killTweensOf([s.line, s.area]);
      g.set(s.line, { clearProps: 'strokeDasharray,strokeDashoffset' }); g.set(s.area, { clearProps: 'opacity,transform' });
      if (s.dots) { g.killTweensOf(s.dots.children); g.set(s.dots.children, { clearProps: 'transform' }); }
    });
    g.killTweensOf(gridG); g.set(gridG, { clearProps: 'opacity' });
  };
  const intro = () => {
    if (RM()) return;
    introOn = true;
    g.fromTo(gridG, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.out', clearProps: 'opacity' });
    shown().forEach((s, k) => {
      const len = s.line.getTotalLength?.() || 0, delay = 0.08 + k * 0.14;
      if (len) g.fromTo(s.line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.15, delay, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
      if (o.area) g.fromTo(s.area, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, delay: delay + 0.3, ease: 'power3.out', clearProps: 'opacity,transform' });
      if (s.dots) g.fromTo(s.dots.children, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, delay: delay + 0.2, stagger: 1 / Math.max(4, labels.length), ease: 'back.out(3)', clearProps: 'transform' });
    });
    g.delayedCall(1.6 + S.length * 0.14, () => { introOn = false; });
  };

  /* ---------- crosshair, hover dots, tooltip ---------- */
  let hov = -1, tipOn = false, tipW = 0, tipH = 0;
  const hx = { v: 0 };
  const tipX = tip && g.quickTo(tip, 'x', { duration: 0.28, ease: 'power3.out' });
  const tipY = tip && g.quickTo(tip, 'y', { duration: 0.28, ease: 'power3.out' });
  const dotsOn = o.dots !== false;
  const placeHover = () => {
    if (hov < 0 || !geo || !geo.n) return;
    const { X, Y, top, bot, w, n } = geo, v = clamp(hx.v, 0, n - 1), x = r2(X(v));
    const i0 = Math.floor(v), i1 = Math.min(n - 1, i0 + 1), fr = v - i0;
    cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('y1', top); cross.setAttribute('y2', bot);
    let minY = bot;
    S.forEach((s) => {
      const a = s.py[i0], b = s.py[i1];
      const val = a != null && b != null ? lerp(a, b, fr) : s.py[Math.round(v)];
      const ok = dotsOn && s.on && !s.leaving && val != null;
      s.hd.style.visibility = ok ? '' : 'hidden';
      if (val == null || !s.on || s.leaving) return;
      const y = r2(Y(val));
      minY = Math.min(minY, y);
      s.hd.setAttribute('cx', x); s.hd.setAttribute('cy', y);
    });
    if (!tip) return;
    let tx = x + 14;
    if (tx + tipW > w - 2) tx = x - 14 - tipW;
    tx = clamp(tx, 0, Math.max(0, w - tipW));
    const ty = clamp(minY - tipH / 2, 0, Math.max(0, L.h - tipH));
    if (!tipOn || RM()) g.set(tip, { x: tx, y: ty }); else { tipX(tx); tipY(ty); }
  };
  const valuesAt = (i) => {
    const vis = shown(), parts = [], values = {};
    let sum = 0, any = false;
    vis.forEach((s) => { const v = s.b[i]; values[s.name] = v; if (v != null) { sum += v; any = true; } parts.push(`${s.name} ${fmt(v)}`); });
    if (o.stacked && vis.length > 1) parts.push(`${W.total} ${any ? fmt(sum) : W.none}`);
    return { vis, parts, values, sum: any ? sum : null };
  };
  const fillTip = (i) => {
    if (!tip) return;
    const { vis, sum } = valuesAt(i);
    tip.innerHTML = `<b class="gk-lc__tl">${esc(labels[i])}</b>`
      + vis.map((s) => `<span class="gk-lc__tr" style="--gk-c:${esc(s.color)}"><i></i><span>${esc(s.name)}</span><b>${esc(fmt(s.b[i]))}</b></span>`).join('')
      + (o.stacked && vis.length > 1 ? `<span class="gk-lc__tr gk-lc__tt"><span>${esc(W.total)}</span><b>${esc(fmt(sum))}</b></span>` : '');
    tipW = tip.offsetWidth; tipH = tip.offsetHeight;
  };
  const point = (i, { speak = false, tell = true } = {}) => {
    const n = labels.length;
    i = n ? (i == null || i < 0 ? -1 : clamp(Math.round(i), 0, n - 1)) : -1;
    if (i === hov) { if (speak && i >= 0) say(W.point(labels[i], valuesAt(i).parts)); return; }
    const was = hov;
    hov = i;
    g.killTweensOf(hx);
    if (i < 0) {
      const fade = RM() ? 0 : 0.16;
      g.to(cross, { opacity: 0, duration: fade });
      S.forEach((s) => g.to(s.hd, { attr: { r: 0 }, duration: fade, ease: 'power2.in' }));
      if (tip) g.to(tip, { autoAlpha: 0, duration: fade, overwrite: 'auto', onComplete: () => { tipOn = false; } });
      root.classList.remove('gk-is-hover');
      if (tell) o.onPoint?.(-1, null, api);
      return;
    }
    fillTip(i);
    root.classList.add('gk-is-hover');
    if (was < 0 || RM()) {
      hx.v = i;
      placeHover();
      g.to(cross, { opacity: 1, duration: RM() ? 0 : 0.16 });
      S.forEach((s) => { g.killTweensOf(s.hd); if (RM()) g.set(s.hd, { attr: { r: 5 } }); else g.fromTo(s.hd, { attr: { r: 0 } }, { attr: { r: 5 }, duration: 0.38, ease: 'back.out(3)' }); });
      if (tip) { g.to(tip, { autoAlpha: 1, duration: RM() ? 0 : 0.18, overwrite: 'auto' }); tipOn = true; }
    } else {
      g.to(hx, { v: i, duration: 0.22, ease: 'power3.out', onUpdate: placeHover });
    }
    if (speak) say(W.point(labels[i], valuesAt(i).parts));
    if (tell) { const { values } = valuesAt(i); o.onPoint?.(i, { label: labels[i], values }, api); }
  };

  /* ---------- the hidden table + summary ---------- */
  const describe = () => {
    const list = S.filter((s) => !s.leaving);
    table.innerHTML = `<caption>${esc(name)}</caption><thead><tr><th scope="col">${esc(W.x)}</th>${list.map((s) => `<th scope="col">${esc(s.name)}</th>`).join('')}</tr></thead>`
      + `<tbody>${labels.map((lb, i) => `<tr><th scope="row">${esc(lb)}</th>${list.map((s) => `<td>${esc(fmt(s.b[i]))}</td>`).join('')}</tr>`).join('')}</tbody>`;
    const parts = shown().map((s) => {
      const vals = s.b.filter((v) => v != null);
      if (!vals.length) return `${s.name} ${W.none}`;
      return W.range(s.name, fmt(vals[0]), fmt(vals[vals.length - 1]), fmt(Math.min(...vals)), fmt(Math.max(...vals)));
    });
    svg.setAttribute('aria-label', W.summary(name, labels.length, parts));
  };
  const paintLegend = () => {
    if (!legend) return;
    legend.innerHTML = S.filter((s) => !s.leaving).map((s) => `<button type="button" class="gk-lc__key" aria-pressed="${s.on}" data-name="${esc(s.name)}" style="--gk-c:${esc(s.color)}"><i></i><span>${esc(s.name)}</span></button>`).join('');
  };

  /* ---------- changes: snapshot what is on screen, change the data, animate to it ---------- */
  const finish = () => {
    tween = null;
    S = S.filter((s) => { if (s.leaving) { dropSeries(s); return false; } return true; });
    S.forEach((s) => { s.a = s.b.slice(); s.va = s.vb; });
    dA = dB; lA = lB;
  };
  const retarget = (mutate, animate = true) => {
    const p = T.p;
    S.forEach((s) => { s.a = s.b.map((_, i) => valAt(s, i, p)); s.va = lerp(s.va, s.vb, p); });
    const nowD = { lo: lerp(dA.lo, dB.lo, p), hi: lerp(dA.hi, dB.hi, p) }, nowL = lerp(lA, lB, p);
    tween?.kill(); tween = null;
    killIntro();
    mutate();
    const n = labels.length;
    S.forEach((s) => {
      s.vb = s.on && !s.leaving ? 1 : 0;
      if (s.a.length !== n) { let last = null; s.a = Array.from({ length: n }, (_, i) => { if (i < s.a.length) { if (s.a[i] != null) last = s.a[i]; return s.a[i]; } return last; }); }
    });
    dA = nowD; dB = domain(); lA = nowL;
    layout();
    syncTicks(animate);
    if (!animate || RM()) { T.p = 1; finish(); draw(); }
    else { T.p = 0; tween = g.to(T, { p: 1, duration: 0.75, ease: 'power3.inOut', onUpdate: draw, onComplete: () => { finish(); draw(); } }); }
    if (hov >= 0) {                                   // keep the crosshair where it is, with fresh values
      if (!n) point(-1, { tell: false });
      else {
        hov = Math.min(hov, n - 1); g.killTweensOf(hx); hx.v = hov; fillTip(hov);
        S.forEach((s) => { if (!g.isTweening(s.hd)) s.hd.setAttribute('r', 5); });
        placeHover();
      }
    }
  };

  const toggle = (nm, force, key) => {
    const s = S.find((x) => x.name === String(nm) && !x.leaving);
    if (!s) return false;
    const want = force == null ? !s.on : !!force;
    if (want === s.on) return s.on;
    if (!want && shown().length <= 1) { M.shake(key || legend?.querySelector(`[data-name="${CSS.escape(s.name)}"]`)); return true; }
    retarget(() => { s.on = want; });
    const b = legend?.querySelector(`[data-name="${CSS.escape(s.name)}"]`);
    if (b) { b.setAttribute('aria-pressed', String(want)); if (!RM()) g.fromTo(b.querySelector('i'), { scale: 0.55 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' }); }
    describe();
    say(want ? W.shown(s.name) : W.hidden(s.name));
    return want;
  };

  /* ---------- events ---------- */
  const idxAt = (e) => {
    if (!geo || !geo.n) return -1;
    const box = svg.getBoundingClientRect(), px = (e.clientX - box.left) * (L.w / (box.width || 1));
    return geo.n === 1 ? 0 : clamp(Math.round((px - geo.l) / (geo.step || 1)), 0, geo.n - 1);
  };
  let touching = false;
  on(plot, 'pointermove', (e) => { if (e.pointerType !== 'mouse' && !touching) return; point(idxAt(e)); });
  on(plot, 'pointerdown', (e) => { if (e.pointerType === 'mouse') return; touching = true; point(idxAt(e)); });
  on(plot, 'pointerup', () => { touching = false; });
  on(plot, 'pointercancel', () => { touching = false; });
  on(plot, 'pointerleave', (e) => { if (e.pointerType === 'mouse') point(-1); });
  on(document, 'pointerdown', (e) => { if (hov >= 0 && !plot.contains(e.target)) point(-1); });
  on(plot, 'keydown', (e) => {
    const n = labels.length;
    if (!n) return;
    const k = e.key;
    let i;
    if (k === 'ArrowRight') i = hov < 0 ? 0 : Math.min(n - 1, hov + 1);
    else if (k === 'ArrowLeft') i = hov < 0 ? n - 1 : Math.max(0, hov - 1);
    else if (k === 'Home') i = 0;
    else if (k === 'End') i = n - 1;
    else if (k === 'Escape' && hov >= 0) i = -1;
    else return;
    e.preventDefault();
    point(i, { speak: true });
  });
  on(plot, 'blur', () => { if (!plot.matches(':hover')) point(-1); });
  if (legend) {
    on(legend, 'click', (e) => { const b = e.target.closest('.gk-lc__key'); if (b) toggle(b.dataset.name, null, b); });
    const dim = (nm) => S.forEach((s) => s.g.classList.toggle('gk-is-dim', nm != null && s.name !== nm));
    on(legend, 'pointerover', (e) => { const b = e.target.closest('.gk-lc__key'); if (b && b.getAttribute('aria-pressed') === 'true') dim(b.dataset.name); });
    on(legend, 'pointerleave', () => dim(null));
    on(legend, 'focusin', (e) => { const b = e.target.closest('.gk-lc__key'); if (b && b.getAttribute('aria-pressed') === 'true') dim(b.dataset.name); });
    on(legend, 'focusout', () => dim(null));
  }

  /* ---------- build ---------- */
  S = (o.series || []).map(make);
  S.forEach((s) => ser.append(s.g));
  dA = dB = domain();
  layout();
  lA = lB;
  syncTicks(false);
  draw();
  paintLegend();
  describe();
  intro();

  let lastW = Math.round(plot.clientWidth), rz = 0;
  const relayout = () => { killIntro(); layout(); if (!tween) lA = lB; draw(); };
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(() => { const w = Math.round(plot.clientWidth); if (!w || w === lastW) return; lastW = w; relayout(); });
  });
  ro.observe(plot);
  document.fonts?.ready.then(() => { if (ac.signal.aborted) return; layout(); if (!tween) lA = lB; draw(); });   // labels measured with the real font

  const api = {
    root,
    get labels() { return labels.slice(); },
    get series() { return S.filter((s) => !s.leaving).map((s) => ({ name: s.name, data: s.b.slice(), shown: s.on })); },
    update(next = {}) {
      retarget(() => {
        if (next.labels) labels = next.labels.map(String);
        const n = labels.length;
        if (next.series) {
          const keep = new Set(), order = [];
          next.series.forEach((d, k) => {
            const nm = String(d.name ?? `Series ${k + 1}`);
            let s = S.find((x) => x.name === nm && !keep.has(x));
            if (s) {
              s.leaving = false; s.b = norm(d.data, n);
              if (d.hidden != null) s.on = !d.hidden;
              if (d.tone != null || d.color != null) { s.color = toColor(d.tone ?? d.color, 0); paintColor(s); }
            } else { s = make({ ...d, name: nm }, k); s.va = 0; }
            keep.add(s); order.push(s);
          });
          S.forEach((s) => { if (!keep.has(s)) { s.leaving = true; order.push(s); } });
          S = order;
          S.forEach((s) => ser.append(s.g));
        } else S.forEach((s) => { s.b = norm(s.b, n); });
        paintLegend();
      });
      describe();
      return api;
    },
    highlight(index) { point(index == null ? -1 : index, { tell: false }); return api; },
    toggle: (nm, onOff) => toggle(nm, onOff),
    destroy() {
      ac.abort(); ro.disconnect(); cancelAnimationFrame(rz);
      tween?.kill(); g.killTweensOf([T, hx]);
      if (tip) g.killTweensOf(tip);
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  return api;
};
