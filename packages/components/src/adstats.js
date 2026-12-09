/* Ad stats: a card that tells an advertiser (or a seller who paid to promote a listing) how the ad is doing.
   Up top: impressions, clicks, click rate (worked out for you) and, when you pass what was spent, the spend
   and the cost per click. Each number counts up when the card comes into view and carries a small change
   against the previous period (▲ 12% in green when it got better, ▼ in red when it got worse; for the cost
   per click lower is better). Under them a small chart: daily impressions as a soft area whose line draws
   itself in, clicks as bars (or a second line). Point at the chart, drag a finger along it, or focus it and
   use the arrow keys: a dot snaps to each day and a little card shows that day's numbers.
   At the bottom the campaign: a status pill (Running, Paused, Ended, Scheduled), "Day 4 of 7 · 3 days
   left" over a bar that fills, and optional buttons (Pause / Resume, Extend). update() changes it all in
   place: numbers count from where they were and the chart morphs. With reduced motion it just shows. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { spinner } from './spinner.js';
import { speak, uid, takeOver, own } from './util.js';

const WORDS = localized('adStats', {
  title: 'Ad performance',
  impressions: 'Impressions',
  clicks: 'Clicks',
  ctr: 'Click rate',
  spend: 'Spent',
  cpc: 'Cost per click',
  vs: 'vs previous period',
  up: 'up', down: 'down', same: 'no change',
  status: { running: 'Running', paused: 'Paused', ended: 'Ended', scheduled: 'Scheduled' },
  day: (d, n) => `Day ${d} of ${n}`,
  left: (n) => (n <= 0 ? 'Last day' : n === 1 ? '1 day left' : `${n} days left`),
  startsIn: (n) => (n <= 1 ? 'Starts tomorrow' : `Starts in ${n} days`),
  ran: (n) => `Ran for ${n} ${n === 1 ? 'day' : 'days'}`,
  progress: 'Campaign progress',
  actions: { pause: 'Pause', resume: 'Resume', extend: 'Extend' },
  chart: 'Daily impressions and clicks',
  keys: 'Use the left and right arrow keys to read each day.',
  point: (date, imp, clk, ctr) => `${date}: ${imp} impressions, ${clk} clicks, ${ctr} click rate`,
  summary: (n, imp, clk) => `${n} days. ${imp} impressions and ${clk} clicks in total.`,
});
const ICONS = { pause: 'pause', resume: 'play', extend: 'calendar' };

/* dates: a Date, 'YYYY-MM-DD' (read as a local day) or ms → a day number */
const toDate = (v) => {
  if (v instanceof Date) return v;
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); }
  return new Date(v);
};
const dayNo = (v) => { const d = toDate(v); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const sum = (list, k) => list.reduce((a, x) => a + (+x?.[k] || 0), 0);
const r1 = (v) => Math.round(v * 10) / 10;

/* Smooth line through points that never overshoots (Steffen's monotone tangents). */
const smooth = (pts) => {
  const n = pts.length;
  if (n < 2) return n ? `M${pts[0][0]},${pts[0][1]}` : '';
  const h = [], d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) { h[i] = pts[i + 1][0] - pts[i][0] || 1; d[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const p = (d[i - 1] * h[i] + d[i] * h[i - 1]) / (h[i - 1] + h[i]);
    m[i] = (Math.sign(d[i - 1]) + Math.sign(d[i])) * Math.min(Math.abs(d[i - 1]), Math.abs(d[i]), 0.5 * Math.abs(p));
  }
  let s = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], k = h[i] / 3;
    s += `C${(x0 + k).toFixed(1)},${(y0 + m[i] * k).toFixed(1)} ${(x1 - k).toFixed(1)},${(y1 - m[i + 1] * k).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return s;
};

/**
 * const ad = adStats(el, {
 *   title: 'Ad performance', sub: '',        // card heading and a line under it
 *   daily: [{ date: '2026-12-01', impressions: 820, clicks: 31, spend?: 40 }],
 *   previous: { impressions, clicks, spend },// totals of the period before (or compare: [...daily-like rows])
 *   spend: null,                             // total spent (else the sum of daily spend, if any); null = no money tiles
 *   start, end, today,                       // campaign days (Date, 'YYYY-MM-DD' or ms); today defaults to now
 *   status: null,                            // 'running' | 'paused' | 'ended' | 'scheduled' (null = from the dates)
 *   actions: [],                             // 'pause' (Pause/Resume by status), 'extend', or { id, label, icon, primary }
 *   clicksAs: 'bars',                        // 'bars' | 'line'
 *   chart: true,
 *   format: (n) => n.toLocaleString(),       // money (spend, cost per click)
 *   number: (n) => n.toLocaleString(),       // counts (impressions, clicks)
 *   date: (d) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
 *   words: { title, impressions, clicks, ctr, spend, cpc, vs, status: {…}, day, left, startsIn, ran, actions: {…}, … },
 *   onAction(id, ad),                        // may return a promise (button busy; 'pause'/'resume' then flip the status; false = don't)
 * })
 * ad.totals · ad.status · ad.update(opts) · ad.el · ad.destroy()
 */
export const adStats = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { title: null, sub: '', daily: [], previous: null, compare: null, spend: null, start: null, end: null, today: null, status: null, actions: [], clicksAs: 'bars', chart: true, format: null, number: null, date: null, words: null, onAction: null, ...opts };
  let W = {}, seen = false, dead = false, hover = -1, shown = [], status = 'running', dims = { w: 0, h: 0 }, morph = null;
  const words = () => { W = { ...WORDS, ...o.words, status: { ...WORDS.status, ...o.words?.status }, actions: { ...WORDS.actions, ...o.words?.actions } }; };
  words();
  const money = (n) => (o.format ? String(o.format(n)) : (+n).toLocaleString(undefined, { maximumFractionDigits: 2 }));
  const count = (n) => (o.number ? String(o.number(n)) : Math.round(n).toLocaleString());
  const pct = (n) => `${r1(n).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const dateText = (v) => (o.date ? String(o.date(toDate(v))) : toDate(v).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }));
  const fmtOf = { impressions: count, clicks: count, ctr: pct, spend: money, cpc: money };

  el.innerHTML = '<section class="gk-ads"><header class="gk-ads__head"><div class="gk-ads__titles"><h3 class="gk-ads__title"></h3><p class="gk-ads__sub"></p></div><span class="gk-ads__pill"><i></i><span></span></span></header>'
    + '<dl class="gk-ads__metrics"></dl>'
    + '<div class="gk-ads__chart" tabindex="0" role="group" aria-roledescription="chart"><svg aria-hidden="true" focusable="false"></svg><div class="gk-ads__tip" aria-hidden="true"></div></div>'
    + '<div class="gk-ads__axis" aria-hidden="true"><span class="gk-ads__d0"></span><span class="gk-ads__legend"></span><span class="gk-ads__d1"></span></div>'
    + '<div class="gk-ads__camp"><div class="gk-ads__camptx"><span class="gk-ads__daytx"></span><span class="gk-ads__lefttx"></span></div><div class="gk-ads__track" role="progressbar" aria-valuemin="0"><i></i></div></div>'
    + '<div class="gk-ads__actions"></div><span class="gk-ads__sr" role="status"></span></section>';
  const root = el.firstElementChild;
  const $ = (s) => root.querySelector(s);
  const metricsEl = $('.gk-ads__metrics'), chartEl = $('.gk-ads__chart'), svg = $('svg'), tip = $('.gk-ads__tip');
  const fill = $('.gk-ads__track i'), track = $('.gk-ads__track'), actionsEl = $('.gk-ads__actions'), sr = $('.gk-ads__sr');
  const say = (t) => speak(sr, t);

  /* ---------- numbers ---------- */
  const totals = () => {
    const d = o.daily || [];
    const imp = sum(d, 'impressions'), clk = sum(d, 'clicks');
    const daySpend = d.some((x) => x?.spend != null) ? sum(d, 'spend') : null;
    const spend = o.spend != null ? +o.spend : daySpend;
    const t = { impressions: imp, clicks: clk, ctr: imp ? (clk / imp) * 100 : 0 };
    if (spend != null) { t.spend = spend; t.cpc = clk ? spend / clk : 0; }
    return t;
  };
  const before = () => {
    const p = o.previous || (Array.isArray(o.compare) ? { impressions: sum(o.compare, 'impressions'), clicks: sum(o.compare, 'clicks'), spend: o.compare.some((x) => x?.spend != null) ? sum(o.compare, 'spend') : null } : null);
    if (!p) return null;
    const t = { impressions: +p.impressions || 0, clicks: +p.clicks || 0 };
    t.ctr = t.impressions ? (t.clicks / t.impressions) * 100 : 0;
    if (p.spend != null) { t.spend = +p.spend; t.cpc = t.clicks ? t.spend / t.clicks : 0; }
    return t;
  };
  const delta = (k, now, prev) => {
    if (!prev || prev[k] == null || !prev[k]) return '';
    const ch = ((now[k] - prev[k]) / prev[k]) * 100, a = Math.abs(ch);
    if (a < 0.05) return `<span class="gk-ads__delta gk-is-flat">– 0%<span class="gk-ads__sr"> ${esc(W.same)} ${esc(W.vs)}</span></span>`;
    const up = ch > 0, good = k === 'cpc' ? !up : up;
    const n = a >= 10 ? Math.round(a) : r1(a);
    return `<span class="gk-ads__delta ${good ? 'gk-is-good' : 'gk-is-bad'}"><span aria-hidden="true">${up ? '▲' : '▼'}</span> ${n.toLocaleString()}%<span class="gk-ads__sr"> ${esc(up ? W.up : W.down)} ${esc(W.vs)}</span></span>`;
  };
  const drawMetrics = (animate) => {
    const now = totals(), prev = before();
    const keys = Object.keys(now);
    const sameKeys = shown.join() === keys.join();
    if (!sameKeys) {
      metricsEl.innerHTML = keys.map((k) => `<div class="gk-ads__m" data-k="${k}"><dt>${esc(W[k])}</dt><dd><b class="gk-ads__v">${esc(fmtOf[k](seen ? now[k] : 0))}</b><span class="gk-ads__dl"></span></dd></div>`).join('');
      shown = keys;
    } else keys.forEach((k) => { metricsEl.querySelector(`[data-k="${k}"] dt`).textContent = W[k]; });
    keys.forEach((k, i) => {
      const box = metricsEl.querySelector(`[data-k="${k}"]`), v = box.querySelector('.gk-ads__v');
      const dl = box.querySelector('.gk-ads__dl'), html = delta(k, now, prev);
      if (dl.innerHTML !== html) { dl.innerHTML = html; if (animate && seen && html && !RM()) g.fromTo(dl.firstElementChild, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, delay: 0.5 + i * 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }); }
      if (!seen) return;
      if (animate && !RM()) M.count(v, now[k], fmtOf[k], { duration: 1, delay: i * 0.06, from: v.__v ?? 0 });
      else v.textContent = fmtOf[k](now[k]);
      v.__v = now[k];
    });
  };

  /* ---------- chart ---------- */
  const PAD = { t: 12, r: 6, b: 6, l: 6 };
  const geom = (rows) => {
    const { w, h } = dims, n = rows.length;
    const iw = Math.max(1, w - PAD.l - PAD.r), ih = Math.max(1, h - PAD.t - PAD.b);
    const maxI = Math.max(1, ...rows.map((r) => +r.impressions || 0)), maxC = Math.max(1, ...rows.map((r) => +r.clicks || 0));
    const x = (i) => PAD.l + (n < 2 ? iw / 2 : (i * iw) / (n - 1));
    const yI = (v) => PAD.t + ih - (v / maxI) * ih;
    const cH = o.clicksAs === 'line' ? ih * 0.75 : ih * 0.42;
    const yC = (v) => PAD.t + ih - (v / maxC) * cH;
    return { n, iw, ih, x, yI, yC, base: PAD.t + ih, bw: Math.max(2, Math.min(14, (iw / Math.max(1, n)) * 0.42)) };
  };
  const paths = (rows, G) => {
    const ptsI = rows.map((r, i) => [G.x(i), G.yI(+r.impressions || 0)]);
    const line = smooth(ptsI);
    const area = ptsI.length ? `${line}L${ptsI[ptsI.length - 1][0].toFixed(1)},${G.base}L${ptsI[0][0].toFixed(1)},${G.base}Z` : '';
    const ptsC = rows.map((r, i) => [G.x(i), G.yC(+r.clicks || 0)]);
    return { line, area, cline: smooth(ptsC), ptsI, ptsC };
  };
  const gradId = uid('gk-ads-g');
  const drawChart = (animate) => {
    const rows = o.daily || [];
    chartEl.hidden = !o.chart || !rows.length;
    $('.gk-ads__axis').hidden = chartEl.hidden;
    if (chartEl.hidden) return;
    dims = { w: chartEl.clientWidth, h: chartEl.clientHeight };
    if (!dims.w) return;
    const G = geom(rows), P = paths(rows, G);
    svg.setAttribute('viewBox', `0 0 ${dims.w} ${dims.h}`);
    const bars = o.clicksAs === 'line' ? `<path class="gk-ads__cline" d="${P.cline}" pathLength="1"/>`
      : `<g class="gk-ads__bars">${rows.map((r, i) => { const y = G.yC(+r.clicks || 0); return `<rect x="${(G.x(i) - G.bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${G.bw.toFixed(1)}" height="${Math.max(0, G.base - y).toFixed(1)}" rx="${Math.min(3, G.bw / 2).toFixed(1)}"/>`; }).join('')}</g>`;
    svg.innerHTML = `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0"${styleAttr(`stop-color:var(--gk-ads-c);stop-opacity:.28`)}/><stop offset="1"${styleAttr(`stop-color:var(--gk-ads-c);stop-opacity:0`)}/></linearGradient></defs>`
      + `<line class="gk-ads__base" x1="${PAD.l}" x2="${dims.w - PAD.r}" y1="${G.base}" y2="${G.base}"/>`
      + `${bars}<path class="gk-ads__area" d="${P.area}" fill="url(#${gradId})"/><path class="gk-ads__line" d="${P.line}" pathLength="1"/>`
      + `<line class="gk-ads__guide" y1="${PAD.t - 6}" y2="${G.base}"/><circle class="gk-ads__dot" r="4.5"/><circle class="gk-ads__cdot" r="3.5"/>`;
    svg.__rows = rows.map((r) => ({ ...r }));
    $('.gk-ads__d0').textContent = dateText(rows[0].date);
    $('.gk-ads__d1').textContent = rows.length > 1 ? dateText(rows[rows.length - 1].date) : '';
    $('.gk-ads__legend').innerHTML = `<span><i class="gk-ads__ki"></i>${esc(W.impressions)}</span><span><i class="gk-ads__kc${o.clicksAs === 'line' ? ' gk-is-line' : ''}"></i>${esc(W.clicks)}</span>`;
    const t = totals();
    chartEl.setAttribute('aria-label', `${W.chart}. ${W.summary(rows.length, count(t.impressions), count(t.clicks))} ${W.keys}`);
    if (hover >= 0) point(Math.min(hover, rows.length - 1), false);
    if (animate && !RM()) {
      const line = svg.querySelector('.gk-ads__line'), area = svg.querySelector('.gk-ads__area');
      g.fromTo(line, { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', clearProps: 'stroke-dasharray,stroke-dashoffset' });
      g.fromTo(area, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, delay: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' });
      const rects = svg.querySelectorAll('.gk-ads__bars rect');
      if (rects.length) g.fromTo(rects, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.5, stagger: Math.min(0.04, 0.6 / rects.length), delay: 0.2, ease: 'back.out(1.6)', clearProps: 'transform' });
      const cl = svg.querySelector('.gk-ads__cline');
      if (cl) g.fromTo(cl, { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 1.1, delay: 0.2, ease: 'power2.inOut', clearProps: 'stroke-dasharray,stroke-dashoffset' });
    }
  };
  /** Morph the old chart into the new numbers (same number of days), else draw it again. */
  const morphChart = (oldRows) => {
    const rows = o.daily || [];
    if (RM() || !seen || !oldRows || oldRows.length !== rows.length || !dims.w || chartEl.hidden) { drawChart(false); return; }
    morph?.kill();
    const target = rows;
    const p = { t: 0 };
    drawChart(false);   // new labels, legend and aria; then tween the shapes from the old numbers
    const G = () => geom(target);
    const mix = (t) => target.map((r, i) => ({ impressions: (+oldRows[i].impressions || 0) + ((+r.impressions || 0) - (+oldRows[i].impressions || 0)) * t, clicks: (+oldRows[i].clicks || 0) + ((+r.clicks || 0) - (+oldRows[i].clicks || 0)) * t }));
    const maxOld = { i: Math.max(1, ...oldRows.map((r) => +r.impressions || 0)), c: Math.max(1, ...oldRows.map((r) => +r.clicks || 0)) };
    const maxNew = { i: Math.max(1, ...target.map((r) => +r.impressions || 0)), c: Math.max(1, ...target.map((r) => +r.clicks || 0)) };
    const paint = () => {
      const rowsNow = mix(p.t), Gm = G();
      // scale between the old and the new maximum too, so the shape grows smoothly
      const mi = maxOld.i + (maxNew.i - maxOld.i) * p.t, mc = maxOld.c + (maxNew.c - maxOld.c) * p.t;
      const yI = (v) => PAD.t + Gm.ih - (v / mi) * Gm.ih;
      const cH = o.clicksAs === 'line' ? Gm.ih * 0.75 : Gm.ih * 0.42, yC = (v) => PAD.t + Gm.ih - (v / mc) * cH;
      const P = paths(rowsNow, { ...Gm, yI, yC });
      svg.querySelector('.gk-ads__line')?.setAttribute('d', P.line);
      svg.querySelector('.gk-ads__area')?.setAttribute('d', P.area);
      svg.querySelector('.gk-ads__cline')?.setAttribute('d', P.cline);
      svg.querySelectorAll('.gk-ads__bars rect').forEach((r, i) => { const y = yC(rowsNow[i].clicks); r.setAttribute('y', y.toFixed(1)); r.setAttribute('height', Math.max(0, Gm.base - y).toFixed(1)); });
    };
    paint();
    morph = g.to(p, { t: 1, duration: 0.7, ease: 'power3.inOut', onUpdate: paint, onComplete: () => { morph = null; } });
  };
  /** Snap the dot and the little card to day i. */
  const point = (i, speak) => {
    const rows = o.daily || [];
    if (i < 0 || !rows.length) { hover = -1; chartEl.classList.remove('gk-is-hover'); return; }
    hover = i;
    const G = geom(rows), r = rows[i];
    const x = G.x(i), yi = G.yI(+r.impressions || 0), yc = G.yC(+r.clicks || 0);
    chartEl.classList.add('gk-is-hover');
    const guide = svg.querySelector('.gk-ads__guide'), dot = svg.querySelector('.gk-ads__dot'), cdot = svg.querySelector('.gk-ads__cdot');
    guide?.setAttribute('x1', x); guide?.setAttribute('x2', x);
    dot?.setAttribute('cx', x); dot?.setAttribute('cy', yi);
    cdot?.setAttribute('cx', x); cdot?.setAttribute('cy', yc);
    svg.querySelectorAll('.gk-ads__bars rect').forEach((b, k) => b.classList.toggle('gk-is-on', k === i));
    const imp = +r.impressions || 0, clk = +r.clicks || 0, ctr = imp ? (clk / imp) * 100 : 0;
    tip.innerHTML = `<b>${esc(dateText(r.date))}</b><span><i class="gk-ads__ki"></i>${esc(count(imp))} <small>${esc(W.impressions)}</small></span><span><i class="gk-ads__kc${o.clicksAs === 'line' ? ' gk-is-line' : ''}"></i>${esc(count(clk))} <small>${esc(W.clicks)}</small></span><span class="gk-ads__tipctr">${esc(pct(ctr))} <small>${esc(W.ctr)}</small></span>`;
    const tw = tip.offsetWidth, left = Math.max(0, Math.min(dims.w - tw, x - tw / 2));
    const top = Math.max(0, yi - tip.offsetHeight - 12);
    if (RM() || !tip.__on) g.set(tip, { x: left, y: top }); else g.to(tip, { x: left, y: top, duration: 0.2, ease: 'power2.out', overwrite: true });
    tip.__on = true;
    if (speak) say(W.point(dateText(r.date), count(imp), count(clk), pct(ctr)));
  };
  const leave = () => { hover = -1; tip.__on = false; chartEl.classList.remove('gk-is-hover'); svg.querySelectorAll('.gk-ads__bars rect.gk-is-on').forEach((b) => b.classList.remove('gk-is-on')); };

  /* ---------- campaign ---------- */
  const camp = () => {
    const has = o.start != null && o.end != null;
    const today = dayNo(o.today ?? Date.now());
    let st = o.status, d = 0, n = 0;
    if (has) {
      const a = dayNo(o.start), b = dayNo(o.end);
      n = Math.max(1, b - a + 1); d = today - a + 1;
      if (!st) st = today < a ? 'scheduled' : today > b ? 'ended' : 'running';
    }
    return { has, st: st || 'running', d, n, today };
  };
  const drawCamp = (animate) => {
    const c = camp(), was = status;
    status = c.st;
    root.dataset.status = status;
    const pill = $('.gk-ads__pill');
    pill.className = `gk-ads__pill gk-ads__pill--${esc(status)}`;
    pill.lastElementChild.textContent = W.status[status] ?? status;
    if (animate && was !== status && !RM()) g.fromTo(pill, { scale: 0.85, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    const box = $('.gk-ads__camp');
    box.hidden = !c.has;
    if (!c.has) return;
    const day = Math.max(0, Math.min(c.n, c.d));
    let a = '', b = '', f = day / c.n;
    if (c.st === 'scheduled' || c.d < 1) { a = W.startsIn(1 - c.d); b = W.day(0, c.n); f = 0; }
    else if (c.st === 'ended' || c.d > c.n) { a = W.ran(c.n); b = ''; f = 1; }
    else { a = W.day(day, c.n); b = W.left(c.n - day); }
    $('.gk-ads__daytx').textContent = a; $('.gk-ads__lefttx').textContent = c.st === 'scheduled' ? '' : b;
    track.setAttribute('aria-label', W.progress); track.setAttribute('aria-valuemax', String(c.n));
    track.setAttribute('aria-valuenow', String(c.st === 'ended' ? c.n : Math.max(0, day))); track.setAttribute('aria-valuetext', [a, b].filter(Boolean).join(', '));
    if (!seen) { g.set(fill, { scaleX: 0 }); fill.__f = f; return; }
    g.killTweensOf(fill);
    if (animate && !RM()) g.to(fill, { scaleX: f, duration: 0.9, ease: 'power3.out' }); else g.set(fill, { scaleX: f });
    fill.__f = f;
  };
  const actionList = () => (o.actions || []).map((a) => {
    const x = typeof a === 'string' ? { id: a } : { ...a };
    if (x.id === 'pause' || x.id === 'resume') {
      if (status === 'ended' || status === 'scheduled') return null;
      x.id = status === 'paused' ? 'resume' : 'pause';
    }
    const fixed = x.id === 'pause' || x.id === 'resume';
    return { icon: ICONS[x.id], ...x, label: fixed || x.label == null ? (W.actions[x.id] ?? x.id) : x.label };
  }).filter(Boolean);
  const drawActions = () => {
    const list = actionList();
    actionsEl.hidden = !list.length;
    const html = list.map((a) => `<button type="button" class="gk-btn gk-btn--sm${a.primary ? ' gk-btn--primary' : ''}" data-act="${esc(a.id)}">${a.icon ? icon(a.icon) : ''}<span>${esc(a.label)}</span></button>`).join('');
    if (actionsEl.__html !== html) { actionsEl.innerHTML = html; actionsEl.__html = html; }
  };
  const drawHead = () => {
    $('.gk-ads__title').textContent = o.title ?? W.title;
    const sub = $('.gk-ads__sub'); sub.textContent = o.sub || ''; sub.hidden = !o.sub;
    root.setAttribute('aria-label', o.title ?? W.title);
  };

  /* ---------- show ---------- */
  const reveal = () => {
    if (seen || dead) return;
    seen = true; root.classList.add('gk-is-seen');
    drawMetrics(true);
    drawChart(true);
    g.killTweensOf(fill);
    if (RM()) g.set(fill, { scaleX: fill.__f || 0 }); else g.fromTo(fill, { scaleX: 0 }, { scaleX: fill.__f || 0, duration: 1, delay: 0.3, ease: 'power3.out' });
  };
  drawHead(); drawCamp(false); drawActions(); drawMetrics(false); drawChart(false);

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  const at = (e) => {
    const rows = o.daily || []; if (!rows.length) return -1;
    const r = chartEl.getBoundingClientRect(), G = geom(rows);
    const px = e.clientX - r.left;
    return rows.length < 2 ? 0 : Math.max(0, Math.min(rows.length - 1, Math.round(((px - PAD.l) / G.iw) * (rows.length - 1))));
  };
  chartEl.addEventListener('pointermove', (e) => { const i = at(e); if (i !== hover) point(i, false); }, on);
  chartEl.addEventListener('pointerdown', (e) => { point(at(e), false); }, on);
  chartEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') leave(); }, on);
  chartEl.addEventListener('blur', leave, on);
  chartEl.addEventListener('keydown', (e) => {
    const n = (o.daily || []).length; if (!n) return;
    let i = hover;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = hover < 0 ? 0 : Math.min(n - 1, hover + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = hover < 0 ? n - 1 : Math.max(0, hover - 1);
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = n - 1;
    else if (e.key === 'Escape') { leave(); return; }
    else return;
    e.preventDefault(); point(i, true);
  }, on);
  actionsEl.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const id = b.dataset.act;
    M.pop(b);
    let r;
    try { r = o.onAction?.(id, api); } catch (err) { r = Promise.reject(err); }
    if (r && typeof r.then === 'function') {
      const idle = () => { b.disabled = false; b.removeAttribute('aria-busy'); b.classList.remove('gk-is-busy'); b.querySelector('.gk-orb')?.remove(); };
      b.disabled = true; b.setAttribute('aria-busy', 'true'); b.classList.add('gk-is-busy');
      b.insertAdjacentHTML('afterbegin', spinner({ size: 14, tone: 'current', decorative: true, track: false }));
      try { r = await r; } catch { if (dead) return; idle(); M.shake(b); return; }
      if (dead) return;
      idle();
    }
    if (r === false) return;
    if (id === 'pause' || id === 'resume') {
      o.status = id === 'pause' ? 'paused' : 'running';
      drawCamp(true); drawActions();
      actionsEl.querySelector('[data-act="pause"], [data-act="resume"]')?.focus();
      say(W.status[status]);
    }
  }, on);

  let io = null, ro = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { io.disconnect(); io = null; reveal(); } }, { threshold: 0.25 });
    io.observe(root);
  } else reveal();
  if (typeof ResizeObserver === 'function') {
    let lastW = 0;
    ro = new ResizeObserver(() => { const w = chartEl.clientWidth; if (w && w !== lastW) { lastW = w; if (!morph) drawChart(false); } });
    ro.observe(chartEl);
  }

  const api = {
    el: root,
    get opts() { return o; },
    /** { impressions, clicks, ctr (percent), spend?, cpc? } */
    get totals() { return totals(); },
    get status() { return status; },
    /** Change any options; numbers count from where they were and the chart morphs. */
    update(next = {}) {
      const oldRows = svg.__rows;
      o = { ...o, ...next };
      words();
      drawHead(); drawCamp(true); drawActions(); drawMetrics(true);
      if ('daily' in next || 'clicksAs' in next || 'chart' in next) { if ('clicksAs' in next || 'chart' in next) drawChart(seen); else morphChart(oldRows); }
      else drawChart(false);
      return api;
    },
    destroy() {
      dead = true; ac.abort(); io?.disconnect(); ro?.disconnect(); morph?.kill();
      g.killTweensOf([fill, tip, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
