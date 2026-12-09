/* Toggle group: a row of joined buttons that stay pressed, like the bold / italic / underline buttons of an
   editor or the days of the week of a repeating booking.
   - multiple: false — one at a time. A tinted highlight slides from the old button to the new one (its front
     edge first, then the back edge catches up). With allowEmpty, pressing the pressed one lets it go.
   - multiple: true — each button turns on and off by itself. Its tint grows in from the middle with a little
     overshoot, and pressed neighbours join into one band (Mon–Wed reads as a run, not three dots).
   It is a role="group" of real buttons with aria-pressed. The group is one Tab stop: the arrow keys move the
   focus along it (Home / End jump to the ends), Space or Enter presses. Icon-only buttons keep their label as
   aria-label and title. toggleGroupHtml() writes the HTML, toggleGroup() wires one up (or builds it in an empty
   element), bindAll(root) wires every .gk-tg inside root.
   Unlike the segmented control (seg), which switches a view and always has exactly one choice, a toggle group
   sets options: none, one or many can be on, and it looks like a toolbar rather than a pill switch. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';

const WORDS = localized('toggleGroup', { label: 'Options' });
const SIZES = ['sm', 'lg'];

/** [id, label, icon] | 'id' | { id, label, icon, disabled } → { id, label, icon, disabled } */
const itemOf = (x) => {
  if (Array.isArray(x)) return { id: String(x[0]), label: x[1] ?? String(x[0]), icon: x[2] || '', disabled: !!x[3] };
  if (x && typeof x === 'object') return { id: String(x.id), label: x.label ?? String(x.id), icon: x.icon || '', disabled: !!x.disabled };
  return { id: String(x), label: String(x), icon: '', disabled: false };
};
const listOf = (v, multiple) => {
  if (multiple) return (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(String);
  const one = Array.isArray(v) ? v[0] : v;
  return one == null || one === '' ? [] : [String(one)];
};

const btnHtml = (it, on, iconOnly, first) => `<button type="button" class="gk-tg__btn" data-v="${esc(it.id)}" aria-pressed="${on}" tabindex="${first ? 0 : -1}"`
  + `${iconOnly ? ` aria-label="${esc(it.label)}" title="${esc(it.label)}"` : ''}${it.disabled ? ' disabled' : ''}>`
  + '<span class="gk-tg__fill" aria-hidden="true"></span>'
  + `${it.icon ? icon(it.icon) : ''}${iconOnly && it.icon ? '' : `<span class="gk-tg__label">${esc(it.label)}</span>`}</button>`;

/**
 * toggleGroupHtml({ items, value, multiple, iconOnly, size, block, label, disabled, words, cls, attrs }) → HTML string
 * items: [{ id, label, icon, disabled }] or [id, label, icon] or plain ids. value: an id (one at a time) or an array of
 * ids (multiple). iconOnly: only the icons; the labels become aria-label + title. size: '' | 'sm' | 'lg'.
 * block: fill the row, buttons share the width. label: the group's name for screen readers (words.label).
 */
export const toggleGroupHtml = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const items = (opts.items || []).map(itemOf), multiple = !!opts.multiple;
  const on = new Set(listOf(opts.value, multiple));
  const stop = items.findIndex((it) => on.has(it.id) && !it.disabled), first = stop >= 0 ? stop : Math.max(0, items.findIndex((it) => !it.disabled));
  return `<div class="gk-tg${multiple ? ' gk-tg--multi' : ''}${opts.iconOnly ? ' gk-tg--icon' : ''}${SIZES.includes(opts.size) ? ` gk-tg--${opts.size}` : ''}${opts.block ? ' gk-tg--block' : ''}${opts.disabled ? ' gk-is-disabled' : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}"`
    + ` role="group" aria-label="${esc(opts.label || W.label)}"${multiple ? ' data-multiple' : ''}${opts.allowEmpty != null ? ` data-allow-empty="${!!opts.allowEmpty}"` : ''}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + (multiple ? '' : '<span class="gk-tg__thumb" aria-hidden="true"></span>')
    + items.map((it, i) => btnHtml(it, on.has(it.id), !!opts.iconOnly, i === first)).join('') + '</div>';
};

/**
 * const t = toggleGroup(el, {
 *   items: [{ id: 'b', label: 'Bold', icon: 'type' }, …],   // or [id, label, icon] or plain ids
 *   value: 'b' | ['mon', 'tue'],      // one id, or an array when multiple
 *   multiple: false,                  // true: each button turns on and off by itself
 *   allowEmpty: multiple,             // may the last pressed one be let go? (default: yes when multiple, no when one)
 *   iconOnly: false, size: '' | 'sm' | 'lg', block: false,
 *   label: 'Text style',              // the group's name for screen readers
 *   disabled: false,
 *   words: { label },
 *   onChange(value, t, id),           // value: the id (or null) / the array of ids in item order
 * })
 * t.value · t.set(value, { silent }) · t.toggle(id) · t.update(opts) · t.el · t.destroy()
 *
 * el is a .gk-tg from toggleGroupHtml() (items and value are read from the markup) or an empty element to build in.
 */
export const toggleGroup = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__tg) return el.__tg.update(opts);
  let root = el, built = false;
  if (!el.matches('.gk-tg')) { el.innerHTML = toggleGroupHtml(opts); root = el.firstElementChild; built = true; }
  const o = { onChange: null, ...opts };
  o.multiple = opts.multiple ?? root.hasAttribute('data-multiple');
  if (o.allowEmpty == null && root.dataset.allowEmpty) o.allowEmpty = root.dataset.allowEmpty === 'true';
  const ac = new AbortController(), on = { signal: ac.signal };
  let thumb = null, stopTrack = null;

  const btns = () => [...root.querySelectorAll(':scope > .gk-tg__btn')];
  const pressed = () => btns().filter((b) => b.getAttribute('aria-pressed') === 'true');
  const empty = () => o.allowEmpty ?? !!o.multiple;
  const read = () => { const ids = pressed().map((b) => b.dataset.v); return o.multiple ? ids : ids[0] ?? null; };

  /* neighbours that are both pressed join into one band (multiple) */
  const joins = () => {
    const bs = btns();
    bs.forEach((b, i) => {
      const me = b.getAttribute('aria-pressed') === 'true';
      b.classList.toggle('gk-is-jl', me && i > 0 && bs[i - 1].getAttribute('aria-pressed') === 'true');
      b.classList.toggle('gk-is-jr', me && i < bs.length - 1 && bs[i + 1].getAttribute('aria-pressed') === 'true');
    });
  };
  /* the one Tab stop: the pressed button, else the focused one, else the first that works */
  const roving = (prefer) => {
    const bs = btns().filter((b) => !b.disabled);
    const pick = prefer && bs.includes(prefer) ? prefer : pressed().find((b) => !b.disabled) || bs[0];
    btns().forEach((b) => { b.tabIndex = b === pick ? 0 : -1; });
  };
  const place = (animate) => {
    if (!thumb) return;
    M.indicator(thumb, pressed()[0] || null, { animate, radius: 'auto' });
  };
  const setupThumb = () => {
    stopTrack?.(); stopTrack = null;
    thumb = root.querySelector(':scope > .gk-tg__thumb');
    if (o.multiple) { thumb?.remove(); thumb = null; return; }
    if (!thumb) { thumb = document.createElement('span'); thumb.className = 'gk-tg__thumb'; thumb.setAttribute('aria-hidden', 'true'); root.prepend(thumb); }
    place(false);
    stopTrack = M.trackIndicator(thumb, () => pressed()[0] || null, { radius: 'auto' });
  };

  /* the tint of one button grows in (or shrinks away) */
  const tint = (b, onNow) => {
    if (RM() || !o.multiple) return;
    const f = b.querySelector('.gk-tg__fill');
    g.killTweensOf(f);
    if (onNow) g.fromTo(f, { scale: 0.45, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
    else g.fromTo(f, { scale: 1, opacity: 1 }, { scale: 0.6, opacity: 0, duration: 0.2, ease: 'power2.in', clearProps: 'transform,opacity' });
  };

  /* write a list of ids onto the buttons; returns true when anything changed */
  const write = (ids, animate) => {
    const want = new Set(ids);
    let changed = false;
    btns().forEach((b) => {
      const was = b.getAttribute('aria-pressed') === 'true', now = want.has(b.dataset.v);
      if (was === now) return;
      changed = true;
      b.setAttribute('aria-pressed', String(now));
      if (animate) tint(b, now);
    });
    if (changed) { joins(); place(animate); roving(root.contains(document.activeElement) ? document.activeElement : null); }
    return changed;
  };

  const press = (b) => {
    if (o.disabled || b.disabled) return;
    const id = b.dataset.v, isOn = b.getAttribute('aria-pressed') === 'true';
    let ids = pressed().map((x) => x.dataset.v);
    if (o.multiple) {
      if (isOn && ids.length === 1 && !empty()) { nope(b); return; }
      ids = isOn ? ids.filter((x) => x !== id) : [...ids, id];
    } else {
      if (isOn && !empty()) return;
      ids = isOn ? [] : [id];
    }
    write(ids, true);
    M.pop(b);
    o.onChange?.(read(), api, id);
  };
  const nope = (b) => { if (!RM()) g.fromTo(b, { x: 0 }, { keyframes: { x: [0, -3, 3, -1, 0] }, duration: 0.3, ease: 'power2.out', clearProps: 'x' }); };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('.gk-tg__btn');
    if (b && root.contains(b)) press(b);
  }, on);
  root.addEventListener('keydown', (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 'first', End: 'last' };
    if (!(e.key in keys) || e.altKey || e.ctrlKey || e.metaKey) return;
    const bs = btns().filter((b) => !b.disabled);
    if (!bs.length) return;
    e.preventDefault();
    const rtl = getComputedStyle(root).direction === 'rtl' && e.key.startsWith('Arrow') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight');
    const k = keys[e.key], i = bs.indexOf(document.activeElement);
    const next = k === 'first' ? bs[0] : k === 'last' ? bs[bs.length - 1] : bs[(Math.max(0, i) + (rtl ? -k : k) + bs.length) % bs.length];
    roving(next); next.focus();
  }, on);
  root.addEventListener('focusin', (e) => { const b = e.target.closest?.('.gk-tg__btn'); if (b) roving(b); }, on);

  const api = {
    el: root, opts: o,
    get value() { return read(); },
    /** Press exactly these (an id, null, or an array when multiple). silent (true) skips onChange. */
    set(value, { silent = true, animate = true } = {}) {
      if (write(listOf(value, o.multiple), animate) && !silent) o.onChange?.(read(), api, null);
      return api;
    },
    /** Press or let go of one button, as a click would (calls onChange). */
    toggle(id) { const b = btns().find((x) => x.dataset.v === String(id)); if (b) press(b); return api; },
    /** New options in place. New items / multiple / iconOnly rebuild the buttons; value, size, block, label and disabled change in place. */
    update(next = {}) {
      const rebuild = 'items' in next || ('multiple' in next && !!next.multiple !== !!o.multiple) || ('iconOnly' in next && !!next.iconOnly !== !!o.iconOnly);
      Object.assign(o, next);
      if (rebuild && o.items) {
        const value = 'value' in next ? next.value : read();
        const t = document.createElement('template');
        t.innerHTML = toggleGroupHtml({ ...o, value });
        const fresh = t.content.firstElementChild;
        root.className = fresh.className;
        root.toggleAttribute('data-multiple', !!o.multiple);
        root.replaceChildren(...fresh.childNodes);
        setupThumb(); joins(); roving();
      } else if ('value' in next) write(listOf(next.value, o.multiple), true);
      if ('size' in next) SIZES.forEach((s) => root.classList.toggle(`gk-tg--${s}`, o.size === s));
      if ('block' in next) root.classList.toggle('gk-tg--block', !!o.block);
      if ('label' in next || 'words' in next) root.setAttribute('aria-label', o.label || ({ ...WORDS, ...o.words }).label);
      if ('disabled' in next || rebuild) {
        root.classList.toggle('gk-is-disabled', !!o.disabled);
        btns().forEach((b) => { if (o.disabled) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
      }
      place(false);
      return api;
    },
    destroy() {
      ac.abort(); stopTrack?.();
      g.killTweensOf([thumb, ...btns(), ...root.querySelectorAll('.gk-tg__fill')].filter(Boolean));
      delete root.__tg;
      if (built) { delete el.__tg; el.innerHTML = ''; }
    },
  };
  setupThumb(); joins(); roving();
  if (o.disabled) btns().forEach((b) => b.setAttribute('aria-disabled', 'true'));
  root.__tg = api;
  if (built) el.__tg = api;
  return api;
};

/** Wires every .gk-tg inside root (bindAll does this for you). Returns the handles. */
export const bindToggleGroups = (root = document) =>
  $$(root.matches?.('.gk-tg') ? [root] : $$('.gk-tg', root)).map((b) => b.__tg || toggleGroup(b));
