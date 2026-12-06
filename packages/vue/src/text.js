/* Text motion from @gecko-ui-kit/motion as Vue components: TextReveal, Typewriter, Rotator, Shine, Highlighter,
   ScrollReveal, BlurIn, ScrollProgress, Odometer, CountUp.

   Pieces that rewrite their own text (letters, typed text, rolling words and digits) draw their first state on the
   server, then hand the inside of their element to the vanilla code: Vue never touches that inside again, and new
   props (or a new slot text) reach the piece through its own handle (retitle, set, go, odometer(el, value)…), so
   the two never fight. Pieces that split your slot content into words or mark it (Highlighter, ScrollReveal words,
   BlurIn) undo their changes before Vue patches a new text in, and run again after it. Classes the vanilla code
   adds to the element (is-typing, is-armed…) survive a class change. */
import { defineComponent, ref, watch, onMounted, onBeforeUpdate, onUpdated, onBeforeUnmount, normalizeClass, isVNode, toRaw, unref, Comment } from 'vue';
import * as M from '@gecko-ui-kit/motion';
import { h, B, ANY, anyProps, same, stop, changedOnly, enhancer, vnodeKey } from './core.js';

/* ---------------- small helpers ---------------- */

/** Options with every function swapped for a stable caller of the latest prop. */
const live = (o, latest) => {
  const out = {};
  for (const k in o) { const v = o[k]; out[k] = typeof v === 'function' ? (...a) => latest.current[k]?.(...a) : v; }
  return out;
};
/** A plain copy of a prop (arrays and plain objects copied, read through Vue so changes inside are noticed). */
const read = (v) => {
  if (Array.isArray(v)) return v.map(read);
  if (v && typeof v === 'object' && !('$el' in v) && Object.getPrototypeOf(toRaw(v)) === Object.prototype) { const o = {}; for (const k in v) o[k] = read(v[k]); return o; }
  return toRaw(unref(v));
};
/** An element from an element, a template ref, a component or a selector. */
const deref = (x) => { x = unref(x); return x && typeof x === 'object' && '$el' in x ? x.$el : x ?? null; };
/** The text of slot content made of text ('Hello', 'Hi {{ name }}'). */
const textOf = (v) => (v == null || typeof v === 'boolean' ? '' : Array.isArray(v) ? v.map(textOf).join('')
  : isVNode(v) ? (v.type === Comment ? '' : typeof v.children === 'string' ? v.children : Array.isArray(v.children) ? textOf(v.children) : '')
    : String(v));
/** "a, b and c" (what screen readers hear for a list). The vanilla code writes its own on mount. */
const listText = (items, locale) => {
  if (items.length < 2) return items[0] ?? '';
  try { return new Intl.ListFormat(locale, { type: 'conjunction' }).format(items); } catch { return items.join(', '); }
};

/**
 * A component whose vanilla motion owns the inside of its element.
 *   props     option props (anything else goes on the element)
 *   cls(o)    classes the element always has (so the server HTML already looks right)
 *   kids(o)   the first content, drawn on the server and kept as it is (Vue never redraws it)
 *   run(el, o) → handle · end(handle, el) clean up (default: stop) · update(handle, next, prev, el) → true when applied
 *   fromSlot(o, nodes)  read options from the default slot (e.g. the text); the slot itself is not rendered
 *   handle    true: a template ref gets the vanilla handle's methods and values plus `el`
 */
