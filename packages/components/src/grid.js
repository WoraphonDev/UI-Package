/* Data grid: a table people can search, filter, sort, page through and edit in place.
   grid(el, { columns, rows, … }) draws everything into el and returns a small API.
   Rows glide to their new place when the list is sorted or filtered (FLIP), new rows
   slide in, deleted rows fold away, and a saved cell gives a small flash. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, styleAttr } from '@gecko-ui-kit/motion';
import { icon, esc, chk, empty, btn } from './core.js';
import { runEnhancers } from './bindall.js';
import { uid } from './util.js';


const TYPES = { text: 1, number: 1, select: 1, bool: 1, date: 1 };
const cmp = (a, b) => (a == null || a === '' ? 1 : b == null || b === '' ? -1 : typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }));
const optList = (col) => (col.options || []).map((o) => (Array.isArray(o) ? o : [o, o]));
const optLabel = (col, v) => optList(col).find(([id]) => String(id) === String(v))?.[1] ?? v;

/**
 * grid(el, {
 *   columns: [{ key, label, type: 'text'|'number'|'select'|'bool'|'date', options, edit, filter,
 *               align: 'right', width, wrap, render(value, row), format(value, row), validate(value, row) → 'error'|'' , sort: false }],
 *   rows: [...], id: 'id',
 *   search: true, searchPlaceholder, pageSize: 8 (0 = no pages), select: false, add: false, remove: false,
 *   density: 'comfy'|'compact', stripes: false, newRow: () => ({}), emptyText,
 *   onChange(row, key, value, old), onAdd(row), onRemove(rows), onView({ rows, total }) })
 */
