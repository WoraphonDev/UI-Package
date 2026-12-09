/* Accordion: a list of headings that open to show more. The panel grows to its height while its
   content drops in; the chevron turns with a small overshoot (or a plus folds into a minus).
   With one-at-a-time, the open one closes as the next opens, and the heading you clicked stays
   where it was on screen instead of jumping up. Closed panels use hidden="until-found", so the
   browser's find-in-page can still open them. filter(text) hides what doesn't match and marks hits. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$ } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';
import { uid } from './util.js';

const HID = typeof document !== 'undefined' && 'onbeforematch' in document.body ? 'until-found' : true;

/**
 * const acc = accordion(el, {
 *   items: [{ id, title, sub, body, content, icon, badge, open, disabled }],
 *          // body is HTML (trusted); content is a Node to move in. No items? <details> inside el are used.
 *   multiple: false,          // false: opening one closes the others
 *   collapsible: true,        // false: one always stays open
 *   look: 'lines' | 'cards',
 *   marker: 'chevron' | 'plus',
 *   level: 3,                 // heading level around each button
 *   onToggle(id, open, acc)
 * })
 * acc.value (open ids) · acc.isOpen(id) · acc.open(id) · acc.close(id) · acc.toggle(id)
 * acc.openAll() · acc.closeAll() · acc.filter(text, { open }) → matches · acc.el · acc.destroy()
 */
