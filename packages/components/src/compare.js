/* Compare table: plans (or bike models) side by side in columns, features down the rows, a tick, a dash or a short
   text in each cell. A soft band of colour sits behind the recommended (or chosen) column; move the pointer over
   another column and the band glides across to it, so your eye stays in one column. The ticks draw themselves in
   row by row the first time the table scrolls into view. Press a column's button and it becomes "Chosen ✓" with a
   pop, and the band settles there. On a narrow screen it shows one plan at a time with a plan switcher above, and
   the cells slide in from the side when you switch. It is a real <table> with column and row headers, so screen
   readers read "Pro, Helmet: Included". With reduced motion the band jumps and nothing draws or slides. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, seg } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('compareTable', { yes: 'Included', no: 'Not included', choose: 'Choose', chosen: 'Chosen', recommended: 'Popular', plans: 'Plans' });
const TICK = '<svg class="gk-cmp__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/></svg>';

/**
 * const t = compareTable(el, {
 *   plans: [{ id: 'basic', name: 'Basic', price: '฿250', period: '/ day', note: '', badge: '', cta: 'Choose' }],
 *   features: [
 *     { group: 'Ride' },                                        // a section title row
 *     { label: 'Helmet', hint: '', values: { basic: true, pro: true } },   // true ✓ · false – · text · number
 *   ],
 *   highlight: 'pro',          // the recommended column (gets the badge words.recommended unless it has its own)
 *   value: null,               // the chosen plan id
 *   narrow: 620,               // px: under this width it shows one plan at a time
 *   onSelect(plan),
 *   words: { yes, no, choose, chosen, recommended, plans },
 * })
 * t.value · t.select(id) · t.el · t.destroy()
 */
