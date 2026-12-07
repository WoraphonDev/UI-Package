/* Gantt chart: a project plan with one row per task against days. Each task is a bar from its start day to its
   end day (both days count), with its progress filled in; a milestone is a diamond on its day. Tasks can sit in
   groups (a header row with a thin bracket over the whole group). A line marks today and weekends are shaded.
   Arrows join a task to the ones that can only start after it ends (finish → start); they bend around the bars
   and follow them live while you drag. Drag a bar to move it, or one of its ends to make it shorter or longer;
   it snaps to whole days and a tag above it shows the new dates. If the move would make a later task start
   before this one ends, the later tasks are pushed along with it (onConflict: 'push') or the arrow just turns
   red (onConflict: 'warn'). Long plans scroll sideways inside the chart (never the page), with the task names
   staying put on the left. Keyboard: Tab to a bar, arrows move it a day, Shift + arrows change its end.
   On a phone a sideways drag on a bar moves it, an up-and-down swipe still scrolls the page.
   With reduced motion bars and arrows jump to their new place. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
/** Options left undefined (e.g. a wrapper passing every prop) keep their defaults. */
const given = (x) => Object.fromEntries(Object.entries(x || {}).filter(([, v]) => v !== undefined));
const DAY = 864e5;
/** 'YYYY-MM-DD' (or a Date) → whole days since 1970 (UTC, so time zones never shift a bar). */
const dn = (v) => {
  if (v == null || v === '') return NaN;
  if (typeof v === 'number') return Math.floor(v);
  if (v instanceof Date) return Math.round(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) / DAY);
  const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY);
};
const ds = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const wd = (n) => (new Date(n * DAY).getUTCDay() + 6) % 7;   // Monday = 0 … Sunday = 6
const WORDS = {
  chart: 'Project plan', task: 'Task', today: 'Today', milestone: 'Milestone',
  day: 'day', days: 'days', done: 'done',
  tasks: (n) => `${n} ${n === 1 ? 'task' : 'tasks'}`,
  pushed: (n) => `moves ${n} more`,
  late: (name) => `starts before ${name} ends`,
  hint: 'Arrow keys move it by a day. Shift and arrow keys change its end.',
};

/**
 * const plan = gantt(el, {
 *   tasks: [{ id, name, start: '2026-12-07', end: '2026-12-11',   // both days count (end = the last day of work)
 *             progress: 40, deps: ['design'], group: 'Build', who: 'Ploy', color: '#0f9f9a', milestone: false }],
 *          // milestone: true → a diamond on its start day (end is ignored)
 *   from, to,               // first and last day shown (default: from the tasks, whole weeks, with room either side)
 *   dayWidth: 34,           // px per day (zoom); default from CSS --gk-gt-day (narrower on phones)
 *   readOnly: false,        // no dragging or arrow keys (bars can still be opened)
 *   onConflict: 'push',     // 'push' later tasks along | 'warn' only turn the arrow red
 *   groups: true,           // header rows for task.group (false = one flat list)
 *   links: true,            // draw the dependency arrows
 *   today: new Date(),      // the day the red line marks (false = no line)
 *   scrollToToday: true,    // start scrolled so today is in view
 *   locale: 'en-GB', words: { chart, task, today, milestone, day, days, done, tasks(n), pushed(n), late(name), hint },
 *   sub: (task, days) => '5 days · Ploy',   // the small line under a name on the left
 *   onChange(tasks, changedTask), onOpen(task, bar)
 * })
 * plan.tasks · plan.set(tasks) · plan.update(opts) · plan.scrollTo(date) · plan.el · plan.destroy()
 */
