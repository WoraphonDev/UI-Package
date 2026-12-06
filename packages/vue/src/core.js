/* The shared parts every Vue component in this package is built from (Vue 3.4+, works in Nuxt).

   The library's pieces come in three kinds, and each has a helper here:

   1. Markup pieces (button, tag, switch, tabs…): written as Vue components that draw the same HTML as the
      vanilla builders, so the same CSS styles them. Small animations run after mount (see Switch).
   2. Mounted pieces (rating, data grid, calendar…): the vanilla code builds and owns everything inside one
      element. `mounted(name, mount, spec)` turns such a function into a component: it mounts into an element
      Vue never touches, passes the props as options, keeps callbacks fresh, applies prop changes in place
      when it can (spec.update) or mounts again, and calls destroy() when the component goes away.
   3. Enhancers (tilt, spotlight, magnetic…): a motion that adds itself to elements you already have.
      `enhancer(name, fn, spec)` renders your slot content inside one element and runs the motion on it.

   Vue words used here:
   - The main value is `v-model` (prop `modelValue` + `onUpdate:modelValue`); without v-model a piece keeps its own
     value, starting from `defaultValue`.
   - Callbacks are props named like the vanilla options (`onChange`, `onSelect`…), so `@change="…"` in a template
     reaches them, and they may return a value (e.g. `onBeforeClose` → false).
   - App content goes in through slots (default slot, `#title`, `#footer`…).
   - A template ref on a mounted piece is its vanilla handle (`ratingRef.value.set(4)`, `.el` = its element).

   Nothing here touches `document` or `window` during setup or render, so every component renders on the
   server (Nuxt) and wakes up in the browser. */
import { PATHS } from '@gecko-ui-kit/icons';
import {
  defineComponent, h, ref, shallowRef, computed, watch, toRaw, isRef, unref, isVNode,
  onMounted, onBeforeUnmount, onBeforeUpdate, onUpdated, normalizeClass, normalizeStyle, Comment, Fragment, Text,
} from 'vue';

export { h };

/** Join class names, skipping empty ones: cx('btn', on && 'is-on'). (Vue's own class binding also works.) */
export const cx = (...a) => a.flat(Infinity).filter(Boolean).join(' ');

/** A Boolean prop that stays `undefined` when it is not given (Vue would make it false), so the vanilla default
    applies; `<Rating half>` still gives true. Use it for every on/off option. */
export const B = { type: Boolean, default: undefined };
/** A prop of any type (string, number, array, object, function…). */
export const ANY = { type: null, default: undefined };
/** Props for a list of names: props('max', 'labels') → { max: ANY, labels: ANY }. */
export const anyProps = (...names) => Object.fromEntries(names.map((n) => [n, ANY]));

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

/** A plain copy of data that may be reactive: arrays and plain objects are copied (so a later in-place change
    by the app is noticed, and the vanilla code never writes into the app's reactive state); refs are read;
    dates, DOM nodes, functions and everything else are kept as they are. */
export function snap(v) {
  v = toRaw(unref(v));
  if (Array.isArray(v)) return v.map(snap);
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    const o = {}; for (const k in v) o[k] = snap(v[k]); return o;
  }
  return v;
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

/** Stop whatever a vanilla call returned: a handle with destroy(), a GSAP tween/timeline, a stop function. */
export function stop(x) {
  if (!x) return;
  if (typeof x === 'function') { x(); return; }
  if (typeof x.destroy === 'function') x.destroy();
  else if (typeof x.revert === 'function') x.revert();
  else if (typeof x.kill === 'function') x.kill();
  else if (typeof x.stop === 'function') x.stop();
}

/** false on the server and during hydration, true once mounted in the browser. */
export function useClient() { const c = ref(false); onMounted(() => { c.value = true; }); return c; }

/**
 * The main value of a markup piece, with or without v-model:
 *   const [value, set] = useModel(props)          // props.modelValue / props.defaultValue / props.onChange
 *   set(next, event)                              // updates its own copy (no v-model), then calls
 *                                                 // onUpdate:modelValue(next) and onChange(next, event)
 * Declare the props with modelProps() (or by hand). opts: { prop = 'modelValue', def = 'defaultValue',
 * event = 'onChange', initial } — initial is used when neither is given.
 */
