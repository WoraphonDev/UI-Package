/* Virtual list: thousands of rows, but only the ones you can see (plus a few either side) are in the
   page. Row elements are reused as you scroll, so 10,000 rows scroll as smoothly as 20. Rows can have
   one fixed height, or 'auto': each row is measured the first time it shows and the list keeps a
   running index of where every row starts, keeping what you are looking at still while sizes settle.
   On first paint the rows on screen rise in with a short stagger. scrollTo() glides to any row.
   With selectable: true it is a listbox: ↑ ↓ PageUp PageDown Home End move the active row (the
   highlight slides to it and it is kept in view), Enter or Space picks it. */
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, speak, takeOver, own } from './util.js';

const WORDS = localized('virtualList', { label: 'List', empty: 'Nothing to show', count: (n) => `${n.toLocaleString()} items` });
let uid = 0;

/**
 * const list = virtualList(el, {
 *   items: [...] | 10000,      // an array, or just a count (render gets the index as the item)
 *   rowHeight: 48,             // px for every row, or 'auto' (measured as rows show)
 *   estimate: 48,              // with 'auto': the guess for rows not measured yet
 *   height: 400,               // viewport height (px or any CSS length); leave out to fill el
 *   overscan: 6,               // extra rows kept above and below the view
 *   render: (item, index) => '<b>…</b>' | Node,
 *   key: (item, index) => item.id,   // keeps measured heights, selection and scroll place across update()
 *   selectable: false,         // a listbox with an active row and one picked row
 *   value,                     // key of the row picked at the start (selectable)
 *   label: 'Contacts',         // name for screen readers
 *   words: { label, empty, count },
 *   onSelect(item, index, list), onRange({ start, end, rendered, count }, list)
 * })
 * list.update(items) (or list.setItems(items)) · list.scrollTo(index, { align: 'start'|'center'|'end'|'auto', smooth }) → Promise
 * list.select(index) · list.selected · list.refresh() · list.range · list.count · list.el · list.destroy()
 */
