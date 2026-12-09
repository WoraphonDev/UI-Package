/* The shared parts every Vue component in this package is built from (Vue 3.5+, works in Nuxt).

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
  defineComponent, h as vueH, ref, shallowRef, computed, watch, toRaw, isRef, unref, isVNode,
  onMounted, onBeforeUnmount, onUpdated, nextTick, normalizeClass, normalizeStyle, Comment, Fragment, Text,
} from 'vue';
import { isStrictCsp } from '@gecko-ui-kit/motion';

/* Under a strict Content-Security-Policy (strictCsp() from @gecko-ui-kit/motion, called on the server and in the
   browser) a style attribute in server HTML is blocked. There, h() writes an element's style as data-gk-css, which
   motion's watcher applies through el.style, on the first render and on every update. */
/** A Vue style (string, object or list) as CSS text. */
const cssText = (st) => {
  const n = normalizeStyle(st);
  if (typeof n === 'string' || n == null) return n || '';
  return Object.entries(n).filter(([, v]) => v != null && v !== '' && typeof v !== 'boolean')
    .map(([k, v]) => `${k.startsWith('--') ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`).join(';');
};
/** Vue's h(), with an element's style moved to data-gk-css in strict CSP mode. */
export function h(type, props, ...rest) {
  if (typeof type === 'string' && props && typeof props === 'object' && !Array.isArray(props) && !isVNode(props)
    && 'style' in props && isStrictCsp()) {
    const { style, ...others } = props;
    // the watcher puts these styles on the element before Vue hydrates it: data-allow-mismatch tells Vue (3.5+) that
    // is expected, also when the app adds a style of its own to the same element
    props = style == null ? others : { ...others, 'data-gk-css': cssText(style) || undefined, 'data-allow-mismatch': 'style' };
  }
  return vueH(type, props, ...rest);
}

/** Join class names, skipping empty ones: cx('btn', on && 'is-on'). (Vue's own class binding also works.) */
export const cx = (...a) => a.flat(Infinity).filter(Boolean).join(' ');

/** A Boolean prop that stays `undefined` when it is not given (Vue would make it false), so the vanilla default
    applies; `<Rating half>` still gives true. Use it for every on/off option. */
export const B = { type: Boolean, default: undefined };
/** A prop of any type (string, number, array, object, function…). */
export const ANY = { type: null, default: undefined };
/** Props for a list of names: anyProps('max', 'labels') → { max: ANY, labels: ANY }. */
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

/** The option keys whose value changed between two option objects, except those in `skip` (by default
    defaultValue: it only counts at mount). */
export const changedKeys = (next, prev, skip = ['defaultValue']) => [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => !skip.includes(k) && !same(next[k], prev[k]));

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

/** An element from an element, a template ref or a component (its $el); selectors and anything else (null,
    undefined) as they are. */
export const toEl = (x) => { x = unref(x); return x && typeof x === 'object' && '$el' in x ? x.$el : x; };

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

/* v-model:open for a mounted() / wired() piece whose handle opens and closes (spec.open, see mounted()).
   The props it adds: `open` (unless it is already a vanilla option) and onUpdate:open, plus the event props. */
const openProps = (spec, decl) => (spec ? {
  ...(spec.set && !('open' in decl) ? { open: B } : null), 'onUpdate:open': Function,
  ...Object.fromEntries(Object.keys(spec.on).filter((k) => !(k in decl)).map((k) => [k, Function])),
} : null);
/* Wrap the open / close callbacks so v-model:open hears first: on = { onOpen: (...args) => true, … }. */
const openEmits = (spec, props, out, fallback) => {
  if (!spec) return out;
  for (const k in spec.on) {
    const f = out[k];
    out[k] = (...a) => {
      const v = !!spec.on[k](...a);
      if (props.open !== v) props['onUpdate:open']?.(v);
      return typeof f === 'function' ? f(...a) : fallback(k, a);
    };
  }
  return out;
};
/* Follow the `open` prop: open or close the live handle when it differs. */
const openFollow = (spec, props, handle) => {
  const x = handle(), v = props.open;
  if (!spec?.set || !x || v === undefined || !!spec.read(x) === !!v) return;
  spec.set(x, !!v);
};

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