export const gantt = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { tasks: [], readOnly: false, onConflict: 'push', groups: true, links: true, today: new Date(), scrollToToday: true, locale: 'en-GB', ...given(opts) };
  let W = { ...WORDS, ...o.words };
  const norm = (t) => {
    const s = dn(t.start ?? t.end), ms = !!t.milestone;
    const e = ms ? s : Math.max(s, dn(t.end ?? t.start));
    return { ...t, id: String(t.id), deps: (t.deps || []).map(String), s, e, ms, progress: Math.max(0, Math.min(100, +t.progress || 0)) };
  };
  const pub = (t) => { const { s, e, ms, ...rest } = t; const out = { ...rest, start: ds(s), end: ds(e) }; if (!ms) delete out.milestone; else out.milestone = true; return out; };
  let tasks = (o.tasks || []).map(norm).filter((t) => !Number.isNaN(t.s));
  let from = 0, to = 0, auto = true;
  let view = new Map();                 // what each bar shows now: id → { s, e } (differs from the task while dragging)
  let drag = null, eatClick = false, hot = null, raf = 0, dead = false, introDone = false;
  const byId = (id) => tasks.find((t) => t.id === String(id));
  const days = (t) => t.e - t.s + 1;

  el.innerHTML = '<div class="gk-gt" role="region"><div class="gk-gt__scroll"><div class="gk-gt__grid"></div></div><span class="gk-gt__sr" role="status"></span><span class="gk-gt__sr gk-gt__hint"></span></div>';
  const root = el.firstElementChild, scroller = root.querySelector('.gk-gt__scroll'), grid = root.querySelector('.gk-gt__grid');
  const sr = root.querySelector('[role="status"]'), hint = root.querySelector('.gk-gt__hint');
  const hintId = `gk-gt-h${Math.random().toString(36).slice(2, 8)}`; hint.id = hintId;
  const say = (t) => { sr.textContent = t; };
  let body, svg, tip;

  const dayW = () => parseFloat(getComputedStyle(root).getPropertyValue('--gk-gt-day')) || 34;
  const fmt = (n, f = { day: 'numeric', month: 'short' }) => new Date(n * DAY).toLocaleDateString(o.locale, { timeZone: 'UTC', ...f });
  const span = (s, e) => (s === e ? fmt(s) : `${fmt(s)} → ${fmt(e)}`);
  const weekLabel = (a, b) => {
    if (o.words?.week) return o.words.week(ds(a), ds(b));
    try { return new Intl.DateTimeFormat(o.locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).formatRange(new Date(a * DAY), new Date(b * DAY)); } catch { return `${fmt(a)} – ${fmt(b)}`; }
  };
  const monthSpan = () => {
    const a = fmt(from, { month: 'short', year: 'numeric' }), b = fmt(to, { month: 'short', year: 'numeric' });
    return a === b ? fmt(from, { month: 'long', year: 'numeric' }) : new Date(from * DAY).getUTCFullYear() === new Date(to * DAY).getUTCFullYear() ? `${fmt(from, { month: 'short' })} – ${b}` : `${a} – ${b}`;
  };
  const subOf = (t) => (o.sub ? o.sub(pub(t), days(t)) : [t.ms ? W.milestone : `${days(t)} ${days(t) === 1 ? W.day : W.days}`, t.who].filter(Boolean).join(' · '));
  const labelOf = (t, v = t) => {
    const lateFor = t.deps.map(byId).filter((p) => p && v.s < p.e + (p.ms || t.ms ? 0 : 1));
    return `${t.name ?? ''}: ${span(v.s, v.e)}${t.ms ? `, ${W.milestone}` : `, ${v.e - v.s + 1} ${v.e === v.s ? W.day : W.days}, ${t.progress}% ${W.done}`}${lateFor.length ? `, ${W.late(lateFor.map((p) => p.name).join(', '))}` : ''}`;
  };

  const range = () => {
    const td = o.today ? dn(o.today) : NaN;
    if (o.from && o.to) { auto = false; return [dn(o.from), Math.max(dn(o.from), dn(o.to))]; }
    auto = !o.to;
    const ss = tasks.map((t) => t.s), es = tasks.map((t) => t.e);
    let a = o.from ? dn(o.from) : ss.length ? Math.min(...ss) - 3 : (Number.isNaN(td) ? dn(new Date()) : td) - 3;
    if (!o.from) a -= wd(a);                                   // start on a Monday
    let b = o.to ? dn(o.to) : (es.length ? Math.max(...es) : a) + 7;
    if (!o.to) { b += 6 - wd(b); if (b - a < 27) b = a + 27; }  // end on a Sunday, at least four weeks
    return [a, b];
  };

  /* ---------- drawing ---------- */
  const groupsOf = () => {
    if (!o.groups || !tasks.some((t) => t.group)) return [{ name: null, list: tasks }];
    const out = [{ name: null, list: [] }];
    tasks.forEach((t) => {
      if (!t.group) { out[0].list.push(t); return; }
      let gr = out.find((x) => x.name === t.group);
      if (!gr) out.push((gr = { name: t.group, list: [] }));
      gr.list.push(t);
    });
    return out.filter((x) => x.list.length);
  };
  const barHTML = (t) => {
    const c = t.color ? ` style="--gk-gt-c:${esc(t.color)}"` : '';
    const lock = o.readOnly ? '' : ` aria-describedby="${hintId}"`;
    if (t.ms) return `<button type="button" class="gk-gt__bar gk-gt__bar--ms" data-id="${esc(t.id)}"${c}${lock} aria-label="${esc(labelOf(t))}"><span class="gk-gt__gem" aria-hidden="true"></span><span class="gk-gt__txt" aria-hidden="true">${esc(t.name ?? '')}</span></button>`;
    return `<button type="button" class="gk-gt__bar" data-id="${esc(t.id)}"${c}${lock} aria-label="${esc(labelOf(t))}">`
      + `<span class="gk-gt__fill" style="width:${t.progress}%" aria-hidden="true"></span><span class="gk-gt__txt" aria-hidden="true">${esc(t.name ?? '')}</span>`
      + (o.readOnly ? '' : '<span class="gk-gt__grip gk-gt__grip--s" aria-hidden="true"></span><span class="gk-gt__grip gk-gt__grip--e" aria-hidden="true"></span>') + '</button>';
  };
  const rowHTML = (t) => `<div class="gk-gt__row" data-row="${esc(t.id)}"><div class="gk-gt__label"><i class="gk-gt__dot${t.ms ? ' gk-gt__dot--ms' : ''}"${t.color ? ` style="--gk-gt-c:${esc(t.color)}"` : ''}></i><span class="gk-gt__name"><b>${esc(t.name ?? '')}</b><small>${esc(subOf(t))}</small></span></div><div class="gk-gt__lane">${barHTML(t)}</div></div>`;

  const render = (intro = false) => {
    [from, to] = range();
    const N = to - from + 1, td = o.today ? dn(o.today) : NaN;
    root.classList.toggle('gk-gt--ro', !!o.readOnly);
    root.setAttribute('aria-label', W.chart);
    hint.textContent = o.readOnly ? '' : W.hint;
    if (o.dayWidth) root.style.setProperty('--gk-gt-day', `${o.dayWidth}px`); else root.style.removeProperty('--gk-gt-day');
    if (o.labelWidth) root.style.setProperty('--gk-gt-label', `${o.labelWidth}px`); else root.style.removeProperty('--gk-gt-label');
    root.style.setProperty('--gk-gt-days', N);
    const cls = (n) => `${wd(n) > 4 ? ' gk-is-wk' : ''}${n === td ? ' gk-is-today' : ''}`;
    let weeks = '', k = 0;
    while (k < N) {
      const a = from + k, len = Math.min(7 - wd(a), N - k), b = a + len - 1;
      weeks += `<div class="gk-gt__week" style="--gk-n:${len}"><span>${len >= 3 ? esc(weekLabel(a, b)) : ''}</span></div>`;
      k += len;
    }
    const cells = Array.from({ length: N }, (_, i) => from + i);
    const rows = groupsOf().map((gr) => (gr.name == null ? '' : `<div class="gk-gt__row gk-gt__row--group" data-group="${esc(gr.name)}"><div class="gk-gt__label"><b>${esc(gr.name)}</b><small>${esc(W.tasks(gr.list.length))}</small></div><div class="gk-gt__lane"><i class="gk-gt__sum" aria-hidden="true"></i></div></div>`)
      + gr.list.map(rowHTML).join('')).join('');
    grid.innerHTML = `<div class="gk-gt__head"><div class="gk-gt__corner"><b>${esc(W.task)}</b><small>${esc(monthSpan())}</small></div>`
      + `<div class="gk-gt__axis"><div class="gk-gt__weeks">${weeks}</div><div class="gk-gt__days">${cells.map((n) => `<div class="gk-gt__day${cls(n)}"${n === td ? ' aria-current="date"' : ''}><small>${esc(fmt(n, { weekday: 'narrow' }))}</small><b>${fmt(n, { day: 'numeric' })}</b></div>`).join('')}</div></div></div>`
      + `<div class="gk-gt__body"><div class="gk-gt__cols" aria-hidden="true">${cells.map((n) => `<i class="gk-gt__col${cls(n)}"></i>`).join('')}</div>`
      + `<svg class="gk-gt__links" aria-hidden="true" focusable="false"></svg>`
      + (Number.isNaN(td) || td < from || td > to ? '' : `<i class="gk-gt__now" style="--gk-k:${td - from}" title="${esc(W.today)}"></i>`)
      + rows + '<div class="gk-gt__tip" hidden></div></div>';
    body = grid.querySelector('.gk-gt__body'); svg = body.querySelector('.gk-gt__links'); tip = body.querySelector('.gk-gt__tip');
    view = new Map(tasks.map((t) => [t.id, { s: t.s, e: t.e }]));
    tasks.forEach((t) => place(t.id, false));
    draw();
    if (intro && !RM()) {
      introDone = false;
      const bars = $$('.gk-gt__bar:not(.gk-gt__bar--ms)', body), gems = $$('.gk-gt__bar--ms .gk-gt__gem', body), sums = $$('.gk-gt__sum', body);
      if (bars.length) g.fromTo(bars, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.55, ease: 'power3.out', stagger: 0.04, clearProps: 'transform' });
      if (sums.length) g.fromTo(sums, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.6, ease: 'power3.out', clearProps: 'transform' });
      if (gems.length) g.fromTo(gems, { scale: 0, rotation: 0 }, { scale: 1, rotation: 45, duration: 0.5, ease: 'back.out(2.2)', delay: 0.35, stagger: 0.06, clearProps: 'transform' });
      const paths = $$('path', svg);
      if (paths.length) g.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut', delay: 0.45, stagger: 0.03,
        onStart: () => paths.forEach((p) => p.setAttribute('stroke-dasharray', '1')), onComplete: () => { introDone = true; paths.forEach((p) => { p.removeAttribute('stroke-dasharray'); p.style.strokeDashoffset = ''; }); } });
    } else introDone = true;
  };

  const barOf = (id) => body?.querySelector(`.gk-gt__bar[data-id="${CSS.escape(String(id))}"]`);
  const geo = (v, ms) => {
    const w = dayW();
    if (ms) return { left: (v.s - from + 0.5) * w - 10, width: 20 };
    return { left: (v.s - from) * w + 2, width: Math.max(8, (v.e - v.s + 1) * w - 4) };
  };
  /** Move one bar to what view says (gliding when animate). */
  const place = (id, animate, dur = 0.32) => {
    const t = byId(id), bar = barOf(id), v = view.get(id);
    if (!t || !bar || !v) return;
    const to2 = geo(v, t.ms);
    if (bar.__v && bar.__v.s === v.s && bar.__v.e === v.e && bar.__w === dayW()) return;
    bar.__v = { ...v }; bar.__w = dayW();
    g.killTweensOf(bar, 'left,width');
    if (!animate || RM()) { bar.style.left = `${to2.left}px`; bar.style.width = `${to2.width}px`; schedule(); return; }
    g.to(bar, { left: to2.left, width: to2.width, duration: dur, ease: 'power3.out', onUpdate: schedule, onComplete: schedule });
  };
  const placeAll = (animate, dur) => tasks.forEach((t) => place(t.id, animate, dur));

  /* the arrows: from the end of a task to the start of the one waiting for it */
  const vOf = (t) => view.get(t.id) || t;
  /** t starts before p is over (a milestone may sit on the same day as the task it waits for, and the other way round). */
  const late = (t, p) => vOf(t).s < vOf(p).e + (p.ms || t.ms ? 0 : 1);
  const rounded = (pts, r = 5) => {
    const p = pts.filter((q, i) => !i || q[0] !== pts[i - 1][0] || q[1] !== pts[i - 1][1]);
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [x0, y0] = p[i - 1], [x, y] = p[i], [x2, y2] = p[i + 1];
      const l1 = Math.hypot(x - x0, y - y0), l2 = Math.hypot(x2 - x, y2 - y), rr = Math.min(r, l1 / 2, l2 / 2);
      d += ` L${x + ((x0 - x) / l1) * rr},${y + ((y0 - y) / l1) * rr} Q${x},${y} ${x + ((x2 - x) / l2) * rr},${y + ((y2 - y) / l2) * rr}`;
    }
    const [lx, ly] = p[p.length - 1];
    return `${d} L${lx},${ly}`;
  };
  const drawLinks = () => {
    if (!svg) return;
    const N = to - from + 1;
    svg.setAttribute('width', N * dayW()); svg.setAttribute('height', body.offsetHeight);
    if (!o.links) { svg.innerHTML = ''; return; }
    const want = [];
    tasks.forEach((t) => t.deps.forEach((pid) => { const p = byId(pid); if (p && p !== t) want.push([p, t]); }));
    const have = new Map($$('g', svg).map((x) => [x.dataset.k, x]));
    const keep = new Set();
    want.forEach(([p, t]) => {
      const pb = barOf(p.id), tb = barOf(t.id);
      if (!pb || !tb) return;
      const k = `${p.id}>${t.id}`; keep.add(k);
      let gEl = have.get(k);
      if (!gEl) {
        gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); gEl.dataset.k = k;
        gEl.innerHTML = '<path class="gk-gt__line" pathLength="1"/><path class="gk-gt__head2"/>';
        svg.append(gEl);
      }
      const pl = pb.parentElement, tl = tb.parentElement;
      const x1 = pb.offsetLeft + pb.offsetWidth, y1 = pl.offsetTop + pb.offsetTop + pb.offsetHeight / 2;
      const x2 = tb.offsetLeft, y2 = tl.offsetTop + tb.offsetTop + tb.offsetHeight / 2;
      const out = 9, down = y2 > y1 ? 1 : -1;
      let pts;
      if (x2 - x1 >= out * 2) pts = [[x1, y1], [x1 + out, y1], [x1 + out, y2], [x2 - 6, y2]];
      else {
        const ym = down > 0 ? pl.offsetTop + pl.offsetHeight : pl.offsetTop;
        pts = [[x1, y1], [x1 + out, y1], [x1 + out, ym], [x2 - out - 4, ym], [x2 - out - 4, y2], [x2 - 6, y2]];
      }
      gEl.firstChild.setAttribute('d', rounded(pts));
      gEl.lastChild.setAttribute('d', `M${x2 - 7},${y2 - 4} L${x2},${y2} L${x2 - 7},${y2 + 4} Z`);
      gEl.setAttribute('class', `gk-gt__link${late(t, p) ? ' gk-is-late' : ''}${hot && (hot === p.id || hot === t.id) ? ' gk-is-hot' : ''}`);
    });
    have.forEach((x, k) => { if (!keep.has(k)) x.remove(); });
  };
  const drawSums = () => $$('.gk-gt__row--group', body).forEach((row) => {
    const bars = [];
    let n = row.nextElementSibling;
    while (n && !n.classList.contains('gk-gt__row--group')) { const b = n.querySelector('.gk-gt__bar'); if (b) bars.push(b); n = n.nextElementSibling; }
    const sum = row.querySelector('.gk-gt__sum');
    if (!bars.length) { sum.hidden = true; return; }
    const a = Math.min(...bars.map((b) => b.offsetLeft)), b2 = Math.max(...bars.map((b) => b.offsetLeft + b.offsetWidth));
    sum.style.left = `${a}px`; sum.style.width = `${b2 - a}px`;
  });
  const draw = () => { drawLinks(); drawSums(); };
  function schedule() { if (!raf && !dead) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }

  /* ---------- moving tasks ---------- */
  /** Push the tasks that wait on `id` (and the ones waiting on those) so none starts before its task ends. */
  const settle = (v, id) => {
    const queue = [id];
    let guard = 0;
    while (queue.length && guard++ < 2000) {
      const pid = queue.shift(), p = byId(pid), pv = v.get(pid);
      tasks.forEach((t) => {
        if (!t.deps.includes(pid)) return;
        const tv = v.get(t.id), need = pv.e + (p.ms || t.ms ? 0 : 1);
        if (tv.s < need) { const d = need - tv.s; v.set(t.id, { s: tv.s + d, e: tv.e + d }); queue.push(t.id); }
      });
    }
    return v;
  };
  /** What every bar would show if task t went to { s, e }. */
  const propose = (t, s, e) => {
    const v = new Map(tasks.map((x) => [x.id, { s: x.s, e: x.e }]));
    v.set(t.id, { s, e });
    if (o.onConflict === 'push') settle(v, t.id);
    return v;
  };
  const moved = (v) => tasks.filter((x) => { const a = v.get(x.id); return a.s !== x.s || a.e !== x.e; });
  const showTip = (t, v, others) => {
    const a = v.get(t.id), bar = barOf(t.id);
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(span(a.s, a.e))}</b>${t.ms ? '' : `<small>${a.e - a.s + 1} ${a.e === a.s ? W.day : W.days}${others ? ` · ${esc(W.pushed(others))}` : ''}</small>`}`;
    const lane = bar.parentElement, below = lane.offsetTop < 40;
    tip.classList.toggle('gk-is-below', below);
    const x = bar.offsetLeft + bar.offsetWidth / 2;
    tip.style.left = `calc(var(--gk-gt-label) + ${Math.max(60, Math.min(x, (to - from + 1) * dayW() - 60))}px)`;
    tip.style.top = `${below ? lane.offsetTop + lane.offsetHeight - 2 : lane.offsetTop + 2}px`;
  };
  /** Save the bars as they are shown: update tasks, tell the app, show the pushed ones. */
  const commit = (t, v, quiet = false) => {
    const changed = moved(v);
    if (!changed.length) return false;
    changed.forEach((x) => { const a = v.get(x.id); x.s = a.s; x.e = a.e; });
    view = new Map(tasks.map((x) => [x.id, { s: x.s, e: x.e }]));
    tasks.forEach((x) => barOf(x.id)?.setAttribute('aria-label', labelOf(x)));   // a move can make another task late (or not)
    changed.forEach((x) => {
      const b = barOf(x.id); if (!b) return;
      const sub = body.querySelector(`.gk-gt__row[data-row="${CSS.escape(x.id)}"] .gk-gt__name small`); if (sub) sub.textContent = subOf(x);
      if (x !== t && !RM()) { b.classList.remove('gk-is-pushed'); void b.offsetWidth; b.classList.add('gk-is-pushed'); }
    });
    const others = changed.filter((x) => x !== t).length;
    if (!quiet) say(`${labelOf(t)}${others ? `, ${W.pushed(others)}` : ''}`);
    if (auto && changed.some((x) => x.e > to - 3 || x.s < from)) {   // grow the range so nothing runs off the end
      const sl = scroller.scrollLeft, hadFocus = document.activeElement?.closest?.('.gk-gt__bar')?.dataset.id;
      render(); scroller.scrollLeft = sl;
      if (hadFocus) barOf(hadFocus)?.focus({ preventScroll: true });
    }
    o.onChange?.(tasks.map(pub), pub(t), api);
    return true;
  };

  /* ---------- dragging ---------- */
  const follow = (st, e) => {
    const { t } = st, w = dayW();
    const dx = e.clientX - st.x0 + (scroller.scrollLeft - st.sx0), step = Math.round(dx / w);
    let s = t.s, en = t.e;
    if (st.mode === 'move') { const d = Math.max(from - t.s, Math.min(to - t.e, step)); s += d; en += d; }
    else if (st.mode === 'start') s = Math.max(from, Math.min(t.e, t.s + step));
    else en = Math.min(to, Math.max(t.s, t.e + step));
    if (st.last && st.last.s === s && st.last.e === en) return;
    st.last = { s, e: en };
    view = propose(t, s, en);
    placeAll(true, 0.16);
    showTip(t, view, moved(view).filter((x) => x !== t).length);
  };
  const edgeLoop = () => {
    const st = drag; if (!st?.live || dead) return;
    const box = scroller.getBoundingClientRect(), lw = root.querySelector('.gk-gt__corner')?.offsetWidth || 0, x = st.lastE.clientX;
    let v = 0;                                   // only toward the edge the bar is being pulled to
    if (x > box.right - 36 && x - st.x0 > 24) v = Math.min(12, (x - (box.right - 36)) / 3);
    else if (x < box.left + lw + 36 && x - st.x0 < -24) v = -Math.min(12, (box.left + lw + 36 - x) / 3);
    if (v && ((v > 0 && scroller.scrollLeft < scroller.scrollWidth - scroller.clientWidth) || (v < 0 && scroller.scrollLeft > 0))) { scroller.scrollLeft += v; follow(st, st.lastE); }
    st.raf = requestAnimationFrame(edgeLoop);
  };
  const lift = (st) => {
    st.live = true; eatClick = true;
    st.bar.classList.add('gk-is-drag'); root.classList.add('gk-is-dragging');
    hot = st.t.id; schedule();
    try { st.bar.setPointerCapture(st.pid); } catch { /* fine */ }
    if (!RM()) g.fromTo(st.bar, { scaleY: 1 }, { scaleY: 1.12, duration: 0.18, ease: 'back.out(3)' });
    st.raf = requestAnimationFrame(edgeLoop);
  };
  const drop = (st, cancel) => {
    cancelAnimationFrame(st.raf);
    const { bar, t } = st;
    bar.classList.remove('gk-is-drag'); root.classList.remove('gk-is-dragging');
    tip.hidden = true; hot = null;
    if (!RM()) g.to(bar, { scaleY: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' }); else g.set(bar, { clearProps: 'transform' });
    if (cancel || !commit(t, view)) { view = new Map(tasks.map((x) => [x.id, { s: x.s, e: x.e }])); placeAll(true, 0.35); }
    schedule();
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  grid.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || o.readOnly || drag) return;
    const bar = e.target.closest('.gk-gt__bar'), t = bar && byId(bar.dataset.id);
    if (!t) return;
    const mode = t.ms ? 'move' : e.target.closest('.gk-gt__grip--s') ? 'start' : e.target.closest('.gk-gt__grip--e') ? 'end' : 'move';
    drag = { bar, t, mode, x0: e.clientX, y0: e.clientY, pid: e.pointerId, sx0: scroller.scrollLeft, live: false, lastE: e };
    eatClick = false;
  }, on);
  addEventListener('pointermove', (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    st.lastE = e;
    if (!st.live) {
      const dx = Math.abs(e.clientX - st.x0), dy = Math.abs(e.clientY - st.y0);
      if (Math.max(dx, dy) < 5) return;
      if (dy > dx * 1.2 && e.pointerType === 'touch') { drag = null; return; }   // an up-and-down swipe: let the page scroll
      lift(st);
    }
    e.preventDefault();
    follow(st, e);
  }, on);
  const up = (cancel) => (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    drag = null;
    if (st.live) { drop(st, cancel); setTimeout(() => { eatClick = false; }, 0); }
  };
  addEventListener('pointerup', up(false), on);
  addEventListener('pointercancel', up(true), on);
  root.addEventListener('touchmove', (e) => { if (drag?.live) e.preventDefault(); }, { passive: false, signal: ac.signal });
  grid.addEventListener('click', (e) => {
    if (eatClick) { eatClick = false; return; }
    const bar = e.target.closest('.gk-gt__bar'), t = bar && byId(bar.dataset.id);
    if (t) o.onOpen?.(pub(t), bar, api);
  }, on);
  grid.addEventListener('keydown', (e) => {
    const bar = e.target.closest('.gk-gt__bar'), t = bar && byId(bar.dataset.id);
    if (!t || o.readOnly || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const d = e.key === 'ArrowLeft' ? -1 : 1;
    let s = t.s, en = t.e;
    if (e.shiftKey && !t.ms) en = Math.max(t.s, Math.min(to, t.e + d));
    else { const k = Math.max(from - t.s, Math.min(to - t.e, d)); s += k; en += k; }
    view = propose(t, s, en);
    placeAll(true, 0.28);
    commit(t, view);
    if (!RM()) g.fromTo(barOf(t.id), { scaleY: 1.12 }, { scaleY: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' });
    // keep the bar in sight
    const b = barOf(t.id); if (b) { const r = b.getBoundingClientRect(), box = scroller.getBoundingClientRect(), lw = root.querySelector('.gk-gt__corner').offsetWidth; if (r.right > box.right) scroller.scrollLeft += r.right - box.right + 20; else if (r.left < box.left + lw) scroller.scrollLeft -= box.left + lw - r.left + 20; }
  }, on);
  const hover = (e) => { if (drag?.live) return; const b = e.target.closest?.('.gk-gt__bar'); const id = e.type === 'pointerout' || e.type === 'focusout' ? null : b?.dataset.id ?? null; if (id !== hot) { hot = id; schedule(); } };
  grid.addEventListener('pointerover', hover, on);
  grid.addEventListener('pointerout', hover, on);
  grid.addEventListener('focusin', hover, on);
  grid.addEventListener('focusout', hover, on);
  let lastW = 0;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { const w = dayW(); if (w !== lastW) { lastW = w; placeAll(false); } schedule(); }) : null;
  ro?.observe(root);

  /* ---------- API ---------- */
  const scrollTo = (date, smooth = true) => {
    const x = Math.max(0, (dn(date) - from) * dayW() - (scroller.clientWidth - (root.querySelector('.gk-gt__corner')?.offsetWidth || 0)) * 0.2);
    g.killTweensOf(scroller);
    if (!smooth || RM()) scroller.scrollLeft = x;
    else g.to(scroller, { scrollLeft: x, duration: 0.6, ease: 'power3.inOut' });
    return api;
  };
  const api = {
    el: root,
    get tasks() { return tasks.map(pub); },
    get from() { return ds(from); },
    get to() { return ds(to); },
    /** New tasks. Bars of tasks that are still there glide to their new days; a different list redraws. */
    set(list) {
      const next = (list || []).map(norm).filter((t) => !Number.isNaN(t.s));
      const same = next.length === tasks.length && next.every((t, i) => { const a = tasks[i]; return a.id === t.id && a.name === t.name && a.group === t.group && a.ms === t.ms && a.color === t.color && a.who === t.who && a.deps.join() === t.deps.join(); });
      const [a, b] = (() => { const keep = tasks; tasks = next; const r = range(); tasks = keep; return r; })();
      if (!same || a !== from || b !== to) { tasks = next; render(); return api; }
      next.forEach((t, i) => {
        const x = tasks[i];
        if (x.progress !== t.progress) { const f = barOf(x.id)?.querySelector('.gk-gt__fill'); if (f) { if (RM()) f.style.width = `${t.progress}%`; else g.to(f, { width: `${t.progress}%`, duration: 0.5, ease: 'power3.out' }); } }
        Object.assign(x, t);
        barOf(x.id)?.setAttribute('aria-label', labelOf(x));
        const sub = body.querySelector(`.gk-gt__row[data-row="${CSS.escape(x.id)}"] .gk-gt__name small`); if (sub) sub.textContent = subOf(x);
      });
      view = new Map(tasks.map((x) => [x.id, { s: x.s, e: x.e }]));
      placeAll(true);
      return api;
    },
    /** Change options (dayWidth, readOnly, onConflict, from, to, locale, words, groups, links, today, sub…) and redraw. */
    update(next = {}) {
      const sl = scroller.scrollLeft, w0 = dayW(), mid = (sl + scroller.clientWidth / 2) / w0;
      o = { ...o, ...given(next) }; W = { ...WORDS, ...o.words };
      if (next.tasks) tasks = next.tasks.map(norm).filter((t) => !Number.isNaN(t.s));
      render();
      scroller.scrollLeft = Math.max(0, mid * dayW() - scroller.clientWidth / 2);
      return api;
    },
    scrollTo: (date, smooth) => scrollTo(date, smooth),
    destroy() { dead = true; ac.abort(); ro?.disconnect(); cancelAnimationFrame(raf); if (drag) cancelAnimationFrame(drag.raf); g.killTweensOf(scroller); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  render(true);
  lastW = dayW();
  if (o.scrollToToday && o.today) { const td = dn(o.today); if (td >= from && td <= to) scrollTo(td - 3, false); }
  return api;
};