export const compareTable = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { plans: [], features: [], highlight: null, value: null, narrow: 620, onSelect: null, words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const plans = o.plans || [];
  let value = o.value ?? null, shown = value ?? o.highlight ?? plans[0]?.id, dead = false, hover = null;

  const cellHTML = (v) => {
    if (v === true) return `${TICK}<span class="gk-cmp__sr">${esc(W.yes)}</span>`;
    if (v === false || v == null || v === '') return `<span class="gk-cmp__no" aria-hidden="true"></span><span class="gk-cmp__sr">${esc(W.no)}</span>`;
    return `<span class="gk-cmp__val">${esc(v)}</span>`;
  };
  const valueOf = (f, p, i) => (Array.isArray(f.values) ? f.values[i] : f.values?.[p.id]);
  el.innerHTML = `<div class="gk-cmp"><div class="gk-cmp__pick">${seg('gk-cmp', plans.map((p) => [String(p.id), p.name]), String(shown), { size: 'sm' })}</div>`
    + `<div class="gk-cmp__wrap"><span class="gk-cmp__band" aria-hidden="true"></span><table class="gk-cmp__table"><thead><tr><td class="gk-cmp__corner"></td>`
    + plans.map((p) => {
      const badge = p.badge ?? (String(p.id) === String(o.highlight) ? W.recommended : '');
      return `<th scope="col" class="gk-cmp__plan${String(p.id) === String(o.highlight) ? ' gk-is-featured' : ''}" data-plan="${esc(p.id)}">`
        + `<span class="gk-cmp__badge"${badge ? '' : ' aria-hidden="true" data-empty'}>${badge ? esc(badge) : '&nbsp;'}</span><b class="gk-cmp__name">${esc(p.name)}</b>`
        + (p.price != null ? `<span class="gk-cmp__price"><b>${esc(p.price)}</b>${p.period ? `<small>${esc(p.period)}</small>` : ''}</span>` : '')
        + (p.note ? `<small class="gk-cmp__note">${esc(p.note)}</small>` : '')
        + `<button type="button" class="gk-btn gk-btn--sm gk-cmp__cta" data-plan="${esc(p.id)}" aria-pressed="false"><span>${esc(p.cta || W.choose)}</span></button></th>`;
    }).join('') + '</tr></thead><tbody>'
    + (o.features || []).map((f) => (f.group != null && !f.label
      ? `<tr class="gk-cmp__group"><th scope="rowgroup" colspan="${plans.length + 1}">${esc(f.group)}</th></tr>`
      : `<tr><th scope="row" class="gk-cmp__feat">${esc(f.label)}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</th>`
        + plans.map((p, i) => `<td data-plan="${esc(p.id)}">${cellHTML(valueOf(f, p, i))}</td>`).join('') + '</tr>')).join('')
    + '</tbody></table></div></div>';
  const root = el.firstElementChild, wrap = root.querySelector('.gk-cmp__wrap'), band = root.querySelector('.gk-cmp__band'), table = root.querySelector('table');
  const pick = root.querySelector('.gk-cmp__pick');
  const head = (id) => root.querySelector(`th.gk-cmp__plan[data-plan="${CSS.escape(String(id))}"]`);

  const narrow = () => root.classList.contains('gk-cmp--one');
  /* the band: behind one column, from the top of its header to the bottom of the table */
  const place = (id, animate = true) => {
    const th = id != null && head(id);
    if (!th || narrow()) { band.style.opacity = '0'; return; }
    const wr = wrap.getBoundingClientRect(), r = th.getBoundingClientRect(), tb = table.getBoundingClientRect();
    const to = { x: r.left - wr.left + wrap.scrollLeft, y: r.top - wr.top, width: r.width, height: tb.bottom - r.top, opacity: 1 };
    band.classList.toggle('gk-is-chosen', String(id) === String(value));
    if (!animate || RM() || band.style.opacity !== '1') g.set(band, to);
    else g.to(band, { ...to, duration: 0.45, ease: 'power3.out', overwrite: true });
  };
  const rest = () => (value ?? o.highlight);
  const columnAt = (e) => e.target.closest?.('[data-plan]')?.dataset.plan ?? null;
  const move = (e) => { const id = columnAt(e); if (id != null && id !== hover) { hover = id; place(id); } };
  const leave = () => { hover = null; place(rest()); };
  wrap.addEventListener('pointermove', move);
  wrap.addEventListener('pointerleave', leave);
  wrap.addEventListener('focusin', move);

  const paintChosen = (popId) => {
    root.querySelectorAll('.gk-cmp__cta').forEach((b) => {
      const on = String(b.dataset.plan) === String(value);
      const p = plans.find((x) => String(x.id) === b.dataset.plan);
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('gk-btn--primary', on || (value == null && String(b.dataset.plan) === String(o.highlight)));
      b.innerHTML = on ? `${icon('check')}<span>${esc(W.chosen)}</span>` : `<span>${esc(p?.cta || W.choose)}</span>`;
      if (on && b.dataset.plan === popId) M.pop(b);
    });
    root.querySelectorAll('th.gk-cmp__plan').forEach((th) => th.classList.toggle('gk-is-chosen', String(th.dataset.plan) === String(value)));
  };
  const select = (id, { silent = false } = {}) => {
    const p = plans.find((x) => String(x.id) === String(id));
    if (!p) return api;
    value = p.id;
    paintChosen(String(p.id));
    place(hover ?? p.id);
    if (narrow() && String(shown) !== String(p.id)) show(p.id, false);
    if (!silent) o.onSelect?.(p);
    return api;
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('.gk-cmp__cta'); if (b) select(b.dataset.plan); });

  /* narrow screens: one plan at a time */
  const show = (id, animate = true) => {
    shown = id;
    root.querySelectorAll('[data-plan]').forEach((c) => { if (!c.classList.contains('gk-cmp__cta')) c.classList.toggle('gk-is-shown', String(c.dataset.plan) === String(id)); });
    const btn = pick.querySelector(`button[data-v="${CSS.escape(String(id))}"]`);
    if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
    if (animate && !RM() && narrow()) g.fromTo(root.querySelectorAll('.gk-is-shown'), { x: 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, stagger: 0.015, ease: 'power3.out', clearProps: 'transform,opacity' });
  };
  /* the plan picker, wired here (not with bindSeg) so destroy() can stop its thumb following the buttons */
  const segEl = pick.querySelector('.gk-seg'), thumb = segEl.querySelector('.gk-seg__thumb');
  const pressed = () => segEl.querySelector('[aria-pressed="true"]');
  segEl.__on = [];   // marks it as wired, so a later bindSeg() / bindAll() only adds its handler
  M.indicator(thumb, pressed(), { animate: false, radius: 'auto' });
  const stopTrack = typeof ResizeObserver === 'function' ? M.trackIndicator(thumb, pressed, { radius: 'auto' }) : () => {};
  segEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    segEl.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    M.pop(b); M.indicator(thumb, b, { radius: 'auto' });
    if (String(b.dataset.v) !== String(shown)) show(b.dataset.v);
    segEl.__on.forEach((fn) => fn(segEl.dataset.seg, b.dataset.v, b));
  });
  const fit = () => {
    if (dead) return;
    const one = root.clientWidth > 0 && root.clientWidth < o.narrow;
    if (one !== narrow()) {
      root.classList.toggle('gk-cmp--one', one);
      /* section rows span only the columns that show, or the hidden ones would squeeze the plan */
      table.querySelectorAll('.gk-cmp__group > th').forEach((th) => { th.colSpan = one ? 2 : plans.length + 1; });
      show(shown, false);
    }
    place(hover ?? rest(), false);
  };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
  ro?.observe(root);

  /* ticks draw in row by row, once */
  const draw = () => {
    if (RM()) return;
    const rows = [...table.tBodies[0].rows];
    rows.forEach((r, i) => {
      const ticks = r.querySelectorAll('.gk-cmp__tick path');
      if (ticks.length) g.fromTo(ticks, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, delay: 0.1 + i * 0.05, ease: 'power2.out', clearProps: 'strokeDashoffset' });
    });
  };
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { io.disconnect(); draw(); } }, { threshold: 0.2 }) : null;
  if (io) io.observe(table); else draw();

  paintChosen(null);
  show(shown, false);
  fit();

  const api = {
    el: root,
    get value() { return value; },
    select: (id) => select(id, { silent: true }),
    destroy() { dead = true; ro?.disconnect(); io?.disconnect(); stopTrack(); g.killTweensOf(band); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  return own(el, api);
};
