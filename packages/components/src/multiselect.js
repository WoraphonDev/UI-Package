/* Multi-select: pick several people, tags or options. Type to narrow the list (the matching
   letters are marked); picking one sends a chip flying from its row up into the field, and the
   other chips shuffle aside. Backspace in an empty field first marks the last chip, a second
   Backspace removes it. With `creatable`, a row offers to create what you typed. With `max`, the
   rest of the list dims and trying for more gives a small shake. Works fully from the keyboard:
   arrows, Enter, Escape, and Left/Right to walk along the chips. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, av } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  placeholder: 'Choose…',
  more: 'Add more…',
  empty: 'No matches',
  create: (t) => `Create “${t}”`,
  remove: 'Remove',
  clear: 'Clear all',
  added: (l) => `${l} added`,
  removed: (l) => `${l} removed`,
  max: (n) => `You can choose up to ${n}`,
  count: (n) => `${n} selected`,
};
const TONES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
let seq = 0;

/** Lower case without accents, for matching. */
const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** Options can be strings or objects; make them all objects. */
const normal = (list) => (list || []).map((x) => (typeof x === 'object' && x ? { ...x, value: String(x.value ?? x.label), label: String(x.label ?? x.value) } : { value: String(x), label: String(x) }));

/**
 * const ms = multiSelect(el, {
 *   options: ['Design', 'Bug'] | [{ value, label, sub, group, person: true | { name, ini, tone }, color: 'teal', disabled }],
 *   value: ['design'],
 *   placeholder: 'Choose…',
 *   max: 0,                     // most you can pick (0 = no limit)
 *   creatable: false,           // true, or (text) => option | Promise<option>: offer to create what was typed
 *   closeOnSelect: false,       // close the list after each pick
 *   name: 'tags',               // adds hidden inputs (name="tags") so a plain <form> sends the values
 *   disabled: false,
 *   words: { placeholder, empty, create, … },
 *   onChange(values, options, ms), onCreate(option, ms)
 * })
 * ms.value · ms.selected · ms.set(values) · ms.add(value) · ms.remove(value) · ms.clear() · ms.open() · ms.close()
 * ms.setOptions(list) · ms.focus() · ms.destroy()
 */
