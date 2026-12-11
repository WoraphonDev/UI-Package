/* @gecko-ui-kit/overlays — popover, menu, modal, drawer, toast, tooltip, command palette, lightbox.
   Every overlay goes into one layer host (created on demand) and is tracked in `stack`,
   so Esc / closeTop() always closes the newest one. */
import { icon } from '@gecko-ui-kit/icons';
import * as M from '@gecko-ui-kit/motion';
import { g, D, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { bindAll, animateBits, empty, esc, enhance, htmlIn, raw } from '@gecko-ui-kit/components';

import { stack, lockScroll, host, trapTab } from './src/layers.js';

export { stack };
export const config = { mobile: 760 };
/* built-in words; setLocale() / addWords() from @gecko-ui-kit/motion change them (keys: modal, drawer, confirm, toast, palette) */
const MODAL = localized('modal', { close: 'Close' });
const DRAWER = localized('drawer', { close: 'Close' });
const CONFIRM = localized('confirm', { title: 'Are you sure?', ok: 'Confirm', cancel: 'Cancel' });
const TOAST = localized('toast', { undo: 'Undo', undone: 'Undone' });
const PALETTE = localized('palette', { placeholder: 'Search…', emptyTitle: 'Nothing found', emptyBody: 'Try another word.' });
const isMobile = () => innerWidth <= config.mobile;
const focusFirst = (el) => { const f = el.querySelector('[data-autofocus], input, button, [href], select, textarea'); f?.focus({ preventScroll: true }); };
const remove = (layer) => { const i = stack.indexOf(layer); if (i > -1) stack.splice(i, 1); lockScroll(); };

/* ---------------- popover ---------------- */
/** popover(anchorEl, html | (close) => html | element, { align: 'start'|'center'|'end', className, label, bind, onMount(el, close), onClose(el) })
    html may also be a DOM element (it is moved inside); bind: false leaves its controls alone (no bindAll);
    onClose runs once the popover is gone.
    One popover at a time, except inside one: a popover opened from a control inside another (a dropdown in a filter
    pop-over) stacks on top of it. Clicks in the inner one do not close the outer one; closing the outer one closes both. */
const popUnder = (l, top) => { for (let p = l; p; p = p.parent) if (p === top) return true; return false; };
export function popover(anchor, html, { align = 'start', className = '', label = '', bind = true, onMount, onClose } = {}) {
  const parent = [...stack].reverse().find((l) => l.kind === 'pop' && !l.closing && l.el.contains(anchor)) || null;
  [...stack].reverse().forEach((l) => l.kind === 'pop' && !popUnder(parent, l) && l.close());
  const el = document.createElement('div');
  el.className = `gk-pop ${className}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label);
  host().appendChild(el);
  const layer = { kind: 'pop', el, anchor, parent, close: () => close() };
  const content = typeof html === 'function' ? html(() => close()) : html;
  if (content instanceof Node) el.append(content); else el.innerHTML = htmlIn(content);
  const a = anchor.getBoundingClientRect(), r = el.getBoundingClientRect();
  let left = align === 'end' ? a.right - r.width : align === 'center' ? a.left + a.width / 2 - r.width / 2 : a.left;
  left = Math.max(8, Math.min(left, innerWidth - r.width - 8));
  let top = a.bottom + 8, up = false;
  if (top + r.height > innerHeight - 8 && a.top - r.height - 8 > 10) { top = a.top - r.height - 8; up = true; }
  Object.assign(el.style, { left: left + 'px', top: top + 'px' });
  M.popIn(el, `${a.left + a.width / 2 - left}px ${up ? '100%' : '0%'}`);
  anchor.setAttribute('aria-expanded', 'true');
  const out = (e) => { if (!el.contains(e.target) && !anchor.contains(e.target) && !stack.some((l) => l !== layer && popUnder(l, layer) && l.el.contains(e.target))) close(); };
  setTimeout(() => { if (!layer.closing) document.addEventListener('pointerdown', out); }, 0);
  addEventListener('resize', close, { once: true });
  function close() {
    if (layer.closing) return; layer.closing = true;
    stack.filter((l) => l.parent === layer).forEach((l) => l.close());
    document.removeEventListener('pointerdown', out); removeEventListener('resize', close); anchor.setAttribute('aria-expanded', 'false');
    remove(layer); M.popOut(el, () => { el.remove(); onClose?.(el); });
  }
  stack.push(layer); if (bind) bindAll(el); onMount?.(el, close); focusFirst(el);
  return layer;
}

/* ---------------- menu ---------------- */
/** menu(anchor, [{ label:'Section' }, { icon, label, kbd, run }, '-', …], { align }) */
export function menu(anchor, items, opts = {}) {
  return popover(anchor, () => raw(`<div class="gk-menu">${items.map((it, i) => it === '-' ? '<hr>' : it.label && !it.run ? `<div class="gk-menu__label">${esc(it.label)}</div>` : `<button type="button" class="gk-menu__item${it.danger ? ' gk-is-danger' : ''}" data-i="${i}">${it.icon ? icon(it.icon) : ''}<span>${esc(it.label)}</span>${it.kbd ? `<kbd>${it.kbd}</kbd>` : ''}</button>`).join('')}</div>`),
    { ...opts, className: 'gk-pop--menu ' + (opts.className || ''), onMount: (el, close) => {
      M.slide(el.querySelectorAll('.gk-menu__item'), { x: -6, y: 0, stagger: 0.025, delay: 0.04 });
      el.addEventListener('click', (e) => { const b = e.target.closest('.gk-menu__item'); if (!b) return; close(); setTimeout(() => items[+b.dataset.i].run?.(anchor), 120); });
      el.addEventListener('keydown', (e) => {
        const all = $$('.gk-menu__item', el), i = all.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length]?.focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length]?.focus(); }
      });
      opts.onMount?.(el, close);
    } });
}

/* ---------------- dropdown ---------------- */
/**
 * dropdown(selectEl, { size: 'sm' }) — turns a native <select> into an animated dropdown.
 * The <select> stays in the page (hidden) and keeps the value, so forms, labels and
 * 'change' / 'input' listeners keep working. The list pops out of the button, the options
 * slide in, a stretchy highlight follows the mouse and the arrow keys, and the chosen
 * text rolls into the button. Returns { button, open, close, sync }.
 * The button follows the <select> on its own: setting select.value or select.selectedIndex from code, a form
 * reset, and new or removed options all show at once (sync() is still there for option.selected = …).
 * dropdowns(root) upgrades every <select> inside root (add data-native to skip one).
 */
export function dropdown(sel, { size = '' } = {}) {
  if (!sel || sel.tagName !== 'SELECT' || sel.multiple) return null;
  if (sel.__dd) return sel.__dd;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `gk-dd${size === 'sm' || sel.classList.contains('gk-input--sm') ? ' gk-dd--sm' : ''}`;
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `<span class="gk-dd__val"></span>${icon('down')}`;
  sel.classList.add('gk-dd__native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  sel.after(btn);
  const val = btn.firstElementChild;
  const label = () => sel.getAttribute('aria-label') || sel.labels?.[0]?.querySelector('span')?.textContent?.trim() || sel.labels?.[0]?.textContent?.trim() || '';
  let last = sel.selectedIndex, layer = null;

  const sync = (anim = false) => {
    const o = sel.selectedOptions[0], t = o?.textContent ?? '';
    btn.disabled = sel.disabled;
    btn.setAttribute('aria-label', [label(), t].filter(Boolean).join(': '));
    const i = sel.selectedIndex, dir = i >= last ? 1 : -1; last = i;
    if (val.dataset.t === t && val.firstElementChild) return;
    val.dataset.t = t;
    const nu = document.createElement('span'); nu.textContent = t;
    // every text still showing rolls out, also one that is still rolling in (a value set again straight away)
    const olds = [...val.children].filter((x) => !x.classList.contains('gk-is-out'));
    if (!anim || !olds.length || RM()) { val.replaceChildren(nu); return; }
    val.appendChild(nu);
    olds.forEach((old) => { old.classList.add('gk-is-out'); g.to(old, { yPercent: -100 * dir, opacity: 0, duration: 0.28, ease: 'power2.in', overwrite: true, onComplete: () => old.remove() }); });
    g.fromTo(nu, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform,opacity' });
  };

  const rowsHTML = () => {
    const opt = (o) => `<button type="button" class="gk-dd__opt" role="option" data-i="${o.index}" aria-selected="${o.selected}"${o.disabled ? ' disabled' : ''}${o.selected ? ' data-autofocus' : ''} tabindex="-1">${o.dataset.icon ? icon(o.dataset.icon) : ''}<span>${esc(o.textContent)}</span>${icon('check', 'gk-dd__tick')}</button>`;
    return [...sel.children].map((c) => c.tagName === 'OPTGROUP'
      ? `<div class="gk-dd__group">${esc(c.label)}</div>${[...c.children].map(opt).join('')}`
      : opt(c)).join('');
  };

  const pick = (row, close) => {
    const i = +row.dataset.i; close(); btn.focus({ preventScroll: true });
    if (i === sel.selectedIndex) return;
    sel.selectedIndex = i;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const open = () => {
    if (sel.disabled || (layer && !layer.closing)) return;
    const w = btn.offsetWidth;
    layer = popover(btn, raw(`<div class="gk-dd__list" role="listbox" aria-label="${esc(label())}"><div class="gk-dd__in"${styleAttr(`min-width:${Math.max(120, w - 14)}px`)}><span class="gk-dd__sel"></span>${rowsHTML()}</div></div>`), {
      className: 'gk-pop--dd', label: label(),
      onMount: (el, close) => {
        const list = el.querySelector('.gk-dd__list'), ind = el.querySelector('.gk-dd__sel');
        const rows = $$('.gk-dd__opt', el).filter((r) => !r.disabled);
        let idx = Math.max(0, rows.findIndex((r) => r.getAttribute('aria-selected') === 'true'));
        const mark = (i, anim = true, focus = true) => {
          idx = Math.max(0, Math.min(rows.length - 1, i));
          rows.forEach((r, j) => r.classList.toggle('gk-is-on', j === idx));
          M.indicator(ind, rows[idx], { animate: anim, radius: 9 });
          if (focus) rows[idx]?.focus({ preventScroll: true });
          const r = rows[idx]; if (r) { const top = r.offsetTop, bot = top + r.offsetHeight; if (top < list.scrollTop) list.scrollTop = top - 4; else if (bot > list.scrollTop + list.clientHeight) list.scrollTop = bot - list.clientHeight + 4; }
        };
        mark(idx, false, false);
        if (!RM()) g.fromTo(ind, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.1 });
        M.slide(el.querySelectorAll('.gk-dd__opt, .gk-dd__group'), { x: 0, y: 6, stagger: 0.018, delay: 0.03 });
        el.addEventListener('pointermove', (e) => { const r = e.target.closest('.gk-dd__opt'); const i = rows.indexOf(r); if (i > -1 && i !== idx) mark(i); });
        el.addEventListener('click', (e) => { const r = e.target.closest('.gk-dd__opt'); if (r && !r.disabled) pick(r, close); });
        let typed = '', typedAt = 0;
        el.addEventListener('keydown', (e) => {
          const k = e.key;
          if (k === 'ArrowDown') { e.preventDefault(); mark(idx + 1); }
          else if (k === 'ArrowUp') { e.preventDefault(); mark(idx - 1); }
          else if (k === 'Home' || k === 'PageUp') { e.preventDefault(); mark(0); }
          else if (k === 'End' || k === 'PageDown') { e.preventDefault(); mark(rows.length - 1); }
          else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (rows[idx]) pick(rows[idx], close); }
          else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); btn.focus({ preventScroll: true }); }
          else if (k === 'Tab') close();
          else if (k.length === 1 && /\S/.test(k)) {
            const now = Date.now(); typed = (now - typedAt > 700 ? '' : typed) + k.toLowerCase(); typedAt = now;
            const from = typed.length === 1 ? idx + 1 : idx;
            const hit = [...rows.slice(from), ...rows.slice(0, from)].find((r) => r.textContent.trim().toLowerCase().startsWith(typed));
            if (hit) mark(rows.indexOf(hit));
          }
        });
      },
    });
  };

  btn.addEventListener('click', () => (layer && !layer.closing ? layer.close() : open()));
  btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  sel.addEventListener('focus', () => btn.focus());
  sel.addEventListener('change', () => sync(true));
  // code that sets select.value / selectedIndex itself: the button shows it too (no 'change' event fires for that)
  for (const k of ['value', 'selectedIndex']) {
    const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, k);
    Object.defineProperty(sel, k, { configurable: true, get: d.get, set(v) { d.set.call(this, v); sync(true); } });
  }
  sel.form?.addEventListener('reset', () => setTimeout(sync));
  // options added, removed or relabelled, or the select turned on / off
  new MutationObserver(() => sync()).observe(sel, { childList: true, subtree: true, characterData: true, attributes: true });
  sync(false);
  return (sel.__dd = { button: btn, open, close: () => layer?.close(), sync: () => sync(true) });
}
export const dropdowns = (root = document, opts) => {
  const list = root.matches?.('select') ? [root] : [...root.querySelectorAll('select:not([data-native]):not([multiple])')];
  return list.map((s) => dropdown(s, opts));
};
// any bindAll(root) from @gecko-ui-kit/components now upgrades the <select>s inside root too
enhance((root) => dropdowns(root));

/* ---------------- scrim layers ---------------- */
/* (the Tab trap, trapTab, lives in src/layers.js) */
function scrimLayer(kind, build) {
  const scrim = document.createElement('div'); scrim.className = 'gk-scrim';
  const el = document.createElement('div');
  host().append(scrim, el);
  // remember what had focus, so closing gives it back (see closer)
  const layer = { kind, el, scrim, lock: true, opener: document.activeElement };
  stack.push(layer); lockScroll();
  trapTab(el);
  build(el, layer);
  // nothing inside took focus (no control in the body): hold it on the layer itself, so Tab starts inside
  if (!el.contains(document.activeElement)) { if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.focus({ preventScroll: true }); }
  scrim.addEventListener('click', () => layer.close());
  return layer;
}
const closer = (layer, el, out) => () => {
  if (layer.closing) return; layer.closing = true; remove(layer);
  const done = () => {
    el.remove(); layer.scrim.remove();
    // back to the button that opened it, unless focus has already moved somewhere else on purpose
    const at = document.activeElement, back = layer.opener;
    if (back?.isConnected && back !== document.body && (!at || at === document.body || !at.isConnected)) back.focus({ preventScroll: true });
    layer.onClose?.();
  };
  if (RM()) return done();
  g.to(layer.scrim, { opacity: 0, duration: 0.22 });
  g.to(el, { ...out(), onComplete: done });
};

/** modal({ title, sub, body, foot, anchor, size: 'sm'|'lg', words: { close }, onMount(el, close), onClose }) — zooms out of the anchor; bottom sheet on mobile.
    title, sub, body and foot are HTML: put user text through esc() or html`` from @gecko-ui-kit/components. */
export function modal({ title, sub = '', body = '', foot = '', anchor, size = '', words = {}, onMount, onClose } = {}) {
  return scrimLayer('modal', (el, layer) => {
    layer.onClose = onClose;
    el.className = `gk-modal ${size ? 'gk-modal--' + size : ''}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="gk-modal__head"><div><h3>${htmlIn(title)}</h3>${sub ? `<p>${htmlIn(sub)}</p>` : ''}</div><button type="button" class="gk-iconbtn gk-iconbtn--sm" data-close aria-label="${esc(words.close ?? MODAL.close)}">${icon('close')}</button></div><div class="gk-modal__body">${htmlIn(body)}</div>${foot ? `<div class="gk-modal__foot">${htmlIn(foot)}</div>` : ''}`;
    el.setAttribute('aria-label', el.querySelector('h3').textContent.trim());   // the words, not the markup ("O&#39;Neil" reads O'Neil)
    M.fadeIn(layer.scrim);
    if (isMobile()) g.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: D(0.55), ease: 'expo.out', clearProps: 'transform' });
    else M.zoomFrom(el, anchor);
    layer.close = closer(layer, el, () => (isMobile() ? { yPercent: 100, duration: 0.3, ease: 'power3.in' } : { scale: 0.94, opacity: 0, duration: 0.2, ease: 'power2.in' }));
    el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) layer.close(); });
    bindAll(el); animateBits(el); focusFirst(el.querySelector('.gk-modal__body') || el);
    onMount?.(el, layer.close);
  });
}

/** confirm({ title, body, ok: 'Delete', danger: true, anchor }) → Promise<boolean>. title and body are HTML; ok and cancel are text. */
export const confirm = ({ title = CONFIRM.title, body = '', ok = CONFIRM.ok, cancel = CONFIRM.cancel, danger = false, anchor } = {}) => new Promise((res) => {
  let answered = false;
  modal({ title, size: 'sm', anchor, body: body ? raw(`<p class="gk-muted">${htmlIn(body)}</p>`) : '',
    foot: raw(`<button type="button" class="gk-btn" data-close>${esc(cancel)}</button><button type="button" class="gk-btn ${danger ? 'gk-btn--danger' : 'gk-btn--primary'}" data-ok>${esc(ok)}</button>`),
    onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { answered = true; res(true); close(); }),
    onClose: () => { if (!answered) res(false); } });
});

/** reader({ title, sub, body, footer, progress, anchor, words: { close }, onMount(body, close), onClose }) → { close, el }
    A long document to read (privacy policy, terms, a shop's rules): wider than a modal (800px), the head stays at the top
    with a thin line under it once the text has scrolled, the text scrolls inside with room under its last line, and
    footer (HTML, optional) stays at the bottom over a line: a link on the start side, a button on the end side.
    progress: true adds a thin bar under the head that fills as you read. Links to #id inside the text scroll the text
    (the address stays). It opens with focus on its title, so the text reads from the top; Esc, the backdrop or any
    data-close closes it and focus goes back to what opened it. On phones it is a sheet up to 92% of the screen.
    title, sub, body and footer are HTML: put user text through esc() or html``. onMount gets the text's element. */
export function reader({ title, sub = '', body = '', footer = '', foot = footer, progress = false, anchor, words = {}, onMount, onClose } = {}) {
  let ro, mo;
  return modal({ title, sub, body, foot, anchor, size: 'reader', words, onClose: () => { ro?.disconnect(); mo?.disconnect(); onClose?.(); }, onMount: (el, close) => {
    const box = el.querySelector('.gk-modal__body'), h3 = el.querySelector('.gk-modal__head h3');
    el.classList.toggle('gk-reader--bar', !!progress);
    const bar = progress ? el.querySelector('.gk-modal__head').insertAdjacentElement('afterend', document.createElement('div')) : null;
    if (bar) { bar.className = 'gk-reader__bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>'; }
    const paint = () => {
      const room = box.scrollHeight - box.clientHeight;
      el.classList.toggle('gk-is-scrolled', box.scrollTop > 1);
      bar?.firstChild.style.setProperty('--gk-read', room > 1 ? Math.min(1, box.scrollTop / room) : 1);
    };
    box.addEventListener('scroll', paint, { passive: true });
    // the text may come later (React / Vue draw into it after it opens) or grow (pictures loading): measure again
    const watch = () => { [box, ...box.children].forEach((x) => ro.observe(x)); paint(); };
    ro = new ResizeObserver(paint); mo = new MutationObserver(watch); mo.observe(box, { childList: true });
    watch();
    // contents links: scroll the text, never the page or the address (a hash router would take #id for a page)
    box.addEventListener('click', (e) => {
      const a = e.target.closest?.('a[href^="#"]'), id = a?.getAttribute('href').slice(1); if (!id) return;
      const t = box.querySelector(`#${CSS.escape(decodeURIComponent(id))}`); if (!t) return;
      e.preventDefault();
      const gap = parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
      box.scrollTo({ top: box.scrollTop + t.getBoundingClientRect().top - box.getBoundingClientRect().top - gap, behavior: RM() ? 'auto' : 'smooth' });
      if (!t.hasAttribute('tabindex')) t.tabIndex = -1;
      t.focus({ preventScroll: true });
    });
    // start on the title, not the ✕ or the first link of the text
    h3.tabIndex = -1; h3.focus({ preventScroll: true });
    onMount?.(box, close);
  } });
}

