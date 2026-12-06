/* Goal gauge: one number on a half-circle dial, like today's sales against a daily goal. When it scrolls
   into view the arc fills from the left, the needle swings across and settles on the value with a small
   overshoot, and the number underneath counts up. set() swings from wherever the needle is now, so a new
   value never starts again from zero. Optional coloured zones (for example bad / warn / good) tint the
   track, and the filled arc takes the colour of the zone it has reached. An optional goal tick marks the
   target; once the value reaches it the line under the number says so. Past the maximum the arc stays
   full and the number keeps counting. It is a role="meter" with the value read out as text. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const NS = 'http://www.w3.org/2000/svg';
const WORDS = {
  label: 'Gauge',
  goal: (goal) => `Goal ${goal}`,
  reached: 'Goal reached',
  valuetext: (value, goal, zone) => `${value}${zone ? ` (${zone})` : ''}${goal ? `, goal ${goal}` : ''}`,
};
const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)', ink: 'var(--gk-ink-2)', muted: 'var(--gk-muted)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const toColor = (t) => (!t ? 'var(--gk-accent)' : TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : String(t)));

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = (v) => Math.round(v * 100) / 100;
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const decimals = (v) => { const s = String(v), i = s.indexOf('.'); return i < 0 || /e/i.test(s) ? 0 : Math.min(2, s.length - i - 1); };

/* The dial lives in a 200-wide box: centre (100, 100), radius 80, so the arc runs from (20, 100) over the top to (180, 100). */
const CX = 100, CY = 100, R = 80, SW = 16;
const ARC = `M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}`;
const at = (f, r) => [r2(CX - r * Math.cos(Math.PI * f)), r2(CY - r * Math.sin(Math.PI * f))];

/**
 * const gg = gauge(el, {
 *   value: 864, min: 0, max: 1200,
 *   goal: 1000,                  // a tick on the arc + "Goal 1,000" under the number (null = none)
 *   zones: [{ to: 400, tone: 'bad', label: 'Low' }, { to: 800, tone: 'warn' }, { to: 1200, tone: 'good' }],
 *                                // each zone runs from the one before (or min) up to `to`
 *   tone: 'accent',              // colour of the filled arc when there are no zones
 *   format: (v) => string,       // the number, the ends and the read-out
 *   label: "Today's sales",      // shown under the number, and the meter's name for screen readers
 *   size: 240,                   // px across (shrinks with a narrow parent)
 *   needle: true,                // false = no needle; the number moves up inside the arc
 *   ends: true,                  // min and max under the two ends of the arc
 *   words: { label, goal, reached, valuetext },
 * })
 * gg.set(value)       // swings from where it is now
 * gg.value · gg.destroy()
 */
