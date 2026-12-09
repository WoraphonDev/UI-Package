/* Filter bar for search results: a row of filter buttons (category, price, place, dates…, and "More"). Each button
   opens a small panel under it: a tick list, a two-thumb price range, a searchable list, a calendar, or an on/off.
   A button with a value says it ("Price · ฿200–800") and turns accent. Under the bar every chosen value is a chip
   with a ×; removing one shrinks it away. The result count (count(filters) → number or a promise) is asked again a
   moment after the filters stop changing and rolls to its new number digit by digit, on the bar and on the
   "Show 128 results" button. On a phone (config.mobile, 760px) the row becomes one "Filters (3)" button that opens
   ONE bottom sheet with every filter stacked and the "Show … results" button always in reach at the bottom.
   Keyboard: panels take focus, arrows move in lists, Enter picks, Esc closes. With reduced motion it just changes. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, raw, rangeSlider, dateRange } from '@gecko-ui-kit/components';
import { popover, drawer, config } from '../index.js';

const DAY = 864e5;
let uid = 0;
const WORDS = localized('filterBar', {
  label: 'Filters', filters: 'Filters', more: 'More', moreTitle: 'More filters',
  clear: 'Clear', clearAll: 'Clear all', apply: 'Show results',
  show: (n, text) => `Show ${text} ${n === 1 ? 'result' : 'results'}`,
  results: (n, text) => `${text} ${n === 1 ? 'result' : 'results'}`,
  remove: (text) => `Remove ${text}`,
  search: 'Search', noMatch: 'Nothing matches',
  on: (n) => `${n} on`,
});

/* ---------- small helpers ---------- */
const optsOf = (f) => (f.options || []).map((x) => (Array.isArray(x) ? { value: x[0], label: x[1] ?? String(x[0]) } : typeof x === 'object' && x ? { ...x, label: x.label ?? String(x.value) } : { value: x, label: String(x) }));
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const toN = (v) => { if (!v) return null; const [y, m, d] = String(v).slice(0, 10).split('-').map(Number); return y && m && d ? Date.UTC(y, m - 1, d) / DAY : null; };

/**
 * const fb = filterBar(el, {
 *   filters: [
 *     { id: 'type', type: 'options', label: 'Category', options: [{ value: 'bike', label: 'Motorbikes', count: 84 }, …], multi: true },
 *     { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000, step: 50, format: (n) => '฿' + n, histogram: […] },
 *     { id: 'city', type: 'search', label: 'Location', options: ['Chiang Mai', …], placeholder: 'Search a place' },
 *     { id: 'when', type: 'dates', label: 'Dates', min: '2026-12-08', minDays: 1 },
 *     { id: 'deliver', type: 'toggle', label: 'Free delivery', hint: 'They bring it to you' },
 *   ],              // any filter: picker: { … } passes extra options to rangeSlider / dateRange
 *   value: { type: ['bike'], price: [200, 800] },
 *   inline: 4,      // filters shown as buttons on wide screens; the rest go under "More"
 *   count: (value) => number | Promise<number>,   // results for these filters (asked again 300 ms after a change)
 *   delay: 300,     // ms to wait before asking count()
 *   chips: true,    // removable chips under the bar
 *   locale: 'en-GB',
 *   words: { … },   // every text (see WORDS)
 *   onChange(value, fb), onApply(value, fb),        // onApply: the "Show … results" button
 * })
 * fb.value · fb.set(value) · fb.clear() · fb.open(id?) · fb.close() · fb.refresh() · fb.count · fb.update(opts) · fb.el · fb.destroy()
 */
