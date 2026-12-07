/* Ad booking: an advertiser books a spot for an ad on a site, in three steps on one card.
   (1) A small wireframe of a page (header banner, side box, in-feed, footer) drawn with plain boxes: each spot is a
   button with its price per day; a soft highlight glides from spot to spot and the chosen one glows.
   (2) A month calendar for that spot: sold-out days are struck through and cannot be picked, days that are partly
   sold say "1 left". Tap the first day, then the last: the days between fill in one after another like ink. A range
   may not run over a sold-out day, and is at least `minDays` long; a small tag says why when it cannot.
   (3) The total (days × price) rolls digit by digit to its new number, and "Book" hands everything to onBook, which
   may return a promise: the button waits, then shows a tick (or shakes and says it failed).
   On a narrow box the map sits above the calendar and everything stacks. With reduced motion things just change. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const DAY = 864e5;
/** 'YYYY-MM-DD' (or a Date, or days since 1970) → days since 1970. The time of day is ignored. */
const toN = (v) => {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Math.floor(v);
  if (v instanceof Date) return Number.isNaN(+v) ? null : Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) / DAY;
  const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
  return y && m && d ? Date.UTC(y, m - 1, d) / DAY : null;
};
const toS = (n) => (n == null ? null : new Date(n * DAY).toISOString().slice(0, 10));
const parts = (n) => { const d = new Date(n * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
const monthOf = (n) => { const p = parts(n); return Date.UTC(p.y, p.m, 1) / DAY; };
const addMonths = (first, k) => { const p = parts(first); return Date.UTC(p.y, p.m + k, 1) / DAY; };
const daysIn = (first) => { const p = parts(first); return new Date(Date.UTC(p.y, p.m + 1, 0)).getUTCDate(); };
const fmtD = (n, locale, opt) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opt }).format(new Date(n * DAY));
const AREAS = ['top', 'side', 'feed', 'bottom'];

const WORDS = {
  label: 'Book an ad',
  map: 'Where it shows',
  dates: 'When it runs',
  perDay: '/ day',
  prev: 'Previous month', next: 'Next month',
  today: 'today',
  left: (n) => `${n} left`,
  soldOut: 'sold out',
  past: 'not available',
  count: (n) => (n === 1 ? '1 day' : `${n} days`),
  times: (price, days) => `${price} × ${days}`,
  total: 'Total',
  pickPlace: 'Pick a spot on the page',
  pickStart: 'Pick the first day',
  pickEnd: 'Now pick the last day',
  short: (days) => `At least ${days}`,
  long: (days) => `At most ${days}`,
  blocked: 'Runs over sold-out days',
  cleared: 'Those days are not free for this spot. Pick again.',
  loading: 'Checking free days…',
  book: 'Book',
  booking: 'Booking…',
  booked: 'Booked',
  failed: "Couldn't book. Try again.",
};

/** Booked days in any of the accepted shapes → Map(day → how many are sold). */
const toCounts = (b) => {
  const m = new Map();
  if (!b) return m;
  if (Array.isArray(b)) b.forEach((d) => { const n = toN(d); if (n != null) m.set(n, (m.get(n) || 0) + 1); });   // a date listed twice = 2 sold
  else if (typeof b === 'object') Object.entries(b).forEach(([d, c]) => { const n = toN(d); if (n != null) m.set(n, (m.get(n) || 0) + (c === true ? Infinity : +c || 0)); });
  return m;
};

/**
 * const ab = adBooking(el, {
 *   placements: [{ id: 'top', label: 'Header banner', price: 1200, size: '728 × 90', area: 'top' | 'side' | 'feed' | 'bottom',
 *                  capacity, note }],      // capacity: ads that can share the spot on one day (default: opts.capacity)
 *   value: { placement: 'top', from: '2026-12-10', to: '2026-12-14' },
 *   booked: (placementId) => ['2026-12-12', …] | { '2026-12-12': 2, … } | a Promise of either,
 *           // or { [placementId]: [...] | {...} }, or one array for every spot. A date listed n times = n sold.
 *   capacity: 1,                 // ads per spot per day; partly sold days say "2 left"
 *   minDays: 1, maxDays: 0,      // 0 = no limit
 *   min: today, max: null,       // first / last day that can be booked
 *   locale: 'en-GB', weekStart: 1,
 *   format: (n) => n.toLocaleString(),   // money
 *   words: { … },                // every text (see WORDS)
 *   onChange(value, { days, total, placement }),
 *   onBook({ placement, from, to, days, total }) → anything | Promise   // false / a rejected promise = failed
 * })
 * ab.value · ab.total · ab.days · ab.set(value) · ab.update(opts) · ab.refresh() · ab.go(month | ±1) · ab.el · ab.destroy()
 */
