/* Time left: a ring that empties as a span of time runs out (a rental from pick-up to return, a booking hold,
   a parking slot). The time left sits in the middle and changes its shape as the end comes closer: "2d 4h",
   then "2h 15m", then "14:59" under an hour, down to "0:45". A label below says when it ends ("Until 18:00").
   It starts in the accent colour, turns warm when only a small part of the span is left (warnAt) and red at the
   end. After the end it does not stop: it counts the overtime up ("+12m late") on a red ring that breathes once
   a minute, so a late return is hard to miss. Moving the end (update({ end }) for "extend rental") sweeps the
   ring back and the colours calm down again.
   It is built on the kit's ring() markup. It never reads the clock when the file is imported, and `now` can be a
   function or a moment in ms, so tests and demos can fake the time. Screen readers get a role="timer" whose
   name is the time left in words, updated once a minute, and a polite message when it turns warn, ends or runs
   late. With reduced motion the ring jumps instead of sweeping and the overtime pulse is off. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, D, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { esc, ring } from './core.js';
import { clamp, speak, takeOver, own } from './util.js';

const H = 36e5, MIN = 6e4, S = 1e3, DAY = 864e5;
const SIZES = { sm: [72, 6], md: [120, 9], lg: [168, 12] };

/** ms → the short text in the middle: "2d 4h" · "2h 15m" · "14:59" · "0:45" (u = the unit letters from words) */
const shortLeft = (ms, u) => {
  const t = Math.max(0, Math.ceil(ms / S) * S);
  if (t >= DAY) { const d = Math.floor(t / DAY), h = Math.floor((t % DAY) / H); return `${d}${u.d}${h ? ` ${h}${u.h}` : ''}`; }
  if (t >= H) { const h = Math.floor(t / H), m = Math.floor((t % H) / MIN); return `${h}${u.h} ${String(m).padStart(2, '0')}${u.m}`; }
  const m = Math.floor(t / MIN), s = Math.floor((t % MIN) / S);
  return `${m}:${String(s).padStart(2, '0')}`;
};
/** ms late → "45s" · "12m" · "1h 05m" · "2d 3h" */
const shortLate = (ms, u) => {
  const t = Math.max(0, ms);
  if (t < MIN) return `${Math.floor(t / S)}${u.s}`;
  if (t < H) return `${Math.floor(t / MIN)}${u.m}`;
  if (t < DAY) { const h = Math.floor(t / H), m = Math.floor((t % H) / MIN); return `${h}${u.h} ${String(m).padStart(2, '0')}${u.m}`; }
  const d = Math.floor(t / DAY), h = Math.floor((t % DAY) / H); return `${d}${u.d}${h ? ` ${h}${u.h}` : ''}`;
};
/** ms → words for screen readers: "2 hours 15 minutes" */
const longText = (ms, W) => {
  const t = Math.max(0, ms);
  const d = Math.floor(t / DAY), h = Math.floor((t % DAY) / H), m = Math.floor((t % H) / MIN);
  const parts = [d && W.days(d), h && W.hours(h), m && W.minutes(m)].filter(Boolean);
  return parts.length ? parts.join(' ') : W.lessThanMinute;
};

const WORDS = localized('timeLeft', {
  units: { d: 'd', h: 'h', m: 'm', s: 's' },   // the letters in "2d 4h" / "2h 15m" / "+45s"
  left: 'left',                       // small word under the time
  late: 'late',                       // small word under the overtime
  ended: 'Time’s up',                 // when overtime is off and the time ran out
  over: (t) => `+${t}`,               // the overtime in the middle
  label: (time) => `Until ${time}`,   // the line under the ring (time = the end, formatted)
  days: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
  hours: (n) => `${n} ${n === 1 ? 'hour' : 'hours'}`,
  minutes: (n) => `${n} ${n === 1 ? 'minute' : 'minutes'}`,
  lessThanMinute: 'less than a minute',
  leftLong: (t) => `${t} left`,       // screen reader name of the timer
  lateLong: (t) => `${t} late`,
  warnSay: (t) => `Only ${t} left`,   // said once when it turns warn
  endSay: 'Time is up',
});

const stamp = (t) => (t == null ? NaN : t instanceof Date ? t.getTime() : typeof t === 'number' ? t : new Date(t).getTime());

