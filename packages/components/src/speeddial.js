/* Speed dial: a round floating action button (+) that fans out a few labelled actions. Pressing it turns the
   + a little more than a quarter turn into an ×, and the actions spring out one after another, the nearest
   first, each icon with its label chip sliding in a beat later. Closing folds them back the other way,
   farthest first, quicker. Escape, a click outside, or tabbing away closes it; picking an action closes it
   and gives the focus back to the button. Opened from the keyboard, the focus moves to the nearest action;
   the arrow keys walk along the actions and back to the button. The button has aria-expanded and
   aria-controls; the closed list is hidden, so nobody tabs into actions they cannot see. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = { label: 'Create new', actions: 'Actions' };
let uid = 0;
/** An icon name → its SVG; a string that starts with '<' is used as it is (trusted SVG markup). swipe.js uses it too. */
export const ico = (v) => (!v ? '' : String(v).trim().startsWith('<') ? v : icon(v));

/**
 * const dial = speedDial(el, {
 *   actions: [{ id: 'photo', label: 'Photo', icon: 'image' }, …],   // icon: an icon name or an <svg> string
 *   direction: 'up' | 'down',      // where the actions fan out (down for a button near the top)
 *   side: 'right' | 'left',        // which edge the button sits on; labels point inwards
 *   labels: true,                  // false = icons only (the label still names each button)
 *   fixed: false,                  // true = pinned to the corner of the screen (--gk-sd-x / --gk-sd-y set the gap)
 *   icon: 'plus',                  // the main button's icon (it turns into an ×)
 *   words: { label, actions },     // label names the main button; actions names the list
 *   onSelect(action, dial), onToggle(open, dial),
 * })
 * dial.isOpen · dial.open({ focus }) · dial.close({ focus }) · dial.toggle() · dial.setActions(list) (or dial.setItems(list)) · dial.destroy()
 */
export const speedDial = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  el.__sdial?.destroy();
  const o = { actions: [], direction: 'up', side: 'right', labels: true, fixed: false, icon: 'plus', onSelect: null, onToggle: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const id = `gk-sdial-${++uid}`, down = o.direction === 'down', left = o.side === 'left';
  el.innerHTML = `<div class="gk-sdial${down ? ' gk-sdial--down' : ''}${left ? ' gk-sdial--left' : ''}${o.fixed ? ' gk-sdial--fixed' : ''}${o.labels ? '' : ' gk-sdial--bare'}">`
    + `<button type="button" class="gk-sdial__fab" aria-expanded="false" aria-controls="${id}" aria-label="${esc(W.label)}"><span class="gk-sdial__plus">${ico(o.icon)}</span></button>`
    + `<ul class="gk-sdial__list" id="${id}" aria-label="${esc(W.actions)}" hidden></ul></div>`;
  const root = el.firstElementChild, fab = root.querySelector('.gk-sdial__fab'), plus = root.querySelector('.gk-sdial__plus'), list = root.querySelector('.gk-sdial__list');
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  let actions = [], items = [], open = false, tl = null;

  const render = (list0) => {
    actions = (list0 || []).map((a, i) => ({ id: a.id ?? String(i), ...a }));
    list.innerHTML = actions.map((a, i) => `<li><button type="button" class="gk-sdial__act" data-i="${i}"${o.labels ? '' : ` aria-label="${esc(a.label)}"`}>`
      + `${o.labels ? `<span class="gk-sdial__label">${esc(a.label)}</span>` : ''}<span class="gk-sdial__ic" aria-hidden="true">${ico(a.icon)}</span></button></li>`).join('');
    items = [...list.querySelectorAll('.gk-sdial__act')];
  };
  render(o.actions);

  const parts = (b) => [b.querySelector('.gk-sdial__ic'), b.querySelector('.gk-sdial__label')].filter(Boolean);
  const show = () => {
    tl?.kill();
    list.hidden = false; root.classList.add('gk-is-open');
    if (RM()) { g.set(plus, { rotation: 135 }); g.set(items.flatMap(parts), { clearProps: 'all' }); return; }
    const dy = down ? -16 : 16, sx = left ? -10 : 10;
    tl = g.timeline();
    tl.to(plus, { rotation: 135, duration: 0.45, ease: 'back.out(2.2)' }, 0);
    items.forEach((b, i) => {
      const [ic, lab] = parts(b);
      tl.fromTo(ic, { y: dy, scale: 0.4, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' }, 0.03 + i * 0.055);
      if (lab) tl.fromTo(lab, { x: sx, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'power3.out' }, 0.1 + i * 0.055);
    });
  };
  const hide = () => {
    tl?.kill();
    root.classList.remove('gk-is-open');
    if (RM()) { g.set(plus, { rotation: 0 }); list.hidden = true; return; }
    const dy = down ? -10 : 10;
    tl = g.timeline({ onComplete: () => { list.hidden = true; g.set(items.flatMap(parts), { clearProps: 'all' }); } });
    tl.to(plus, { rotation: 0, duration: 0.35, ease: 'power3.out' }, 0);
    [...items].reverse().forEach((b, i) => tl.to(parts(b), { y: dy, scale: 0.6, opacity: 0, duration: 0.18, ease: 'power2.in' }, i * 0.03));
  };

  const api = {
    el: root,
    get isOpen() { return open; },
    get actions() { return actions; },
    /** Fan the actions out. focus: true moves the focus to the nearest action. */
    open({ focus = false } = {}) {
      if (!open) { open = true; fab.setAttribute('aria-expanded', 'true'); show(); o.onToggle?.(true, api); }
      if (focus) items[0]?.focus();
      return api;
    },
    /** Fold them away. focus: true gives the focus back to the main button. */
    close({ focus = false } = {}) {
      if (open) { open = false; fab.setAttribute('aria-expanded', 'false'); hide(); o.onToggle?.(false, api); }
      if (focus) fab.focus();
      return api;
    },
    toggle() { return open ? api.close() : api.open(); },
    /** New actions (closes first). */
    setActions(list0) { api.close(); tl?.progress(1); render(list0); return api; },
    setItems: (list0) => api.setActions(list0),
    destroy() {
      ac.abort(); tl?.kill(); g.killTweensOf([plus, ...items.flatMap(parts)]);
      delete el.__sdial; el.innerHTML = '';
    },
  };

  on(fab, 'click', (e) => (open ? api.close() : api.open({ focus: e.detail === 0 })));   // detail 0 = Enter / Space
  on(list, 'click', (e) => {
    const b = e.target.closest('.gk-sdial__act'); if (!b) return;
    const a = actions[+b.dataset.i];
    api.close({ focus: true });
    a?.onClick?.(a, api);
    o.onSelect?.(a, api);
  });
  on(root, 'keydown', (e) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); api.close({ focus: true }); return; }
    if (!open || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    const ring = [fab, ...items], i = ring.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const away = down ? 'ArrowDown' : 'ArrowUp', back = down ? 'ArrowUp' : 'ArrowDown';
    let n = i;
    if (e.key === away) n = Math.min(ring.length - 1, i + 1);
    else if (e.key === back) n = Math.max(0, i - 1);
    else if (e.key === 'Home') n = 1;
    else if (e.key === 'End') n = ring.length - 1;
    ring[n]?.focus();
  });
  on(root, 'focusout', (e) => { if (open && e.relatedTarget && !root.contains(e.relatedTarget)) api.close(); });
  on(document, 'pointerdown', (e) => { if (open && !root.contains(e.target)) api.close(); });

  el.__sdial = api;
  return api;
};
