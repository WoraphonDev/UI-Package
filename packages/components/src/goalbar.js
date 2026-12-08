/* Goal bar: how far an amount has come toward a target, with milestones on the way (a sales target,
   money saved, a budget being spent). The amount on top counts up while the bar fills; small markers
   sit on the bar at each milestone and light up (with a little pop) as the fill passes them, their
   names underneath. An optional ghost bar with a dashed end shows where you should be by today, and
   the line on the right says whether you are ahead of it or behind.
   Two moods for going past the target:
   - goal: reaching it is good news: the bar turns green, glows and throws a little confetti.
   - budget: spending it is a warning: the bar turns amber from `warnAt` (80% by default) and red past
     100%; the part over the budget is drawn past the budget line with stripes.
   When the amount goes past the target the scale grows so the extra fits: the target line and every
   marker glide left. Money goes through format(n). It is a role="progressbar" whose text says the
   amount, the target and the state. Reduced motion: no counting, gliding or confetti. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  label: 'Progress', of: 'of {target}', toGo: '{amount} to go', reached: 'Goal reached', overGoal: '{amount} over the goal',
  left: '{amount} left', overBudget: '{amount} over budget', target: 'Target', budget: 'Budget', expected: 'Expected',
  ahead: '{amount} ahead of plan', behind: '{amount} behind plan', onPlan: 'On plan',
  underPlan: '{amount} under plan', overPlan: '{amount} over plan',
};
const say = (w, v = {}) => (typeof w === 'function' ? w(v) : String(w ?? '').replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m)));
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5.5 12.5 4 4 9-9.5"/></svg>';

/**
 * const gb = goalBar(el, {
 *   value: 42500,              // the amount so far (the value)
 *   target: 60000,             // the goal, or the budget
 *   mode: 'goal',              // 'goal' (past the target = good) | 'budget' (near = warn, past = bad)
 *   warnAt: 0.8,               // budget: the share of the budget where it turns amber
 *   milestones: [{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }],
 *   expected: 30000,           // where you should be by today (a ghost bar + ahead / behind), null = none
 *   format: (n) => n.toLocaleString(),   // money text, e.g. (n) => '฿' + n.toLocaleString()
 *   title: '',                 // optional words above the amount (e.g. "December sales")
 *   showTarget: true,          // a label for the target under the bar
 *   celebrate: true,           // goal: glow + confetti when the target is reached
 *   words: { label, of, toGo, reached, overGoal, left, overBudget, target, budget, expected, ahead, behind, onPlan, underPlan, overPlan },
 *   onReach(value, gb),        // goal: crossed the target going up
 *   onOver(value, gb),         // budget: crossed 100% going up
 *   onMilestone(m, gb),        // a milestone was passed going up
 *   onChange(value),           // after set(n, { silent: false })
 * })
 * gb.value · gb.set(n, { animate, silent }) · gb.update({ target, milestones, expected, mode, … }) · gb.el · gb.destroy()
 */