export const adBooking = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { placements: [], value: null, booked: null, capacity: 1, minDays: 1, maxDays: 0, min: null, max: null, locale: 'en-GB', weekStart: 1, format: null, words: null, onChange: null, onBook: null, ...opts };
  let W = { ...WORDS, ...o.words };
  const money = (n) => (o.format ? String(o.format(n)) : Number(n).toLocaleString());
  const today = toN(new Date());
  const lo = () => toN(o.min) ?? today, hi = () => toN(o.max);

  /* ---------- state ---------- */
  let place = null, s = null, e = null, hover = null, focusN = null, lastBad = null;
  let sold = new Map(), loading = false, loadSeq = 0, state = 'idle', view = monthOf(lo()), dead = false;
  const pl = () => o.placements.find((p) => String(p.id) === String(place)) || null;
  const cap = () => Math.max(1, +(pl()?.capacity ?? o.capacity) || 1);
  const leftOn = (n) => cap() - (sold.get(n) || 0);
  const isPast = (n) => n < lo() || (hi() != null && n > hi());
  const isOff = (n) => isPast(n) || leftOn(n) <= 0;
  const days = () => (s != null && e != null ? e - s + 1 : 0);
  const total = () => (pl() ? days() * (+pl().price || 0) : 0);
  const val = () => ({ placement: place, from: toS(s), to: toS(e) });
  const why = (a, b) => {
    if (isOff(a) || isOff(b)) return 'off';
    const n = b - a + 1;
    if (n < Math.max(1, +o.minDays || 1)) return 'short';
    if (o.maxDays && n > o.maxDays) return 'long';
    for (let k = a + 1; k < b; k++) if (isOff(k)) return 'blocked';
    return '';
  };
  const reasonText = (r) => (r === 'blocked' ? W.blocked : r === 'short' ? W.short(W.count(o.minDays)) : r === 'long' ? W.long(W.count(o.maxDays)) : W.soldOut);

  /* ---------- markup ---------- */
  const root = document.createElement('div');
  root.className = 'gk-adb';
  root.setAttribute('role', 'group');
  el.innerHTML = ''; el.append(root);

  const zone = (p) => `<button type="button" class="gk-adb__zone gk-adb__zone--${AREAS.includes(p.area) ? p.area : 'feed'}" data-id="${esc(p.id)}" aria-pressed="false"`
    + ` aria-label="${esc(`${p.label}, ${money(+p.price || 0)} ${W.perDay}${p.size ? `, ${p.size}` : ''}`)}">`
    + `<b>${esc(p.label)}</b><small>${esc(money(+p.price || 0))}<span> ${esc(W.perDay)}</span></small>${p.size ? `<i>${esc(p.size)}</i>` : ''}</button>`;
  const fake = (k, cls = '') => Array.from({ length: k }, () => `<i class="gk-adb__fake${cls}"></i>`).join('');
  const mapHTML = () => {
    const by = (a) => o.placements.filter((p) => (AREAS.includes(p.area) ? p.area : 'feed') === a);
    const top = by('top'), side = by('side'), feed = by('feed'), bottom = by('bottom');
    // content cards with the in-feed spots between them
    let col = '<span class="gk-adb__card" aria-hidden="true">' + fake(2) + '</span>';
    feed.forEach((p) => { col += zone(p) + '<span class="gk-adb__card" aria-hidden="true">' + fake(2) + '</span>'; });
    if (!feed.length) col += '<span class="gk-adb__card" aria-hidden="true">' + fake(2) + '</span>';
    return `<div class="gk-adb__page"><div class="gk-adb__chrome" aria-hidden="true"><i></i><i></i><i></i><span></span></div>`
      + '<div class="gk-adb__canvas"><span class="gk-adb__glow" aria-hidden="true"></span>'
      + `<div class="gk-adb__nav" aria-hidden="true"><i></i>${fake(3, ' gk-adb__fake--s')}</div>`
      + (top.length ? `<div class="gk-adb__row">${top.map(zone).join('')}</div>` : '')
      + `<div class="gk-adb__mid${side.length ? '' : ' gk-adb__mid--one'}"><div class="gk-adb__feed">${col}</div>`
      + (side.length ? `<div class="gk-adb__side">${side.map(zone).join('')}<span class="gk-adb__card gk-adb__card--side" aria-hidden="true">${fake(3)}</span></div>` : '') + '</div>'
      + (bottom.length ? `<div class="gk-adb__row gk-adb__row--bottom">${bottom.map(zone).join('')}</div>` : '<div class="gk-adb__foot" aria-hidden="true"></div>')
      + '</div></div>';
  };

  const build = () => {
    root.setAttribute('aria-label', W.label);
    root.innerHTML = '<div class="gk-adb__in">'
      + `<section class="gk-adb__map"><h4 class="gk-adb__h"><span>1</span>${esc(W.map)}</h4>${mapHTML()}</section>`
      + `<section class="gk-adb__cal"><h4 class="gk-adb__h"><span>2</span>${esc(W.dates)}</h4><div class="gk-adb__month"></div></section>`
      + '<section class="gk-adb__sum"><div class="gk-adb__what"><b class="gk-adb__place"></b><span class="gk-adb__when"></span><span class="gk-adb__times"></span></div>'
      + `<div class="gk-adb__pay"><small>${esc(W.total)}</small><b class="gk-adb__total" aria-live="off"></b></div>`
      + `<button type="button" class="gk-btn gk-btn--primary gk-adb__book" disabled><span class="gk-adb__tick" aria-hidden="true">${icon('check')}</span><span class="gk-adb__word">${esc(W.book)}</span></button>`
      + '<p class="gk-adb__hint" role="status"></p></section>'
      + '</div><div class="gk-adb__tip" aria-hidden="true"></div>';
    renderMonth(0);
    paintZones(false);
    summary(false);
  };
  const q = (sel) => root.querySelector(sel);

  /* ---------- the calendar ---------- */
  const monthHTML = () => {
    const first = view, lead = (parts(first).w - o.weekStart + 7) % 7, n = daysIn(first);
    const wk = Array.from({ length: 7 }, (_, i) => fmtD(toN('2024-01-01') + ((o.weekStart + i + 6) % 7), o.locale, { weekday: 'narrow' }));
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span aria-hidden="true"></span>';
    for (let d = 0; d < n; d++) {
      const day = first + d, col = (lead + d) % 7;
      const edge = `${col === 0 || d === 0 ? ' gk-is-row-s' : ''}${col === 6 || d === n - 1 ? ' gk-is-row-e' : ''}`;
      cells += `<button type="button" class="gk-adb__d${edge}${day === today ? ' gk-is-today' : ''}" data-n="${day}" tabindex="-1"><span class="gk-adb__bg"></span><span class="gk-adb__n">${parts(day).d}</span><small class="gk-adb__left"></small></button>`;
    }
    const prevOff = first <= monthOf(lo()), nextOff = hi() != null && first >= monthOf(hi());
    return `<div class="gk-adb__top"><button type="button" class="gk-adb__arrow" data-go="-1" aria-label="${esc(W.prev)}"${prevOff ? ' disabled' : ''}>${icon('chevL')}</button>`
      + `<b class="gk-adb__title" aria-live="polite">${esc(fmtD(first, o.locale, { month: 'long', year: 'numeric' }))}</b>`
      + `<button type="button" class="gk-adb__arrow" data-go="1" aria-label="${esc(W.next)}"${nextOff ? ' disabled' : ''}>${icon('chevR')}</button></div>`
      + `<div class="gk-adb__wk" aria-hidden="true">${wk.map((w) => `<span>${esc(w)}</span>`).join('')}</div><div class="gk-adb__grid">${cells}</div>`
      + `<div class="gk-adb__wait" aria-hidden="true">${esc(W.loading)}</div>`;
  };
  const cells = () => [...root.querySelectorAll('.gk-adb__d')];
  const cellOf = (n) => root.querySelector(`.gk-adb__d[data-n="${n}"]`);
  const renderMonth = (dir) => {
    const box = q('.gk-adb__month');
    box.innerHTML = monthHTML();
    paintDays();
    roving();
    if (dir && !RM()) {
      g.fromTo(box.querySelectorAll('.gk-adb__grid, .gk-adb__wk'), { x: 26 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.36, ease: 'power3.out', stagger: 0.03, clearProps: 'transform,opacity' });
      g.fromTo(box.querySelector('.gk-adb__title'), { y: 8 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
  };
  /** Classes and names on every day: sold out, partly sold, the range and the preview. */
  const paintDays = () => {
    const box = q('.gk-adb__month'); if (!box) return;
    box.classList.toggle('gk-is-loading', loading);
    const picking = s != null && e == null && hover != null && hover >= s;
    const pv = picking ? why(s, hover) : '';
    const c = cap();
    cells().forEach((b) => {
      const n = +b.dataset.n, past = isPast(n), left = leftOn(n), out = !past && left <= 0, few = !past && left > 0 && left < c && !!place;
      b.classList.toggle('gk-is-past', past);
      b.classList.toggle('gk-is-sold', out);
      b.classList.toggle('gk-is-few', few);
      b.querySelector('.gk-adb__left').textContent = out ? '' : few ? W.left(left) : '';
      const isS = n === s, isE = e != null && n === e;
      b.classList.toggle('gk-is-s', isS); b.classList.toggle('gk-is-e', isE);
      b.classList.toggle('gk-is-one', isS && (e === s || e == null));
      b.classList.toggle('gk-is-in', s != null && e != null && n > s && n < e);
      b.classList.toggle('gk-is-pv', picking && n > s && n < hover);
      b.classList.toggle('gk-is-pv-e', picking && n === hover && n !== s);
      b.classList.toggle('gk-is-pv-s', picking && isS && hover > s);
      b.classList.toggle('gk-is-bad', picking && !!pv && n > s && n <= hover);
      b.setAttribute('aria-pressed', String(isS || isE));
      const name = `${fmtD(n, o.locale, { weekday: 'long', day: 'numeric', month: 'long' })}${n === today ? `, ${W.today}` : ''}${past ? `, ${W.past}` : out ? `, ${W.soldOut}` : few ? `, ${W.left(left)}` : ''}`;
      b.setAttribute('aria-label', name);
      if (past || out || loading) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
    });
    tip(picking ? hover : null, pv);
  };
  const roving = () => {
    const list = cells(); if (!list.length) return;
    const pick = [focusN, e, s, today].find((n) => n != null && cellOf(n)) ?? +(list.find((b) => !b.classList.contains('gk-is-past'))?.dataset.n ?? list[0].dataset.n);
    list.forEach((b) => { b.tabIndex = +b.dataset.n === pick ? 0 : -1; });
  };

  /* the small tag over the day under the pointer: the count so far, or why not */
  let tipOn = false;
  const tip = (n, bad) => {
    const t = q('.gk-adb__tip'); if (!t) return;
    const c = n != null && cellOf(n);
    if (!c) { if (tipOn) { tipOn = false; if (RM()) { t.classList.remove('gk-is-on'); g.set(t, { opacity: 0 }); } else g.to(t, { opacity: 0, scale: 0.85, duration: 0.15, overwrite: true, onComplete: () => t.classList.remove('gk-is-on') }); } return; }
    t.textContent = bad ? reasonText(bad) : W.count(n - s + 1);
    t.classList.toggle('gk-is-bad', !!bad);
    const rb = root.getBoundingClientRect(), cb = c.getBoundingClientRect();
    const x = Math.max(4, Math.min(rb.width - t.offsetWidth - 4, cb.left - rb.left + cb.width / 2 - t.offsetWidth / 2)), y = cb.top - rb.top - t.offsetHeight - 4;
    t.classList.add('gk-is-on');
    if (RM()) g.set(t, { x, y, opacity: 1, scale: 1 });
    else if (!tipOn) g.fromTo(t, { x, y: y + 6, opacity: 0, scale: 0.85 }, { y, opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2.4)', overwrite: true });
    else g.to(t, { x, y, opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out', overwrite: true });
    tipOn = true;
  };
  const popDay = (c) => {
    if (!c || RM()) return;
    g.fromTo(c.querySelector('.gk-adb__n'), { scale: 1 }, { keyframes: { scale: [1, 0.84, 1.1, 1] }, duration: 0.4, ease: 'power2.out', clearProps: 'transform' });
  };
  const shake = (c) => { if (c && !RM()) g.fromTo(c, { x: 0 }, { keyframes: { x: [0, -5, 4, -3, 2, 0] }, duration: 0.36, ease: 'power2.out', clearProps: 'transform' }); };
  /** The band fills in from the first day to the last, day by day. */
  const fill = () => {
    if (RM()) return;
    const band = cells().filter((b) => b.classList.contains('gk-is-in') || b.classList.contains('gk-is-e') || (b.classList.contains('gk-is-s') && !b.classList.contains('gk-is-one'))).map((b) => b.querySelector('.gk-adb__bg'));
    g.fromTo(band, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.24, ease: 'power2.out', stagger: Math.min(0.035, 0.45 / Math.max(1, band.length)), clearProps: 'transform' });
    popDay(cellOf(e));
  };

  /* ---------- the map ---------- */
  const paintZones = (animate) => {
    const zones = [...root.querySelectorAll('.gk-adb__zone')];
    const on = zones.find((z) => z.dataset.id === String(place));
    zones.forEach((z) => { z.setAttribute('aria-pressed', String(z === on)); z.classList.toggle('gk-is-on', z === on); });
    const glow = q('.gk-adb__glow');
    root.classList.toggle('gk-has-place', !!on);
    if (!on) { g.set(glow, { opacity: 0 }); return; }
    M.indicator(glow, on, { animate, radius: 9 });
    if (animate && !RM()) g.fromTo(on, { scale: 0.96 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
  };

  /* ---------- the summary ---------- */
  let shownTotal = null;
  const summary = (animate = true) => {
    const p = pl(), n = days();
    const placeEl = q('.gk-adb__place'), when = q('.gk-adb__when'), times = q('.gk-adb__times'), tot = q('.gk-adb__total');
    placeEl.textContent = p ? p.label : W.pickPlace;
    placeEl.classList.toggle('gk-is-empty', !p);
    when.textContent = s == null ? (p ? W.pickStart : '') : e == null ? W.pickEnd : rangeText();
    times.textContent = p && n ? W.times(money(+p.price || 0), W.count(n)) : p ? `${money(+p.price || 0)} ${W.perDay}` : '';
    const t = total(), text = money(t);
    if (shownTotal !== text) {
      if (animate && shownTotal != null && !RM()) M.odometer(tot, text, { duration: 0.7, stagger: 0.05, from: shownTotal });
      else { M.odometer.clear(tot); tot.textContent = text; }
      shownTotal = text;
    }
    root.classList.toggle('gk-has-dates', n > 0);
    const ready = !!p && n > 0 && !loading;
    const b = q('.gk-adb__book');
    b.disabled = !ready || state !== 'idle';
    if (state !== 'busy') setBtn(state === 'done' ? 'done' : 'idle');
  };
  const rangeText = () => {
    const f = new Intl.DateTimeFormat(o.locale, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const a = new Date(s * DAY), b = new Date(e * DAY);
    const txt = s === e ? f.format(a) : f.formatRange ? f.formatRange(a, b) : `${f.format(a)} – ${f.format(b)}`;
    return `${txt} · ${W.count(days())}`;
  };
  const hint = (t) => { const h = q('.gk-adb__hint'); if (h) h.textContent = t || ''; };
  const setBtn = (st) => {
    const b = q('.gk-adb__book'); if (!b) return;
    const word = b.querySelector('.gk-adb__word'), txt = st === 'busy' ? W.booking : st === 'done' ? W.booked : W.book;
    b.classList.toggle('gk-is-busy', st === 'busy'); b.classList.toggle('gk-is-done', st === 'done');
    b.setAttribute('aria-busy', String(st === 'busy'));
    if (word.textContent !== txt) {
      if (RM()) word.textContent = txt;
      else g.fromTo(word, { yPercent: 0, opacity: 1 }, { yPercent: -60, opacity: 0, duration: 0.14, ease: 'power2.in', onComplete: () => { word.textContent = txt; g.fromTo(word, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'back.out(2)', clearProps: 'transform,opacity' }); } });
    }
  };
  const emit = () => o.onChange?.(val(), { days: days(), total: total(), placement: pl() });
  const fresh = () => { if (state === 'done') state = 'idle'; };

  /* ---------- availability ---------- */
  const loadSold = (animate = true, quiet = false) => {
    const seq = ++loadSeq;
    const raw = !place ? null : typeof o.booked === 'function' ? o.booked(place) : Array.isArray(o.booked) ? o.booked : o.booked?.[place];
    const apply = (b) => {
      if (dead || seq !== loadSeq) return;
      sold = toCounts(b); loading = false;
      // a picked range that now runs over sold days is dropped
      if (s != null && (isOff(s) || (e != null && why(s, e)))) { s = e = null; hover = null; hint(W.cleared); if (!quiet) emit(); }
      paintDays(); roving(); summary(animate);
      if (animate && !RM()) {
        const x = cells().filter((b) => b.classList.contains('gk-is-sold') || b.classList.contains('gk-is-few'));
        if (x.length) g.fromTo(x, { opacity: 0.2, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', stagger: Math.min(0.02, 0.3 / Math.max(1, x.length)), clearProps: 'transform,opacity' });
      }
    };
    if (raw && typeof raw.then === 'function') {
      loading = true; paintDays(); summary(false);
      raw.then(apply, () => apply(null));
    } else apply(raw);
  };

  /* ---------- choosing ---------- */
  const choosePlace = (id, { animate = true, quiet = false } = {}) => {
    if (String(id) === String(place)) return;
    fresh();
    place = o.placements.some((p) => String(p.id) === String(id)) ? id : null;
    hint('');
    paintZones(animate);
    loadSold(animate);
    summary(animate);
    if (!quiet) emit();
  };
  const chooseDay = (n) => {
    if (loading) return;
    fresh();
    const c = cellOf(n);
    if (isOff(n)) { shake(c); hint(isPast(n) ? '' : W.soldOut); return; }
    focusN = n;
    if (s == null || e != null || n < s || n === lastBad) {
      lastBad = null; s = n; e = null; hover = null;
      paintDays(); popDay(c); hint(''); summary(); emit(); return;
    }
    const bad = why(s, n);
    if (bad) { hover = n; lastBad = n; paintDays(); shake(c); hint(reasonText(bad)); return; }
    lastBad = null; e = n; hover = null;
    paintDays(); fill(); hint(''); summary(); emit();
  };
  const go = (where, focus) => {
    const next = typeof where === 'number' ? addMonths(view, where) : monthOf(toN(where));
    if (next == null || next === view) return;
    const dir = next > view ? 1 : -1; view = next; renderMonth(dir);
    if (focus != null) cellOf(focus)?.focus();
  };
  const book = async () => {
    const p = pl(); if (!p || !days() || state === 'busy') return;
    const detail = { placement: p, from: toS(s), to: toS(e), days: days(), total: total() };
    state = 'busy'; setBtn('busy'); q('.gk-adb__book').disabled = true; hint('');
    let ok = true;
    try { ok = (await o.onBook?.(detail)) !== false; } catch { ok = false; }
    if (dead) return;
    const b = q('.gk-adb__book');
    if (ok) { state = 'done'; setBtn('done'); if (!RM()) M.pop(b); hint(''); }
    else { state = 'idle'; setBtn('idle'); if (!RM()) M.shake(b); hint(W.failed); }
    b.disabled = state === 'done' || !(pl() && days());
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  root.addEventListener('click', (ev) => {
    const z = ev.target.closest('.gk-adb__zone'); if (z) { choosePlace(z.dataset.id); return; }
    const d = ev.target.closest('.gk-adb__d'); if (d) { chooseDay(+d.dataset.n); return; }
    const a = ev.target.closest('.gk-adb__arrow'); if (a && !a.disabled) { go(+a.dataset.go); return; }
    if (ev.target.closest('.gk-adb__book')) book();
  }, on);
  root.addEventListener('pointerover', (ev) => {
    if (s == null || e != null || ev.pointerType === 'touch') return;
    const d = ev.target.closest('.gk-adb__d'); const n = d ? +d.dataset.n : null;
    if (n !== hover) { hover = n; paintDays(); }
  }, on);
  root.addEventListener('pointerleave', () => { if (hover != null && e == null) { hover = null; paintDays(); } }, on);
  root.addEventListener('keydown', (ev) => {
    const z = ev.target.closest('.gk-adb__zone');
    if (z && /^Arrow/.test(ev.key)) {           // arrow keys walk the spots
      const zs = [...root.querySelectorAll('.gk-adb__zone')], i = zs.indexOf(z);
      const k = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1;
      ev.preventDefault(); zs[(i + k + zs.length) % zs.length].focus(); return;
    }
    const d = ev.target.closest('.gk-adb__d'); if (!d) return;
    const n = +d.dataset.n, p = parts(n), lead = (p.w - o.weekStart + 7) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -lead, End: 6 - lead }[ev.key];
    let to = step != null ? n + step : null;
    if (ev.key === 'PageUp' || ev.key === 'PageDown') { const m = addMonths(monthOf(n), ev.key === 'PageUp' ? -1 : 1); to = m + Math.min(p.d, daysIn(m)) - 1; }
    if (to == null) return;
    ev.preventDefault();
    if (to < lo()) to = lo(); if (hi() != null && to > hi()) to = hi();
    focusN = to;
    if (monthOf(to) !== view) go(monthOf(to));
    roving();
    if (s != null && e == null) { hover = to >= s ? to : null; paintDays(); }
    cellOf(to)?.focus();
  }, on);
  root.addEventListener('focusin', (ev) => { const d = ev.target.closest('.gk-adb__d'); if (d) focusN = +d.dataset.n; }, on);
  // keep the glow on its spot when the card changes size
  let raf = 0;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (root.isConnected && place != null) M.indicator(q('.gk-adb__glow'), q('.gk-adb__zone.gk-is-on'), { animate: false, radius: 9 }); }); }) : null;
  ro?.observe(root);

  /* ---------- start ---------- */
  const setValue = (v, animate) => {
    const x = v || {};
    if (x.placement !== undefined && String(x.placement) !== String(place)) {
      place = x.placement != null && o.placements.some((p) => String(p.id) === String(x.placement)) ? x.placement : null;
      paintZones(animate);
      // availability first, so the range below is checked against it
      loadSold(animate, true);
    }
    if (x.from !== undefined || x.to !== undefined) {
      s = toN(x.from); e = s != null ? toN(x.to) : null;
      if (e != null && e < s) [s, e] = [e, s];
      if (s != null && !loading && (isOff(s) || (e != null && why(s, e)))) { s = e = null; }
      hover = null; focusN = e ?? s;
      if (s != null && monthOf(s) !== view) { view = monthOf(s); renderMonth(animate ? 1 : 0); } else paintDays();
      roving();
      if (animate && e != null) fill();
    }
    if (state === 'done') state = 'idle';
    summary(animate);
  };
  build();
  if (o.value) setValue(o.value, false);

  const api = {
    el: root,
    get value() { return val(); },
    get total() { return total(); },
    get days() { return days(); },
    /** { placement, from, to } from code (no onChange). null clears the dates and the spot. */
    set(v, { animate = true } = {}) { setValue(v ?? { placement: null, from: null, to: null }, animate); return api; },
    /** New options (placements, booked, prices, words…): redraws and keeps the value when it still fits. */
    update(next = {}) {
      const v = next.value !== undefined ? next.value : val();
      o = { ...o, ...next }; W = { ...WORDS, ...o.words };
      if (place != null && !o.placements.some((p) => String(p.id) === String(place))) place = null;
      shownTotal = null; build(); place = null;
      setValue({ placement: null, from: null, to: null, ...v }, false);
      return api;
    },
    /** Ask booked() again (after a sale, or on a timer). */
    refresh() { loadSold(true); return api; },
    go(where) { go(where); return api; },
    destroy() {
      dead = true; ac.abort(); ro?.disconnect(); cancelAnimationFrame(raf);
      g.killTweensOf(root.querySelectorAll('*'));
      M.odometer.clear(q('.gk-adb__total'));
      el.innerHTML = '';
    },
  };
  return api;
};
