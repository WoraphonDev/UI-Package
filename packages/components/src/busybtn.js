/* A button that waits for a job: it shows a small spinner and "Sending…", then a tick that draws itself and
   "Sent", or it shakes and comes back as it was when the job fails. Used inside the marketplace pieces
   (book bar, booking request, saved search, offer, slot bid). Not exported on its own. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM } = M;
export const TICK = '<svg class="gk-mkb__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/></svg>';

/** Change what a button says, with a short slide when animate is on. html is trusted markup. */
export const face = (btn, html, animate) => {
  const old = btn.querySelector('.gk-mkb__face');
  const next = document.createElement('span');
  next.className = 'gk-mkb__face';
  next.innerHTML = html;
  if (!old) { btn.append(next); return; }
  if (old.innerHTML === next.innerHTML) return;
  if (!animate || RM()) { old.replaceWith(next); return; }
  g.killTweensOf(old);
  old.replaceWith(next);
  g.fromTo(next, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'all' });
  next.querySelectorAll('.gk-mkb__tick path').forEach((p) => g.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out', delay: 0.08 }));
};

/**
 * Run job() behind btn. labels: { busy, done } (text). Resolves true when it went through, false when it failed
 * (the job threw, rejected or returned false). keepDone: leave the tick on (otherwise the old face comes back).
 */
export const runBusy = async (btn, job, { busy, done, keepDone = true, restore = 1400, animate = true } = {}) => {
  const before = btn.querySelector('.gk-mkb__face')?.innerHTML ?? '';
  btn.classList.add('gk-is-busy'); btn.setAttribute('aria-busy', 'true');
  face(btn, `<span class="gk-mkb__spin" aria-hidden="true"></span><span>${esc(busy)}</span>`, animate);
  let ok = true;
  try { ok = (await job()) !== false; } catch { ok = false; }
  if (!btn.isConnected) return ok;
  btn.classList.remove('gk-is-busy'); btn.setAttribute('aria-busy', 'false');
  if (ok) {
    btn.classList.add('gk-is-done');
    face(btn, `${TICK}<span>${esc(done)}</span>`, animate);
    if (!keepDone) setTimeout(() => { if (!btn.isConnected) return; btn.classList.remove('gk-is-done'); face(btn, before, animate); }, restore);
  } else {
    face(btn, before, false);
    if (animate) M.shake(btn);
  }
  return ok;
};

/** A screen-reader-only live line inside root. say(text) */
export const liveLine = (root, cls) => {
  const live = document.createElement('span');
  live.className = `gk-mk-sr ${cls || ''}`;
  live.setAttribute('aria-live', 'polite');
  root.append(live);
  const say = (t) => { live.textContent = ''; setTimeout(() => { if (live.isConnected) live.textContent = t || ''; }, 60); };
  say.el = live;   // put it back with root.append(say.el) after redrawing root
  return say;
};

/** Money: format(n), or "1,234" by default. */
export const money = (o) => (n) => (typeof o.format === 'function' ? o.format(n) : Number(n).toLocaleString(o.locale));