export const filterBar = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { filters: [], value: null, inline: 4, count: null, delay: 300, chips: true, locale: getLocale() ?? 'en-GB', words: null, onChange: null, onApply: null, ...opts };
  let W = { ...WORDS, ...o.words };
  const id0 = `gk-fbar${++uid}`;
  let val = {}, n = null, counting = false, countSeq = 0, countT = 0, layer = null, dead = false;
  const panels = new Set();       // panels on screen (in a popover or the sheet), so outside changes reach them
  const shows = new Set();        // "Show N results" labels on screen
  const mq = typeof matchMedia === 'function' ? matchMedia(`(max-width: ${config.mobile}px)`) : null;
  const phone = () => !!mq?.matches;

  const F = () => o.filters || [];
  const byId = (id) => F().find((f) => String(f.id) === String(id));
  const fmtOf = (f) => (v) => (f.format ? String(f.format(v)) : Number(v).toLocaleString(o.locale));
  const active = (f, v) => {
    if (v == null) return false;
    switch (f.type) {
      case 'options': return Array.isArray(v) ? v.length > 0 : v !== '';
      case 'range': return Array.isArray(v) && v.length === 2 && (+v[0] > (f.min ?? 0) || +v[1] < (f.max ?? 100));
      case 'dates': return !!(v.start && v.end);
      case 'toggle': return v === true;
      default: return v !== '';
    }
  };
  const labelOfOpt = (f, v) => optsOf(f).find((x) => String(x.value) === String(v))?.label ?? String(v);
  const dateText = (f, v) => {
    const loc = f.locale || o.locale, a = toN(v.start), b = toN(v.end);
    const df = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    if (a == null) return '';
    if (b == null || a === b) return df.format(new Date(a * DAY));
    return df.formatRange ? df.formatRange(new Date(a * DAY), new Date(b * DAY)) : `${df.format(new Date(a * DAY))} – ${df.format(new Date(b * DAY))}`;
  };
  /** The short text for a value, as the button and the chip show it. */
  const summary = (f, v) => {
    if (!active(f, v)) return '';
    switch (f.type) {
      case 'options': { const list = Array.isArray(v) ? v : [v]; return list.length === 1 ? labelOfOpt(f, list[0]) : `${labelOfOpt(f, list[0])} +${list.length - 1}`; }
      case 'range': { const fm = fmtOf(f); return `${fm(v[0])}–${fm(v[1])}`; }
      case 'dates': return dateText(f, v);
      case 'toggle': return f.label;
      default: return labelOfOpt(f, v);
    }
  };
  /** One chip per chosen option (so each can go on its own), one per other filter. */
  const chipsOf = (f, v) => {
    if (!active(f, v)) return [];
    if (f.type === 'options' && Array.isArray(v)) return v.map((x) => ({ key: `${f.id}:${x}`, text: labelOfOpt(f, x), rest: v.filter((y) => y !== x) }));
    return [{ key: `${f.id}`, text: summary(f, v), rest: null }];
  };
  const copy = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Array.isArray(x) ? [...x] : x && typeof x === 'object' ? { ...x } : x]));
  const activeCount = (list = F()) => list.filter((f) => active(f, val[f.id])).length;
  const inlineList = () => F().slice(0, Math.max(0, o.inline ?? 4));
  const moreList = () => F().slice(Math.max(0, o.inline ?? 4));

  /* ---------- markup ---------- */
  const root = document.createElement('div');
  root.className = 'gk-fbar';
  root.setAttribute('role', 'group');
  el.innerHTML = ''; el.append(root);

  const btnHTML = (f) => (f.type === 'toggle'
    ? `<button type="button" class="gk-fbar__btn gk-fbar__btn--tg" data-id="${esc(f.id)}" aria-pressed="false"><span class="gk-fbar__txt"><span>${esc(f.label)}</span></span></button>`
    : `<button type="button" class="gk-fbar__btn" data-id="${esc(f.id)}" aria-haspopup="dialog" aria-expanded="false"><span class="gk-fbar__txt"><span>${esc(f.label)}</span></span>${icon('down', 'gk-fbar__chev')}</button>`);
  const build = () => {
    root.setAttribute('aria-label', W.label);
    const ph = phone(), more = moreList();
    root.classList.toggle('gk-fbar--phone', ph);
    root.innerHTML = '<div class="gk-fbar__bar">'
      + (ph
        ? `<button type="button" class="gk-fbar__btn gk-fbar__all" aria-haspopup="dialog">${icon('sliders')}<span>${esc(W.filters)}</span><span class="gk-fbar__badge" hidden></span></button>`
        : inlineList().map(btnHTML).join('') + (more.length ? `<button type="button" class="gk-fbar__btn gk-fbar__more" aria-haspopup="dialog">${icon('sliders')}<span>${esc(W.more)}</span><span class="gk-fbar__badge" hidden></span></button>` : ''))
      + `${o.count ? '<span class="gk-fbar__count" aria-live="polite"></span>' : ''}</div>`
      + `${o.chips ? `<div class="gk-fbar__chips" id="${id0}-chips"></div>` : ''}`;
    paintBar(false);
    drawChips(false);
    paintCount(false);
  };
  const q = (s) => root.querySelector(s);

  /** The words on a button glide to the new ones; the button eases to its new width. */
  const swapText = (b, text, animate) => {
    const box = b.querySelector('.gk-fbar__txt'), cur = box.lastElementChild;
    if (cur && cur.textContent === text) return;
    if (!animate || RM() || !cur) { box.innerHTML = `<span>${esc(text)}</span>`; return; }
    g.killTweensOf([box, ...box.children]);
    [...box.children].slice(0, -1).forEach((x) => x.remove());
    const w0 = cur.offsetWidth, nx = document.createElement('span'); nx.textContent = text;
    cur.classList.add('gk-is-old'); box.append(nx);
    g.fromTo(box, { width: w0 }, { width: nx.offsetWidth, duration: 0.32, ease: 'power3.out', clearProps: 'width' });
    g.to(cur, { yPercent: -90, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => cur.remove() });
    g.fromTo(nx, { yPercent: 90, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.34, delay: 0.04, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  };
  const paintBar = (animate = true) => {
    root.querySelectorAll('.gk-fbar__btn[data-id]').forEach((b) => {
      const f = byId(b.dataset.id); if (!f) return;
      const v = val[f.id], on = active(f, v);
      b.classList.toggle('gk-is-set', on);
      if (f.type === 'toggle') { b.setAttribute('aria-pressed', String(on)); return; }
      const text = on ? `${f.label} · ${summary(f, v)}` : f.label;
      swapText(b, text, animate);
      b.setAttribute('aria-label', text);
    });
    const badge = (b, k) => {
      if (!b) return;
      const t = b.querySelector('.gk-fbar__badge'), was = t.hidden;
      t.hidden = !k; t.textContent = k ? String(k) : '';
      b.classList.toggle('gk-is-set', !!k);
      b.setAttribute('aria-label', k ? `${b.firstElementChild.nextElementSibling.textContent}, ${W.on(k)}` : b.firstElementChild.nextElementSibling.textContent);
      if (k && animate && !RM()) g.fromTo(t, { scale: was ? 0.4 : 1.25 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' });
    };
    badge(q('.gk-fbar__all'), activeCount());
    badge(q('.gk-fbar__more'), activeCount(moreList()));
  };

  /* ---------- chips ---------- */
  const drawChips = (animate = true) => {
    const box = q('.gk-fbar__chips'); if (!box) return;
    const want = F().flatMap((f) => chipsOf(f, val[f.id]).map((c) => ({ ...c, f })));
    const have = new Map([...box.querySelectorAll('.gk-fbar__chip:not(.gk-is-gone)')].map((c) => [c.dataset.key, c]));
    let prev = null;
    want.forEach((c) => {
      let b = have.get(c.key);
      if (b) { have.delete(c.key); if (b.firstElementChild.textContent !== c.text) b.firstElementChild.textContent = c.text; }
      else {
        b = document.createElement('button'); b.type = 'button'; b.className = 'gk-fbar__chip'; b.dataset.key = c.key;
        b.innerHTML = `<span>${esc(c.text)}</span>${icon('close')}`;
        if (prev) prev.after(b); else box.prepend(b);
        if (animate && !RM()) g.fromTo(b, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
      }
      b.setAttribute('aria-label', W.remove(c.text));
      if (prev && prev.nextElementSibling !== b) prev.after(b);
      prev = b;
    });
    have.forEach((b) => gone(b, animate));
    let all = box.querySelector('.gk-fbar__clear');
    if (want.length > 1 && !all) {
      all = document.createElement('button'); all.type = 'button'; all.className = 'gk-fbar__clear'; all.textContent = W.clearAll;
      box.append(all);
      if (animate && !RM()) g.fromTo(all, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    } else if (want.length <= 1 && all) gone(all, animate);
    else if (all) box.append(all);
    box.hidden = !want.length && !box.querySelector('.gk-is-gone');
  };
  /** A chip shrinks to nothing (its neighbours slide over) and leaves. */
  const gone = (b, animate) => {
    b.classList.add('gk-is-gone'); b.disabled = true; b.removeAttribute('data-key');
    const done = () => { const box = b.parentElement; b.remove(); if (box && !box.children.length) box.hidden = true; };
    if (!animate || RM()) { done(); return; }
    g.to(b, { width: 0, paddingLeft: 0, paddingRight: 0, marginRight: -6, opacity: 0, scale: 0.8, duration: 0.3, ease: 'power2.inOut', onComplete: done });
  };

  /* ---------- the count ---------- */
  const resultText = () => (n == null ? '' : W.results(n, Number(n).toLocaleString(o.locale)));
  const showText = () => (o.count && n != null ? W.show(n, Number(n).toLocaleString(o.locale)) : W.apply);
  const roll = (node, text, animate) => {
    if (!node) return;
    if (!animate || RM() || !node.classList.contains('gk-odo')) { M.odometer.clear(node); M.odometer(node, text); return; }
    M.odometer(node, text, { duration: 0.6, stagger: 0.04 });
  };
  const paintCount = (animate = true) => {
    const c = q('.gk-fbar__count');
    if (c) { c.classList.toggle('gk-is-counting', counting); if (n != null) roll(c, resultText(), animate); }
    shows.forEach((s) => { if (!s.isConnected) { shows.delete(s); return; } s.closest('button')?.classList.toggle('gk-is-counting', counting); roll(s, showText(), animate); });
  };
  const askCount = (wait = o.delay) => {
    if (!o.count) return;
    clearTimeout(countT);
    counting = true; paintCount(false);
    countT = setTimeout(async () => {
      const seq = ++countSeq;
      let r;
      try { r = await o.count(copy(val)); } catch { r = null; }
      if (dead || seq !== countSeq) return;
      counting = false;
      if (r != null && Number.isFinite(+r)) n = +r;
      paintCount(true);
    }, Math.max(0, wait));
  };

  /* ---------- changing values ---------- */
  const store = (f, v) => { if (active(f, v)) val[f.id] = Array.isArray(v) ? [...v] : v && typeof v === 'object' ? { ...v } : v; else delete val[f.id]; };
  /** One filter changed (from a panel, a chip or a toggle button). */
  const setOne = (f, v, { from = null } = {}) => {
    if (same(active(f, v) ? v : null, val[f.id] ?? null)) return;
    store(f, v);
    paintBar(); drawChips();
    panels.forEach((p) => { if (p !== from && p.f === f) p.sync(val[f.id]); });
    sectionSums();
    askCount();
    o.onChange?.(copy(val), api);
  };
  const clearAll = ({ quiet = false } = {}) => {
    if (!Object.keys(val).length) return;
    val = {};
    paintBar(); drawChips();
    panels.forEach((p) => p.sync(undefined));
    sectionSums();
    askCount();
    if (!quiet) o.onChange?.(copy(val), api);
  };

  /* ---------- panels: one per filter, in a popover or stacked in the sheet ---------- */
  const panel = (f) => {
    const box = document.createElement('div');
    box.className = `gk-fbar-p gk-fbar-p--${f.type || 'options'}`;
    const p = { f, el: box, sync: () => {}, destroy: () => {} };
    const fid = `${id0}-${String(f.id).replace(/[^\w-]/g, '')}`;
    if (f.type === 'range') {
      const min = +(f.min ?? 0), max = +(f.max ?? 100);
      const host = document.createElement('div'); box.append(host);
      const rs = rangeSlider(host, { min, max, step: f.step ?? 1, value: val[f.id] || [min, max], format: fmtOf(f), histogram: f.histogram, marks: f.marks, inputs: f.inputs ?? true, minGap: f.minGap ?? 0, ...f.picker,
        onChange: (v) => setOne(f, v, { from: p }) });
      p.sync = (v) => rs.set(v || [min, max], { silent: true });
      p.destroy = () => rs.destroy();
    } else if (f.type === 'dates') {
      const host = document.createElement('div'); box.append(host);
      const dp = dateRange(host, { value: val[f.id] || null, min: f.min, max: f.max, minDays: f.minDays ?? 1, maxDays: f.maxDays ?? 0, disabled: f.disabled, count: f.count || 'days', locale: f.locale || o.locale, weekStart: f.weekStart ?? 1, ...f.picker,
        onChange: (r) => { if (r.start && r.end) setOne(f, { start: r.start, end: r.end }, { from: p }); else if (!r.start) setOne(f, null, { from: p }); } });
      p.sync = (v) => (v ? dp.set(v, { animate: true }) : dp.clear());
      p.destroy = () => dp.destroy();
    } else if (f.type === 'toggle') {
      box.innerHTML = `<div class="gk-fbar-tg"><span class="gk-fbar-tg__t"><b id="${fid}-l">${esc(f.label)}</b>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</span>`
        + `<button type="button" class="gk-switch" role="switch" aria-checked="${val[f.id] === true}" aria-labelledby="${fid}-l"><i></i></button></div>`;
      const sw = box.querySelector('.gk-switch');
      requestAnimationFrame(() => M.switchKnob(sw, val[f.id] === true, false));
      sw.addEventListener('click', () => { const on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', String(on)); M.switchKnob(sw, on); setOne(f, on || null, { from: p }); });
      p.sync = (v) => { sw.setAttribute('aria-checked', String(v === true)); M.switchKnob(sw, v === true); };
    } else if (f.type === 'search') {
      const list = optsOf(f);
      box.innerHTML = `<label class="gk-fbar-s__in">${icon('search')}<input class="gk-input gk-input--sm" type="search" autocomplete="off" placeholder="${esc(f.placeholder || W.search)}" aria-label="${esc(f.placeholder || `${W.search}: ${f.label}`)}" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${fid}-lb"></label>`
        + `<div class="gk-fbar-s__list" role="listbox" id="${fid}-lb" aria-label="${esc(f.label)}">${list.map((x, i) => `<div class="gk-fbar-s__opt" role="option" id="${fid}-o${i}" data-i="${i}" aria-selected="false"><span><b>${esc(x.label)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span>${icon('check')}</div>`).join('')}</div>`
        + `<p class="gk-fbar-s__none" hidden>${esc(W.noMatch)}</p>`;
      const input = box.querySelector('input'), rows = [...box.querySelectorAll('.gk-fbar-s__opt')];
      let act = -1;
      const visible = () => rows.filter((r) => !r.hidden);
      const mark = (i) => {
        const vis = visible(); act = vis.length ? Math.max(0, Math.min(vis.length - 1, i)) : -1;
        rows.forEach((r) => r.classList.remove('gk-is-active'));
        const r = vis[act];
        if (r) { r.classList.add('gk-is-active'); input.setAttribute('aria-activedescendant', r.id); r.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
      };
      const sel = (v) => rows.forEach((r) => r.setAttribute('aria-selected', String(String(list[+r.dataset.i].value) === String(v))));
      const filterRows = () => {
        const t = input.value.trim().toLowerCase();
        rows.forEach((r) => { const x = list[+r.dataset.i]; r.hidden = !!t && !`${x.label} ${x.sub || ''}`.toLowerCase().includes(t); });
        box.querySelector('.gk-fbar-s__none').hidden = visible().length > 0;
        if (!RM()) g.fromTo(visible().slice(0, 8), { y: 4, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.22, stagger: 0.015, ease: 'power2.out', clearProps: 'transform,opacity' });
        mark(0);
      };
      const pick = (r) => {
        const x = list[+r.dataset.i]; if (!x) return;
        const next = String(val[f.id]) === String(x.value) ? null : x.value;
        sel(next); if (!RM() && next != null) M.pop(r.querySelector('svg'));
        setOne(f, next, { from: p });
      };
      sel(val[f.id]);
      input.addEventListener('input', filterRows);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); mark(act + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); mark(act - 1); }
        else if (e.key === 'Enter') { e.preventDefault(); const r = visible()[act]; if (r) pick(r); }
      });
      box.addEventListener('click', (e) => { const r = e.target.closest('.gk-fbar-s__opt'); if (r) pick(r); });
      box.addEventListener('pointermove', (e) => { const r = e.target.closest('.gk-fbar-s__opt'); const i = visible().indexOf(r); if (i > -1 && i !== act) mark(i); });
      p.sync = (v) => sel(v);
    } else {                                                      // options: a tick list (or pick one with multi: false)
      const list = optsOf(f), multi = f.multi !== false;
      box.innerHTML = `<div class="gk-fbar-o" role="group" aria-label="${esc(f.label)}">${list.map((x, i) => `<button type="button" class="gk-fbar-o__row" role="${multi ? 'checkbox' : 'radio'}" aria-checked="false" data-i="${i}">`
        + `<span class="gk-fbar-o__box${multi ? '' : ' gk-fbar-o__box--one'}" aria-hidden="true">${multi ? icon('check') : '<i></i>'}</span><span class="gk-fbar-o__l">${esc(x.label)}</span>${x.count != null ? `<small>${esc(Number(x.count).toLocaleString(o.locale))}</small>` : ''}</button>`).join('')}</div>`;
      const rows = [...box.querySelectorAll('.gk-fbar-o__row')];
      const cur = () => { const v = val[f.id]; return v == null ? [] : Array.isArray(v) ? v.map(String) : [String(v)]; };
      const sync = () => { const c = cur(); rows.forEach((r) => r.setAttribute('aria-checked', String(c.includes(String(list[+r.dataset.i].value))))); };
      sync();
      box.addEventListener('click', (e) => {
        const r = e.target.closest('.gk-fbar-o__row'); if (!r) return;
        const x = list[+r.dataset.i], c = cur(), on = c.includes(String(x.value));
        let next;
        if (multi) next = list.filter((y) => (String(y.value) === String(x.value) ? !on : c.includes(String(y.value)))).map((y) => y.value);
        else next = on ? null : x.value;
        if (!RM()) M.pop(r.querySelector('.gk-fbar-o__box'));
        setOne(f, next, { from: p }); sync();
      });
      box.addEventListener('keydown', (e) => {
        const i = rows.indexOf(document.activeElement); if (i < 0) return;
        const k = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!k) return;
        e.preventDefault(); rows[(i + k + rows.length) % rows.length].focus();
      });
      p.sync = sync;
    }
    panels.add(p);
    const kill = p.destroy;
    p.destroy = () => { kill(); panels.delete(p); };
    return p;
  };
  const showBtn = (extra = '') => `<button type="button" class="gk-btn gk-btn--primary gk-fbar__show${extra}" data-fb-apply><span class="gk-fbar__shown"></span></button>`;
  const wireShow = (scope) => scope.querySelectorAll('.gk-fbar__shown').forEach((s) => { shows.add(s); M.odometer(s, showText()); s.closest('button')?.classList.toggle('gk-is-counting', counting); });

  /* ---------- a popover under one filter button (wide screens) ---------- */
  const openOne = (f, b) => {
    closeLayer();
    const p = panel(f);
    const box = document.createElement('div');
    box.className = 'gk-fbar-pop';
    box.innerHTML = `<div class="gk-fbar-pop__head"><b>${esc(f.label)}</b></div>`;
    box.append(p.el);
    const foot = document.createElement('div');
    foot.className = 'gk-fbar-pop__foot';
    foot.innerHTML = `<button type="button" class="gk-btn gk-btn--ghost gk-btn--sm" data-fb-clear>${esc(W.clear)}</button>${showBtn(' gk-btn--sm')}`;
    box.append(foot);
    wireShow(box);
    layer = popover(b, box, {
      label: f.label, className: `gk-pop--fbar gk-pop--fbar-${f.type || 'options'}`, bind: false,
      onMount: (pop, close) => {
        pop.addEventListener('click', (e) => {
          if (e.target.closest('[data-fb-clear]')) { setOne(f, null); return; }
          if (e.target.closest('[data-fb-apply]')) { close(); b.focus({ preventScroll: true }); o.onApply?.(copy(val), api); }
        });
        pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); b.focus({ preventScroll: true }); } });
        if (!RM()) g.fromTo(p.el.children, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, delay: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
      },
      onClose: () => { p.destroy(); if (layer?.el?.contains?.(p.el) || layer?.closing) layer = null; },
    });
  };

  /* ---------- the sheet: every filter stacked (phones), or the rest of them ("More") ---------- */
  const sectionSums = () => {
    const sheet = layer?.kind === 'drawer' ? layer.el : null; if (!sheet) return;
    sheet.querySelectorAll('.gk-fbar-sec').forEach((s) => {
      const f = byId(s.dataset.id), t = s.querySelector('.gk-fbar-sec__v'); if (!f || !t) return;
      t.textContent = f.type === 'toggle' ? '' : summary(f, val[f.id]);
    });
  };
  const openSheet = (list, title, anchor) => {
    closeLayer();
    const made = [];
    layer = drawer({
      title: raw(esc(title)), body: raw('<div class="gk-fbar-all"></div>'),
      foot: raw(`<button type="button" class="gk-btn gk-btn--ghost" data-fb-clear>${esc(W.clearAll)}</button>${showBtn(' gk-fbar__show--wide')}`),
      onMount: (sheet, close) => {
        sheet.classList.add('gk-drawer--fbar');
        const all = sheet.querySelector('.gk-fbar-all');
        const toggles = list.filter((f) => f.type === 'toggle'), rest = list.filter((f) => f.type !== 'toggle');
        rest.forEach((f) => {
          const sec = document.createElement('section'); sec.className = 'gk-fbar-sec'; sec.dataset.id = f.id;
          sec.innerHTML = `<h4 class="gk-fbar-sec__h"><span>${esc(f.label)}</span><small class="gk-fbar-sec__v"></small></h4>`;
          const p = panel(f); made.push(p); sec.append(p.el); all.append(sec);
        });
        if (toggles.length) {
          const sec = document.createElement('section'); sec.className = 'gk-fbar-sec gk-fbar-sec--tg';
          toggles.forEach((f) => { const p = panel(f); made.push(p); sec.append(p.el); });
          all.append(sec);
        }
        sectionSums();
        wireShow(sheet);
        if (!RM()) g.fromTo(all.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, delay: 0.1, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
        sheet.addEventListener('click', (e) => {
          if (e.target.closest('[data-fb-clear]')) { list.length === F().length ? clearAll() : list.forEach((f) => setOne(f, null)); return; }
          if (e.target.closest('[data-fb-apply]')) { close(); o.onApply?.(copy(val), api); }
        });
      },
      onClose: () => { made.forEach((p) => p.destroy()); layer = null; anchor?.focus?.({ preventScroll: true }); },
    });
  };
  const closeLayer = () => { if (layer && !layer.closing) layer.close(); layer = null; };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  root.addEventListener('click', (e) => {
    const chip = e.target.closest('.gk-fbar__chip');
    if (chip && chip.dataset.key) {
      const [fid] = chip.dataset.key.split(':'), f = byId(fid); if (!f) return;
      const c = chipsOf(f, val[f.id]).find((x) => x.key === chip.dataset.key);
      const sib = chip.nextElementSibling || chip.previousElementSibling;
      setOne(f, c?.rest?.length ? c.rest : null);
      (sib && !sib.classList.contains('gk-is-gone') ? sib : root.querySelector('.gk-fbar__btn'))?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('.gk-fbar__clear')) { clearAll(); root.querySelector('.gk-fbar__btn')?.focus({ preventScroll: true }); return; }
    const b = e.target.closest('.gk-fbar__btn'); if (!b) return;
    if (b.classList.contains('gk-fbar__all')) { openSheet(F(), W.filters, b); return; }
    if (b.classList.contains('gk-fbar__more')) { openSheet(moreList(), W.moreTitle, b); return; }
    const f = byId(b.dataset.id); if (!f) return;
    if (f.type === 'toggle') { if (!RM()) M.pop(b); setOne(f, val[f.id] === true ? null : true); return; }
    if (layer && !layer.closing && layer.anchor === b) { closeLayer(); return; }
    openOne(f, b);
  }, on);
  root.addEventListener('keydown', (e) => {
    const b = e.target.closest('.gk-fbar__bar > .gk-fbar__btn'); if (!b || !/^Arrow(Left|Right)$/.test(e.key)) return;
    const list = [...root.querySelectorAll('.gk-fbar__bar > .gk-fbar__btn')], i = list.indexOf(b);
    e.preventDefault(); list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length].focus();
  }, on);
  const modeChange = () => { closeLayer(); build(); };
  mq?.addEventListener?.('change', modeChange);

  /* ---------- start ---------- */
  const setAll = (v) => { val = {}; F().forEach((f) => { if (v && f.id in v) store(f, v[f.id]); }); };
  setAll(o.value);
  build();
  if (o.count) askCount(0);

  const api = {
    el: root,
    get value() { return copy(val); },
    /** The last result count (null until count() answers). */
    get count() { return n; },
    /** All filters from code (no onChange); filters left out are cleared. */
    set(v) {
      setAll(v || {});
      paintBar(); drawChips();
      panels.forEach((p) => p.sync(val[p.f.id]));
      sectionSums(); askCount();
      return api;
    },
    /** Clear every filter (calls onChange). */
    clear() { clearAll(); return api; },
    /** Open a filter's panel (or the sheet on a phone / with no id). */
    open(id) {
      const f = id != null && byId(id), b = f && root.querySelector(`.gk-fbar__btn[data-id="${CSS.escape(String(f.id))}"]`);
      if (b && f.type !== 'toggle') openOne(f, b);
      else openSheet(f && !b && !phone() ? moreList() : F(), f && !b && !phone() ? W.moreTitle : W.filters, q('.gk-fbar__all, .gk-fbar__more'));
      return api;
    },
    close() { closeLayer(); return api; },
    /** Ask count() again now (say, after new listings came in). */
    refresh() { askCount(0); return api; },
    /** New filters, words or options: redraws and keeps the values that still fit. */
    update(next = {}) {
      closeLayer();
      const v = next.value !== undefined ? next.value : val;
      o = { ...o, ...next }; W = { ...WORDS, ...o.words };
      setAll(v); build(); askCount(0);
      return api;
    },
    destroy() {
      dead = true; clearTimeout(countT); closeLayer(); ac.abort(); mq?.removeEventListener?.('change', modeChange);
      panels.forEach((p) => p.destroy()); shows.clear();
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  return api;
};