/**
 * A value for expose(): one object for the component's whole life that forwards to the live vanilla handle
 * (get() → the handle now, or null): its values, and its methods bound to it. extras: own values that win over
 * the handle's (getters work: { get el() { return el.value; } }). Vue's own marks (__v_skip) stay on the object.
 */
export function handleProxy(get, extras = {}) {
  const own = (k) => Object.prototype.hasOwnProperty.call(extras, k);
  const live = () => { const x = get(); return x != null && (typeof x === 'object' || typeof x === 'function') ? x : null; };
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];   // Vue's own marks (__v_skip)
      if (own(k)) return extras[k];
      const x = live(); if (!x) return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(t, k) { if (k in t || own(k)) return true; const x = live(); return !!x && k in x; },
  });
}

/* Options with every function swapped for a stable caller of the latest value, so the piece never calls an old
   callback and a new arrow function in the template does not mount it again. */
export function liveOptions(opts, latest) {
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
 *   open       { on: { onOpen: () => true, onClose: () => false }, read(handle) → open?, set(handle, open) }: adds
 *              v-model:open. When the piece calls a callback named in `on`, its result goes to onUpdate:open first
 *              (only when it differs from the prop); a new `open` prop opens / closes the handle with set().
 * Changes inside arrays/objects you pass (rows.push(…)) are noticed too.
 */
export function mounted(name, mount, spec = {}) {
  const { tag = 'div', props: decl = {}, model, options: toOptions, prepare, update, open: os } = spec;
  const mkey = model ? (model.key || 'value') : null;
  const mevent = model ? (model.event || 'onChange') : null;
  const marg = model ? (model.arg ?? 0) : 0;
  const allProps = { ...decl, ...(model ? modelProps() : null), ...(mevent && !(mevent in decl) ? { [mevent]: Function } : null), ...openProps(os, decl) };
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
        openEmits(os, props, o, (k, a) => props[k]?.(...a));
        return toOptions ? toOptions(o, props) : o;
      };
      const latest = { current: read() };
      let host = { ...attrs };
      expose(handleProxy(() => cur.current?.handle, { get el() { return cur.current?.el; } }));

      const create = () => {
        const el = document.createElement(tag);
        applyHost(el, host);
        slot.value.appendChild(el);
        const o = liveOptions(latest.current, latest);
        prepare?.(el, o);
        cur.current = { el, handle: null, opts: latest.current };
        cur.current.handle = mount(el, o) ?? null;
        openFollow(os, props, () => cur.current?.handle);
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
        // the props themselves (deep: also changes inside the app's arrays/objects); sync() compares plain copies
        watch(() => { const o = {}; for (const k in allProps) o[k] = props[k]; return o; }, sync, { deep: true, flush: 'post' });
        if (os?.set) watch(() => props.open, () => openFollow(os, props, () => cur.current?.handle), { flush: 'post' });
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

const HTML_ENT = { amp: '&', lt: '<', gt: '>', quot: '"' };
/** Undo esc(): &amp; &lt; &gt; &quot; and &#NN; back to their characters. */
export const unescHtml = (s) => s.replace(/&(amp|lt|gt|quot|#\d+);/g, (m, k) => (k[0] === '#' ? String.fromCharCode(+k.slice(1)) : HTML_ENT[k]));
/** A builder's HTML as { tag, attrs, inner }: Vue draws the outer element itself (its attributes as props) and the
    rest as innerHTML, so the server HTML is exactly the builder's. */
export function outerOf(html) {
  const m = /^<([a-z][\w-]*)([^>]*)>/i.exec(html);
  const attrs = {};
  for (const [, k, v] of m[2].matchAll(/([^\s=]+)(?:="([^"]*)")?/g)) attrs[k] = v == null ? '' : unescHtml(v);
  return { tag: m[1], attrs, inner: html.slice(m[0].length, html.lastIndexOf(`</${m[1]}>`)) };
}

/**
 * A markup piece drawn from its vanilla builder and wired by its vanilla behaviour after mount
 * (QtyButton, FollowButton, SplitButton…). The server HTML is the builder's own. Vue draws it once, then leaves
 * it to the vanilla code: prop changes go through the handle (spec.update); when they cannot, it is drawn again
 * from the current props and value (a new element) and wired again.
 *
 *   export const QtyButton = wired('QtyButton', {
 *     props: { ...anyProps('min', 'max'), disabled: B, onChange: Function },
 *     build: C.qtyBtn, bind: C.qtyButton,
 *     model: { key: 'value', read: (q) => q.value, write: (q, v) => q.set(v) },
 *     update: (q, patch) => { q.update(patch); return true; },
 *   });
 *
 * spec:
 *   props   the Vue props: B / ANY / anyProps() for options, Function for callbacks (onChange…). Function values
 *           in options (format, words.count…) are always called through the latest props.
 *   build   (options) → HTML string. options = the option props that are set, plus the v-model value as `key`.
 *   bind    (el, options) → handle. el = the builder's root element; options also carry the callbacks.
 *   model   { key, read(handle), write(handle, value), event = 'onChange', arg = 0, sync(props, handle) }:
 *           v-model (modelValue / defaultValue). When the piece calls `event`, argument `arg` goes to
 *           onUpdate:modelValue first; if the callback returns a promise that fails, v-model gets read(handle)
 *           again. sync() runs after each of those (e.g. to emit a second v-model).
 *   update  (handle, patch, next, prev) → true when applied in place; patch = only the changed options.
 *   wrap    a tag: the piece is drawn inside an element of its own (display: contents), for a vanilla piece
 *           that adds siblings next to its element.
 *   open    v-model:open, as in mounted(): { on: { onOpen: () => true, onClose: () => false }, read, set }.
 * Attributes (class, style, id, aria-…, listeners) go on the builder's root element.
 * A template ref is the live vanilla handle (its methods and values, and `el`).
 */
export function wired(name, spec) {
  const { props: decl = {}, build, bind, model, update, wrap, open: os } = spec;
  const fnKeys = Object.keys(decl).filter((k) => decl[k] === Function);
  const optKeys = Object.keys(decl).filter((k) => decl[k] !== Function);
  const mevent = model ? (model.event || 'onChange') : null;
  const allProps = { ...decl, ...(model ? modelProps() : null), ...(mevent && !(mevent in decl) ? { [mevent]: Function } : null), ...openProps(os, decl) };
  return defineComponent({
    name,
    inheritAttrs: false,
    props: allProps,
    setup(props, { attrs, expose }) {
      const el = ref(null), gen = ref(0), cur = { current: null };
      expose(handleProxy(() => cur.current, { get el() { return cur.current?.el ?? el.value; } }));
      const controlled = () => !!model && props.modelValue !== undefined;
      const opts = () => { const o = {}; for (const k of optKeys) { const v = snap(props[k]); if (v !== undefined) o[k] = v; } return o; };
      const latest = { current: opts() };
      /* the value to draw / wire with: v-model, else what the piece holds now, else defaultValue */
      const valueNow = () => (controlled() ? snap(props.modelValue) : cur.current ? model.read(cur.current) : snap(props.defaultValue));
      const withValue = (o) => { if (model) { const v = valueNow(); if (v !== undefined) o[model.key] = v; } return o; };
      const emitModel = (v) => { props['onUpdate:modelValue']?.(v); model.sync?.(props, cur.current); };

      const callbacks = () => {
        const out = {};
        for (const k of fnKeys) if (k !== mevent && !k.startsWith('onUpdate:')) out[k] = (...a) => props[k]?.(...a);
        if (model) {
          out[mevent] = (...a) => {
            const x = cur.current, v = typeof model.arg === 'function' ? model.arg(...a) : a[model.arg ?? 0];
            emitModel(v);
            const r = props[mevent]?.(...a);
            if (r && typeof r.then === 'function') {
              Promise.resolve(r).catch(() => Promise.resolve().then(() => { if (cur.current === x && x && !same(model.read(x), v)) emitModel(model.read(x)); }));
            }
            // v-model that did not take the new value (the parent keeps its own): show the parent's value again
            if (controlled()) nextTick(() => { if (cur.current === x && x && controlled() && same(model.read(x), v) && !same(snap(props.modelValue), v)) model.write(x, snap(props.modelValue)); });
            return r;
          };
        }
        return openEmits(os, props, out, (k, a) => props[k]?.(...a));
      };
      /* function values inside the options (format, words) are called through the latest props */
      const wire = () => {
        if (!el.value || cur.current) return;
        cur.current = bind(el.value, { ...withValue(liveOptions(latest.current, latest)), ...callbacks() }) ?? null;
        openFollow(os, props, () => cur.current);
      };
      const unwire = () => { const x = cur.current; cur.current = null; x?.destroy?.(); };
      /* the HTML drawn now ({ gen, tag, attrs, inner }) and the value to draw it with when it is drawn again */
      let frozen = null, frozenValue;
      const keep = keepClasses(el);

      onMounted(() => {
        wire();
        watch(() => { const o = {}; for (const k of optKeys) o[k] = props[k]; return o; }, () => {
          const prev = latest.current, next = opts();
          if (same(next, prev)) return;
          latest.current = next;
          const x = cur.current; if (!x) return;
          const patch = Object.fromEntries(changedKeys(next, prev, []).map((k) => [k, next[k]]));
          if (update && update(x, patch, next, prev) === true) {
            if (model && !same(model.read(x), valueNow()) && controlled()) emitModel(model.read(x));   // the piece moved the value (a new max, items…)
            return;
          }
          frozenValue = model ? valueNow() : undefined;
          unwire(); gen.value++;   // draw it again; onUpdated wires the new element
        }, { deep: true, flush: 'post' });
        if (os?.set) watch(() => props.open, () => openFollow(os, props, () => cur.current), { flush: 'post' });
        if (model) watch(() => props.modelValue, () => {
          const x = cur.current;
          if (x && controlled() && !same(model.read(x), snap(props.modelValue))) model.write(x, snap(props.modelValue));
        }, { deep: true, flush: 'post' });
      });
      onUpdated(wire);
      onBeforeUnmount(unwire);

      return () => {
        if (!frozen || frozen.gen !== gen.value) {
          const o = { ...latest.current };
          if (model) { const v = frozen ? frozenValue : valueNow(); if (v !== undefined) o[model.key] = v; }
          frozen = { gen: gen.value, ...outerOf(build(o)) };
        }
        const { class: c0, style: s0, ...a0 } = frozen.attrs;
        const { class: c1, style: s1, ...a1 } = attrs;
        keep([c0, c1]);   // your class changed: keep the classes the vanilla code added
        const node = h(frozen.tag, {
          ...a0, ...a1, key: frozen.gen, ref: el, innerHTML: frozen.inner,
          ...(c0 || c1 ? { class: [c0, c1] } : null), ...(s0 || s1 ? { style: [s0, s1] } : null),
        });
        return wrap ? h(wrap, { style: { display: 'contents' }, 'data-gecko': name }, [node]) : node;
      };
    },
  });
}

/**
 * Vue writes the whole class attribute when the class it renders changes, which drops the classes the vanilla code
 * added to the element (is-lit, is-armed, is-typing…). Call it in setup with the element's ref (before your own
 * onUpdated, so the classes are back first); call what it returns in render with the class Vue is about to write.
 * When that class changed, the classes Vue did not write are noted (render runs before the patch) and put back after
 * the patch. A new element (another tag or key) starts clean.
 */
export function keepClasses(el) {
  let last = null, kept = null, from = null;
  onUpdated(() => {
    if (kept && el.value && el.value === from) el.value.classList.add(...kept);
    kept = null; from = null;
  });
  return (cls) => {
    const now = String(normalizeClass(cls) || '');
    if (last !== null && now !== last && el.value) {
      const was = new Set(last.split(/\s+/));
      kept = [...el.value.classList].filter((c) => !was.has(c)); from = el.value;
    }
    last = now;
  };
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
      let cur = null, kidsKey = '';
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
        // a new `as` is a new element: run the motion on it
        watch(() => props.as || tag, () => { halt(); run(); }, { flush: 'post' });
      });
      // the classes the motion added (is-lit, is-armed…) survive a change of your class
      const keep = keepClasses(el);
      let rerun = false;
      onUpdated(() => { if (rerun) { rerun = false; run(); } });
      onBeforeUnmount(halt);
      return () => {
        const kids = slots.default?.();
        keep([baseClass, attrs.class]);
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

/** The text of slot content made of text ('Hello', 'Hi {{ name }}', a label). */
export const textOf = (v) => (v == null || typeof v === 'boolean' ? '' : Array.isArray(v) ? v.map(textOf).join('')
  : isVNode(v) ? (v.type === Comment ? '' : typeof v.children === 'string' ? v.children : Array.isArray(v.children) ? textOf(v.children) : '')
    : String(v));
/** Slot content if the slot is given, else the prop value (text): slotOr(slots.title, props.title). */
export const slotOr = (slot, fallback, ...args) => (slot ? slot(...args) : fallback);
/** True when a slot renders something other than comments / empty text. */
export function hasContent(nodes) {
  return !!nodes && (Array.isArray(nodes) ? nodes : [nodes]).some((n) => !isVNode(n) ? n != null && n !== false && n !== ''
    : n.type === Comment ? false : n.type === Fragment ? hasContent(n.children) : n.type === Text ? String(n.children).trim() !== '' : true);
}

/** An update for mounted() / enhancer(): apply changed options through the handle's own methods.
    map: { option: (handle, value, next, prev, el) => false | void } — null means "nothing to do" (defaultValue).
    The functions run in the map's order. Any other option that changed mounts the piece again; so does a function
    that returns false, and a piece without a handle. */
export const inPlace = (map) => (hd, next, prev, el) => {
  if (hd == null) return false;
  const changed = changedKeys(next, prev, []);
  if (!changed.every((k) => k in map)) return false;
  for (const k of Object.keys(map)) if (changed.includes(k) && map[k] && map[k](hd, next[k], next, prev, el) === false) return false;
  return true;
};
/** An update for mounted(): the v-model value (option `key`) goes through put(handle, value), every other changed
    option through handle.update({ …changed }). A prop that was taken away mounts the piece again (so its own default
    comes back), and so does one not in `only` when it is given. key / put may be null (no v-model). */
export const valueOr = (key, put, only) => (hd, next, prev) => {
  const ks = changedKeys(next, prev);
  if (ks.some((k) => next[k] === undefined || (only && k !== key && !only.includes(k)))) return false;
  const patch = Object.fromEntries(ks.filter((k) => k !== key).map((k) => [k, next[k]]));
  if (Object.keys(patch).length) hd.update(patch);
  if (key && ks.includes(key)) put(hd, next[key]);
  return true;
};

const pad2 = (n) => String(n).padStart(2, '0');
/** 'YYYY-MM-DD' of a local Date. */
export const isoDay = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
/** A day given as a Date or a date string ('2026-12-04', '2026-12-04T10:00') → 'YYYY-MM-DD'; null when empty. */
export const dayText = (d) => {
  if (d instanceof Date) return isoDay(d);
  if (d == null || d === '') return null;
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(d));   // '2026-1-4' and '2026-01-04' are the same day
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : String(d).slice(0, 10);
};

/** Mount with the v-model value (option `key`) or else `defaultValue` as that option. */
export const withDefault = (mount, key = 'value', from = 'defaultValue') => (el, o) => {
  const x = { ...o }; delete x[from];
  if (x[key] === undefined) { delete x[key]; if (o[from] !== undefined) x[key] = o[from]; }   // undefined would hide the piece's own default
  return mount(el, x);
};