export function useModel(props, { prop = 'modelValue', def = 'defaultValue', event = 'onChange', initial } = {}) {
  const inner = ref(props[def] !== undefined ? props[def] : initial);
  const controlled = () => props[prop] !== undefined;
  const value = computed(() => (controlled() ? props[prop] : inner.value));
  const set = (next, ...extra) => {
    if (!controlled()) inner.value = next;
    props['onUpdate:' + prop]?.(next);
    if (event) props[event]?.(next, ...extra);
  };
  return [value, set];
}
/** The props useModel / mounted({ model }) need: modelValue, defaultValue and onUpdate:modelValue. */
export const modelProps = (prop = 'modelValue') => ({ [prop]: ANY, defaultValue: ANY, ['onUpdate:' + prop]: Function });

/* Keep host attributes (class, style, id, aria-…, data-…, listeners) in step on an element Vue does not render. */
function applyHost(el, next, prev = {}) {
  const pc = String(normalizeClass(prev.class) || '').split(/\s+/).filter(Boolean);
  const nc = String(normalizeClass(next.class) || '').split(/\s+/).filter(Boolean);
  pc.filter((c) => !nc.includes(c)).forEach((c) => el.classList.remove(c));
  nc.forEach((c) => el.classList.add(c));
  const ps = toStyle(prev.style), ns = toStyle(next.style);
  for (const k in ps) if (!(k in ns)) el.style.removeProperty(cssName(k));
  for (const k in ns) el.style.setProperty(cssName(k), ns[k] == null ? '' : String(ns[k]));
  for (const k in prev) {
    if (k === 'class' || k === 'style') continue;
    if (isOn(k)) { if (prev[k] !== next[k]) el.removeEventListener(evName(k), prev[k]); }
    else if (!(k in next)) el.removeAttribute(k);
  }
  for (const k in next) {
    if (k === 'class' || k === 'style') continue;
    const v = next[k];
    if (isOn(k)) { if (prev[k] !== v && typeof v === 'function') el.addEventListener(evName(k), v); continue; }
    if (v === false || v == null) el.removeAttribute(k); else el.setAttribute(k, v === true ? '' : String(v));
  }
}
const isOn = (k) => /^on[A-Z]/.test(k);
const evName = (k) => k.slice(2).toLowerCase();
const cssName = (k) => (k.startsWith('--') ? k : k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()));
function toStyle(s) {
  const n = normalizeStyle(s);
  if (!n) return {};
  if (typeof n === 'string') return Object.fromEntries(n.split(';').map((p) => p.split(':')).filter((p) => p.length > 1).map(([k, ...v]) => [k.trim(), v.join(':').trim()]));
  return n;
}

/* An object that forwards to the live handle (stays the same object for the component's life), with .el. */
function handleProxy(cur) {
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];   // Vue's own marks (__v_skip)
      const c = cur.current; if (!c) return undefined;
      if (k === 'el') return c.el;
      const x = c.handle; if (x == null || (typeof x !== 'object' && typeof x !== 'function')) return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(t, k) { if (k in t) return true; const c = cur.current; return !!c && (k === 'el' || (c.handle != null && k in Object(c.handle))); },
  });
}

/* Options with every function swapped for a stable caller of the latest value, so the piece never calls an old
   callback and a new arrow function in the template does not mount it again. */
function liveOptions(opts, latest) {
  const out = {};
  for (const k in opts) {
    const v = opts[k];
    out[k] = typeof v === 'function' ? (...a) => { const f = latest.current[k]; return typeof f === 'function' ? f(...a) : undefined; } : v;
  }
  return out;
}

