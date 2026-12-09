/* Burger icon: three lines that turn into an ✕. Opening, the top and bottom lines first slide to
   the middle (the middle line shrinks away from both ends at the same time), then they turn in
   opposite directions and meet as a cross with a small springy settle. Closing plays the same
   story backwards: the cross unturns, then the lines spread apart and the middle one grows back.
   The button's aria-expanded (and its label, if you give words) follow. With reduced motion the
   icon swaps at once. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const WORDS = { open: 'Open menu', close: 'Close menu' };

/**
 * burgerIcon({ cls }) → '<span class="gk-burger">…three lines…</span>'
 * Put it inside a button (for example an .gk-iconbtn). The lines use currentColor; size with
 * --gk-burger-w, --gk-burger-h and --gk-burger-t (line thickness) on the icon or any parent.
 */
export const burgerIcon = ({ cls = '' } = {}) => `<span class="gk-burger${cls ? ' ' + cls : ''}" aria-hidden="true"><i></i><i></i><i></i></span>`;

const linesOf = (btn) => [...(btn.querySelector('.gk-burger') || btn).querySelectorAll(':scope > i')].slice(0, 3);

/**
 * burger(button, open, { duration: 0.45, words: { open: 'Open menu', close: 'Close menu' } })
 * Morph the icon in button to ✕ (open = true) or back to ☰ (false); leave open out to toggle.
 * Sets aria-expanded, and aria-label when words are given (or were given to bindBurger).
 * Returns the GSAP timeline.
 */
export const burger = (btn, open, opts = {}) => {
  btn = $$(btn)[0];
  if (!btn) return g.timeline();
  const st = btn.__burger || (btn.__burger = { open: btn.getAttribute('aria-expanded') === 'true', words: null, tl: null });
  if (opts.words) st.words = { ...WORDS, ...opts.words };
  if (open === undefined || open === null) open = !st.open;
  open = !!open;
  const duration = opts.duration ?? st.duration ?? 0.45;
  st.open = open;
  btn.setAttribute('aria-expanded', String(open));
  if (st.words) btn.setAttribute('aria-label', open ? st.words.close : st.words.open);
  btn.classList.toggle('gk-is-open', open);

  const [top, mid, bot] = linesOf(btn);
  st.tl?.kill();
  const tl = g.timeline();
  st.tl = tl;
  if (!top || !bot) return tl;
  // how far the outer lines travel to reach the middle one
  const gap = mid ? mid.offsetTop - top.offsetTop : (bot.offsetTop - top.offsetTop) / 2;
  const outer = [top, bot];
  if (RM() || !duration) {
    g.set(top, { y: open ? gap : 0, rotation: open ? 45 : 0 });
    g.set(bot, { y: open ? -gap : 0, rotation: open ? -45 : 0 });
    if (mid) g.set(mid, { scaleX: open ? 0 : 1, opacity: open ? 0 : 1 });
    return tl;
  }
  const a = duration * 0.4, b = duration * 0.6;
  if (open) {
    tl.to(top, { y: gap, rotation: 0, duration: a, ease: 'power2.in' }, 0)
      .to(bot, { y: -gap, rotation: 0, duration: a, ease: 'power2.in' }, 0)
      .to(top, { rotation: 45, duration: b, ease: 'back.out(2.2)' }, a)
      .to(bot, { rotation: -45, duration: b, ease: 'back.out(2.2)' }, a);
    if (mid) tl.to(mid, { scaleX: 0, opacity: 0, duration: a, ease: 'power2.in' }, 0);
  } else {
    tl.to(outer, { rotation: 0, duration: a, ease: 'power2.inOut' }, 0)
      .to(top, { y: 0, duration: b, ease: 'back.out(2)' }, a)
      .to(bot, { y: 0, duration: b, ease: 'back.out(2)' }, a);
    if (mid) tl.to(mid, { scaleX: 1, opacity: 1, duration: b, ease: 'power3.out' }, a);
  }
  return tl;
};

/**
 * const menu = bindBurger(button, {
 *   onToggle(open, button) {},   // show / hide your menu here
 *   open: false,                 // start open?
 *   duration: 0.45,
 *   words: { open: 'Open menu', close: 'Close menu' },   // the button's label; false = leave it alone
 *   controls: 'main-menu',       // id of the menu: sets aria-controls
 *   escape: true,                // Escape closes it and puts focus back on the button
 * })
 * menu.open · menu.set(open) · menu.toggle() · menu.destroy()
 */
export const bindBurger = (btn, opts = {}) => {
  btn = $$(btn)[0];
  if (!btn) return null;
  btn.__burgerApi?.destroy();
  const o = { onToggle: null, open: false, duration: 0.45, words: WORDS, controls: '', escape: true, ...opts };
  if (o.words === undefined || o.words === true) o.words = WORDS;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const label0 = btn.getAttribute('aria-label');
  btn.__burger = { open: !!o.open, words: o.words ? { ...WORDS, ...o.words } : null, tl: null, duration: o.duration };
  const added = !btn.querySelector('.gk-burger');
  if (added) btn.insertAdjacentHTML('afterbegin', burgerIcon());
  if (o.controls) btn.setAttribute('aria-controls', o.controls);
  burger(btn, !!o.open, { duration: 0 });

  const api = {
    el: btn,
    get open() { return !!btn.__burger?.open; },
    set(open, { silent = false } = {}) {
      open = !!open;
      if (open === api.open) return api;
      burger(btn, open);
      if (!silent) o.onToggle?.(open, btn);
      return api;
    },
    toggle() { return api.set(!api.open); },
    destroy() {
      ac.abort(); btn.__burger?.tl?.kill();
      g.set(linesOf(btn), { clearProps: 'all' });
      if (added) btn.querySelector('.gk-burger')?.remove();
      btn.classList.remove('gk-is-open');
      if (o.words) { if (label0 === null) btn.removeAttribute('aria-label'); else btn.setAttribute('aria-label', label0); }
      delete btn.__burger; delete btn.__burgerApi;
    },
  };
  on(btn, 'click', () => api.toggle());
  if (o.escape) {
    on(document, 'keydown', (e) => {
      if (e.key !== 'Escape' || !api.open || e.defaultPrevented) return;
      api.set(false); btn.focus();
    });
  }
  btn.__burgerApi = api;
  return api;
};
