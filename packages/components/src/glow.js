/* Glow button: the one button on a page you want people to see (Book now, Upgrade, Start free trial).
   It is plain CSS on any .gk-btn: add .gk-btn--glow and a short bright streak of light keeps travelling
   around its edge, and a soft halo of the same colours shows on hover and keyboard focus. .gk-btn--glow-soft
   is calmer: the whole edge is a slow-turning band of colours with a faint halo that is always there.
   The colours are --gk-glow-c (accent) and --gk-glow-c2 (rose); --gk-glow-speed sets one lap (3s / 6s),
   --gk-glow-w the edge width. With reduced motion (or .gk-is-still) the edge stays lit but stops moving.
   glow(el) is the optional extra: when the pointer comes near, the streak swings round to face it, as if the
   button had noticed you, and glides on again when the pointer leaves; pulse() flashes the halo once (on press
   by default). glowBtn() writes the button. Nothing here reads the page until glow() is called. */
import * as M from '@gecko-ui-kit/motion';
import { btn } from '../index.js';

const { g, RM, $$, fine } = M;
const HEAD = 25;   // the bright head of the streak sits this many degrees behind --gk-glow-a (see the CSS gradient)

/**
 * glowBtn(label, { soft, variant, size, icon, iconRight, block, still, cls, attrs, type }) → HTML string
 * A .gk-btn with .gk-btn--glow (or .gk-btn--glow-soft when soft). variant: '' | 'primary' | 'dark' | 'ghost'.
 * still: the edge is lit but does not move (.gk-is-still).
 */
export const glowBtn = (label, opts = {}) => {
  const { soft = false, still = false, cls = '', ...rest } = opts;
  return btn(label, { ...rest, cls: `${soft ? 'gk-btn--glow-soft' : 'gk-btn--glow'}${still ? ' gk-is-still' : ''}${cls ? ' ' + cls : ''}` });
};

const turnOf = (el) => parseFloat(getComputedStyle(el).getPropertyValue('--gk-glow-speed')) * (/ms\s*$/.test(getComputedStyle(el).getPropertyValue('--gk-glow-speed')) ? 0.001 : 1) || 3;
const angleNow = (el) => parseFloat(getComputedStyle(el).getPropertyValue('--gk-glow-a')) || 0;

/**
 * const gl = glow(el, {
 *   follow: true,     // the streak turns to face a nearby pointer (mouse / trackpad only)
 *   reach: 120,       // px around the button where the pointer is "near"
 *   pulse: true,      // the halo flashes once on each press
 * })
 * gl.pulse() · gl.update(opts) · gl.el · gl.destroy()
 *
 * el is a .gk-btn (it gets .gk-btn--glow unless it already has a glow class).
 */
export const glow = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__glow) { el.__glow.update(opts); return el.__glow; }
  const o = { follow: true, reach: 120, pulse: true, ...opts };
  const added = !el.matches('.gk-btn--glow, .gk-btn--glow-soft');
  if (added) el.classList.add('gk-btn--glow');
  const ac = new AbortController();
  const p = { a: 0 };          // the streak's angle while it is aimed (deg, 0 = top, clockwise)
  let aimed = false, raf = 0, last = null, tw = null;

  const setA = () => el.style.setProperty('--gk-glow-a', `${p.a}deg`);
  const aimAt = (x, y) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
    const near = Math.hypot(dx, dy) <= o.reach;
    if (!near) { if (aimed) release(); return; }
    // the button is wide, so aim at the point on its edge nearest the pointer, seen from the centre squeezed to a circle
    const want = (Math.atan2((x - cx) / r.width, -(y - cy) / r.height) * 180) / Math.PI + HEAD;
    if (!aimed) {
      aimed = true;
      p.a = angleNow(el);
      setA();
      el.classList.add('gk-is-aimed');
    }
    let to = want;
    while (to - p.a > 180) to -= 360;
    while (to - p.a < -180) to += 360;
    tw?.kill();
    if (RM()) { p.a = to; setA(); return; }
    tw = g.to(p, { a: to, duration: 0.45, ease: 'power3.out', onUpdate: setA });
  };
  /* let it travel again from where it points now: a negative delay starts the CSS lap at this angle */
  const release = () => {
    aimed = false; tw?.kill(); tw = null;
    const a = ((p.a % 360) + 360) % 360;
    el.style.setProperty('--gk-glow-delay', `${(-a / 360) * turnOf(el)}s`);
    el.style.removeProperty('--gk-glow-a');
    el.classList.remove('gk-is-aimed');
  };
  const move = (e) => {
    if (!o.follow) return;   // update({ follow: false }) leaves the listener on, so it checks here
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    last = e;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (last && o.follow && el.isConnected) aimAt(last.clientX, last.clientY); });
  };
  const pulse = () => {
    if (RM()) return api;
    g.killTweensOf(el, '--gk-glow-boost');
    g.fromTo(el, { '--gk-glow-boost': 1 }, { '--gk-glow-boost': 0, duration: 0.7, ease: 'power2.out', clearProps: '--gk-glow-boost' });
    return api;
  };
  const away = () => { if (aimed) release(); };
  const wire = () => {
    if (o.follow && fine.matches) {
      addEventListener('pointermove', move, { signal: ac.signal, passive: true });
      document.documentElement.addEventListener('pointerleave', away, { signal: ac.signal });
    }
  };
  el.addEventListener('click', () => { if (o.pulse) pulse(); }, { signal: ac.signal });
  wire();

  const api = {
    el, opts: o, pulse,
    update(next = {}) { Object.assign(o, next); if (!o.follow && aimed) release(); if (o.follow && fine.matches) wire(); return api; },
    destroy() {
      ac.abort(); cancelAnimationFrame(raf); tw?.kill();
      g.killTweensOf(el, '--gk-glow-boost');
      ['--gk-glow-a', '--gk-glow-delay', '--gk-glow-boost'].forEach((v) => el.style.removeProperty(v));
      el.classList.remove('gk-is-aimed');
      if (added) el.classList.remove('gk-btn--glow');
      delete el.__glow;
    },
  };
  el.__glow = api;
  return api;
};
