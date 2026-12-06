'use client';
/* The shared parts every React component in this package is built from.

   The library's pieces come in three kinds, and each has a helper here:

   1. Markup pieces (button, tag, switch, tabs…): written as real React components that draw the same HTML
      as the vanilla builders, so the same CSS styles them. Small animations run in an effect (see Switch).
   2. Mounted pieces (rating, data grid, calendar…): the vanilla code builds and owns everything inside one
      element. `mounted(name, mount, spec)` turns such a function into a component: it mounts into an element
      React never touches, passes the props as options, keeps callbacks fresh, applies prop changes in place
      when it can (spec.update) or mounts again, and calls destroy() when the component goes away.
   3. Enhancers (tilt, spotlight, magnetic…): a motion that adds itself to elements you already have.
      `enhancer(name, fn, spec)` renders your children inside one element and runs the motion on it.

   Nothing here touches `document` or `window` while rendering, so every component renders on the server
   (Next.js) and wakes up in the browser. */
import { PATHS } from '@gecko-ui-kit/icons';
import { createElement as h, forwardRef, useEffect, useLayoutEffect, useRef, useImperativeHandle, useState, useCallback } from 'react';

export { h };
/** useLayoutEffect in the browser, useEffect on the server (no warning during server rendering). */
export const useIsoLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect;
/** Join class names, skipping empty ones: cx('btn', on && 'is-on', className). */
export const cx = (...a) => a.flat(Infinity).filter(Boolean).join(' ');

/** A ref that always holds the latest value (for callbacks the vanilla code calls later). */
export function useLatest(v) { const r = useRef(v); r.current = v; return r; }

/**
 * Controlled or uncontrolled value, like React's own inputs:
 * pass `value` (+ onChange) to control it, or `defaultValue` to let the component keep it.
 * const [v, setV] = useControllable(props.value, props.defaultValue, props.onChange)
 */
export function useControllable(value, defaultValue, onChange) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const cb = useLatest(onChange);
  const set = useCallback((next, ...extra) => {
    if (!controlled) setInner(next);
    cb.current?.(next, ...extra);
  }, [controlled]);
  return [controlled ? value : inner, set, controlled];
}

/** Deep "same data" test: plain objects, arrays, dates and primitives by content; functions always count
    as the same (they are called through the latest props); anything else (DOM nodes, Files) by identity. */
export function same(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a === 'function' && typeof b === 'function') return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && +a === +b;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && same(a[k], b[k]));
}

/* Props that belong on the element itself, not in the options. */
const HOST = new Set(['className', 'style', 'id', 'title', 'role', 'tabIndex', 'hidden', 'lang', 'dir']);
export const isHostProp = (k) => HOST.has(k) || k.startsWith('aria-') || k.startsWith('data-');

/** Split props into [hostProps, options]. children and key/ref are left out of both. */
export function splitProps(props, extraHost = []) {
  const host = {}, opts = {};
  for (const k in props) {
    if (k === 'children') continue;
    if (isHostProp(k) || extraHost.includes(k)) host[k] = props[k]; else opts[k] = props[k];
  }
  return [host, opts];
}

/* Options with every function swapped for a stable caller of the latest prop, so a new arrow function
   on each render does not mount the piece again and the piece never calls an old one. */
function liveOptions(opts, latest) {
  const out = {};
  for (const k in opts) {
    const v = opts[k];
    out[k] = typeof v === 'function' ? (...a) => { const f = latest.current[k]; return typeof f === 'function' ? f(...a) : undefined; } : v;
  }
  return out;
}

/** Stop whatever a vanilla call returned: a handle with destroy(), a GSAP tween/timeline, a stop function. */
export function stop(x) {
  if (!x) return;
  if (typeof x === 'function') { x(); return; }
  if (typeof x.destroy === 'function') x.destroy();
  else if (typeof x.revert === 'function') x.revert();
  else if (typeof x.kill === 'function') x.kill();
  else if (typeof x.stop === 'function') x.stop();
}

/* Keep host props (class, style, aria-…) in step on an element React does not render. */
function applyHost(el, next, prev = {}) {
  const pc = (prev.className || '').split(/\s+/).filter(Boolean), nc = (next.className || '').split(/\s+/).filter(Boolean);
  pc.filter((c) => !nc.includes(c)).forEach((c) => el.classList.remove(c));
  nc.forEach((c) => el.classList.add(c));
  const ps = prev.style || {}, ns = next.style || {};
  for (const k in ps) if (!(k in ns)) el.style[k] = '';
  for (const k in ns) { const v = ns[k]; el.style[k] = typeof v === 'number' && !/^(opacity|zIndex|flex|flexGrow|flexShrink|order|lineHeight|fontWeight)$/.test(k) ? v + 'px' : (v ?? ''); }
  for (const k in prev) if (k !== 'className' && k !== 'style' && !(k in next)) el.removeAttribute(attrName(k));
  for (const k in next) {
    if (k === 'className' || k === 'style') continue;
    const v = next[k], n = attrName(k);
    if (v === false || v == null) el.removeAttribute(n); else el.setAttribute(n, v === true ? '' : String(v));
  }
}
const attrName = (k) => (k === 'tabIndex' ? 'tabindex' : k);

