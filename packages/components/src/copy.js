/* Copy button: press it and a piece of text (a booking code, an account number, a link) goes to the clipboard.
   The copy icon tips over and shrinks away while a tick draws itself in its place, the button gives a small pop
   and its word rolls up from "Copy" to "Copied"; a moment later it all rolls back. If the clipboard refuses,
   the button shakes and says "Couldn't copy". copyBtn() writes a button, copyField() writes the text in a box
   with an icon button at its end, copyButton() wires one, and bindAll(root) wires every .gk-copy inside root.
   Screen readers hear "Copied" from a polite status (the button's own name does not change under them).
   With reduced motion the icon and word just swap. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { speak } from './util.js';

const WORDS = localized('copyButton', { copy: 'Copy', copied: 'Copied', failed: "Couldn't copy", announce: 'Copied to clipboard', label: 'Copy' });
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/></svg>';
const face = () => `<span class="gk-copy__icon" aria-hidden="true"><span class="gk-copy__a">${icon('copy')}</span><span class="gk-copy__b">${TICK}</span></span>`;

/**
 * copyBtn(text, { label, iconOnly, size, variant, words, cls, attrs }) → HTML string
 * text: what goes to the clipboard (data-copy). label: the word on it ('Copy'). iconOnly: a round icon button
 * (the label becomes its aria-label). size: '' | 'sm'. variant: '' (soft) | 'ghost' | 'primary'.
 */
export const copyBtn = (text = '', opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const label = opts.label || W.copy;
  const cls = ['gk-copy', opts.iconOnly ? 'gk-copy--icon' : '', opts.size ? `gk-copy--${esc(opts.size)}` : '', opts.variant ? `gk-copy--${esc(opts.variant)}` : '', opts.cls ? esc(opts.cls) : ''].filter(Boolean).join(' ');
  return `<button type="button" class="${cls}" data-copy="${esc(text)}"${opts.iconOnly ? ` aria-label="${esc(label)}"` : ''}${opts.attrs ? ' ' + opts.attrs : ''}>`
    + face() + (opts.iconOnly ? '' : `<span class="gk-copy__label"><span>${esc(label)}</span></span>`) + '</button>';
};

/**
 * copyField(text, { label, mono, words, cls }) → HTML string
 * The text in a quiet box with a copy icon button at its end, e.g. a booking code or a bank account.
 * label: the button's name ('Copy'); mono (true): monospaced digits.
 */
export const copyField = (text = '', opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  return `<div class="gk-copyfield${opts.mono === false ? '' : ' gk-copyfield--mono'}${opts.cls ? ' ' + esc(opts.cls) : ''}"><span class="gk-copyfield__text">${esc(text)}</span>`
    + copyBtn(text, { iconOnly: true, size: 'sm', label: opts.label ?? W.label, words: opts.words }) + '</div>';
};

/* one shared polite status for every copy button on the page */
let live = null;
const say = (t) => {
  if (!live || !live.isConnected) {
    live = document.createElement('span');
    live.className = 'gk-copy-live'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    document.body.append(live);
  }
  speak(live, t);
};

/** Put text on the clipboard; falls back to a hidden textarea where the Clipboard API is missing or refused. */
export const writeClipboard = async (text) => {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the old way */ }
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', '');
  Object.assign(ta.style, { position: 'fixed', top: '0', left: '0', opacity: '0', pointerEvents: 'none' });
  const back = document.activeElement;
  document.body.append(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove(); back?.focus?.({ preventScroll: true });
  return ok;
};

/* the word rolls up to the new one and the box eases to its width */
const roll = (box, text) => {
  if (!box) return;
  const old = box.firstElementChild;
  if (old && old.textContent === text) return;
  if (RM() || !old) { box.innerHTML = `<span>${esc(text)}</span>`; return; }
  const w0 = box.offsetWidth;
  const next = document.createElement('span'); next.textContent = text;
  box.append(next);
  g.killTweensOf([box, ...box.children]);
  [...box.children].slice(0, -2).forEach((s) => s.remove());
  old.classList.add('gk-copy__old');
  const w1 = next.offsetWidth;
  g.fromTo(box, { width: w0 }, { width: w1, duration: 0.35, ease: 'power3.out', clearProps: 'width' });
  g.to(old, { yPercent: -100, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => old.remove() });
  g.fromTo(next, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, delay: 0.06, ease: 'back.out(2)', clearProps: 'transform,opacity' });
};

/**
 * const c = copyButton(button, {
 *   text: 'GK-2041',          // string, or () => string; default the button's data-copy, or data-copy-target's text
 *   reset: 1600,              // ms before it rolls back to "Copy" (0 = stays "Copied")
 *   words: { copy, copied, failed, announce },
 *   onCopy(text), onError(text),
 * })
 * c.copy() → Promise<boolean> · c.set(text) · c.state ('idle' | 'done' | 'failed') · c.el · c.destroy()
 */
export const copyButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__gkCopy) { Object.assign(el.__gkCopy.opts, opts); return el.__gkCopy; }
  const o = { text: null, reset: 1600, words: null, onCopy: null, onError: null, ...opts };
  const W = () => ({ ...WORDS, ...o.words });
  if (!el.querySelector('.gk-copy__icon')) {          // a plain <button> you wrote yourself: give it the face
    const words = el.textContent.trim();
    el.classList.add('gk-copy');
    el.innerHTML = face() + (words ? `<span class="gk-copy__label"><span>${esc(words)}</span></span>` : '');
    if (!words && !el.getAttribute('aria-label')) { el.classList.add('gk-copy--icon'); el.setAttribute('aria-label', W().label); }
  }
  const label = () => el.querySelector('.gk-copy__label');
  const idleWord = label()?.textContent.trim() || W().copy;
  let state = 'idle', timer = 0;

  const textNow = () => {
    if (typeof o.text === 'function') return String(o.text() ?? '');
    if (o.text != null) return String(o.text);
    if (el.dataset.copyTarget) { const t = document.querySelector(el.dataset.copyTarget); return t ? ('value' in t && typeof t.value === 'string' ? t.value : t.textContent.trim()) : ''; }
    return el.dataset.copy ?? '';
  };
  const go = (s) => {
    state = s;
    el.classList.toggle('gk-is-done', s === 'done');
    el.classList.toggle('gk-is-failed', s === 'failed');
    roll(label(), s === 'done' ? W().copied : s === 'failed' ? W().failed : idleWord);
  };
  const copy = async () => {
    const text = textNow();
    clearTimeout(timer);
    const ok = text !== '' && await writeClipboard(text);
    if (!el.isConnected) return ok;
    if (ok) {
      go('done'); say(W().announce);
      M.pop(el);
      o.onCopy?.(text);
    } else {
      go('failed'); say(W().failed);
      M.shake(el);
      o.onError?.(text);
    }
    if (o.reset > 0) timer = setTimeout(() => go('idle'), o.reset);
    return ok;
  };
  const click = (e) => { e.preventDefault(); copy(); };
  el.addEventListener('click', click);

  const api = {
    el, opts: o, copy,
    get state() { return state; },
    set(text) { o.text = text; return api; },
    destroy() { clearTimeout(timer); el.removeEventListener('click', click); el.classList.remove('gk-is-done', 'gk-is-failed'); delete el.__gkCopy; },
  };
  el.__gkCopy = api;
  return api;
};

/** Wire every .gk-copy button inside root (bindAll does this for you). */
export const bindCopies = (root) => $$(root?.matches?.('.gk-copy') ? [root] : $$('.gk-copy', root)).forEach((b) => { if (!b.__gkCopy) copyButton(b); });
