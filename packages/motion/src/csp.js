/* Strict Content-Security-Policy support, with no GSAP.
   A strict CSP (style-src without 'unsafe-inline') blocks every style="…" attribute written in HTML, including HTML
   put in with innerHTML; styles set from JavaScript (el.style, CSSOM) are allowed. So in strict mode Gecko writes
   data-gk-css="…" instead of style="…", and a small watcher copies it into el.style: on the page as it loads, on
   everything added later, and again when the attribute changes (React and Vue updates).

   strictCsp()            turn it on, on the server and in the browser (before anything is drawn)
   styleAttr('width:4px') ' style="width:4px"', or ' data-gk-css="width:4px"' in strict mode (text already escaped)
   strictCspScript()      the watcher as a tiny script for <head>, so styles are in place before the first paint */

// the switch lives on globalThis, so @gecko-ui-kit/icons (which does not depend on motion) and a second copy of
// motion in the same app see it too
const G = globalThis;

/** The watcher. Runs once per page (window.__gkCss is its apply function); written in plain old JS so its source can
    go into a <script> in <head> as it is. */
function boot() {
  if (window.__gkCss) return;
  var seen = new WeakMap();
  // 'a:1;background:var(--x) !important' → [['a', '1', ''], ['background', 'var(--x)', 'important']]: split by hand,
  // as written (a shorthand with var() read back through el.style comes out empty), minding ( ) and quotes
  function decls(text) {
    var out = [], depth = 0, quote = '', start = 0;
    for (var i = 0; i <= text.length; i++) {
      var c = text.charAt(i);
      if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
      if (c === '"' || c === "'") quote = c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (i === text.length || (c === ';' && depth <= 0)) {
        var d = text.slice(start, i), k = d.indexOf(':');
        start = i + 1;
        if (k < 1) continue;
        var name = d.slice(0, k).trim(), value = d.slice(k + 1).trim(), imp = /\s*!\s*important\s*$/i.exec(value);
        if (imp) value = value.slice(0, imp.index);
        if (name) out.push([name.indexOf('--') === 0 ? name : name.toLowerCase(), value, imp ? 'important' : '']);
      }
    }
    return out;
  }
  function one(el) {
    var text = el.getAttribute('data-gk-css') || '', was = seen.get(el);
    if (was && was.text === text) return;
    var names = {}, list = decls(text);
    for (var i = 0; i < list.length; i++) {
      names[list[i][0]] = 1;
      // the first time, a property code has already set (GSAP moving a bar from 0) is newer: leave it
      if (!was && el.style.getPropertyValue(list[i][0])) continue;
      el.style.setProperty(list[i][0], list[i][1], list[i][2]);
    }
    if (was) for (var n in was.names) if (!names[n]) el.style.removeProperty(n);
    seen.set(el, { text: text, names: names });
  }
  function all(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11)) return;
    if (root.nodeType === 1 && root.hasAttribute('data-gk-css')) one(root);
    root.querySelectorAll('[data-gk-css]').forEach(one);
  }
  window.__gkCss = all;
  all(document);
  // HTML put in with innerHTML (and the like) gets its styles at once, not a moment later: code that measures the
  // new markup right away (a list working out how many rows fit) sees the sizes it was given
  var E = window.Element && Element.prototype;
  ['innerHTML', 'outerHTML'].forEach(function (k) {
    var d = E && Object.getOwnPropertyDescriptor(E, k);
    if (!d || !d.set) return;
    Object.defineProperty(E, k, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) {
      var up = k === 'outerHTML' ? this.parentNode : this;
      d.set.call(this, v);
      if (typeof v === 'string' && v.indexOf('data-gk-css') >= 0) all(up);
    } });
  });
  var ins = E && E.insertAdjacentHTML;
  if (ins) E.insertAdjacentHTML = function (where, v) {
    ins.call(this, where, v);
    if (typeof v === 'string' && v.indexOf('data-gk-css') >= 0) all(this.parentNode || this);
  };
  new MutationObserver(function (records) {
    records.forEach(function (r) { if (r.type === 'attributes') one(r.target); else r.addedNodes.forEach(all); });
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-gk-css'] });
}

/** Turn strict CSP mode on (or off with false). Call it before Gecko draws anything, on the server too when the
    server draws Gecko's HTML (renderShell, island(), React / Vue server rendering). */
export function strictCsp(on = true) {
  G.__gkStrictCsp = !!on;
  if (on && typeof window !== 'undefined' && typeof document !== 'undefined') boot();
}
/** true in strict CSP mode. */
export const isStrictCsp = () => !!G.__gkStrictCsp;

/** An element's inline style for an HTML string: ' style="…"', or ' data-gk-css="…"' in strict CSP mode. text must
    already be safe inside a "…" attribute; empty text gives ''. */
export const styleAttr = (text) => (text ? (G.__gkStrictCsp ? ` data-gk-css="${text}"` : ` style="${text}"`) : '');

/** Apply the data-gk-css inside root now (the watcher does it on its own a moment later). */
export const applyCss = (root) => { if (typeof window !== 'undefined') window.__gkCss?.(root || document); };

/** The watcher as a script for <head> (put it before the body, with your CSP nonce or hash), so the page shows its
    sizes and colours from the first paint. strictCsp() still has to run in your app's JS. */
export const strictCspScript = () => `(${boot.toString()})()`;
