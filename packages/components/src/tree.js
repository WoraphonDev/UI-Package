/* Tree view: nested items that open and close, like folders in a file browser or a list of
   categories. A branch grows open while its rows drop in, the chevron turns with a small overshoot
   and a folder icon opens. The selection highlight stretches from row to row (the same motion as the
   sidebar pill). Checkboxes can tick a whole branch and show “some” on the branches above it.
   A branch can load its children the first time it opens. filter(text) keeps the matches and the
   branches that lead to them. Full keyboard support (the ARIA tree pattern) with type-to-jump. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, speak, takeOver, own } from './util.js';

const WORDS = localized('tree', { label: 'Tree', loading: 'Loading…', empty: 'Empty', error: 'Couldn’t load this', retry: 'Try again', loaded: (n) => `${n} items loaded` });
let uid = 0;

/**
 * const t = tree(el, {
 *   items: [{ id, label, icon, iconOpen, badge, children: [...] | true, open, selected, checked, disabled }],
 *          // children: true → loaded with load() the first time the branch opens
 *   select: 'single' | 'multiple' | 'none',
 *   checkable: false,         // checkboxes; a branch ticks everything inside it
 *   lines: true,              // guide lines down each open branch
 *   icons: true,              // folder / open folder / file when an item has no icon
 *   openOnClick: true,        // clicking a branch's row opens or closes it (the chevron always does)
 *   indent: 18,
 *   value, checked,           // ids to start with (or use selected / checked on items)
 *   load: async (item, t) => [...children],
 *   label: 'Files',           // name for screen readers
 *   words: { label, loading, empty, error, retry, loaded },
 *   onSelect(ids, item, t), onCheck(ids, t), onToggle(id, open, t), onActivate(item, t)
 * })
 * t.value · t.checked · t.checkedLeaves · t.get(id) · t.select(id | ids) · t.check(id, on)
 * t.open(id) · t.close(id) · t.toggle(id) · t.expandAll() · t.collapseAll() · t.reveal(id)
 * t.filter(text) → matches · t.add(parentId, item, index) · t.remove(id) · t.rename(id, label) · t.el · t.destroy()
 */
