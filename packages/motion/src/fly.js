/* Send: the button's plane icon winds back, then flies off along a path (it turns to face the
   way it is going), leaving a short dotted trail. The label lifts away, the button turns green
   and "Sent" rolls in with a tick that draws itself. After a moment it all comes back. */
import { g } from './core.js';
import { RM, $$, esc } from './util.js';

const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 12.5l4 4L18.5 7.5"/></svg>';

/** Flight paths: t 0→1 gives a point; d is how far right the plane must go to leave the button. */
const PATHS = {
  up: (t, d) => ({ x: d * t ** 1.5, y: -46 * t ** 2 }),
  straight: (t, d) => ({ x: d * t ** 1.8, y: -6 * t }),
  loop: (t, d) => {
    const a = 0.6; // the first 60% is a loop-the-loop, then it heads off
    if (t < a) { const s = t / a, R = 17; return { x: 34 * s + R * Math.sin(2 * Math.PI * s), y: -R * (1 - Math.cos(2 * Math.PI * s)) }; }
    const s = (t - a) / (1 - a);
    return { x: 34 + (d - 34) * s ** 1.4, y: -26 * s ** 1.6 };
  },
};
const HEADING = -45; // the send icon points up-right

/**
 * sendOff(button, { done: 'Sent', path: 'up'|'straight'|'loop', trail: true, back: 2.4, duration, onDone })
 * The button needs an <svg> (the plane) and a <span> label, like btn('Send', { icon: 'send' }).
 * back: seconds before it resets (0 = stay sent; call sendOff.reset(button) yourself).
 */
export const sendOff = (btn, { done = 'Sent', path = 'up', trail = true, back = 2.4, duration, onDone } = {}) => {
  btn = $$(btn)[0];
  if (!btn || btn.__flying) return g.timeline();
  const ic = btn.querySelector(':scope > svg'), label = [...btn.querySelectorAll(':scope > span:not(.gk-fly__done)')];   // [] for an icon-only button
  btn.__flying = true; btn.classList.add('gk-fly'); btn.setAttribute('aria-disabled', 'true');
  let msg = btn.querySelector('.gk-fly__done');
  if (!msg) { msg = document.createElement('span'); msg.className = 'gk-fly__done'; msg.setAttribute('role', 'status'); btn.append(msg); }
  msg.innerHTML = `${TICK}<b>${esc(done)}</b>`;
  const tick = msg.querySelector('path');
  const finish = () => { onDone?.(btn); if (back > 0) btn.__flyBack = g.delayedCall(back, () => reset(btn)); };

  if (RM()) {
    btn.classList.add('gk-is-sent'); g.set([ic, ...label], { opacity: 0 }); g.set(msg, { opacity: 1, y: 0 }); g.set(tick, { strokeDashoffset: 0 });
    finish(); return g.timeline();
  }

  const fn = PATHS[path] || PATHS.up;
  const b = btn.getBoundingClientRect(), r = ic ? ic.getBoundingClientRect() : b;
  const d = b.right - r.left + 70; // fly well past the right edge
  const flight = duration ?? (path === 'loop' ? 1.15 : 0.75);
  const p = { t: 0 }; let n = 0;
  const place = () => {
    const t = p.t, a = fn(t, d), z = fn(Math.min(1, t + 0.01), d);
    const turn = Math.min(1, t * 7); // ease from resting angle into facing the path
    const ang = Math.atan2(z.y - a.y, z.x - a.x) * 180 / Math.PI - HEADING;
    // start from the wound-back pose (x -6, -14°) and blend into the path
    g.set(ic, { x: a.x - 6 * (1 - turn), y: a.y, rotation: -14 + turn * (ang + 14), scale: 1 - 0.35 * t, opacity: t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1 });
    if (trail && ++n % 3 === 0 && t < 0.85) dot(btn, r.left - b.left + r.width / 2 + a.x, r.top - b.top + r.height / 2 + a.y);
  };

  const tl = g.timeline({ onComplete: finish });
  tl.to(btn, { scale: 0.95, duration: 0.12, ease: 'power2.out' })
    .to(btn, { scale: 1, duration: 0.6, ease: 'back.out(3)' })
    .to(label, { y: -12, opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.04)
    .to(ic, { x: -6, rotation: -14, duration: 0.2, ease: 'power2.out' }, 0.04)
    .to(p, { t: 1, duration: flight, ease: 'power1.in', onUpdate: place }, 0.24)
    .add(() => btn.classList.add('gk-is-sent'), 0.24 + flight * 0.55)
    .fromTo(msg, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(2)' }, 0.24 + flight * 0.6)
    .fromTo(tick, { strokeDashoffset: 22 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, '<0.12');
  return tl;
};

/** Little dots left behind the plane; each fades and drifts down. */
const dot = (btn, x, y) => {
  const s = document.createElement('i'); s.className = 'gk-fly__dot';
  s.style.left = x + 'px'; s.style.top = y + 'px'; btn.append(s);
  g.fromTo(s, { scale: 1, opacity: 0.9 }, { scale: 0.2, opacity: 0, y: 6, duration: 0.6, ease: 'power1.out', onComplete: () => s.remove() });
};

/** Put the button back: "Sent" drops away, the plane glides in from the left, the label returns. */
export const reset = (btn) => {
  btn = $$(btn)[0]; if (!btn) return g.timeline();
  const ic = btn.querySelector(':scope > svg'), label = [...btn.querySelectorAll(':scope > span:not(.gk-fly__done)')], msg = btn.querySelector('.gk-fly__done');
  btn.__flyBack?.kill(); btn.__flyBack = null;   // a reset by hand cancels the one still waiting
  g.killTweensOf([ic, ...label, msg]);
  const end = () => { btn.__flying = false; btn.removeAttribute('aria-disabled'); };
  if (RM()) { btn.classList.remove('gk-is-sent'); g.set([ic, ...label, msg], { clearProps: 'all' }); end(); return g.timeline(); }
  return g.timeline({ onComplete: end })
    .to(msg, { opacity: 0, y: -10, duration: 0.25, ease: 'power2.in' })
    .add(() => btn.classList.remove('gk-is-sent'))
    .fromTo(ic, { x: -26, y: 8, rotation: 20, scale: 0.6, opacity: 0 }, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out', clearProps: 'all' })
    .fromTo(label, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'all' }, '<0.08');
};
sendOff.reset = reset;
