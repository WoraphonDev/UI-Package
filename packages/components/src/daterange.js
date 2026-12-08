/* Date range picker: a month calendar for picking one date or a start and an end.
   Tap a start date (it pops with a ripple), then move over the days: a light band and a small tag
   follow you, counting the days (or nights). Tap the end date and the band fills in from start to
   end like ink. Days that cannot be picked are struck out, and a range may not run across them:
   the tag turns red and the day gives a shake. Months slide in from the side they come from.
   Arrow keys move day by day, Page Up / Page Down month by month. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const DAY = 864e5;
/** 'YYYY-MM-DD' (or a Date) → days since 1970. Dates only: the time of day is ignored. */
const toN = (v) => {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? Math.floor(v) : null;
  if (v instanceof Date) return Number.isNaN(+v) ? null : Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) / DAY;
  const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
  return y && m && d ? Date.UTC(y, m - 1, d) / DAY : null;   // not a 'YYYY-MM-DD' date: treated as none
};
const toS = (n) => (n == null ? null : new Date(n * DAY).toISOString().slice(0, 10));
const parts = (n) => { const d = new Date(n * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
const monthOf = (n) => { const p = parts(n); return Date.UTC(p.y, p.m, 1) / DAY; };
const addMonths = (first, k) => { const p = parts(first); return Date.UTC(p.y, p.m + k, 1) / DAY; };
const daysIn = (first) => { const p = parts(first); return new Date(Date.UTC(p.y, p.m + 1, 0)).getUTCDate(); };
const fmt = (n, locale, opt) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opt }).format(new Date(n * DAY));
const todayN = () => toN(new Date());

const WORDS = {
  prev: 'Previous month', next: 'Next month',
  count: (n, unit) => `${n} ${unit === 'nights' ? (n === 1 ? 'night' : 'nights') : n === 1 ? 'day' : 'days'}`,
  pickEnd: 'Now pick the end date.',
  picked: (text) => `Picked ${text}.`,
  blocked: 'Runs over days that are not free',
  tooShort: (text) => `At least ${text}`,
  tooLong: (text) => `At most ${text}`,
  off: 'not available', today: 'today',
};

/**
 * formatRange({ start, end }, { locale: 'en-GB', count: 'days', words }) → '4–7 Dec 2026 · 4 days'
 * A short label for a field or a button that shows the picked range.
 */
export const formatRange = (v, { locale = 'en-GB', count = 'days', words = {}, withCount = true } = {}) => {
  const W = { ...WORDS, ...words }, s = toN(v?.start), e = toN(v?.end);
  if (s == null) return '';
  const opt = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
  if (e == null || e === s) return fmt(s, locale, opt) + (withCount && e === s && count === 'days' ? ` · ${W.count(1, count)}` : '');
  const f = new Intl.DateTimeFormat(locale, opt);
  const text = f.formatRange ? f.formatRange(new Date(s * DAY), new Date(e * DAY)) : `${f.format(new Date(s * DAY))} – ${f.format(new Date(e * DAY))}`;
  return text + (withCount ? ` · ${W.count(count === 'nights' ? e - s : e - s + 1, count)}` : '');
};

/**
 * const dp = dateRange(el, {
 *   mode: 'range' | 'single',
 *   value: { start: '2026-12-04', end: '2026-12-07' } (or '2026-12-04' in single mode),
 *   months: 1 | 2 (two side by side; drops to one when the box is narrow),
 *   min, max: '2026-12-01'  (days outside are not available),
 *   disabled: ['2026-12-24', { start, end }, …] or (date) => true,   // days that cannot be picked
 *   count: 'days' (4–7 Dec = 4 days) | 'nights' (4–7 Dec = 3 nights),
 *   minDays: 1, maxDays: 0 (no limit), counted in the same unit,
 *   blockSpan: true (a range may not run across a day that is not free),
 *   presets: [{ label: 'Next 7 days', days: 7 } | { label, start, end }],
 *   locale: 'en-GB', weekStart: 1 (Monday; 0 = Sunday), words: { … },
 *   onChange({ start, end, count }, dp)   // end is null while the end is still to be picked
 *   onInvalid(reason, dp)                 // 'blocked' | 'short' | 'long' | 'off'
 * })
 * dp.value · dp.set(value) · dp.clear() · dp.go('2027-01-01' | +1 | -1) · dp.destroy()
 */
