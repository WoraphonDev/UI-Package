/* Countdown: days, hours, minutes and seconds to a moment (a bike due back, a sale ending, an event starting).
   Every digit that changes drops in from above while the old one slides down and away, like the numbers on a
   station board, so you see each second go. In the last minute (or whatever `urgent` says) it turns warm and the
   seconds beat; at zero it settles on its "ended" look and calls onEnd. Leading zero units can hide (no "0 days").
   Screen readers get a role="timer" whose name is the time left, updated once a minute so it never chatters.
   With reduced motion the digits just change. */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('countdown', { d: 'days', h: 'hours', m: 'minutes', s: 'seconds', label: 'Time left', ended: 'Time is up' });
const SHORT = { d: 'd', h: 'h', m: 'm', s: 's' };
const SPAN = { d: 864e5, h: 36e5, m: 6e4, s: 1e3 };
const ORDER = ['d', 'h', 'm', 's'];

/**
 * const cd = countdown(el, {
 *   to: '2026-12-31T18:00',     // a Date, a date string or a timestamp in ms
 *   units: ['d', 'h', 'm', 's'],// which to show (the biggest one takes the rest, e.g. 50 hours with ['h','m','s'])
 *   hideZero: true,             // hide leading units that are 0 (days, then hours…)
 *   labels: 'long',             // 'long' (days) | 'short' (d) | 'none'
 *   look: 'cards',              // 'cards' (each unit on a tile) | 'plain' (big digits with colons)
 *   size: '',                   // '' | 'sm' | 'lg'
 *   urgent: 60,                 // seconds left when it turns warm (0 = never)
 *   words: { d, h, m, s, label, ended },
 *   onEnd(), onTick(msLeft),
 * })
 * cd.left (ms) · cd.ended · cd.set(to) · cd.stop() · cd.start() · cd.el · cd.destroy()
 */
export const countdown = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { to: Date.now(), units: ORDER, hideZero: true, labels: 'long', look: 'cards', size: '', urgent: 60, words: null, onEnd: null, onTick: null, now: () => Date.now(), ...opts };
  const W = { ...WORDS, ...o.words };
  const units = ORDER.filter((u) => (o.units || ORDER).includes(u));
  const stamp = (t) => (t instanceof Date ? t.getTime() : typeof t === 'number' ? t : new Date(t).getTime());
  let end = stamp(o.to), timer = 0, running = false, ended = false, spoken = '', dead = false;

  el.innerHTML = `<div class="gk-cd gk-cd--${o.look === 'plain' ? 'plain' : 'cards'}${o.size ? ` gk-cd--${esc(o.size)}` : ''}" role="timer" aria-live="off">`
    + units.map((u, i) => `${i && o.look === 'plain' ? '<span class="gk-cd__sep" aria-hidden="true">:</span>' : ''}<span class="gk-cd__unit" data-u="${u}" aria-hidden="true"><span class="gk-cd__num"></span>`
      + `${o.labels === 'none' ? '' : `<small class="gk-cd__label">${esc(o.labels === 'short' ? SHORT[u] : W[u])}</small>`}</span>`).join('')
    + `<span class="gk-cd__end" hidden>${esc(W.ended)}</span></div>`;
  const root = el.firstElementChild;
  const cell = Object.fromEntries(units.map((u) => [u, root.querySelector(`[data-u="${u}"]`)]));

  const split = (ms) => {
    let rest = Math.max(0, ms);
    const out = {};
    units.forEach((u) => { out[u] = Math.floor(rest / SPAN[u]); rest -= out[u] * SPAN[u]; });
    return out;
  };
  /* one digit box: the old digit slides down and out, the new one drops in */
  const setDigits = (box, text, animate) => {
    const cur = [...box.children];
    while (cur.length < text.length) { const d = document.createElement('span'); d.className = 'gk-cd__digit'; d.innerHTML = '<span></span>'; box.prepend(d); cur.unshift(d); }
    while (cur.length > text.length) cur.shift().remove();
    cur.forEach((d, i) => {
      const now = d.lastElementChild, ch = text[i];
      if (now && now.textContent === ch) return;
      if (!animate || RM() || !now?.textContent) { d.innerHTML = `<span>${ch}</span>`; return; }
      g.killTweensOf(d.children);
      [...d.children].slice(0, -1).forEach((x) => x.remove());
      const next = document.createElement('span'); next.textContent = ch;
      d.append(next);
      g.to(now, { yPercent: 70, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: () => now.remove() });
      g.fromTo(next, { yPercent: -80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    });
  };
  const sayIt = (parts) => {
    const t = ended ? W.ended : `${W.label}: ${units.filter((u) => u !== 's' || units.length === 1).map((u) => `${parts[u]} ${W[u]}`).join(', ')}`;
    if (t !== spoken) { spoken = t; root.setAttribute('aria-label', t); }
  };
  const paint = (animate) => {
    const left = Math.max(0, end - o.now());
    const parts = split(left);
    let leading = true;
    units.forEach((u, i) => {
      const last = i === units.length - 1;
      const hide = o.hideZero && leading && !last && parts[u] === 0;
      if (!hide) leading = false;
      cell[u].hidden = hide;
      const sep = cell[u].previousElementSibling;
      if (sep?.classList.contains('gk-cd__sep')) sep.hidden = hide;
      const v = i === 0 ? String(parts[u]) : String(parts[u]).padStart(2, '0');
      setDigits(cell[u].querySelector('.gk-cd__num'), i === 0 && units.length > 1 ? v.padStart(2, '0') : v, animate);
    });
    // no colon before the first unit that shows
    const s0 = units.map((u) => cell[u]).find((c) => !c.hidden)?.previousElementSibling;
    if (s0?.classList.contains('gk-cd__sep')) s0.hidden = true;
    const warm = !!o.urgent && left > 0 && left <= o.urgent * 1000;
    root.classList.toggle('gk-is-urgent', warm);
    if (warm && animate && !RM()) { const s = cell[units[units.length - 1]]; g.fromTo(s, { scale: 1.08 }, { scale: 1, duration: 0.5, ease: 'power2.out', clearProps: 'transform' }); }
    sayIt(parts);
    o.onTick?.(left);
    return left;
  };
  const finish = () => {
    ended = true; running = false;
    root.classList.remove('gk-is-urgent'); root.classList.add('gk-is-ended');
    root.querySelector('.gk-cd__end').hidden = false;
    sayIt({});
    if (!RM()) g.fromTo(root.querySelectorAll('.gk-cd__unit:not([hidden])'), { scale: 1.06 }, { scale: 1, duration: 0.6, stagger: 0.05, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' });
    o.onEnd?.();
  };
  const tick = () => {
    if (dead || !running) return;
    const left = paint(true);
    if (left <= 0) { finish(); return; }
    timer = setTimeout(tick, (left % 1000) || 1000);
  };
  const start = () => {
    if (running || dead) return api;
    clearTimeout(timer);
    const left = paint(false);
    if (left <= 0) { if (!ended) finish(); return api; }
    running = true;
    timer = setTimeout(tick, (left % 1000) || 1000);
    return api;
  };
  const stop = () => { running = false; clearTimeout(timer); return api; };

  const api = {
    el: root,
    get left() { return Math.max(0, end - o.now()); },
    get ended() { return ended; },
    set(to) {
      stop(); end = stamp(to); ended = false;
      root.classList.remove('gk-is-ended'); root.querySelector('.gk-cd__end').hidden = true;
      return start();
    },
    start, stop,
    destroy() { dead = true; stop(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  start();
  return own(el, api);
};