function owned(name, spec) {
  const { tag = 'span', props: decl, defaults = {}, cls, kids, run, end = stop, update, handle: asHandle = false, fromSlot, rootAttrs } = spec;
  return defineComponent({
    name,
    inheritAttrs: false,
    props: { ...decl, as: { type: String, default: undefined } },
    setup(props, { slots, attrs, expose }) {
      const el = ref(null);
      const latest = { current: {} };
      let cur = null, first = null, firstTag = null, lastOwn = null, kept = null;
      if (asHandle) {
        expose(new Proxy({}, {
          get(t, k) {
            if (k in t) return t[k];
            if (k === 'el') return el.value;
            const x = cur?.handle; if (x == null || typeof x !== 'object') return undefined;
            const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
          },
          has(t, k) { return k in t || k === 'el' || (cur?.handle != null && k in Object(cur.handle)); },
        }));
      }
      const start = () => { const o = latest.current, node = el.value; cur = { el: node, opts: o, handle: run(node, live(o, latest)) ?? null }; };
      const finish = () => { const c = cur; cur = null; if (c) end(c.handle, c.el); };
      const sync = () => {
        const c = cur; if (!c) return;
        if (c.el !== el.value) { finish(); start(); return; }   // a new element (`as` changed)
        const next = latest.current, prev = c.opts;
        if (same(next, prev)) return;
        if (update && update(c.handle, next, prev, c.el) === true) { c.opts = next; return; }
        finish(); start();
      };
      onMounted(start);
      onUpdated(() => {
        if (kept && el.value) el.value.classList.add(...kept);
        kept = null;
        sync();
      });
      onBeforeUnmount(finish);
      return () => {
        const o = { ...defaults };
        for (const k in decl) { const v = read(props[k]); if (v !== undefined) o[k] = v; }
        fromSlot?.(o, slots.default?.());
        latest.current = o;
        const t = props.as || tag;
        const own = normalizeClass([cls?.(o), attrs.class]);
        if (firstTag !== t) { first = kids(o); firstTag = t; kept = null; }
        else if (lastOwn !== null && own !== lastOwn && el.value) {
          // Vue writes the whole class attribute: keep the classes the vanilla code added (is-typing…)
          const was = new Set(lastOwn.split(/\s+/));
          kept = [...el.value.classList].filter((c) => !was.has(c));
        }
        lastOwn = own;
        return h(t, { ...attrs, ...rootAttrs?.(o), ref: el, class: own || undefined }, first);
      };
    },
  });
}

/* ---------------- TextReveal ---------------- */

/**
 * <TextReveal as="h1" :stagger="0.022" :tilt="6">Bikes for every trip</TextReveal>
 * Same as title(el, { delay, stagger, tilt, duration }): the letters roll up out of a mask. The slot is the text
 * (or the `text` prop); a new text plays again in place (retitle), new options replay it. Screen readers hear the
 * whole text.
 */
export const TextReveal = owned('TextReveal', {
  props: { text: { type: String, default: undefined }, ...anyProps('delay', 'stagger', 'tilt', 'duration') },
  fromSlot: (o, nodes) => { if (o.text === undefined) o.text = textOf(nodes); },
  kids: (o) => o.text,
  run: (el, o) => ({ tw: M.title(el, o) }),
  end: (x) => x?.tw?.kill(),
  update(x, next, prev, el) {
    x.tw?.kill();
    x.tw = next.text !== prev.text ? M.retitle(el, next.text, next) : M.title(el, next);
    return true;
  },
});

/* ---------------- Typewriter ---------------- */

const CARETS = ['bar', 'block', 'underscore'];
const caretOf = (c) => (c === undefined ? 'bar' : CARETS.includes(c) ? c : 'none');

/**
 * <Typewriter :phrases="['scooters', 'city bikes', 'e-bikes']" caret="bar" erase="select" />
 * <Typewriter as="p" :loop="false">Booked!</Typewriter>
 * Same as typewriter(el, options). New `phrases` (or a new slot text) delete the current one and type the new
 * list (tw.set). `paused` stops and resumes it. @phrase(i, text).
 * Template ref → { phrase, play(), pause(), restart(), set(list), el }.
 */
export const Typewriter = owned('Typewriter', {
  props: { ...anyProps('phrases', 'speed', 'jitter', 'eraseSpeed', 'erase', 'hold', 'gap', 'delay', 'caret', 'locale', 'label'), loop: B, whenVisible: B, paused: B, onPhrase: Function },
  handle: true,
  fromSlot: (o, nodes) => { if (!o.phrases) { const t = textOf(nodes); o.phrases = t ? [t] : []; } },
  cls: (o) => ['gk-tw', 'gk-tw--' + caretOf(o.caret)],
  kids: (o) => [
    h('span', { class: 'gk-tw__sr', 'data-allow-mismatch': 'text' }, o.label ?? listText(o.phrases, o.locale)),
    h('span', { class: 'gk-tw__vis', 'aria-hidden': 'true' }, [h('span', { class: 'gk-tw__text' }), h('i', { class: 'gk-tw__caret' })]),
  ],
  run: (el, { paused, ...o }) => { const t = M.typewriter(el, o); if (paused) t?.pause(); return t; },
  update(t, next, prev) {
    if (!t || !changedOnly(next, prev, ['phrases', 'paused'])) return false;
    if (!same(next.phrases, prev.phrases)) t.set(next.phrases);
    if (!!next.paused !== !!prev.paused) (next.paused ? t.pause() : t.play());
    return true;
  },
});