/**
 * Turn a vanilla mount function `mount(el, options) → handle` into a Vue component.
 *
 *   export const Rating = mounted('Rating', withDefault(C.rating), {
 *     props: { ...anyProps('max', 'labels', 'words'), half: B, readOnly: B, onChange: Function },
 *     model: { event: 'onChange' },                  // v-model → the `value` option, emitted from onChange(value, …)
 *     update: inPlace({ value: (r, v) => r.set(v, { silent: true }) }),   // optional: apply changes in place
 *   });
 *   <Rating v-model="score" :max="5" half class="mb-2" ref="r" />      r.value.set(4), r.value.el
 *
 * spec:
 *   props      the Vue props (the vanilla options). Use B for booleans, ANY or anyProps() for the rest and
 *              Function for callbacks. Anything not declared (class, style, id, aria-…, data-…, @click) goes on
 *              the element.
 *   model      { key = 'value', event = 'onChange', arg = 0 }: adds v-model. The vanilla option `key` gets
 *              modelValue (the option `defaultValue` gets defaultValue, as in the React package); when the piece
 *              calls `event`, its argument number `arg` (or arg(...args)) goes to onUpdate:modelValue first.
 *   tag        element to mount into (default 'div')
 *   options    (opts, props) → the options object to pass (default: every declared prop that is set)
 *   prepare    (el, options) → void: fill the element before mounting (e.g. markup the piece expects)
 *   update     (handle, nextOptions, prevOptions, el) → true when the change was applied in place
 * Changes inside arrays/objects you pass (rows.push(…)) are noticed too.
 */
export function mounted(name, mount, spec = {}) {
  const { tag = 'div', props: decl = {}, model, options: toOptions, prepare, update } = spec;
  const mkey = model ? (model.key || 'value') : null;
  const mevent = model ? (model.event || 'onChange') : null;
  const marg = model ? (model.arg ?? 0) : 0;
  const allProps = { ...decl, ...(model ? modelProps() : null), ...(mevent && !(mevent in decl) ? { [mevent]: Function } : null) };
  return defineComponent({
    name,
    inheritAttrs: false,
    props: allProps,
    setup(props, { attrs, expose }) {
      const slot = ref(null);
      const cur = { current: null };
      const read = () => {
        const o = {};
        for (const k in decl) { const v = snap(props[k]); if (v !== undefined) o[k] = v; }
        if (model) {
          if (props.modelValue !== undefined) o[mkey] = snap(props.modelValue);
          if (props.defaultValue !== undefined) o.defaultValue = snap(props.defaultValue);
          const user = props[mevent];
          o[mevent] = (...a) => {
            props['onUpdate:modelValue']?.(typeof marg === 'function' ? marg(...a) : a[marg]);
            return (typeof user === 'function' ? user : props[mevent])?.(...a);
          };
        }
        return toOptions ? toOptions(o, props) : o;
      };
      const latest = { current: read() };
      let host = { ...attrs };
      expose(handleProxy(cur));

      const create = () => {
        const el = document.createElement(tag);
        applyHost(el, host);
        slot.value.appendChild(el);
        const o = liveOptions(latest.current, latest);
        prepare?.(el, o);
        cur.current = { el, handle: null, opts: latest.current };
        cur.current.handle = mount(el, o) ?? null;
      };
      const destroy = () => {
        const c = cur.current; if (!c) return; cur.current = null;
        try { stop(c.handle); } finally { c.el.remove(); }
      };
      const sync = () => {
        const c = cur.current; if (!c) return;
        const next = latest.current = read();
        const prev = c.opts;
        const fns = (o) => Object.keys(o).filter((k) => typeof o[k] === 'function').sort().join();
        if (fns(next) === fns(prev) && same(next, prev)) return;
        if (fns(next) === fns(prev) && update && update(c.handle, next, prev, c.el) === true) { c.opts = next; return; }
        destroy(); create();
      };

      onMounted(() => {
        create();
        // props (deep: also changes inside arrays/objects the app passed)
        // watch the props themselves (not copies), so deep: true also tracks changes inside the app's arrays/objects;
        // sync() compares plain copies, so it only acts on a real change
        watch(() => { const o = {}; for (const k in allProps) o[k] = props[k]; return o; }, sync, { deep: true, flush: 'post' });
      });
      onUpdated(() => {
        const c = cur.current; if (!c) return;
        const next = { ...attrs };
        if (!same(next, host)) { applyHost(c.el, next, host); host = next; }
      });
      onBeforeUnmount(destroy);
      return () => h('div', { ref: slot, style: { display: 'contents' }, 'data-gecko': name });
    },
  });
}

