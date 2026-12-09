/* Radio cards: a group of choices where exactly one is picked, drawn as cards instead of small
   round dots. Each card can have a title, a short description, a price (or any short text on the
   right), an icon and a small badge such as “Popular”. The picked card gets an accent ring and a
   soft tint, and the round mark in its corner fills and a tick draws in with a little overshoot.
   Underneath they are real radio buttons in a <fieldset>, so the browser does the work: arrow keys
   move between the cards and pick them, Tab enters and leaves the group, forms send the value, and
   screen readers hear “radio button, 2 of 3, checked”. With reduced motion the mark simply
   appears and the cards do not bounce. */
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('radioCards', { group: 'Options' });   // the group's name for screen readers when there is no label
let uid = 0;

/**
 * const plan = radioCards(el, {
 *   label: 'Delivery',                 // the group name (a <legend>); hideLabel: true keeps it for screen readers only
 *   options: [
 *     { value: 'standard', title: 'Standard', desc: '3–5 working days', price: 'Free' },
 *     { value: 'express', title: 'Express', desc: 'Arrives tomorrow', price: '$9', icon: 'zap', badge: 'Popular' },
 *     { value: 'pickup', title: 'Pick up in store', desc: 'Ready in 2 hours', price: 'Free', disabled: true },
 *   ],
 *   value: 'standard',                 // picked at the start ('' = none picked yet)
 *   layout: 'list' | 'grid',           // list: one card per row; grid: cards side by side (min width: min)
 *   min: 160,                          // grid only: the narrowest a card gets, in px
 *   name: 'delivery',                  // the radios' name (sent with a form); made up if left out
 *   required: false,                   // the browser asks for a pick before the form is sent
 *   disabled: false,                   // the whole group
 *   words: { group: 'Options' },       // read out as the group name when label is empty
 *   onChange: (value, option, plan) => {},
 * })
 * plan.value · plan.set('express') · plan.focus() · plan.el · plan.destroy()
 */
export const radioCards = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { label: '', hideLabel: false, options: [], value: '', layout: 'list', min: 160, name: '', required: false, disabled: false, words: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const id = `gk-rcard${++uid}`, name = o.name || id;
  const ac = new AbortController();
  const opt = (x) => (typeof x === 'object' && x ? x : { value: String(x), title: String(x) });
  const options = o.options.map(opt);

  const card = (x, i) => {
    const k = `${id}-${i}`, v = String(x.value ?? i);
    const desc = [x.desc ? `${k}-d` : '', x.price !== undefined && x.price !== '' ? `${k}-p` : ''].filter(Boolean).join(' ');
    return `<label class="gk-rcard${x.icon ? ' gk-rcard--icon' : ''}">`
      + `<input class="gk-rcard__input" type="radio" name="${esc(name)}" value="${esc(v)}" aria-labelledby="${k}-t"${desc ? ` aria-describedby="${desc}"` : ''}`
      + `${v === String(o.value) ? ' checked' : ''}${x.disabled ? ' disabled' : ''}${o.required ? ' required' : ''}>`
      + '<span class="gk-rcard__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m4.2 8.4 2.5 2.5 5.1-5.3"/></svg></span>'
      + (x.icon ? `<span class="gk-rcard__icon" aria-hidden="true">${icon(x.icon)}</span>` : '')
      + `<span class="gk-rcard__text"><span class="gk-rcard__title" id="${k}-t">${esc(x.title ?? v)}${x.badge ? ` <span class="gk-rcard__badge">${esc(x.badge)}</span>` : ''}</span>`
      + (x.desc ? `<span class="gk-rcard__desc" id="${k}-d">${esc(x.desc)}</span>` : '') + '</span>'
      + (desc.includes('-p') ? `<span class="gk-rcard__price" id="${k}-p">${esc(x.price)}</span>` : '')
      + '</label>';
  };
  const grid = o.layout === 'grid';
  el.innerHTML = `<fieldset class="gk-rcards gk-rcards--${grid ? 'grid' : 'list'}${RM() ? ' gk-rcards--still' : ''}" role="radiogroup"${o.disabled ? ' disabled' : ''}`
    + `${grid ? `${styleAttr(`--gk-rc-min:${Math.max(80, +o.min || 160)}px`)}` : ''}${!o.label ? ` aria-label="${esc(W.group)}"` : ''}>`
    + (o.label ? `<legend class="gk-rcards__legend${o.hideLabel ? ' gk-rcards__vh' : ''}">${esc(o.label)}</legend>` : '')
    + `<div class="gk-rcards__list">${options.map(card).join('')}</div></fieldset>`;

  const root = el.firstElementChild;
  const inputs = $$('.gk-rcard__input', root);
  const picked = () => inputs.find((i) => i.checked);
  const optionOf = (input) => options[inputs.indexOf(input)];

  /* The mark is drawn by CSS (:checked); this adds the springy press on the card that was picked. */
  const bounce = (input) => {
    const c = input.closest('.gk-rcard');
    if (RM() || !c) return;
    g.fromTo(c, { scale: 0.97 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', overwrite: true, clearProps: 'transform' });
    const ic = c.querySelector('.gk-rcard__icon svg');
    if (ic) g.fromTo(ic, { scale: 0.6, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(2.6)', clearProps: 'transform' });
  };
  root.addEventListener('change', (e) => {
    const i = e.target;
    if (!inputs.includes(i) || !i.checked) return;
    bounce(i);
    o.onChange?.(i.value, optionOf(i), api);
  }, { signal: ac.signal });

  const api = {
    root, el: root,
    get value() { return picked()?.value ?? ''; },
    /** Pick a value from code (no onChange unless { silent: false }); '' clears the pick. */
    set(v, { silent = true } = {}) {
      const i = inputs.find((x) => x.value === String(v));
      if (!i) { inputs.forEach((x) => { x.checked = false; }); return api; }
      if (i.checked || i.disabled) return api;
      i.checked = true; bounce(i);
      if (!silent) o.onChange?.(i.value, optionOf(i), api);
      return api;
    },
    focus() { (picked() || inputs.find((x) => !x.disabled))?.focus(); },
    destroy() { ac.abort(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  return own(el, api);
};
