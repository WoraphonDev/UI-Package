/* Motions from @gecko-ui-kit/motion that wrap elements you already have: Rise (rise / slide / deal / reveal
   entrances), Magnetic, Lift, Tilt, Spotlight and Marquee. Any other helper (flash, pop, shake, swap…) runs on
   your own element with useMotion(fn, options) from the core. */
import { defineComponent, ref, unref, isVNode, onMounted, onBeforeUpdate, onUpdated, onBeforeUnmount, normalizeClass, Fragment, Comment, Text } from 'vue';
import * as M from '@gecko-ui-kit/motion';
import { h, B, ANY, anyProps, enhancer, same, changedOnly, vnodeKey } from './core.js';

/* ---------------- Rise ---------------- */

const KINDS = ['rise', 'slide', 'deal', 'reveal'];
/**
 * <Rise class="gk-grid"><BikeCard v-for="b in bikes" :key="b.id" :bike="b" /></Rise>
 * <Rise kind="slide" :x="-24" :stagger="0.04">…rows…</Rise>     <Rise kind="deal" :tilt="4">…cards…</Rise>
 * Same as rise / slide / deal(els, options): the children arrive one after another when it mounts, and children
 * added later arrive the same way (animate-new, on by default). kind="reveal" is the small fade-down of
 * reveal(el, y) on the element itself (an accordion body). items: a selector inside instead of the direct children.
 * A template ref on it is the component; its element is `.$el`.
 */
export const Rise = defineComponent({
  name: 'Rise',
  props: {
    as: String, kind: { type: String, default: 'rise' }, items: String,
    ...anyProps('y', 'x', 'stagger', 'delay', 'duration', 'tilt'),
    animateNew: { type: Boolean, default: true },
  },
  setup(props, { slots }) {
    const el = ref(null);
    let seen = null, first = [];
    const kind = () => (KINDS.includes(props.kind) ? props.kind : 'rise');
    const targets = (node) => {
      if (!node) return [];
      if (props.items) return [...node.querySelectorAll(props.items)];
      return kind() === 'reveal' ? [node] : [...node.children];
    };
    const play = (els, isFirst) => {
      const { y, x, stagger, delay, duration, tilt } = props;
      const k = kind(), d = isFirst ? delay : 0;
      if (k === 'slide') M.slide(els, { x, y, stagger, delay: d, duration });
      else if (k === 'deal') M.deal(els, { stagger, delay: d, tilt });
      else if (k === 'reveal') els.forEach((e) => M.reveal(e, y));
      else M.rise(els, { y, stagger, delay: d, duration });
    };
    onMounted(() => {
      first = targets(el.value);
      seen = new WeakSet(first);
      play(first, true);
    });
    // children added later (a new card in the list) arrive the same way; the ones already here stay put
    onUpdated(() => {
      if (!seen || !props.animateNew) return;
      const fresh = targets(el.value).filter((t) => !seen.has(t));
      fresh.forEach((t) => seen.add(t));
      if (fresh.length) play(fresh, false);
    });
    onBeforeUnmount(() => {
      seen = null;
      const now = [...new Set([...first, ...targets(el.value)])];
      first = [];
      if (now.length) { M.g.killTweensOf(now); M.g.set(now, { clearProps: 'transform,opacity' }); }
    });
    return () => h(props.as || 'div', { ref: el }, slots.default?.());
  },
});

/* ---------------- Magnetic & Lift ---------------- */

const MagneticMotion = enhancer('MagneticMotion', (el, o) => M.magnetic(el, o), { tag: 'span', props: anyProps('strength', 'strengthY'), class: 'gk-magnetic' });
/**
 * <Magnetic><Button variant="primary" icon-right="arrowR">Book a bike</Button></Magnetic>
 * Same as magnetic(el, { strength, strengthY }): the element leans toward the pointer and springs back
 * (mouse / trackpad only). magnet multiplies the pull (data-magnet). as="a" makes the element itself magnetic.
 */