export const dateRange = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const W = { ...WORDS, ...opts.words };
  const o = { mode: 'range', months: 1, locale: 'en-GB', weekStart: 1, count: 'days', minDays: 1, maxDays: 0, blockSpan: true, presets: [], ...opts };
  const single = o.mode === 'single';
  const min = toN(o.min), max = toN(o.max), today = todayN();

  // days that cannot be picked
  const offSet = new Set(), offRanges = [];
  if (Array.isArray(o.disabled)) o.disabled.forEach((d) => { if (d && typeof d === 'object' && !(d instanceof Date)) offRanges.push([toN(d.start), toN(d.end ?? d.start)]); else offSet.add(toN(d)); });
  const isOff = (n) => (min != null && n < min) || (max != null && n > max) || offSet.has(n)
    || offRanges.some(([a, b]) => n >= a && n <= b) || (typeof o.disabled === 'function' && !!o.disabled(toS(n)));

  let s = null, e = null, hover = null, focusN = null, lastBad = null;
  const v0 = typeof o.value === 'string' ? { start: o.value, end: o.value } : o.value;
  if (v0?.start) { s = toN(v0.start); e = single ? s : toN(v0.end); }
  let view = monthOf(s ?? (min != null && min > today ? min : today));
  let shown = o.months;

  const countOf = (a, b) => (o.count === 'nights' ? b - a : b - a + 1);
  const countText = (n) => W.count(n, o.count);
  const val = () => ({ start: toS(s), end: toS(e), count: s != null && e != null ? countOf(s, e) : null });
  /** Why a range from a to b cannot be picked, or '' when it can. */
  const why = (a, b) => {
    if (isOff(a) || (o.count === 'days' && isOff(b))) return 'off';
    const n = countOf(a, b);
    if (n < Math.max(1, o.minDays)) return 'short';
    if (o.maxDays && n > o.maxDays) return 'long';
    if (o.blockSpan) { const last = o.count === 'nights' ? b - 1 : b; for (let k = a + 1; k <= last; k++) if (isOff(k)) return 'blocked'; }
    return '';
  };
  const reasonText = (r) => (r === 'blocked' ? W.blocked : r === 'short' ? W.tooShort(countText(o.minDays)) : r === 'long' ? W.tooLong(countText(o.maxDays)) : W.off);

  const root = document.createElement('div');
  root.className = `gk-rp${single ? ' gk-rp--single' : ''}`;
  root.setAttribute('role', 'group');
  el.innerHTML = ''; el.append(root);

  const presetBtns = () => (o.presets.length && !single
    ? `<div class="gk-rp__presets" role="group">${o.presets.map((p, i) => `<button type="button" class="gk-rp__preset" data-p="${i}" aria-pressed="false">${esc(p.label)}</button>`).join('')}</div>` : '');

  const monthHTML = (first, k) => {
    const lead = (parts(first).w - o.weekStart + 7) % 7, n = daysIn(first);
    const wk = Array.from({ length: 7 }, (_, i) => fmt(toN('2024-01-01') + ((o.weekStart + i + 6) % 7), o.locale, { weekday: 'narrow' }));
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="gk-rp__x" aria-hidden="true"></span>';
    for (let d = 0; d < n; d++) {
      const day = first + d, col = (lead + d) % 7;
      const edge = `${col === 0 || d === 0 ? ' gk-is-row-s' : ''}${col === 6 || d === n - 1 ? ' gk-is-row-e' : ''}`;
      const off = isOff(day);
      const label = `${fmt(day, o.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${day === today ? `, ${W.today}` : ''}${off ? `, ${W.off}` : ''}`;
      cells += `<button type="button" class="gk-rp__d${edge}${day === today ? ' gk-is-today' : ''}${off ? ' gk-is-off' : ''}" data-n="${day}" tabindex="-1" aria-label="${esc(label)}"${off ? ' aria-disabled="true"' : ''}><span class="gk-rp__bg"></span><span class="gk-rp__n">${parts(day).d}</span></button>`;
    }
    return `<div class="gk-rp__month" data-k="${k}"><div class="gk-rp__title" aria-live="polite">${esc(fmt(first, o.locale, { month: 'long', year: 'numeric' }))}</div><div class="gk-rp__wk" aria-hidden="true">${wk.map((w) => `<span>${esc(w)}</span>`).join('')}</div><div class="gk-rp__grid">${cells}</div></div>`;
  };

  const render = (dir = 0) => {
    const firstMonth = view, lastMonth = addMonths(view, shown - 1);
    root.innerHTML = `${presetBtns()}<div class="gk-rp__body"><div class="gk-rp__nav"><button type="button" class="gk-rp__arrow gk-rp__arrow--prev" aria-label="${esc(W.prev)}"${min != null && firstMonth <= monthOf(min) ? ' disabled' : ''}>${icon('chevL')}</button><button type="button" class="gk-rp__arrow gk-rp__arrow--next" aria-label="${esc(W.next)}"${max != null && lastMonth >= monthOf(max) ? ' disabled' : ''}>${icon('chevR')}</button></div>`
      + `<div class="gk-rp__months">${Array.from({ length: shown }, (_, k) => monthHTML(addMonths(view, k), k)).join('')}</div></div>`
      + '<div class="gk-rp__tip" aria-hidden="true"></div><div class="gk-rp__sr" role="status"></div>';
    paint();
    roving();
    if (dir && !RM()) {
      g.fromTo(root.querySelectorAll('.gk-rp__grid, .gk-rp__wk'), { x: 28 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.38, ease: 'power3.out', stagger: 0.03, clearProps: 'transform,opacity' });
      g.fromTo(root.querySelectorAll('.gk-rp__title'), { y: 10 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
  };

  const cells = () => [...root.querySelectorAll('.gk-rp__d')];
  const cellOf = (n) => root.querySelector(`.gk-rp__d[data-n="${n}"]`);
  const say = (t) => { const sr = root.querySelector('.gk-rp__sr'); if (sr) sr.textContent = t; };

  /** Put the classes on every day for the picked range and the preview. */
  const paint = () => {
    const picking = !single && s != null && e == null && hover != null && hover >= s;
    const pv = picking ? why(s, hover) : '';
    cells().forEach((c) => {
      const n = +c.dataset.n;
      const inR = s != null && e != null && n > s && n < e, isS = n === s, isE = e != null && n === e;
      c.classList.toggle('gk-is-s', isS); c.classList.toggle('gk-is-e', isE && !single);
      c.classList.toggle('gk-is-one', isS && (e === s || e == null));
      c.classList.toggle('gk-is-in', inR);
      c.classList.toggle('gk-is-pv', picking && n > s && n < hover);
      c.classList.toggle('gk-is-pv-e', picking && n === hover && n !== s);
      c.classList.toggle('gk-is-pv-s', picking && isS && hover > s);
      c.classList.toggle('gk-is-bad', picking && !!pv && n > s && n <= hover);
      c.setAttribute('aria-pressed', String(isS || isE));
    });
    root.querySelectorAll('.gk-rp__preset').forEach((b) => { const r = presetRange(o.presets[+b.dataset.p]); b.setAttribute('aria-pressed', String(!!r && r[0] === s && r[1] === e)); });
    tip(picking ? hover : null, pv);
  };

  /** The small tag over the day under the pointer: the count so far, or why it cannot be picked. */
  let tipShown = false;
  const tip = (n, bad) => {
    const t = root.querySelector('.gk-rp__tip'); if (!t) return;
    const c = n != null && cellOf(n);
    if (!c) { if (tipShown) { tipShown = false; if (RM()) t.classList.remove('gk-is-on'); else g.to(t, { opacity: 0, scale: 0.85, duration: 0.15, onComplete: () => t.classList.remove('gk-is-on') }); } return; }
    t.textContent = bad ? reasonText(bad) : countText(countOf(s, n));
    t.classList.toggle('gk-is-bad', !!bad);
    const rb = root.getBoundingClientRect(), cb = c.getBoundingClientRect();
    const x = Math.max(4, Math.min(rb.width - t.offsetWidth - 4, cb.left - rb.left + cb.width / 2 - t.offsetWidth / 2)), y = cb.top - rb.top - t.offsetHeight - 6;
    t.classList.add('gk-is-on');
    if (RM()) { g.set(t, { x, y, opacity: 1, scale: 1 }); }
    else if (!tipShown) g.fromTo(t, { x, y: y + 6, opacity: 0, scale: 0.85 }, { y, opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2.4)', overwrite: true });
    else g.to(t, { x, y, opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out', overwrite: true });
    tipShown = true;
  };

  /** Only one day takes Tab: the focused one, else the end, the start, today or the first free day. */
  const roving = () => {
    const list = cells(); if (!list.length) return;
    const pick = [focusN, e, s, today].find((n) => n != null && cellOf(n)) ?? +list.find((c) => !c.classList.contains('gk-is-off'))?.dataset.n ?? +list[0].dataset.n;
    list.forEach((c) => { c.tabIndex = +c.dataset.n === pick ? 0 : -1; });
  };

  const pop = (c) => {
    if (!c || RM()) return;
    g.fromTo(c.querySelector('.gk-rp__n'), { scale: 1 }, { keyframes: { scale: [1, 0.82, 1.1, 1] }, duration: 0.42, ease: 'power2.out', clearProps: 'transform' });
    const ring = document.createElement('span'); ring.className = 'gk-rp__ring'; c.append(ring);
    g.fromTo(ring, { scale: 0.6, opacity: 0.9 }, { scale: 1.7, opacity: 0, duration: 0.55, ease: 'power2.out', onComplete: () => ring.remove() });
  };
  const shake = (c) => { if (c && !RM()) g.fromTo(c, { x: 0 }, { keyframes: { x: [0, -5, 4, -3, 2, 0] }, duration: 0.38, ease: 'power2.out', clearProps: 'transform' }); };
  /** The band fills in from start to end, day by day. */
  const fill = () => {
    if (RM()) return;
    const band = cells().filter((c) => c.classList.contains('gk-is-in') || c.classList.contains('gk-is-e') || (c.classList.contains('gk-is-s') && !c.classList.contains('gk-is-one'))).map((c) => c.querySelector('.gk-rp__bg'));
    g.fromTo(band, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.26, ease: 'power2.out', stagger: Math.min(0.03, 0.4 / Math.max(1, band.length)), clearProps: 'transform' });
    pop(cellOf(e));
  };

  const emit = () => o.onChange?.(val(), api);
  const choose = (n) => {
    const c = cellOf(n);
    const endPick = !single && s != null && e == null && n > s;
    if (isOff(n) && !(endPick && o.count === 'nights')) { shake(c); o.onInvalid?.('off', api); return; }   // with nights, the day you leave may be taken
    focusN = n;
    if (single) { s = e = n; hover = null; paint(); pop(c); say(W.picked(formatRange(val(), { locale: o.locale, count: o.count, words: W, withCount: false }))); emit(); return; }
    if (s == null || e != null || n < s || n === lastBad) {   // a new start (or a second tap on a day that could not end the range)
      lastBad = null;
      s = n; e = null; hover = null; paint(); pop(c); say(W.pickEnd); emit(); return;
    }
    if (n === s && o.count === 'nights') return;
    const bad = why(s, n);
    if (bad) { hover = n; lastBad = n; paint(); shake(c); o.onInvalid?.(bad, api); say(reasonText(bad)); return; }
    lastBad = null;
    e = n; hover = null; paint(); fill();
    say(W.picked(formatRange(val(), { locale: o.locale, count: o.count, words: W })));
    emit();
  };

  const presetRange = (p) => {
    if (!p) return null;
    if (p.start) return [toN(p.start), toN(p.end ?? p.start)];
    if (p.days) { const a = Math.max(today, min ?? today); return [a, a + (o.count === 'nights' ? p.days : p.days - 1)]; }
    return null;
  };
  const setRange = (a, b, { animate = true, quiet = false } = {}) => {
    s = a; e = single ? a : b; hover = null; focusN = e ?? s;
    const target = s == null ? view : monthOf(s);
    const outside = s != null && (target < view || monthOf(e ?? s) > addMonths(view, shown - 1));
    if (outside) { const dir = target < view ? -1 : 1; view = target; render(animate ? dir : 0); } else paint();
    roving();
    if (animate && e != null) fill();
    if (!quiet) emit();
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  root.addEventListener('click', (ev) => {
    const d = ev.target.closest('.gk-rp__d'); if (d) { choose(+d.dataset.n); return; }
    const a = ev.target.closest('.gk-rp__arrow'); if (a && !a.disabled) { api.go(a.classList.contains('gk-rp__arrow--prev') ? -1 : 1); return; }
    const p = ev.target.closest('.gk-rp__preset');
    if (p) { const r = presetRange(o.presets[+p.dataset.p]); if (r && !why(r[0], r[1])) setRange(r[0], r[1]); else { shake(p); o.onInvalid?.(r ? why(r[0], r[1]) : 'off', api); } }
  }, on);
  root.addEventListener('pointerover', (ev) => {
    if (single || s == null || e != null || ev.pointerType === 'touch') return;
    const d = ev.target.closest('.gk-rp__d'); const n = d ? +d.dataset.n : null;
    if (n !== hover) { hover = n; paint(); }
  }, on);
  root.addEventListener('pointerleave', () => { if (hover != null) { hover = null; paint(); } }, on);
  root.addEventListener('keydown', (ev) => {
    const d = ev.target.closest('.gk-rp__d'); if (!d) return;
    const n = +d.dataset.n, p = parts(n);
    const lead = (p.w - o.weekStart + 7) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -lead, End: 6 - lead }[ev.key];
    let to = step != null ? n + step : null;
    if (ev.key === 'PageUp' || ev.key === 'PageDown') { const m = addMonths(monthOf(n), ev.key === 'PageUp' ? -1 : 1); to = m + Math.min(p.d, daysIn(m)) - 1; }
    if (to == null) return;
    ev.preventDefault();
    if (min != null && to < min) to = min; if (max != null && to > max) to = max;
    focusN = to;
    const first = view, last = addMonths(view, shown - 1);
    if (monthOf(to) < first || monthOf(to) > last) { const dir = monthOf(to) < first ? -1 : 1; view = monthOf(to) < first ? monthOf(to) : addMonths(monthOf(to), -(shown - 1)); render(dir); }
    roving();
    if (!single && s != null && e == null) { hover = to >= s ? to : null; paint(); }
    cellOf(to)?.focus();
  }, on);
  root.addEventListener('focusin', (ev) => { const d = ev.target.closest('.gk-rp__d'); if (d) focusN = +d.dataset.n; }, on);

  // two months side by side only when there is room
  let raf = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {                 // next frame, so the change does not loop the observer
      if (!root.isConnected) return;
      const want = o.months > 1 && root.clientWidth < 540 ? 1 : o.months;
      if (want !== shown) { shown = want; render(); }
    });
  });
  ro.observe(root);

  const api = {
    el: root, opts: o,
    get value() { return val(); },
    /** Pick from code: { start, end } (or a date in single mode). null clears. */
    set(v, { animate = true } = {}) {
      if (v == null) return api.clear();
      const x = typeof v === 'string' ? { start: v, end: v } : v;
      setRange(toN(x.start), toN(x.end ?? (single ? x.start : null)), { animate, quiet: true });
      return api;
    },
    clear() {
      s = e = hover = null; focusN = null; paint(); roving(); say('');
      emit(); return api;
    },
    /** Show another month: a date, or a number of months to move by. */
    go(where) {
      const next = typeof where === 'number' ? addMonths(view, where) : monthOf(toN(where));
      if (next === view) return api;
      const dir = next > view ? 1 : -1; view = next; render(dir);
      say(fmt(view, o.locale, { month: 'long', year: 'numeric' }));
      return api;
    },
    destroy() { ac.abort(); ro.disconnect(); cancelAnimationFrame(raf); el.innerHTML = ''; },
  };
  render();
  return api;
};
