/* Time picker, two looks.
   'wheel': hour and minute columns you scroll, drag or flick like a phone's clock. The numbers curve
   away round a drum, the one in the middle band is the value, and it always settles on a time that
   is allowed (outside opening hours or taken times are dimmed and skipped).
   'slots': a grid of time buttons in Morning / Afternoon / Evening. The highlight slides from the
   old time to the new one, stretching a little on the way; taken times are crossed out. */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc } from './core.js';
import { clamp, takeOver, own } from './util.js';

const WORDS = localized('timePicker', { label: 'Time', hours: 'Hours', minutes: 'Minutes', period: 'AM or PM', am: 'AM', pm: 'PM', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', taken: 'Not available', none: 'No times left' });
const pad = (n) => String(n).padStart(2, '0');
const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t ?? '')); return m ? Math.min(1439, +m[1] * 60 + +m[2]) : null; };
const toTime = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

/** '14:30' → '14:30', or '2:30 PM' with hour12. */
export const formatTime = (t, { hour12 = false, am = 'AM', pm = 'PM' } = {}) => {
  const n = toMin(t); if (n == null) return '';
  if (!hour12) return toTime(n);
  const h = Math.floor(n / 60);
  return `${h % 12 || 12}:${pad(n % 60)} ${h < 12 ? am : pm}`;
};

/**
 * const tp = timePicker(el, {
 *   look: 'wheel' | 'slots',
 *   value: '09:30',            // 'HH:MM', 24-hour (wheel: defaults to the nearest allowed time to now)
 *   step: 5,                   // minutes between choices (slots: 30)
 *   min: '08:00', max: '20:00',
 *   disabled: ['12:00', '12:30'] | (time) => true,   // times that can't be picked
 *   hour12: false,             // show 2:30 PM instead of 14:30 (the value stays 24-hour)
 *   words: { hours, minutes, morning, taken, … },
 *   onChange(value, tp)
 * })
 * tp.value · tp.set('10:00') · tp.setDisabled(list | fn) · tp.destroy()
 * Wheel size: --gk-tp-item (38px row) · --gk-tp-rows (5 rows shown).
 */
