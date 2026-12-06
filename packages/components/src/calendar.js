/* Month calendar with events: a month grid where each day shows its events as small chips, and an
   event that runs over several days draws one bar per week across those days. A day with more
   events than fit shows “+2 more”, which opens a small list beside the day.
   How it moves: going to another month slides the weeks out and the new ones in from the side you
   travel to, while the month title ticks up or down like a counter and the grid grows or shrinks
   to the new number of weeks. Event chips drop in one after another, and today wears a ring that
   pulses once. With draggable on, an event lifts as you drag it (on touch: press and hold first),
   the days it would cover light up, and on release it lands on its new day with a small squash.
   Keyboard: the ARIA grid pattern — arrow keys move day by day (into the next or last month),
   Home / End to the start or end of the week, Page Up / Page Down month by month, Enter picks a day,
   and Alt + arrow keys move a focused event. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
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
const toS = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const parts = (n) => { const d = new Date(n * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
/** Days since 1970 → a local Date at midnight (what the callbacks hand back). */
const toDate = (n) => { const p = parts(n); return new Date(p.y, p.m, p.d); };
const monthOf = (n) => { const p = parts(n); return Date.UTC(p.y, p.m, 1) / DAY; };
const addMonths = (first, k) => { const p = parts(first); return Date.UTC(p.y, p.m + k, 1) / DAY; };
const daysIn = (first) => { const p = parts(first); return new Date(Date.UTC(p.y, p.m + 1, 0)).getUTCDate(); };
const fmt = (n, locale, opt) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opt }).format(new Date(n * DAY));
/** A moved date in the same shape it came in: a Date keeps its time of day, a string keeps anything after the date. */
const like = (orig, n) => {
  if (orig instanceof Date) { const d = new Date(orig); const p = parts(n); d.setFullYear(p.y, p.m, p.d); return d; }
  return typeof orig === 'string' ? toS(n) + orig.slice(10) : toS(n);
};
const TONES = ['accent', 'good', 'warn', 'bad', 'indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const WORDS = {
  label: 'Calendar',
  prev: 'Previous month', next: 'Next month', today: 'Today',
  todayMark: 'today',
  count: (n) => (n === 0 ? 'no events' : n === 1 ? '1 event' : `${n} events`),
  more: (n) => `+${n} more`,
  moreLabel: (n, day) => `${n} more on ${day}`,
  close: 'Close',
  moveHint: 'Alt + arrow keys move it to another day',
  moved: (title, day) => `Moved ${title} to ${day}`,
};
let uid = 0;

/**
 * const cal = calendar(el, {
 *   month: new Date(),                 // any day in the month to show first (default: value, else today)
 *   events: [{ id, title, start: Date | 'YYYY-MM-DD', end, tone: 'accent' | 'good' | 'warn' | 'bad'
 *              | 'teal' | 'rose' | 'indigo' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | any CSS colour,
 *              allDay: true, time: '09:30' }],   // allDay: false → a dot and the time instead of a bar
 *   weekStart: 1,                      // 1 = Monday, 0 = Sunday
 *   locale: 'en',                      // month and day names through Intl ('th' gives Thai with the Buddhist year)
 *   today: new Date(),
 *   maxPerDay: 3,                      // chips shown per day; the rest go under “+2 more”
 *   selectable: true,                  // clicking a day marks it as picked
 *   draggable: false,                  // drag an event to another day (touch: press and hold, then drag)
 *   size: '' | 'sm',                   // sm: short days with thin colour bars instead of titles
 *   value: null,                       // a picked day to start with
 *   label: '',                         // name for screen readers (default words.label)
 *   words: { label, prev, next, today, todayMark, count, more, moreLabel, close, moveHint, moved },
 *   onMonth(date, cal), onDay(date, events, cal), onEvent(event, cal),
 *   onMove(event, newStart, newEnd, cal)   // return false to put it back
 * })
 * cal.month · cal.value · cal.events · cal.go(date) · cal.next() · cal.prev() · cal.today() · cal.select(date)
 * cal.setEvents(events) · cal.addEvent(event) · cal.removeEvent(id) · cal.destroy()
 */
