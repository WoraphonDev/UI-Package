/* Split button: one main action joined to a small ▾ part that opens a menu of related actions, e.g.
   "Save" ▾ → "Save as draft", "Save and send". The two halves are real buttons in one group and look like a
   single pill with a thin divider. The ▾ turns over while the menu is open; the menu is the kit's menu()
   (items slide in, arrow keys, Esc), opened under the button's right edge. With remember the main half takes
   the label of the last action picked from the menu (its text rolls over and the button eases to its new
   width) so the next press repeats it; the original action then shows at the top of the menu to go back, and
   the current one has a tick. Keyboard: Enter / Space / ↓ on the ▾ opens the menu on its first item (↑ on its
   last), ↑ ↓ Home End move, Esc or Tab closes it and the focus comes back to the ▾. With reduced motion the
   text just swaps. splitBtn() writes the HTML; splitButton() wires one (or builds it inside an empty element). */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '@gecko-ui-kit/components';
import { menu } from '../index.js';

const WORDS = localized('splitButton', { more: 'More actions', group: '' });
const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m7 10 5 5 5-5"/></svg>';
let uid = 0;

/**
 * splitBtn({ label, icon, variant, size, block, words, cls, attrs }) → HTML string
 * label: the main action ('Save'). icon: an icon name before it. variant: '' | 'primary' | 'dark' | 'ghost'.
 * size: '' | 'sm' | 'lg'. words: { more (the ▾'s name), group (the group's name; default the label) }.
 */
export const splitBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const label = opts.label ?? '';
  const mod = `${opts.variant ? ` gk-btn--${esc(opts.variant)}` : ''}${opts.size ? ` gk-btn--${esc(opts.size)}` : ''}`;
  return `<div class="gk-splitbtn${opts.variant ? ` gk-splitbtn--${esc(opts.variant)}` : ''}${opts.block ? ' gk-splitbtn--block' : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}" role="group" aria-label="${esc(W.group || label)}"${opts.attrs ? ' ' + opts.attrs : ''}>`
    + `<button type="button" class="gk-btn${mod} gk-splitbtn__main">${opts.icon ? `<span class="gk-splitbtn__icon">${icon(opts.icon)}</span>` : ''}<span class="gk-splitbtn__label"><span>${esc(label)}</span></span></button>`
    + `<button type="button" class="gk-btn${mod} gk-splitbtn__more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(W.more)}">${CHEV}</button>`
    + '</div>';
};

/**
 * const s = splitButton(el, {
 *   label: 'Save', id: 'save', icon: '',          // the main action (id is what onClick gets back)
 *   items: [{ id: 'draft', label: 'Save as draft', icon: 'edit' }, '-', { id: 'delete', label: 'Delete', icon: 'trash', danger: true }],
 *                                                 // '-' = a line; { label, section: true } = a small heading
 *   variant: 'primary', size: '', block: false,   // when it builds the button
 *   remember: false,          // the main half takes the label (and icon) of the last action picked
 *   value: null,              // with remember: the id of the action the main half does now (null = the main one)
 *   align: 'end',             // the menu lines up with the right ('end') or left ('start') edge
 *   words: { more, group },
 *   onClick(action, s),       // the main half was pressed; action = { id, label, icon } it does now
 *   onSelect(item, s),        // an action was picked from the menu
 *   onChange(id, item, s),    // with remember: the main half now does another action
 *   onOpen(menuEl, s), onClose(s),
 * })
 * s.value · s.set(id) · s.open() · s.close() · s.isOpen · s.update(opts) · s.el · s.main · s.toggle · s.destroy()
 *
 * el is a .gk-splitbtn from splitBtn() or an empty element to build one in.
 */