export const virtualList = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], count: null, rowHeight: 48, estimate: null, height: null, overscan: 6, render: null, key: null,
    selectable: false, value: undefined, label: '', words: null, onSelect: null, onRange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const auto = o.rowHeight === 'auto', fixed = auto ? 0 : Math.max(1, +o.rowHeight || 48);
  const est = Math.max(8, +o.estimate || (auto ? 48 : fixed));
  const over = Math.max(0, o.overscan | 0), sel = !!o.selectable;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = `gk-vl${++uid}`;
  const css = [o.height != null ? `--gk-vl-h:${typeof o.height === 'number' ? `${o.height}px` : o.height}` : '', auto ? '' : `--gk-vl-row:${fixed}px`].filter(Boolean).join(';');

  el.innerHTML = `<div class="gk-vl${auto ? ' gk-vl--auto' : ''}${sel ? ' gk-vl--select' : ''}"${css ? `${styleAttr(`${css}`)}` : ''}>`
    + `<div class="gk-vl__vp" tabindex="0" role="${sel ? 'listbox' : 'list'}" aria-label="${esc(o.label || W.label)}">`
    + `<div class="gk-vl__sizer">${sel ? '<span class="gk-vl__hl" aria-hidden="true"></span>' : ''}</div></div>`
    + `<div class="gk-vl__empty" hidden><span>${icon('search')}</span><b></b></div>`
    + '<span class="gk-vl__sr" role="status"></span></div>';
  const root = el.firstElementChild, vp = root.querySelector('.gk-vl__vp'), sizer = root.querySelector('.gk-vl__sizer');
  const hl = root.querySelector('.gk-vl__hl'), emptyEl = root.querySelector('.gk-vl__empty'), live = root.querySelector('.gk-vl__sr');
  const say = (t) => speak(live, t);

  /* ---------- items + keys ---------- */
  let items = null, n = 0, kIdx = null;
  const setItems = (v) => {
    if (typeof v === 'number') { items = null; n = Math.max(0, v | 0); }
    else { items = Array.isArray(v) ? v : []; n = items.length; }
    kIdx = null;
  };
  const itemAt = (i) => (items ? items[i] : i);
  const keyAt = (i) => {
    const it = itemAt(i);
    if (o.key) return o.key(it, i);
    if (it != null && typeof it === 'object') return it.id ?? it.key ?? i;
    return items ? it : i;
  };
  const indexOfKey = (k) => {
    if (!kIdx) { kIdx = new Map(); for (let i = 0; i < n; i++) if (!kIdx.has(keyAt(i))) kIdx.set(keyAt(i), i); }
    return kIdx.has(k) ? kIdx.get(k) : -1;
  };

  /* ---------- sizes: one height for all, or measured heights + running offsets ---------- */
  const hByKey = new Map();
  let sizes = null, offs = null;
  const rebuild = () => {
    if (!auto) return;
    sizes = new Float64Array(n); offs = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) { const h = hByKey.get(keyAt(i)) ?? est; sizes[i] = h; offs[i + 1] = offs[i] + h; }
  };
  const fromIdx = (i) => { for (let k = i; k < n; k++) offs[k + 1] = offs[k] + sizes[k]; };
  const sizeOf = (i) => (auto ? sizes[i] : fixed);
  const offOf = (i) => (auto ? offs[i] : i * fixed);
  const total = () => (auto ? offs[n] : n * fixed);
  const indexAt = (y) => {
    if (n <= 0) return 0;
    if (!auto) return clamp(Math.floor(y / fixed), 0, n - 1);
    let a = 0, b = n - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (offs[m] <= y) a = m; else b = m - 1; }
    return a;
  };

  /* ---------- rows: a small pool of elements, reused as you scroll ---------- */
  const rows = new Map();     // index → element
  const pool = [];
  let active = -1, selKey, vs = 0, ve = -1, painted = false, stw = null;
  if (o.value !== undefined) selKey = o.value;
  const makeRow = () => {
    const r = document.createElement('div');
    r.className = 'gk-vl__row';
    r.setAttribute('role', sel ? 'option' : 'listitem');
    return r;
  };
  const release = (r) => {
    g.killTweensOf(r);
    r.style.removeProperty('opacity'); r.style.removeProperty('--gk-vl-rise');
    r.remove();
    if (pool.length < 64) pool.push(r);
  };
  const fill = (r, i, force) => {
    const k = keyAt(i);
    if (force || r.__k !== k || r.__n !== n) {
      if (force || r.__k !== k) {
        const out = o.render ? o.render(itemAt(i), i) : esc(itemAt(i));
        if (out instanceof Node) r.replaceChildren(out); else r.innerHTML = out ?? '';
        r.__k = k;
      }
      r.__n = n;
      r.setAttribute('aria-setsize', n);
    }
    if (r.__i !== i) { r.__i = i; r.id = `${base}-${i}`; r.dataset.i = i; r.setAttribute('aria-posinset', i + 1); }
    if (sel) {
      const s = selKey !== undefined && k === selKey;
      if (r.__s !== s) { r.__s = s; r.setAttribute('aria-selected', String(s)); r.classList.toggle('gk-is-sel', s); }
      r.classList.toggle('gk-is-active', i === active);
    }
    const y = offOf(i);
    if (r.__y !== y) { r.__y = y; r.style.transform = `translateY(${y}px)`; }
  };

  const paint = (force = false) => {
    emptyEl.hidden = n > 0;
    if (!n) {
      rows.forEach(release); rows.clear();
      sizer.style.height = '0px'; vs = 0; ve = -1;
      vp.removeAttribute('aria-activedescendant'); placeHl(false); report();
      return;
    }
    for (let pass = 0; pass < 4; pass++) {
      const top = vp.scrollTop, h = vp.clientHeight || est * 8;
      const a = indexAt(top), b = indexAt(top + h - 1);
      const s = Math.max(0, a - over), e = Math.min(n - 1, b + over);
      rows.forEach((r, i) => { if (i < s || i > e) { rows.delete(i); release(r); } });
      let prev = hl || null;
      for (let i = s; i <= e; i++) {
        let r = rows.get(i);
        if (!r) { r = pool.pop() || makeRow(); r.__i = -1; r.__y = null; rows.set(i, r); }
        fill(r, i, force);
        const want = prev ? prev.nextSibling : sizer.firstChild;     // keep page order = row order
        if (r !== want) sizer.insertBefore(r, want);
        prev = r;
      }
      vs = a; ve = b;
      if (!auto) break;
      // measure what was just drawn; rows above the view that change size move the scroll so nothing jumps
      let first = n, shift = 0;
      rows.forEach((r, i) => {
        const hh = r.offsetHeight;
        if (!hh || Math.abs(hh - sizes[i]) < 0.5) return;
        if (i < a) shift += hh - sizes[i];
        sizes[i] = hh; hByKey.set(r.__k, hh); first = Math.min(first, i);
      });
      if (first === n) break;
      fromIdx(first);
      sizer.style.height = `${total()}px`;
      if (shift && !stw) vp.scrollTop = top + shift;
      force = false;
    }
    sizer.style.height = `${total()}px`;
    if (sel) {
      if (active >= 0 && rows.has(active)) vp.setAttribute('aria-activedescendant', `${base}-${active}`);
      else vp.removeAttribute('aria-activedescendant');
      placeHl(false);
    }
    report();
  };

  /* ---------- first paint: the rows on screen rise in ---------- */
  const rise = () => {
    if (RM()) return;
    const list = [];
    for (let i = vs; i <= ve; i++) if (rows.get(i)) list.push(rows.get(i));
    if (!list.length) return;
    g.fromTo(list, { opacity: 0, '--gk-vl-rise': '14px' }, { opacity: 1, '--gk-vl-rise': '0px', duration: 0.5, ease: 'power3.out', stagger: Math.min(0.04, 0.5 / list.length),
      onComplete: () => list.forEach((r) => { r.style.removeProperty('opacity'); r.style.removeProperty('--gk-vl-rise'); }) });
  };

  /* ---------- the active-row highlight slides from row to row ---------- */
  let hlY = null, hlH = null;
  const placeHl = (animate) => {
    if (!hl) return;
    if (active < 0 || active >= n) { if (hlY !== null) { g.killTweensOf(hl); g.to(hl, { opacity: 0, duration: RM() ? 0 : 0.15 }); hlY = hlH = null; } return; }
    const y = offOf(active), h = sizeOf(active);
    if (y === hlY && h === hlH) return;
    const first = hlY === null;
    hlY = y; hlH = h;
    if (first || RM() || (!animate && !g.isTweening(hl))) { g.killTweensOf(hl); g.set(hl, { y, height: h, opacity: 1 }); return; }
    g.to(hl, { y, height: h, opacity: 1, duration: 0.24, ease: 'power3.out', overwrite: 'auto' });
  };
  const setActive = (i, { scroll = true, animate = true } = {}) => {
    if (!n) return;
    i = clamp(i, 0, n - 1);
    active = i;
    rows.forEach((r, j) => r.classList.toggle('gk-is-active', j === i));
    placeHl(animate);                                 // before paint(), which would place it at once
    if (scroll) jump(i, 'auto');
    paint();
  };
  const choose = (i, tell = true) => {
    if (!sel || i < 0 || i >= n) return;
    selKey = keyAt(i);
    rows.forEach((r, j) => fill(r, j));
    if (tell) o.onSelect?.(itemAt(i), i, api);
  };
  const selIndex = () => (selKey === undefined ? -1 : indexOfKey(selKey));

  /* ---------- scrolling to a row ---------- */
  const targetFor = (i, align) => {
    const top = offOf(i), h = sizeOf(i), vh = vp.clientHeight, cur = vp.scrollTop;
    let y;
    if (align === 'center') y = top - (vh - h) / 2;
    else if (align === 'end') y = top + h - vh;
    else if (align === 'start') y = top;
    else y = top < cur ? top : top + h > cur + vh ? top + h - vh : cur;
    return clamp(y, 0, Math.max(0, total() - vh));
  };
  const jump = (i, align) => { const y = targetFor(i, align); if (Math.abs(y - vp.scrollTop) >= 1) { vp.scrollTop = y; paint(); } };
  const scrollTo = (index, { align = 'auto', smooth = false } = {}) => new Promise((done) => {
    if (!n) { done(false); return; }
    const i = clamp(index | 0, 0, n - 1);
    stw?.kill(); stw = null;
    const land = () => {          // with measured rows, sizes near the target are now known: land exactly
      paint();
      if (auto) { jump(i, align); jump(i, align); }
      done(true);
    };
    const y = targetFor(i, align), from = vp.scrollTop;
    if (!smooth || RM() || Math.abs(y - from) < 1) { vp.scrollTop = y; land(); return; }
    const st = { y: from };
    stw = g.to(st, { y, duration: Math.min(1.1, 0.35 + Math.abs(y - from) / 5000), ease: 'power3.inOut',
      onUpdate: () => { vp.scrollTop = st.y; },
      onComplete: () => { stw = null; land(); },
      onInterrupt: () => done(false) });
  });

  /* ---------- events ---------- */
  on(vp, 'scroll', () => paint(), { passive: true });
  const stop = () => { if (stw) { stw.kill(); stw = null; } };
  on(vp, 'wheel', stop, { passive: true });
  on(vp, 'touchstart', stop, { passive: true });
  if (sel) {
    on(vp, 'click', (e) => {
      const r = e.target.closest('.gk-vl__row');
      ptr = false;
      if (!r || !sizer.contains(r)) return;
      const i = +r.dataset.i;
      setActive(i);
      choose(i);
    });
    let ptr = false;                                  // focus from a press: the click picks the row
    on(vp, 'pointerdown', () => { ptr = true; });
    on(vp, 'focus', () => {
      if (ptr) { ptr = false; return; }
      if (active >= 0 || !n) return;
      const si = selIndex();
      setActive(si >= 0 ? si : vs, { scroll: si >= 0, animate: false });
    });
    on(vp, 'keydown', (e) => {
      if (!n || e.target !== vp) return;
      stop();
      const k = e.key, page = Math.max(1, ve - vs);
      const cur = active >= 0 ? active : vs;
      let i;
      if (k === 'ArrowDown') i = active < 0 ? cur : cur + 1;
      else if (k === 'ArrowUp') i = active < 0 ? cur : cur - 1;
      else if (k === 'PageDown') i = cur + page;
      else if (k === 'PageUp') i = cur - page;
      else if (k === 'Home') i = 0;
      else if (k === 'End') i = n - 1;
      else if ((k === 'Enter' || k === ' ') && active >= 0) { e.preventDefault(); choose(active); return; }
      else return;
      e.preventDefault();
      setActive(i);
    });
  }

  let raf = 0, lastW = 0, lastH = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const w = vp.clientWidth, h = vp.clientHeight;
      if (w === lastW && h === lastH) return;
      const wide = auto && w !== lastW && lastW !== 0;
      lastW = w; lastH = h;
      if (wide && n) {                                 // new width: wrapped rows change height; keep the top row in place
        const ai = vs, aOff = offOf(vs) - vp.scrollTop;
        hByKey.clear(); rebuild();
        sizer.style.height = `${total()}px`;
        vp.scrollTop = Math.max(0, offOf(ai) - aOff);
      }
      paint();
      if (!painted && n) { painted = true; rise(); }
    });
  });

  /* ---------- report what is drawn ---------- */
  let lastR = '';
  const range = () => ({ start: n ? vs : 0, end: n ? ve : -1, rendered: rows.size, count: n });
  const report = () => {
    const r = range(), k = `${r.start},${r.end},${r.rendered},${r.count}`;
    if (k === lastR) return;
    lastR = k;
    o.onRange?.(r, api);
  };

  const api = {
    root, el: root,
    get range() { return range(); },
    get count() { return n; },
    get selected() { return selIndex(); },
    get active() { return active; },
    item: (i) => itemAt(i),
    update(next) {
      const had = n;
      // remember the first row in view and how far it sits from the top, by key
      const aKey = n ? keyAt(vs) : undefined, aOff = n ? offOf(vs) - vp.scrollTop : 0;
      const actKey = active >= 0 && active < n ? keyAt(active) : undefined;
      stop();
      setItems(next);
      rebuild();
      const ai = aKey === undefined ? -1 : indexOfKey(aKey);
      active = actKey === undefined ? -1 : indexOfKey(actKey);
      sizer.style.height = `${total()}px`;
      vp.scrollTop = ai >= 0 ? clamp(offOf(ai) - aOff, 0, Math.max(0, total() - vp.clientHeight)) : 0;
      rows.forEach((r) => { r.__k = undefined; });       // same index may now hold another item
      paint();
      if (n !== had) say(n ? W.count(n) : W.empty);
      if (!had && n && vp.clientHeight) rise();
      else if (!n && !RM()) g.fromTo(emptyEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'opacity,transform' });
      return api;
    },
    setItems: (items) => api.update(items),
    scrollTo,
    select(index, { scroll = true } = {}) {
      if (!sel || !n) return false;
      const i = clamp(index | 0, 0, n - 1);
      setActive(i, { scroll });
      choose(i, false);
      return true;
    },
    refresh() { rows.forEach((r, i) => fill(r, i, true)); paint(); return api; },
    destroy() {
      ac.abort(); ro.disconnect(); cancelAnimationFrame(raf);
      stw?.kill();
      g.killTweensOf([...rows.values(), hl, emptyEl].filter(Boolean));
      rows.clear(); pool.length = 0;
      el.innerHTML = '';
    },
  };

  /* ---------- build ---------- */
  emptyEl.querySelector('b').textContent = W.empty;
  setItems(o.count != null ? o.count : o.items);
  rebuild();
  if (sel && selKey !== undefined) { const si = selIndex(); if (si >= 0) { active = si; } }
  paint();
  if (sel && active >= 0) { jump(active, 'center'); paint(); }
  if (vp.clientHeight && n) { painted = true; rise(); }
  ro.observe(vp);
  return own(el, api);
};