/* ---------------- Rotator ---------------- */

/**
 * <h2>Rent a <Rotator :words="['scooter', 'city bike', 'e-bike']" effect="roll" pill /> by the hour</h2>
 * Same as rotator(el, options): one word keeps changing while its slot glides to the new width.
 * New `words` start again from the first (r.set); `index` shows that word (r.go); `paused` stops it.
 * @change(i, word). Template ref → { index, next(), go(i), play(), pause(), set(words), el }.
 */
export const Rotator = owned('Rotator', {
  props: { ...anyProps('words', 'every', 'effect', 'duration', 'ease', 'stagger', 'locale', 'label', 'index'), auto: B, whenVisible: B, paused: B, pill: B, onChange: Function },
  defaults: { words: [] },
  handle: true,
  cls: (o) => ['gk-rot', o.pill && 'gk-rot--pill'],
  kids: (o) => {
    const w = o.words[o.index ?? 0] ?? o.words[0] ?? '';
    return [
      h('span', { class: 'gk-rot__sr', 'data-allow-mismatch': 'text' }, o.label ?? listText(o.words, o.locale)),
      h('span', { class: 'gk-rot__box', 'aria-hidden': 'true' }, [h('span', { class: 'gk-rot__sizer' }, w), h('span', { class: 'gk-rot__w' }, w)]),
    ];
  },
  run: (el, { index, paused, pill, ...o }) => {
    const r = M.rotator(el, o);
    if (r && index) r.go(index);
    if (r && paused) r.pause();
    return r;
  },
  update(r, next, prev) {
    if (!r || !changedOnly(next, prev, ['words', 'index', 'paused', 'pill'])) return false;
    if (!same(next.words, prev.words)) r.set(next.words);
    if (next.index != null && next.index !== r.index) r.go(next.index);
    if (!!next.paused !== !!prev.paused) (next.paused ? r.pause() : r.play());
    return true;
  },
});

/* ---------------- Shine ---------------- */

const SHINE_LOOKS = ['gradient', 'ink', 'color'];
const SHINE_PROPS = anyProps('look', 'trigger', 'duration', 'repeatDelay', 'delay', 'ease', 'angle', 'width', 'color');
const ShineMotion = enhancer('ShineMotion', (el, o) => M.shine(el, o), { tag: 'span', props: SHINE_PROPS });
/**
 * <Shine as="h2" look="gradient" trigger="loop">Ride the river path</Shine>
 * Same as shine(el, options): a slanted band of light sweeps across the letters. The slot is any text or markup.
 */
export const Shine = defineComponent({
  name: 'Shine',
  props: { ...SHINE_PROPS, as: { type: String, default: undefined } },
  setup(props, { slots }) {
    return () => {
      const look = SHINE_LOOKS.includes(props.look) ? props.look : 'gradient';
      return h(ShineMotion, { ...props, class: ['gk-shine', 'gk-shine--' + look] }, { default: () => slots.default?.() });
    };
  },
});

/* ---------------- Highlighter ---------------- */

/**
 * <Highlighter as="p" tone="amber">Helmets are <mark>free with every rental</mark>.</Highlighter>
 * Same as highlighter(el, options): the <mark> words inside get a marker stroke when they scroll into view.
 * With trigger="manual", `active` draws the strokes (true) or clears them (false). A new slot content is marked again.
 */
export const Highlighter = enhancer('Highlighter', (el, { active, ...o }) => {
  const hl = M.highlighter(el, o);
  if (hl && active && o.trigger === 'manual') hl.play();
  return hl;
}, {
  tag: 'p', rerunOnChildren: true,
  props: { ...anyProps('selector', 'look', 'tone', 'color', 'trigger', 'threshold', 'duration', 'stagger', 'delay', 'ease'), once: B, active: B },
  update(hl, next, prev) {
    if (!hl || !changedOnly(next, prev, ['active'])) return false;
    if (next.active) hl.play(); else hl.reset();
    return true;
  },
});

