/* Inline edit: a piece of text (a bike's name, a task title, a price note) that you click to change right where it
   is. A pencil fades in on hover; click (or Enter) and the text turns into a field in exactly the same place and
   font, its underline grows out from the left, and small ✓ / ✕ buttons pop in beside it. Enter or ✓ saves, Esc or ✕
   puts it back, clicking away saves. While your onSave() promise runs the ✓ spins; when it is done the new text
   glows softly and "Saved" flashes. If validate() or onSave() says no, the field shakes, the reason slides in under
   it and you stay in the field. The field grows with what you type. With reduced motion nothing slides or glows. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('inlineEdit', { edit: 'Edit', save: 'Save', cancel: 'Cancel', saved: 'Saved', empty: 'Click to add', failed: "Couldn't save" });

/**
 * const ed = inlineEdit(el, {
 *   value: 'Honda Click 125',
 *   label: 'Bike name',          // the field's name for screen readers
 *   placeholder: '',             // shown when empty (default words.empty)
 *   multiline: false,            // a textarea (Ctrl / ⌘ + Enter saves)
 *   blur: 'save',                // clicking away: 'save' | 'cancel'
 *   maxLength: null,
 *   validate: (v) => '',         // return a message to refuse it
 *   onSave: async (v) => {},     // may return a promise; throw (or return false) to refuse, a string is the message
 *   onChange(v), onCancel(),
 *   words: { edit, save, cancel, saved, empty, failed },
 * })
 * ed.value · ed.editing · ed.edit() · ed.save() · ed.cancel() · ed.set(v) · ed.el · ed.destroy()
 */
