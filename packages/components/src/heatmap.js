/* Calendar heatmap ("busy days"): one small square per day, weeks as columns and weekdays as rows,
   the darker the square the busier the day. Month names sit on top, a “Less ▢▢▢▢ More” key below.
   How it moves: when the heatmap first scrolls into view the squares grow and fade in week by week,
   left to right. Hovering a square (or moving with the arrow keys) shows a small card above it —
   “Tue 3 Dec · 14 bookings” — that glides from square to square. set(data) re-shades every square in
   a ripple that spreads out from the focused (or picked, or last) day, and squares whose level
   changed give a small pop. Picking a day gives it a ring.
   Keyboard: the ARIA grid pattern with one day in the Tab order — ↑ ↓ a day, ← → a week,
   Home / End the start or end of that week, Ctrl + Home / End the first or last day,
   Page Up / Page Down a month, Enter or Space picks the day. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const DAY = 864e5;
/** 'YYYY-MM-DD' (or a Date) → days since 1970. Dates only: the time of day is ignored. */
const toN = (v) => {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Math.floor(v);
  if (v instanceof Date) return Number.isNaN(+v) ? null : Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) / DAY;
  const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
  return y && m && d ? Date.UTC(y, m - 1, d) / DAY : null;
};
const parts = (n) => { const d = new Date(n * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
/** Days since 1970 → a local Date at midnight (what the callbacks hand back). */
const toDate = (n) => { const p = parts(n); return new Date(p.y, p.m, p.d); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v) => (v === null ? null : v == null || v === '' || !Number.isFinite(+v) ? 0 : +v);   // missing → 0, null → no data
const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)', ink: 'var(--gk-ink-2)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const toColor = (t) => TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : t && /^[#\w\s(),.%-]+$/.test(t) ? String(t) : 'var(--gk-accent)');
const SUN = 19729;   // 2024-01-07, a Sunday (days since 1970)

const WORDS = {
  label: 'Activity',
  keys: 'Arrow keys move by day and by week, Page Up and Page Down by month, Enter picks a day.',
  less: 'Less', more: 'More',
  count: (v, text) => (v == null ? 'No data' : text),     // “14 bookings”
  tip: (day, count) => `${day} · ${count}`,                // the hover card
  cell: (day, count) => `${day}, ${count}`,                // what a screen reader reads for a square
  range: (lo, hi) => (hi == null ? `${lo}+` : lo === hi ? lo : `${lo}–${hi}`),   // key squares on hover
  summary: (label, from, to, total, best) => `${label}, ${from} to ${to}. Total ${total}.${best ? ` Busiest day: ${best}.` : ''}`,
  selected: (day) => `${day} picked`,
};
let uid = 0;

/**
 * const hm = heatmap(el, {
 *   data: [{ date: '2026-12-03' | Date, value: 14 }, …]   // a missing day counts as 0, value: null = no data
 *         | (date) => number | null,                     // or a function asked for every day on show
 *   end: new Date(),          // the last day on show (default today)
 *   weeks: 26,                // columns
 *   weekStart: 1,             // 1 = Monday, 0 = Sunday (the top row)
 *   levels: 4,                // shades above “nothing”: a count (split up to the busiest day)
 *                             // or thresholds, e.g. [1, 5, 10, 20] (level 1 from 1, level 4 from 20)
 *   tone: 'accent' | 'good' | 'warn' | 'bad' | 'teal' | 'rose' | … or any CSS colour,
 *   format: (v) => string,    // the number in the card and labels (default Intl, in locale)
 *   locale: 'en',             // day and month names through Intl
 *   words: { label, keys, less, more, count, tip, cell, range, summary, selected },
 *   onSelect(day, hm)         // day = { date, value, level }; a click, Enter or Space
 * })
 * hm.set(data) · hm.select(date | null) · hm.value · hm.destroy()
 */
export const heatmap = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { data: [], end: null, weeks: 26, weekStart: 1, levels: 4, tone: 'accent', format: null, locale: 'en', words: null, onSelect: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = `gk-hmap${++uid}`;
  const nf = new Intl.NumberFormat(o.locale);
  const fmtV = (v) => (o.format ? String(o.format(v)) : nf.format(v));
  const dtf = (opt) => new Intl.DateTimeFormat(o.locale, { timeZone: 'UTC', ...opt });
  const fShort = dtf({ weekday: 'short', day: 'numeric', month: 'short' });
  const fLong = dtf({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fDate = dtf({ day: 'numeric', month: 'short', year: 'numeric' });
  const fMonth = dtf({ month: 'short' }), fWd = dtf({ weekday: 'short' });
  const at = (f, n) => f.format(new Date(n * DAY));

  /* ---------- the days on show ---------- */
  const weeks = clamp(Math.round(+o.weeks || 26), 1, 106);
  const ws = ((Math.round(+o.weekStart) || 0) % 7 + 7) % 7;
  const endN = toN(o.end) ?? toN(new Date());
  const rowOf = (n) => (parts(n).w - ws + 7) % 7;
  const startN = endN - rowOf(endN) - (weeks - 1) * 7;
  const colOf = (n) => Math.floor((n - startN) / 7);

  /* ---------- values and levels ---------- */
  let vals = new Map(), top = 0, thr = null, nLev = 4;
  const read = (data) => {
    vals = new Map();
    if (typeof data === 'function') for (let n = startN; n <= endN; n++) vals.set(n, num(data(toDate(n))));
    else {
      (data || []).forEach((d) => {
        const n = toN(d?.date);
        if (n == null || n < startN || n > endN) return;
        const v = num(d.value), had = vals.get(n);
        vals.set(n, v == null ? (had ?? null) : (had ?? 0) + v);
      });
    }
    top = 0;
    vals.forEach((v) => { if (v != null && v > top) top = v; });
    thr = Array.isArray(o.levels) ? o.levels.map(Number).filter(Number.isFinite).sort((a, b) => a - b) : null;
    nLev = thr ? Math.max(1, thr.length) : clamp(Math.round(+o.levels || 4), 1, 9);
  };
  const valOf = (n) => (vals.has(n) ? vals.get(n) : 0);
  const levelOf = (v) => {
    if (v == null) return 0;
    if (thr) { let k = 0; while (k < thr.length && v >= thr[k]) k++; return k; }
    return v <= 0 || top <= 0 ? 0 : clamp(Math.ceil((v / top) * nLev - 1e-9), 1, nLev);
  };
  /** How much of the tone a level gets: 0 → the empty colour, the top level → the full tone. */
  const pOf = (k) => (k <= 0 ? 0 : nLev === 1 ? 100 : Math.round(24 + (76 * (k - 1)) / (nLev - 1)));
  const countText = (v) => W.count(v, v == null ? '' : fmtV(v));

  /* ---------- markup ---------- */
  let sel = null;
  const cellHTML = (n) => {
    if (n > endN) return '<div class="gk-hmap__cell gk-is-pad" role="gridcell" aria-hidden="true"></div>';
    const v = valOf(n);
    return `<div class="gk-hmap__cell${v == null ? ' gk-is-none' : ''}${n === sel ? ' gk-is-sel' : ''}" role="gridcell" tabindex="-1" data-n="${n}" data-c="${colOf(n)}" data-r="${rowOf(n)}"`
      + ` aria-selected="${n === sel}" aria-label="${esc(W.cell(at(fLong, n), countText(v)))}" style="--gk-p:${pOf(levelOf(v))}%"></div>`;
  };
  const monthsHTML = () => {
    const firsts = [];
    for (let c = 0; c < weeks; c++) {
      for (let k = 0; k < 7; k++) { const n = startN + c * 7 + k; if (n <= endN && parts(n).d === 1) { firsts.push([c, n]); break; } }
    }
    if (!firsts.length || firsts[0][0] > 2) firsts.unshift([0, startN]);   // name the first month unless a new one starts right away
    return firsts.map(([c, n]) => `<span style="--gk-c:${c}">${esc(at(fMonth, n))}</span>`).join('');
  };
  const daysHTML = () => Array.from({ length: 7 }, (_, k) => {
    const wd = (ws + k) % 7;
    return `<span>${wd === 1 || wd === 3 || wd === 5 ? esc(at(fWd, SUN + wd)) : ''}</span>`;
  }).join('');
  const rowsHTML = () => Array.from({ length: 7 }, (_, k) => `<div class="gk-hmap__row" role="row">${Array.from({ length: weeks }, (__, c) => cellHTML(startN + c * 7 + k)).join('')}</div>`).join('');

  read(o.data);
  el.innerHTML = `<div class="gk-hmap" style="--gk-hm-weeks:${weeks};--gk-hm-c:${esc(toColor(o.tone))}">`
    + '<div class="gk-hmap__scroll"><div class="gk-hmap__body">'
    + `<div class="gk-hmap__months" aria-hidden="true">${monthsHTML()}</div>`
    + `<div class="gk-hmap__days" aria-hidden="true">${daysHTML()}</div>`
    + `<div class="gk-hmap__grid" role="grid" aria-readonly="true" aria-label="${esc(W.label)}" aria-describedby="${base}-s ${base}-k">${rowsHTML()}</div>`
    + '</div></div>'
    + `<div class="gk-hmap__foot"><span class="gk-hmap__legend" aria-hidden="true"><span>${esc(W.less)}</span>`
    + `${Array.from({ length: nLev + 1 }, (_, k) => `<i style="--gk-p:${pOf(k)}%"></i>`).join('')}<span>${esc(W.more)}</span></span></div>`
    + '<div class="gk-hmap__tip" aria-hidden="true"></div>'
    + `<span class="gk-hmap__sr" id="${base}-s"></span><span class="gk-hmap__sr" id="${base}-k">${esc(W.keys)}</span><span class="gk-hmap__sr" role="status"></span></div>`;
  const root = el.firstElementChild, $ = (s) => root.querySelector(s);
  const scroller = $('.gk-hmap__scroll'), grid = $('.gk-hmap__grid'), tip = $('.gk-hmap__tip'), sumEl = $(`#${base}-s`), live = $('[role="status"]');
  const cells = [...grid.querySelectorAll('.gk-hmap__cell:not(.gk-is-pad)')];
  const cellAt = new Map(cells.map((c) => [+c.dataset.n, c]));
  const say = (t) => { live.textContent = ''; live.textContent = t; };

  /* ---------- the summary and the key ---------- */
  const describe = () => {
    let total = 0, best = null;
    for (let n = startN; n <= endN; n++) { const v = valOf(n); if (v != null) { total += v; if (v > 0 && (best == null || v > valOf(best))) best = n; } }
    sumEl.textContent = W.summary(W.label, at(fDate, startN), at(fDate, endN), fmtV(total), best == null ? '' : W.cell(at(fLong, best), countText(valOf(best))));
    const keys = root.querySelectorAll('.gk-hmap__legend i');
    keys.forEach((k, i) => {
      let t = '';
      if (thr) t = i === 0 ? W.range(fmtV(0), thr.length ? fmtV(Math.max(0, thr[0] - 1)) : null) : W.range(fmtV(thr[i - 1]), i < thr.length ? fmtV(thr[i] - 1) : null);
      else if (top > 0) t = i === 0 ? fmtV(0) : W.range(fmtV(Math.floor(((i - 1) / nLev) * top) + 1), fmtV(Math.floor((i / nLev) * top)));
      k.title = t;
    });
  };

  /* ---------- the hover card ---------- */
  let tipOn = false, tipCell = null;
  const tipX = g.quickTo(tip, 'x', { duration: 0.26, ease: 'power3.out' });
  const tipY = g.quickTo(tip, 'y', { duration: 0.26, ease: 'power3.out' });
  const place = (cell, snap) => {
    const rb = root.getBoundingClientRect(), cb = cell.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const x = clamp(cb.left - rb.left + cb.width / 2 - w / 2, Math.min(0, rb.width - w), Math.max(0, rb.width - w));
    const y = cb.top - h - 8 < 0 ? cb.bottom - rb.top + 8 : cb.top - rb.top - h - 8;   // below the square when there is no room above
    if (snap || RM()) g.set(tip, { x, y }); else { tipX(x); tipY(y); }
  };
  const showTip = (cell) => {
    if (!cell || !cell.isConnected) return;
    const n = +cell.dataset.n;
    tip.textContent = W.tip(at(fShort, n), countText(valOf(n)));
    const was = tipOn;
    tipCell = cell; tipOn = true;
    place(cell, !was);
    if (!was) g.to(tip, { autoAlpha: 1, duration: RM() ? 0 : 0.16, overwrite: 'auto' });
  };
  const hideTip = () => {
    if (!tipOn) return;
    tipOn = false; tipCell = null;
    g.to(tip, { autoAlpha: 0, duration: RM() ? 0 : 0.12, overwrite: 'auto' });
  };

  /* ---------- focus (one day in the Tab order) and picking ---------- */
  let cur = endN;
  const roving = () => cells.forEach((c) => { c.tabIndex = +c.dataset.n === cur ? 0 : -1; });
  const paintSel = () => cells.forEach((c) => {
    const onIt = +c.dataset.n === sel;
    c.classList.toggle('gk-is-sel', onIt); c.setAttribute('aria-selected', String(onIt));
  });
  const info = (n) => { const v = valOf(n); return { date: toDate(n), value: v, level: levelOf(v) }; };
  const pick = (n, tell) => {
    sel = n; cur = n;
    paintSel(); roving();
    const c = cellAt.get(n);
    if (c && !RM()) g.fromTo(c, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' });
    if (tell) { say(W.selected(at(fLong, n))); o.onSelect?.(info(n), api); }
  };
  const go = (n) => {
    n = clamp(n, startN, endN);
    cur = n; roving();
    const c = cellAt.get(n);
    c?.focus();
    showTip(c);
  };

  /* ---------- first show: squares grow in week by week ---------- */
  let io = null, introOn = false;
  const step = Math.min(0.045, 0.75 / weeks);
  const killIntro = () => {
    io?.disconnect(); io = null;
    if (!introOn) return;
    introOn = false;
    g.killTweensOf(cells);
    g.set(cells, { clearProps: 'opacity,transform' });
  };
  const intro = () => {
    if (RM()) return;
    introOn = true;
    g.set(cells, { opacity: 0, scale: 0.35 });
    const play = () => {
      io?.disconnect(); io = null;
      g.to(cells, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)', clearProps: 'opacity,transform',
        stagger: (i, t) => +t.dataset.c * step + +t.dataset.r * 0.012, onComplete: () => { introOn = false; } });
      g.fromTo(root.querySelectorAll('.gk-hmap__months span, .gk-hmap__legend'), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power1.out', clearProps: 'opacity' });
    };
    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) play(); }, { threshold: 0.2 });
      io.observe(root);
    } else play();
  };

  /* ---------- input ---------- */
  on(grid, 'pointerover', (e) => { const c = e.target.closest?.('.gk-hmap__cell'); if (c && !c.classList.contains('gk-is-pad')) showTip(c); });
  on(grid, 'pointerleave', () => { const a = document.activeElement; if (a && cellAt.get(+a.dataset?.n) === a) showTip(a); else hideTip(); });
  on(grid, 'click', (e) => {
    const c = e.target.closest?.('.gk-hmap__cell'); if (!c || c.classList.contains('gk-is-pad')) return;
    const n = +c.dataset.n;
    cur = n; roving(); c.focus({ preventScroll: true });
    pick(n, true); showTip(c);
  });
  on(grid, 'focusin', (e) => {
    const c = e.target.closest?.('.gk-hmap__cell'); if (!c || c.classList.contains('gk-is-pad')) return;
    if (+c.dataset.n !== cur) { cur = +c.dataset.n; roving(); }
    showTip(c);
  });
  on(grid, 'focusout', (e) => { if (!grid.contains(e.relatedTarget) && !grid.matches(':hover')) hideTip(); });
  on(grid, 'keydown', (e) => {
    const c = e.target.closest?.('.gk-hmap__cell'); if (!c) return;
    const n = +c.dataset.n, r = rowOf(n), k = e.key, ctrl = e.ctrlKey || e.metaKey;
    let to = null;
    if (k === 'ArrowUp') to = n - 1;
    else if (k === 'ArrowDown') to = n + 1;
    else if (k === 'ArrowLeft') to = n - 7;
    else if (k === 'ArrowRight') to = n + 7;
    else if (k === 'Home') to = ctrl ? startN : n - r;
    else if (k === 'End') to = ctrl ? endN : n + 6 - r;
    else if (k === 'PageUp' || k === 'PageDown') {
      const p = parts(n), m = p.m + (k === 'PageUp' ? -1 : 1);
      const last = new Date(Date.UTC(p.y, m + 1, 0)).getUTCDate();
      to = Date.UTC(p.y, m, Math.min(p.d, last)) / DAY;
    } else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(n, true); return; }
    else if (k === 'Escape') { if (tipOn) { e.preventDefault(); hideTip(); } return; }
    if (to == null || e.altKey) return;
    e.preventDefault();
    go(to);
  });
  on(scroller, 'scroll', () => { if (tipOn && tipCell) place(tipCell, true); }, { passive: true });

  /* ---------- build ---------- */
  describe();
  roving();
  requestAnimationFrame(() => { if (!ac.signal.aborted) scroller.scrollLeft = scroller.scrollWidth; });   // the latest weeks in view
  intro();

  const api = {
    root,
    /** The picked day as a Date, or null. */
    get value() { return sel == null ? null : toDate(sel); },
    /** New numbers: every square re-shades in a ripple from the focused (or picked, or last) day. */
    set(data) {
      killIntro();
      o.data = data;
      const before = new Map(cells.map((c) => [c, levelOf(valOf(+c.dataset.n))]));
      read(data);
      const a = document.activeElement, from = a && cellAt.get(+a.dataset?.n) === a ? +a.dataset.n : sel ?? endN;
      const fc = colOf(from), fr = rowOf(from), gap = Math.min(0.03, 0.6 / Math.hypot(weeks, 7));
      const dist = (t) => Math.hypot(+t.dataset.c - fc, +t.dataset.r - fr);
      g.killTweensOf(cells);
      const changed = [];
      cells.forEach((c) => {
        const n = +c.dataset.n, v = valOf(n), lv = levelOf(v);
        c.__p = `${pOf(lv)}%`;
        c.classList.toggle('gk-is-none', v == null);
        c.setAttribute('aria-label', W.cell(at(fLong, n), countText(v)));
        if (lv !== before.get(c)) changed.push(c);
      });
      if (RM()) { cells.forEach((c) => c.style.setProperty('--gk-p', c.__p)); g.set(cells, { clearProps: 'transform' }); }
      else {
        g.to(cells, { '--gk-p': (i, t) => t.__p, duration: 0.4, ease: 'power2.out', stagger: (i, t) => dist(t) * gap });
        if (changed.length) g.fromTo(changed, { scale: 0.55 }, { scale: 1, duration: 0.55, ease: 'back.out(3)', clearProps: 'transform', stagger: (i, t) => dist(t) * gap });
      }
      describe();
      if (tipOn && tipCell) showTip(tipCell);
      return api;
    },
    /** Pick a day from code (no onSelect). null clears. */
    select(date) {
      const n = toN(date);
      if (n == null) { sel = null; paintSel(); return api; }
      if (n < startN || n > endN) return api;
      pick(n, false);
      return api;
    },
    destroy() {
      ac.abort(); io?.disconnect(); io = null;
      g.killTweensOf([...cells, tip, ...root.querySelectorAll('.gk-hmap__months span, .gk-hmap__legend')]);
      el.innerHTML = '';
    },
  };
  return api;
};
