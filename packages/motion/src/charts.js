/* Data motion: meters, bars, rings, steps, switch knob */
import { g } from './core.js';
import { D, RM, $$ } from './util.js';

export const meter = (bar, f, delay = 0.15) => g.fromTo(bar, { scaleX: 0 }, { scaleX: Math.max(0, Math.min(1, f)), duration: D(1), ease: 'expo.out', delay: D(delay), transformOrigin: '0 50%' });

export const growX = (els, { stagger = 0.05, delay = 0.2, duration = 0.9, to } = {}) => {
  els = $$(els); if (!els.length) return g.timeline();
  return g.fromTo(els, { scaleX: 0 }, { scaleX: to ?? 1, duration: D(duration), ease: 'expo.out', stagger: D(stagger), delay: D(delay), transformOrigin: '0 50%', ...(to === undefined ? { clearProps: 'transform' } : {}) });
};
export const growY = (els, { stagger = 0.008, delay = 0.1, ease = 'back.out(2)', duration = 0.5 } = {}) => {
  els = $$(els); if (!els.length) return g.timeline();
  return g.fromTo(els, { scaleY: 0 }, { scaleY: 1, duration: D(duration), ease, stagger: D(stagger), delay: D(delay), transformOrigin: '50% 100%', clearProps: 'transform' });
};
/** bars(els, [3,5,2], 5) grows each bar to value/max. Call again with { first:false } to morph. Returns the timeline. */
export const bars = (els, values, max, { first = true } = {}) => {
  const tl = g.timeline();
  $$(els).forEach((e, i) => {
    const f = (values[i] ?? 0) / (max || 1);
    tl.add(first ? g.fromTo(e, { scaleY: 0 }, { scaleY: f, duration: D(1), delay: D(0.15 + i * 0.04), ease: 'expo.out', transformOrigin: '50% 100%' })
                 : g.to(e, { scaleY: f, duration: D(0.75), delay: D(i * 0.02), ease: 'expo.inOut', transformOrigin: '50% 100%' }), 0);
  });
  return tl;
};
/** ring(circle, 0.72) — circle needs data-len (its circumference) and stroke-dasharray. */
export const ring = (circle, f, { delay = 0.2, from = 0 } = {}) => {
  if (!circle) return g.timeline();
  const len = +circle.getAttribute('data-len'); const st = { v: from };
  if (RM()) { circle.setAttribute('stroke-dashoffset', len * (1 - f)); return g.timeline(); }
  return g.to(st, { v: f, duration: 1.1, ease: 'expo.out', delay, onUpdate: () => circle.setAttribute('stroke-dashoffset', String(len * (1 - st.v))) });
};
/** steps(ol.gk-steps, now, prev) — fills the bars up to step `now`, pops the new dot. Returns the timeline. */
export const steps = (root, now, prev) => {
  const tl = g.timeline();
  $$('.gk-steps__fill', root).forEach((e, n) => tl.add(g.to(e, { scaleX: +(n < now), duration: D(prev === now ? 0.9 : 0.6), delay: D(prev === now ? 0.2 + n * 0.12 : 0), ease: 'expo.out' }), 0));
  if (prev !== now) { const dots = $$('.gk-steps__dot', root); const d = dots[Math.min(now, dots.length - 1)]; d && tl.add(g.fromTo(d, { scale: 0.5 }, { scale: 1, duration: D(0.6), ease: 'back.out(3)', clearProps: 'transform' }), 0); }
  return tl;
};
/** True when el sits in right-to-left text (dir="rtl" on it or a parent). */
export const isRtl = (el) => !!el && typeof getComputedStyle === 'function' && getComputedStyle(el).direction === 'rtl';
export const switchKnob = (btn, on, animate = true) => {
  const i = btn.querySelector('i'); const end = btn.offsetWidth ? btn.offsetWidth - i.offsetWidth - 6 : 18;
  const x = on ? (isRtl(btn) ? -end : end) : 0;   // right-to-left pages: the knob goes left
  animate ? g.to(i, { x, duration: D(0.45), ease: 'back.out(2.2)' }) : g.set(i, { x });
};