export const gauge = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { value: 0, min: 0, max: 100, goal: null, zones: null, tone: 'accent', format: null, label: '', size: 240, needle: true, ends: true, words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController();               // no listeners yet; kept so destroy() matches the other charts
  const min = num(o.min, 0), max = num(o.max, 100) > min ? num(o.max, 100) : min + 1;
  const goal = o.goal == null || o.goal === '' ? null : num(o.goal, null);
  const fmt = (v) => (o.format ? String(o.format(v)) : Number(v).toLocaleString());
  const frac = (v) => (v - min) / (max - min);
  const zones = (o.zones || []).map((z) => ({ to: clamp(num(z.to, max), min, max), color: toColor(z.tone), label: z.label ?? '' })).sort((a, b) => a.to - b.to);
  zones.forEach((z, k) => { z.from = k ? zones[k - 1].to : min; });
  const zoneAt = (v) => zones.find((z) => v <= z.to) || (zones.length && v > max ? zones[zones.length - 1] : null);
  const name = o.label || W.label;
  const size = Math.max(120, num(o.size, 240)), H = o.ends ? 120 : 110;
  const nLen = R - SW / 2 - 9, tip = CY - nLen;

  const zoneSvg = zones.map((z) => {
    const a = frac(z.from) * 100, len = frac(z.to) * 100 - a;
    return len > 0 ? `<path class="gk-gge__zone" d="${ARC}" pathLength="100" stroke-dasharray="${r2(len)} 200" stroke-dashoffset="${r2(-a)}" style="--gk-c:${esc(z.color)}"/>` : '';
  }).join('');
  let goalSvg = '';
  if (goal != null) {
    const f = clamp(frac(goal), 0, 1), [x1, y1] = at(f, R - SW / 2 - 4), [x2, y2] = at(f, R + SW / 2 + 4);
    goalSvg = `<line class="gk-gge__goal" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }
  el.innerHTML = `<div class="gk-gge${o.needle ? '' : ' gk-gge--inside'}${zones.length ? ' gk-gge--zones' : ''}" style="--gk-gge-size:${size}px">`
    + `<div class="gk-gge__dial" role="meter" aria-label="${esc(name)}" aria-valuemin="${min}" aria-valuemax="${max}">`
    + `<svg class="gk-gge__svg" viewBox="0 0 200 ${H}" aria-hidden="true" xmlns="${NS}">`
    + `<path class="gk-gge__track" d="${ARC}"/>${zoneSvg}`
    + `<path class="gk-gge__fill" d="${ARC}" pathLength="100" stroke-dasharray="0 200"/>${goalSvg}`
    + (o.needle ? `<g class="gk-gge__needle"><path d="M${CX - 3.6} ${CY}L${CX - 0.9} ${r2(tip)}Q${CX} ${r2(tip - 2)} ${CX + 0.9} ${r2(tip)}L${CX + 3.6} ${CY}Z"/><circle class="gk-gge__hub" cx="${CX}" cy="${CY}" r="7"/><circle class="gk-gge__pin" cx="${CX}" cy="${CY}" r="2"/></g>` : '')
    + (o.ends ? `<text class="gk-gge__end" x="${CX - R}" y="${CY + 17}" text-anchor="middle">${esc(fmt(min))}</text><text class="gk-gge__end" x="${CX + R}" y="${CY + 17}" text-anchor="middle">${esc(fmt(max))}</text>` : '')
    + `</svg><div class="gk-gge__read" aria-hidden="true"><b class="gk-gge__num"></b>${o.label ? `<span class="gk-gge__label">${esc(o.label)}</span>` : ''}${goal != null ? '<span class="gk-gge__target"></span>' : ''}</div></div>`
    + '<span class="gk-gge__sr" role="status"></span></div>';
  const root = el.firstElementChild, $ = (s) => root.querySelector(s);
  const dial = $('.gk-gge__dial'), fill = $('.gk-gge__fill'), needle = $('.gk-gge__needle'), goalEl = $('.gk-gge__goal');
  const numEl = $('.gk-gge__num'), target = $('.gk-gge__target'), live = $('[role="status"]');
  const say = (t) => { live.textContent = ''; live.textContent = t; };

  /* ---------- state: F drives the arc + number, N the needle (it overshoots a little) ---------- */
  let value = num(o.value, min);
  const F = { v: min }, N = { v: min };
  let dp = decimals(value), lastColor = '';
  const draw = () => {
    const f = clamp(frac(F.v), 0, 1);
    fill.setAttribute('stroke-dasharray', `${r2(f * 100)} 200`);
    const c = zones.length ? zoneAt(F.v)?.color || toColor(o.tone) : toColor(o.tone);
    if (c !== lastColor) { lastColor = c; fill.style.setProperty('--gk-c', c); }
    numEl.textContent = fmt(Math.round(F.v * 10 ** dp) / 10 ** dp);
    if (needle) needle.setAttribute('transform', `rotate(${r2(clamp(frac(N.v), -0.04, 1.04) * 180 - 90)} ${CX} ${CY})`);
  };
  const aria = () => {
    const z = zoneAt(value);
    dial.setAttribute('aria-valuenow', String(clamp(value, min, max)));
    dial.setAttribute('aria-valuetext', W.valuetext(fmt(value), goal != null ? fmt(goal) : '', z?.label || ''));
    const reached = goal != null && value >= goal;
    root.classList.toggle('gk-is-reached', reached);
    if (target) target.textContent = reached ? W.reached : W.goal(fmt(goal));
    return reached;
  };

  let played = false, io = null, wasReached = false;
  const swing = (to) => {
    g.killTweensOf([F, N]);
    if (RM()) { F.v = N.v = to; draw(); return; }
    const dist = Math.abs(frac(to) - frac(F.v));
    const dur = 0.55 + Math.min(1, dist) * 0.65;
    g.to(F, { v: to, duration: dur + 0.1, ease: 'power3.out', onUpdate: draw, onComplete: draw });
    if (needle) g.to(N, { v: to, duration: dur + 0.35, ease: 'back.out(1.7)', onUpdate: draw });
    else N.v = to;
  };
  const celebrate = (reached) => {
    if (reached && !wasReached && !RM()) {
      if (goalEl) g.fromTo(goalEl, { scale: 1.9, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, delay: 0.5, ease: 'back.out(3)', clearProps: 'transform' });
      if (target) g.fromTo(target, { y: 4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.55, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    }
    wasReached = reached;
  };
  const play = () => {
    if (played || ac.signal.aborted) return;
    played = true; io?.disconnect(); io = null;
    swing(value);
    celebrate(goal != null && value >= goal);
  };

  /* ---------- build ---------- */
  aria();
  if (RM()) { F.v = N.v = value; played = true; wasReached = goal != null && value >= goal; }
  draw();
  if (!played) {
    if (typeof IntersectionObserver !== 'function') play();
    else {
      io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) play(); }, { threshold: 0.4 });
      io.observe(root);
    }
  }

  const api = {
    root,
    get value() { return value; },
    set(v) {
      value = num(v, value);
      dp = decimals(value);
      const reached = aria();
      if (!played) return api;                 // not on screen yet: the intro will swing to it
      swing(value);
      celebrate(reached);
      say(dial.getAttribute('aria-valuetext'));
      return api;
    },
    destroy() {
      ac.abort(); io?.disconnect(); io = null;
      g.killTweensOf([F, N]);
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  return api;
};
