/* Tags input: type words (emails, topics, skills) and each one becomes a tag in the field. A comma or
   Enter makes a tag; pasting "a, b, c" makes three. Backspace in an empty field first marks the last
   tag, a second Backspace removes it; ← → walk along the tags. An optional list of suggestions under
   the field narrows as you type (↑ ↓ Enter to pick).
   How it moves: a new tag pops out of the caret (or out of the suggestion you picked) into its place
   while the text box slides over; a removed tag shrinks away and the others slide up to close the gap.
   Adding one that is already there makes that tag shake and glow; text that fails `validate` shakes
   the field and shows why; at `max` the counter pulses. With reduced motion the tags just appear and
   go, and the messages still show. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  label: 'Tags',
  placeholder: 'Add a tag…',
  hint: 'Press Enter or a comma to add. Backspace removes the last one.',
  remove: (t) => `Remove ${t}`,
  added: (t) => `${t} added`,
  removed: (t) => `${t} removed`,
  duplicate: (t) => `${t} is already added`,
  invalid: (t) => `“${t}” can’t be added`,
  max: (n) => `You can add up to ${n}`,
  count: (n, max) => `${n} of ${max}`,
  suggestions: 'Suggestions',
};
const KEYS = { Enter: 1, Tab: 1 };   // separators that are keys, not characters
let seq = 0;
let ctx = null;                         // a canvas to measure text (where the caret is)

/** Lower case without accents, for comparing and matching. */
const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');

/**
 * const ti = tagsInput(el, {
 *   value: ['design'],
 *   placeholder: 'Add a tag…',
 *   suggestions: ['design', 'mobile', …],   // a short list under the field, narrowed as you type
 *   max: 0,                                 // most tags (0 = no limit); a counter shows n/max
 *   unique: true,                           // no repeats (ignores upper/lower case and accents)
 *   separators: [',', 'Enter'],             // characters or the keys 'Enter' / 'Tab'
 *   validate: (text) => true | 'message',   // false shows words.invalid
 *   transform: (text) => text,              // e.g. (t) => t.toLowerCase(); runs before the checks
 *   name: 'tags',                           // a hidden input with the tags joined by commas
 *   disabled: false,
 *   words: { label, placeholder, hint, remove, added, removed, duplicate, invalid, max, count, suggestions },
 *   onChange(tags, ti),
 * })
 * ti.value · ti.add(text) → true/false · ti.remove(text | index) · ti.clear() · ti.set(tags) · ti.focus() · ti.destroy()
 */