/**
 * Turn a motion `fn(el, options) → handle | tween | stop()` into a wrapper component around slot content.
 *
 *   export const Tilt = enhancer('Tilt', tilt, { props: { ...anyProps('max', 'scale'), glare: B } });
 *   <Tilt :max="10" glare class="gk-card"><h3>Lamp</h3></Tilt>
 *
 * spec:
 *   props     the option props (B / ANY / Function); every other attribute goes on the element
 *   tag       element to render (default 'div'; the `as` prop overrides it)
 *   update    (handle, next, prev, el) → true when the change was applied in place; else it runs again
 *   rerunOnChildren  run fn again when the slot content changes (for motions that read the text, e.g. split):
 *             the old run is stopped (its DOM changes undone) before Vue patches the content
 *   defaults  option values used when a prop is not given
 *   class     a class the element always has (e.g. 'tilt'); yours is added to it
 * A template ref on it is the component; its element is `.$el`.
 */
export function enhancer(name, fn, spec = {}) {
  const { tag = 'div', props: decl = {}, update, rerunOnChildren = false, defaults = {}, class: baseClass } = spec;
  return defineComponent({
    name,
    props: { ...decl, as: { type: String, default: undefined } },
    setup(props, { slots, attrs }) {
      const el = ref(null);
      let cur = null, kidsKey = '', lastClass = normalizeClass(attrs.class), kept = null;
      const read = () => {
        const o = { ...defaults };
        for (const k in decl) { const v = snap(props[k]); if (v !== undefined) o[k] = v; }
        return o;
      };
      const latest = { current: read() };
      const run = () => { cur = { handle: fn(el.value, liveOptions(latest.current, latest)) ?? null, opts: latest.current, kids: kidsKey }; };
      const halt = () => { const c = cur; cur = null; c && stop(c.handle); };
      onMounted(() => {
        run();
        watch(() => { const o = {}; for (const k in decl) o[k] = props[k]; return o; }, () => {
          const next = latest.current = read();
          const c = cur; if (!c) return;
          if (same(next, c.opts)) return;
          if (update && update(c.handle, next, c.opts, el.value) === true) { c.opts = next; return; }
          halt(); run();
        }, { deep: true, flush: 'post' });
      });
      // Vue rewrites the whole class attribute when `class` changes, which would drop classes the motion
      // added (is-lit, is-armed…): note them before the patch and put them back after it.
      onBeforeUpdate(() => {
        const nc = normalizeClass(attrs.class);
        if (nc !== lastClass && el.value) {
          const was = new Set(String(lastClass || '').split(/\s+/));
          kept = [...el.value.classList].filter((c) => !was.has(c));
        }
        lastClass = nc;
      });
      let rerun = false;
      onUpdated(() => {
        if (kept) { el.value?.classList.add(...kept); kept = null; }
        if (rerun) { rerun = false; run(); }
      });
      onBeforeUnmount(halt);
      return () => {
        const kids = slots.default?.();
        if (rerunOnChildren) {
          const k = vnodeKey(kids);
          // the content changed: undo the motion now (render runs before the patch), run it again after
          if (cur && k !== cur.kids) { halt(); rerun = true; }
          kidsKey = k;
        }
        return h(props.as || tag, { ref: el, class: baseClass }, kids);
      };
    },
  });
}
/* A cheap fingerprint of slot content (text and element names), so a motion that reads the text runs again. */
export function vnodeKey(v) {
  if (v == null || typeof v === 'boolean') return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(vnodeKey).join('\u0001');
  if (isVNode(v)) {
    if (v.type === Comment) return '';
    if (v.type === Text) return String(v.children);
    const t = typeof v.type === 'string' ? v.type : v.type === Fragment ? '' : 'C';
    return `<${t}>${typeof v.children === 'string' ? v.children : Array.isArray(v.children) ? vnodeKey(v.children) : ''}`;
  }
  return '?';
}

