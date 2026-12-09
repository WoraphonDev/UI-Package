'use client';
/* Small helpers shared by the component files. Not part of the public API (index.js does not export this file),
   so they may change between versions. core.js builds on them too; this file imports only React, never core.js,
   so there is no import loop. Nothing here reads `document` or `window` while rendering. */
import { createElement, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { isStrictCsp, applyCss } from '@gecko-ui-kit/motion';

/* Under a strict Content-Security-Policy (strictCsp() from @gecko-ui-kit/motion, called on the server and in the
   browser) a style attribute in server HTML is blocked. There, h() writes an element's style as data-gk-css, which
   motion's watcher applies through el.style, on the first render and on every update. */
const UNITLESS = /^(opacity|zIndex|flex|flexGrow|flexShrink|order|lineHeight|fontWeight|zoom|scale|aspectRatio|gridRow|gridRowStart|gridRowEnd|gridColumn|gridColumnStart|gridColumnEnd|columnCount|orphans|widows|tabSize|fillOpacity|strokeOpacity|animationIterationCount)$/;
/** A React style object as CSS text: camelCase → kebab-case, px after numbers where React adds it. */
export const cssText = (st) => Object.entries(st || {})
  .filter(([, v]) => v != null && v !== '' && typeof v !== 'boolean')
  .map(([k, v]) => `${k.startsWith('--') ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/^ms-/, '-ms-')}:${typeof v === 'number' && v !== 0 && !k.startsWith('--') && !UNITLESS.test(k) ? `${v}px` : v}`)
  .join(';');
/** React's createElement, with an element's style moved to data-gk-css in strict CSP mode. */
export const h = (type, props, ...kids) => {
  if (props?.style && typeof type === 'string' && isStrictCsp()) {
    const { style, ...rest } = props;
    // the watcher puts these styles on the element before React hydrates it: tell React that is expected. The ref
    // applies them as React attaches the element, so code that measures it in a layout effect sees its size
    const user = rest.ref;
    props = {
      ...rest, 'data-gk-css': cssText(style) || undefined, suppressHydrationWarning: true,
      ref: (node) => { if (node) applyCss(node); if (typeof user === 'function') return user(node); if (user) user.current = node; },
    };
  }
  return createElement(type, props, ...kids);
};

/** useLayoutEffect in the browser, useEffect on the server (no warning during server rendering). Re-exported by core. */
export const useIsoLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect;

/* ---------- options and refs ---------- */

/** Options with every function swapped for a stable caller of the latest prop (latest.current[k]), so a new arrow
    function on each render does not mount the piece again and the piece never calls an old one. */
export function liveOptions(opts, latest) {
  const out = {};
  for (const k in opts) {
    const v = opts[k];
    out[k] = typeof v === 'function' ? (...a) => { const f = latest.current[k]; return typeof f === 'function' ? f(...a) : undefined; } : v;
  }
  return out;
}

/** A ref value that stays the same object for the component's life and forwards to the live handle `get()` returns
    (its methods bound to it). extras: { name: () => value } answered first (e.g. `el`). */
export function handleProxy(get, extras) {
  const live = () => { const x = get(); return x != null && (typeof x === 'object' || typeof x === 'function') ? x : null; };
  return new Proxy({}, {
    get(_, k) {
      if (extras && k in extras) return extras[k]();
      const x = live(); if (!x) return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(_, k) { if (extras && k in extras) return true; const x = live(); return !!x && k in x; },
  });
}
/** handleProxy() given to `ref` (useImperativeHandle); returns the proxy, to pass to the app's callbacks. */
export function useHandleRef(ref, get, extras) {
  const proxy = useRef(null);
  if (!proxy.current) proxy.current = handleProxy(get, extras);
  useImperativeHandle(ref, () => proxy.current, []);
  return proxy.current;
}

/* ---------- onOpenChange: one name for "it opened / it closed" ---------- */

/** tell(open) → get()(open), but only when the state really changes (a piece that reports open twice, or close
    while already closed, still gives onOpenChange one call per change). Starts closed. */
export function openTeller(get) {
  let last = false;
  return (open) => { open = !!open; if (open === last) return; last = open; get()?.(open); };
}
/** Wrap a vanilla mount (el, options) → handle so it also reports onOpenChange(open): the option is taken out
    before the vanilla code sees it and called after options[on](…) / options[off](…); with no `off`, options[on]
    is a toggle callback (open, …). The piece's own callbacks still run first, exactly as before. */
export const openChangeMount = (mount, on, off) => (el, o) => {
  if (!o || !('onOpenChange' in o)) return mount(el, o);
  const { onOpenChange, ...x } = o;
  const tell = openTeller(() => onOpenChange), f0 = x[on], f1 = off ? x[off] : null;
  x[on] = off ? (...a) => { const r = f0?.(...a); tell(true); return r; } : (open, ...a) => { const r = f0?.(open, ...a); tell(open); return r; };
  if (off) x[off] = (...a) => { const r = f1?.(...a); tell(false); return r; };
  return mount(el, x);
};

/** Give an element to a forwarded ref (a function or a ref object). */
export const assignRef = (ref, el) => { if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; };

/** A ref object → its element; anything else (an element, a selector, window) as it is. */
export const deref = (x) => (x && typeof x === 'object' && !(typeof Node !== 'undefined' && x instanceof Node) && x !== globalThis && 'current' in x ? x.current : x);

/* ---------- classes the vanilla code adds ---------- */

/**
 * Classes the vanilla code added to the element (is-typing, is-lit, is-armed…), as a string to put next to our own
 * className: React rewrites the whole class attribute when className changes, which would drop them.
 * own: the className React renders · key: when it changes the element is a new one (nothing to keep).
 * Reads the element only after mount (el.current is null on the server and in the first render).
 */
export function useKeptClasses(el, own, key = '') {
  const mine = useRef({ own, key });
  useIsoLayoutEffect(() => { mine.current = { own, key }; });
  const node = el.current;
  if (!node || mine.current.key !== key) return '';
  const ours = new Set(String(mine.current.own || '').split(/\s+/));
  return [...node.classList].filter((c) => !ours.has(c)).join(' ');
}

/* ---------- children as text and fingerprints ---------- */

/** The text of children, inside elements too ('Hello', ['Hi ', <b>{name}</b>]). */
export const textOf = (c) => (c == null || typeof c === 'boolean' ? '' : Array.isArray(c) ? c.map(textOf).join('') : typeof c === 'object' ? textOf(c.props?.children) : String(c));
/** The text of a label given as children: strings and numbers only (elements count as nothing). */
export const plainText = (c) => (c == null || typeof c === 'boolean' ? '' : Array.isArray(c) ? c.map(plainText).join('') : typeof c === 'object' ? '' : String(c));
/** A cheap fingerprint of children: tags and text (a motion that reads the text runs again when it changes). */
export const childrenKey = (c) => {
  if (c == null || typeof c === 'boolean') return '';
  if (typeof c === 'string' || typeof c === 'number') return String(c);
  if (Array.isArray(c)) return c.map(childrenKey).join('\u0001');
  if (typeof c === 'object' && c.props) return `<${typeof c.type === 'string' ? c.type : 'C'}>${childrenKey(c.props.children)}`;
  return '?';
};
/** A fingerprint of children by React key and text (a list whose items must be measured again when they change). */
export const itemsKey = (c) => (c == null || typeof c === 'boolean' ? '' : typeof c !== 'object' ? String(c) : Array.isArray(c) ? c.map(itemsKey).join('\u0001')
  : c.props ? `<${c.key ?? ''}>${itemsKey(c.props.children)}` : '?');
/** A fingerprint of children with tags, component names and simple props (split words must be drawn again). */
export const markupKey = (c) => {
  if (c == null || typeof c === 'boolean') return '';
  if (typeof c === 'string' || typeof c === 'number') return String(c);
  if (Array.isArray(c)) return c.map(markupKey).join('\u0001');
  if (typeof c === 'object' && c.props) {
    const { children, ...p } = c.props;
    const attrs = Object.keys(p).filter((k) => ['string', 'number', 'boolean'].includes(typeof p[k])).map((k) => `${k}=${p[k]}`).join(' ');
    return `<${typeof c.type === 'string' ? c.type : c.type?.displayName || c.type?.name || 'C'} ${attrs}>${markupKey(children)}</>`;
  }
  return '?';
};

/* ---------- markup pieces drawn from a vanilla builder's HTML ---------- */

/** Is this prop an HTML attribute for a builder's `attrs` text? aria-* and data-* always, plus the names in `also`. */
export const isAttr = (k, also = []) => k.startsWith('aria-') || k.startsWith('data-') || also.includes(k);
/** The builder's `attrs` text for the attribute props (isAttr(k, also)), escaped; '' when there are none. */
export const attrText = (props, also = []) => Object.entries(props).filter(([k, v]) => isAttr(k, also) && v != null && v !== false)
  .map(([k, v]) => (v === true ? k : `${k}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`)).join(' ');
/** props → [options (undefined left out), the builder's attrs text (or undefined)]. */
export const splitAttrs = (props, also = []) => {
  const o = {};
  for (const k in props) { const v = props[k]; if (!isAttr(k, also) && v !== undefined) o[k] = v; }
  return [o, attrText(props, also) || undefined];
};

/**
 * The shared part of the markup pieces (QtyButton, ListingCard, SplitButton…): the vanilla builder's own HTML goes
 * inside a display: contents box React owns, so it renders on the server, and the vanilla code wires that very markup
 * on mount. The HTML is drawn from the props of the first render and drawn again only when `shape` changes (the few
 * props the vanilla code cannot change in place); every other change goes through the handle, so React and the
 * vanilla code never write to the same nodes.
 *   html(handle | null) → the builder's HTML (handle: the live one when the shape changes, so it starts from its state)
 *   bind(el, proxy) → handle, run on mount and for every new shape (proxy: the ref value, for the app's callbacks)
 *   sync(handle) after every render. Returns the element to render.
 */
export function useMarkup(ref, name, shape, html, bind, sync) {
  const box = useRef(null), cur = useRef(null);
  const proxy = useHandleRef(ref, () => cur.current);
  const snap = useRef(null);
  if (!snap.current || snap.current.shape !== shape) snap.current = { shape, html: html(cur.current) };
  useIsoLayoutEffect(() => {
    const x = bind(box.current.firstElementChild, proxy);
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x?.destroy(); };
  }, [shape]);
  useIsoLayoutEffect(() => { if (cur.current) sync?.(cur.current); });
  return h('div', { key: shape, ref: box, style: { display: 'contents' }, 'data-gecko': name, dangerouslySetInnerHTML: { __html: snap.current.html } });
}