/** drawer({ title, sub, head, body, foot, side: 'right'|'left', words: { close }, onMount(el, close), onClose }) — slides in; bottom sheet on mobile.
    title, sub, head, body and foot are HTML: put user text through esc() or html``. */
export function drawer({ title, sub = '', head = '', body = '', foot = '', side = 'right', words = {}, onMount, onClose } = {}) {
  closeAll('drawer');
  return scrimLayer('drawer', (el, layer) => {
    layer.onClose = onClose;
    const off = () => (isMobile() ? { yPercent: 100 } : { xPercent: side === 'left' ? -104 : 104 });
    el.className = `gk-drawer gk-drawer--${side}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.tabIndex = -1;
    el.innerHTML = `<div class="gk-drawer__head"><div class="gk-drawer__title">${htmlIn(head)}<div><h3>${htmlIn(title)}</h3>${sub ? `<p>${htmlIn(sub)}</p>` : ''}</div></div><button type="button" class="gk-iconbtn gk-iconbtn--sm" data-close aria-label="${esc(words.close ?? DRAWER.close)}">${icon('close')}</button></div><div class="gk-drawer__body">${htmlIn(body)}</div>${foot ? `<div class="gk-drawer__foot">${htmlIn(foot)}</div>` : ''}`;
    el.setAttribute('aria-label', el.querySelector('h3').textContent.trim());
    M.fadeIn(layer.scrim);
    g.fromTo(el, off(), { xPercent: 0, yPercent: 0, duration: D(0.6), ease: 'expo.out', clearProps: 'transform' });
    const kids = el.querySelectorAll('.gk-drawer__body > *');
    if (!RM() && kids.length) g.fromTo(kids, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.12, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
    layer.close = closer(layer, el, () => ({ ...off(), duration: 0.32, ease: 'power3.in' }));
    el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) layer.close(); });
    bindAll(el); animateBits(el); el.focus({ preventScroll: true });
    onMount?.(el, layer.close);
  });
}

export function closeAll(kind) { [...stack].reverse().forEach((l) => (!kind || l.kind === kind) && l.close()); }
export function closeTop() { const l = stack[stack.length - 1]; if (l) { l.close(); return true; } return false; }

/* ---------------- toast ---------------- */
/** toast('Saved', { undo: () => {}, tone: 'warn', icon: 'check', duration: 4200, undoLabel: 'Undo' }) → close(). text is HTML (esc() or html`` user text). */
export function toast(text, { undo, warn = false, tone = warn ? 'warn' : '', icon: ic, duration = 4200, undoLabel = TOAST.undo, undoneText = TOAST.undone } = {}) {
  let box = document.querySelector('.gk-toasts'); if (!box) { box = document.createElement('div'); box.className = 'gk-toasts'; document.body.appendChild(box); }
  const el = document.createElement('div'); el.className = `gk-toast ${tone ? 'gk-is-' + tone : ''}`; el.setAttribute('role', 'status');
  el.innerHTML = `${icon(ic || (tone === 'warn' ? 'alert' : 'check'))}<span>${htmlIn(text)}</span>${undo ? `<button type="button" class="gk-toast__undo">${esc(undoLabel)}</button>` : ''}`;
  box.appendChild(el);
  g.fromTo(el, { y: 30, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: D(0.5), ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
  const close = () => { if (el.__c) return; el.__c = true; RM() ? el.remove() : g.to(el, { y: 16, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => el.remove() }); };
  el.querySelector('.gk-toast__undo')?.addEventListener('click', () => { undo(); close(); toast(undoneText, { icon: 'refresh' }); });
  setTimeout(close, duration);
  return close;
}

/* ---------------- tooltips ---------------- */
/** initTips() once: any element with data-tip="Text" shows a tooltip below it
    (data-tip-side="right" puts it to the right, as in a collapsed sidebar). */
export function initTips({ selector = '[data-tip]' } = {}) {
  if (document.querySelector('.gk-tip')) return;
  const tip = document.createElement('div'); tip.className = 'gk-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
  let cur = null;
  const show = (e) => {
    const t = e.target.closest?.(selector);
    if (!t || isMobile() || t === cur || !t.dataset.tip) return; cur = t;
    const r = t.getBoundingClientRect(), side = t.dataset.tipSide === 'right' || !!t.closest('[data-tips-right]');
    tip.textContent = t.dataset.tip; tip.classList.toggle('gk-is-side', side); tip.style.display = 'block';
    if (side) Object.assign(tip.style, { left: r.right + 12 + 'px', top: r.top + r.height / 2 + 'px', transform: 'translate(0,-50%)' });
    else Object.assign(tip.style, { left: r.left + r.width / 2 + 'px', top: r.bottom + 10 + 'px', transform: 'translate(-50%,0)' });
    g.fromTo(tip, { opacity: 0, x: side ? -4 : 0, y: side ? 0 : -4 }, { opacity: 1, x: 0, y: 0, duration: D(0.25), ease: 'power3.out', overwrite: true });
  };
  const hide = () => { cur = null; g.killTweensOf(tip); tip.style.display = 'none'; };
  document.addEventListener('pointerover', show); document.addEventListener('focusin', show);
  document.addEventListener('pointerout', (e) => { if (cur && !cur.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusout', hide); document.addEventListener('pointerdown', hide);
}

/* ---------------- command palette ---------------- */
/**
 * palette({
 *   placeholder: 'Search…',
 *   search: (q) => [ { label: 'Pages', items: [ { title, sub, icon | html, run } ] } ],
 * })
 * Arrow keys move a stretchy selection, Enter runs the item, Esc closes.
 */
export function palette({ placeholder = PALETTE.placeholder, search = () => [], emptyTitle = PALETTE.emptyTitle, emptyBody = PALETTE.emptyBody } = {}) {
  if (stack.some((l) => l.kind === 'palette')) return;
  return scrimLayer('palette', (el, layer) => {
    el.className = 'gk-palette'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', placeholder);
    el.innerHTML = `<div class="gk-palette__in">${icon('search')}<input placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" data-autofocus><kbd>esc</kbd></div><div class="gk-palette__list"></div><div class="gk-palette__foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>`;
    const input = el.querySelector('input'), list = el.querySelector('.gk-palette__list');
    let idx = 0, rows = [], items = [];
    const draw = () => {
      const groups = search(input.value.trim().toLowerCase()).filter((gr) => gr.items.length);
      items = groups.flatMap((gr) => gr.items);
      let k = 0;
      list.innerHTML = '<span class="gk-palette__sel"></span>' + groups.map((gr) => `<div class="gk-palette__group">${esc(gr.label)}</div>` + gr.items.map((it) => `<button type="button" class="gk-palette__row" data-k="${k++}">${it.html ?? `<span class="gk-palette__ico">${icon(it.icon || 'arrowR')}</span>`}<span class="gk-cell__text"><b>${esc(it.title)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${icon('arrowR')}</button>`).join('')).join('') +
        (items.length ? '' : empty('search', emptyTitle, emptyBody));
      rows = $$('.gk-palette__row', list); idx = 0; mark(false);
      M.slide(rows, { y: 6, stagger: 0.015 });
    };
    const mark = (anim = true) => { rows.forEach((r, i) => r.classList.toggle('gk-is-on', i === idx)); M.indicator(list.querySelector('.gk-palette__sel'), rows[idx], { animate: anim, radius: 10 }); rows[idx]?.scrollIntoView({ block: 'nearest' }); };
    const open = (r) => { if (!r) return; const it = items[+r.dataset.k]; layer.close(); setTimeout(() => it?.run?.(), 120); };
    input.addEventListener('input', draw);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(rows.length - 1, idx + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); mark(); }
      else if (e.key === 'Enter') open(rows[idx]);
    });
    list.addEventListener('pointermove', (e) => { const r = e.target.closest('.gk-palette__row'); if (r && rows.indexOf(r) !== idx) { idx = rows.indexOf(r); mark(); } });
    list.addEventListener('click', (e) => open(e.target.closest('.gk-palette__row')));
    M.fadeIn(layer.scrim, 0.25);
    g.fromTo(el, { y: -18, scale: 0.97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: D(0.45), ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    layer.close = closer(layer, el, () => ({ y: -10, scale: 0.97, opacity: 0, duration: 0.18, ease: 'power2.in' }));
    draw(); input.focus();
  });
}

/** Esc closes the newest overlay. Safe to call more than once (one listener). An Escape that something
    else already handled (preventDefault) is left alone, and one that closed an overlay is marked handled,
    so a single press never closes two layers. */
let escBound = false;
export function bindEscape() {
  if (escBound) return; escBound = true;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && closeTop()) e.preventDefault(); });
}

/* ---------------- lightbox ---------------- */
/** Full-screen images that grow out of their thumbnails; swipe, zoom, drag down to close. See src/lightbox.js. */
export { lightbox, lightboxAll } from './src/lightbox.js';
/** Right-click / long-press / Shift+F10 menu that grows from the pointer, with submenus, ticks and full keyboard. See src/contextmenu.js. */
export { contextMenu } from './src/contextmenu.js';
/** Product tour: a spotlight glides from stop to stop and a bubble explains each one; keys, focus trap, scrolls targets into view. See src/tour.js. */
export { tour } from './src/tour.js';
/** Thin page-loading bar along the top: creeps forward on its own, shoots to the end on done, turns red on fail; nested loads. See src/loadingbar.js. */
export { loadingBar } from './src/loadingbar.js';

/** Cookie banner: slides up with Accept / Reject / Settings, per-type switches, remembers the choice. See src/cookie.js. */
export { cookieBanner } from './src/cookie.js';
/** Hover card: rest the pointer (or keyboard focus) on a name and a small card with details grows out of it; it glides between names. See src/hovercard.js. */
export { hoverCard, hoverCardHTML } from './src/hovercard.js';
/** Share button: the phone's own share sheet, or a panel with LINE, Facebook, X, email and "Copy link" whose icon turns into a tick; bindAll wires [data-share] buttons. See src/share.js. */
export { shareButton, shareBtn, bindShares, SHARE_TARGETS, SHARE_GLYPHS } from './src/share.js';
/** Filter bar: filter buttons with popovers (ticks, price range, place search, dates, toggles), removable chips, a rolling result count; one bottom sheet on phones. See src/filterbar.js. */
export { filterBar } from './src/filterbar.js';
/** Report dialog: a two-step modal (reason cards → details, screenshots, email) whose height glides between steps; busy, inline errors, a drawn thank-you; reportButton() opens it. See src/report.js. */
export { reportDialog, reportButton } from './src/report.js';
import { bindShares as _bindShares } from './src/share.js';
enhance((root) => _bindShares(root));
/** Split button: a main action joined to a ▾ that opens a menu of related actions (menu()); with remember the main half takes the last action picked. See src/split.js. */
export { splitBtn, splitButton } from './src/split.js';
/** Background task: a card in the corner for a long job (bar or sliding stripe, “12 of 40 pages · about 1 min left”, Cancel); minimises to a pill with a ring, several stack, a drawn tick and “Open file” when done, Retry when it fails; run: async (task) => … See src/bgtask.js. */
export { bgTask } from './src/bgtask.js';
