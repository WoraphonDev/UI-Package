/* Odometer: a number that rolls digit by digit, like a meter in a car. Every digit is a little
   column (a reel of 0–9) that spins to its new digit; the columns start one after the other from
   the right, the way a real meter carries over. Digits that stay the same do not move. When the
   number gets longer or shorter the new columns grow in (or the old ones shrink away) so the width
   glides instead of jumping. Commas, currency signs and suffixes stay where they are; if they
   change (say "$" becomes "฿") they swap with a small fade. Screen readers only get the final
   text, never the columns. With reduced motion the new number simply appears. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const state = new WeakMap();
const LAPS = 3;                                   // each reel holds 0–9 three times so it can roll past 9 → 0
const DIGIT = /[0-9]/;
const reelHTML = (() => { let s = ''; for (let k = 0; k < 10 * LAPS; k++) s += `<span>${k % 10}</span>`; return `<span class="gk-odo__reel">${s}</span>`; })();
const toY = (idx) => -(idx / (10 * LAPS)) * 100;  // reel index → yPercent
const fromY = (y) => (-y / 100) * 10 * LAPS;

/** The text for a value, from opts.format (Intl options or a function) and opts.locale. */
const textOf = (v, o) => {
  if (typeof v === 'string') return v;
  if (typeof o.format === 'function') return String(o.format(v));
  try { return new Intl.NumberFormat(o.locale, o.format || undefined).format(v); } catch { return String(v); }
};

/** Split text into keyed slots: digits keyed by place from the right (d0 = last digit), the text
    before the first digit (p…), after the last digit (x…) and between digits (i<place>…). */
const slotsOf = (text) => {
  const chars = [...text], idx = chars.map((c, i) => (DIGIT.test(c) ? i : -1)).filter((i) => i >= 0);
  const first = idx[0] ?? chars.length, last = idx.length ? idx[idx.length - 1] : -1;
  let right = idx.length, inner = {};
  return chars.map((c, i) => {
    if (DIGIT.test(c)) { right--; return { key: 'd' + right, ch: c, digit: +c }; }
    if (i < first) return { key: 'p' + i, ch: c };
    if (i > last) return { key: 'x' + (i - last), ch: c };
    const k = 'i' + right + c; inner[k] = (inner[k] || 0) + 1;
    return { key: k + '#' + inner[k], ch: c };
  });
};

const makeCell = (slot) => {
  const el = document.createElement('span');
  if (slot.digit !== undefined) { el.className = 'gk-odo__cell gk-odo__col'; el.innerHTML = reelHTML; }
  else { el.className = 'gk-odo__cell gk-odo__ch'; el.textContent = slot.ch === ' ' ? ' ' : slot.ch; }
  el.dataset.key = slot.key;
  return el;
};

/**
 * odometer(el, value, {
 *   format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } | (v) => '$' + v,
 *           // Intl.NumberFormat options, or a function that returns the text (default: grouped digits)
 *   locale: 'en-US',             // for Intl (default: the browser's)
 *   duration: 0.9,               // seconds one column takes to roll
 *   stagger: 0.06,               // seconds between columns, starting from the right
 *   direction: 'auto' | 'up' | 'down',   // auto: up when the number grows, down when it shrinks
 *   ease: 'back.out(1.15)',      // a touch of overshoot, like a real reel settling
 *   from: 0,                     // first call only: roll in from this value instead of just showing
 * })
 * value: a number, or a ready-made string (rolled as it is). Returns the GSAP timeline.
 * Later calls remember format / locale / duration … from earlier calls, so odometer(el, 42) is enough.
 * odometer.value(el) → the last value · odometer.clear(el) → plain text again, state forgotten.
 */