/* ---------------- ScrollReveal ---------------- */

const SR_PROPS = { ...anyProps('effect', 'y', 'x', 'scale', 'blur', 'duration', 'stagger', 'wordStagger', 'delay', 'ease', 'threshold', 'rootMargin', 'root'), words: B, once: B, onEnter: Function, onLeave: Function };
/**
 * <ScrollReveal effect="rise">…one block…</ScrollReveal>
 * <ScrollReveal items=":scope > article" effect="slide" :x="-40" :once="false"><article v-for="s in steps">…</article></ScrollReveal>
 * <ScrollReveal as="p" words effect="blur">Slow mornings and a bike at the door.</ScrollReveal>
 * Same as scrollReveal(targets, options). Without `items` the element itself is revealed (hidden until then, also
 * in the server HTML); with `items` (a selector inside) each match is, top to bottom. New items are revealed as
 * they arrive. With `words` the text is split into words; a new text is joined back before Vue draws it, then split
 * and revealed again. root: the scrolling box (element, template ref or selector; default the page).
 * @enter(el), @leave(el).
 */
export const ScrollReveal = defineComponent({
  name: 'ScrollReveal',
  props: { ...SR_PROPS, as: { type: String, default: undefined }, items: { type: String, default: undefined } },
  setup(props, { slots, attrs }) {
    const el = ref(null);
    const latest = { current: {} };
    let st = null, kidsKey = '', again = false, lastClass = normalizeClass(attrs.class), kept = null;
    const arm = () => {
      const s = st, node = el.value; if (!s || !node) return;
      const targets = props.items ? [...node.querySelectorAll(props.items)] : [node];
      const fresh = targets.filter((t) => !s.armed.has(t)); if (!fresh.length) return;
      fresh.forEach((t) => s.armed.add(t));
      const o = live(latest.current, latest);
      s.handles.push(M.scrollReveal(fresh, { ...o, root: deref(o.root) }));
    };
    const halt = () => { st?.handles.forEach((x) => x.destroy()); st = null; };
    const reset = () => { halt(); st = { handles: [], armed: new WeakSet(), opts: latest.current, items: props.items }; };
    onMounted(() => { reset(); arm(); });
    // Vue rewrites the whole class attribute when `class` changes: keep is-armed / is-shown
    onBeforeUpdate(() => {
      const nc = normalizeClass(attrs.class);
      if (nc !== lastClass && el.value) {
        const was = new Set(String(lastClass || '').split(/\s+/));
        kept = [...el.value.classList].filter((c) => !was.has(c));
      }
      lastClass = nc;
    });
    onUpdated(() => {
      if (kept) { el.value?.classList.add(...kept); kept = null; }
      if (again || !st || !same(latest.current, st.opts) || st.items !== props.items) { again = false; reset(); arm(); }   // new text or options: arm again
      else arm();                                                                                                       // new items: arm them
    });
    onBeforeUnmount(halt);
    return () => {
      const o = {};
      for (const k in SR_PROPS) { const v = read(props[k]); if (v !== undefined) o[k] = v; }
      latest.current = o;
      const kids = slots.default?.();
      if (o.words) {
        const k = vnodeKey(kids);
        // the text changed: join the words back now (render runs before the patch), split again after it
        if (st && k !== kidsKey) { halt(); again = true; }
        kidsKey = k;
      }
      return h(props.as || 'div', { ref: el, 'data-reveal': props.items ? undefined : '' }, kids);
    };
  },
});

/* ---------------- BlurIn ---------------- */

const BLUR_PROPS = anyProps('blur', 'y', 'duration', 'stagger', 'delay', 'ease');
const BlurInMotion = enhancer('BlurInMotion', (el, o) => {
  el.removeAttribute('data-reveal');           // it was hiding the text until now
  const tw = M.blurIn(el, o);
  return () => { tw.kill(); M.blurIn.clear(el); };
}, { tag: 'p', props: BLUR_PROPS, rerunOnChildren: true });
/**
 * <BlurIn as="p" :blur="12" :stagger="0.05">Slow mornings, fresh coffee and a bike waiting at the door.</BlurIn>
 * Same as blurIn(el, options): the words come into focus one after another, right away. A new text (or new options)
 * plays again. Hidden in the server HTML until it plays.
 */
