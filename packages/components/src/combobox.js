/* Combobox: a text field you type into to find one option in a list (a country, a customer, a
   product). The list opens with a quick scale and fade from the field and the matching letters
   are marked. The highlight on the active row stretches from row to row as you move with the
   arrows or the mouse (the sidebar motion), and the option you pick settles from its row into
   the field. Options can come from a list or from your server (`source`), with a spinner while
   it searches, older requests cancelled, and a “Try again” row when it fails. With `allowCustom`,
   Enter keeps what was typed. ARIA 1.2 combobox with a listbox popup. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { fold, uid, speak, takeOver, own } from './util.js';

const WORDS = localized('combobox', {
  placeholder: 'Search…',
  empty: 'No matches',
  loading: 'Searching…',
  error: 'Couldn’t load results',
  retry: 'Try again',
  clear: 'Clear',
  toggle: 'Show options',
  custom: (t) => `Use “${t}”`,
  min: (n) => `Type at least ${n} ${n === 1 ? 'letter' : 'letters'}`,
  results: (n) => (n === 1 ? '1 result' : `${n} results`),
  chosen: (l) => `${l} selected`,
  cleared: 'Cleared',
});

/** Options can be strings or objects; make them all objects. */
const normal = (list) => (list || []).map((x) => (x && typeof x === 'object' ? { ...x, value: String(x.value ?? x.label), label: String(x.label ?? x.value) } : { value: String(x), label: String(x) }));
/** The text with the first match of q wrapped in <mark> (ignores case and accents). */
const mark = (text, q) => {
  text = String(text ?? '');
  const fq = fold(q);
  if (!fq) return esc(text);
  let f = '';
  const at = [];
  for (let i = 0; i < text.length; i++) { const c = fold(text[i]); f += c; for (let k = 0; k < c.length; k++) at.push(i); }
  const i = f.indexOf(fq);
  if (i < 0) return esc(text);
  const s = at[i], e = at[i + fq.length - 1] + 1;
  return `${esc(text.slice(0, s))}<mark>${esc(text.slice(s, e))}</mark>${esc(text.slice(e))}`;
};

/**
 * const cb = combobox(el, {
 *   options: ['Thailand', …] | [{ value, label, sub, icon, group, disabled }],
 *   source: async (query, { signal }) => options,   // instead of options: ask your server
 *   value: 'th' | { value, label },  // the starting pick (use the object form with a source)
 *   placeholder: 'Search…',
 *   clearable: true,          // an × button; Escape on a closed list clears
 *   allowCustom: false,       // Enter (or leaving the field) keeps the typed text as the value
 *   minChars: 0,              // letters needed before the list (or the source) is asked
 *   debounce: 150,            // ms to wait after typing before calling source
 *   maxResults: 50,           // rows shown at most (0 = all)
 *   name: 'country',          // adds a hidden input so a plain <form> sends the value
 *   disabled: false,
 *   label: 'Country',         // a visible label (else the placeholder names the field)
 *   words: { placeholder, empty, loading, error, retry, clear, toggle, custom, min, results, chosen, cleared },
 *   onChange(value, option, cb), onInput(text, cb)
 * })
 * cb.value · cb.option · cb.isOpen · cb.set(value) · cb.clear() · cb.open() · cb.close() · cb.focus()
 * cb.setOptions(list) · cb.setItems(list) · cb.destroy()
 * List height: --gk-cb-list-h (300px).
 */