export const odometer = (el, value, opts = {}) => {
  el = $$(el)[0];
  if (!el) return g.timeline();
  let s = state.get(el);
  const first = !s;
  if (first) {
    s = { o: { duration: 0.9, stagger: 0.06, direction: 'auto', ease: 'back.out(1.15)' }, value: null, text: null, tl: null };
    state.set(el, s);
    el.classList.add('gk-odo');
    el.textContent = '';
    s.sr = document.createElement('span'); s.sr.className = 'gk-odo__sr';
    s.vis = document.createElement('span'); s.vis.className = 'gk-odo__vis'; s.vis.setAttribute('aria-hidden', 'true');
    el.append(s.sr, s.vis);
  }
  const { from, ...keep } = opts;
  Object.assign(s.o, keep);
  const o = s.o;
  if (first && from !== undefined && from !== null && !RM()) { place(s, textOf(from, o)); s.value = from; }

  const text = textOf(value, o);
  s.sr.textContent = text;
  const old = s.value; s.value = value;
  s.tl?.progress(1).kill();      // finish a roll in progress so the reels start from real digits
  const tl = g.timeline();
  s.tl = tl;
  if (text === s.text) return tl;

  if (RM() || s.text === null) { place(s, text); return tl; }

  const dir = o.direction === 'up' ? 1 : o.direction === 'down' ? -1
    : typeof value === 'number' && typeof old === 'number' && value < old ? -1 : 1;
  const slots = slotsOf(text), byKey = new Map([...s.vis.children].map((c) => [c.dataset.key, c]));
  const before = [...s.vis.children], keepKeys = new Set(slots.map((x) => x.key));
  const moves = [], enters = [];

  // put the cells for the new text in order (reuse a cell when its key is still there)
  slots.forEach((slot) => {
    let cell = byKey.get(slot.key);
    if (cell && !cell.classList.contains('gk-is-leaving')) {
      if (slot.digit !== undefined) moves.push([cell, slot.digit, false]);
      else if (cell.textContent !== slot.ch) swapChar(tl, cell, slot.ch, dir, o);
    } else {
      cell = makeCell(slot);
      enters.push(cell);
      if (slot.digit !== undefined) moves.push([cell, slot.digit, true]);
    }
    s.vis.append(cell);
  });
  // cells that are no longer needed stay where they were and shrink away
  let anchor = null;
  for (let i = before.length - 1; i >= 0; i--) {
    const c = before[i];
    if (keepKeys.has(c.dataset.key) && !c.classList.contains('gk-is-leaving')) { anchor = c; continue; }
    s.vis.insertBefore(c, anchor); anchor = c;
    if (!c.classList.contains('gk-is-leaving')) {
      c.classList.add('gk-is-leaving');
      tl.to(c, { width: 0, opacity: 0, duration: o.duration * 0.6, ease: 'power2.inOut', onComplete: () => c.remove() }, 0);
    }
  }
  // new cells grow from nothing to their own width
  enters.forEach((c) => {
    const w = c.offsetWidth;
    tl.fromTo(c, { width: 0, opacity: 0 }, { width: w, opacity: 1, duration: o.duration * 0.6, ease: 'power2.out', clearProps: 'width,opacity' }, 0);
  });
  // roll the columns that change, one after the other from the right
  let k = 0;
  moves.reverse().forEach(([cell, d, isNew]) => {
    const reel = cell.firstChild;
    // a new column starts from 0 (rolling up) or 9 (rolling down); an old one from where it shows
    let f = isNew ? (dir > 0 ? 10 : 19) : fromY(+g.getProperty(reel, 'yPercent') || 0);
    f = (((f % 10) + 10) % 10) + 10;               // the same digit on the middle lap: no visible jump
    g.set(reel, { yPercent: toY(f) });
    let to = 10 + d;
    if (Math.abs(to - f) < 0.01) { g.set(reel, { yPercent: toY(to) }); return; }
    if (dir > 0 && to < f) to += 10;
    if (dir < 0 && to > f) to -= 10;
    tl.to(reel, { yPercent: toY(to), duration: o.duration, ease: o.ease, onComplete: () => g.set(reel, { yPercent: toY(10 + d) }) }, k * o.stagger);
    k++;
  });
  s.text = text;
  return tl;
};

/** A prefix / suffix / separator that changed: the old one slips out, the new one slips in. */
const swapChar = (tl, cell, ch, dir, o) => {
  const w0 = cell.offsetWidth;
  cell.textContent = ch === ' ' ? ' ' : ch;
  const w1 = cell.offsetWidth;
  tl.fromTo(cell, { yPercent: 60 * dir, opacity: 0, width: w0 }, { yPercent: 0, opacity: 1, width: w1, duration: o.duration * 0.5, ease: 'power2.out', clearProps: 'transform,opacity,width' }, 0);
};

/** Draw text straight away (first render, reduced motion). */
function place(s, text) {
  g.killTweensOf(s.vis.querySelectorAll('*'));
  s.vis.textContent = '';
  slotsOf(text).forEach((slot) => {
    const c = makeCell(slot); s.vis.append(c);
    if (slot.digit !== undefined) g.set(c.firstChild, { yPercent: toY(10 + slot.digit) });
  });
  s.text = text;
}

odometer.value = (el) => state.get($$(el)[0])?.value;
odometer.clear = (el) => {
  el = $$(el)[0]; const s = el && state.get(el); if (!s) return;
  s.tl?.kill(); g.killTweensOf(s.vis.querySelectorAll('*'));
  el.classList.remove('gk-odo'); el.textContent = s.text ?? ''; state.delete(el);
};
