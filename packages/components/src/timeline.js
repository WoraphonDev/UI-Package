/* Booking timeline: rows of things people book (bikes, rooms, staff, tasks) against days.
   Each booking is a bar: drag it to another day or another row, or stretch it from either end;
   it moves in whole days (a booking that starts at 10:00 still starts at 10:00). While you drag,
   a dashed outline shows where it will land with the dates on a tag, and turns red if it would
   clash with another booking; letting go on a clash springs the bar back with a shake. Every
   change can be undone. A line marks "now", and a booking still out after its end time turns
   red by itself. On a phone, hold a bar for a moment to pick it up (a plain swipe still scrolls).
   Arrow keys move a focused bar, Shift + arrows change its length.
   A row's icon is an icon name ('bike') or SVG markup you trust: markup is put in as it is, never escaped. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale, styleAttr } from '@gecko-ui-kit/motion';
import { icon, ICONS } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { DAY, clamp, speak, takeOver, own } from './util.js';

/** A date or date-time → days since 1970 as a number (10:00 = .4167). Clock times are taken as
 *  written; a string with Z or an offset (or a Date) is turned into this device's local time. */
const dn = (v) => {
  if (typeof v === 'number') return v;
  if (v instanceof Date || /T.*(Z|[+-]\d\d:?\d\d)$/.test(String(v))) {
    const d = new Date(v); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) / DAY;
  }
  const s = String(v), [y, m, d] = s.slice(0, 10).split('-').map(Number), [hh = 0, mm = 0] = s.length > 10 ? s.slice(11, 16).split(':').map(Number) : [];
  return Date.UTC(y, m - 1, d, hh, mm) / DAY;
};
const ds = (n, time = false) => new Date(Math.round(n * DAY)).toISOString().slice(0, time ? 16 : 10);
const nowDays = () => dn(new Date());
const STATUS = { booked: 1, out: 1, late: 1, done: 1, service: 1 };
const WORDS = localized('timeline', {
  day: 'day', days: 'days',
  clash: (name) => `Clashes with ${name}`,
  clashBack: (name) => `That clashes with ${name}, so it went back.`,
  picked: (name) => `Picked up ${name}. Move it, then let go.`,
  undone: (name) => `Undone: ${name} is back.`,
  booking: 'a booking',
});

/**
 * const tl = timeline(el, {
 *   rows:  [{ id, label, sub, icon }],                         // what is booked: bikes, rooms, people
 *          // icon: an icon name ('bike') or trusted SVG markup (not escaped)
 *   items: [{ id, row, start, end, label, status, color, edit }],
 *          // start/end: '2026-12-04' or '2026-12-04T10:00' (end = when it comes back)
 *          // status: 'booked' | 'out' (in use now) | 'late' | 'done' | 'service'
 *          // edit: true | false (locked) | 'end' (can only be made longer, e.g. a bike already out)
 *   from: first day shown (default today), days: 14, locale: 'en-GB', title: 'Bookings',
 *   edit: true, overlap: false (true lets bookings share a row), minDays: 1,
 *   now: true (a line at the current time), late: true ('out' past its end shows as late),
 *   dayWidth, rowHeight, labelWidth (px; default from CSS, narrower on phones),
 *   sub: (item, days) => '3 days',                              // the second line on each bar
 *   words: { day, days, clash(name), clashBack(name), picked(name), undone(name), booking },
 *   onChange(item, before), onOpen(item, bar), onAdd({ row, start }), onClash(item, other)
 * })
 * tl.items() · tl.setItems(list) · tl.add(item) · tl.update(id, patch) · tl.remove(id)
 * tl.undo() · tl.go('2026-12-20' | +7 | -7) · tl.today() · tl.from · tl.destroy()
 */