export const timePicker = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const wheel = (opts.look || 'wheel') !== 'slots';
  const o = { look: wheel ? 'wheel' : 'slots', value: null, step: wheel ? 5 : 30, min: '00:00', max: '23:59', disabled: null, hour12: false, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const step = clamp(+o.step || 5, 1, 60);
  const lo = toMin(o.min) ?? 0, hi = toMin(o.max) ?? 1439;
  let blocked = () => false;
  const setBlocked = (d) => { blocked = typeof d === 'function' ? (n) => !!d(toTime(n)) : (() => { const s = new Set((d || []).map(toMin)); return (n) => s.has(n); })(); };
  setBlocked(o.disabled);
  const ok = (n) => n >= lo && n <= hi && (n % 60) % step === 0 && !blocked(n);
  const fmt = (n) => formatTime(toTime(n), { hour12: o.hour12, am: W.am, pm: W.pm });
  /** Every allowed time, in order. */
  const every = () => { const out = []; for (let h = Math.floor(lo / 60); h <= Math.floor(hi / 60); h++) for (let m = 0; m < 60; m += step) { const n = h * 60 + m; if (n >= lo && n <= hi) out.push(n); } return out; };
  const allowed = () => every().filter(ok);
  const nearest = (n) => { const a = allowed(); if (!a.length) return null; return a.reduce((b, x) => (Math.abs(x - n) < Math.abs(b - n) ? x : b), a[0]); };

  let value = toMin(o.value);
  const ac = new AbortController(), on = { signal: ac.signal };
  let api;

  /* ======================= wheel ======================= */
  const buildWheel = () => {
    const H = Array.from({ length: 24 }, (_, i) => i).filter((h) => h * 60 + 59 >= lo && h * 60 <= hi);
    const Mi = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
    // columns: hours (24h or 12h), minutes, and AM/PM for 12h
    const cols = o.hour12
      ? [{ key: 'h', label: W.hours, items: [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => ({ v: h % 12, text: String(h) })) },
        { key: 'm', label: W.minutes, items: Mi.map((m) => ({ v: m, text: pad(m) })) },
        { key: 'p', label: W.period, items: [{ v: 0, text: W.am }, { v: 12, text: W.pm }] }]
      : [{ key: 'h', label: W.hours, items: H.map((h) => ({ v: h, text: pad(h) })) },
        { key: 'm', label: W.minutes, items: Mi.map((m) => ({ v: m, text: pad(m) })) }];

    el.innerHTML = `<div class="gk-tp gk-tp--wheel" role="group" aria-label="${esc(W.label)}"><div class="gk-tp__band" aria-hidden="true"></div>`
      + cols.map((c, ci) => `${ci === 1 ? '<span class="gk-tp__sep" aria-hidden="true">:</span>' : ''}<div class="gk-tp__col gk-tp__col--${c.key}" tabindex="0" role="spinbutton" aria-label="${esc(c.label)}"><div class="gk-tp__track">${c.items.map((x, i) => `<div class="gk-tp__item" data-i="${i}">${esc(x.text)}</div>`).join('')}</div></div>`).join('')
      + '</div>';
    const root = el.firstElementChild;
    const colEls = [...root.querySelectorAll('.gk-tp__col')];
    cols.forEach((c, i) => { c.el = colEls[i]; c.rows = [...colEls[i].querySelectorAll('.gk-tp__item')]; c.i = 0; });
    const C = Object.fromEntries(cols.map((c) => [c.key, c]));
    const rowH = () => cols[0].rows[0]?.offsetHeight || 38;

    // what each column's choices mean, given the others
    const timeOf = (pick) => {
      const h = o.hour12 ? C.h.items[pick.h].v + C.p.items[pick.p].v : C.h.items[pick.h].v;
      return h * 60 + C.m.items[pick.m].v;
    };
    const current = () => Object.fromEntries(cols.map((c) => [c.key, c.i]));
    const indexFor = (n) => {
      const h = Math.floor(n / 60), m = n % 60;
      const out = { m: C.m.items.findIndex((x) => x.v === m) };
      if (o.hour12) { out.h = C.h.items.findIndex((x) => x.v === h % 12); out.p = h < 12 ? 0 : 1; }
      else out.h = C.h.items.findIndex((x) => x.v === h);
      return out;
    };
    /** Dim the choices that can't make an allowed time with the other columns as they are. */
    const shade = () => {
      const cur = current();
      cols.forEach((c) => c.items.forEach((_, i) => {
        let any = false;
        if (c.key === 'm') any = ok(timeOf({ ...cur, m: i }));
        else if (c.key === 'h') any = C.m.items.some((_, mi) => ok(timeOf({ ...cur, h: i, m: mi })));
        else any = C.h.items.some((_, hi2) => C.m.items.some((_, mi) => ok(timeOf({ ...cur, p: i, h: hi2, m: mi }))));
        c.rows[i].classList.toggle('gk-is-off', !any);
      }));
    };
    /** Curve the rows round the drum, from how far each is from the middle. */
    const paint = (c) => {
      const h = rowH(), mid = c.el.scrollTop / h, rm = RM();
      c.rows.forEach((r, i) => {
        const d = i - mid, a = Math.min(Math.abs(d), 3);
        r.style.opacity = String(Math.max(0.12, 1 - a * 0.28));
        r.style.transform = rm ? '' : `rotateX(${clamp(-d * 20, -70, 70)}deg) scale(${1 - a * 0.05})`;
        r.classList.toggle('gk-is-mid', Math.abs(d) < 0.5);
      });
    };
    const aria = () => cols.forEach((c) => { c.el.setAttribute('aria-valuetext', c.items[c.i].text); c.el.setAttribute('aria-valuenow', String(c.i)); c.el.setAttribute('aria-valuemin', '0'); c.el.setAttribute('aria-valuemax', String(c.items.length - 1)); });
    const go = (c, i, smooth = true) => {
      c.i = i;
      c.el.scrollTo({ top: i * rowH(), behavior: smooth && !RM() ? 'smooth' : 'auto' });
      if (!smooth || RM()) paint(c);
    };
    const show = (n, smooth = true) => { const idx = indexFor(n); cols.forEach((c) => { if (idx[c.key] >= 0) go(c, idx[c.key], smooth); }); shade(); aria(); };

    const commit = (n) => {
      if (n == null) return;
      const changed = n !== value; value = n;
      aria();
      if (changed) o.onChange?.(toTime(n), api);
    };
    /** After a column stops: read it, and move to the nearest allowed time if needed. */
    const settle = (c) => {
      if (ac.signal.aborted) return;   // destroyed: no more onChange
      const i = clamp(Math.round(c.el.scrollTop / rowH()), 0, c.items.length - 1);
      c.i = i;
      const n = timeOf(current());
      if (ok(n)) { if (Math.abs(c.el.scrollTop - i * rowH()) > 1) go(c, i); shade(); commit(n); return; }
      // not allowed: keep this column's choice if possible, else the nearest time overall
      const keep = allowed().filter((x) => indexFor(x)[c.key] === i);
      const target = keep.length ? keep.reduce((b, x) => (Math.abs(x - n) < Math.abs(b - n) ? x : b), keep[0]) : nearest(n);
      if (target == null) return;
      show(target); commit(target);
    };

    cols.forEach((c) => {
      let t = null, raf = 0, later = null;
      // destroy(): stop the settle timers and the paint frame, so nothing fires afterwards
      ac.signal.addEventListener('abort', () => { clearTimeout(t); clearTimeout(later); cancelAnimationFrame(raf); });
      c.el.addEventListener('scroll', () => {
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(c); });
        clearTimeout(t); if (!c.drag) t = setTimeout(() => settle(c), 130);
      }, { passive: true, signal: ac.signal });
      // clicking a row scrolls it to the middle
      c.el.addEventListener('click', (e) => { const r = e.target.closest('.gk-tp__item'); if (!r || c.moved) return; go(c, +r.dataset.i); }, on);
      // a mouse drags the column (touch and trackpads scroll it themselves)
      c.el.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button > 0) return;
        e.preventDefault(); c.el.focus({ preventScroll: true });
        const y0 = e.clientY, s0 = c.el.scrollTop; let last = e.clientY, lt = performance.now(), v = 0;
        c.drag = true; c.moved = false; c.el.classList.add('gk-is-drag');
        const move = (ev) => {
          const now = performance.now(); v = (ev.clientY - last) / Math.max(1, now - lt); last = ev.clientY; lt = now;
          if (Math.abs(ev.clientY - y0) > 3) c.moved = true;
          c.el.scrollTop = s0 - (ev.clientY - y0);
        };
        const up = () => {
          removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
          c.el.classList.remove('gk-is-drag'); c.drag = false;
          const h = rowH(), fling = RM() ? 0 : -v * 140;                 // a flick carries on a little
          const i = clamp(Math.round((c.el.scrollTop + fling) / h), 0, c.items.length - 1);
          go(c, i); setTimeout(() => { c.moved = false; }, 0);
          clearTimeout(later); later = setTimeout(() => settle(c), RM() ? 0 : 320);
        };
        addEventListener('pointermove', move, on); addEventListener('pointerup', up, on); addEventListener('pointercancel', up, on);
      }, on);
      c.el.addEventListener('keydown', (e) => {
        const n = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[e.key];
        let i = c.i;
        if (n) { i = c.i + n; for (let k = 0; k < c.items.length && c.rows[clamp(i, 0, c.items.length - 1)]?.classList.contains('gk-is-off'); k++) i += Math.sign(n); }
        else if (e.key === 'Home') i = c.rows.findIndex((r) => !r.classList.contains('gk-is-off'));
        else if (e.key === 'End') i = c.rows.length - 1 - [...c.rows].reverse().findIndex((r) => !r.classList.contains('gk-is-off'));
        else return;
        e.preventDefault();
        go(c, clamp(i, 0, c.items.length - 1), false); settle(c);
      }, on);
    });

    const ro = new ResizeObserver(() => { cols.forEach((c) => { c.el.scrollTop = c.i * rowH(); paint(c); }); });
    ro.observe(root);
    ac.signal.addEventListener('abort', () => ro.disconnect());

    value = value != null && ok(value) ? value : nearest(value ?? (() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); })());
    if (value != null) show(value, false); else { shade(); aria(); }
    return {
      root,
      set: (n, silent) => { const t = ok(n) ? n : nearest(n); if (t == null) return; show(t, !silent); if (silent) value = t; else commit(t); },
      refresh: () => { shade(); if (value != null && !ok(value)) { const t = nearest(value); if (t != null) { show(t); commit(t); } } },
    };
  };

  /* ======================= slots ======================= */
  const buildSlots = () => {
    el.innerHTML = `<div class="gk-tp gk-tp--slots" role="group" aria-label="${esc(W.label)}"><div class="gk-tp__slots"><span class="gk-tp__mark" aria-hidden="true"></span></div><p class="gk-tp__empty" hidden>${esc(W.none)}</p></div>`;
    const root = el.firstElementChild, wrap = root.querySelector('.gk-tp__slots'), mark = wrap.querySelector('.gk-tp__mark');
    const part = (n) => (n < 720 ? W.morning : n < 1020 ? W.afternoon : W.evening);
    const render = () => {
      const all = every();
      let html = '', grp = null;
      all.forEach((n) => {
        if (part(n) !== grp) { grp = part(n); html += `<span class="gk-tp__group">${esc(grp)}</span>`; }
        const off = !ok(n);
        html += `<button type="button" class="gk-tp__slot${off ? ' gk-is-off' : ''}${n === value ? ' gk-is-on' : ''}" data-t="${n}" aria-pressed="${n === value}"${off ? ` disabled title="${esc(W.taken)}"` : ''} tabindex="-1">${esc(fmt(n))}</button>`;
      });
      wrap.querySelectorAll('.gk-tp__group, .gk-tp__slot').forEach((x) => x.remove());
      wrap.insertAdjacentHTML('beforeend', html);
      root.querySelector('.gk-tp__empty').hidden = all.some(ok);
      roving();
    };
    const slots = () => [...wrap.querySelectorAll('.gk-tp__slot')];
    const live = () => slots().filter((b) => !b.disabled);
    const slotOf = (n) => wrap.querySelector(`.gk-tp__slot[data-t="${n}"]`);
    const roving = (focus) => {
      const l = live(), cur = (value != null && slotOf(value) && !slotOf(value).disabled ? slotOf(value) : null) || focus || l[0];
      l.forEach((b) => { b.tabIndex = b === cur ? 0 : -1; });
    };
    /** Slide the highlight to a slot (stretching between the two places). */
    const moveMark = (b, animate) => {
      if (!b) { g.to(mark, { opacity: 0, duration: RM() ? 0 : 0.15 }); return; }
      const to = { x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight };
      const shown = +getComputedStyle(mark).opacity > 0.5;
      if (!animate || RM()) { g.killTweensOf(mark); g.set(mark, { ...to, opacity: 1, scale: 1 }); return; }
      if (!shown) { g.set(mark, to); g.fromTo(mark, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', overwrite: true }); return; }
      const from = { x: +g.getProperty(mark, 'x'), y: +g.getProperty(mark, 'y'), width: mark.offsetWidth, height: mark.offsetHeight };
      const sameRow = Math.abs(from.y - to.y) < 2;
      g.killTweensOf(mark); const tl = g.timeline();
      if (sameRow) {                                         // stretch across, then let the back end catch up
        const left = Math.min(from.x, to.x), right = Math.max(from.x + from.width, to.x + to.width);
        tl.to(mark, { x: left, width: right - left, duration: 0.16, ease: 'power2.in' })
          .to(mark, { x: to.x, width: to.width, duration: 0.3, ease: 'power3.out' });
      } else tl.to(mark, { ...to, duration: 0.4, ease: 'power3.inOut' })
        .fromTo(mark, { scaleX: 1 }, { keyframes: { scaleX: [1, 1.08, 1], scaleY: [1, 0.9, 1] }, duration: 0.4, ease: 'power2.out' }, 0);
      tl.set(mark, { opacity: 1 }, 0);
    };
    const choose = (n, { silent = false, animate = true } = {}) => {
      const prev = value; value = n;
      slots().forEach((b) => { const on = +b.dataset.t === n; b.classList.toggle('gk-is-on', on); b.setAttribute('aria-pressed', String(on)); });
      moveMark(n == null ? null : slotOf(n), animate);
      roving();
      if (!silent && prev !== n) o.onChange?.(n == null ? null : toTime(n), api);
    };
    wrap.addEventListener('click', (e) => { const b = e.target.closest('.gk-tp__slot'); if (!b || b.disabled) return; choose(+b.dataset.t); }, on);
    wrap.addEventListener('keydown', (e) => {
      const b = e.target.closest('.gk-tp__slot'); if (!b) return;
      const l = live(), i = l.indexOf(b);
      let next = null;
      if (e.key === 'ArrowRight') next = l[i + 1];
      else if (e.key === 'ArrowLeft') next = l[i - 1];
      else if (e.key === 'Home') next = l[0];
      else if (e.key === 'End') next = l.at(-1);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {               // the slot above or below, closest across
        const dir = e.key === 'ArrowDown' ? 1 : -1, cx = b.offsetLeft + b.offsetWidth / 2;
        const rows = l.filter((x) => Math.sign(x.offsetTop - b.offsetTop) === dir);
        if (rows.length) { const y = dir > 0 ? Math.min(...rows.map((x) => x.offsetTop)) : Math.max(...rows.map((x) => x.offsetTop)); next = rows.filter((x) => x.offsetTop === y).reduce((a, x) => (Math.abs(x.offsetLeft + x.offsetWidth / 2 - cx) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - cx) ? x : a)); }
      } else return;
      e.preventDefault();
      if (next) { l.forEach((x) => { x.tabIndex = x === next ? 0 : -1; }); next.focus(); }
    }, on);
    const ro = new ResizeObserver(() => { if (value != null && slotOf(value)) moveMark(slotOf(value), false); });
    ro.observe(wrap);
    ac.signal.addEventListener('abort', () => ro.disconnect());

    if (value != null && !ok(value)) value = null;
    render(); g.set(mark, { opacity: 0 });
    if (value != null) requestAnimationFrame(() => moveMark(slotOf(value), false));
    return {
      root,
      set: (n, silent) => choose(n != null && ok(n) ? n : null, { silent }),
      refresh: () => { render(); const keep = value != null && ok(value) ? value : null; choose(keep, { silent: keep === value, animate: false }); },
    };
  };

  const view = wheel ? buildWheel() : buildSlots();
  api = {
    el: view.root, opts: o,
    /** 'HH:MM' (24-hour), or null when nothing is picked (slots). */
    get value() { return value == null ? null : toTime(value); },
    /** Pick a time ('HH:MM'); on the wheel a time that isn't allowed goes to the nearest one that is. */
    set(t, { silent = false } = {}) { view.set(toMin(t), silent); return api; },
    /** Change which times are taken: a list of 'HH:MM' or (time) => true. */
    setDisabled(d) { setBlocked(d); view.refresh(); return api; },
    format: (t) => formatTime(t ?? api.value, { hour12: o.hour12, am: W.am, pm: W.pm }),
    destroy() { ac.abort(); g.killTweensOf(el.querySelectorAll('*')); el.innerHTML = ''; },
  };
  return own(el, api);
};