export const grid = (el, opts = {}) => {
  el = typeof el === 'string' ? document.querySelector(el) : el;
  el.__gd?.destroy();                // a second grid() on the same element replaces the first (no doubled clicks)
  const ac = new AbortController(), on = { signal: ac.signal };
  const o = { id: 'id', search: true, pageSize: 8, select: false, add: false, remove: false, density: 'comfy', stripes: false,
    searchPlaceholder: 'Search…', emptyText: 'Nothing matches', addLabel: 'Add row', ...opts };
  const cols = (o.columns || []).map((c) => ({ type: 'text', ...c, type: TYPES[c.type] ? c.type : 'text' }));
  let data = (o.rows || []).map((r) => ({ ...r }));
  data.forEach((r) => { r[o.id] ??= uid('r'); });
  const st = { q: '', filters: {}, sort: null, dir: 1, page: 0, sel: new Set() };
  const idOf = (r) => String(r[o.id]);

  /* ---------- shell ---------- */
  const filterCols = cols.filter((c) => c.filter && (c.type === 'select' || c.type === 'bool' || c.options));
  el.classList.add('gk-gd', `gk-gd--${o.density}`);
  el.classList.toggle('gk-gd--stripes', !!o.stripes);
  el.innerHTML = `
    ${o.search || filterCols.length || o.add ? `<div class="gk-gd__bar">
      ${o.search ? `<label class="gk-searchbox gk-gd__search">${icon('search')}<input class="gk-input gk-input--sm" type="search" placeholder="${esc(o.searchPlaceholder)}" aria-label="${esc(o.searchPlaceholder)}"></label>` : ''}
      ${filterCols.map((c) => `<select class="gk-input gk-input--sm gk-gd__filter" data-key="${esc(c.key)}" aria-label="Filter ${esc(c.label)}">
        <option value="">${esc(c.filterLabel || `Any ${c.label.toLowerCase()}`)}</option>
        ${(c.type === 'bool' ? [['true', 'Yes'], ['false', 'No']] : optList(c)).map(([id, l]) => `<option value="${esc(id)}">${esc(l)}</option>`).join('')}</select>`).join('')}
      <span class="gk-gd__grow"></span>
      ${o.add ? btn(esc(o.addLabel), { variant: 'primary', size: 'sm', icon: 'plus', cls: 'gk-gd__add' }) : ''}
    </div>` : ''}
    <div class="gk-gd__sel" hidden><span class="gk-gd__selcount"></span>${o.remove ? btn('Delete', { variant: 'danger', size: 'sm', icon: 'trash', cls: 'gk-gd__del' }) : ''}<button type="button" class="gk-gd__clearsel">Clear</button></div>
    <div class="gk-table-wrap gk-gd__wrap"><table class="gk-table gk-gd__table">
      <thead><tr>
        ${o.select ? `<th class="gk-gd__ck">${chk(false, 'Select all rows', 'data-all')}</th>` : ''}
        ${cols.map((c) => `<th${c.width ? `${styleAttr(`width:${c.width}`)}` : ''} class="${c.align === 'right' ? 'gk-r' : ''}" data-key="${esc(c.key)}"${c.sort === false ? '' : ' aria-sort="none"'}>${c.sort === false ? esc(c.label) : `<button type="button" class="gk-gd__sort">${esc(c.label)}<span class="gk-gd__arrow">${icon('down')}</span></button>`}</th>`).join('')}
        ${o.remove && !o.select ? '<th class="gk-gd__act"><span class="gk-sr">Actions</span></th>' : ''}
      </tr></thead>
      <tbody></tbody>
    </table></div>
    <div class="gk-gd__foot"><span class="gk-gd__count"></span><span class="gk-gd__pager"></span></div>`;
  const $ = (s) => el.querySelector(s);
  const tbody = $('tbody'), selBar = $('.gk-gd__sel');
  runEnhancers(el); // filter <select>s become the animated dropdown when @gecko-ui-kit/overlays is loaded

  /* ---------- what is shown ---------- */
  const view = () => {
    const q = st.q.trim().toLowerCase();
    let rows = data.filter((r) => Object.entries(st.filters).every(([k, v]) => v === '' || String(r[k]) === v));
    if (q) rows = rows.filter((r) => cols.some((c) => String(c.type === 'select' ? optLabel(c, r[c.key]) : r[c.key] ?? '').toLowerCase().includes(q)));
    if (st.sort) { const k = st.sort; rows = [...rows].sort((a, b) => cmp(a[k], b[k]) * st.dir); }
    return rows;
  };
  const pages = (n) => (o.pageSize ? Math.max(1, Math.ceil(n / o.pageSize)) : 1);

  const fmt = (c, r) => {
    const v = r[c.key];
    if (c.render) return c.render(v, r);
    if (c.type === 'bool') return chk(!!v, c.label, `data-bool="${esc(c.key)}"${c.edit ? '' : ' disabled'}`);
    const txt = c.format ? c.format(v, r) : c.type === 'number' ? (v === '' || v == null ? '' : Number(v).toLocaleString()) : c.type === 'select' ? optLabel(c, v) : v;
    return txt === '' || txt == null ? '<span class="gk-gd__blank">—</span>' : esc(txt);
  };
  const rowHTML = (r) => `<tr data-id="${esc(idOf(r))}"${st.sel.has(idOf(r)) ? ' class="gk-is-sel"' : ''}>
    ${o.select ? `<td class="gk-gd__ck">${chk(st.sel.has(idOf(r)), 'Select row', 'data-row')}</td>` : ''}
    ${cols.map((c) => { const ed = c.edit && c.type !== 'bool'; const wrap = c.wrap ?? c.type === 'text'; return `<td data-key="${esc(c.key)}" class="${c.align === 'right' ? 'gk-r ' : ''}${wrap ? 'gk-gd__wrap ' : ''}${ed ? 'gk-gd__ed' : ''}"${ed ? ' tabindex="0"' : ''}>${fmt(c, r)}</td>`; }).join('')}
    ${o.remove && !o.select ? `<td class="gk-gd__act"><button type="button" class="gk-iconbtn gk-iconbtn--sm gk-gd__rm" aria-label="Delete row">${icon('trash')}</button></td>` : ''}
  </tr>`;

  /* ---------- draw (with FLIP so rows glide) ---------- */
  let shown = [];
  const draw = ({ flip = true, dir = 0 } = {}) => {
    const all = view(), n = pages(all.length);
    st.page = Math.min(st.page, n - 1);
    const slice = o.pageSize ? all.slice(st.page * o.pageSize, st.page * o.pageSize + o.pageSize) : all;
    const before = new Map($$('tr[data-id]', tbody).map((tr) => [tr.dataset.id, tr.getBoundingClientRect().top]));
    shown = slice;
    tbody.innerHTML = slice.length ? slice.map(rowHTML).join('')
      : `<tr class="gk-gd__none"><td colspan="${cols.length + (o.select ? 1 : 0) + (o.remove && !o.select ? 1 : 0)}">${empty('search', esc(o.emptyText), 'Try another word or clear the filters.', btn('Clear filters', { size: 'sm', cls: 'gk-gd__reset' }))}</td></tr>`;
    if (!RM()) {
      const fresh = [];
      $$('tr[data-id]', tbody).forEach((tr) => {
        const was = before.get(tr.dataset.id);
        if (was == null || dir) fresh.push(tr);
        else if (flip) { const dy = was - tr.getBoundingClientRect().top; if (Math.abs(dy) > 1) g.fromTo(tr, { y: dy }, { y: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform' }); }
      });
      if (fresh.length) M.slide(fresh, { x: dir * 18, y: dir ? 0 : 10, stagger: 0.025, duration: 0.45 });
      const none = $('.gk-gd__none .gk-empty'); if (none) M.rise(none, { y: 12 });
    }
    foot(all.length, n);
    syncHead();
    o.onView?.({ rows: all, total: data.length });
  };

  const foot = (count, n) => {
    const a = count ? st.page * (o.pageSize || count) + 1 : 0, b = o.pageSize ? Math.min(count, a + o.pageSize - 1) : count;
    $('.gk-gd__count').innerHTML = count === data.length ? `${a}–${b} of <b>${count}</b>` : `${a}–${b} of <b>${count}</b> <span class="gk-gd__muted">· ${data.length} in all</span>`;
    const p = $('.gk-gd__pager');
    if (!o.pageSize || n < 2) { p.innerHTML = ''; return; }
    const nums = [...Array(n).keys()].filter((i) => n <= 7 || i === 0 || i === n - 1 || Math.abs(i - st.page) <= 1);
    let last = -1, html = '';
    nums.forEach((i) => { if (i - last > 1) html += '<span class="gk-gd__gap">…</span>'; html += `<button type="button" class="gk-gd__pg" data-p="${i}"${i === st.page ? ' aria-current="page"' : ''}>${i + 1}</button>`; last = i; });
    p.innerHTML = `<button type="button" class="gk-iconbtn gk-iconbtn--sm" data-p="${st.page - 1}" aria-label="Previous page"${st.page === 0 ? ' disabled' : ''}>${icon('chevL')}</button>${html}<button type="button" class="gk-iconbtn gk-iconbtn--sm" data-p="${st.page + 1}" aria-label="Next page"${st.page >= n - 1 ? ' disabled' : ''}>${icon('chevR')}</button>`;
  };

  const syncHead = () => {
    $$('th[aria-sort]', el).forEach((th) => th.setAttribute('aria-sort', th.dataset.key === st.sort ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'));
    const all = $('[data-all]');
    if (all) {
      const ids = shown.map(idOf), on = ids.filter((id) => st.sel.has(id)).length;
      all.setAttribute('aria-checked', on && on === ids.length ? 'true' : on ? 'mixed' : 'false');
    }
    const n = st.sel.size, wasHidden = selBar.hidden;
    selBar.hidden = !n;
    $('.gk-gd__selcount').textContent = `${n} selected`;
    if (n && wasHidden && !RM()) g.fromTo(selBar, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out', clearProps: 'all' });
  };

  /* ---------- editing ---------- */
  let editing = null;
  const colOf = (td) => cols.find((c) => c.key === td.dataset.key);
  const rowOf = (td) => data.find((r) => idOf(r) === td.closest('tr').dataset.id);

  const startEdit = (td, seed) => {
    if (editing) commit();
    const c = colOf(td), r = rowOf(td); if (!c || !r) return;
    const v = r[c.key] ?? '';
    td.classList.add('gk-is-editing');
    td.innerHTML = c.type === 'select'
      ? `<select class="gk-input gk-input--sm gk-gd__input" aria-label="${esc(c.label)}">${optList(c).map(([id, l]) => `<option value="${esc(id)}"${String(id) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
      : `<input class="gk-input gk-input--sm gk-gd__input" type="${c.type === 'number' ? 'number' : c.type === 'date' ? 'date' : 'text'}" value="${esc(seed ?? v)}" aria-label="${esc(c.label)}"${c.min != null ? ` min="${c.min}"` : ''}${c.max != null ? ` max="${c.max}"` : ''}${c.step != null ? ` step="${c.step}"` : ''}>`;
    const inp = td.querySelector('.gk-gd__input');
    // a select cell becomes the animated dropdown when @gecko-ui-kit/overlays is loaded (else it stays the browser's own)
    if (c.type === 'select') runEnhancers(td);
    const dd = inp.__dd, face = dd ? dd.button : inp;
    editing = { td, c, r, inp };
    face.focus();
    if (seed == null && inp.select) inp.select();
    if (!RM()) g.fromTo(face, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' });
    face.addEventListener('keydown', onEditKey);
    if (c.type === 'select') inp.addEventListener('change', () => commit());
    if (!dd) { inp.addEventListener('blur', () => editing?.inp === inp && commit(null, true)); return; }
    // The list opens in a layer outside the cell, so leaving the button for the list is not leaving the cell.
    // The edit ends when a choice is made (change), or when the list or the button lets go of focus elsewhere.
    const left = () => setTimeout(() => {
      if (editing?.inp === inp && face.getAttribute('aria-expanded') !== 'true' && document.activeElement !== face) commit(null, true);
    });
    face.addEventListener('blur', left);
    new MutationObserver(() => face.getAttribute('aria-expanded') === 'false' && left()).observe(face, { attributes: true, attributeFilter: ['aria-expanded'] });
    if (seed == null) dd.open();
  };

  const finish = (td, r, c) => { td.classList.remove('gk-is-editing', 'gk-is-bad'); td.innerHTML = fmt(c, r); };

  /** Save the open editor. Returns false (and keeps it open) when validate() says no. */
  const commit = (move, blurred = false) => {
    if (!editing) return true;
    const { td, c, r, inp } = editing;
    let v = inp.value;
    if (c.type === 'number') v = v === '' ? '' : Number(v);
    const err = c.type === 'number' && v !== '' && Number.isNaN(v) ? 'Enter a number' : c.validate?.(v, r) || '';
    if (err) {
      if (blurred) { editing = null; finish(td, r, c); M.shake(td.firstElementChild || td); return false; } // clicked away: keep the old value
      td.classList.add('gk-is-bad');
      let tip = td.querySelector('.gk-gd__err');
      if (!tip) { tip = document.createElement('small'); tip.className = 'gk-gd__err'; tip.setAttribute('role', 'alert'); td.append(tip); }
      tip.textContent = err;
      M.shake(inp); inp.focus();
      return false;
    }
    editing = null;
    const old = r[c.key];
    const changed = String(old ?? '') !== String(v ?? '');
    if (changed) r[c.key] = v;
    finish(td, r, c);
    if (changed) { M.flash(td.firstElementChild || td); td.classList.add('gk-is-saved'); setTimeout(() => td.classList.remove('gk-is-saved'), 900); o.onChange?.(r, c.key, v, old); }
    if (move) moveFrom(td, move); else if (td.isConnected) td.focus({ preventScroll: true });
    return true;
  };
  const cancel = () => { if (!editing) return; const { td, c, r } = editing; editing = null; finish(td, r, c); td.focus({ preventScroll: true }); };

  const cells = () => $$('td.gk-gd__ed', tbody);
  const moveFrom = (td, step) => {
    const list = cells(), i = list.indexOf(td);
    if (step === 'down' || step === 'up') {
      const k = [...td.parentElement.children].indexOf(td), tr = step === 'down' ? td.parentElement.nextElementSibling : td.parentElement.previousElementSibling;
      (tr?.children[k]?.classList.contains('gk-gd__ed') ? tr.children[k] : td).focus();
    } else (list[i + step] || td).focus();
  };

  function onEditKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
    else if (e.key === 'Enter') { e.preventDefault(); commit(e.shiftKey ? 'up' : 'down'); }
    else if (e.key === 'Tab') { e.preventDefault(); commit(e.shiftKey ? -1 : 1); const nx = document.activeElement; if (nx?.classList.contains('gk-gd__ed') && nx !== editing?.td) startEdit(nx); }
  }

  /* ---------- rows ---------- */
  const add = (row = {}) => {
    const r = { ...(o.newRow?.() || {}), ...row }; r[o.id] ??= uid('r');
    data.unshift(r);
    st.q = ''; const s = $('.gk-gd__search input'); if (s) s.value = '';
    st.page = 0; draw();
    const tr = tbody.querySelector(`tr[data-id="${CSS.escape(idOf(r))}"]`);
    if (tr) {
      tr.classList.add('gk-is-new'); setTimeout(() => tr.classList.remove('gk-is-new'), 1400);
      const first = tr.querySelector('td.gk-gd__ed'); if (first) startEdit(first);
    }
    o.onAdd?.(r);
    return r;
  };
  const remove = (ids) => {
    ids = [].concat(ids).map(String);
    const gone = data.filter((r) => ids.includes(idOf(r)));
    if (!gone.length) return;
    const trs = ids.map((id) => tbody.querySelector(`tr[data-id="${CSS.escape(id)}"]`)).filter(Boolean);
    const done = () => { data = data.filter((r) => !ids.includes(idOf(r))); ids.forEach((id) => st.sel.delete(id)); draw(); o.onRemove?.(gone); };
    if (RM() || !trs.length) return done();
    rmTl?.kill();
    rmTl = g.timeline({ onComplete: done })
      .to(trs, { opacity: 0, x: -24, duration: 0.25, ease: 'power2.in', stagger: 0.03 })
      .to(trs.flatMap((tr) => [...tr.children]), { paddingTop: 0, paddingBottom: 0, fontSize: 0, lineHeight: 0, duration: 0.28, ease: 'power2.inOut' }, '-=0.05');
  };

  /* ---------- events ---------- */
  let qt, rmTl = null;
  $('.gk-gd__search input')?.addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => { st.q = e.target.value; st.page = 0; draw(); }, 120); });
  $$('.gk-gd__filter', el).forEach((s) => s.addEventListener('change', () => { st.filters[s.dataset.key] = s.value; st.page = 0; draw(); }));

  el.addEventListener('click', (e) => {
    const t = e.target;
    const sortBtn = t.closest('.gk-gd__sort');
    if (sortBtn) {
      const k = sortBtn.closest('th').dataset.key;
      if (st.sort !== k) { st.sort = k; st.dir = 1; } else if (st.dir === 1) st.dir = -1; else st.sort = null;
      return draw();
    }
    const pg = t.closest('[data-p]');
    if (pg && !pg.disabled) { const to = +pg.dataset.p; if (to !== st.page) { const dir = to > st.page ? 1 : -1; st.page = to; draw({ dir }); } return; }
    if (t.closest('.gk-gd__add')) return add();
    if (t.closest('.gk-gd__reset')) return api.reset();
    if (t.closest('.gk-gd__rm')) return remove(t.closest('tr').dataset.id);
    if (t.closest('.gk-gd__del')) return remove([...st.sel]);
    if (t.closest('.gk-gd__clearsel')) { st.sel.clear(); $$('[data-row]', tbody).forEach((b) => b.setAttribute('aria-checked', 'false')); $$('tr.gk-is-sel', tbody).forEach((tr) => tr.classList.remove('gk-is-sel')); return syncHead(); }
    const ck = t.closest('.gk-check');
    if (ck && !ck.disabled) {
      e.stopPropagation();
      if (ck.hasAttribute('data-all')) {
        const on = ck.getAttribute('aria-checked') !== 'true';
        shown.forEach((r) => (on ? st.sel.add(idOf(r)) : st.sel.delete(idOf(r))));
        $$('[data-row]', tbody).forEach((b) => { b.setAttribute('aria-checked', on); b.closest('tr').classList.toggle('gk-is-sel', on); });
      } else if (ck.hasAttribute('data-row')) {
        const id = ck.closest('tr').dataset.id, on = !st.sel.has(id);
        on ? st.sel.add(id) : st.sel.delete(id);
        ck.setAttribute('aria-checked', on); ck.closest('tr').classList.toggle('gk-is-sel', on);
      } else if (ck.dataset.bool) {
        const r = rowOf(ck.closest('td')), k = ck.dataset.bool, old = !!r[k];
        r[k] = !old; ck.setAttribute('aria-checked', !old); o.onChange?.(r, k, !old, old);
      }
      M.pop(ck); return syncHead();
    }
    const td = t.closest('td.gk-gd__ed');
    if (td && !td.classList.contains('gk-is-editing')) startEdit(td);
  }, on);

  tbody.addEventListener('keydown', (e) => {
    const td = e.target.closest?.('td.gk-gd__ed'); if (!td || td.classList.contains('gk-is-editing')) return;
    const k = e.key;
    if (k === 'Enter' || k === 'F2') { e.preventDefault(); startEdit(td); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); moveFrom(td, k === 'ArrowDown' ? 'down' : 'up'); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); moveFrom(td, k === 'ArrowRight' ? 1 : -1); }
    else if ((k === 'Backspace' || k === 'Delete') && colOf(td)?.type !== 'select') { e.preventDefault(); startEdit(td, ''); }
    else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && colOf(td)?.type !== 'select') { e.preventDefault(); startEdit(td, k); }
  });

  /* ---------- API ---------- */
  const api = {
    el,
    /** Every row (a copy), after edits. */
    rows: () => data.map((r) => ({ ...r })),
    /** The rows that pass the search and filters, in the shown order. */
    visible: () => view().map((r) => ({ ...r })),
    setRows(rows) { data = rows.map((r) => ({ ...r })); data.forEach((r) => { r[o.id] ??= uid('r'); }); st.sel.clear(); draw({ flip: false }); },
    setItems(rows) { return api.setRows(rows); },
    search(q) { st.q = q; const s = $('.gk-gd__search input'); if (s) s.value = q; st.page = 0; draw(); },
    filter(key, value = '') { st.filters[key] = String(value); const s = el.querySelector(`.gk-gd__filter[data-key="${CSS.escape(key)}"]`); if (s) { s.value = String(value); s.__dd?.sync(); } st.page = 0; draw(); },
    sort(key, dir = 1) { st.sort = key; st.dir = dir; draw(); },
    page(p) { const dir = p > st.page ? 1 : -1; st.page = p; draw({ dir }); },
    reset() { st.q = ''; st.filters = {}; st.sort = null; st.page = 0; const s = $('.gk-gd__search input'); if (s) s.value = ''; $$('.gk-gd__filter', el).forEach((f) => { f.value = ''; f.__dd?.sync(); }); draw(); },
    add, remove,
    selected: () => data.filter((r) => st.sel.has(idOf(r))).map((r) => ({ ...r })),
    destroy() {
      ac.abort(); clearTimeout(qt); rmTl?.kill(); editing = null;
      g.killTweensOf([selBar, ...el.querySelectorAll('*')]);
      el.innerHTML = ''; el.classList.remove('gk-gd', `gk-gd--${o.density}`, 'gk-gd--stripes');
      if (el.__gd === api) delete el.__gd;
    },
  };
  draw({ flip: false });
  if (!RM()) M.slide($$('tr[data-id]', tbody), { stagger: 0.03 });
  el.__gd = api;
  return api;
};