export const timeline = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const W = { ...WORDS, ...opts.words };
  const o = { days: 14, locale: getLocale() ?? 'en-GB', title: 'Bookings', edit: true, overlap: false, minDays: 1, now: true, late: true,
    sub: (it, n) => `${n} ${n === 1 ? W.day : W.days}`, ...opts };
  const norm = (it) => { const s = dn(it.start); return { status: 'booked', ...it, s, e: Math.max(dn(it.end), s + 1 / 24), t: /T\d/.test(String(it.start)) || it.start instanceof Date }; };
  const pub = (it) => { const { s, e, t, ...rest } = it; return { ...rest, start: ds(s, t), end: ds(e, t) }; };
  const span = (s, e) => Math.max(1, Math.ceil(e - s - 0.01));   // whole days, rounded up
  let rows = (o.rows || []).map((r) => ({ ...r }));
  let items = (o.items || []).map(norm);
  const startDay = (v) => Math.floor(dn(v));
  let from = startDay(o.from || o.today || new Date());
  const today = startDay(o.today || new Date());
  const lead = clamp(today - from, 0, o.days - 1);   // how many days before today the view starts; today() keeps it
  const history = [];
  let drag = null, eatClick = false;

  const vars = [o.dayWidth && `--gk-tl-day:${o.dayWidth}px`, o.rowHeight && `--gk-tl-row:${o.rowHeight}px`, o.labelWidth && `--gk-tl-label:${o.labelWidth}px`].filter(Boolean).join(';');
  el.innerHTML = `<div class="gk-tl${o.edit ? '' : ' gk-tl--readonly'}" role="region" aria-label="${esc(o.title)}"${styleAttr(`${vars}`)}><div class="gk-tl__scroll"><div class="gk-tl__grid"></div></div><div class="gk-tl__sr" role="status"></div></div>`;
  const root = el.firstElementChild, scroller = root.querySelector('.gk-tl__scroll'), grid = root.querySelector('.gk-tl__grid'), sr = root.querySelector('.gk-tl__sr');
  const say = (t) => speak(sr, t);
  const dayW = () => parseFloat(getComputedStyle(root).getPropertyValue('--gk-tl-day')) || 56;
  const fmt = (n, opt) => new Date(Math.round(n * DAY)).toLocaleDateString(o.locale, { timeZone: 'UTC', ...opt });
  const when = (n, t) => fmt(n, t ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' });
  const range = (s, e, t = false) => `${when(s, t)} → ${when(e, t)}`;
  const rowOf = (id) => rows.find((r) => String(r.id) === String(id));
  const byId = (id) => items.find((x) => String(x.id) === String(id));
  const barOf = (id) => grid.querySelector(`.gk-tl__bar[data-id="${CSS.escape(String(id))}"]`);
  const laneOf = (rowId) => grid.querySelector(`.gk-tl__row[data-row="${CSS.escape(String(rowId))}"] .gk-tl__lane`);
  const clashWith = (it, s, e, row) => (o.overlap ? null : items.find((x) => x !== it && String(x.row) === String(row) && x.s < e && s < x.e));
  const lock = (it) => (!o.edit || it.edit === false || (it.edit == null && it.status === 'done') ? 'all' : it.edit === 'end' ? 'start' : '');
  const nameOf = (it) => it?.label ?? W.booking;

  /* ---------- drawing ---------- */
  const shown = (it) => (o.late && it.status === 'out' && it.e < nowDays() ? 'late' : STATUS[it.status] ? it.status : 'booked');
  const fill = (bar, it) => {
    const lk = lock(it);
    bar.className = `gk-tl__bar gk-is-${shown(it)}${lk === 'all' ? ' gk-is-locked' : lk === 'start' ? ' gk-is-lock-s' : ''}`;
    if (it.color) bar.style.setProperty('--gk-tl-c', it.color); else bar.style.removeProperty('--gk-tl-c');
    const a = Math.max(it.s, from), b = Math.min(it.e, from + o.days);
    bar.style.setProperty('--gk-k', a - from); bar.style.setProperty('--gk-n', b - a);
    bar.classList.toggle('gk-is-cut-s', it.s < from); bar.classList.toggle('gk-is-cut-e', it.e > from + o.days);
    bar.querySelector('.gk-tl__txt').innerHTML = `<b>${esc(it.label ?? '')}</b><small>${esc(o.sub(pub(it), span(it.s, it.e)))}</small>`;
    bar.setAttribute('aria-label', `${rowOf(it.row)?.label ?? ''}: ${it.label ?? ''}, ${range(it.s, it.e, it.t)}, ${o.sub(pub(it), span(it.s, it.e))}`);
  };
  const makeBar = (it) => {
    const bar = document.createElement('button');
    bar.type = 'button'; bar.dataset.id = it.id;
    bar.innerHTML = '<span class="gk-tl__grip gk-tl__grip--s" aria-hidden="true"></span><span class="gk-tl__txt"></span><span class="gk-tl__grip gk-tl__grip--e" aria-hidden="true"></span>';
    fill(bar, it); return bar;
  };
  const visible = (it) => it.e > from && it.s < from + o.days;
  /** Put an item's bar in the right lane (creating or removing it as needed). Returns the bar or null. */
  const place = (it) => {
    let bar = barOf(it.id);
    const lane = laneOf(it.row);
    if (!visible(it) || !lane) { bar?.remove(); return null; }
    if (!bar) bar = makeBar(it); else fill(bar, it);
    if (bar.parentElement !== lane) { const had = document.activeElement === bar; lane.append(bar); if (had) bar.focus({ preventScroll: true }); }
    return bar;
  };
  const drawNow = () => {
    const line = grid.querySelector('.gk-tl__now'); if (!line) return;
    const k = nowDays() - from; line.hidden = k < 0 || k > o.days; line.style.setProperty('--gk-k', k);
  };

  const render = (intro = false) => {
    const N = o.days, ks = Array.from({ length: N }, (_, k) => from + k);
    root.style.setProperty('--gk-tl-days', N);
    const m1 = fmt(from, { month: 'short', year: 'numeric' }), m2 = fmt(from + N - 1, { month: 'short', year: 'numeric' });
    const cls = (n) => { const w = new Date(n * DAY).getUTCDay(); return `${w === 0 || w === 6 ? ' gk-is-wk' : ''}${n === today ? ' gk-is-today' : ''}`; };
    grid.innerHTML = `<div class="gk-tl__head"><div class="gk-tl__corner"><b>${esc(o.title)}</b><small>${esc(m1 === m2 ? m1 : `${fmt(from, { month: 'short' })} – ${m2}`)}</small></div><div class="gk-tl__days">${ks.map((n) => `<div class="gk-tl__day${cls(n)}"${n === today ? ' aria-current="date"' : ''}><small>${esc(fmt(n, { weekday: 'short' }))}</small><b>${fmt(n, { day: 'numeric' })}</b></div>`).join('')}</div></div>`
      + `<div class="gk-tl__body"><div class="gk-tl__cols" aria-hidden="true">${ks.map((n) => `<i class="gk-tl__col${cls(n)}"></i>`).join('')}</div>${o.now ? '<i class="gk-tl__now" aria-hidden="true"></i>' : ''}`
      + rows.map((r) => `<div class="gk-tl__row" data-row="${esc(r.id)}"><div class="gk-tl__label">${r.icon ? `<span class="gk-tl__ic">${ICONS.includes(r.icon) ? icon(r.icon) : r.icon}</span>` : ''}<span class="gk-tl__name"><b>${esc(r.label)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span></div><div class="gk-tl__lane"></div></div>`).join('')
      + '</div>';
    drawNow();
    const bars = items.map(place).filter(Boolean);
    if (intro && !RM() && bars.length) g.fromTo(bars, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, transformOrigin: '0% 50%', duration: 0.5, ease: 'power3.out', stagger: 0.035, clearProps: 'transform,opacity' });
  };

  /* ---------- changing a booking ---------- */
  /** Animate a bar from where it was on screen (first) to where it is now. */
  const flip = (bar, first) => {
    if (!bar || !first || RM()) return;
    const last = bar.getBoundingClientRect();
    g.fromTo(bar, { x: first.left - last.left, y: first.top - last.top, width: first.width }, { x: 0, y: 0, width: last.width, duration: 0.45, ease: 'back.out(1.5)', clearProps: 'transform,width' });
  };
  const refuse = (it, other) => { say(W.clashBack(nameOf(other))); o.onClash?.(pub(it), pub(other), api); };

  /** Try to move item to { s, e, row }. Clashes are refused. first = the bar's rect before (for the glide). */
  const apply = (it, to, first, { record = true, quiet = false, check = true } = {}) => {
    const other = check && clashWith(it, to.s, to.e, to.row);
    if (other) { M.shake(barOf(it.id)); refuse(it, other); return false; }
    if (to.s === it.s && to.e === it.e && String(to.row) === String(it.row)) return false;
    const before = pub(it);
    if (record) history.push({ id: it.id, s: it.s, e: it.e, row: it.row });
    Object.assign(it, { s: to.s, e: to.e, row: to.row });
    flip(place(it), first);
    if (!quiet) say(`${nameOf(it)}: ${rowOf(it.row)?.label ?? ''}, ${range(it.s, it.e, it.t)}`);
    o.onChange?.(pub(it), before, api);
    return true;
  };

  /* ---------- dragging ---------- */
  const lift = (st) => {
    st.live = true; eatClick = true;
    const { bar } = st;
    st.left0 = bar.offsetLeft; st.w0 = bar.offsetWidth; st.sx0 = scroller.scrollLeft; st.sy0 = scroller.scrollTop;
    st.rowIdx = rows.findIndex((r) => String(r.id) === String(st.it.row));
    st.rowH = bar.closest('.gk-tl__row').offsetHeight;
    st.labelW = grid.querySelector('.gk-tl__label')?.offsetWidth || 0;
    bar.classList.add('gk-is-drag'); root.classList.add('gk-is-dragging');
    try { bar.setPointerCapture(st.pid); } catch { /* fine */ }
    st.ghost = document.createElement('div'); st.ghost.className = 'gk-tl__ghost'; st.ghost.innerHTML = '<span></span>';
    if (!RM()) g.fromTo(bar, { scale: 1 }, { scale: 1.04, duration: 0.18, ease: 'back.out(3)' });
  };
  const follow = (st, e) => {
    const { it, bar, mode } = st, dw = dayW();
    const dx = e.clientX - st.x0 + (scroller.scrollLeft - st.sx0), dy = e.clientY - st.y0 + (scroller.scrollTop - st.sy0);
    const step = Math.round(dx / dw);
    let s = it.s, en = it.e, r = st.rowIdx;
    if (mode === 'move') {
      s += step; en += step; r = clamp(st.rowIdx + Math.round(dy / st.rowH), 0, rows.length - 1);
      g.set(bar, { x: dx, y: dy });
    } else if (mode === 'start') {
      s = Math.min(it.s + step, it.e - o.minDays);
      const px = Math.min(dx, st.w0 - dw * o.minDays);
      bar.style.left = `${st.left0 + px}px`; bar.style.width = `${st.w0 - px}px`;
    } else {
      en = Math.max(it.e + step, it.s + o.minDays);
      bar.style.width = `${Math.max(dw * o.minDays - 6, st.w0 + dx)}px`;
    }
    const row = rows[r].id, other = clashWith(it, s, en, row);
    st.to = { s, e: en, row }; st.other = other;
    const lane = laneOf(row);
    if (st.ghost.parentElement !== lane) lane.append(st.ghost);
    const a = Math.max(s, from), b = Math.min(en, from + o.days);
    st.ghost.style.setProperty('--gk-k', a - from); st.ghost.style.setProperty('--gk-n', Math.max(0, b - a));
    st.ghost.hidden = b <= a;
    st.ghost.classList.toggle('gk-is-clash', !!other); bar.classList.toggle('gk-is-clash', !!other);
    st.ghost.firstChild.textContent = other ? W.clash(nameOf(other)) : `${range(s, en)} · ${o.sub(pub({ ...it, s, e: en }), span(s, en))}`;
    // keep scrolling while the bar is pulled near an edge
    const box = scroller.getBoundingClientRect(), edge = 36;
    if (e.clientX > box.right - edge) scroller.scrollLeft += 10; else if (e.clientX < box.left + st.labelW + edge) scroller.scrollLeft -= 10;
  };
  const end = (st, cancel) => {
    const { bar, it } = st;
    st.ghost?.remove(); root.classList.remove('gk-is-dragging'); bar.classList.remove('gk-is-drag', 'gk-is-clash');
    const first = bar.getBoundingClientRect();
    if (!cancel && st.to && !st.other && apply(it, st.to, null)) {
      const now = barOf(it.id);
      if (now) {
        now.style.left = ''; now.style.width = ''; g.set(now, { clearProps: 'transform' });
        flip(now, first);
        if (!RM()) g.fromTo(now, { scaleY: 0.86 }, { scaleY: 1, duration: 0.45, ease: 'back.out(3)', delay: 0.3, clearProps: 'transform' });
      }
      return;
    }
    // back to where it was (with a shake if it clashed)
    const back = g.timeline({ onComplete: () => { bar.style.left = ''; bar.style.width = ''; g.set(bar, { clearProps: 'transform' }); } });
    if (RM()) back.progress(1);
    else {
      back.to(bar, { x: 0, y: 0, scale: 1, left: st.left0, width: st.w0, duration: 0.45, ease: 'back.out(1.6)' });
      if (st.other) back.to(bar, { keyframes: { x: [0, -7, 6, -4, 2, 0] }, duration: 0.42, ease: 'power2.out' });
    }
    if (st.other) refuse(it, st.other);
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  grid.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const bar = e.target.closest('.gk-tl__bar'); const it = bar && byId(bar.dataset.id);
    if (!it) return;
    const lk = lock(it);
    let mode = e.target.closest('.gk-tl__grip--s') ? 'start' : e.target.closest('.gk-tl__grip--e') ? 'end' : 'move';
    if (lk === 'all') return;
    if (lk === 'start') { if (mode !== 'end' && e.pointerType !== 'touch') return; mode = 'end'; }   // only longer: a hold on a phone stretches it
    drag = { bar, it, mode, x0: e.clientX, y0: e.clientY, pid: e.pointerId, touch: e.pointerType === 'touch', live: false };
    eatClick = false;
    if (drag.touch) { const st = drag; st.timer = setTimeout(() => { if (drag === st) { lift(st); say(W.picked(nameOf(it))); } }, 380); }
  }, on);
  addEventListener('pointermove', (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    const far = Math.hypot(e.clientX - st.x0, e.clientY - st.y0);
    if (!st.live) {
      if (st.touch) { if (far > 8) { clearTimeout(st.timer); drag = null; } return; }   // a swipe: let it scroll
      if (far < 4) return;
      lift(st);
    }
    follow(st, e);
  }, on);
  const up = (cancel) => (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    clearTimeout(st.timer); drag = null;
    if (st.live) { end(st, cancel); setTimeout(() => { eatClick = false; }, 0); }   // the click right after a drag is eaten, later ones are not
  };
  addEventListener('pointerup', up(false), on);
  addEventListener('pointercancel', up(true), on);
  root.addEventListener('touchmove', (e) => { if (drag?.live) e.preventDefault(); }, { passive: false, signal: ac.signal });
  root.addEventListener('contextmenu', (e) => { if (e.target.closest('.gk-tl__bar')) e.preventDefault(); }, on);

  grid.addEventListener('click', (e) => {
    if (eatClick) { eatClick = false; return; }   // the click that ends a drag (it may land on a lane or another bar)
    const bar = e.target.closest('.gk-tl__bar');
    if (bar) { const it = byId(bar.dataset.id); if (it) o.onOpen?.(pub(it), bar, api); return; }
    const lane = e.target.closest('.gk-tl__lane');
    if (lane && o.onAdd && o.edit) {
      const k = Math.floor((e.clientX - lane.getBoundingClientRect().left) / dayW());
      o.onAdd({ row: rowOf(lane.parentElement.dataset.row)?.id ?? lane.parentElement.dataset.row, start: ds(from + k) }, api);
    }
  }, on);
  grid.addEventListener('keydown', (e) => {
    const bar = e.target.closest('.gk-tl__bar'); const it = bar && byId(bar.dataset.id);
    if (!it) return;
    const lk = lock(it); if (lk === 'all') return;
    const r = rows.findIndex((x) => String(x.id) === String(it.row));
    const to = { s: it.s, e: it.e, row: it.row };
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const d = e.key === 'ArrowLeft' ? -1 : 1;
      if (e.shiftKey || lk === 'start') to.e = Math.max(it.s + o.minDays, it.e + d); else { to.s += d; to.e += d; }
    } else if (lk === 'start') return;
    else if (e.key === 'ArrowUp' && r > 0) to.row = rows[r - 1].id;
    else if (e.key === 'ArrowDown' && r < rows.length - 1) to.row = rows[r + 1].id;
    else return;
    e.preventDefault();
    apply(it, to, bar.getBoundingClientRect());
    barOf(it.id)?.focus();
  }, on);
  const tick = setInterval(() => { drawNow(); items.forEach((it) => { if (it.status === 'out') { const b = barOf(it.id); if (b) fill(b, it); } }); }, 60000);

  /* ---------- API ---------- */
  const api = {
    el: root,
    get from() { return ds(from); },
    items: () => items.map(pub),
    setItems(list) { items = (list || []).map(norm); history.length = 0; render(); return api; },
    add(item) {
      const it = norm(item);
      const other = clashWith(it, it.s, it.e, it.row);
      if (other) { refuse(it, other); return null; }
      items.push(it); const bar = place(it);
      if (bar && !RM()) g.fromTo(bar, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, transformOrigin: '0% 50%', duration: 0.5, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
      say(`${nameOf(it)}: ${range(it.s, it.e, it.t)}`);
      return pub(it);
    },
    update(id, patch) {
      const it = byId(id); if (!it) return null;
      const first = barOf(id)?.getBoundingClientRect();
      const { start, end, row, ...rest } = patch;
      Object.assign(it, rest);
      const to = { s: start != null ? dn(start) : it.s, e: end != null ? dn(end) : it.e, row: row ?? it.row };
      if (!apply(it, to, first)) place(it);   // nothing moved (or it clashed): still show the new label / status
      return pub(it);
    },
    remove(id) {
      const it = byId(id); if (!it) return api;
      items = items.filter((x) => x !== it);
      const bar = barOf(id);
      if (bar) { if (RM()) bar.remove(); else g.to(bar, { scaleX: 0, opacity: 0, transformOrigin: '0% 50%', duration: 0.3, ease: 'power2.in', onComplete: () => bar.remove() }); }
      return api;
    },
    /** Put the last change back. Returns false when there is nothing to undo. */
    undo() {
      const h = history.pop(); if (!h) return false;
      const it = byId(h.id); if (!it) return api.undo();
      const ok = apply(it, { s: h.s, e: h.e, row: h.row }, barOf(it.id)?.getBoundingClientRect(), { record: false, quiet: true, check: false });
      if (ok) say(W.undone(nameOf(it)));
      return ok;
    },
    /** Show other days: a date, or a number of days to move by (+7 = a week later). */
    go(where) {
      const next = typeof where === 'number' ? from + where : startDay(where);
      if (next === from) return api;
      const dir = next > from ? 1 : -1; from = next; render();
      if (!RM()) g.fromTo(grid.querySelectorAll('.gk-tl__days, .gk-tl__lane'), { x: 36 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out', stagger: 0.02, clearProps: 'transform,opacity' });
      say(range(from, from + o.days - 1));
      return api;
    },
    today() { return api.go(today - lead - from); },
    destroy() {
      ac.abort(); clearInterval(tick);
      if (drag) { clearTimeout(drag.timer); drag = null; }
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  render(true);
  return own(el, api);
};
