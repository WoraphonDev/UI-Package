/* Motions from @gecko-ui-kit/motion that wrap elements you already have: Rise (rise / slide / deal / reveal
   entrances), Magnetic, Lift, Tilt, Spotlight, Marquee, CardExpand, Ripple, StackCards and PullRefresh. Any other helper (flash, pop, shake, swap…) runs on
   your own element with useMotion(fn, options) from the core. */
import { defineComponent, ref, shallowRef, unref, isVNode, watch, nextTick, onMounted, onBeforeUpdate, onUpdated, onBeforeUnmount, normalizeClass, Fragment, Comment, Text, Teleport } from 'vue';
import * as M from '@gecko-ui-kit/motion';
import { h, B, ANY, anyProps, enhancer, same, changedOnly, vnodeKey, useModel, modelProps } from './core.js';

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

/* ---------------- CardExpand ---------------- */

const XP_KEYS = ['duration', 'ease', 'shared', 'content', 'backdrop', 'lock'];
const str = (v) => (v == null ? null : String(v));
/**
 * <CardExpand v-model="openId" panel-label="Bike details" class="gk-grid">
 *   <button v-for="b in bikes" :key="b.id" :data-value="b.id" class="gk-card">…<b data-expand="name">{{ b.name }}</b></button>
 *   <template #panel="{ value }"><BikeDetail :bike="byId[value]" /></template>
 * </CardExpand>
 * Same as expand(cards, panel, options): a click on a card (an element with data-value, or `items`) grows it into a
 * detail panel; parts with the same data-expand="…" in the card and the panel fly across. The #panel slot is drawn
 * into an element at the end of <body> (a dialog). v-model: the open card's data-value (a string), or null when
 * closed. Esc, the backdrop or any [data-close] closes it. Template ref → { open(value), close(), isOpen, el, panel }.
 */
export const CardExpand = defineComponent({
  name: 'CardExpand',
  inheritAttrs: false,
  props: {
    ...modelProps(), as: String, items: String, panelClass: ANY, panelLabel: String,
    ...anyProps('duration', 'ease', 'content'), shared: B, backdrop: B, lock: B,
    onChange: Function, onOpen: Function, onClose: Function, onOpened: Function, onClosed: Function,
  },
  setup(props, { slots, attrs, expose }) {
    const [model, set] = useModel(props, { initial: null });
    const value = () => str(model.value);
    const shown = ref(null), box = shallowRef(null), el = ref(null);
    let ex = null, lastCls = [];
    const display = () => value() ?? shown.value;
    const cards = () => { const root = el.value; if (!root) return []; return props.items ? [...root.querySelectorAll(props.items)] : [...root.querySelectorAll(':scope > [data-value]')]; };
    const cardOf = (v) => (v == null ? null : cards().find((c) => c.dataset.value === String(v)) ?? null);
    const opts = () => { const o = {}; for (const k of XP_KEYS) if (props[k] !== undefined) o[k] = props[k]; return o; };
    const v = (card) => card.dataset.value ?? null;
    const sync = () => {
      if (!ex || !box.value) return;
      ex.set(opts());
      const now = normalizeClass(props.panelClass).split(/\s+/).filter(Boolean);
      box.value.classList.remove(...lastCls.filter((c) => !now.includes(c))); if (now.length) box.value.classList.add(...now);
      lastCls = now;
      if (props.panelLabel) box.value.setAttribute('aria-label', props.panelLabel); else box.value.removeAttribute('aria-label');
    };
    const follow = (x) => {
      if (!ex) return;
      if (x == null) { if (ex.isOpen) ex.close(); return; }
      if (ex.isOpen && ex.card?.dataset.value === x) return;
      const c = cardOf(x); if (c) ex.open(c);
    };

    expose(new Proxy({}, {
      get(t, k) {
        if (k in t) return t[k];
        if (k === 'open') return (x) => { const c = cardOf(x); if (c) ex?.open(c); };
        if (k === 'close') return () => ex?.close();
        if (k === 'isOpen') return !!ex?.isOpen;
        if (k === 'el') return el.value;
        if (k === 'panel') return box.value;
        return undefined;
      },
      has(t, k) { return k in t || ['open', 'close', 'isOpen', 'el', 'panel'].includes(k); },
    }));

    onMounted(() => {
      const p = document.createElement('div');
      document.body.append(p);
      box.value = p;
      ex = M.expand(cards, p, {
        ...opts(),
        // the #panel slot is drawn on Vue's next update: open once it is there
        fill: (_, card) => { const x = v(card); if (display() !== x) { shown.value = x; return nextTick(); } },
        onOpen: (card) => { const x = v(card); shown.value = x; if (value() !== x) set(x); props.onOpen?.(x); },
        onClose: (card) => { if (value() != null) set(null); props.onClose?.(v(card)); },
        onOpened: (card) => props.onOpened?.(v(card)),
        onClosed: (card) => { shown.value = null; props.onClosed?.(v(card)); },
      });
      sync();
      if (value() != null) nextTick(() => follow(value()));
    });
    watch(value, follow, { flush: 'post' });
    onUpdated(() => { sync(); ex?.refresh(); });
    onBeforeUnmount(() => { ex?.destroy(); ex = null; box.value?.remove(); box.value = null; });

    return () => {
      const x = display();
      return [
        h(props.as || 'div', { ...attrs, ref: el }, slots.default?.()),
        box.value && x != null && slots.panel ? h(Teleport, { to: box.value }, slots.panel({ value: x })) : null,
      ];
    };
  },
});