export const Magnetic = defineComponent({
  name: 'Magnetic',
  props: { ...anyProps('strength', 'strengthY', 'magnet'), as: String },
  setup(props, { slots }) {
    return () => h(MagneticMotion, {
      strength: props.strength, strengthY: props.strengthY, as: props.as, 'data-magnet': props.magnet,
      style: props.as ? undefined : { display: 'inline-block' },
    }, slots);
  },
});

const LiftMotion = enhancer('LiftMotion', (el, o) => M.lift(el, o.y), { props: anyProps('y') });
/**
 * <Lift as="article" :y="-6" class="gk-card">…</Lift>
 * Same as lift(el, y): the element rises a few pixels while the pointer is over it (mouse / trackpad only).
 */
export const Lift = defineComponent({
  name: 'Lift',
  props: { y: ANY, as: String },
  setup(props, { slots }) {
    return () => h(LiftMotion, { y: props.y, as: props.as, 'data-lift': props.y != null ? String(props.y) : '' }, slots);
  },
});

/* ---------------- Tilt ---------------- */
/**
 * <Tilt :max="12" glare class="gk-card"><img data-depth="40" src="lamp.png" alt="" /><h3 data-depth="20">Lamp</h3></Tilt>
 * Same as tilt(el, options). Children with data-depth float above the card. as="article" changes the element.
 */
export const Tilt = enhancer('Tilt', (el, o) => M.tilt(el, o), {
  props: { ...anyProps('max', 'scale', 'perspective', 'parallax', 'follow', 'spring'), glare: B },
  class: 'gk-tilt', rerunOnChildren: true,
});

/* ---------------- Spotlight ---------------- */

const SpotlightMotion = enhancer('SpotlightMotion', (el, o) => M.spotlight(el, o), {
  props: { ...anyProps('items', 'size', 'follow'), border: B, fill: B, focus: B }, rerunOnChildren: true,
});
/**
 * <Spotlight class="plans" :size="300"><div v-for="p in plans" :key="p.id" class="gk-card">…</div></Spotlight>
 * Same as spotlight(group, options): a soft light follows the pointer across the cards (its children, or `items`)
 * and lights up their edges; a card with keyboard focus pulls the light onto itself.
 */
export const Spotlight = defineComponent({
  name: 'Spotlight',
  props: { ...anyProps('items', 'size', 'follow'), border: B, fill: B, focus: B, as: String },
  setup(props, { slots }) {
    return () => h(SpotlightMotion, {
      items: props.items, size: props.size, follow: props.follow, border: props.border, fill: props.fill, focus: props.focus, as: props.as,
      class: ['gk-spotlight', props.border === false && 'gk-spotlight--no-ring', props.fill === false && 'gk-spotlight--no-fill'],
    }, slots);
  },
});

/* ---------------- Marquee ---------------- */

const MQ_SET = ['speed', 'direction', 'gap', 'fade'];
const MQ_KEYS = [...MQ_SET, 'pauseOnHover', 'button', 'words', 'paused'];
/** An element from an element, a template ref, a component (its $el) or a selector (kept as text). */
const resolve = (x) => { x = unref(x); return (x && typeof x === 'object' && '$el' in x ? x.$el : x) ?? null; };
/** Slot content as a flat list of items: fragments (v-for) opened, comments and blank text left out. */
const flat = (nodes) => (nodes == null ? [] : (Array.isArray(nodes) ? nodes : [nodes])).flatMap((n) => (
  !isVNode(n) ? (n == null || typeof n === 'boolean' || n === '' ? [] : [n])
    : n.type === Fragment ? flat(n.children)
      : n.type === Comment ? []
        : n.type === Text && !String(n.children).trim() ? [] : [n]));
