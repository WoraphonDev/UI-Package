/* Small shared bits of the overlays: the stack of open layers and the scroll lock, the layer host every overlay
   goes into, clamp, the Tab trap and the polite announcer for screen readers.
   index.js and the src/ files all import these from here; this file imports nothing, so there is no import loop. */

/** Open layers, oldest first (index.js exports it as `stack`). */
export const stack = [];
/** html gets gk-is-locked (no page scroll) while any open layer asks for it (layer.lock). */
export const lockScroll = () => document.documentElement.classList.toggle('gk-is-locked', stack.some((l) => l.lock));

/** The one #gk-layers element every overlay goes into (made on first use). */
export const host = () => {
  let h = document.getElementById('gk-layers');
  if (!h) { h = document.createElement('div'); h.id = 'gk-layers'; document.body.appendChild(h); }
  return h;
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* Things Tab can land on, in order (hidden ones left out). */
export const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
export const tabbables = (el) => [...el.querySelectorAll(TABBABLE)].filter((x) => x.tabIndex >= 0 && x.getClientRects().length);
/** For one keydown e: keep Tab and Shift+Tab inside el, going round from the last control to the first
    (focus outside el is brought back in). Between the ends the browser moves focus as usual. */
export const wrapTab = (el, e) => {
  if (e.key !== 'Tab') return;
  const fs = tabbables(el);
  if (!fs.length) { e.preventDefault(); el.focus({ preventScroll: true }); return; }
  const first = fs[0], last = fs[fs.length - 1], at = document.activeElement;
  if (e.shiftKey && (at === first || !el.contains(at) || at === el)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (at === last || !el.contains(at))) { e.preventDefault(); first.focus(); }
};
/* Keep Tab and Shift+Tab inside el, going round from the last control to the first. */
export const trapTab = (el) => el.addEventListener('keydown', (e) => wrapTab(el, e));

/** Put t into a live region so screen readers say it: new text goes in at once; the same text again is
    cleared and set back after 60 ms, so it is read again. Empty t says nothing. */
export const speak = (el, t) => {
  if (!t || !el) return;
  clearTimeout(el.__gkSay);
  if (el.textContent !== t) { el.textContent = t; return; }
  el.textContent = '';
  el.__gkSay = setTimeout(() => { el.textContent = t; }, 60);
};
/** announcer('gk-x-live') → say(t): one polite status span at the end of <body> (made on first use, made again
    if it was removed) that speak()s each text. */
export const announcer = (className) => {
  let el = null;
  return (t) => {
    if (!t) return;
    if (!el || !el.isConnected) {
      el = document.createElement('span'); el.className = className;
      el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.append(el);
      // a region that has only just appeared is often not listened to yet: fill it a moment later
      const box = el; box.__gkSay = setTimeout(() => { box.textContent = t; }, 60);
      return;
    }
    speak(el, t);
  };
};