/**
 * const tl = timeLeft(el, {
 *   start: booking.pickupAt,      // a Date, a date string or ms: when the span began (the ring is full here)
 *   end: booking.returnAt,        // when it ends (the ring is empty here)
 *   now: () => Date.now(),        // a function, or a moment in ms (the clock then runs on from that moment)
 *   warnAt: 0.15,                 // turns warn when this part of the span is left (0.15 = the last 15%);
 *                                 //   a number above 1 means ms left instead (e.g. 30 * 60e3 = the last 30 minutes)
 *   overtime: true,               // after the end, count the time late; false = stop at "Time’s up"
 *   size: 'md',                   // 'sm' | 'md' | 'lg'
 *   label: undefined,             // the line under the ring: a string, false for none, or leave it for words.label(time)
 *   locale: undefined,            // for the end time in the label (Intl)
 *   timeFormat: (date) => '18:00',// how the end is written in the label (default: time, plus the day when not today)
 *   words: { units: { d, h, m, s }, left, late, ended, over(t), label(time), days(n), hours(n), minutes(n), lessThanMinute,
 *            leftLong(t), lateLong(t), warnSay(t), endSay },
 *   onWarn(api), onEnd(api), onOvertime(msLate, api) (once a minute while late), onTick(msLeft, api)
 * })
 * tl.left (ms, below 0 when late) · tl.state ('normal' | 'warn' | 'over' | 'ended') · tl.fraction (0…1 of the span left)
 * tl.update({ start, end, warnAt, label, size, … }) (sweeps the ring to the new value) · tl.stop() · tl.start() · tl.el · tl.destroy()
 */