export const tagsInput = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { value: [], placeholder: null, suggestions: [], max: 0, unique: true, separators: [',', 'Enter'], validate: null, transform: null, name: '', disabled: false, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  if (o.placeholder != null) W.placeholder = o.placeholder;
  const id = `gk-ti${++seq}`;
  const seps = (o.separators || []).map(String);
  const chars = seps.filter((s) => !KEYS[s]);
  const split = new RegExp(`[${[...chars, '\n', '\r'].map(reEsc).join('')}]`);
  const J = '\n';                         // joins pieces before they are split again
  const glue = [' ', '; ', ' / '].find((x) => !chars.includes(x.trim() || x)) || ' ';   // puts refused pieces back in the box
  const sugg = (o.suggestions || []).map(String);
  let tags = [], armed = -1, active = -1, rows = [], open = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  el.innerHTML = `<div class="gk-ti${o.disabled ? ' gk-is-disabled' : ''}">`
    + `<div class="gk-ti__box"><div class="gk-ti__field"><div class="gk-ti__tags" role="list" aria-label="${esc(W.label)}"></div>`
    + `<input class="gk-ti__input" type="text" aria-label="${esc(W.label)}" aria-describedby="${id}-h ${id}-m" autocomplete="off" autocapitalize="off" spellcheck="false"`
    + (sugg.length ? ` role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-s"` : '')
    + `${o.disabled ? ' disabled' : ''}>`
    + `${o.max ? '<span class="gk-ti__count" aria-hidden="true"></span>' : ''}</div>`
    + (sugg.length ? `<div class="gk-ti__sug" id="${id}-s" role="listbox" aria-label="${esc(W.suggestions)}" hidden></div>` : '') + '</div>'
    + `<p class="gk-ti__msg" id="${id}-m" aria-live="polite"></p>`
    + `<span class="gk-ti__sr" id="${id}-h">${esc(W.hint)}</span><span class="gk-ti__sr" role="status"></span>`
    + (o.name ? `<input type="hidden" name="${esc(o.name)}">` : '')
    + '</div>';
  const root = el.firstElementChild, field = root.querySelector('.gk-ti__field'), list = root.querySelector('.gk-ti__tags');
  const input = root.querySelector('.gk-ti__input'), count = root.querySelector('.gk-ti__count'), msg = root.querySelector('.gk-ti__msg');
  const sug = root.querySelector('.gk-ti__sug'), hidden = root.querySelector('input[type="hidden"]');
  const say = (t) => { root.querySelector('[role="status"]').textContent = t; };
  const tagEls = () => [...list.querySelectorAll('.gk-ti__tag:not(.gk-is-gone)')];
  const full = () => !!o.max && tags.length >= o.max;
  const indexOf = (t) => { const f = fold(t); return tags.findIndex((x) => fold(x) === f); };

  /* ---------- pieces ---------- */
  const tagHTML = (t) => `<span class="gk-ti__tag" role="listitem" tabindex="-1"><span class="gk-ti__text">${esc(t)}</span>`
    + `<button type="button" class="gk-ti__x" tabindex="-1" aria-label="${esc(W.remove(t))}"${o.disabled ? ' disabled' : ''}>${icon('close')}</button></span>`;
  const make = (t) => { const x = document.createElement('template'); x.innerHTML = tagHTML(t); return x.content.firstElementChild; };

  /** Change the tags in the field, then slide every tag (and the text box) from where it was. */
  const flip = (mutate, skip) => {
    const els = [...tagEls(), input];
    const before = new Map(els.map((x) => [x, x.getBoundingClientRect()]));
    mutate();
    if (RM()) return;
    before.forEach((r, x) => {
      if (x === skip || !x.isConnected) return;
      const n = x.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) g.fromTo(x, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.32, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
    });
  };
  /** Where the caret is on screen (the end of the typed text). */
  const caretAt = (text) => {
    const r = input.getBoundingClientRect(), s = getComputedStyle(input);
    ctx ||= document.createElement('canvas').getContext('2d');
    let w = 0;
    if (ctx) { ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; w = ctx.measureText(text).width; }
    return { x: r.left + (parseFloat(s.paddingLeft) || 0) + Math.min(w, r.width), y: r.top + r.height / 2 };
  };

  const sync = () => {
    root.classList.toggle('gk-has-value', tags.length > 0);
    root.classList.toggle('gk-is-full', full());
    input.placeholder = full() ? '' : tags.length ? '' : W.placeholder;
    if (count) count.textContent = `${tags.length}/${o.max}`;
    if (hidden) hidden.value = tags.join(',');
  };
  const emit = () => { sync(); o.onChange?.([...tags], api); };
  const note = (text, bad = false) => { msg.textContent = text || ''; root.classList.toggle('gk-is-bad', !!text && bad); root.classList.toggle('gk-has-msg', !!text); };
  const disarm = () => { if (armed < 0) return; tagEls()[armed]?.classList.remove('gk-is-armed'); armed = -1; };

  /* ---------- feedback ---------- */
  const pulse = () => {
    note(W.max(o.max));                                          // the message line is aria-live
    if (!count) return;
    count.classList.remove('gk-is-pulse'); void count.offsetWidth; count.classList.add('gk-is-pulse');
    later(() => count.classList.remove('gk-is-pulse'), 700);
    if (!RM()) g.fromTo(count, { scale: 1.45 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)', overwrite: true, clearProps: 'transform' });
  };
  const dup = (i, t) => {
    const x = tagEls()[i]; note(W.duplicate(t));
    if (!x) return;
    x.classList.remove('gk-is-dup'); void x.offsetWidth; x.classList.add('gk-is-dup');
    later(() => x.classList.remove('gk-is-dup'), 900);
    if (!RM()) g.fromTo(x, { x: 0 }, { keyframes: { x: [0, -5, 5, -3, 2, 0] }, duration: 0.42, ease: 'power2.out', clearProps: 'transform' });
  };
  const bad = (t, why) => {
    const text = typeof why === 'string' && why ? why : W.invalid(t);
    note(text, true);
    M.shake(field);
  };

  /* ---------- adding and removing ---------- */
  /** Try one text. from: a point or element the new tag pops out of. Returns true when added. */
  const add = (raw, { from = null, quiet = false } = {}) => {
    let t = String(raw ?? '').trim();
    if (o.transform) t = String(o.transform(t) ?? '').trim();
    if (!t) return false;
    if (o.unique) { const i = indexOf(t); if (i >= 0) { dup(i, t); return false; } }
    if (full()) { pulse(); return false; }
    if (o.validate) { const ok = o.validate(t); if (ok !== true) { bad(t, ok); return false; } }
    disarm(); tags.push(t);
    const tag = make(t);
    const at = from instanceof Element ? from.getBoundingClientRect() : from;
    flip(() => list.appendChild(tag), tag);
    if (!RM()) {
      const r = tag.getBoundingClientRect();
      const fx = at ? (at.x ?? at.left) + (at.width || 0) / 2 : r.left + r.width / 2;
      const fy = at ? (at.y ?? at.top) + (at.height || 0) / 2 : r.top + r.height / 2;
      g.fromTo(tag, { x: fx - (r.left + r.width / 2), y: fy - (r.top + r.height / 2), scale: 0.35, opacity: 0 },
        { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(1.9)', clearProps: 'transform,opacity' });
    }
    if (!quiet) { say(W.added(t)); note(''); }
    if (full() && count && !RM()) g.fromTo(count, { scale: 1.3 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' });   // just filled up
    return true;
  };
  /** Add every piece of a text; the ones that could not be added go back into the box. */
  const addMany = (text, from) => {
    const g0 = glue.trim();                 // a lone glue mark (" / ") left from an earlier refusal is not a piece
    const edge = g0 ? new RegExp(`^(?:${reEsc(g0)})+|(?:${reEsc(g0)})+$`, 'g') : null;
    const parts = String(text).split(split).map((x) => (edge ? x.trim().replace(edge, '') : x).trim()).filter(Boolean);
    const left = [], done = [];
    parts.forEach((p) => { if (add(p, { from, quiet: parts.length > 1 })) done.push(p); else left.push(p); });
    if (parts.length > 1 && done.length) { say(W.added(done.join(', '))); if (!left.length) note(''); }
    if (done.length) emit();
    return left;
  };
  const remove = (i, { focus = false } = {}) => {
    if (i < 0 || i >= tags.length) return false;
    const els = tagEls(), x = els[i], [t] = tags.splice(i, 1);
    if (armed === i) armed = -1; else if (armed > i) armed--;
    if (focus) (els[i - 1] || els[i + 1] || input).focus({ preventScroll: true });
    if (x) {
      x.classList.add('gk-is-gone');
      if (RM()) x.remove();
      else g.to(x, { scale: 0.4, opacity: 0, duration: 0.18, ease: 'power2.in', overwrite: true, onComplete: () => flip(() => x.remove()) });
    }
    say(W.removed(t)); note('');
    emit(); if (open) render();
    return true;
  };

  /* ---------- suggestions ---------- */
  const mark = (s, q) => {
    const i = q ? fold(s).indexOf(fold(q)) : -1;
    return i < 0 || fold(s).length !== s.length ? esc(s) : `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + q.length))}</mark>${esc(s.slice(i + q.length))}`;
  };
  const render = () => {
    if (!sug) return;
    const q = input.value.trim(), f = fold(q);
    const pool = sugg.filter((s) => !(o.unique && indexOf(o.transform ? String(o.transform(s)) : s) >= 0));
    const starts = pool.filter((s) => f && fold(s).startsWith(f)), has = pool.filter((s) => f && !fold(s).startsWith(f) && fold(s).includes(f));
    rows = (f ? [...starts, ...has] : pool).slice(0, 6);
    sug.innerHTML = rows.map((s, i) => `<div class="gk-ti__opt" role="option" id="${id}-o${i}" data-i="${i}" aria-selected="false">${icon('plus')}<span>${mark(s, q)}</span></div>`).join('');
    if (active >= rows.length) active = rows.length - 1;
    highlight();
    if (!rows.length) close();
  };
  const highlight = () => {
    sug.querySelectorAll('.gk-ti__opt').forEach((r, i) => { r.classList.toggle('gk-is-active', i === active); r.setAttribute('aria-selected', String(i === active)); });
    const row = active >= 0 ? sug.querySelector(`[data-i="${active}"]`) : null;
    if (row) { input.setAttribute('aria-activedescendant', row.id); row.scrollIntoView?.({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const show = (all = false) => {
    if (!sug || o.disabled || (!all && !input.value.trim())) { close(); return; }
    active = -1; render();
    if (!rows.length || open) return;
    open = true; sug.hidden = false; input.setAttribute('aria-expanded', 'true');
    if (!RM()) g.fromTo(sug, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out', overwrite: true, clearProps: 'transform,opacity' });
  };
  function close() {
    if (!sug || !open) return;
    open = false; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
    g.killTweensOf(sug); sug.hidden = true;
  }
  const pick = (i) => {
    const s = rows[i]; if (s == null) return;
    const row = sug.querySelector(`[data-i="${i}"] span`);
    if (add(s, { from: row })) { input.value = ''; emit(); }
    close();
  };

  /* ---------- events ---------- */
  const ac = new AbortController();
  const on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const commit = (from) => {
    const text = input.value;
    if (!text.trim()) return false;
    const left = addMany(text, from ?? caretAt(text));
    input.value = left.join(glue);
    close();
    return true;
  };
  on(field, 'pointerdown', (e) => {
    if (o.disabled) return;
    const x = e.target.closest('.gk-ti__x');
    if (x) { e.preventDefault(); remove(tagEls().indexOf(x.closest('.gk-ti__tag'))); input.focus({ preventScroll: true }); return; }
    if (e.target.closest('.gk-ti__tag') || e.target === input) return;
    e.preventDefault(); input.focus();
  });
  on(field, 'click', (e) => {              // the × from the keyboard or a screen reader (no pointerdown)
    const x = e.target.closest('.gk-ti__x');
    if (!x || o.disabled || e.detail) return;
    remove(tagEls().indexOf(x.closest('.gk-ti__tag')), { focus: true });
  });
  on(input, 'input', () => {
    disarm();
    if (msg.textContent) note('');
    if (chars.length && split.test(input.value)) {                 // a separator was typed (or dropped in)
      const parts = input.value.split(split), rest = parts.pop();
      const left = addMany(parts.join(J), caretAt(input.value));
      input.value = [...left, rest.trim()].filter(Boolean).join(glue);
    }
    show();
  });
  on(input, 'paste', (e) => {
    const text = e.clipboardData?.getData('text') ?? '';
    if (!/[\n\r\t]/.test(text) && !(chars.length && split.test(text))) return;   // one plain word: let it in
    e.preventDefault();
    const left = addMany(`${input.value}${J}${text.replace(/\t/g, J)}`, caretAt(input.value));
    input.value = left.join(glue);
    close();
  });
  on(input, 'keydown', (e) => {
    if (e.key !== 'Backspace') disarm();
    if (e.isComposing) return;
    switch (e.key) {
      case 'ArrowDown': if (sug) { e.preventDefault(); if (!open) show(true); if (rows.length) { active = (active + 1) % rows.length; highlight(); } } break;
      case 'ArrowUp': if (open) { e.preventDefault(); active = active <= 0 ? rows.length - 1 : active - 1; highlight(); } break;
      case 'Escape':
        if (open) { e.preventDefault(); e.stopPropagation(); close(); }
        else if (msg.textContent) note('');
        break;
      case 'Enter':
        if (open && active >= 0) { e.preventDefault(); pick(active); }
        else if (seps.includes('Enter') && input.value.trim()) { e.preventDefault(); commit(); }
        break;
      case 'Tab':
        if (seps.includes('Tab') && input.value.trim() && !e.shiftKey) { e.preventDefault(); if (open && active >= 0) pick(active); else commit(); }
        else close();
        break;
      case 'Backspace': {
        if (input.value || !tags.length) break;
        const last = tags.length - 1;
        if (armed === last) { e.preventDefault(); remove(last); }
        else { e.preventDefault(); armed = last; const x = tagEls()[last]; x?.classList.add('gk-is-armed'); }
        break;
      }
      case 'ArrowLeft':
        if (input.selectionStart === 0 && input.selectionEnd === 0 && tags.length) { e.preventDefault(); close(); tagEls().at(-1)?.focus(); }
        break;
      default:
        if (chars.includes(e.key) && !input.value.trim()) e.preventDefault();   // a comma on its own adds nothing
    }
  });
  on(list, 'keydown', (e) => {
    const x = e.target.closest?.('.gk-ti__tag'); if (!x || o.disabled) return;
    const all = tagEls(), i = all.indexOf(x);
    if (e.key === 'ArrowLeft') { e.preventDefault(); (all[i - 1] || x).focus(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); (all[i + 1] || input).focus(); }
    else if (e.key === 'Home') { e.preventDefault(); all[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); input.focus(); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); remove(i, { focus: true }); }
    else if (e.key === 'Escape') { e.preventDefault(); input.focus(); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) input.focus();        // typing goes to the box
  });
  on(input, 'focus', () => { if (input.value.trim()) show(); });
  if (sug) {
    on(sug, 'pointerdown', (e) => e.preventDefault());           // keep the focus in the box
    on(sug, 'click', (e) => { const r = e.target.closest('.gk-ti__opt'); if (r) pick(+r.dataset.i); });
    on(sug, 'pointermove', (e) => { const r = e.target.closest('.gk-ti__opt'); if (r && +r.dataset.i !== active) { active = +r.dataset.i; highlight(); } });
  }
  on(root, 'focusout', (e) => {
    if (root.contains(e.relatedTarget)) return;
    disarm(); close();
  });

  /** Add a tag quietly (no animation, no onChange): the first tags and set(). */
  const put = (t) => {
    let x = String(t ?? '').trim(); if (o.transform) x = String(o.transform(x) ?? '').trim();
    if (!x || (o.unique && indexOf(x) >= 0) || full()) return;
    tags.push(x); list.appendChild(make(x));
  };

  const api = {
    el: root, opts: o,
    get value() { return [...tags]; },
    /** Add a tag (it goes through transform, unique, max and validate). Returns true when added. */
    add(text) { const ok = add(text); if (ok) emit(); return ok; },
    /** Remove a tag by its text or its index. */
    remove(x) { return remove(typeof x === 'number' ? x : indexOf(String(x))); },
    clear() {
      if (!tags.length) return api;
      const els = tagEls();
      tags = []; armed = -1;
      els.forEach((x, k) => {
        x.classList.add('gk-is-gone');
        if (RM()) x.remove();
        else g.to(x, { scale: 0.4, opacity: 0, duration: 0.18, delay: (els.length - 1 - k) * 0.03, ease: 'power2.in', onComplete: () => x.remove() });
      });
      note(''); say(W.removed(els.map((x) => x.textContent).join(', ')));
      emit(); if (open) render();
      return api;
    },
    /** Replace every tag from code (no onChange, no animation); each goes through transform, unique and max. */
    set(next = []) {
      [...list.children].forEach((x) => { g.killTweensOf(x); x.remove(); });
      tags = []; armed = -1;
      (next || []).forEach(put);
      sync(); if (open) render();
      return api;
    },
    focus() { input.focus(); return api; },
    destroy() {
      ac.abort(); timers.forEach(clearTimeout); timers.clear();
      g.killTweensOf([field, count, sug, input, ...list.children].filter(Boolean));
      el.innerHTML = '';
    },
  };

  // the first tags, without animation and without onChange
  (o.value || []).forEach(put);
  sync();
  return api;
};