/* A fingerprint of the items, so the copies are measured again when they change. */
const keyOf = (items) => items.map((c) => (isVNode(c) ? `${String(c.key ?? '')}<${vnodeKey(c)}>` : String(c))).join('\u0001');

/**
 * <Marquee aria-label="Our partners" :speed="50" :gap="48"><img v-for="l in logos" :key="l.id" :src="l.src" :alt="l.name" /></Marquee>
 * Same as marquee(el, options): an endless strip; each child becomes one item (an <li>). Hover or focus slows it
 * to a stop; `paused` stops it; button (element, template ref or selector) gets play/pause wiring. speed,
 * direction, gap and fade change in place; new items are measured again.
 * Template ref → { play(), pause(), toggle(), paused, refresh(), el }.
 */
export const Marquee = defineComponent({
  name: 'Marquee',
  props: {
    as: String, listAs: { type: String, default: 'ul' },
    ...anyProps('speed', 'direction', 'gap', 'button', 'words'), pauseOnHover: B, fade: B, paused: B,
  },
  setup(props, { slots, attrs, expose }) {
    const el = ref(null);
    let cur = null, items = '', lastClass = '', kept = null;
    const read = () => {
      const o = {};
      for (const k of MQ_KEYS) { const v = k === 'button' ? resolve(props.button) : props[k]; if (v !== undefined && v !== null) o[k] = v; }
      return o;
    };
    expose(new Proxy({}, {
      get(t, k) {
        if (k in t) return t[k];   // Vue's own marks (__v_skip)
        if (k === 'el') return el.value;
        const m = cur?.m; if (!m) return undefined;
        const v = m[k]; return typeof v === 'function' ? v.bind(m) : v;
      },
      has(t, k) { return k in t || k === 'el' || (!!cur?.m && k in cur.m); },
    }));

    const start = () => {
      const o = read();
      const { paused, ...rest } = o;
      const m = M.marquee(el.value, rest);
      if (paused) m.pause();
      cur = { m, o, items };
    };
    const end = () => { const c = cur; cur = null; c?.m.destroy(); };

    onMounted(start);
    // Vue rewrites the whole class attribute when it changes, which would drop classes marquee() added (is-static)
    onBeforeUpdate(() => {
      const node = el.value; if (!node) return;
      const was = new Set(lastClass.split(/\s+/));
      kept = [...node.classList].filter((c) => !was.has(c));
    });
    onUpdated(() => {
      if (kept?.length) el.value?.classList.add(...kept);
      kept = null;
      const c = cur; if (!c) return;
      const next = read(), prev = c.o;
      if (!same(next, prev)) {
        if (!changedOnly(next, prev, [...MQ_SET, 'paused'])) { end(); start(); return; }
        if (MQ_SET.some((k) => !same(next[k], prev[k]))) c.m.set({ speed: 50, direction: 'left', fade: true, ...Object.fromEntries(MQ_SET.filter((k) => next[k] !== undefined).map((k) => [k, next[k]])) });
        if (!!next.paused !== !!prev.paused) (next.paused ? c.m.pause() : c.m.play());
        c.o = next;
      }
      if (c.items !== items) { c.items = items; c.m.refresh(); }
    });
    onBeforeUnmount(end);

    return () => {
      const list = flat(slots.default?.());
      items = keyOf(list);
      const own = ['gk-marquee', props.fade !== false && 'gk-marquee--fade'];
      lastClass = String(normalizeClass([own, attrs.class]) || '');
      const gap = props.gap != null ? { '--gk-marquee-gap': typeof props.gap === 'number' ? `${props.gap}px` : props.gap } : null;
      const item = props.listAs === 'ul' || props.listAs === 'ol' ? 'li' : 'div';
      return h(props.as || 'div', { ref: el, class: own, style: gap },
        [h(props.listAs || 'ul', { class: 'gk-marquee__list' }, list.map((c, i) => h(item, { key: isVNode(c) && c.key != null ? c.key : '_' + i }, [c])))]);
    };
  },
});