/**
 * Run any motion helper on an element you render yourself. Returns a template ref to put on it.
 *   const card = useMotion(tilt, { max: 12 })            <div ref="card">…</div>
 *   const list = useMotion((el) => rise(el.children))    // a function of the element only
 *   const box  = useMotion(spotlight, () => ({ size: size.value }))   // options from a getter or ref: runs again on change
 * The motion starts after mount and is stopped (destroy / revert / kill) on unmount and before each re-run.
 */
export function useMotion(fn, opts) {
  const el = shallowRef(null);
  const read = () => snap(typeof opts === 'function' ? opts() : isRef(opts) ? opts.value : opts);
  let out = null;
  const go = () => { stop(out); out = null; const node = el.value?.$el ?? el.value; if (node && node.nodeType === 1) out = fn(node, read()); };
  onMounted(() => {
    go();
    watch([el, () => (typeof opts === 'function' ? opts() : isRef(opts) ? opts.value : opts)], go, { deep: true, flush: 'post' });
  });
  onBeforeUnmount(() => { stop(out); out = null; });
  return el;
}

/**
 * <Icon name="search" /> — the same 24×24 stroke icon as icon('search') from @gecko-ui-kit/icons,
 * as a real <svg class="gk-ico">, so `.gk-btn > svg` style rules keep working. size: px or any CSS length.
 */
export const Icon = defineComponent({
  name: 'Icon',
  props: { name: { type: String, required: true }, size: ANY, stroke: { type: [Number, String], default: 1.7 } },
  setup(props) {
    return () => h('svg', {
      class: 'gk-ico', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': props.stroke,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
      ...(props.size != null ? { width: props.size, height: props.size, style: { width: px(props.size), height: px(props.size) } } : null),
      innerHTML: PATHS[props.name] ?? PATHS.sparkle,
    });
  },
});
const px = (v) => (typeof v === 'number' ? v + 'px' : v);
/** An icon given as a name ('check'), a component or a ready VNode → something to render (or null). */
export const iconNode = (ic, extra) => (ic == null || ic === false || ic === '' ? null
  : typeof ic === 'string' ? h(Icon, { name: ic, ...extra }) : isVNode(ic) ? ic : h(ic, extra));

/** Slot content if the slot is given, else the prop value (text): slotOr(slots.title, props.title). */
export const slotOr = (slot, fallback, ...args) => (slot ? slot(...args) : fallback);
/** True when a slot renders something other than comments / empty text. */
export function hasContent(nodes) {
  return !!nodes && (Array.isArray(nodes) ? nodes : [nodes]).some((n) => !isVNode(n) ? n != null && n !== false && n !== ''
    : n.type === Comment ? false : n.type === Fragment ? hasContent(n.children) : n.type === Text ? String(n.children).trim() !== '' : true);
}

/** An update for mounted(): apply changed options through the handle's own methods.
    map: { option: (handle, value, next, prev, el) => false | void } — null means "nothing to do" (defaultValue).
    Any other option that changed mounts the piece again; a function that returns false does too. */
export const inPlace = (map) => (hd, next, prev, el) => {
  const changed = [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => !same(next[k], prev[k]));
  if (!changed.every((k) => k in map)) return false;
  for (const k of Object.keys(map)) if (changed.includes(k) && map[k] && map[k](hd, next[k], next, prev, el) === false) return false;
  return true;
};
/** Mount with the v-model value (option `key`) or else `defaultValue` as that option. */
export const withDefault = (mount, key = 'value', from = 'defaultValue') => (el, o) => {
  const x = { ...o }; delete x[from];
  if (x[key] === undefined) { delete x[key]; if (o[from] !== undefined) x[key] = o[from]; }   // undefined would hide the piece's own default
  return mount(el, x);
};
