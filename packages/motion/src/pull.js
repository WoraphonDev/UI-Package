/* Pull to refresh: at the top of a list, drag down and the list follows your finger with a growing resistance,
   while a round badge slides in above it and its arrow turns and its ring fills. Past the line the badge pops and
   says "Release to refresh"; let go and the list rests a little lower while the badge spins, your onRefresh()
   runs, and when its promise settles a tick shows and everything slides back. Let go before the line and it just
   slides back. Touch by default; mouse dragging too with { mouse: true }. Screen readers hear "Refreshing…" and
   "Updated", and refresh() runs the same thing from a button. With reduced motion nothing slides or spins. */
import { g } from './core.js';
import { D, RM, $$ } from './util.js';

const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="gk-pull__arrow" d="M12 5v12M7 12l5 5 5-5"/><path class="gk-pull__tick" d="M6 12.5l4 4 8-9"/></svg>';
const RING = '<svg class="gk-pull__ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" pathLength="100"/></svg>';

const scrollerOf = (el) => {
  for (let p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) return p;
  }
  return window;
};

/**
 * pullRefresh(list, options) → { refresh(), busy, destroy() }
 *
 *   pullRefresh('.bookings', { onRefresh: () => fetch('/api/bookings').then(render) })
 *
 * Options:
 *   onRefresh()        runs on release past the line (or refresh()); return a promise and the badge spins until it settles
 *   distance: 80       px to pull before letting go refreshes
 *   max: 130           the furthest the list moves down
 *   rest: 64           where the list waits while it refreshes
 *   mouse: false       also pull with a mouse drag (handy on desktop demos)
 *   words: { pull: 'Pull to refresh', release: 'Release to refresh', busy: 'Refreshing…', done: 'Updated' }
 * The list moves its children down; the badge (.gk-pull) is added inside it. Colour: --gk-pull-c (default --gk-accent).
 */
export const pullRefresh = (list, opts = {}) => {
  list = $$(list)[0];
  if (!list) return { refresh: async () => {}, busy: false, destroy() {} };
  const o = { onRefresh: null, distance: 80, max: 130, rest: 64, mouse: false, ...opts };
  const w = { pull: 'Pull to refresh', release: 'Release to refresh', busy: 'Refreshing…', done: 'Updated', ...opts.words };

  list.classList.add('gk-pull-host');
  list.classList.toggle('gk-pull-host--mouse', !!o.mouse);
  const badge = document.createElement('div');
  badge.className = 'gk-pull';
  badge.innerHTML = `<span class="gk-pull__ball">${RING}${ARROW}</span><span class="gk-pull__label"></span>`;
  const live = document.createElement('span');
  live.className = 'gk-pull__live'; live.setAttribute('role', 'status');
  badge.append(live);
  list.prepend(badge);
  const ball = badge.querySelector('.gk-pull__ball'), label = badge.querySelector('.gk-pull__label');

  const st = { y: 0 };
  let start = null, armed = false, busy = false;
  const show = () => {
    list.style.setProperty('--gk-pull-y', `${st.y.toFixed(1)}px`);
    const p = Math.min(1, st.y / o.distance);
    badge.style.setProperty('--gk-pull-p', p.toFixed(3));
  };
  const say = (t) => { label.textContent = t; };
  const resist = (dy) => o.max * (1 - Math.exp(-dy / (o.max * 1.4)));   // eases off as it nears max
  const atTop = () => { const s = scrollerOf(list); return (s === window ? scrollY : s.scrollTop) <= 0; };

  const arm = (on) => {
    if (on === armed) return;
    armed = on;
    badge.classList.toggle('gk-is-armed', on);
    say(on ? w.release : w.pull);
    if (on && !RM()) g.fromTo(ball, { scale: 0.86 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
  };
  const settle = (to, done) => g.to(st, { y: to, duration: D(to ? 0.35 : 0.45), ease: to ? 'power3.out' : 'expo.out', overwrite: true, onUpdate: show, onComplete: done });

  const refresh = async () => {
    if (busy) return;
    busy = true; arm(false);
    badge.classList.add('gk-is-busy'); list.setAttribute('aria-busy', 'true');
    say(w.busy); live.textContent = w.busy;
    settle(o.rest);
    try { await o.onRefresh?.(); } catch { /* the app shows its own error */ }
    badge.classList.remove('gk-is-busy'); badge.classList.add('gk-is-done');
    say(w.done); live.textContent = w.done;
    await new Promise((r) => setTimeout(r, RM() ? 300 : 550));
    settle(0, () => { badge.classList.remove('gk-is-done'); say(w.pull); });
    list.removeAttribute('aria-busy');
    busy = false;
  };

  /* ---- dragging ---- */
  const begin = (y) => { if (busy || !atTop()) return; start = y; g.killTweensOf(st); badge.classList.add('gk-is-pulling'); say(w.pull); };
  const move = (y, e) => {
    if (start == null) return;
    const dy = y - start;
    if (dy <= 0) { if (st.y) { st.y = 0; show(); } return; }
    if (e.cancelable) e.preventDefault();          // we own this drag: no page scroll, no browser refresh
    st.y = RM() ? Math.min(o.max, dy * 0.5) : resist(dy);
    show(); arm(st.y >= o.distance);
  };
  const end = () => {
    if (start == null) return;
    start = null; badge.classList.remove('gk-is-pulling');
    if (armed) refresh(); else settle(0);
  };

  const ts = (e) => { if (e.touches.length === 1) begin(e.touches[0].clientY); };
  const tm = (e) => { if (e.touches.length === 1) move(e.touches[0].clientY, e); };
  const pd = (e) => { if (o.mouse && e.pointerType === 'mouse' && e.button === 0) { begin(e.clientY); if (start != null) { addEventListener('pointermove', pm); addEventListener('pointerup', pu, { once: true }); } } };
  const pm = (e) => move(e.clientY, e);
  const pu = () => {
    removeEventListener('pointermove', pm);
    // a mouse drag must not also click the row it ended on
    if (st.y > 4) {
      const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
      list.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => list.removeEventListener('click', eat, { capture: true }), 0);
    }
    end();
  };
  list.addEventListener('touchstart', ts, { passive: true });
  list.addEventListener('touchmove', tm, { passive: false });
  list.addEventListener('touchend', end);
  list.addEventListener('touchcancel', end);
  list.addEventListener('pointerdown', pd);
  say(w.pull);

  return {
    /** Run onRefresh() with the badge, e.g. from a "Refresh" button. */
    refresh,
    get busy() { return busy; },
    destroy: () => {
      g.killTweensOf(st);
      list.removeEventListener('touchstart', ts);
      list.removeEventListener('touchmove', tm);
      list.removeEventListener('touchend', end);
      list.removeEventListener('touchcancel', end);
      list.removeEventListener('pointerdown', pd);
      removeEventListener('pointermove', pm);
      removeEventListener('pointerup', pu);
      badge.remove();
      list.classList.remove('gk-pull-host', 'gk-pull-host--mouse');
      list.style.removeProperty('--gk-pull-y');
      list.removeAttribute('aria-busy');
    },
  };
};
