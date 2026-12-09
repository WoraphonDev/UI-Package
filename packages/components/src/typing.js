/* Typing indicator: three dots that bounce one after another in a small chat bubble, to say the
   other side is writing. Optional text beside it — “Pim is typing…”, “Pim and Mali are typing…”,
   “Several people are typing…” — in any language through words. show() pops the bubble up from
   its tail corner with a little overshoot and the text slides in after it; hide() shrinks it away,
   and the row it sat in closes up so a chat does not keep an empty gap. The dots bounce with CSS,
   so they keep going while the page is busy. Screen readers hear the same text once from a polite
   role="status". With reduced motion the dots only fade in turn and show / hide is a soft fade. */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('typing', {
  anon: 'Typing…',                                  // no name given
  one: (name) => `${name} is typing…`,
  two: (a, b) => `${a} and ${b} are typing…`,
  many: () => 'Several people are typing…',         // three or more (gets the names array)
});

/**
 * const t = typing(el, {
 *   names: [],              // who is typing: 'Pim' or ['Pim', 'Mali'] (empty = no name)
 *   text: true,             // show the text beside the bubble (screen readers hear it either way)
 *   bubble: true,           // false: only the dots, for inside a list row or a button
 *   size: '' | 'sm' | 'lg',
 *   tone: 'muted' | 'accent' | 'ink',   // colour of the dots
 *   collapse: true,         // the row closes up when hidden (and opens when shown)
 *   visible: false,         // start shown
 *   words: { anon, one, two, many },
 * })
 * t.show(names?) · t.hide() · t.toggle(on?) · t.set(names) (change who, while shown or not)
 * t.visible · t.text · t.root (also t.el) · t.destroy()
 */
export const typing = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { names: [], text: true, bubble: true, size: '', tone: 'muted', collapse: true, visible: false, words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const list = (v) => (v == null || v === '' ? [] : (Array.isArray(v) ? v : [v]).map(String).filter(Boolean));
  let names = list(o.names), on = false, dead = false;
  const words = () => (names.length === 0 ? W.anon : names.length === 1 ? W.one(names[0]) : names.length === 2 ? W.two(names[0], names[1]) : W.many(names));

  const cls = ['gk-typing', o.bubble ? '' : 'gk-typing--bare', o.size ? `gk-typing--${o.size}` : '', o.tone && o.tone !== 'muted' ? `gk-typing--${o.tone}` : '', RM() ? 'gk-typing--still' : ''].filter(Boolean).join(' ');
  el.innerHTML = `<div class="${esc(cls)}" hidden><span class="gk-typing__bubble" aria-hidden="true"><i></i><i></i><i></i></span>`
    + `${o.text ? '<span class="gk-typing__text" aria-hidden="true"></span>' : ''}</div><span class="gk-typing__sr" role="status" aria-live="polite"></span>`;
  const root = el.firstElementChild, bubble = root.querySelector('.gk-typing__bubble'), textEl = root.querySelector('.gk-typing__text'), live = el.querySelector('.gk-typing__sr');
  const paint = () => {
    const t = words();
    if (textEl) textEl.textContent = t;
    if (on) { live.textContent = ''; requestAnimationFrame(() => { if (!dead && on) live.textContent = t; }); }
  };

  const show = (who) => {
    if (who !== undefined) names = list(who);
    if (dead) return api;
    const was = on;
    on = true; paint();
    if (was) return api;
    g.killTweensOf([root, bubble, textEl].filter(Boolean));
    root.hidden = false;
    if (RM()) { g.set([root, bubble, textEl].filter(Boolean), { clearProps: 'all' }); g.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none', clearProps: 'opacity' }); return api; }
    if (o.collapse) g.fromTo(root, { height: 0 }, { height: root.scrollHeight, duration: 0.3, ease: 'power2.out', clearProps: 'height' });
    g.fromTo(bubble, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.6)', clearProps: 'transform,opacity' });
    if (textEl) g.fromTo(textEl, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.35, delay: 0.12, ease: 'power3.out', clearProps: 'transform,opacity' });
    return api;
  };
  const hide = () => {
    if (!on || dead) return api;
    on = false;
    live.textContent = '';
    const done = () => { if (!on) { root.hidden = true; g.set([root, bubble, textEl].filter(Boolean), { clearProps: 'all' }); } };
    g.killTweensOf([root, bubble, textEl].filter(Boolean));
    if (RM()) { g.to(root, { opacity: 0, duration: 0.2, ease: 'none', onComplete: done }); return api; }
    if (textEl) g.to(textEl, { opacity: 0, duration: 0.15, ease: 'power1.in' });
    g.to(bubble, { scale: 0.6, opacity: 0, duration: 0.22, ease: 'power2.in' });
    if (o.collapse) g.to(root, { height: 0, duration: 0.25, delay: 0.12, ease: 'power2.inOut', onComplete: done });
    else g.delayedCall(0.22, done);
    return api;
  };

  paint();
  if (o.visible) { on = true; root.hidden = false; paint(); }

  const api = {
    root, el: root,
    get visible() { return on; },
    get text() { return words(); },
    show, hide,
    toggle(v = !on) { return v ? show() : hide(); },
    set(who) { names = list(who); paint(); return api; },
    destroy() { dead = true; g.killTweensOf([root, bubble, textEl].filter(Boolean)); el.innerHTML = ''; },
  };
  return own(el, api);
};