export const timeLeft = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { start: null, end: null, now: null, warnAt: 0.15, overtime: true, size: 'md', label: undefined, locale: getLocale(), timeFormat: null, words: null,
    onWarn: null, onEnd: null, onOvertime: null, onTick: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let clock = () => Date.now();
  const setClock = (n) => {
    if (typeof n === 'function') clock = n;
    else if (typeof n === 'number' || n instanceof Date || typeof n === 'string') { const at = stamp(n), t0 = Date.now(); clock = () => at + (Date.now() - t0); }
    else clock = () => Date.now();
  };
  setClock(o.now);
  let start = 0, end = 0, timer = 0, running = false, dead = false, state = '', shownF = -1, spoken = '', lateMin = -1, sweep = null;

  const live = document.createElement('span');
  live.className = 'gk-tleft__sr'; live.setAttribute('aria-live', 'polite');
  const say = (t) => speak(live, t);

  const fmtEnd = () => {
    const d = new Date(end);
    if (o.timeFormat) return o.timeFormat(d);
    const now = new Date(clock());
    const same = d.toDateString() === now.toDateString();
    return d.toLocaleString(o.locale, same ? { hour: 'numeric', minute: '2-digit' } : { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  };
  const build = () => {
    const [px, stroke] = SIZES[o.size] || SIZES.md;
    el.innerHTML = `<div class="gk-tleft gk-tleft--${SIZES[o.size] ? o.size : 'md'}" role="timer" aria-live="off">`
      + `<div class="gk-tleft__ring" aria-hidden="true">${ring(1, px, stroke, '<span class="gk-tleft__mid"><b class="gk-tleft__time"></b><small class="gk-tleft__word"></small></span>')}</div>`
      + '<div class="gk-tleft__label"></div></div>';
    const root = el.firstElementChild;
    root.append(live);
    return root;
  };
  let root = build();
  let fg = root.querySelector('.gk-ring__fg'), len = +fg.dataset.len;
  fg.setAttribute('stroke-dashoffset', '0');

  const read = () => {
    start = stamp(o.start); end = stamp(o.end);
    if (!Number.isFinite(end)) end = clock();
    if (!Number.isFinite(start) || start >= end) start = Math.min(clock(), end - 1);
  };
  read();

  const span = () => Math.max(1, end - start);
  const warnLine = () => (o.warnAt > 1 ? o.warnAt : o.warnAt * span());
  const drawRing = (f, animate) => {
    f = clamp(f, 0, 1);
    if (Math.abs(f - shownF) < 0.0005 && shownF >= 0) return;
    const from = shownF < 0 ? f : shownF; shownF = f;
    sweep?.kill(); sweep = null;
    if (!animate || RM() || from === f) { fg.setAttribute('stroke-dashoffset', String(len * (1 - f))); return; }
    const st = { v: from };
    const big = Math.abs(f - from) > 0.02;
    sweep = g.to(st, { v: f, duration: big ? 0.9 : 0.5, ease: big ? 'expo.inOut' : 'power1.out', onUpdate: () => fg.setAttribute('stroke-dashoffset', String(len * (1 - st.v))) });
  };
  /** shrink the time text when it is wider than the inside of the ring (long words, small sizes) */
  const fit = (t) => {
    t.style.fontSize = '';
    const [px, stroke] = SIZES[o.size] || SIZES.md;
    const room = px - stroke * 2 - 12, w = t.scrollWidth;
    if (w > room && w > 0) t.style.fontSize = `${Math.max(9, (parseFloat(getComputedStyle(t).fontSize) * room) / w).toFixed(1)}px`;
  };
  const pulse = () => {
    if (RM()) return;
    const r = root.querySelector('.gk-tleft__ring');
    g.fromTo(r, { '--gk-tleft-halo': 0 }, { '--gk-tleft-halo': 1, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: 1 });
    g.fromTo(r.querySelector('.gk-ring'), { scale: 1 }, { scale: 1.035, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: 1, clearProps: 'transform' });
  };
  const setState = (s, animate) => {
    if (s === state) return;
    const was = state; state = s;
    root.classList.remove('gk-is-warn', 'gk-is-over', 'gk-is-ended');
    if (was === 'over') {   // leaving overtime (the end moved): stop a pulse that is still running
      const r = root.querySelector('.gk-tleft__ring');
      [r, r.querySelector('.gk-ring')].forEach((x) => g.killTweensOf(x));   // one by one: an array would leave the CSS-variable tween running
      g.set(r, { '--gk-tleft-halo': 0 }); g.set(r.querySelector('.gk-ring'), { clearProps: 'transform' });
    }
    if (s !== 'normal') root.classList.add(`gk-is-${s}`);
    if (!was) return;   // first paint: no callbacks for a state we start in, except what follows
    const mid = root.querySelector('.gk-tleft__mid');
    if (s === 'warn' && was === 'normal') {
      if (animate && !RM()) g.fromTo(mid, { scale: 1.12 }, { scale: 1, duration: D(0.5), ease: 'back.out(2.2)', clearProps: 'transform' });
      say(W.warnSay(longText(end - clock(), W)));
      o.onWarn?.(api);
    }
    if ((s === 'over' || s === 'ended') && (was === 'normal' || was === 'warn')) {
      if (animate) M.shake(root.querySelector('.gk-tleft__ring'));
      say(W.endSay);
      o.onEnd?.(api);
    }
  };
  const paint = (animate) => {
    const now = clock(), left = end - now;
    const timeEl = root.querySelector('.gk-tleft__time'), wordEl = root.querySelector('.gk-tleft__word');
    let text, word, name;
    if (left > 0) {
      text = shortLeft(left, { ...WORDS.units, ...W.units }); word = W.left; name = W.leftLong(longText(left, W));
      setState(left <= warnLine() ? 'warn' : 'normal', animate);
      drawRing(left / span(), animate);
      lateMin = -1;
    } else if (o.overtime) {
      text = W.over(shortLate(-left, { ...WORDS.units, ...W.units })); word = W.late; name = W.lateLong(longText(-left, W));
      setState('over', animate);
      drawRing(1, animate);
      const mins = Math.floor(-left / MIN);
      if (mins !== lateMin) {
        // once a minute (not on the first paint): a gentle pulse and onOvertime
        if (lateMin >= 0 && mins > 0) { if (animate) pulse(); o.onOvertime?.(-left, api); }
        lateMin = mins;
      }
    } else {
      text = W.ended; word = ''; name = W.ended;
      setState('ended', animate);
      drawRing(0, animate);
    }
    if (timeEl.textContent !== text) {
      const grew = text.length !== timeEl.textContent.length;
      timeEl.textContent = text;
      if (grew) fit(timeEl);
    }
    if (wordEl.textContent !== word) { wordEl.textContent = word; wordEl.hidden = !word; }
    const lab = o.label === false ? '' : typeof o.label === 'string' ? o.label : W.label(fmtEnd());
    const labEl = root.querySelector('.gk-tleft__label');
    if (labEl.textContent !== lab) { labEl.textContent = lab; labEl.hidden = !lab; }
    const nm = lab ? `${name}, ${lab}` : name;
    if (nm !== spoken) { spoken = nm; root.setAttribute('aria-label', nm); }
    o.onTick?.(left, api);
    return left;
  };
  const tick = () => {
    if (dead || !running) return;
    const left = paint(true);
    if (left <= 0 && !o.overtime) { running = false; return; }
    const ms = ((left % S) + S) % S;
    timer = setTimeout(tick, ms || S);
  };
  const startClock = (animate = false) => {
    if (running || dead) return api;
    running = true; clearTimeout(timer);
    const left = paint(animate === true);
    if (left <= 0 && !o.overtime) { running = false; return api; }
    timer = setTimeout(tick, (((left % S) + S) % S) || S);
    return api;
  };
  const stopClock = () => { running = false; clearTimeout(timer); return api; };

  const api = {
    get el() { return root; },
    get left() { return end - clock(); },
    get state() { return state; },
    get fraction() { return clamp((end - clock()) / span(), 0, 1); },
    get label() { return spoken; },
    update(next = {}) {
      const rebuild = next.size !== undefined && next.size !== o.size;
      if ('now' in next) setClock(next.now);
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words };
      if (rebuild) {
        sweep?.kill(); sweep = null;
        root = build(); fg = root.querySelector('.gk-ring__fg'); len = +fg.dataset.len;
        state = ''; shownF = -1; spoken = '';
      }
      read();
      stopClock(); startClock(!rebuild);
      return api;
    },
    start: () => startClock(),
    stop: stopClock,
    destroy() {
      dead = true; stopClock();
      sweep?.kill();
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      el.innerHTML = '';
    },
  };
  // the first paint sets the look without callbacks: onWarn / onEnd fire when the time crosses the line
  startClock();
  return own(el, api);
};
