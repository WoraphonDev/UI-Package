/* Context menu: the menu you get with a right-click, a long-press on touch screens, or Shift+F10 /
   the Menu key on a keyboard. It grows out of the exact point you clicked — scaling and fading from
   that corner — while its rows drop in one after another. A soft highlight stretches from row to row
   (the sidebar motion). A submenu slides out of its parent row and flips to the other side near the
   edge of the screen; moving the pointer diagonally towards it doesn't close it (a "safe triangle").
   Picking an item makes its row blink once, then the menu closes and the item runs.
   Full ARIA menu keyboard: ↑ ↓ Home End (wrapping), → opens a submenu, ← closes it, type-ahead,
   Enter / Space run, Esc closes the top submenu first. Focus goes back where it came from. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '@gecko-ui-kit/components';
import { stack, closeAll } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = { label: 'Actions' };
const SUB_DELAY = 110;   // ms the pointer rests on a row before its submenu opens (or another one closes)
const AIM_WAIT = 320;    // ms we wait while the pointer is heading for an open submenu
const GUARD = 450;       // ms after a long-press lifts in which taps are ignored (no accidental pick)

const host = () => {
  let h = document.getElementById('gk-layers');
  if (!h) { h = document.createElement('div'); h.id = 'gk-layers'; document.body.appendChild(h); }
  return h;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const isSep = (it) => it === '-' || !!it?.sep;
const isSection = (it) => it?.section != null;
const focusable = (el) => el?.nodeType === 1 && el.matches('[tabindex], a[href], button, input, select, textarea, [contenteditable]');
const elOf = (r) => (r.nodeType === 9 ? r.documentElement : r);
/** true when p lies inside the triangle a-b-c */
const inTri = (p, a, b, c) => {
  const s = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

/**
 * const cm = contextMenu(target, items | ((event, el) => items), {
 *   selector: '',            // only elements inside target that match open the menu (el = that element)
 *   longPress: 500,          // ms a finger / pen must rest to open it on touch (0 = off); moving > 8px cancels
 *   nativeOnShift: true,     // Shift + right-click shows the browser's own menu instead
 *   icons: true,             // show item icons
 *   shortcuts: true,         // show kbd hints
 *   words: { label },        // label: name of the menu for screen readers (string or (el) => string)
 *   onOpen(el), onClose(el)
 * })
 * items: [{ label, icon, kbd, hint, run(el, item), disabled, danger, checked: true|false, items: [...] },
 *         { sep: true } | '-', { section: 'Heading' }]
 *   kbd is only a hint shown on the right — bind the real shortcut yourself.
 *   checked makes a check column; picking the item flips item.checked, then run(el, item) gets it.
 *   items makes a submenu. A function for items is called on every open (event is null for cm.open()).
 *   Return nothing (or []) from it and no menu opens — the browser's own menu shows instead.
 * cm.open(x, y, el) · cm.close() · cm.setItems(items) · cm.isOpen · cm.el (the open menu) · cm.destroy()
 */
export const contextMenu = (target, items, opts = {}) => {
  const roots = $$(target);
  if (!roots.length) return null;
  const o = { selector: '', longPress: 500, nativeOnShift: true, icons: true, shortcuts: true, words: null, onOpen: null, onClose: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  let source = items, cur = null, openedAt = 0;
  let press = null, fingerDown = false, touchOpened = false, guardUntil = 0, typed = '', typedAt = 0;
  if (o.longPress) roots.forEach((r) => elOf(r).setAttribute('data-ctx-touch', ''));

  /* ---------- which element was asked for ---------- */
  const resolve = (t, root) => {
    if (t && t.nodeType !== 1) t = t.parentElement;
    if (!t) return null;
    if (!o.selector) return elOf(root);
    const m = t.closest(o.selector);
    return m && root.contains(m) ? m : null;
  };
  const boxPoint = (t, el) => {
    const b = (t?.nodeType === 1 && t !== document.body && el.contains(t) ? t : el).getBoundingClientRect();
    return { x: clamp(b.left + Math.min(20, b.width / 2), 8, innerWidth - 8), y: clamp(b.top + Math.min(b.height, 40), 8, innerHeight - 8) };
  };

  /* ---------- building a level (the menu or a submenu) ---------- */
  const rowHTML = (it, i, ic, ck) => {
    if (isSep(it)) return '<hr class="gk-ctx__sep" role="separator">';
    if (isSection(it)) return `<div class="gk-menu__label gk-ctx__label" role="presentation">${esc(it.section)}</div>`;
    const sub = Array.isArray(it.items) && it.items.length > 0, chk = typeof it.checked === 'boolean';
    return `<button type="button" class="gk-menu__item gk-ctx__item${it.danger ? ' gk-is-danger' : ''}${it.disabled ? ' gk-is-disabled' : ''}" role="${chk ? 'menuitemcheckbox' : 'menuitem'}" tabindex="-1" data-i="${i}"`
      + `${chk ? ` aria-checked="${it.checked}"` : ''}${it.disabled ? ' aria-disabled="true"' : ''}${sub ? ' aria-haspopup="menu" aria-expanded="false"' : ''}>`
      + (ck ? `<span class="gk-ctx__ck">${icon('check')}</span>` : '')
      + (ic ? `<span class="gk-ctx__ic">${it.icon ? icon(it.icon) : ''}</span>` : '')
      + `<span class="gk-ctx__lb"><span class="gk-ctx__tx">${esc(it.label)}</span>${it.hint ? `<small class="gk-ctx__hint">${esc(it.hint)}</small>` : ''}</span>`
      + (o.shortcuts && it.kbd && !sub ? `<kbd class="gk-ctx__kbd" aria-hidden="true">${esc(it.kbd)}</kbd>` : '')
      + (sub ? icon('chevR', 'gk-ctx__arrow') : '')
      + '</button>';
  };
  const build = (list, depth, parent, up) => {
    list = (list || []).filter((it) => it != null && it !== false);
    const ic = o.icons && list.some((it) => !isSep(it) && it.icon);
    const ck = list.some((it) => !isSep(it) && typeof it.checked === 'boolean');
    const panel = document.createElement('div');
    panel.className = `gk-pop gk-ctx${depth ? ' gk-ctx--sub' : ''}`;
    panel.setAttribute('role', 'menu'); panel.setAttribute('aria-orientation', 'vertical'); panel.tabIndex = -1;
    panel.setAttribute('aria-label', depth ? String(parent.item.label ?? '') : typeof W.label === 'function' ? W.label(cur.el) : W.label);
    panel.innerHTML = `<div class="gk-menu gk-ctx__in"><span class="gk-ctx__hl" aria-hidden="true"></span>${list.map((it, i) => rowHTML(it, i, ic, ck)).join('')}</div>`;
    host().append(panel);
    const L = { depth, panel, hl: panel.querySelector('.gk-ctx__hl'), parent, up, child: null, active: -1, shown: false, timer: 0, pt: null, over: -1, flip: false };
    L.rows = $$('.gk-ctx__item', panel).map((btn) => {
      const item = list[+btn.dataset.i];
      return { btn, item, sub: Array.isArray(item.items) && item.items.length > 0 };
    });
    L.layer = { kind: 'contextmenu', el: panel, close: () => closeFrom(depth) };
    stack.push(L.layer);
    cur.levels.push(L);
    on(panel, 'pointermove', (e) => move(e, L));
    on(panel, 'pointerleave', (e) => leave(e, L));
    on(panel, 'click', (e) => click(e, L));
    on(panel, 'keydown', (e) => key(e, L));
    on(panel, 'contextmenu', (e) => e.preventDefault());
    return L;
  };

  /* ---------- where it goes ---------- */
  const placeRoot = (L, x, y) => {
    const p = L.panel, w = p.offsetWidth, h = p.offsetHeight;
    let left = x, top = y;
    if (left + w > innerWidth - 8) left = x - w;     // no room on the right: open to the left of the pointer
    if (top + h > innerHeight - 8) top = y - h;      // no room below: open upwards
    left = clamp(left, 8, Math.max(8, innerWidth - w - 8));
    top = clamp(top, 8, Math.max(8, innerHeight - h - 8));
    Object.assign(p.style, { left: `${left}px`, top: `${top}px`, transformOrigin: `${x - left}px ${y - top}px` });
  };
  const placeSub = (S) => {
    const p = S.panel, w = p.offsetWidth, h = p.offsetHeight, pad = 6;   // pad: the menu's padding + border, so rows line up
    const row = S.parent.btn.getBoundingClientRect(), box = S.up.panel.getBoundingClientRect();
    const right = box.right - 4, leftSide = box.left - w + 4;
    const fitsR = right + w <= innerWidth - 8, fitsL = leftSide >= 8;
    const roomR = innerWidth - 8 - right, roomL = box.left - 4;
    // keep going the way the parent went; flip when there is no room
    S.flip = (S.up.flip ? fitsL || !fitsR : !fitsR) && (fitsL || roomL > roomR);
    const left = clamp(S.flip ? leftSide : right, 8, Math.max(8, innerWidth - w - 8));
    let top = row.top - pad;
    if (top + h > innerHeight - 8) top = row.bottom + pad - h;            // flip up: its bottom lines up with the row
    top = clamp(top, 8, Math.max(8, innerHeight - h - 8));
    Object.assign(p.style, { left: `${left}px`, top: `${top}px`, transformOrigin: `${S.flip ? w : 0}px ${row.top + row.height / 2 - top}px` });
  };

  /* ---------- motion ---------- */
  const enter = (L) => {
    if (RM()) return;
    const parts = L.panel.querySelectorAll('.gk-ctx__item, .gk-ctx__sep, .gk-ctx__label');
    if (!L.depth) g.fromTo(L.panel, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.34, ease: 'expo.out', clearProps: 'transform,opacity' });
    else g.fromTo(L.panel, { opacity: 0, x: L.flip ? 10 : -10, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' });
    g.fromTo(parts, { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: 0.26, ease: 'power2.out', stagger: Math.min(0.018, 0.18 / Math.max(1, parts.length)), delay: 0.03, clearProps: 'transform,opacity' });
  };
  const leaveAnim = (panels, done, animate = true) => {
    panels.forEach((p) => g.killTweensOf([p, ...p.querySelectorAll('*')]));
    if (!animate || RM() || !panels.length) { done(); return; }
    g.to(panels, { opacity: 0, scale: 0.97, duration: 0.14, ease: 'power2.in', onComplete: done });
  };

  /* ---------- the highlight ---------- */
  const firstOn = (L) => L.rows.findIndex((r) => !r.item.disabled);
  const lastOn = (L) => { for (let i = L.rows.length - 1; i >= 0; i--) if (!L.rows[i].item.disabled) return i; return -1; };
  const step = (L, dir) => {
    const n = L.rows.length;
    let i = L.active < 0 ? (dir > 0 ? -1 : n) : L.active;
    for (let k = 0; k < n; k++) { i = (i + dir + n) % n; if (!L.rows[i].item.disabled) return i; }
    return L.active;
  };
  const mark = (L, i, { focus = true, show = true, animate = true } = {}) => {
    const r = L.rows[i]; if (!r) return;
    L.active = i;
    L.rows.forEach((x, j) => x.btn.classList.toggle('gk-is-on', show && j === i));
    if (show) {
      const fresh = !L.shown; L.shown = true;
      if (fresh) g.killTweensOf(L.hl);         // stop a fade-out that is still running
      L.hl.classList.toggle('gk-is-danger', !!r.item.danger);
      M.indicator(L.hl, r.btn, { animate: animate && !fresh, radius: 9 });
      if (fresh && !RM()) g.fromTo(L.hl, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'power1.out' });
    }
    if (focus) r.btn.focus({ preventScroll: true });
  };
  const unshow = (L) => {
    if (!L.shown) return;
    L.shown = false;
    L.rows.forEach((x) => x.btn.classList.remove('gk-is-on'));
    g.killTweensOf(L.hl);
    if (RM()) g.set(L.hl, { opacity: 0 }); else g.to(L.hl, { opacity: 0, duration: 0.12 });
  };
  const reveal = (L, i) => {   // keep the row visible when a long menu scrolls
    const p = L.panel; if (p.scrollHeight <= p.clientHeight) return;
    const pr = p.getBoundingClientRect(), br = L.rows[i].btn.getBoundingClientRect();
    if (br.top < pr.top + 4) p.scrollTop -= pr.top + 4 - br.top;
    else if (br.bottom > pr.bottom - 4) p.scrollTop += br.bottom - pr.bottom + 4;
  };

  /* ---------- open / close ---------- */
  const open = (x, y, el, { via = 'api', event = null } = {}) => {
    el = el || elOf(roots[0]);
    const list = typeof source === 'function' ? source(event, el) : source;
    if (!Array.isArray(list) || !list.some((it) => it && !isSep(it) && !isSection(it))) return false;
    closeAll('contextmenu');   // any menu that is open (this one too)
    close({ refocus: false, animate: false });
    cancelPress();
    const a = document.activeElement;
    const ret = a && a !== document.body && el.contains(a) ? a : focusable(el) ? el : a;
    cur = { el, via, ret, levels: [], busy: false };
    const R = build(list, 0, null, null);
    placeRoot(R, x, y);
    enter(R);
    openedAt = performance.now();
    el.setAttribute('data-ctx-open', '');
    const f = firstOn(R);
    // focus goes in at once; the highlight only shows for keyboard users until the pointer moves
    if (f > -1) mark(R, f, { show: via === 'key', animate: false }); else R.panel.focus({ preventScroll: true });
    o.onOpen?.(el);
    return true;
  };
  const dropLevels = (from) => {
    const gone = cur.levels.splice(from);
    gone.forEach((L) => {
      clearTimeout(L.timer);
      const i = stack.indexOf(L.layer); if (i > -1) stack.splice(i, 1);
      L.parent?.btn.setAttribute('aria-expanded', 'false');
      if (L.hl.__st) g.killTweensOf(L.hl.__st);
    });
    if (from > 0 && cur.levels[from - 1]) cur.levels[from - 1].child = null;
    return gone.map((L) => L.panel);
  };
  function closeFrom(d, { refocus = true } = {}) {
    if (!cur) return;
    if (d <= 0) { close({ refocus }); return; }
    if (d >= cur.levels.length) return;
    const up = cur.levels[d - 1], row = cur.levels[d].parent;
    const panels = dropLevels(d);
    leaveAnim(panels, () => panels.forEach((p) => p.remove()));
    if (refocus) mark(up, up.rows.indexOf(row));
  }
  function close({ refocus = true, animate = true } = {}) {
    if (!cur) return;
    const c = cur, panels = dropLevels(0);
    cur = null;
    c.el.removeAttribute('data-ctx-open');
    const a = document.activeElement;
    if (refocus && c.ret?.isConnected && (!a || a === document.body || panels.some((p) => p.contains(a)))) c.ret.focus({ preventScroll: true });
    leaveAnim(panels, () => panels.forEach((p) => p.remove()), animate);
    o.onClose?.(c.el);
  }

  /* ---------- submenus ---------- */
  const openSub = (L, i, { focus = false, show = false } = {}) => {
    const r = L.rows[i];
    if (!cur || !r?.sub || r.item.disabled) return;
    if (L.child && L.child.parent === r) { if (focus) { const f = firstOn(L.child); if (f > -1) mark(L.child, f, { show }); } return; }
    if (L.child) closeFrom(L.depth + 1, { refocus: false });
    const S = build(r.item.items, L.depth + 1, r, L);
    L.child = S;
    r.btn.setAttribute('aria-expanded', 'true');
    placeSub(S);
    enter(S);
    if (focus) { const f = firstOn(S); if (f > -1) mark(S, f, { show, animate: false }); }
  };

  /* ---------- picking ---------- */
  const activate = (L, i) => {
    const r = L.rows[i];
    if (!cur || cur.busy || !r || r.item.disabled) return;
    if (r.sub) { mark(L, i); openSub(L, i, { focus: true, show: true }); return; }
    const it = r.item, el = cur.el, chk = typeof it.checked === 'boolean';
    cur.busy = true;
    clearTimeout(L.timer);
    if (chk) { it.checked = !it.checked; r.btn.setAttribute('aria-checked', String(it.checked)); }
    const c = cur, go = () => { if (cur === c) close(); it.run?.(el, it); };
    if (RM()) { go(); return; }
    if (!L.shown || L.active !== i) mark(L, i, { focus: false, animate: false });
    g.killTweensOf(L.hl); g.set(L.hl, { opacity: 1 });
    // the row blinks once (a little longer for a tick, so the check can land)
    g.to(L.hl, { keyframes: { opacity: [1, 0.15, 1] }, duration: chk ? 0.26 : 0.2, ease: 'none', onComplete: go });
  };

  /* ---------- pointer inside the menu ---------- */
  const aiming = (a, p, C) => {      // is the pointer heading from a towards the open submenu C?
    const r = C.panel.getBoundingClientRect(), x = C.flip ? r.right : r.left;
    return inTri(p, a, { x, y: r.top - 8 }, { x, y: r.bottom + 8 });
  };
  const hover = (L, i, prev, pt) => {
    if (!cur || cur.levels[L.depth] !== L) return;
    const r = L.rows[i], C = L.child;
    clearTimeout(L.timer);
    if (C && C.parent !== r && prev && aiming(prev, pt, C)) {
      L.over = i; L.timer = setTimeout(() => hover(L, L.over, null, null), AIM_WAIT);
      return;
    }
    if (C && C.parent === r) { if (L.active !== i || !L.shown) mark(L, i); return; }
    if (r.item.disabled) unshow(L);
    else if (L.active !== i || !L.shown) mark(L, i);
    if (r.sub || C) {
      L.timer = setTimeout(() => {
        if (!cur || cur.levels[L.depth] !== L) return;
        if (L.child && L.child.parent !== r) closeFrom(L.depth + 1, { refocus: false });
        if (r.sub) openSub(L, i);
      }, SUB_DELAY);
    }
  };
  const move = (e, L) => {
    if (!cur || cur.busy || e.pointerType === 'touch') return;
    const pt = { x: e.clientX, y: e.clientY }, prev = L.pt;
    if (prev && Math.abs(pt.x - prev.x) + Math.abs(pt.y - prev.y) < 2) return;
    L.pt = pt;
    const P = L.up;
    if (P) {     // the pointer made it into the submenu: keep its parent row lit
      clearTimeout(P.timer);
      const pi = P.rows.indexOf(L.parent);
      if (P.active !== pi || !P.shown) mark(P, pi, { focus: false });
    }
    const btn = e.target.closest?.('.gk-ctx__item');
    const i = btn ? L.rows.findIndex((r) => r.btn === btn) : -1;
    if (i > -1) hover(L, i, prev, pt);
  };
  const leave = (e, L) => {
    if (!cur || cur.busy || e.pointerType === 'touch') return;
    L.pt = null;
    if (!L.child && !L.rows[L.active]?.sub) { clearTimeout(L.timer); unshow(L); }
  };
  const click = (e, L) => {
    if (!cur || cur.busy) return;
    const btn = e.target.closest('.gk-ctx__item'); if (!btn) return;
    const i = L.rows.findIndex((r) => r.btn === btn), r = L.rows[i];
    if (!r) return;
    if (r.item.disabled) { M.shake(btn); return; }
    clearTimeout(L.timer);
    if (r.sub) { mark(L, i); openSub(L, i, { focus: true }); return; }
    activate(L, i);
  };

  /* ---------- keyboard inside the menu ---------- */
  const key = (e, L) => {
    if (!cur) return;
    const k = e.key;
    if (cur.busy) { if (k !== 'Tab') { e.preventDefault(); e.stopPropagation(); } return; }
    const nav = (i) => {
      e.preventDefault();
      if (i < 0) return;
      if (L.child && L.child.parent !== L.rows[i]) closeFrom(L.depth + 1, { refocus: false });
      mark(L, i); reveal(L, i);
    };
    if (k === 'ArrowDown') nav(L.shown ? step(L, 1) : L.active > -1 ? L.active : firstOn(L));
    else if (k === 'ArrowUp') nav(L.shown ? step(L, -1) : lastOn(L));
    else if (k === 'Home' || k === 'PageUp') nav(firstOn(L));
    else if (k === 'End' || k === 'PageDown') nav(lastOn(L));
    else if (k === 'ArrowRight') {
      if (L.rows[L.active]?.sub) { e.preventDefault(); mark(L, L.active); openSub(L, L.active, { focus: true, show: true }); }
    } else if (k === 'ArrowLeft') {
      if (L.depth) { e.preventDefault(); closeFrom(L.depth); }
    } else if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      if (L.active > -1) activate(L, L.active);
    } else if (k === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      closeFrom(cur.levels.length - 1);      // the top submenu first, then the menu
    } else if (k === 'Tab') {
      close();                               // focus goes back, then Tab moves on from there
    } else if (k.length === 1 && /\S/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed = (now - typedAt > 600 ? '' : typed) + k.toLowerCase(); typedAt = now;
      const q = /^(.)\1+$/.test(typed) ? typed[0] : typed;      // "sss" cycles through the S items
      const n = L.rows.length, from = q.length === 1 ? L.active + 1 : Math.max(0, L.active);
      for (let j = 0; j < n; j++) {
        const idx = (from + j) % n, r = L.rows[idx];
        if (!r.item.disabled && String(r.item.label ?? '').toLowerCase().startsWith(q)) { nav(idx); break; }
      }
    }
  };

  /* ---------- opening: right-click, keyboard, long-press ---------- */
  const cancelPress = () => { if (press) { clearTimeout(press.t); press = null; } };
  const onContext = (e, root) => {
    // the browser's own event right after we opened from the keyboard or a long-press
    if (cur && ((cur.via === 'touch' && fingerDown) || ((cur.via === 'key' || cur.via === 'touch') && performance.now() - openedAt < 900))) { e.preventDefault(); return; }
    cancelPress();
    if (o.nativeOnShift && e.shiftKey) return;           // Shift + right-click: the browser's menu
    const el = resolve(e.target, root); if (!el) return;
    const kb = !e.clientX && !e.clientY;                 // made by a keyboard we didn't see (no pointer position)
    const p = kb ? boxPoint(e.target, el) : { x: e.clientX, y: e.clientY };
    const via = kb ? 'key' : e.pointerType === 'touch' || e.pointerType === 'pen' || fingerDown ? 'touch' : 'pointer';
    if (open(p.x, p.y, el, { via, event: e })) { e.preventDefault(); if (via === 'touch') touchOpened = true; }
  };
  const onKey = (e, root) => {
    if (!((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu')) return;
    if (e.target.closest?.('.gk-ctx')) return;
    const el = resolve(e.target, root); if (!el) return;
    const p = boxPoint(e.target, el);
    if (open(p.x, p.y, el, { via: 'key', event: e })) e.preventDefault();
  };
  const onDown = (e, root) => {
    if (e.pointerType === 'mouse' || !o.longPress || !e.isPrimary) return;
    fingerDown = true; touchOpened = false;
    const el = resolve(e.target, root); if (!el) return;
    cancelPress();
    const p = { x: e.clientX, y: e.clientY, id: e.pointerId, el, ev: e };
    p.t = setTimeout(() => {
      if (press !== p) return;
      press = null;
      if (open(p.x, p.y, p.el, { via: 'touch', event: p.ev })) touchOpened = true;
    }, o.longPress);
    press = p;
  };
  const lift = (e) => {
    if (press && e.pointerId === press.id) cancelPress();
    if (e.pointerType !== 'mouse' && fingerDown) {
      fingerDown = false;
      if (touchOpened) { guardUntil = performance.now() + GUARD; touchOpened = false; }
    }
  };
  roots.forEach((r) => {
    on(r, 'contextmenu', (e) => onContext(e, r));
    on(r, 'keydown', (e) => onKey(e, r));
    on(r, 'pointerdown', (e) => onDown(e, r));
  });
  on(window, 'pointermove', (e) => { if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) cancelPress(); }, { passive: true });
  on(window, 'pointerup', lift);
  on(window, 'pointercancel', lift);
  // the finger that long-pressed lifts over the menu: don't let that count as a tap on an item
  on(window, 'click', (e) => { if (cur?.via === 'touch' && (fingerDown || performance.now() < guardUntil)) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });

  /* ---------- closing from outside ---------- */
  const inside = (t) => cur && cur.levels.some((L) => L.panel.contains(t));
  on(window, 'pointerdown', (e) => { if (cur && !inside(e.target)) close({ refocus: false }); }, { capture: true });
  on(window, 'scroll', (e) => { if (cur && !inside(e.target)) close(); }, { capture: true, passive: true });
  on(window, 'resize', () => close());
  on(window, 'blur', () => close({ refocus: false }));

  const destroy = () => {
    close({ refocus: false, animate: false });
    cancelPress();
    ac.abort();
    roots.forEach((r) => elOf(r).removeAttribute('data-ctx-touch'));
  };

  return {
    open: (x, y, el) => open(+x || 0, +y || 0, el ? $$(el)[0] : null, { via: 'api' }),
    close: () => close(),
    setItems: (next) => { source = next; },
    get isOpen() { return !!cur; },
    get el() { return cur?.levels[0]?.panel ?? null; },
    destroy,
  };
};