export const goalBar = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { value: 0, target: 100, mode: 'goal', warnAt: 0.8, milestones: [], expected: null, format: null, title: '', showTarget: true, celebrate: true, words: null, onReach: null, onOver: null, onMilestone: null, onChange: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let value = +o.value || 0, root, bar, amt, fill, over, ghost, status, plan, labelsBox, pins = [], labels = [], tPin, ePin, live;
  let s = { v: 0, max: 1 }, tw = null, ro = null, raf = 0, party = null, dead = false, widths = [], state = '';

  const fmt = (n) => (o.format ? String(o.format(n)) : (Math.round(n * 100) / 100).toLocaleString());
  const T = () => Math.max(1e-9, +o.target || 0);
  const maxFor = (v) => Math.max(T(), v);
  const budget = () => o.mode === 'budget';
  const marks = () => (o.milestones || []).filter((m) => +m.at > 0 && +m.at < T()).sort((a, b) => a.at - b.at);
  const hasExp = () => o.expected != null && o.expected !== '' && isFinite(+o.expected);

  /* ---------- markup ---------- */
  const build = () => {
    const ms = marks();
    el.innerHTML = `<div class="gk-goal gk-goal--${budget() ? 'budget' : 'goal'}">`
      + '<div class="gk-goal__head"><div class="gk-goal__now">'
      + (o.title ? `<small class="gk-goal__title">${esc(o.title)}</small>` : '')
      + `<span class="gk-goal__line"><b class="gk-goal__amt"></b><span class="gk-goal__of">${esc(say(W.of, { target: fmt(T()) }))}</span></span></div>`
      + `<div class="gk-goal__status"><span class="gk-goal__left"><span class="gk-goal__ok" aria-hidden="true">${TICK}</span><span class="gk-goal__lt"></span></span>${hasExp() ? '<small class="gk-goal__plan"></small>' : ''}</div></div>`
      + `<div class="gk-goal__bar" role="progressbar" aria-valuemin="0" aria-label="${esc(o.title || W.label)}">`
      + '<div class="gk-goal__track"><i class="gk-goal__ghost"></i><i class="gk-goal__fill"></i><i class="gk-goal__over"></i></div>'
      + ms.map((m, k) => `<span class="gk-goal__pin" data-k="${k}" aria-hidden="true"></span>`).join('')
      + (hasExp() ? '<span class="gk-goal__exp" aria-hidden="true"></span>' : '')
      + '<span class="gk-goal__tpin" aria-hidden="true"></span>'
      + '</div>'
      + '<div class="gk-goal__labels" aria-hidden="true">'
      + ms.map((m, k) => `<span class="gk-goal__lab" data-k="${k}"><b>${esc(m.label ?? '')}</b><small>${esc(fmt(+m.at))}</small></span>`).join('')
      + (hasExp() ? `<span class="gk-goal__lab gk-goal__lab--exp"><b>${esc(W.expected)}</b><small>${esc(fmt(+o.expected))}</small></span>` : '')
      + (o.showTarget ? `<span class="gk-goal__lab gk-goal__lab--target"><b>${esc(budget() ? W.budget : W.target)}</b><small>${esc(fmt(T()))}</small></span>` : '')
      + '</div><span class="gk-goal__sr" aria-live="polite"></span></div>';
    root = el.firstElementChild;
    bar = root.querySelector('.gk-goal__bar'); amt = root.querySelector('.gk-goal__amt');
    fill = root.querySelector('.gk-goal__fill'); over = root.querySelector('.gk-goal__over'); ghost = root.querySelector('.gk-goal__ghost');
    status = root.querySelector('.gk-goal__left'); plan = root.querySelector('.gk-goal__plan');
    labelsBox = root.querySelector('.gk-goal__labels');
    pins = [...root.querySelectorAll('.gk-goal__pin')]; tPin = root.querySelector('.gk-goal__tpin'); ePin = root.querySelector('.gk-goal__exp');
    labels = [...labelsBox.children]; live = root.lastElementChild;
    measure();
  };
  const measure = () => { widths = labels.map((l) => l.offsetWidth); };

  /* ---------- drawing ---------- */
  const pc = (n) => `${Math.max(0, Math.min(100, (n / s.max) * 100))}%`;
  const at = (lab) => (lab.classList.contains('gk-goal__lab--exp') ? +o.expected : lab.classList.contains('gk-goal__lab--target') ? T() : +marks()[+lab.dataset.k].at);
  /* labels under the bar: centred on their marker, kept inside, pushed to a second row when they would touch */
  const placeLabels = () => {
    const w = labelsBox.clientWidth; if (!w) return;
    const ends = [-Infinity, -Infinity];
    let rows = 1;
    labels.map((l, i) => ({ l, i, x: (at(l) / s.max) * w })).sort((a, b) => a.x - b.x).forEach(({ l, i, x }) => {
      const lw = widths[i] || l.offsetWidth;
      const left = Math.max(0, Math.min(w - lw, x - lw / 2));
      let row = left >= ends[0] + 8 ? 0 : 1;
      if (row === 1 && left < ends[1] + 8) row = 0;   // no room on either row: overlap on the first rather than vanish
      ends[row] = left + lw;
      if (row) rows = 2;
      l.style.left = `${left}px`; l.dataset.row = String(row);
    });
    root.classList.toggle('gk-goal--rows', rows > 1);
  };
  const paint = () => {
    const v = s.v, t = T();
    fill.style.width = pc(Math.min(Math.max(v, 0), t));
    const isOver = v > t;
    over.style.left = pc(t); over.style.width = isOver ? `calc(${pc(v)} - ${pc(t)})` : '0%';
    tPin.style.left = pc(t); tPin.hidden = s.max <= t * 1.0001;
    if (ghost) { ghost.style.width = hasExp() ? pc(Math.min(+o.expected, s.max)) : '0%'; }
    if (ePin) ePin.style.left = pc(Math.min(+o.expected, s.max));
    marks().forEach((m, k) => { pins[k].style.left = pc(+m.at); });
    amt.textContent = fmt(tw ? Math.round(v) : v);
    // lit markers, the mood of the bar
    marks().forEach((m, k) => {
      const lit = v >= +m.at, p = pins[k];
      if (lit !== p.classList.contains('gk-is-lit')) {
        p.classList.toggle('gk-is-lit', lit); labels[k]?.classList.toggle('gk-is-lit', lit);
        if (lit && tw && !RM()) g.fromTo(p, { scale: 1.7 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)', clearProps: 'transform' });
      }
    });
    const lt = root.querySelector('.gk-goal__lab--target'); lt?.classList.toggle('gk-is-lit', v >= t);
    const f = v / t;
    const mood = budget() ? (f > 1 ? 'bad' : f >= o.warnAt ? 'warn' : '') : (f >= 1 ? 'good' : '');
    if (mood !== state) {
      root.classList.remove('gk-is-good', 'gk-is-warn', 'gk-is-bad');
      if (mood) root.classList.add(`gk-is-${mood}`);
      state = mood;
    }
    placeLabels();
  };
  /* the words: "฿17,500 to go", ahead / behind, the progressbar text (end values only) */
  const words = () => {
    const v = value, t = T(), lt = status.querySelector('.gk-goal__lt');
    let text;
    if (budget()) text = v > t ? say(W.overBudget, { amount: fmt(v - t) }) : say(W.left, { amount: fmt(t - v) });
    else text = v > t ? say(W.overGoal, { amount: fmt(v - t) }) : v >= t ? W.reached : say(W.toGo, { amount: fmt(t - v) });
    lt.textContent = text;
    let pl = '';
    if (plan) {
      const d = v - +o.expected, near = Math.abs(d) < t * 0.005;
      // in a budget, spending less than planned is the good side
      const good = budget() ? d <= 0 : d >= 0;
      pl = near ? W.onPlan : say(budget() ? (d > 0 ? W.overPlan : W.underPlan) : (d > 0 ? W.ahead : W.behind), { amount: fmt(Math.abs(d)) });
      plan.textContent = pl;
      plan.classList.toggle('gk-is-good', !near && good); plan.classList.toggle('gk-is-warn', !near && !good);
    }
    bar.setAttribute('aria-valuemax', String(Math.max(t, v)));
    bar.setAttribute('aria-valuenow', String(v));
    bar.setAttribute('aria-valuetext', `${fmt(v)} ${say(W.of, { target: fmt(t) })}, ${Math.round((v / t) * 100)}%. ${text}${pl ? `. ${pl}` : ''}`);
    return text;
  };

  const go = (n, animate, events = true) => {
    const from = value, t = T(), moving = animate && !RM();
    tw?.kill(); tw = null;
    value = n;
    const text = words();
    if (!moving) { s.v = n; s.max = maxFor(n); paint(); }
    else {
      tw = g.to(s, {
        v: n, max: maxFor(n), duration: Math.min(0.9, 0.45 + Math.abs(n - s.v) / t * 0.6), ease: 'power3.out',
        onUpdate: paint, onComplete: () => { tw = null; paint(); },
      });
    }
    // things that happen on the way up (the shows only when moving)
    if (events && n > from) {
      marks().forEach((m) => { if (from < +m.at && n >= +m.at) o.onMilestone?.(m, api); });
      if (!budget() && from < t && n >= t) {
        o.onReach?.(n, api);
        if (o.celebrate && moving) {
          g.delayedCall(0.45, () => {
            if (dead) return;
            g.fromTo(root.querySelector('.gk-goal__track'), { boxShadow: '0 0 0 0 color-mix(in srgb, var(--gk-good) 55%, transparent)' }, { boxShadow: '0 0 0 10px color-mix(in srgb, var(--gk-good) 0%, transparent)', duration: 0.8, ease: 'power2.out', clearProps: 'boxShadow' });
            party = M.confetti?.(tPin.hidden ? fill : tPin, { count: 60, spread: 70, velocity: 0.65, duration: 2.2 });
          });
        }
      }
      if (budget() && from <= t && n > t) {
        o.onOver?.(n, api);
        if (moving) g.delayedCall(0.5, () => { if (!dead) M.shake?.(bar); });
      }
    }
    return text;
  };

  const api = {
    get el() { return root; },
    get value() { return value; },
    /** Move to a new amount (counts and fills). Quiet unless { silent: false }. */
    set(n, { animate = true, silent = true } = {}) {
      n = +n || 0;
      if (n === value && !tw) return api;
      const text = go(n, animate);
      live.textContent = text;
      if (!silent) o.onChange?.(value);
      return api;
    },
    /** New options in place (target, milestones, expected, mode, format, words…). */
    update(next = {}) {
      const { value: nv, ...rest } = next;   // the caller's object stays as it was
      const nextValue = 'value' in next ? +nv || 0 : null;
      Object.assign(o, rest);
      W = { ...WORDS, ...o.words };
      tw?.kill(); tw = null; state = '';
      build(); s.v = value; s.max = maxFor(value); words(); paint();
      if (nextValue != null && nextValue !== value) api.set(nextValue);
      return api;
    },
    destroy() {
      dead = true; tw?.kill(); ro?.disconnect(); cancelAnimationFrame(raf); party?.stop?.();
      g.killTweensOf([s, bar, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };

  build();
  s.v = value; s.max = maxFor(value);
  words(); paint();
  if (!RM() && value) { s.v = 0; s.max = maxFor(0); paint(); const v = value; value = 0; go(v, true, false); }
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!dead) placeLabels(); }); });
    ro.observe(el);
  }
  document.fonts?.ready?.then(() => { if (!dead) { measure(); placeLabels(); } });
  return api;
};