export const splitButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__split) { el.__split.update(opts); return el.__split; }
  let root = el, built = false;
  if (!el.matches('.gk-splitbtn')) { el.innerHTML = splitBtn(opts); root = el.firstElementChild; built = true; }
  const main = root.querySelector('.gk-splitbtn__main'), more = root.querySelector('.gk-splitbtn__more');
  const o = { id: 'main', label: main.querySelector('.gk-splitbtn__label')?.textContent || '', icon: '', items: [], remember: false, value: null, align: 'end',
    words: null, onClick: null, onSelect: null, onChange: null, onOpen: null, onClose: null, ...opts };
  const W = () => ({ ...WORDS, ...o.words });
  const ac = new AbortController();
  let current = null, layer = null;
  const menuId = `gk-splitbtn-${++uid}`;

  const base = () => ({ id: o.id, label: o.label, icon: o.icon || '' });
  const actions = () => (o.items || []).filter((it) => it && it !== '-' && !it.section);
  const find = (id) => (id == null || id === o.id ? null : actions().find((it) => it.id === id) || null);
  const doing = () => (o.remember && current ? current : base());

  /* the label rolls to the new words and the button eases to its new width */
  const relabel = (animate) => {
    const a = doing(), box = main.querySelector('.gk-splitbtn__label');
    let ico = main.querySelector('.gk-splitbtn__icon');
    if (a.icon) {
      if (!ico) { ico = document.createElement('span'); ico.className = 'gk-splitbtn__icon'; main.prepend(ico); }
      if (ico.dataset.icon !== a.icon) { ico.innerHTML = icon(a.icon); ico.dataset.icon = a.icon; if (animate && !RM()) g.fromTo(ico, { scale: 0.5, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.4)', clearProps: 'transform' }); }
    } else if (ico) ico.remove();
    const old = box.lastElementChild;
    if (old && old.textContent === a.label) return;
    if (!animate || RM() || !old) { box.innerHTML = `<span>${esc(a.label)}</span>`; return; }
    const w0 = main.offsetWidth;
    [...box.children].slice(0, -1).forEach((x) => { g.killTweensOf(x); x.remove(); });
    const next = document.createElement('span'); next.textContent = a.label;
    old.classList.add('gk-splitbtn__old');
    box.append(next);
    const w1 = main.offsetWidth;
    g.killTweensOf(main, 'width');
    g.fromTo(main, { width: w0 }, { width: w1, duration: 0.38, ease: 'power3.out', clearProps: 'width' });
    g.to(old, { yPercent: -110, opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: () => old.remove() });
    g.fromTo(next, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, delay: 0.06, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  };
  const remember = (item, animate = true) => {
    const next = item && item.id !== o.id ? item : null;
    if ((next?.id ?? null) === (current?.id ?? null)) return false;
    current = next;
    relabel(animate);
    return true;
  };

  const close = () => { layer?.close(); };
  const open = (focusLast = false) => {
    if (layer && !layer.closing) return api;
    const list = actions(), cur = doing();
    const items = [];
    let curAt = -1;
    if (o.remember && current) items.push({ ...base(), run: () => pick(base()) }, '-');
    (o.items || []).forEach((it) => {
      if (it === '-') items.push('-');
      else if (it && it.section) items.push({ label: it.label });
      else if (it) { if (o.remember && current && it.id === cur.id) curAt = items.length; items.push({ icon: it.icon, label: it.label, danger: it.danger, kbd: it.kbd, run: () => pick(it) }); }
    });
    while (items[items.length - 1] === '-') items.pop();
    if (!list.length && !(o.remember && current)) return api;
    let picked = false;
    const pick = (it) => { picked = true; choose(it); };
    layer = menu(more, items, {
      align: o.align === 'start' ? 'start' : 'end', label: W().more, className: 'gk-pop--split',
      onMount: (pop, shut) => {
        pop.setAttribute('role', 'menu'); pop.id = menuId; pop.setAttribute('aria-label', W().more);
        more.setAttribute('aria-controls', menuId);
        const btns = $$('.gk-menu__item', pop);
        btns.forEach((x) => {
          x.setAttribute('role', 'menuitem'); x.tabIndex = -1;
          if (+x.dataset.i === curAt) { x.classList.add('gk-is-current'); x.setAttribute('aria-current', 'true'); x.insertAdjacentHTML('beforeend', `<span class="gk-splitbtn__tick">${icon('check')}</span>`); }
        });
        $$('hr', pop).forEach((h) => h.setAttribute('role', 'separator'));
        $$('.gk-menu__label', pop).forEach((h) => h.setAttribute('role', 'presentation'));
        if (focusLast) requestAnimationFrame(() => btns[btns.length - 1]?.focus({ preventScroll: true }));   // after popover() focused the first
        pop.addEventListener('keydown', (e) => {
          if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); btns[e.key === 'Home' ? 0 : btns.length - 1]?.focus(); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); more.focus({ preventScroll: true }); }
          else if (e.key === 'Tab') { e.preventDefault(); shut(); more.focus({ preventScroll: true }); }
        });
        root.classList.add('gk-is-open');
        api.opts.onOpen?.(pop, api);
      },
      onClose: () => {
        root.classList.remove('gk-is-open');
        more.removeAttribute('aria-controls');
        const f = document.activeElement;
        if (picked || !f || f === document.body) more.focus({ preventScroll: true });
        layer = null;
        api.opts.onClose?.(api);
      },
    });
    root.classList.add('gk-is-open');
    return api;
  };
  const choose = (it) => {
    const item = it.id === o.id ? base() : (actions().find((a) => a.id === it.id) || it);
    if (o.remember && remember(item)) api.opts.onChange?.(current ? current.id : null, item, api);
    if (item.id !== o.id || !o.remember) api.opts.onSelect?.(item, api);
    else api.opts.onClick?.(item, api);
  };

  main.addEventListener('click', () => {
    if (!RM()) g.fromTo(main.querySelector('.gk-splitbtn__label'), { scale: 0.94 }, { scale: 1, duration: 0.35, ease: 'back.out(3)', clearProps: 'transform' });
    api.opts.onClick?.(doing(), api);
  }, { signal: ac.signal });
  more.addEventListener('click', () => { if (layer && !layer.closing) close(); else open(); }, { signal: ac.signal });
  more.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!layer || layer.closing) open(e.key === 'ArrowUp'); }
  }, { signal: ac.signal });

  const api = {
    get el() { return root; },
    main, toggle: more, opts: o,
    get value() { return current ? current.id : null; },
    get isOpen() { return !!(layer && !layer.closing); },
    /** Make the main half do this action (with remember). null = the main one. No onChange. */
    set(id, { animate = true } = {}) { remember(find(id), animate); return api; },
    open: () => open(), close: () => { close(); return api; },
    /** New options: label / icon / items / variant / size / block / words / remember / value / callbacks. */
    update(next = {}) {
      Object.assign(o, next);
      if (next.variant !== undefined || next.size !== undefined) {
        [main, more].forEach((x) => { x.className = x.className.replace(/\s*gk-btn--(primary|dark|ghost|danger|sm|lg)\b/g, ''); if (o.variant) x.classList.add(`gk-btn--${o.variant}`); if (o.size) x.classList.add(`gk-btn--${o.size}`); });
        root.className = root.className.replace(/\s*gk-splitbtn--(primary|dark|ghost|danger)\b/g, '');
        if (o.variant) root.classList.add(`gk-splitbtn--${o.variant}`);
      }
      if ('block' in next) root.classList.toggle('gk-splitbtn--block', !!o.block);
      if (next.words) { more.setAttribute('aria-label', W().more); }
      if (next.words || next.label != null) root.setAttribute('aria-label', W().group || o.label);
      if (next.value !== undefined) remember(find(next.value), false);
      else if (current && !actions().some((a) => a.id === current.id)) remember(null, false);
      relabel(false);
      return api;
    },
    destroy() {
      ac.abort(); layer?.close(); layer = null;
      g.killTweensOf([main, ...main.querySelectorAll('*')]);
      root.classList.remove('gk-is-open');
      delete root.__split;
      if (built) { delete el.__split; el.innerHTML = ''; }
    },
  };
  root.__split = api;
  if (built) el.__split = api;
  if (o.remember && o.value != null) remember(find(o.value), false);
  if (!main.querySelector('.gk-splitbtn__label span')) relabel(false);
  return api;
};