export const multiSelect = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { options: [], value: [], placeholder: null, max: 0, creatable: false, closeOnSelect: false, name: '', disabled: false, onChange: null, onCreate: null, ...opts };
  const W = { ...WORDS, ...o.words };
  if (o.placeholder != null) W.placeholder = o.placeholder;
  const id = `gk-ms${++seq}`;
  let options = normal(o.options);
  let sel = [];
  let active = -1, rows = [], isOpen = false, armed = null, ptr = false;

  el.innerHTML = `<div class="gk-ms${o.disabled ? ' gk-is-disabled' : ''}">`
    + `<div class="gk-ms__field"><div class="gk-ms__chips"><input class="gk-ms__input" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" autocomplete="off" autocapitalize="off" spellcheck="false"${o.disabled ? ' disabled' : ''}></div>`
    + `<span class="gk-ms__side"><span class="gk-ms__count"></span><button type="button" class="gk-ms__clear" tabindex="-1" aria-label="${esc(W.clear)}" title="${esc(W.clear)}">${icon('close')}</button><span class="gk-ms__chev">${icon('down')}</span></span></div>`
    + `<div class="gk-ms__list" id="${id}-list" role="listbox" aria-multiselectable="true" hidden></div>`
    + `<span class="gk-ms__sr" role="status"></span><span class="gk-ms__hidden"></span></div>`;
  const root = el.firstElementChild, field = root.querySelector('.gk-ms__field'), box = root.querySelector('.gk-ms__chips');
  const input = root.querySelector('.gk-ms__input'), list = root.querySelector('.gk-ms__list');
  const say = (t) => { root.querySelector('.gk-ms__sr').textContent = t; };
  const find = (v) => options.find((x) => x.value === String(v));
  const chips = () => [...box.querySelectorAll('.gk-ms__chip:not(.gk-is-gone)')];
  const chipOf = (v) => box.querySelector(`.gk-ms__chip[data-v="${CSS.escape(String(v))}"]:not(.gk-is-gone)`);
  const full = () => !!o.max && sel.length >= o.max;

  /* ---------- pieces ---------- */
  const person = (x) => (x.person ? (x.person === true ? { name: x.label } : x.person) : null);
  const toneOf = (x) => person(x)?.tone || TONES[[...x.value].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
  const lead = (x, size) => {
    const p = person(x);
    if (p) return av({ ...p, tone: toneOf(x) }, size);
    if (x.color) return `<i class="gk-ms__dot" style="--gk-c:var(--gk-hue-${esc(x.color)}, ${esc(x.color)})"></i>`;
    if (x.icon) return icon(x.icon);
    return '';
  };
  const chipHTML = (x) => `<span class="gk-ms__chip${person(x) ? ' gk-ms__chip--person' : ''}" data-v="${esc(x.value)}" tabindex="-1" role="button" aria-label="${esc(x.label)} (${esc(W.remove)})">${lead(x, 'sm')}<span class="gk-ms__chipt">${esc(x.label)}</span><button type="button" class="gk-ms__x" tabindex="-1" aria-hidden="true">${icon('close')}</button></span>`;
  /** The label with the typed letters marked (when they match as typed). */
  const mark = (label, q) => {
    const i = q ? label.toLowerCase().indexOf(q.toLowerCase()) : -1;
    return i < 0 ? esc(label) : `${esc(label.slice(0, i))}<mark>${esc(label.slice(i, i + q.length))}</mark>${esc(label.slice(i + q.length))}`;
  };

  /** Move chips in the field, then slide each from where it was to where it is now. */
  const flip = (mutate, skip) => {
    const els = [...chips(), input];
    const before = new Map(els.map((x) => [x, x.getBoundingClientRect()]));
    mutate();
    if (RM()) return;
    before.forEach((r, x) => {
      if (x === skip || !x.isConnected) return;
      const n = x.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) g.fromTo(x, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.32, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
    });
  };

  const sync = () => {
    root.classList.toggle('gk-has-value', sel.length > 0);
    root.classList.toggle('gk-is-full', full());
    input.placeholder = full() ? '' : sel.length ? W.more : W.placeholder;
    root.querySelector('.gk-ms__count').textContent = o.max ? `${sel.length}/${o.max}` : '';
    if (o.name) root.querySelector('.gk-ms__hidden').innerHTML = sel.map((v) => `<input type="hidden" name="${esc(o.name)}" value="${esc(v)}">`).join('');
  };
  const emit = () => { sync(); o.onChange?.([...sel], sel.map(find).filter(Boolean), api); };
  const disarm = () => { if (armed) { chipOf(armed)?.classList.remove('gk-is-armed'); armed = null; } };

  /* ---------- the list ---------- */
  const query = () => input.value.trim();
  const render = () => {
    const q = query(), fq = fold(q);
    const hit = options.filter((x) => !fq || fold(x.label).includes(fq) || fold(x.sub).includes(fq) || fold(x.value).includes(fq));
    const exact = options.some((x) => fold(x.label) === fq);
    rows = [];
    let html = '', group;
    hit.forEach((x) => {
      if (x.group && x.group !== group) { group = x.group; html += `<div class="gk-ms__group" role="presentation">${esc(group)}</div>`; }
      const on = sel.includes(x.value), off = x.disabled || (!on && full());
      html += `<div class="gk-ms__opt${on ? ' gk-is-on' : ''}${off ? ' gk-is-off' : ''}" role="option" id="${id}-o${rows.length}" data-i="${rows.length}" aria-selected="${on}"${off ? ' aria-disabled="true"' : ''}>`
        + `<span class="gk-ms__tick">${icon('check')}</span>${lead(x, 'sm')}<span class="gk-ms__lab">${mark(x.label, q)}${x.sub ? `<small>${mark(x.sub, q)}</small>` : ''}</span></div>`;
      rows.push({ x, off });
    });
    if (o.creatable && q && !exact) {
      html += `<div class="gk-ms__opt gk-ms__opt--new${full() ? ' gk-is-off' : ''}" role="option" id="${id}-o${rows.length}" data-i="${rows.length}" aria-selected="false">${icon('plus')}<span class="gk-ms__lab">${esc(W.create(q))}</span></div>`;
      rows.push({ create: q, off: full() });
    }
    if (!rows.length) html = `<div class="gk-ms__empty">${esc(W.empty)}</div>`;
    list.innerHTML = html;
    if (active >= rows.length) active = rows.length - 1;
    if (q && (active < 0 || rows[active]?.off)) active = rows.findIndex((r) => !r.off);
    highlight();
  };
  const highlight = (scroll = true) => {
    list.querySelectorAll('.gk-ms__opt').forEach((r, i) => r.classList.toggle('gk-is-active', i === active));
    const row = active >= 0 ? list.querySelector(`[data-i="${active}"]`) : null;
    if (row) { input.setAttribute('aria-activedescendant', row.id); if (scroll) row.scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const step = (dir) => {
    if (!rows.length) return;
    let i = active;
    for (let n = 0; n < rows.length; n++) { i = (i + dir + rows.length) % rows.length; if (!rows[i].off) break; }
    active = i; highlight();
  };

  /** Open down or up, whichever has room, inside the screen and any box that clips (overflow) around it. */
  const place = () => {
    let top = 0, bottom = innerHeight;
    for (let p = root.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(hidden|auto|scroll|clip)/.test(s.overflowY + s.overflow)) { const r = p.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); }
    }
    const r = field.getBoundingClientRect(), below = bottom - r.bottom - 12, above = r.top - top - 12;
    const up = below < 220 && above > below;
    root.classList.toggle('gk-is-up', up);
    list.style.maxHeight = `min(var(--gk-ms-list-h, 280px), ${Math.max(120, Math.floor(up ? above : below))}px)`;
  };
  const open = () => {
    if (isOpen || o.disabled) return;
    isOpen = true; root.classList.add('gk-is-open'); input.setAttribute('aria-expanded', 'true');
    place(); render(); list.hidden = false;
    if (!RM()) g.fromTo(list, { opacity: 0, y: root.classList.contains('gk-is-up') ? 6 : -6, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'power2.out', overwrite: true, clearProps: 'transform,opacity' });
  };
  const close = () => {
    if (!isOpen) return;
    isOpen = false; active = -1; root.classList.remove('gk-is-open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
    if (RM()) { list.hidden = true; return; }
    g.to(list, { opacity: 0, y: root.classList.contains('gk-is-up') ? 4 : -4, duration: 0.13, ease: 'power2.in', overwrite: true, onComplete: () => { if (!isOpen) { list.hidden = true; g.set(list, { clearProps: 'transform,opacity' }); } } });
  };

  /* ---------- picking ---------- */
  const tooMany = () => { say(W.max(o.max)); if (!RM()) { M.shake(field); M.pop(root.querySelector('.gk-ms__count')); } };
  /** Add a chip; from = an element on screen it flies from. */
  const addChip = (x, from) => {
    const t = document.createElement('template'); t.innerHTML = chipHTML(x);
    const chip = t.content.firstElementChild;
    flip(() => box.insertBefore(chip, input), chip);
    if (RM()) return;
    const src = from?.isConnected ? from.getBoundingClientRect() : null;
    if (src) {
      const c = chip.getBoundingClientRect();
      chip.classList.add('gk-is-flying');
      g.fromTo(chip, { x: src.left - c.left, y: src.top - c.top, scale: 0.9, opacity: 0.5 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity', onComplete: () => chip.classList.remove('gk-is-flying') });
    } else g.fromTo(chip, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  };
  const dropChip = (v, { stagger = 0 } = {}) => {
    const chip = chipOf(v); if (!chip) return;
    chip.classList.add('gk-is-gone');
    if (RM()) { chip.remove(); return; }
    g.to(chip, { scale: 0.6, opacity: 0, duration: 0.18, delay: stagger, ease: 'power2.in', onComplete: () => flip(() => chip.remove()) });
  };

  const pick = (x, from) => {
    if (!x || x.disabled) return;
    disarm();
    if (sel.includes(x.value)) { remove(x.value); return; }
    if (full()) { tooMany(); return; }
    sel.push(x.value); addChip(x, from);
    input.value = '';
    say(`${W.added(x.label)}. ${W.count(sel.length)}`);
    emit();
    if (o.closeOnSelect || full()) close(); else if (isOpen) render();
  };
  const remove = (v, focusAfter = false) => {
    v = String(v); const i = sel.indexOf(v); if (i < 0) return;
    const x = find(v), chip = chipOf(v), list0 = chips(), at = list0.indexOf(chip);
    sel.splice(i, 1); if (armed === v) armed = null;
    if (focusAfter) (list0[at - 1] || list0[at + 1] || input).focus({ preventScroll: true });
    dropChip(v);
    say(`${W.removed(x?.label ?? v)}. ${W.count(sel.length)}`);
    emit(); if (isOpen) render();
  };
  const create = async (text) => {
    if (full()) { tooMany(); return; }
    let x = typeof o.creatable === 'function' ? await o.creatable(text) : { value: text, label: text };
    if (!x) return;
    [x] = normal([x]); x.created = true;
    if (!find(x.value)) options.push(x);
    o.onCreate?.(x, api);
    pick(find(x.value), list.querySelector('.gk-ms__opt--new .gk-ms__lab'));
  };
  const choose = (i, from) => {
    const r = rows[i]; if (!r) return;
    if (r.off) { if (full()) tooMany(); return; }
    if (r.create) create(r.create); else pick(r.x, from);
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  field.addEventListener('pointerdown', (e) => {
    if (o.disabled) return;
    if (e.target.closest('.gk-ms__clear')) { e.preventDefault(); api.clear(); input.focus(); return; }
    const chip = e.target.closest('.gk-ms__chip');
    if (chip && e.target.closest('.gk-ms__x')) { e.preventDefault(); remove(chip.dataset.v); input.focus({ preventScroll: true }); return; }
    if (chip) return;                                     // a chip takes focus itself
    if (e.target !== input) e.preventDefault();
    ptr = true; input.focus(); isOpen ? (e.target !== input && close()) : open();
  }, on);
  input.addEventListener('focus', () => { root.classList.add('gk-is-focus'); ptr = false; }, on);
  input.addEventListener('input', () => { disarm(); active = -1; isOpen ? render() : open(); }, on);
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Backspace') disarm();
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); isOpen ? step(1) : (open(), step(1)); break;
      case 'ArrowUp': e.preventDefault(); if (isOpen) step(-1); break;
      case 'Enter': if (isOpen && active >= 0) { e.preventDefault(); choose(active, list.querySelector(`[data-i="${active}"] .gk-ms__lab`)); } else if (!isOpen) { e.preventDefault(); open(); } break;
      case 'Escape': if (isOpen) { e.preventDefault(); e.stopPropagation(); close(); } else if (input.value) input.value = ''; break;
      case 'Tab': close(); break;
      case 'Backspace': {
        if (input.value || !sel.length) break;
        const last = sel[sel.length - 1];
        if (armed === last) { e.preventDefault(); remove(last); }
        else { disarm(); armed = last; const c = chipOf(last); c?.classList.add('gk-is-armed'); if (c && !RM()) M.shake(c); }
        break;
      }
      case 'ArrowLeft': if (input.selectionStart === 0 && input.selectionEnd === 0 && sel.length) { e.preventDefault(); chips().at(-1)?.focus(); } break;
      default:
    }
  }, on);
  box.addEventListener('keydown', (e) => {
    const chip = e.target.closest?.('.gk-ms__chip'); if (!chip) return;
    const all = chips(), i = all.indexOf(chip);
    if (e.key === 'ArrowLeft') { e.preventDefault(); (all[i - 1] || chip).focus(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); (all[i + 1] || input).focus(); }
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); remove(chip.dataset.v, true); }
    else if (e.key === 'Escape' || e.key === 'Tab') { /* let it be */ }
    else if (e.key.length === 1) input.focus();          // typing goes to the field
  }, on);
  list.addEventListener('pointerdown', (e) => e.preventDefault(), on);   // keep the focus in the field
  list.addEventListener('click', (e) => {
    const r = e.target.closest('.gk-ms__opt'); if (!r) return;
    active = +r.dataset.i; highlight(false); choose(active, r.querySelector('.gk-ms__lab'));
  }, on);
  list.addEventListener('pointermove', (e) => {
    const r = e.target.closest('.gk-ms__opt'); if (!r || +r.dataset.i === active || r.classList.contains('gk-is-off')) return;
    active = +r.dataset.i; highlight(false);
  }, on);
  root.addEventListener('focusout', (e) => {
    if (root.contains(e.relatedTarget)) return;
    root.classList.remove('gk-is-focus'); disarm(); close();
  }, on);
  document.addEventListener('pointerdown', (e) => { if (isOpen && !root.contains(e.target)) close(); }, on);   // a click anywhere else
  addEventListener('resize', () => { if (isOpen) place(); }, on);

  const api = {
    el: root, opts: o,
    get value() { return [...sel]; },
    get selected() { return sel.map(find).filter(Boolean); },
    get isOpen() { return isOpen; },
    /** Replace the selection (no animation for chips that stay). */
    set(values = []) {
      const next = [...new Set(values.map(String))].filter((v) => find(v)).slice(0, o.max || Infinity);
      sel.filter((v) => !next.includes(v)).forEach((v) => dropChip(v));
      next.filter((v) => !sel.includes(v)).forEach((v) => { sel.push(v); addChip(find(v)); });
      sel = next;
      const order = sel.map(chipOf).filter(Boolean); order.forEach((c) => box.insertBefore(c, input));
      sync(); if (isOpen) render();
      return api;
    },
    add(v) { pick(find(v)); return api; },
    remove(v) { remove(v); return api; },
    clear() {
      if (!sel.length) return api;
      [...sel].reverse().forEach((v, i) => dropChip(v, { stagger: i * 0.03 }));
      sel = []; armed = null; say(W.count(0)); emit(); if (isOpen) render();
      return api;
    },
    open() { input.focus(); open(); return api; },
    close() { close(); return api; },
    focus() { input.focus(); return api; },
    setOptions(list2) { options = normal(list2); sel = sel.filter((v) => find(v)); chips().forEach((c) => { if (!find(c.dataset.v)) c.remove(); }); sync(); if (isOpen) render(); return api; },
    destroy() { ac.abort(); g.killTweensOf(list); el.innerHTML = ''; },
  };

  // first value, without animation
  sel = [...new Set((o.value || []).map(String))].filter((v) => find(v)).slice(0, o.max || Infinity);
  sel.forEach((v) => { const t = document.createElement('template'); t.innerHTML = chipHTML(find(v)); box.insertBefore(t.content.firstElementChild, input); });
  sync();
  return api;
};