/* ---------------- Ripple ---------------- */

/**
 * <Ripple as="button" class="gk-btn gk-btn--primary" @click="book">Book</Ripple>
 * <Ripple as="ul" items=".row" color="var(--gk-accent)"><li v-for="r in rows" class="row">…</li></Ripple>
 * Same as ripple(el, options): pressing the element (or an `items` match inside it, rows added later too) spreads
 * a ring of colour from the pointer that fades as you let go.
 */
export const Ripple = enhancer('Ripple', (el, o) => M.ripple(el, o), {
  props: { ...anyProps('items', 'color', 'opacity', 'duration'), center: B, keys: B },
});

/* ---------------- StackCards ---------------- */

/**
 * <StackCards class="steps" :top="72"><article v-for="s in steps" :key="s.id" class="gk-card">…</article></StackCards>
 * Same as stackCards(list, options): as you scroll, each card settles on top of the one before it; the covered
 * cards shrink back and dim. Cards added or removed are picked up.
 */
export const StackCards = enhancer('StackCards', (el, o) => M.stackCards(el, o), {
  props: anyProps('items', 'top', 'peek', 'shrink', 'dim'), rerunOnChildren: true,
});

/* ---------------- PullRefresh ---------------- */

const PULL_SET = ['distance', 'max', 'rest', 'mouse', 'words'];
/**
 * <PullRefresh as="ul" class="bookings" @refresh="reload"><li v-for="b in bookings" :key="b.id">…</li></PullRefresh>
 * Same as pullRefresh(list, options): at the top of its scrolling box, drag the list down and let go past the
 * line; a badge spins until the promise your @refresh handler returns settles.
 * Template ref → { refresh(), busy, el }: refresh() runs it from a button.
 */
export const PullRefresh = defineComponent({
  name: 'PullRefresh',
  props: { as: String, ...anyProps('distance', 'max', 'rest', 'words'), mouse: B, onRefresh: Function },
  setup(props, { slots, expose }) {
    const el = ref(null);
    let cur = null;
    const read = () => { const o = {}; for (const k of PULL_SET) if (props[k] !== undefined) o[k] = props[k]; return o; };
    const start = () => { cur = M.pullRefresh(el.value, { ...read(), onRefresh: () => props.onRefresh?.() }); };
    const halt = () => { const c = cur; cur = null; c?.destroy(); };
    expose(new Proxy({}, {
      get(t, k) {
        if (k in t) return t[k];
        if (k === 'refresh') return () => cur?.refresh();
        if (k === 'busy') return !!cur?.busy;
        if (k === 'el') return el.value;
        return undefined;
      },
      has(t, k) { return k in t || ['refresh', 'busy', 'el'].includes(k); },
    }));
    onMounted(() => {
      start();
      watch(() => JSON.stringify(read()), () => { halt(); start(); }, { flush: 'post' });
    });
    onBeforeUnmount(halt);
    return () => h(props.as || 'div', { ref: el }, slots.default?.());
  },
});