/* A ref value that stays the same object for the component's life and forwards to the live handle. */
function handleProxy(cur) {
  return new Proxy({}, {
    get(_, k) {
      const c = cur.current; if (!c) return undefined;
      if (k === 'el') return c.el;
      const x = c.handle; if (x == null || typeof x !== 'object' && typeof x !== 'function') return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(_, k) { const c = cur.current; return !!c && (k === 'el' || (c.handle != null && k in Object(c.handle))); },
  });
}

/**
 * Turn a vanilla mount function `mount(el, options) → handle` into a React component.
 *
 *   export const Rating = mounted('Rating', rating, {
 *     update(handle, next, prev) {                  // optional: apply changed props in place
 *       if (changedOnly(next, prev, ['value'])) { handle.set(next.value); return true; }
 *       return false;                               // anything else: mount again
 *     },
 *   });
 *   <Rating value={3} onChange={setScore} className="mb-2" ref={r} />   r.current.set(4), r.current.el
 *
 * spec:
 *   tag        element to mount into (default 'div')
 *   options    (props) → the options object to pass (default: every prop that is not a host prop)
 *   prepare    (el, options) → void: fill the element before mounting (e.g. markup the piece expects)
 *   update     (handle, nextOptions, prevOptions, el) → true when the change was applied in place
 *   hostProps  extra prop names that go on the element instead of the options
 * Functions in the props are always called through the latest props (no remount when they change).
 * Functions nested inside data (columns[].render) are taken from the props of the latest mount or update.
 */
export function mounted(displayName, mount, spec = {}) {
  const { tag = 'div', options: toOptions, prepare, update, hostProps = [] } = spec;
  const C = forwardRef(function GeckoMounted(props, ref) {
    const slot = useRef(null), cur = useRef(null);
    const [host, rawOpts] = splitProps(props, hostProps);
    const opts = toOptions ? toOptions(rawOpts, props) : rawOpts;
    const latest = useLatest(opts);
    const hostRef = useRef(host);
    const proxy = useRef(null); if (!proxy.current) proxy.current = handleProxy(cur);
    useImperativeHandle(ref, () => proxy.current, []);

    const create = () => {
      const el = document.createElement(tag);
      applyHost(el, hostRef.current);
      slot.current.appendChild(el);
      const o = liveOptions(latest.current, latest);
      prepare?.(el, o);
      cur.current = { el, handle: null, opts: latest.current };
      cur.current.handle = mount(el, o) ?? null;
    };
    const destroy = () => {
      const c = cur.current; if (!c) return; cur.current = null;
      try { stop(c.handle); } finally { c.el.remove(); }
    };

    useIsoLayoutEffect(() => { create(); return destroy; }, []);
    useIsoLayoutEffect(() => {
      const c = cur.current; if (!c) return;
      if (!same(host, hostRef.current)) { applyHost(c.el, host, hostRef.current); hostRef.current = host; }
      const prev = c.opts, next = latest.current;
      const fnsNow = Object.keys(next).filter((k) => typeof next[k] === 'function').sort().join();
      const fnsBefore = Object.keys(prev).filter((k) => typeof prev[k] === 'function').sort().join();
      if (fnsNow === fnsBefore && same(next, prev)) return;
      if (fnsNow === fnsBefore && update && update(c.handle, next, prev, c.el) === true) { c.opts = next; return; }
      destroy(); create();
    });
    return h('div', { ref: slot, style: { display: 'contents' }, 'data-gecko': displayName, suppressHydrationWarning: true });
  });
  C.displayName = displayName;
  return C;
}

/** True when only these keys changed between two option objects. */
export function changedOnly(next, prev, keys) {
  const all = new Set([...Object.keys(next), ...Object.keys(prev)]);
  let any = false;
  for (const k of all) {
    if (same(next[k], prev[k])) continue;
    if (!keys.includes(k)) return false;
    any = true;
  }
  return any;
}

/**
 * Turn a motion `fn(el, options) → handle | tween | stop()` into a wrapper component around children.
 *
 *   export const Tilt = enhancer('Tilt', tilt, { options: ['max', 'scale', 'glare', 'perspective'] });
 *   <Tilt max={10} className="gk-card"><h3>Lamp</h3></Tilt>
 *
 * spec:
 *   tag       element to render (default 'div'; the `as` prop overrides it)
 *   options   the prop names that are options for fn (all other props go on the element)
 *   update    (handle, next, prev, el) → true when the change was applied in place; else it runs again
 *   rerunOnChildren  run fn again when the children change (for motions that read the text, e.g. split)
 */
export function enhancer(displayName, fn, spec = {}) {
  const { tag = 'div', options: keys = [], update, rerunOnChildren = false, defaults = {} } = spec;
  const C = forwardRef(function GeckoEnhancer({ as, children, ...props }, ref) {
    const el = useRef(null), cur = useRef(null);
    const opts = { ...defaults }, dom = {};
    for (const k in props) (keys.includes(k) ? opts : dom)[k] = props[k];
    const latest = useLatest(opts);
    useImperativeHandle(ref, () => el.current, []);
    const childKey = rerunOnChildren ? childrenKey(children) : '';
    // React rewrites the whole class attribute when className changes, which would drop classes the motion
    // added (is-lit, is-armed…). Note them before the commit and put them back after it.
    const lastClass = useRef(dom.className), kept = useRef(null);
    if (dom.className !== lastClass.current && el.current) {
      const was = new Set(String(lastClass.current || '').split(/\s+/));
      kept.current = [...el.current.classList].filter((c) => !was.has(c));
    }
    lastClass.current = dom.className;
    useIsoLayoutEffect(() => { if (kept.current) { el.current?.classList.add(...kept.current); kept.current = null; } });
    const run = () => { cur.current = { handle: fn(el.current, liveOptions(latest.current, latest)) ?? null, opts: latest.current, childKey }; };
    useIsoLayoutEffect(() => { run(); return () => { const c = cur.current; cur.current = null; c && stop(c.handle); }; }, []);
    useIsoLayoutEffect(() => {
      const c = cur.current; if (!c) return;
      const next = latest.current, prev = c.opts;
      const kidsChanged = c.childKey !== childKey;
      if (!kidsChanged && same(next, prev)) return;
      if (!kidsChanged && update && update(c.handle, next, prev, el.current) === true) { c.opts = next; return; }
      stop(c.handle); run();
    });
    return h(as || tag, { ref: el, ...dom }, children);
  });
  C.displayName = displayName;
  return C;
}
/* A cheap fingerprint of children made of text and elements, so a motion that reads the text runs again. */
function childrenKey(c) {
  if (c == null || typeof c === 'boolean') return '';
  if (typeof c === 'string' || typeof c === 'number') return String(c);
  if (Array.isArray(c)) return c.map(childrenKey).join('\u0001');
  if (typeof c === 'object' && c.props) return `<${typeof c.type === 'string' ? c.type : 'C'}>${childrenKey(c.props.children)}`;
  return '?';
}

/**
 * Run any motion helper on an element you render yourself.
 *   const ref = useMotion(tilt, { max: 12 });   <div ref={ref}>…</div>
 *   const ref = useMotion((el) => rise(el.children), []);   // a function of the element; deps re-run it
 * The second argument is either options (compared by content) or, with a one-argument fn, a deps array.
 */
export function useMotion(fn, optsOrDeps, deps) {
  const ref = useRef(null);
  const isDeps = Array.isArray(optsOrDeps) && deps === undefined;
  const opts = isDeps ? undefined : optsOrDeps;
  const stable = useRef(opts); if (!same(stable.current, opts)) stable.current = opts;
  const latestFn = useLatest(fn);
  useIsoLayoutEffect(() => {
    if (!ref.current) return;
    const out = isDeps ? latestFn.current(ref.current) : latestFn.current(ref.current, stable.current);
    return () => stop(out);
  }, isDeps ? optsOrDeps : [stable.current, ...(deps || [])]);
  return ref;
}

/**
 * <Icon name="search" /> — the same 24×24 stroke icon as icon('search') from @gecko-ui-kit/icons,
 * as a real <svg> (class "ico"), so `.gk-btn > svg` style rules keep working.
 */
export function Icon({ name, className, size, stroke = 1.7, style, ...rest }) {
  return h('svg', {
    className: cx('gk-ico', className), viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: stroke,
    strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    ...(size ? { width: size, height: size, style: { width: size, height: size, ...style } } : { style }),
    ...rest, dangerouslySetInnerHTML: { __html: PATHS[name] ?? PATHS.sparkle },
  });
}
/** An icon given as a name ('check') or as any React node (<MyLogo/>). */
export const iconNode = (ic, props) => (ic == null || ic === false ? null : typeof ic === 'string' ? h(Icon, { name: ic, ...props }) : ic);