export const calendar = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { month: null, events: [], weekStart: 1, locale: 'en', today: new Date(), maxPerDay: 3, selectable: true, draggable: false, size: '', value: null, label: '', words: null, onMonth: null, onDay: null, onEvent: null, onMove: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const max = Math.max(1, Math.round(+o.maxPerDay || 3));
  const today = toN(o.today) ?? toN(new Date());
  const ws0 = ((+o.weekStart || 0) % 7 + 7) % 7;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const base = `gk-cal${++uid}`;

  /* ---------- events: one record per event ---------- */
  let seq = 0, recs = [];
  const norm = (e) => {
    if (!e) return null;
    const s = toN(e.start);
    if (s == null) return null;
    let en = toN(e.end ?? e.start);
    if (en == null || en < s) en = s;
    const allDay = e.allDay !== false;
    let time = e.time ?? '';
    if (!time && !allDay) {
      if (typeof e.start === 'string' && e.start.length > 11) time = e.start.slice(11, 16);
      else if (e.start instanceof Date) time = new Intl.DateTimeFormat(o.locale, { hour: '2-digit', minute: '2-digit' }).format(e.start);
    }
    return { id: String(e.id ?? `${base}-e${++seq}`), ev: e, s, e: en, title: String(e.title ?? ''), tone: e.tone || 'accent', allDay, time: String(time) };
  };
  const normAll = (list) => {
    const seen = new Set();
    return (list || []).map(norm).filter((r) => { if (!r) return false; if (seen.has(r.id)) r.id = `${r.id}~${++seq}`; seen.add(r.id); return true; });
  };
  const byId = (id) => recs.find((r) => r.id === id);
  const long = (n) => fmt(n, o.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const dayName = (n) => fmt(n, o.locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const when = (r) => {
    if (r.e === r.s) return dayName(r.s);
    const f = new Intl.DateTimeFormat(o.locale, { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const a = new Date(r.s * DAY), b = new Date(r.e * DAY);
    return f.formatRange ? f.formatRange(a, b) : `${f.format(a)} – ${f.format(b)}`;
  };
  const rank = (r) => (r.e > r.s ? 0 : r.allDay ? 1 : 2);
  const order = (x, y) => rank(x) - rank(y) || (y.e - y.s) - (x.e - x.s) || x.s - y.s || x.time.localeCompare(y.time) || x.title.localeCompare(y.title);
  const dayEvents = (n) => recs.filter((r) => r.s <= n && r.e >= n).sort(order);
  const toneAttr = (r) => (TONES.includes(r.tone) ? { cls: ` gk-cal__ev--${r.tone}`, style: '' }
    : { cls: '', style: /^[#\w\s(),.%-]+$/.test(r.tone) ? `--gk-c:${r.tone};` : '' });

  /* ---------- state ---------- */
  let sel = toN(o.value);
  let view = monthOf(toN(o.month) ?? sel ?? today);
  let focusN = null, pop = null, popFrom = null, slide = null, dragging = null, suppress = false;

  const root = document.createElement('div');
  root.className = `gk-cal${o.size === 'sm' ? ' gk-cal--sm' : ''}${o.draggable ? ' gk-cal--drag' : ''}`;
  root.style.setProperty('--gk-cal-max', max);
  const wk = Array.from({ length: 7 }, (_, i) => toN('2024-01-01') + ((ws0 + i + 6) % 7));
  root.innerHTML = `<div class="gk-cal__top"><div class="gk-cal__title" id="${base}-t"></div>`
    + `<button type="button" class="gk-btn gk-btn--sm gk-cal__today">${esc(W.today)}</button>`
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-cal__prev" aria-label="${esc(W.prev)}">${icon('chevL')}</button>`
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-cal__next" aria-label="${esc(W.next)}">${icon('chevR')}</button></div>`
    + `<span class="gk-cal__sr" id="${base}-l">${esc(o.label || W.label)}</span>`
    + `<div class="gk-cal__grid" role="grid" aria-labelledby="${base}-l ${base}-t">`
    + `<div class="gk-cal__wk" role="row">${wk.map((n) => `<div class="gk-cal__wd" role="columnheader" aria-label="${esc(fmt(n, o.locale, { weekday: 'long' }))}"><span class="gk-cal__wd-l" aria-hidden="true">${esc(fmt(n, o.locale, { weekday: 'short' }))}</span><span class="gk-cal__wd-s" aria-hidden="true">${esc(fmt(n, o.locale, { weekday: 'narrow' }))}</span></div>`).join('')}</div>`
    + '<div class="gk-cal__vp"></div></div><div class="gk-cal__sr" role="status"></div>';
  el.innerHTML = ''; el.append(root);
  const titleEl = root.querySelector('.gk-cal__title'), vp = root.querySelector('.gk-cal__vp');
  const say = (t) => { root.querySelector('.gk-cal__sr[role="status"]').textContent = t; };

  /* ---------- the grid ---------- */
  const gridOf = (first) => {
    const lead = (parts(first).w - ws0 + 7) % 7, start = first - lead;
    const weeks = Math.ceil((lead + daysIn(first)) / 7);
    return { start, weeks, end: start + weeks * 7 - 1 };
  };
  /** Events in a week as bars, each on the first lane that is free on all its days. */
  const layout = (ws) => {
    const we = ws + 6, lanes = [];
    const segs = recs.filter((r) => r.s <= we && r.e >= ws).map((r) => ({ r, a: Math.max(r.s, ws), b: Math.min(r.e, we) }))
      .sort((x, y) => x.a - y.a || (y.b - y.a) - (x.b - x.a) || order(x.r, y.r));
    segs.forEach((sg) => {
      for (let k = 0; ; k++) {
        const L = (lanes[k] ||= Array(7).fill(false));
        let free = true;
        for (let c = sg.a - ws; c <= sg.b - ws; c++) if (L[c]) { free = false; break; }
        if (free) { for (let c = sg.a - ws; c <= sg.b - ws; c++) L[c] = true; sg.lane = k; break; }
      }
    });
    return segs;
  };
  const evHTML = (r, { span = 1, lane = 0, contL = false, contR = false, row = false } = {}) => {
    const t = toneAttr(r), bar = r.e > r.s || r.allDay;
    const cls = `gk-cal__ev${t.cls}${bar ? ' gk-is-bar' : ' gk-is-dot'}${span > 1 ? ' gk-is-wide' : ''}${contL ? ' gk-is-cont-l' : ''}${contR ? ' gk-is-cont-r' : ''}${row ? ' gk-is-row' : ''}`;
    const label = `${r.title}, ${r.time ? `${r.time}, ` : ''}${when(r)}`;
    const drag = o.draggable && !row ? ` aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown" aria-description="${esc(W.moveHint)}"` : '';
    return `<button type="button" class="${cls}" data-id="${esc(r.id)}" style="${t.style}${row ? '' : `--gk-span:${span};--gk-lane:${lane}`}" tabindex="-1" aria-label="${esc(label)}"${drag}>`
      + `${bar ? '' : '<i class="gk-cal__dot" aria-hidden="true"></i>'}${r.time ? `<time>${esc(r.time)}</time>` : ''}<span class="gk-cal__evt">${esc(r.title)}</span></button>`;
  };
  const weekHTML = (ws) => {
    const segs = layout(ws);
    const cnt = Array(7).fill(0), hid = Array(7).fill(0), at = Array.from({ length: 7 }, () => []);
    segs.forEach((sg) => {
      for (let c = sg.a - ws; c <= sg.b - ws; c++) { cnt[c]++; if (sg.lane >= max) hid[c]++; }
      if (sg.lane < max) at[sg.a - ws].push(sg);
    });
    let h = `<div class="gk-cal__week" role="row" data-n="${ws}">`;
    for (let c = 0; c < 7; c++) {
      const n = ws + c, p = parts(n), out = monthOf(n) !== view, isT = n === today;
      const label = `${long(n)}${isT ? `, ${W.todayMark}` : ''}, ${W.count(cnt[c])}`;
      h += `<div class="gk-cal__cell${out ? ' gk-is-out' : ''}${isT ? ' gk-is-today' : ''}${o.selectable && n === sel ? ' gk-is-sel' : ''}" role="gridcell" data-n="${n}"${o.selectable ? ` aria-selected="${n === sel}"` : ''}>`
        + `<button type="button" class="gk-cal__date" tabindex="-1" aria-label="${esc(label)}"${isT ? ' aria-current="date"' : ''}><span class="gk-cal__dn">${p.d}</span>${p.d === 1 ? `<span class="gk-cal__mo">${esc(fmt(n, o.locale, { month: 'short' }))}</span>` : ''}</button>`
        + at[c].map((sg) => evHTML(sg.r, { span: sg.b - sg.a + 1, lane: sg.lane, contL: sg.a > sg.r.s, contR: sg.b < sg.r.e })).join('')
        + (hid[c] ? `<button type="button" class="gk-cal__more" tabindex="-1" aria-haspopup="dialog" aria-label="${esc(W.moreLabel(hid[c], dayName(n)))}"><span class="gk-cal__more-l">${esc(W.more(hid[c]))}</span><span class="gk-cal__more-s">+${hid[c]}</span></button>` : '')
        + '</div>';
    }
    return `${h}</div>`;
  };
  const weeksHTML = () => { const gd = gridOf(view); return Array.from({ length: gd.weeks }, (_, k) => weekHTML(gd.start + k * 7)).join(''); };
  const weeksEl = () => vp.querySelector('.gk-cal__weeks:not(.gk-is-leaving)');
  const cellOf = (n) => weeksEl()?.querySelector(`.gk-cal__cell[data-n="${n}"]`);
  const dateOf = (n) => cellOf(n)?.querySelector('.gk-cal__date');
  const segsOf = (id) => [...(weeksEl()?.querySelectorAll('.gk-cal__ev') || [])].filter((b) => b.dataset.id === id);
  const segDays = (b) => { const a = +b.closest('.gk-cal__cell').dataset.n; return [a, a + (+b.style.getPropertyValue('--gk-span') || 1) - 1]; };

  /* ---------- focus: one day (and the events in it) in the Tab order ---------- */
  const roving = () => {
    const box = weeksEl(); if (!box) return;
    const gd = gridOf(view);
    if (focusN == null || focusN < gd.start || focusN > gd.end) focusN = sel != null && monthOf(sel) === view ? sel : monthOf(today) === view ? today : view;
    box.querySelectorAll('.gk-cal__cell').forEach((c) => {
      const mine = +c.dataset.n === focusN;
      c.querySelectorAll('.gk-cal__date, .gk-cal__ev, .gk-cal__more').forEach((b) => { b.tabIndex = mine ? 0 : -1; });
    });
  };
  const focusKey = () => {
    const a = document.activeElement;
    if (!a || !vp.contains(a)) return null;
    const cell = a.closest('.gk-cal__cell');
    return { n: cell ? +cell.dataset.n : null, id: a.classList.contains('gk-cal__ev') ? a.dataset.id : null, more: a.classList.contains('gk-cal__more') };
  };
  const restore = (k) => {
    if (!k) return;
    const t = (k.id && (segsOf(k.id).find((b) => { const [a, b2] = segDays(b); return k.n >= a && k.n <= b2; }) || segsOf(k.id)[0]))
      || (k.more && cellOf(k.n)?.querySelector('.gk-cal__more')) || dateOf(k.n);
    t?.focus();
  };

  /* ---------- motion ---------- */
  const chipsIn = (box, delay = 0) => {
    if (RM()) return;
    const evs = [...box.querySelectorAll('.gk-cal__ev, .gk-cal__more')];
    if (!evs.length) return;
    const wide = (t) => t.classList.contains('gk-is-wide');
    g.fromTo(evs, { opacity: 0, y: (i, t) => (wide(t) ? 0 : 5), scaleX: (i, t) => (wide(t) ? 0.35 : 1), transformOrigin: '0% 50%' },
      { opacity: 1, y: 0, scaleX: 1, duration: 0.38, ease: 'power3.out', delay, stagger: Math.min(0.022, 0.5 / evs.length), clearProps: 'opacity,transform' });
  };
  const ringToday = (delay = 0.25) => {
    const d = dateOf(today);
    if (!d || RM()) return;
    const ring = document.createElement('span');
    ring.className = 'gk-cal__ring'; ring.setAttribute('aria-hidden', 'true'); d.append(ring);
    g.fromTo(ring, { scale: 0.8, opacity: 0.9 }, { scale: 1.9, opacity: 0, duration: 0.7, delay, ease: 'power2.out', onComplete: () => ring.remove() });
  };
  const popDate = (n) => { const d = dateOf(n); if (d && !RM()) g.fromTo(d, { scale: 0.78 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' }); };
  const setTitle = (dir) => {
    const text = fmt(view, o.locale, { month: 'long', year: 'numeric' });
    const old = titleEl.querySelector('span:not(.gk-is-old)');
    if (old && old.textContent === text) return;
    const s = document.createElement('span'); s.textContent = text;
    titleEl.querySelectorAll('.gk-is-old').forEach((x) => { g.killTweensOf(x); x.remove(); });
    if (!old || !dir || RM()) { titleEl.replaceChildren(s); return; }
    old.classList.add('gk-is-old'); titleEl.append(s);
    g.to(old, { yPercent: -100 * dir, opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: () => old.remove() });
    g.fromTo(s, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, delay: 0.05, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
  };
  const finishSlide = () => {
    if (!slide) return;
    slide.kill(); slide = null;
    vp.querySelectorAll('.gk-cal__weeks.gk-is-leaving').forEach((x) => x.remove());
    vp.classList.remove('gk-is-sliding');
    g.set(vp, { clearProps: 'height' });
    const box = weeksEl(); if (box) g.set(box, { clearProps: 'transform,opacity' });
  };

  /** Draw the month. dir = 1 / -1 slides the new weeks in from that side. */
  const render = (dir = 0, focusIt = false) => {
    finishSlide();
    setTitle(dir);
    const old = weeksEl();
    const fresh = document.createElement('div');
    fresh.className = 'gk-cal__weeks'; fresh.setAttribute('role', 'rowgroup');
    fresh.innerHTML = weeksHTML();
    if (old && dir && !RM()) {
      const h0 = vp.offsetHeight, w = vp.offsetWidth;
      old.classList.add('gk-is-leaving'); old.inert = true; old.setAttribute('aria-hidden', 'true'); old.removeAttribute('role');
      vp.classList.add('gk-is-sliding'); vp.append(fresh);
      const h1 = fresh.offsetHeight;
      slide = g.timeline({ onComplete: finishSlide })
        .to(old, { x: -dir * w * 0.32, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
        .fromTo(fresh, { x: dir * w * 0.32, opacity: 0 }, { x: 0, opacity: 1, duration: 0.52, ease: 'power3.out' }, 0.08);
      if (h0 !== h1) slide.fromTo(vp, { height: h0 }, { height: h1, duration: 0.5, ease: 'power3.inOut' }, 0);
      chipsIn(fresh, 0.26);
    } else {
      old?.remove(); vp.append(fresh);
      chipsIn(fresh, dir ? 0 : 0.12);
    }
    roving();
    if (focusIt) dateOf(focusN)?.focus({ preventScroll: true });   // the new weeks are still sliding in
    ringToday(dir ? 0.35 : 0.3);   // only when today is on show
  };
  /** Rebuild the weeks in place (events changed), keeping focus where it was. */
  const refresh = ({ anim = false } = {}) => {
    finishSlide();
    const box = weeksEl(); if (!box) return;
    const k = focusKey();
    box.innerHTML = weeksHTML();
    roving(); restore(k);
    if (anim) chipsIn(box);
  };
  const setView = (first, { focus = false, dir } = {}) => {
    if (first === view) { roving(); if (focus) dateOf(focusN)?.focus(); return; }
    const d = dir ?? (first > view ? 1 : -1);
    view = first; closeMore(false);
    render(d, focus);
    say(fmt(view, o.locale, { month: 'long', year: 'numeric' }));
    o.onMonth?.(toDate(view), api);
  };
  const paintSel = () => {
    if (!o.selectable) return;
    weeksEl()?.querySelectorAll('.gk-cal__cell').forEach((c) => {
      const on = +c.dataset.n === sel;
      c.classList.toggle('gk-is-sel', on); c.setAttribute('aria-selected', String(on));
    });
  };
  const choose = (n, { focus = true, quiet = false } = {}) => {
    focusN = n;
    if (monthOf(n) !== view) setView(monthOf(n), { focus });
    if (o.selectable) { sel = n; paintSel(); popDate(n); }
    roving();
    if (focus) dateOf(n)?.focus();
    if (!quiet) o.onDay?.(toDate(n), dayEvents(n).map((r) => r.ev), api);
  };

  /* ---------- “+2 more”: a small list beside the day ---------- */
  const openMore = (n, from) => {
    closeMore(false);
    const cell = cellOf(n); if (!cell) return;
    const list = dayEvents(n);
    pop = document.createElement('div');
    pop.className = 'gk-cal__pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', long(n)); pop.dataset.n = n;
    pop.innerHTML = `<div class="gk-cal__pop-h"><b>${esc(dayName(n))}</b><button type="button" class="gk-cal__pop-x" aria-label="${esc(W.close)}">${icon('close')}</button></div>`
      + `<div class="gk-cal__pop-list">${list.map((r) => evHTML(r, { row: true })).join('')}</div>`;
    root.append(pop);
    popFrom = from;
    const rb = root.getBoundingClientRect(), cb = cell.getBoundingClientRect();
    const w = Math.min(rb.width - 8, Math.max(cb.width + 28, 220));
    const left = clamp(cb.left - rb.left - 14, 4, rb.width - w - 4), top = Math.max(0, cb.top - rb.top - 8);
    Object.assign(pop.style, { width: `${w}px`, left: `${left}px`, top: `${top}px` });
    const first = pop.querySelector('.gk-cal__pop-list .gk-cal__ev') || pop.querySelector('.gk-cal__pop-x');
    pop.querySelectorAll('button').forEach((b) => { b.tabIndex = 0; });
    if (!RM()) {
      g.fromTo(pop, { opacity: 0, scale: 0.88, transformOrigin: `${cb.left - rb.left - left + cb.width / 2}px ${cb.top - rb.top - top + 16}px` },
        { opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
      g.fromTo(pop.querySelectorAll('.gk-cal__pop-list .gk-cal__ev'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, delay: 0.08, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    first?.focus();
  };
  const closeMore = (back = true) => {
    if (!pop) return;
    const p = pop, from = popFrom;
    pop = null; popFrom = null;
    if (RM()) p.remove(); else g.to(p, { opacity: 0, scale: 0.95, duration: 0.14, ease: 'power2.in', onComplete: () => p.remove() });
    if (back && from?.isConnected) from.focus();
  };

  /* ---------- moving an event ---------- */
  const mark = (ns, r) => {
    weeksEl()?.querySelectorAll('.gk-cal__cell').forEach((c) => {
      const n = +c.dataset.n;
      c.classList.toggle('gk-is-drop', ns != null && n >= ns && n <= ns + (r.e - r.s));
    });
  };
  /** Move a record to start on ns. Returns false when it stays where it was. */
  const moveTo = (r, ns, { rect = null, day = ns } = {}) => {
    if (ns === r.s) return false;
    const len = r.e - r.s, before = r.ev;
    if (o.onMove?.(before, toDate(ns), toDate(ns + len), api) === false) return false;
    r.ev = { ...before, start: like(before.start, ns), ...(before.end != null ? { end: like(before.end, ns + len) } : {}) };
    r.s = ns; r.e = ns + len;
    if (ns + len < gridOf(view).start || ns > gridOf(view).end) { focusN = ns; setView(monthOf(ns)); }
    else refresh();
    const segs = segsOf(r.id);
    const main = segs.find((b) => { const [a, b2] = segDays(b); return day >= a && day <= b2; }) || segs[0];
    if (main && rect) M.landFrom(main, rect);
    else if (!main && !RM()) { const more = cellOf(ns)?.querySelector('.gk-cal__more'); if (more) g.fromTo(more, { scale: 0.8 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' }); }
    if (!RM()) segs.filter((b) => b !== main).forEach((b) => g.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.15, clearProps: 'opacity' }));
    say(W.moved(r.title, dayName(ns)));
    return true;
  };
  const endDrag = () => {
    dragging = null;
    root.classList.remove('gk-is-dragging');
    later(() => { suppress = false; }, 0);
  };

  /* ---------- input ---------- */
  on(root, 'click', (ev) => {
    if (suppress) { suppress = false; return; }
    const t = ev.target;
    if (t.closest('.gk-cal__prev')) { api.prev(); return; }
    if (t.closest('.gk-cal__next')) { api.next(); return; }
    if (t.closest('.gk-cal__today')) { api.today(); dateOf(today)?.focus(); return; }
    if (t.closest('.gk-cal__pop-x')) { closeMore(true); return; }
    const evb = t.closest('.gk-cal__ev');
    if (evb) { const r = byId(evb.dataset.id); if (r) o.onEvent?.(r.ev, api); return; }
    const more = t.closest('.gk-cal__more');
    if (more) { const n = +more.closest('.gk-cal__cell').dataset.n; if (pop && +pop.dataset.n === n) closeMore(true); else openMore(n, more); return; }
    const cell = t.closest('.gk-cal__weeks .gk-cal__cell');
    if (cell && !cell.closest('.gk-is-leaving')) { closeMore(false); choose(+cell.dataset.n); }
  });
  on(root, 'keydown', (ev) => {
    if (pop && pop.contains(ev.target)) { if (ev.key === 'Escape') { ev.preventDefault(); closeMore(true); } return; }
    const cell = ev.target.closest?.('.gk-cal__weeks .gk-cal__cell'); if (!cell) return;
    const n = +cell.dataset.n;
    const chip = ev.target.closest('.gk-cal__ev');
    if (chip && ev.altKey) {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key];
      if (!step || !o.draggable) return;
      ev.preventDefault();
      const r = byId(chip.dataset.id); if (!r) return;
      const ns = r.s + step;
      if (moveTo(r, ns, { rect: chip.getBoundingClientRect(), day: ns })) {
        const segs = segsOf(r.id);
        (segs.find((b) => { const [a, b2] = segDays(b); return ns >= a && ns <= b2; }) || segs[0] || dateOf(ns))?.focus();
      } else if (!RM()) M.shake(chip);
      return;
    }
    const lead = (parts(n).w - ws0 + 7) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -lead, End: 6 - lead }[ev.key];
    let to = step != null ? n + step : null;
    if (ev.key === 'PageUp' || ev.key === 'PageDown') {
      const m = addMonths(monthOf(n), (ev.key === 'PageUp' ? -1 : 1) * (ev.shiftKey ? 12 : 1));
      to = m + Math.min(parts(n).d, daysIn(m)) - 1;
    }
    if (to == null || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    focusN = to;
    if (monthOf(to) !== view) setView(monthOf(to), { focus: true });
    else { roving(); dateOf(to)?.focus(); }
  });
  on(root, 'focusin', (ev) => {
    const cell = ev.target.closest?.('.gk-cal__weeks .gk-cal__cell');
    if (cell && !cell.closest('.gk-is-leaving') && +cell.dataset.n !== focusN && ev.target.classList.contains('gk-cal__date')) { focusN = +cell.dataset.n; roving(); }
  });
  on(document, 'pointerdown', (ev) => { if (pop && !pop.contains(ev.target) && !ev.target.closest?.('.gk-cal__more')) closeMore(false); });
  on(root, 'focusout', (ev) => { if (pop && ev.relatedTarget && !pop.contains(ev.relatedTarget)) closeMore(false); });

  // drag an event to another day (mouse: straight away; touch: press and hold first)
  on(root, 'pointerdown', (ev) => {
    if (!o.draggable || ev.button > 0) return;
    const chip = ev.target.closest('.gk-cal__weeks .gk-cal__ev');
    if (!chip || chip.closest('.gk-is-leaving')) return;
    const r = byId(chip.dataset.id); if (!r) return;
    const week = chip.closest('.gk-cal__week'), wr = week.getBoundingClientRect();
    const [a, b] = segDays(chip);
    const col = clamp(Math.floor((ev.clientX - wr.left) / (wr.width / 7)), 0, 6);
    const off = clamp(+week.dataset.n + col, a, b) - r.s;          // which day of the event was grabbed
    const mine = (z) => (z && root.contains(z) && !z.closest('.gk-is-leaving') ? z : null);
    M.drag(chip, ev, {
      targets: '.gk-cal__cell',
      lift: RM() ? { scale: 1 } : { scale: 1.05, rotation: 1.5 },
      onStart: () => { dragging = r; suppress = true; root.classList.add('gk-is-dragging'); closeMore(false); },
      onMove: (dx, dy, over) => { const z = mine(over); mark(z ? +z.dataset.n - off : null, r); },
      onDrop: (zone, rect) => {
        mark(null, r);
        const z = mine(zone);
        const ok = z ? moveTo(r, +z.dataset.n - off, { rect, day: +z.dataset.n }) : false;
        endDrag();
        return ok;
      },
      onCancel: () => { mark(null, r); endDrag(); },
    });
  });
  on(root, 'touchmove', (ev) => { if (dragging) ev.preventDefault(); }, { passive: false });
  on(root, 'contextmenu', (ev) => { if (o.draggable && ev.target.closest?.('.gk-cal__weeks .gk-cal__ev')) ev.preventDefault(); });

  const api = {
    el: root, opts: o,
    /** The first day of the month on show, as a Date. */
    get month() { return toDate(view); },
    /** The picked day, as a Date (or null). */
    get value() { return sel == null ? null : toDate(sel); },
    /** The events as they are now (moved ones carry their new start and end). */
    get events() { return recs.map((r) => r.ev); },
    go(date) {
      const n = toN(date); if (n == null) return api;
      focusN = n; setView(monthOf(n));
      return api;
    },
    next() { setView(addMonths(view, 1)); return api; },
    prev() { setView(addMonths(view, -1)); return api; },
    today() {
      focusN = today;
      if (monthOf(today) === view) { roving(); ringToday(0); } else setView(monthOf(today));
      return api;
    },
    /** Pick a day from code (no onDay). null clears. */
    select(date) {
      const n = toN(date);
      if (n == null) { sel = null; paintSel(); return api; }
      choose(n, { focus: false, quiet: true });
      return api;
    },
    setEvents(list) { recs = normAll(list); closeMore(false); refresh({ anim: true }); return api; },
    addEvent(e) {
      const r = norm(e); if (!r) return api;
      recs = recs.filter((x) => x.id !== r.id); recs.push(r);
      refresh();
      const segs = segsOf(r.id);
      if (!RM()) {
        if (segs.length) g.fromTo(segs, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.4)', stagger: 0.05, clearProps: 'transform,opacity' });
        else { const more = cellOf(r.s)?.querySelector('.gk-cal__more'); if (more) g.fromTo(more, { scale: 0.8 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' }); }
      }
      return api;
    },
    removeEvent(id) {
      const r = byId(String(id)); if (!r) return api;
      const drop = () => { recs = recs.filter((x) => x !== r); if (pop) closeMore(false); refresh(); };
      const segs = segsOf(r.id);
      if (RM() || !segs.length) drop();
      else g.to(segs, { opacity: 0, scale: 0.85, duration: 0.2, ease: 'power2.in', onComplete: drop });
      return api;
    },
    destroy() {
      ac.abort();
      timers.forEach(clearTimeout); timers.clear();
      slide?.kill();
      g.killTweensOf([root, vp, ...root.querySelectorAll('*')]);
      if (dragging) document.body.classList.remove('gk-is-dragging');
      el.innerHTML = '';
    },
  };

  recs = normAll(o.events);
  render();
  return api;
};