export const BlurIn = defineComponent({
  name: 'BlurIn',
  props: { ...BLUR_PROPS, as: { type: String, default: undefined } },
  setup(props, { slots }) {
    return () => h(BlurInMotion, { ...props, 'data-reveal': '' }, { default: () => slots.default?.() });
  },
});

/* ---------------- ScrollProgress ---------------- */

/**
 * <ScrollProgress />   or   <ScrollProgress :root="panel" @change="(p) => (read = p)" />
 * Same as scrollProgress(bar, { root, onChange }): a thin line on .gk-scroll-progress that fills as the page (or the
 * scrolling box root: element, template ref or selector) is read. @change(progress 0…1).
 */
export const ScrollProgress = defineComponent({
  name: 'ScrollProgress',
  props: { root: ANY, onChange: Function },
  setup(props) {
    const el = ref(null);
    let p = null;
    const go = () => { p?.destroy(); p = M.scrollProgress(el.value, { root: deref(props.root), onChange: (v) => props.onChange?.(v) }); };
    onMounted(() => { go(); watch(() => deref(props.root), go, { flush: 'post' }); });
    onBeforeUnmount(() => { p?.destroy(); p = null; });
    return () => h('div', { ref: el, 'aria-hidden': 'true', class: 'gk-scroll-progress' });
  },
});

/* ---------------- Odometer ---------------- */

const odoText = (v, o) => {
  if (typeof v === 'string') return v;
  if (typeof o.format === 'function') return String(o.format(v));
  try { return new Intl.NumberFormat(o.locale, o.format || undefined).format(v); } catch { return String(v); }
};
const ODO_PROPS = anyProps('value', 'format', 'locale', 'duration', 'stagger', 'direction', 'ease', 'from');
/**
 * <Odometer :value="price" :format="{ style: 'currency', currency: 'THB', maximumFractionDigits: 0 }" locale="th-TH" />
 * Same as odometer(el, value, options): when `value` changes the digits roll in place, one reel each.
 * from: roll in from this value on mount. value may also be a ready-made string.
 */
export const Odometer = owned('Odometer', {
  props: ODO_PROPS,
  defaults: { value: 0 },
  cls: () => 'gk-odo',
  // without a locale the number is written in the reader's language, which the server may not share
  rootAttrs: (o) => (o.locale == null ? { 'data-allow-mismatch': 'text' } : null),
  kids: (o) => odoText(o.from ?? o.value, o),
  run: (el, { value, ...o }) => { M.odometer(el, value, o); return null; },
  end: (_, el) => M.odometer.clear(el),
  update: (_, { value, ...o }, prev, el) => { M.odometer(el, value, o); return true; },
});

/* ---------------- CountUp ---------------- */

const countFormat = (o) => (typeof o.format === 'function' ? (v) => o.format(v)
  : (v) => (o.prefix ?? '') + Number(v).toLocaleString(o.locale ?? 'en-US', { minimumFractionDigits: o.decimals ?? 0, maximumFractionDigits: o.decimals ?? 0 }) + (o.suffix ?? ''));
const COUNT_PROPS = { ...anyProps('value', 'from', 'duration', 'delay', 'prefix', 'suffix', 'decimals', 'locale'), format: Function, tick: B };
/**
 * <CountUp :value="48250" prefix="฿" />   <CountUp :value="4.8" :decimals="1" suffix=" / 5" tick />
 * Same as num() + count(): the number counts up from `from` (0) on mount, and from the number on screen to the
 * new one when `value` changes (tick: tints it green going up, red going down).
 */
export const CountUp = owned('CountUp', {
  props: COUNT_PROPS,
  defaults: { value: 0 },
  kids: (o) => countFormat(o)(o.from ?? 0),
  run: (el, o) => ({ tw: M.count(el, o.value, countFormat(o), { duration: o.duration, delay: o.delay, from: o.from ?? 0 }) }),
  end: (x) => x?.tw?.kill(),
  update(x, next, prev, el) {
    x.tw = M.count(el, next.value, countFormat(next), { duration: next.duration });
    if (next.tick && next.value !== prev.value) M.tick(el, next.value > prev.value);
    return true;
  },
});
