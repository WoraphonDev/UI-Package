/* Stretchy indicator.
   One element covers its whole parent; clip-path cuts it down to the active child.
   On change the leading edge travels first (fast) and the trailing edge follows (slower),
   so the highlight stretches, then snaps into place. Used for sidebar pills, tab lines,
   segmented thumbs, list selections.

   <nav class="x"><span class="x__pill"></span><a>…</a><a aria-current="page">…</a></nav>
   indicator(pill, activeLink)                  → animate to it
   indicator(pill, activeLink, { animate:false })→ jump
   trackIndicator(pill, () => nav.querySelector('[aria-current]')) → keep glued on resize
   radius: px, or 'auto' = the target's own corner radius (so a theme's --gk-r-pill shapes the thumb too) */
import { g } from './core.js';
import { RM } from './util.js';

export const indicatorTiming = { lead: 0.36, trail: 0.55, cross: 0.45 };

export const indicator = (ind, target, { animate = true, radius = 13, line = false, lead = indicatorTiming.lead, trail = indicatorTiming.trail, cross = indicatorTiming.cross } = {}) => {
  if (!ind) return;
  const par = ind.parentElement;
  if (!target || !target.offsetWidth) { g.set(ind, { opacity: 0 }); return; }
  const cs = getComputedStyle(par);
  const W = /auto|scroll/.test(cs.overflowX) && par.scrollWidth > par.clientWidth ? par.scrollWidth : par.offsetWidth;
  const H = /auto|scroll/.test(cs.overflowY) && par.scrollHeight > par.clientHeight ? par.scrollHeight : par.offsetHeight;
  // offsets relative to the indicator's parent, even through positioned wrappers
  let ox = 0, oy = 0, n = target;
  while (n && n !== par) { ox += n.offsetLeft; oy += n.offsetTop; const op = n.offsetParent; if (!op || (!par.contains(op) && op !== par)) break; n = op; }
  if (n !== par) { const a = target.getBoundingClientRect(), b = par.getBoundingClientRect(); ox = a.left - b.left + par.scrollLeft; oy = a.top - b.top + par.scrollTop; }
  const to = line
    ? { l: ox, r: W - (ox + target.offsetWidth), t: 0, b: 0 }
    : { l: ox, r: W - (ox + target.offsetWidth), t: oy, b: H - (oy + target.offsetHeight) };
  W === par.offsetWidth ? ind.style.removeProperty('width') : (ind.style.width = W + 'px');
  !line && H !== par.offsetHeight ? (ind.style.height = H + 'px') : ind.style.removeProperty('height');
  const rad = radius === 'auto' ? Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0, 999) : radius;
  const clip = (e) => `inset(${e.t}px ${e.r}px ${e.b}px ${e.l}px round ${rad}px)`;
  const prev = ind.__e;
  const same = (a, b) => Math.abs(a.l - b.l) < 1 && Math.abs(a.r - b.r) < 1 && Math.abs(a.t - b.t) < 1 && Math.abs(a.b - b.b) < 1;
  if (!animate && prev && same(prev, to) && ind.__st && g.isTweening(ind.__st)) return;
  ind.__e = to;
  if (!animate || RM() || !prev || Number(g.getProperty(ind, 'opacity')) === 0) {
    g.killTweensOf(ind.__st ?? {}); ind.__st = { ...to }; g.set(ind, { clipPath: clip(to), opacity: 1 }); return;
  }
  const st = ind.__st ?? { ...prev }; ind.__st = st; g.killTweensOf(st);
  const vertical = Math.abs(to.t - prev.t) > Math.abs(to.l - prev.l);
  const forward = vertical ? to.t > prev.t : to.l > prev.l;
  const [L, T] = vertical ? (forward ? ['b', 't'] : ['t', 'b']) : (forward ? ['r', 'l'] : ['l', 'r']);
  const C = vertical ? ['l', 'r'] : ['t', 'b'];
  const upd = () => g.set(ind, { clipPath: clip(st) });
  g.to(st, { [L]: to[L], duration: lead, ease: 'power3.out', onUpdate: upd });
  g.to(st, { [T]: to[T], duration: trail, ease: 'power3.inOut', onUpdate: upd });
  g.to(st, { [C[0]]: to[C[0]], [C[1]]: to[C[1]], duration: cross, ease: 'power3.inOut', onUpdate: upd });
};

/** Keep an indicator on its target while the layout resizes. Returns a stop() function. */
export const trackIndicator = (ind, getTarget, opts) => {
  const fix = () => indicator(ind, getTarget(), { ...opts, animate: false });
  let raf = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fix); });
  ro.observe(ind.parentElement); [...ind.parentElement.children].forEach((c) => ro.observe(c));
  document.fonts?.ready.then(fix);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
};