export const accordion = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { items: null, multiple: false, collapsible: true, look: 'lines', marker: 'chevron', level: 3, onToggle: null, ...opts };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = uid('gk-acc');

  /* items: given, or read from <details><summary> already in the page */
  let src = o.items;
  if (!src) {
    src = [...el.querySelectorAll(':scope > details')].map((d, i) => {
      const sum = d.querySelector(':scope > summary'), frag = document.createDocumentFragment();
      [...d.childNodes].filter((n) => n !== sum).forEach((n) => frag.append(n));
      return { id: d.id || `${i + 1}`, titleHtml: sum?.innerHTML ?? '', content: frag, open: d.open };
    });
  }
  const level = Math.min(6, Math.max(1, +o.level || 3));
  const markerHtml = o.marker === 'plus'
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/><path class="gk-acc__v" d="M12 6v12"/></svg>'
    : icon('down');

  el.innerHTML = `<div class="gk-acc gk-acc--${o.look === 'cards' ? 'cards' : 'lines'} gk-acc--${o.marker === 'plus' ? 'plus' : 'chevron'}"></div>`;
  const root = el.firstElementChild;
  const list = src.map((it, i) => {
    const id = String(it.id ?? i + 1), hid = `${base}-h${i}`, pid = `${base}-p${i}`;
    const item = document.createElement('div');
    item.className = 'gk-acc__item'; item.dataset.id = id;
    const title = it.titleHtml ?? esc(it.title ?? '');
    item.innerHTML = `<h${level} class="gk-acc__h"><button type="button" class="gk-acc__btn" id="${hid}" aria-controls="${pid}" aria-expanded="false"${it.disabled ? ' disabled' : ''}>`
      + `${it.icon ? `<span class="gk-acc__lead">${icon(it.icon)}</span>` : ''}`
      + `<span class="gk-acc__t"><span class="gk-acc__title">${title}</span>${it.sub ? `<small class="gk-acc__sub">${esc(it.sub)}</small>` : ''}</span>`
      + `${it.badge != null && it.badge !== '' ? `<span class="gk-acc__badge">${esc(it.badge)}</span>` : ''}`
      + `<span class="gk-acc__mk">${markerHtml}</span></button></h${level}>`
      + `<div class="gk-acc__panel" id="${pid}" role="region" aria-labelledby="${hid}"><div class="gk-acc__body">${it.body ?? ''}</div></div>`;
    const body = item.querySelector('.gk-acc__body');
    if (it.content) body.append(it.content);
    root.append(item);
    const x = { id, el: item, btn: item.querySelector('.gk-acc__btn'), panel: item.querySelector('.gk-acc__panel'), body, mk: item.querySelector('.gk-acc__mk'), open: false, disabled: !!it.disabled, out: false };
    x.panel.hidden = HID;
    return x;
  });
  const byId = (id) => list.find((x) => x.id === String(id));

  /* ---------- keep the clicked heading still while things above it close ---------- */
  let anchor = null;
  const scrollerOf = (n) => {
    for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p).overflowY;
      if ((s === 'auto' || s === 'scroll') && p.scrollHeight > p.clientHeight) return p;
    }
    return document.scrollingElement || document.documentElement;
  };
  const pin = (x) => {
    const r = x.btn.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { anchor = null; return; }
    anchor = { btn: x.btn, top: r.top, sc: scrollerOf(root) };
  };
  const hold = () => {
    if (!anchor) return;
    const d = anchor.btn.getBoundingClientRect().top - anchor.top;
    if (Math.abs(d) > 0.5) anchor.sc.scrollTop += d;
  };

  /* ---------- open / close ---------- */
  const turn = (x, open, animate) => {
    const t = o.marker === 'plus' ? x.mk.querySelector('.gk-acc__v') : x.mk.querySelector('svg');
    if (!t) return;
    g.killTweensOf(t);
    const v = o.marker === 'plus' ? { rotation: open ? 90 : 0, transformOrigin: '50% 50%' } : { rotation: open ? 180 : 0 };
    if (!animate || RM()) g.set(t, v);
    else g.to(t, { ...v, duration: 0.45, ease: open ? 'back.out(2.4)' : 'power2.out' });
  };
  const show = (x, animate) => {
    const p = x.panel, was = p.hidden, h0 = was ? 0 : p.offsetHeight;
    x.open = true; x.btn.setAttribute('aria-expanded', 'true'); x.el.classList.add('gk-is-open');
    g.killTweensOf([p, x.body]); g.set(x.body, { clearProps: 'opacity' });
    p.hidden = false; turn(x, true, animate);
    if (!animate || RM()) { g.set(p, { clearProps: 'height' }); return; }
    g.fromTo(p, { height: h0 }, { height: 'auto', duration: 0.42, ease: 'power3.out', clearProps: 'height', onUpdate: hold });
    if (was) {
      const kids = x.body.children.length ? [...x.body.children].slice(0, 8) : [x.body];
      g.fromTo(kids, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.05, stagger: 0.035, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  };
  const hide = (x, animate) => {
    const p = x.panel;
    x.open = false; x.btn.setAttribute('aria-expanded', 'false'); x.el.classList.remove('gk-is-open');
    turn(x, false, animate);
    if (p.hidden) return;
    g.killTweensOf([p, x.body]);
    if (!animate || RM()) { p.hidden = HID; g.set([p, x.body], { clearProps: 'height,opacity' }); return; }
    g.to(x.body, { opacity: 0, duration: 0.2, ease: 'power1.out' });
    g.fromTo(p, { height: p.offsetHeight }, { height: 0, duration: 0.32, ease: 'power2.inOut', onUpdate: hold,
      onComplete: () => { if (!x.open) p.hidden = HID; g.set([p, x.body], { clearProps: 'height,opacity' }); } });
  };
  const set = (x, open, { animate = true, tell = true } = {}) => {
    if (!x || x.disabled || x.open === open) return false;
    if (!open && !o.collapsible && !list.some((y) => y !== x && y.open)) return false;
    if (open) {
      if (!o.multiple) list.forEach((y) => { if (y !== x && y.open) { hide(y, animate); if (tell) o.onToggle?.(y.id, false, api); } });
      show(x, animate);
    } else hide(x, animate);
    if (tell) o.onToggle?.(x.id, open, api);
    return true;
  };

  /* starting state */
  src.forEach((it, i) => { if (it.open && (o.multiple || !list.some((y) => y.open))) show(list[i], false); });
  if (!o.collapsible && !list.some((x) => x.open)) { const f = list.find((x) => !x.disabled); if (f) show(f, false); }
  list.forEach((x) => { if (!x.open) turn(x, false, false); });

  /* ---------- events ---------- */
  const mine = (n) => n?.closest('.gk-acc') === root;
  on(root, 'click', (e) => {
    const b = e.target.closest('.gk-acc__btn'); if (!b || !mine(b)) return;
    const x = list.find((y) => y.btn === b); if (!x) return;
    if (!o.multiple && !x.open) pin(x); else anchor = null;
    if (!set(x, !x.open)) M.shake(x.mk);
  });
  on(root, 'keydown', (e) => {
    const b = e.target.closest?.('.gk-acc__btn'); if (!b || !mine(b)) return;
    const bs = list.filter((x) => !x.disabled && !x.out).map((x) => x.btn), i = bs.indexOf(b);
    const go = (k) => { e.preventDefault(); bs[(k + bs.length) % bs.length]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(bs.length - 1);
  });
  list.forEach((x) => on(x.panel, 'beforematch', () => { anchor = null; set(x, true, { animate: false }); }));

  /* ---------- filter ---------- */
  const unmark = (n) => n.querySelectorAll('mark.gk-acc__hit').forEach((m) => { const p = m.parentNode; m.replaceWith(document.createTextNode(m.textContent)); p.normalize(); });
  const mark = (n, q) => {
    const ql = q.toLowerCase(), tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), hits = [];
    while (tw.nextNode()) if (tw.currentNode.nodeValue.toLowerCase().includes(ql)) hits.push(tw.currentNode);
    hits.forEach((t) => {
      const s = t.nodeValue, sl = s.toLowerCase(), frag = document.createDocumentFragment();
      let i = 0, j;
      while ((j = sl.indexOf(ql, i)) >= 0) {
        frag.append(s.slice(i, j));
        const m = document.createElement('mark'); m.className = 'gk-acc__hit'; m.textContent = s.slice(j, j + q.length); frag.append(m);
        i = j + q.length;
      }
      frag.append(s.slice(i)); t.replaceWith(frag);
    });
  };
  const fold = (n, out) => {
    g.killTweensOf(n);
    if (RM()) { n.hidden = out; g.set(n, { clearProps: 'height,opacity' }); return; }
    if (out) { if (n.hidden) return; g.to(n, { height: 0, opacity: 0, duration: 0.26, ease: 'power2.inOut', onComplete: () => { n.hidden = true; g.set(n, { clearProps: 'height,opacity' }); } }); }
    else { const was = n.hidden; n.hidden = false; if (was) g.set(n, { height: 0, opacity: 0 }); g.to(n, { height: 'auto', opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'height,opacity' }); }
  };
  const filter = (text = '', { open = false } = {}) => {
    const q = String(text).trim();
    let n = 0, first = null;
    anchor = null;
    list.forEach((x) => {
      unmark(x.el);
      const hit = !q || x.el.textContent.toLowerCase().includes(q.toLowerCase());
      if (hit) { n++; if (q) { mark(x.btn, q); mark(x.body, q); first ||= x; } }
      if (x.out !== !hit) { x.out = !hit; fold(x.el, !hit); }
    });
    root.classList.toggle('gk-is-filtered', !!q);
    if (q && open) (o.multiple ? list.filter((x) => !x.out) : [first]).forEach((x) => x && set(x, true));
    return n;
  };

  const api = {
    root,
    el: root,
    get value() { return list.filter((x) => x.open).map((x) => x.id); },
    isOpen: (id) => !!byId(id)?.open,
    open: (id) => { anchor = null; return set(byId(id), true); },
    close: (id) => { anchor = null; return set(byId(id), false); },
    toggle: (id) => { anchor = null; const x = byId(id); return x ? set(x, !x.open) : false; },
    openAll() { if (!o.multiple) return false; anchor = null; list.forEach((x) => { if (!x.out) set(x, true); }); return true; },
    closeAll() { anchor = null; list.forEach((x) => set(x, false)); },
    filter,
    destroy() { ac.abort(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  return api;   // no takeOver/own: it reads the items the app put in el
};