export const tree = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], select: 'single', checkable: false, lines: true, icons: true, openOnClick: true, indent: null, value: null, checked: null, load: null, label: '', words: null, onSelect: null, onCheck: null, onToggle: null, onActivate: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const multi = o.select === 'multiple', single = o.select === 'single', none = !multi && !single;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = `gk-tv${++uid}`;
  let seq = 0;

  el.innerHTML = `<div class="gk-tv${o.lines ? ' gk-tv--lines' : ''}${o.checkable ? ' gk-tv--check' : ''}${multi ? ' gk-tv--multi' : ''}"${o.indent != null ? `${styleAttr(`--gk-tv-indent:${+o.indent}px`)}` : ''}>`
    + `${single ? '<span class="gk-tv__pill" aria-hidden="true"></span>' : ''}`
    + `<ul class="gk-tv__list" role="tree" aria-label="${esc(o.label || W.label)}"${multi ? ' aria-multiselectable="true"' : ''}></ul>`
    + '<span class="gk-tv__sr" role="status"></span></div>';
  const root = el.firstElementChild, list = root.querySelector('.gk-tv__list'), pill = root.querySelector('.gk-tv__pill');
  const say = (t) => speak(root.querySelector('.gk-tv__sr'), t);

  /* ---------- the model: one node per item ---------- */
  const byId = new Map(), sel = new Set();
  const top = { root: true, id: null, depth: -1, kids: [], open: true, group: list };
  const branch = (n) => n.lazy || Array.isArray(n.kids);
  const icName = (n) => {
    const it = n.item;
    if (branch(n) && n.open) return it.iconOpen ?? it.icon ?? (o.icons ? 'folderOpen' : null);
    return it.icon ?? (o.icons ? (branch(n) ? 'folder' : 'file') : null);
  };
  const rowHtml = (n) => `<div class="gk-tv__row"${styleAttr(`--gk-d:${n.depth}`)}>`
    + `<span class="gk-tv__tw">${branch(n) ? icon('chevR') : ''}</span>`
    + `${o.checkable ? `<span class="gk-check gk-tv__ck" aria-checked="false" aria-hidden="true">${icon('check')}</span>` : ''}`
    + `<span class="gk-tv__ic"></span><span class="gk-tv__lb">${esc(n.label)}</span>`
    + `${n.item.badge != null && n.item.badge !== '' ? `<span class="gk-tv__bd">${esc(n.item.badge)}</span>` : ''}</div>`;

  const addGroup = (n) => {
    const ul = document.createElement('ul');
    ul.className = 'gk-tv__group'; ul.setAttribute('role', 'group'); ul.style.setProperty('--gk-d', n.depth); ul.hidden = true;
    n.li.append(ul); n.group = ul;
    n.tw.innerHTML = icon('chevR');
  };
  const setStatus = (n, kind) => {          // kind: null | 'empty' | 'loading' | 'error'
    n.group.querySelector(':scope > .gk-tv__status')?.remove();
    if (!kind) return;
    const li = document.createElement('li');
    li.className = `gk-tv__status gk-tv__status--${kind}`; li.setAttribute('role', 'none'); li.style.setProperty('--gk-d', n.depth + 1);
    li.innerHTML = kind === 'loading' ? `<span class="gk-tv__spin"></span><span>${esc(W.loading)}</span>`
      : kind === 'error' ? `${icon('alert')}<span>${esc(W.error)}</span><button type="button" class="gk-tv__retry">${esc(W.retry)}</button>`
        : `<span>${esc(W.empty)}</span>`;
    n.group.append(li);
  };
  const paintIcon = (n, animate) => {
    const name = icName(n);
    if ((n.ic.dataset.i || '') === (name || '')) return;
    n.ic.dataset.i = name || ''; n.ic.innerHTML = name ? icon(name) : ''; n.ic.hidden = !name;
    if (animate && name && !RM()) g.fromTo(n.ic, { scale: 0.75 }, { scale: 1, duration: 0.42, ease: 'back.out(3)', clearProps: 'transform' });
  };
  const paintSel = (n) => {
    if (none) return;
    const s = sel.has(n.id);
    n.li.setAttribute('aria-selected', String(s)); n.li.classList.toggle('gk-is-sel', s);
  };
  const paintCheck = (n, pop = false, delay = 0) => {
    if (!o.checkable) return;
    n.li.setAttribute('aria-checked', n.checked); n.ck.setAttribute('aria-checked', n.checked);
    if (pop && !RM()) g.fromTo(n.ck, { scale: 0.7 }, { scale: 1, duration: 0.4, delay, ease: 'back.out(3)', clearProps: 'transform' });
  };

  const make = (it, parent, i) => {
    let id = String(it.id ?? `${parent.root ? '' : parent.id + '/'}${i + 1}`);
    if (byId.has(id)) id = `${id}~${++seq}`;
    const n = { id, item: it, label: String(it.label ?? it.title ?? id), parent, depth: parent.depth + 1,
      kids: Array.isArray(it.children) ? [] : null, lazy: it.children === true, loading: false, open: false,
      disabled: !!it.disabled, checked: 'false', out: false };
    byId.set(id, n);
    const li = document.createElement('li');
    li.className = 'gk-tv__item'; li.id = `${base}-${++seq}`; li.dataset.id = id;
    li.setAttribute('role', 'treeitem'); li.tabIndex = -1;
    if (n.disabled) li.setAttribute('aria-disabled', 'true');
    li.innerHTML = rowHtml(n);
    Object.assign(n, { li, row: li.firstElementChild });
    n.tw = n.row.querySelector('.gk-tv__tw'); n.ic = n.row.querySelector('.gk-tv__ic'); n.lb = n.row.querySelector('.gk-tv__lb'); n.ck = n.row.querySelector('.gk-tv__ck');
    paintIcon(n, false); paintCheck(n); paintSel(n);
    if (branch(n)) { addGroup(n); li.setAttribute('aria-expanded', 'false'); }
    if (n.kids) {
      it.children.forEach((c, k) => { const ch = make(c, n, k); n.kids.push(ch); n.group.append(ch.li); });
      if (!n.kids.length) setStatus(n, 'empty');
    }
    return n;
  };
  const walk = (n, fn) => (n.kids || []).forEach((k) => { fn(k); walk(k, fn); });
  const all = (from = top) => { const a = []; walk(from, (n) => a.push(n)); return a; };
  const shown = (n) => { if (!n || n.out) return false; for (let p = n.parent; !p.root; p = p.parent) if (!p.open || p.out) return false; return true; };
  const visible = () => { const a = []; const rec = (n) => (n.kids || []).forEach((k) => { if (k.out) return; a.push(k); if (k.open) rec(k); }); rec(top); return a; };

  /* ---------- the stretchy selection pill (single select) ---------- */
  const selRow = () => { if (!pill || !sel.size) return null; const n = byId.get([...sel][0]); return shown(n) ? n.row : null; };
  const place = (animate) => {
    if (!pill) return;
    const row = selRow(), was = Number(g.getProperty(pill, 'opacity'));
    M.indicator(pill, row, { animate, radius: 9 });
    if (row && !was && !RM()) g.fromTo(pill, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  };
  const place0 = () => place(false);

  /* ---------- focus (one item in the tab order) ---------- */
  let cur = null;
  const focusNode = (n, { focus = true } = {}) => {
    if (!n) return;
    if (cur && cur !== n && cur.li.isConnected) cur.li.tabIndex = -1;
    cur = n; n.li.tabIndex = 0;
    if (focus) { n.li.focus({ preventScroll: true }); n.row.scrollIntoView({ block: 'nearest' }); }
  };

  /* ---------- open / close ---------- */
  const chev = (n, animate) => {
    const s = n.tw.querySelector('svg'); if (!s) return;
    g.killTweensOf(s);
    if (!animate || RM()) g.set(s, { rotation: n.open ? 90 : 0 });
    else g.to(s, { rotation: n.open ? 90 : 0, duration: 0.42, ease: n.open ? 'back.out(2.6)' : 'power2.out' });
  };
  const grow = (n, animate, from) => {
    const ul = n.group;
    g.killTweensOf(ul);
    if (!animate || RM()) { g.set(ul, { clearProps: 'height,opacity' }); place0(); return; }
    g.fromTo(ul, { height: from, opacity: 1 }, { height: 'auto', duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity', onUpdate: place0 });
  };
  const dropIn = (lis) => {
    lis = lis.filter((l) => !l.hidden).slice(0, 14);
    if (RM() || !lis.length) return;
    g.fromTo(lis, { y: -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.36, delay: 0.04, stagger: 0.03, ease: 'power3.out', clearProps: 'transform,opacity' });
  };
  const show = (n, animate = true) => {
    if (!branch(n) || n.open) return false;
    const ul = n.group, was = ul.hidden, h0 = was ? 0 : ul.offsetHeight;
    n.open = true; n.li.setAttribute('aria-expanded', 'true');
    chev(n, animate); paintIcon(n, animate);
    ul.hidden = false;
    if (n.lazy && !n.loading) fetchKids(n);
    grow(n, animate, h0);
    if (was && animate) dropIn([...ul.children]);
    return true;
  };
  const hide = (n, animate = true) => {
    if (!n.open) return false;
    n.open = false; n.li.setAttribute('aria-expanded', 'false');
    chev(n, animate); paintIcon(n, animate);
    if (cur && cur !== n && n.li.contains(cur.li)) focusNode(n, { focus: root.contains(document.activeElement) });
    const ul = n.group;
    g.killTweensOf(ul);
    place0();
    if (!animate || RM() || ul.hidden) { ul.hidden = true; g.set(ul, { clearProps: 'height,opacity' }); return true; }
    g.fromTo(ul, { height: ul.offsetHeight, opacity: 1 }, { height: 0, opacity: 0.2, duration: 0.3, ease: 'power2.inOut', onUpdate: place0,
      onComplete: () => { if (!n.open) ul.hidden = true; g.set(ul, { clearProps: 'height,opacity' }); } });
    return true;
  };
  const setOpen = (n, open, { animate = true, tell = true } = {}) => {
    if (!n || n.root) return false;
    const done = open ? show(n, animate) : hide(n, animate);
    if (done && tell) o.onToggle?.(n.id, open, api);
    return done;
  };

  /* ---------- children loaded on first open ---------- */
  const settle = (n) => {      // starting state of a node (and what's below it) from its item
    if (o.checkable && n.item.checked && n.checked !== 'true') setCheck(n, 'true');
    if (!none && n.item.selected && !n.disabled && (multi || !sel.size)) { sel.add(n.id); paintSel(n); }
    (n.kids || []).forEach(settle);
    if (n.item.open) show(n, false);
  };
  const fetchKids = async (n) => {
    if (!o.load) { n.lazy = false; n.kids = []; setStatus(n, 'empty'); return; }
    n.loading = true; n.li.setAttribute('aria-busy', 'true'); setStatus(n, 'loading');
    let items = null;
    try { items = await o.load(n.item, api); } catch { items = null; }
    if (ac.signal.aborted || !byId.has(n.id)) return;
    n.loading = false; n.li.removeAttribute('aria-busy');
    if (!Array.isArray(items)) { setStatus(n, 'error'); say(W.error); return; }
    const h0 = n.group.hidden ? 0 : n.group.offsetHeight;
    n.lazy = false; n.kids = [];
    setStatus(n, null);
    items.forEach((it, k) => { const c = make(it, n, k); n.kids.push(c); n.group.append(c.li); });
    if (!n.kids.length) setStatus(n, 'empty');
    if (o.checkable && n.checked === 'true') { n.kids.forEach((c) => { if (!c.disabled) down(c, 'true', []); }); all(n).forEach((x) => paintCheck(x)); }
    n.kids.forEach(settle);
    if (o.checkable) { const ch = []; up(n, ch); ch.forEach((x) => paintCheck(x)); }
    if (query) filter(query);
    if (n.open && !n.group.hidden) { grow(n, true, h0); dropIn(n.kids.map((c) => c.li)); }
    say(W.loaded(n.kids.length));
  };

  /* ---------- checkboxes ---------- */
  const down = (x, v, changed) => {
    if (x.checked !== v) { x.checked = v; changed.push(x); }
    (x.kids || []).forEach((k) => { if (!k.disabled) down(k, v, changed); });
  };
  const up = (n, changed) => {
    for (let p = n.root ? null : n; p && !p.root; p = p.parent) {
      if (!p.kids?.length) continue;
      const s = p.kids.every((k) => k.checked === 'true') ? 'true' : p.kids.every((k) => k.checked === 'false') ? 'false' : 'mixed';
      if (p.checked !== s) { p.checked = s; changed.push(p); }
    }
  };
  const setCheck = (n, v, animate = false) => {
    const changed = [];
    down(n, v, changed); up(n, changed);   // n itself too: a locked item below keeps it at “some”
    const v2 = visible();
    changed.sort((a, b) => v2.indexOf(a) - v2.indexOf(b));
    let k = 0;
    changed.forEach((x) => paintCheck(x, animate && shown(x), shown(x) ? Math.min(k++, 12) * 0.025 : 0));
    return changed.length > 0;
  };
  const toggleCheck = (n) => {
    if (!o.checkable || n.disabled) return;
    const free = all(n).filter((x) => !x.disabled && !x.kids?.length);    // what a click can change below
    const full = n.checked === 'true' || (n.checked === 'mixed' && free.length > 0 && free.every((x) => x.checked === 'true'));
    if (setCheck(n, full ? 'false' : 'true', true)) o.onCheck?.(api.checked, api);
  };

  /* ---------- selection ---------- */
  let anchor = null;
  const ordered = () => all().filter((n) => sel.has(n.id)).map((n) => n.id);
  const selectOnly = (n) => {
    const old = [...sel]; sel.clear();
    old.forEach((id) => byId.get(id) && paintSel(byId.get(id)));
    if (n) { sel.add(n.id); paintSel(n); }
  };
  const choose = (n, { add = false, range = false, tell = true, animate = true } = {}) => {
    if (none || !n || n.disabled) return false;
    const before = ordered().join('\n');
    if (multi && range && anchor && byId.has(anchor.id)) {
      const v = visible(), a = v.indexOf(anchor), b = v.indexOf(n);
      if (a < 0 || b < 0) { selectOnly(n); anchor = n; }
      else {
        if (!add) selectOnly(null);
        v.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((m) => { if (!m.disabled) { sel.add(m.id); paintSel(m); } });
      }
    } else if (multi && add) { if (sel.has(n.id)) sel.delete(n.id); else sel.add(n.id); paintSel(n); anchor = n; }
    else { selectOnly(n); anchor = n; }
    place(animate);
    const changed = ordered().join('\n') !== before;
    if (changed && tell) o.onSelect?.(api.value, n.item, api);
    return changed;
  };
  const activate = (n) => {
    if (branch(n)) { setOpen(n, !n.open); return; }
    if (!n.disabled) o.onActivate?.(n.item, api);
  };

  /* ---------- filter ---------- */
  let query = '', pre = null;
  const paintLabel = (n, q) => {
    if (!q) { n.lb.textContent = n.label; return; }
    const s = n.label, sl = s.toLowerCase(), ql = q.toLowerCase();
    let i = 0, j, h = '';
    while ((j = sl.indexOf(ql, i)) >= 0) { h += `${esc(s.slice(i, j))}<mark class="gk-tv__hit">${esc(s.slice(j, j + q.length))}</mark>`; i = j + q.length; }
    n.lb.innerHTML = h + esc(s.slice(i));
  };
  const filter = (text = '') => {
    const q = String(text).trim(), ql = q.toLowerCase();
    if (q && !pre) pre = new Set(all().filter((n) => n.open).map((n) => n.id));
    let count = 0;
    const rec = (n, inside) => {
      const hit = !!q && n.label.toLowerCase().includes(ql);
      if (hit) count++;
      let below = false;
      (n.kids || []).forEach((k) => { if (rec(k, inside || hit)) below = true; });
      const keep = !q || hit || below || inside;
      n.out = !keep; n.li.hidden = !keep;
      paintLabel(n, hit ? q : '');
      if (branch(n)) {
        const want = q ? below : pre ? pre.has(n.id) : n.open;
        if (want && !n.open && !(n.lazy && !q)) show(n, false); else if (!want && n.open) hide(n, false);
      }
      return hit || below;
    };
    top.kids.forEach((k) => rec(k, false));
    if (!q) pre = null;
    query = q;
    root.classList.toggle('gk-is-filtered', !!q);
    if (cur && !shown(cur)) { const f = visible()[0]; if (f) focusNode(f, { focus: false }); }
    place0();
    return count;
  };

  /* ---------- events ---------- */
  const nodeOf = (t) => { const li = t.closest?.('.gk-tv__item'); return li && li.closest('.gk-tv') === root ? byId.get(li.dataset.id) : null; };
  on(list, 'click', (e) => {
    const retry = e.target.closest('.gk-tv__retry');
    if (retry) { const p = nodeOf(retry); if (p && !p.loading) { p.lazy = true; fetchKids(p); } return; }
    if (!e.target.closest('.gk-tv__row')) return;
    const n = nodeOf(e.target); if (!n) return;
    focusNode(n);
    if (e.target.closest('.gk-tv__tw')) { if (branch(n)) setOpen(n, !n.open); return; }
    if (o.checkable && (e.target.closest('.gk-tv__ck') || none)) { toggleCheck(n); return; }
    const mod = multi && (e.metaKey || e.ctrlKey || e.shiftKey);
    if (!n.disabled) choose(n, { add: multi && (e.metaKey || e.ctrlKey), range: multi && e.shiftKey });
    if (branch(n) && o.openOnClick && !mod) setOpen(n, !n.open);
  });
  on(list, 'dblclick', (e) => { if (!e.target.closest('.gk-tv__row') || e.target.closest('.gk-tv__tw, .gk-tv__ck')) return; const n = nodeOf(e.target); if (n && !branch(n) && !n.disabled) o.onActivate?.(n.item, api); });
  on(list, 'mousedown', (e) => { if (multi && e.shiftKey) e.preventDefault(); });
  on(list, 'focusin', (e) => { const n = nodeOf(e.target); if (n && e.target === n.li && cur !== n) focusNode(n, { focus: false }); });

  let buf = '', bufT = 0;
  on(list, 'keydown', (e) => {
    const n = nodeOf(e.target); if (!n || e.target !== n.li) return;
    const v = visible(), i = v.indexOf(n), k = e.key;
    const go = (m) => {
      e.preventDefault(); if (!m) return;
      focusNode(m);
      if (single) choose(m);
      else if (multi && e.shiftKey) choose(m, { range: true });
    };
    if (k === 'ArrowDown') go(v[i + 1]);
    else if (k === 'ArrowUp') go(v[i - 1]);
    else if (k === 'Home') go(v[0]);
    else if (k === 'End') go(v[v.length - 1]);
    else if (k === 'ArrowRight') {
      e.preventDefault();
      if (branch(n) && !n.open) setOpen(n, true);
      else if (n.open) { const f = (n.kids || []).find((c) => !c.out); if (f) go(f); }
    } else if (k === 'ArrowLeft') {
      e.preventDefault();
      if (n.open) setOpen(n, false); else if (!n.parent.root) go(n.parent);
    } else if (k === 'Enter') { e.preventDefault(); if (!none) choose(n); activate(n); }
    else if (k === ' ') { e.preventDefault(); if (o.checkable) toggleCheck(n); else choose(n, { add: multi }); }
    else if (k === '*') { e.preventDefault(); n.parent.kids.forEach((s) => { if (!s.out && !(s.lazy && s !== n)) setOpen(s, true); }); }
    else if (multi && (e.ctrlKey || e.metaKey) && k.toLowerCase() === 'a') {
      e.preventDefault(); selectOnly(null);
      v.forEach((m) => { if (!m.disabled) { sel.add(m.id); paintSel(m); } });
      o.onSelect?.(api.value, n.item, api);
    } else if (k.length === 1 && /\S/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      clearTimeout(bufT); buf += k.toLowerCase(); bufT = setTimeout(() => { buf = ''; }, 650);
      const from = buf.length === 1 ? i + 1 : i;
      const m = [...v.slice(from), ...v.slice(0, from)].find((x) => x.label.toLowerCase().startsWith(buf));
      if (m) go(m);
    }
  });

  /* keep the pill on its row when the layout changes */
  let raf = 0;
  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place0); });
  ro.observe(list);

  /* ---------- build ---------- */
  (o.items || []).forEach((it, i) => { const n = make(it, top, i); top.kids.push(n); list.append(n.li); });
  top.kids.forEach(settle);
  if (o.checkable && o.checked) [].concat(o.checked).forEach((id) => { const n = byId.get(String(id)); if (n) setCheck(n, 'true'); });
  if (!none && o.value != null) { selectOnly(null); [].concat(o.value).slice(0, multi ? Infinity : 1).forEach((id) => { const n = byId.get(String(id)); if (n && !n.disabled) { sel.add(n.id); paintSel(n); } }); }
  focusNode((sel.size && byId.get([...sel][0])) || top.kids[0], { focus: false });
  place0();
  document.fonts?.ready.then(() => { if (!ac.signal.aborted) place0(); });

  /* ---------- add / remove / rename ---------- */
  const add = (parentId, item, index) => {
    const p = parentId == null ? top : byId.get(String(parentId));
    if (!p || !item || (p.lazy && !p.root)) return null;
    if (!p.root && !branch(p)) { p.kids = []; addGroup(p); p.li.setAttribute('aria-expanded', 'false'); paintIcon(p, false); }
    const n = make(item, p, p.kids.length);
    const at = index == null ? p.kids.length : clamp(+index || 0, 0, p.kids.length);
    const next = p.kids[at];
    p.kids.splice(at, 0, n);
    if (!p.root) setStatus(p, null);
    p.group.insertBefore(n.li, next ? next.li : null);
    settle(n);
    if (o.checkable) { if (!p.root && p.checked === 'true') down(n, 'true', []); paintCheck(n); all(n).forEach((x) => paintCheck(x)); const ch = []; up(p, ch); ch.forEach((x) => paintCheck(x)); }
    if (query) filter(query);
    if (!p.root && !p.open) setOpen(p, true);
    if (!RM() && shown(n)) {
      g.fromTo(n.li, { height: 0, opacity: 0, overflow: 'hidden' }, { height: 'auto', opacity: 1, duration: 0.36, ease: 'power3.out', clearProps: 'height,opacity,overflow', onUpdate: place0 });
      n.row.classList.remove('gk-is-new'); void n.row.offsetWidth; n.row.classList.add('gk-is-new');
      on(n.row, 'animationend', () => n.row.classList.remove('gk-is-new'), { once: true });
    }
    return n.id;
  };
  const remove = (id) => {
    const n = byId.get(String(id)); if (!n) return false;
    const p = n.parent, v = visible(), had = n.li.contains(document.activeElement);
    if (cur && (cur === n || n.li.contains(cur.li))) {
      const i = v.indexOf(n);
      const m = v.slice(i + 1).find((x) => !n.li.contains(x.li)) ?? v.slice(0, Math.max(0, i)).reverse().find((x) => !n.li.contains(x.li)) ?? null;
      cur = null;
      if (m) focusNode(m, { focus: had });
    }
    let lost = false;
    [n, ...all(n)].forEach((x) => { byId.delete(x.id); if (sel.delete(x.id)) lost = true; if (anchor === x) anchor = null; });
    p.kids.splice(p.kids.indexOf(n), 1);
    if (o.checkable && !p.root) { const ch = []; up(p, ch); ch.forEach((x) => paintCheck(x, true)); }
    const li = n.li;
    const end = () => { li.remove(); if (!p.root && !p.kids.length) setStatus(p, 'empty'); place0(); };
    place0();
    if (RM() || !shown(n)) end();
    else g.to(li, { height: 0, opacity: 0, overflow: 'hidden', duration: 0.28, ease: 'power2.inOut', onUpdate: place0, onComplete: end });
    if (lost) o.onSelect?.(api.value, null, api);
    return true;
  };
  const rename = (id, label) => {
    const n = byId.get(String(id)); if (!n) return false;
    n.label = String(label ?? '');
    paintLabel(n, query && n.label.toLowerCase().includes(query.toLowerCase()) ? query : '');
    if (!RM() && shown(n)) g.fromTo(n.lb, { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    return true;
  };
  const reveal = (id, { select = true, focus = true } = {}) => {
    const n = byId.get(String(id)); if (!n || n.out) return false;
    const chain = []; for (let p = n.parent; !p.root; p = p.parent) chain.unshift(p);
    chain.forEach((p) => setOpen(p, true));
    if (select && !n.disabled) choose(n);
    focusNode(n, { focus: false });
    g.delayedCall(RM() ? 0 : 0.42, () => {
      if (ac.signal.aborted || !n.li.isConnected) return;
      if (focus) n.li.focus({ preventScroll: true });
      n.row.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
    });
    return true;
  };

  const info = (n) => n && { id: n.id, label: n.label, item: n.item, depth: n.depth, parent: n.parent.root ? null : n.parent.id,
    open: n.open, selected: sel.has(n.id), checked: n.checked === 'mixed' ? 'mixed' : n.checked === 'true', branch: branch(n), loaded: !n.lazy };

  const api = {
    root, el: root,
    get value() { return ordered(); },
    get checked() { return all().filter((n) => n.checked === 'true').map((n) => n.id); },
    get checkedLeaves() { return all().filter((n) => n.checked === 'true' && !n.kids?.length && !n.lazy).map((n) => n.id); },
    get: (id) => info(byId.get(String(id))),
    select(ids) {
      if (none) return false;
      const want = ids == null ? [] : [].concat(ids).map(String).filter((id) => byId.has(id) && !byId.get(id).disabled);
      const before = ordered().join('\n');
      selectOnly(null);
      (multi ? want : want.slice(0, 1)).forEach((id) => { sel.add(id); paintSel(byId.get(id)); });
      place(true);
      return ordered().join('\n') !== before;
    },
    check(id, onOff = true) { const n = byId.get(String(id)); return !!n && o.checkable && setCheck(n, onOff ? 'true' : 'false', true); },
    open: (id) => setOpen(byId.get(String(id)), true),
    close: (id) => setOpen(byId.get(String(id)), false),
    toggle: (id) => { const n = byId.get(String(id)); return n ? setOpen(n, !n.open) : false; },
    expandAll() {
      const todo = all().filter((n) => branch(n) && !n.open && !n.out && !n.lazy);
      const now = todo.filter(shown);
      todo.filter((n) => !now.includes(n)).forEach((n) => setOpen(n, true, { animate: false }));
      now.forEach((n) => setOpen(n, true));
    },
    collapseAll() {
      const open = all().filter((n) => n.open);
      open.filter((n) => n.parent.root).forEach((n) => setOpen(n, false));
      open.filter((n) => !n.parent.root).forEach((n) => setOpen(n, false, { animate: false }));
    },
    reveal, filter, add, remove, rename,
    destroy() {
      ac.abort(); ro.disconnect(); cancelAnimationFrame(raf); clearTimeout(bufT);
      g.killTweensOf(root.querySelectorAll('*')); if (pill) g.killTweensOf(pill.__st ?? {});
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