export const inlineEdit = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { value: '', label: '', placeholder: '', multiline: false, blur: 'save', maxLength: null, validate: null, onSave: null, onChange: null, onCancel: null, words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  let value = String(o.value ?? ''), editing = false, busy = false, dead = false;
  const tag = o.multiline ? 'textarea' : 'input';

  el.innerHTML = `<span class="gk-inline${o.multiline ? ' gk-inline--multi' : ''}">`
    + `<button type="button" class="gk-inline__view"><span class="gk-inline__text"></span><span class="gk-inline__pen" aria-hidden="true">${icon('edit')}</span></button>`
    + `<span class="gk-inline__edit" hidden><span class="gk-inline__box"><span class="gk-inline__sizer" aria-hidden="true"></span>`
    + `<${tag} class="gk-inline__input" aria-label="${esc(o.label || W.edit)}"${o.maxLength ? ` maxlength="${+o.maxLength}"` : ''}${o.multiline ? ' rows="1"' : ' type="text"'} spellcheck="true">${o.multiline ? '</textarea>' : ''}<i class="gk-inline__line"></i></span>`
    + `<button type="button" class="gk-inline__btn gk-inline__ok" aria-label="${esc(W.save)}">${icon('check')}</button>`
    + `<button type="button" class="gk-inline__btn gk-inline__no" aria-label="${esc(W.cancel)}">${icon('close')}</button></span>`
    + `<span class="gk-inline__msg" role="status" aria-live="polite"></span></span>`;
  const root = el.firstElementChild;
  const view = root.querySelector('.gk-inline__view'), text = root.querySelector('.gk-inline__text');
  const edit = root.querySelector('.gk-inline__edit'), field = root.querySelector('.gk-inline__input'), sizer = root.querySelector('.gk-inline__sizer');
  const ok = root.querySelector('.gk-inline__ok'), no = root.querySelector('.gk-inline__no'), msg = root.querySelector('.gk-inline__msg');

  const paint = () => {
    const empty = value === '';
    text.textContent = empty ? (o.placeholder || W.empty) : value;
    view.classList.toggle('gk-is-empty', empty);
    view.setAttribute('aria-label', `${o.label ? o.label + ': ' : ''}${empty ? (o.placeholder || W.empty) : value}. ${W.edit}`);
  };
  const fit = () => {
    sizer.textContent = (field.value || field.placeholder || ' ') + (o.multiline ? '\n' : '');
    if (o.multiline) { field.style.height = 'auto'; field.style.height = field.scrollHeight + 'px'; }
  };
  let msgTimer = 0;
  const note = (t, tone) => {
    clearTimeout(msgTimer);
    msg.textContent = t || '';
    msg.className = `gk-inline__msg${tone ? ' gk-is-' + tone : ''}`;
    if (t && !RM()) g.fromTo(msg, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' });
    if (t && tone === 'good') msgTimer = setTimeout(() => { if (!dead) note(''); }, 1600);
  };

  const open = () => {
    if (editing || dead) return api;
    editing = true;
    field.value = value; field.placeholder = o.placeholder || '';
    view.hidden = true; edit.hidden = false; root.classList.add('gk-is-editing');
    note(''); fit();
    field.focus(); field.select?.();
    if (!RM()) {
      g.fromTo(root.querySelector('.gk-inline__line'), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform' });
      g.fromTo([ok, no], { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'back.out(2.4)', clearProps: 'transform,opacity' });
    }
    return api;
  };
  const close = (focusBack = true) => {
    editing = false;
    g.killTweensOf([ok, no]);
    edit.hidden = true; view.hidden = false; root.classList.remove('gk-is-editing', 'gk-is-busy');
    if (focusBack) view.focus({ preventScroll: true });
  };
  const refuse = (why) => {
    note(why || W.failed, 'bad');
    M.shake(root.querySelector('.gk-inline__box'));
    field.focus();
  };
  const save = async (focusBack = true) => {
    if (!editing || busy) return false;
    const next = o.multiline ? field.value.replace(/\s+$/, '') : field.value.trim();
    if (next === value) { close(focusBack); return true; }
    const bad = o.validate?.(next);
    if (bad) { refuse(String(bad)); return false; }
    busy = true; root.classList.add('gk-is-busy'); ok.setAttribute('aria-busy', 'true');
    let res;
    try { res = await o.onSave?.(next); } catch (e) { res = e?.message || false; }
    busy = false; ok.removeAttribute('aria-busy'); root.classList.remove('gk-is-busy');
    if (dead) return false;
    if (res === false || typeof res === 'string') { refuse(typeof res === 'string' ? res : ''); return false; }
    value = next; paint(); close(focusBack);
    note(W.saved, 'good');
    if (!RM()) g.fromTo(text, { backgroundColor: 'var(--gk-accent-soft)' }, { backgroundColor: 'rgba(0,0,0,0)', duration: 1.1, ease: 'power2.out', clearProps: 'backgroundColor' });
    o.onChange?.(value);
    return true;
  };
  const cancel = (focusBack = true) => {
    if (!editing) return api;
    close(focusBack); note('');
    o.onCancel?.();
    return api;
  };

  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
    else if (e.key === 'Enter' && (!o.multiline || e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); }
  };
  const out = (e) => {
    if (!editing || busy || root.contains(e.relatedTarget)) return;
    if (o.blur === 'cancel') cancel(false); else save(false);
  };
  view.addEventListener('click', open);
  field.addEventListener('input', fit);
  field.addEventListener('keydown', key);
  edit.addEventListener('focusout', out);
  ok.addEventListener('click', () => save());
  no.addEventListener('click', () => cancel());
  // a press on ✓ / ✕ must not blur-save first
  [ok, no].forEach((b) => b.addEventListener('pointerdown', (e) => e.preventDefault()));
  paint();

  const api = {
    el: root,
    get value() { return value; },
    get editing() { return editing; },
    edit: open, save: () => save(), cancel: () => cancel(),
    set(v) { value = String(v ?? ''); paint(); if (editing) { field.value = value; fit(); } return api; },
    destroy() { dead = true; clearTimeout(msgTimer); g.killTweensOf([text, ok, no, msg]); el.innerHTML = ''; },
  };
  return own(el, api);
};