export const combobox = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { options: [], source: null, value: null, placeholder: null, clearable: true, allowCustom: false, minChars: 0, debounce: 150, maxResults: 50, name: '', disabled: false, label: '', words: null, onChange: null, onInput: null, ...opts };
  const W = { ...WORDS, ...o.words };
  if (o.placeholder != null) W.placeholder = o.placeholder;
  const id = uid('gk-cb');
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });

  el.innerHTML = `<div class="gk-cb${o.disabled ? ' gk-is-disabled' : ''}">`
    + (o.label ? `<label class="gk-cb__label" id="${id}-lb" for="${id}-in">${esc(o.label)}</label>` : '')
    + `<div class="gk-cb__field"><span class="gk-cb__lead" aria-hidden="true"></span>`
    + `<input class="gk-cb__input" id="${id}-in" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(W.placeholder)}"${o.label ? '' : ` aria-label="${esc(W.placeholder)}"`}${o.disabled ? ' disabled' : ''}>`
    + `<span class="gk-cb__side"><span class="gk-cb__spin" aria-hidden="true"></span>`
    + (o.clearable ? `<button type="button" class="gk-cb__clear" tabindex="-1" aria-label="${esc(W.clear)}" title="${esc(W.clear)}">${icon('close')}</button>` : '')
    + `<button type="button" class="gk-cb__chev" tabindex="-1" aria-label="${esc(W.toggle)}" aria-controls="${id}-list" aria-expanded="false"${o.disabled ? ' disabled' : ''}>${icon('down')}</button></span></div>`
    + `<div class="gk-cb__pop" hidden><span class="gk-cb__pill" aria-hidden="true"></span>`
    + `<div class="gk-cb__list" id="${id}-list" role="listbox"${o.label ? ` aria-labelledby="${id}-lb"` : ` aria-label="${esc(W.placeholder)}"`}></div>`
    + '<div class="gk-cb__note" hidden></div></div>'
    + `${o.name ? `<input type="hidden" name="${esc(o.name)}">` : ''}<span class="gk-cb__sr" role="status"></span></div>`;
  const root = el.firstElementChild, field = root.querySelector('.gk-cb__field'), input = root.querySelector('.gk-cb__input');
  const pop = root.querySelector('.gk-cb__pop'), list = root.querySelector('.gk-cb__list'), note = root.querySelector('.gk-cb__note');
  const pill = root.querySelector('.gk-cb__pill'), lead = root.querySelector('.gk-cb__lead'), chev = root.querySelector('.gk-cb__chev');
  const hidden = root.querySelector('input[type="hidden"]'), sr = root.querySelector('.gk-cb__sr');

  let options = normal(o.options);
  let chosen = null;          // the picked option
  let rows = [], active = -1, isOpen = false, typed = false, focusedByPointer = false;
  let state = 'idle', results = [], lastQ = null, req = null;   // source: 'idle' | 'loading' | 'ready' | 'error'
  let askT = 0, sayT = 0, ghost = null;

  const say = (t, wait = 0) => { clearTimeout(sayT); if (wait) sayT = setTimeout(() => speak(sr, t), wait); else speak(sr, t); };
  const query = () => (typed ? input.value.trim() : '');
  const short = () => query().length < o.minChars;
  const pool = () => (o.source ? results : options);
  const exact = (t) => pool().find((x) => !x.disabled && fold(x.label) === fold(t));
  const resolve = (v) => {
    if (v == null || v === '') return null;
    if (typeof v === 'object') return normal([v])[0];
    return pool().find((x) => x.value === String(v)) || options.find((x) => x.value === String(v))
      || (o.source || o.allowCustom ? { value: String(v), label: String(v), custom: !o.source } : null);
  };

  /** Show the picked option in the field (and the hidden input). */
  const sync = () => {
    endGhost();
    root.classList.toggle('gk-has-value', !!chosen);
    input.value = chosen ? chosen.label : '';
    lead.innerHTML = chosen?.icon ? icon(chosen.icon) : '';
    root.classList.toggle('gk-has-lead', !!chosen?.icon);
    if (hidden) hidden.value = chosen ? chosen.value : '';
    typed = false;
  };

  /* ---------- the list ---------- */
  const optHTML = (x, i, q) => {
    const on = !!chosen && !chosen.custom && x.value === chosen.value;
    return `<div class="gk-cb__opt${on ? ' gk-is-on' : ''}${x.disabled ? ' gk-is-off' : ''}" role="option" id="${id}-o${i}" data-i="${i}" aria-selected="${on}"${x.disabled ? ' aria-disabled="true"' : ''}>`
      + (x.icon ? `<span class="gk-cb__ic">${icon(x.icon)}</span>` : '')
      + `<span class="gk-cb__text"><span class="gk-cb__name">${mark(x.label, q)}</span>${x.sub ? `<small>${mark(x.sub, q)}</small>` : ''}</span>`
      + `<span class="gk-cb__tick">${icon('check')}</span></div>`;
  };
  const render = () => {
    const q = query(), few = short(), fq = fold(q);
    let hits = o.source ? results : few ? [] : options.filter((x) => !fq || fold(x.label).includes(fq) || fold(x.sub).includes(fq) || fold(x.value).includes(fq));
    if (o.maxResults > 0) hits = hits.slice(0, o.maxResults);
    const was = rows[active];
    rows = [];
    let html = '', grp = null, gi = 0;
    hits.forEach((x) => {
      if ((x.group || null) !== grp) {
        if (grp) html += '</div>';
        grp = x.group || null;
        if (grp) { gi++; html += `<div class="gk-cb__grp" role="group" aria-labelledby="${id}-g${gi}"><div class="gk-cb__group" id="${id}-g${gi}">${esc(grp)}</div>`; }
      }
      html += optHTML(x, rows.length, q);
      rows.push({ x, off: !!x.disabled });
    });
    if (grp) html += '</div>';
    if (o.allowCustom && q && !few && !hits.some((x) => fold(x.label) === fq)) {
      html += `<div class="gk-cb__opt gk-cb__opt--custom" role="option" id="${id}-o${rows.length}" data-i="${rows.length}" aria-selected="false"><span class="gk-cb__ic">${icon('plus')}</span><span class="gk-cb__text"><span class="gk-cb__name">${esc(W.custom(q))}</span></span></div>`;
      rows.push({ custom: q, off: false });
    }
    list.innerHTML = html;

    // the line under the rows: searching / failed / type more / nothing found
    const busy = !!o.source && state === 'loading';
    let kind = '', text = '';
    if (o.source && state === 'error' && !few) { kind = 'error'; text = `${icon('alert')}<span>${esc(W.error)}</span><button type="button" class="gk-cb__retry">${esc(W.retry)}</button>`; }
    else if (busy && !rows.length) { kind = 'loading'; text = `<span class="gk-cb__spin"></span><span>${esc(W.loading)}</span>`; }
    else if (few && o.minChars) { kind = 'min'; text = `<span>${esc(W.min(o.minChars))}</span>`; }
    else if (!rows.length && !busy) { kind = 'empty'; text = `<span>${esc(W.empty)}</span>`; }
    note.className = `gk-cb__note${kind ? ` gk-cb__note--${kind}` : ''}`;
    note.innerHTML = text; note.hidden = !kind;
    root.classList.toggle('gk-is-busy', busy);
    list.classList.toggle('gk-is-stale', busy && rows.length > 0);

    // which row is active: the same one as before, else the first match, else the picked one
    const keep = was ? rows.findIndex((r) => (was.custom != null ? r.custom != null : r.x && r.x.value === was.x?.value)) : -1;
    if (keep >= 0) active = keep;
    else if (q) active = rows.findIndex((r) => !r.off);
    else active = chosen ? rows.findIndex((r) => r.x && r.x.value === chosen.value) : -1;
    paint(false);
  };

  /** Scroll the list (not the page) so the row shows. */
  const ensure = (row) => {
    const t = row.offsetTop, b = t + row.offsetHeight;
    if (t < pop.scrollTop + 4) pop.scrollTop = t - 4;
    else if (b > pop.scrollTop + pop.clientHeight - 4) pop.scrollTop = b - pop.clientHeight + 4;
  };
  /** Mark the active row; the pill stretches to it (animate) or jumps there. */
  const paint = (animate = true, scroll = true) => {
    const els = list.querySelectorAll('.gk-cb__opt');
    els.forEach((r, i) => r.classList.toggle('gk-is-active', i === active));
    const row = els[active] || null;
    if (row) { input.setAttribute('aria-activedescendant', row.id); if (scroll) ensure(row); }
    else input.removeAttribute('aria-activedescendant');
    if (!pop.hidden) M.indicator(pill, row, { animate, radius: 9 });
  };
  const step = (dir) => {
    if (!rows.length) return;
    let i = active < 0 ? (dir > 0 ? -1 : 0) : active;
    for (let n = 0; n < rows.length; n++) { i = (i + dir + rows.length) % rows.length; if (!rows[i].off) break; }
    if (rows[i].off) return;
    active = i; paint();
  };
  const edge = (last) => {
    const order = rows.map((r, i) => i).filter((i) => !rows[i].off);
    if (!order.length) return;
    active = last ? order[order.length - 1] : order[0]; paint();
  };

  /* ---------- asking the source ---------- */
  const fetchNow = (q) => {
    req?.abort();
    const c = new AbortController(); req = c;
    state = 'loading';
    let p;
    try { p = Promise.resolve(o.source(q, { signal: c.signal })); } catch (err) { p = Promise.reject(err); }
    p.then((found) => {
      if (req !== c) return;
      req = null; results = normal(found); lastQ = q; state = 'ready';
      if (isOpen) { rows = []; active = -1; render(); say(rows.length ? W.results(rows.length) : W.empty, 300); }
    }, () => {
      if (req !== c || c.signal.aborted) return;
      req = null; state = 'error'; lastQ = null;
      if (isOpen) { render(); say(W.error); }
    });
  };
  /** Ask for the current text, after the debounce (or now). */
  const ask = (now = false) => {
    clearTimeout(askT);
    if (!o.source) return;
    const q = query();
    if (q.length < o.minChars) { req?.abort(); req = null; state = 'idle'; results = []; lastQ = null; return; }
    state = 'loading';
    if (now || !o.debounce) fetchNow(q); else askT = setTimeout(() => fetchNow(q), o.debounce);
  };

  /* ---------- open / close ---------- */
  /** Open down or up, whichever has room, inside the screen and any box that clips around it. */
  const place = () => {
    let top = 0, bottom = innerHeight;
    for (let p = root.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(hidden|auto|scroll|clip)/.test(s.overflowY + s.overflow)) { const r = p.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); }
    }
    const r = field.getBoundingClientRect(), below = bottom - r.bottom - 12, above = r.top - top - 12;
    const up = below < 220 && above > below;
    root.classList.toggle('gk-is-up', up);
    pop.style.maxHeight = `min(var(--gk-cb-list-h, 300px), ${Math.max(120, Math.floor(up ? above : below))}px)`;
  };
  const open = () => {
    if (isOpen || o.disabled) return;
    isOpen = true; root.classList.add('gk-is-open');
    input.setAttribute('aria-expanded', 'true'); chev.setAttribute('aria-expanded', 'true');
    place(); pop.hidden = false;
    if (o.source && !short() && (state === 'idle' || state === 'error' || (state === 'ready' && lastQ !== query()))) ask(true);
    rows = []; active = -1;
    render();
    if (RM()) return;
    const up = root.classList.contains('gk-is-up');
    g.fromTo(pop, { opacity: 0, y: up ? 6 : -6, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });
    g.fromTo([...list.querySelectorAll('.gk-cb__opt')].slice(0, 8), { opacity: 0, y: up ? 4 : -4 }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.018, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
  /** Leaving the field: keep typed text (allowCustom), clear on empty text, or put the pick back. */
  const settleText = () => {
    if (!typed) return;
    const t = input.value.trim();
    if (!t) { if (chosen && o.clearable) commit(null); else sync(); return; }
    const hit = exact(t);
    if (hit) { if (hit.value !== chosen?.value) commit(hit); else sync(); return; }
    if (o.allowCustom && t !== chosen?.label) commit({ value: t, label: t, custom: true });
    else sync();
  };
  /** how: 'pick' (a row was chosen), 'revert' (Escape: put the pick back), 'blur' (left the field). */
  const close = (how = 'revert') => {
    clearTimeout(askT);
    if (how === 'blur') settleText();
    else if (how === 'revert' && typed) sync();
    if (!isOpen) return;
    isOpen = false; active = -1; root.classList.remove('gk-is-open', 'gk-is-busy');
    input.setAttribute('aria-expanded', 'false'); chev.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
    if (state === 'loading') { req?.abort(); req = null; state = lastQ == null ? 'idle' : 'ready'; }   // no one is looking any more
    const done = () => { if (!isOpen) { pop.hidden = true; g.set(pop, { clearProps: 'transform,opacity' }); } };
    if (RM()) { done(); return; }
    g.to(pop, { opacity: 0, y: root.classList.contains('gk-is-up') ? 4 : -4, duration: 0.13, ease: 'power2.in', overwrite: true, onComplete: done });
  };

  /* ---------- picking ---------- */
  const endGhost = () => {
    if (!ghost) return;
    g.killTweensOf(ghost); ghost.remove(); ghost = null;
    root.classList.remove('gk-is-settling');
  };
  /** The picked label travels from its row into the field. */
  const settleIn = (from) => {
    if (RM() || !from || !input.value) return;
    const rr = root.getBoundingClientRect(), ir = input.getBoundingClientRect(), pl = parseFloat(getComputedStyle(input).paddingLeft) || 0;
    const gh = document.createElement('span');
    gh.className = 'gk-cb__ghost'; gh.setAttribute('aria-hidden', 'true'); gh.textContent = input.value;
    root.append(gh); ghost = gh;
    root.classList.add('gk-is-settling');
    const h = gh.offsetHeight;
    g.fromTo(gh, { x: from.left - rr.left, y: from.top - rr.top + (from.height - h) / 2 },
      { x: ir.left - rr.left + pl, y: ir.top - rr.top + (ir.height - h) / 2, duration: 0.42, ease: 'power3.inOut', onComplete: endGhost });
  };
  const commit = (x, from = null) => {
    const prev = chosen;
    chosen = x; sync();
    if (isOpen) close('pick');
    settleIn(from);
    if (x?.icon) M.pop(lead);
    if (document.activeElement === input) input.setSelectionRange(input.value.length, input.value.length);
    say(x ? W.chosen(x.label) : W.cleared);
    if ((prev?.value ?? null) !== (x?.value ?? null)) o.onChange?.(x ? x.value : null, x, api);
  };
  const choose = (i) => {
    const r = rows[i];
    if (!r || r.off) return;
    const row = list.querySelectorAll('.gk-cb__opt')[i];
    const from = row?.querySelector('.gk-cb__name')?.getBoundingClientRect() || null;
    if (r.custom != null) commit(exact(r.custom) || { value: r.custom, label: r.custom, custom: true }, from);
    else commit(r.x, from);
  };

  /* ---------- events ---------- */
  on(field, 'pointerdown', (e) => {
    if (o.disabled || e.button > 0) return;
    if (e.target.closest('.gk-cb__clear')) { e.preventDefault(); api.clear(); input.focus(); return; }
    if (e.target !== input) e.preventDefault();
    focusedByPointer = document.activeElement !== input;
    input.focus();
    if (e.target.closest('.gk-cb__chev')) { isOpen ? close('revert') : open(); return; }
    if (!isOpen) open();
  });
  on(input, 'focus', () => {
    root.classList.add('gk-is-focus');
    if (chosen && !typed && !focusedByPointer) input.select();     // Tab in: typing replaces the pick
  });
  on(input, 'click', () => { if (focusedByPointer && chosen && !typed) input.select(); focusedByPointer = false; });
  on(input, 'input', () => {
    typed = true; endGhost();
    o.onInput?.(input.value, api);
    rows = []; active = -1;
    ask();
    if (isOpen) render(); else open();
    if (!o.source && isOpen) say(rows.length ? W.results(rows.filter((r) => r.x).length) : W.empty, 600);
  });
  on(input, 'keydown', (e) => {
    if (o.disabled || e.isComposing) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) { open(); if (!e.altKey && active < 0) edge(false); } else step(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) { open(); if (!e.altKey && active < 0) edge(true); } else if (e.altKey) close('revert'); else step(-1);
        break;
      case 'Home': case 'End':
        if (isOpen && rows.length) { e.preventDefault(); edge(e.key === 'End'); }
        break;
      case 'Enter':
        if (isOpen) {
          e.preventDefault();
          if (active >= 0) choose(active);
          else if (o.allowCustom && query()) commit(exact(query()) || { value: query(), label: query(), custom: true });
        } else if (typed) { e.preventDefault(); settleText(); }
        break;
      case 'Escape':
        if (isOpen) { e.preventDefault(); e.stopPropagation(); close('revert'); }
        else if (typed) { e.preventDefault(); e.stopPropagation(); sync(); }
        else if (o.clearable && chosen) { e.preventDefault(); e.stopPropagation(); commit(null); }
        break;
      case 'Tab': if (isOpen) close('blur'); break;
      default:
    }
  });
  on(pop, 'pointerdown', (e) => e.preventDefault());     // keep the focus in the field
  on(pop, 'click', (e) => {
    if (e.target.closest('.gk-cb__retry')) { ask(true); render(); return; }
    const r = e.target.closest('.gk-cb__opt');
    if (!r) return;
    active = +r.dataset.i; paint(false, false); choose(active);
  });
  on(pop, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = e.target.closest('.gk-cb__opt');
    if (!r || +r.dataset.i === active || r.classList.contains('gk-is-off')) return;
    active = +r.dataset.i; paint(true, false);
  });
  on(root, 'focusout', (e) => {
    if (root.contains(e.relatedTarget)) return;
    root.classList.remove('gk-is-focus');
    focusedByPointer = false;
    close('blur');
  });
  on(document, 'pointerdown', (e) => { if (isOpen && !root.contains(e.target)) close('blur'); });
  on(window, 'resize', () => { if (isOpen) { place(); paint(false, false); } });

  const api = {
    el: root, opts: o,
    /** The picked value (a string), or null. */
    get value() { return chosen ? chosen.value : null; },
    /** The picked option ({ value, label, … }; custom text has custom: true), or null. */
    get option() { return chosen ? { ...chosen } : null; },
    get isOpen() { return isOpen; },
    /** Pick a value (or { value, label }) without calling onChange. null clears. */
    set(v) { chosen = resolve(v); sync(); if (isOpen) { rows = []; active = -1; render(); } return api; },
    clear() {
      if (!chosen && !input.value) return api;
      if (chosen) commit(null); else sync();
      if (isOpen) { rows = []; active = -1; render(); }
      return api;
    },
    open() { input.focus(); open(); return api; },
    close() { close('revert'); return api; },
    focus() { input.focus(); return api; },
    /** Swap the list (e.g. after loading it); the pick stays. */
    setOptions(next) { options = normal(next); if (isOpen) { rows = []; active = -1; render(); } return api; },
    setItems(next) { return api.setOptions(next); },
    destroy() {
      ac.abort(); req?.abort(); req = null;
      clearTimeout(askT); clearTimeout(sayT);
      endGhost(); g.killTweensOf([pop, lead, pill, ...list.querySelectorAll('.gk-cb__opt')]);
      el.innerHTML = '';
    },
  };

  chosen = resolve(o.value);
  sync();
  return own(el, api);
};
