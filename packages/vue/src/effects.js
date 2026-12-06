/* Interactive motion from @gecko-ui-kit/motion as Vue components and composables: Indicator, PageSwap, the
   feedback composables, Confetti, Sortable (drag & drop), ThemeToggle + useTheme, Send / Delete / Download / Hold
   buttons, ExpandSearch, LiquidTabs and Burger.
   Vue draws the markup (the same HTML as the vanilla builders, so it renders on the server) and owns the
   state; the vanilla code only animates it. Buttons whose label or look changes are drawn again (a new
   element), because the vanilla motion writes into them while it plays. */
import {
  defineComponent, ref, shallowRef, readonly, computed, watch, nextTick, toValue, unref, isVNode, useId,
  onMounted, onUpdated, onBeforeUnmount, normalizeClass, normalizeStyle, Comment, Fragment,
} from 'vue';
import * as M from '@gecko-ui-kit/motion';
import { h, B, ANY, anyProps, iconNode, Icon, useModel, modelProps } from './core.js';
import { Button } from './basics.js';

/** Drop undefined values, so a prop left out keeps the vanilla default. */
const defined = (o) => { const out = {}; for (const k in o) if (o[k] !== undefined) out[k] = o[k]; return out; };
/** An element from an element, a template ref or a component (its $el); else null. */
const nodeOf = (x) => { x = unref(x); if (x && typeof x === 'object' && '$el' in x) x = x.$el; return x && x.nodeType === 1 ? x : null; };
/** An element from an element, a template ref, a component or an event (its currentTarget). */
const elOf = (x, fallback) => nodeOf(x) ?? (x && x.currentTarget && x.currentTarget.nodeType === 1 ? x.currentTarget : null) ?? fallback;
/** Stop every tween on an element and everything inside it. */
const killAll = (el) => { if (el) M.g.killTweensOf([el, ...el.querySelectorAll('*')]); };
/** The text of slot content (a label). */
const textOf = (c) => (c == null || typeof c === 'boolean' ? '' : Array.isArray(c) ? c.map(textOf).join('')
  : isVNode(c) ? (c.type === Comment ? '' : typeof c.children === 'string' ? c.children : Array.isArray(c.children) ? textOf(c.children) : '')
    : String(c));
/** An attribute given in camelCase or kebab-case. */
const at = (attrs, k) => attrs[k] ?? attrs[k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())];
/** A wrapper that draws the inner component again (new element) whenever sig(attrs, slots) changes. */
function keyed(name, Inner, sig) {
  return defineComponent({
    name, inheritAttrs: false,
    setup(_, { attrs, slots }) { return () => h(Inner, { ...attrs, key: sig(attrs, slots) }, slots); },
  });
}
/** An <svg> from one of the library's icon strings (constant markup, never app data). */
const svgOf = (html, cls) => {
  const inner = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</svg>'));
  return () => h('svg', { class: cls, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', innerHTML: inner });
};
const binSvg = svgOf(M.binIcon, 'gk-bin');
const downloadSvg = svgOf(M.downloadIcon, 'gk-dl');
const btnSig = (a, slots) => [at(a, 'variant'), at(a, 'size'), at(a, 'block'), normalizeClass(a.class), at(a, 'type'), textOf(slots.default?.()), typeof a.icon === 'string' ? a.icon : ''].join('|');

/* ------------------------------------------------------------------ indicator */

const ACTIVE = '[aria-current]:not([aria-current="false"]), [aria-selected="true"], [aria-pressed="true"], .gk-is-active';

/**
 * const pill = useIndicator(() => page.value, { radius: 99, line: false, lead, trail, cross, selector })
 * <nav class="gk-menu"><span ref="pill" class="gk-menu__pill" />…items with aria-current…</nav>
 * Same as indicator(pill, active) + trackIndicator(): when `active` (a ref or getter) changes, the pill stretches
 * to the element in its parent that matches `selector` (default: aria-current / aria-selected / aria-pressed / .gk-is-active).
 * options: an object, a ref or a getter. Returns the template ref to put on the pill.
 */
export function useIndicator(active, options) {
  const pill = shallowRef(null);
  const opts = {};
  const read = () => { const o = toValue(options) || {}; const { radius, line, lead, trail, cross } = o; Object.assign(opts, defined({ radius, line, lead, trail, cross })); return o; };
  const node = () => nodeOf(pill);
  const target = () => node()?.parentElement?.querySelector(read().selector || ACTIVE) ?? null;
  let stopTrack = null;
  onMounted(() => {
    let first = true;
    watch([() => toValue(active), () => read().radius, () => read().line, () => read().selector], () => {
      const p = node(); if (!p) return;
      M.indicator(p, target(), { ...opts, animate: !first });
      first = false;
    }, { immediate: true, flush: 'post' });
    const p = node();
    if (p) stopTrack = M.trackIndicator(p, target, opts);
  });
  onBeforeUnmount(() => {
    stopTrack?.(); stopTrack = null;
    const p = node(); if (p) { M.g.killTweensOf(p); if (p.__st) M.g.killTweensOf(p.__st); }
  });
  return pill;
}

const PILL = { position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0, zIndex: -1 };
const BOX = { position: 'relative', isolation: 'isolate' };
/**
 * <Indicator as="nav" :active="page" class="gk-menu" pill-class="gk-menu__pill" :radius="99">…buttons with aria-current…</Indicator>
 * A box with a stretchy pill (or underline with line) that follows the active child.
 */
export const Indicator = defineComponent({
  name: 'Indicator',
  props: {
    as: { type: String, default: 'div' }, active: ANY, selector: String, radius: { type: Number, default: 13 }, line: { type: Boolean, default: false },
    ...anyProps('lead', 'trail', 'cross', 'pillStyle'), pillClass: ANY,
  },
  setup(props, { slots }) {
    const pill = useIndicator(() => props.active, () => ({ selector: props.selector, radius: props.radius, line: props.line, lead: props.lead, trail: props.trail, cross: props.cross }));
    // the same style object on every render, so Vue does not write opacity: 0 back over the visible pill
    const pillStyle = computed(() => normalizeStyle([props.pillClass ? PILL : { ...PILL, background: 'var(--gk-accent)' }, props.pillStyle]));
    // isolation + z-index -1: the pill sits on the box's background but under the items, with no CSS needed
    return () => h(props.as, { style: BOX }, [
      h('span', { ref: pill, class: ['gk-indicator__pill', props.pillClass], 'aria-hidden': 'true', style: pillStyle.value }),
      slots.default?.(),
    ]);
  },
});

/* ------------------------------------------------------------------ page swap */

/**
 * <PageSwap :swap-key="route.path" :dir="forward ? 1 : -1"><RouterView /></PageSwap>
 * Same as swap(view, dir, render): when swap-key changes, the old page (still drawn) steps back and fades, then
 * the new slot content slides in from the side you are heading to. Blocks matching `leave` drop out, `head` lifts away.
 * @swap(view) runs once the new page is in.
 */
export const PageSwap = defineComponent({
  name: 'PageSwap',
  props: { as: { type: String, default: 'div' }, swapKey: ANY, dir: { type: Number, default: 1 }, ...anyProps('leave', 'head', 'timing'), onSwap: Function },
  setup(props, { slots }) {
    const view = ref(null);
    const shown = ref(props.swapKey);
    let kept = null;
    onMounted(() => {
      watch(() => props.swapKey, () => {
        if (shown.value === props.swapKey || !view.value) return;
        const T = M.swapTiming, before = { ...T }, timing = props.timing;
        if (timing) Object.assign(T, timing);
        // draw the new page (the latest key), then tell the app once it is in the DOM
        const render = () => { shown.value = props.swapKey; nextTick(() => { if (view.value) props.onSwap?.(view.value); }); };
        const p = M.swap(view.value, props.dir < 0 ? -1 : 1, render, defined({ leave: props.leave, head: props.head }));
        if (timing) p.then(() => Object.assign(T, before));
      }, { flush: 'post' });
    });
    onBeforeUnmount(() => { const v = view.value; if (v) { killAll(v); v.__swapping = null; v.__pending = null; } });
    // until the old page has left, keep drawing it as it was; the new page gets new elements (keyed by its swap-key)
    return () => {
      if (shown.value === props.swapKey || kept == null) kept = { key: shown.value, nodes: slots.default?.() ?? [] };
      return h(props.as, { ref: view }, [h(Fragment, { key: kept.key }, [...kept.nodes])]);
    };
  },
});

/* ------------------------------------------------------------------ feedback */

/**
 * const fb = useFeedback();   <form :ref="fb.ref" @submit.prevent="bad && fb.shake()">
 * (or const { ref: form, shake } = useFeedback() with <form ref="form">)
 * fb.pop(), fb.shake(), fb.wiggle(), fb.flash(), fb.tick(up): run on fb.ref, or on what you pass
 * (an element, a template ref or an event: @click="fb.pop" pops the clicked button). Cleaned up on unmount.
 */
export function useFeedback() {
  const el = shallowRef(null), used = new Set();
  const on = (fn) => (x, ...a) => { const n = elOf(x, nodeOf(el)); if (!n) return undefined; used.add(n); return fn(n, ...a); };
  onBeforeUnmount(() => {
    for (const n of used) { M.g.killTweensOf([n, n.querySelector?.('svg')].filter(Boolean)); n.classList?.remove('gk-is-flash'); }
    used.clear();
  });
  return {
    ref: el,
    pop: on((n) => M.pop(n)),
    shake: on((n) => M.shake(n)),
    wiggle: on((n) => M.wiggle(n)),
    flash: on((n) => { M.flash(n); }),
    tick: (up, x) => { const n = elOf(x, nodeOf(el)); if (n) M.tick(n, !!up); },
  };
}

/** const total = useFlash(() => cart.total);  <b ref="total">{{ cart.total }}</b> — bounces and lights up each time the value changes. */
export function useFlash(value) {
  const el = shallowRef(null);
  watch(() => toValue(value), () => { const n = nodeOf(el); if (n) M.flash(n); }, { flush: 'post' });
  onBeforeUnmount(() => { const n = nodeOf(el); if (n) { M.g.killTweensOf(n); n.classList.remove('gk-is-flash'); } });
  return el;
}

/** const qtyEl = useTick(qty);  <b ref="qtyEl">{{ qty }}</b> — tints green when the number goes up, red when it goes down. */
export function useTick(value) {
  const el = shallowRef(null);
  watch(() => toValue(value), (v, p) => {
    if (p === v || typeof p !== 'number' || typeof v !== 'number') return;
    const n = nodeOf(el); if (n) M.tick(n, v > p);
  }, { flush: 'post' });
  return el;
}

/* ------------------------------------------------------------------ confetti */

/** confetti(origin, options) from @gecko-ui-kit/motion (a promise with stop(); confetti.clear() stops all). */
export const confetti = M.confetti;

/**
 * const fire = useConfetti({ count: 150 });   <Button @click="fire">Pay</Button>
 * fire(origin?, options?) shoots from an element, a template ref, an event's button or { x, y } (default: the
 * screen centre). options: an object, a ref or a getter. Bursts still flying are stopped on unmount.
 */
export function useConfetti(options) {
  const live = new Set();
  onBeforeUnmount(() => { for (const p of live) p.stop(); live.clear(); });
  return (origin, more) => {
    const o = origin && typeof origin.x === 'number' && typeof origin.y === 'number' && !origin.nodeType && !origin.currentTarget ? origin
      : typeof origin === 'string' ? origin : elOf(origin, undefined);
    const p = M.confetti(o, { ...defined(toValue(options) || {}), ...more });
    live.add(p);
    p.then(() => live.delete(p));
    return p;
  };
}

const CONFETTI = ['count', 'spread', 'angle', 'velocity', 'colors', 'shapes', 'gravity', 'duration', 'zIndex', 'reduced'];
/**
 * <ConfettiButton variant="primary" icon="sparkle" :count="150" @click="…">Celebrate</ConfettiButton>
 * A Button that bursts confetti from itself when clicked (call event.preventDefault() in @click to skip it).
 * @done when the last piece has landed.
 */
export const ConfettiButton = defineComponent({
  name: 'ConfettiButton',
  props: { ...anyProps(...CONFETTI), onDone: Function, onClick: Function },
  setup(props, { slots }) {
    const fire = useConfetti(() => Object.fromEntries(CONFETTI.map((k) => [k, props[k]])));
    return () => h(Button, {
      onClick: (e) => {
        props.onClick?.(e); if (e.defaultPrevented) return;
        const b = e.currentTarget; M.pop(b.querySelector('svg') ?? b);
        fire(b).then(() => props.onDone?.());
      },
    }, slots);
  },
});

/* ------------------------------------------------------------------ sortable */

const groups = new Map();          // group name → Map(zone id → live instance)
const pendings = new Map();        // group name → { key, rects, back, seen }
const sel = (v) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, '\\$&'));
const arrayMove = (a, from, to) => { const b = a.slice(); const [x] = b.splice(from, 1); b.splice(to, 0, x); return b; };
const keyOfItem = (x) => x?.id ?? x;

/**
 * <Sortable v-model="tasks" :get-key="(t) => t.id" @reorder="save">
 *   <template #item="{ item }"><TaskCard :task="item" /></template>
 * </Sortable>
 * A list you can reorder by dragging (mouse at once, touch after a long press), using drag() and landFrom():
 * the card lifts and tilts in your hand, the others slide aside, and it lands with a squash.
 * Vue stays in charge of the order: v-model gets the new list, @reorder(nextItems, { item, from, to, fromList, toList }).
 * Lists with the same `group` (a kanban board's lanes) can pass items to each other; the default slot is drawn
 * before the items, inside the drop zone (a lane title). Without v-model it keeps its own order (default-value).
 */
export const Sortable = defineComponent({
  name: 'Sortable',
  props: {
    ...modelProps(), getKey: Function, onReorder: Function, onItemClick: Function, group: String,
    as: { type: String, default: 'div' }, itemAs: String, itemClass: ANY,
    lift: ANY, squash: { type: Boolean, default: true }, rotate: { type: Number, default: 3 }, handle: String, onPointerdown: Function,
  },
  setup(props, { slots }) {
    const [value, setList] = useModel(props, { event: 'onReorder', initial: [] });
    const list = computed(() => value.value ?? []);
    const zid = useId();
    const g = computed(() => props.group ?? zid);
    const zone = ref(null);
    const getKey = (x) => (props.getKey ?? keyOfItem)(x);
    const live = {
      get list() { return list.value; }, setList, getKey,
      get onItemClick() { return props.onItemClick; }, get lift() { return props.lift; }, get squash() { return props.squash; },
      get rotate() { return props.rotate; }, get handle() { return props.handle; },
    };
    const join = (name) => { if (!groups.has(name)) groups.set(name, new Map()); groups.get(name).set(zid, { zone: () => zone.value, live }); };
    const leave = (name) => { const m = groups.get(name); if (!m) return; m.delete(zid); if (!m.size) groups.delete(name); };
    onMounted(() => {
      join(g.value);
      watch(g, (next, prev) => { leave(prev); join(next); });
    });

    // after Vue has drawn the new order: land the dropped card, slide the others to their new places
    onUpdated(() => {
      const p = pendings.get(g.value); if (!p || !zone.value) return;
      for (const el of zone.value.querySelectorAll(':scope > [data-sort-item]')) {
        const k = el.getAttribute('data-sort-item'), r = p.rects.get(k);
        if (!r) continue;
        p.rects.delete(k);
        if (k === p.key) { p.seen = true; M.g.set(el, { clearProps: 'transform' }); M.landFrom(el, r, { squash: props.squash, rotate: props.rotate }); continue; }
        const n = el.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
        if (!M.RM() && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) M.g.fromTo(el, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.35, ease: 'power3.out', clearProps: 'transform' });
      }
    });
    onBeforeUnmount(() => { leave(g.value); if (zone.value) killAll(zone.value); });

    const onPointerdown = (e) => {
      props.onPointerdown?.(e);
      if (e.defaultPrevented) return;
      const el = e.target.closest('[data-sort-item]');
      if (!el || el.parentElement !== zone.value || e.target.closest('button, input, textarea, select, a, [data-no-drag]')) return;
      if (live.handle && !e.target.closest(live.handle)) return;
      const key = el.getAttribute('data-sort-item');
      const gr = g.value, scope = `[data-sort-group="${sel(gr)}"]`;
      const drag = M.drag(el, e, {
        ...(live.lift ? { lift: live.lift } : {}),
        targets: `${scope} > [data-sort-item], ${scope}`,
        onClick: () => { const it = live.list.find((x) => String(getKey(x)) === key); if (it !== undefined) props.onItemClick?.(it); },
        onDrop: (t) => {
          const srcList = live.list;
          const from = srcList.findIndex((x) => String(getKey(x)) === key); if (from < 0) return false;
          const zoneEl = t.matches('[data-sort-zone]') ? t : t.parentElement;
          const dst = groups.get(gr)?.get(zoneEl?.getAttribute('data-sort-zone'));
          if (!dst) return false;
          const onItem = t !== zoneEl, tk = onItem ? t.getAttribute('data-sort-item') : null;
          if (tk === key) return false;
          // remember where every card in the group is now, so each can glide from there after Vue re-draws
          const rects = new Map();
          for (const it of document.querySelectorAll(`${scope} > [data-sort-item]`)) rects.set(it.getAttribute('data-sort-item'), it.getBoundingClientRect());
          const item = srcList[from];
          if (dst.live === live) {
            if (!onItem) return false;                       // dropped on its own list's empty space: snap back
            const to = srcList.findIndex((x) => String(getKey(x)) === tk);
            pendings.set(gr, { key, rects, back: () => drag?.back(), seen: false });
            setList(arrayMove(srcList, from, to), { item, from, to, fromList: srcList, toList: srcList });
          } else {
            const D = dst.live, dl = D.list;
            const to = onItem ? Math.max(0, dl.findIndex((x) => String(D.getKey(x)) === tk)) : dl.length;
            const nextSrc = srcList.filter((_, i) => i !== from), nextDst = dl.slice(); nextDst.splice(to, 0, item);
            pendings.set(gr, { key, rects, back: () => drag?.back(), seen: false });
            setList(nextSrc, { item, from, to: -1, fromList: srcList, toList: nextDst });
            D.setList(nextDst, { item, from: -1, to, fromList: srcList, toList: nextDst });
          }
          // nobody took the new order (a v-model list that did not change): fly home
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const p = pendings.get(gr); if (!p || p.key !== key) return;
            pendings.delete(gr);
            if (!p.seen && el.isConnected) p.back();
          }));
          return true;
        },
      });
    };

    return () => {
      const tag = props.itemAs ?? (props.as === 'ul' || props.as === 'ol' ? 'li' : 'div');
      return h(props.as, { ref: zone, 'data-sort-zone': zid, 'data-sort-group': g.value, onPointerdown }, [
        ...(slots.default?.() ?? []),
        ...list.value.map((it, i) => {
          const k = String(getKey(it));
          return h(tag, { key: k, 'data-sort-item': k, 'data-drag': '', class: props.itemClass }, slots.item ? slots.item({ item: it, index: i }) : k);
        }),
      ]);
    };
  },
});

/* ------------------------------------------------------------------ theme */

/**
 * const [theme, setTheme] = useTheme({ storageKey: 'gecko:theme', duration: 450 })
 * The page theme ('light' | 'dark', the <html data-theme> attribute) as a read-only ref. setTheme('dark', fromElementOrEvent)
 * switches with the circular reveal growing from that element and saves the choice. It is 'light' on the server
 * and during hydration, and reads the real theme (and the saved one) once mounted, so nothing mismatches.
 */
export function useTheme(options) {
  const t = ref('light');
  const o = () => ({ storageKey: 'gecko:theme', ...defined(toValue(options) || {}) });
  const sync = () => { t.value = M.getTheme(); };
  let mo = null;
  onMounted(() => {
    const root = document.documentElement, key = o().storageKey;
    if (!root.dataset.theme && key) M.restoreTheme(key);
    sync();
    addEventListener('gk:themechange', sync);
    mo = new MutationObserver(sync); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  });
  onBeforeUnmount(() => { removeEventListener('gk:themechange', sync); mo?.disconnect(); mo = null; });
  const set = (next, from) => {
    const v = typeof next === 'function' ? next(M.getTheme()) : next;
    const { storageKey, duration, easing } = o();
    return M.theme(v === 'dark' ? 'dark' : 'light', elOf(from, undefined), defined({ storageKey, duration, easing }));
  };
  return [readonly(t), set];
}

/**
 * <ThemeToggle @change="(t) => save(t)" />  — a round button (moon / sun) that switches light ↔ dark with the
 * circular reveal from the button. Same as toggleTheme(button, { storageKey, duration, easing }).
 */
export const ThemeToggle = defineComponent({
  name: 'ThemeToggle',
  props: { storageKey: String, duration: Number, easing: String, label: { type: String, default: 'Switch theme' }, size: String, onChange: Function, onClick: Function },
  setup(props) {
    const [theme, setTheme] = useTheme(() => ({ storageKey: props.storageKey, duration: props.duration, easing: props.easing }));
    return () => {
      const dark = theme.value === 'dark';
      return h('button', {
        type: 'button', 'aria-label': props.label, class: ['gk-iconbtn', props.size && 'gk-iconbtn--' + props.size],
        onClick: (e) => {
          props.onClick?.(e); if (e.defaultPrevented) return;
          const next = dark ? 'light' : 'dark', b = e.currentTarget;
          M.pop(b); setTheme(next, b); props.onChange?.(next);
        },
      }, [h(Icon, { name: dark ? 'sun' : 'moon', class: dark ? 'gk-i-sun' : 'gk-i-moon' })]);
    };
  },
});

/* ------------------------------------------------------------------ send / delete */

/* Shared life of a one-shot button motion (send, delete): play on click (uncontrolled) or follow a boolean
   prop (controlled); come back after `back` seconds when uncontrolled; stop everything on unmount. */
function useOneShot(node, { on, controlled, back, play, reset }) {
  let tl = null, timer = 0, prev = false;
  const undo = () => { clearTimeout(timer); tl?.kill(); tl = reset(); };
  const go = () => {
    clearTimeout(timer);
    tl = play(() => { if (!controlled() && back() > 0) timer = setTimeout(undo, back() * 1000); });
  };
  onMounted(() => {
    watch([() => !!on(), controlled], ([v, c]) => {
      if (!c) return;
      if (v && !prev) go(); else if (!v && prev) undo();
      prev = v;
    }, { immediate: true, flush: 'post' });
  });
  onBeforeUnmount(() => { clearTimeout(timer); tl?.kill(); tl = null; killAll(node()); });
  return go;
}
const BTN_LOOK = { variant: String, size: String, block: B };

const SendInner = defineComponent({
  name: 'SendButtonInner',
  props: { sent: B, done: { type: String, default: 'Sent' }, path: { type: String, default: 'up' }, trail: { type: Boolean, default: true }, back: { type: Number, default: 2.4 }, duration: Number, onDone: Function, icon: { type: ANY.type, default: 'send' }, onClick: Function },
  setup(props, { slots }) {
    const el = shallowRef(null), node = () => nodeOf(el);
    const controlled = () => props.sent !== undefined;
    const go = useOneShot(node, {
      on: () => props.sent, controlled, back: () => props.back,
      play: (after) => {
        const b = node(); if (!b || b.__flying) return null;
        return M.sendOff(b, defined({ done: props.done, path: props.path, trail: props.trail, duration: props.duration, back: 0, onDone: (x) => { props.onDone?.(x); after(); } }));
      },
      reset: () => (node()?.__flying ? M.sendOff.reset(node()) : null),
    });
    return () => h(Button, { ref: el, icon: props.icon, onClick: (e) => { props.onClick?.(e); if (!e.defaultPrevented && !controlled()) go(); } },
      { default: () => (slots.default ? slots.default() : 'Send') });
  },
});
/**
 * <SendButton variant="primary" @click="send">Send</SendButton>   or   <SendButton :sent="status === 'sent'" type="submit" />
 * Same as sendOff(button, options): the plane winds back and flies off, "Sent" rolls in with a tick. Click plays it
 * (unless @click calls preventDefault) and it comes back after `back` seconds; with `sent` it follows the prop instead.
 */
export const SendButton = keyed('SendButton', SendInner, btnSig);

const DeleteInner = defineComponent({
  name: 'DeleteButtonInner',
  props: { deleted: B, done: { type: String, default: 'Deleted' }, order: { type: String, default: 'first' }, chew: { type: Boolean, default: true }, back: { type: Number, default: 2.4 }, onDone: Function, onClick: Function },
  setup(props, { slots }) {
    const el = shallowRef(null), node = () => nodeOf(el);
    const controlled = () => props.deleted !== undefined;
    const go = useOneShot(node, {
      on: () => props.deleted, controlled, back: () => props.back,
      play: (after) => {
        const b = node(); if (!b || b.__eating) return null;
        return M.binEat(b, { done: props.done, order: props.order, chew: props.chew, back: 0, onDone: (x) => { props.onDone?.(x); after(); } });
      },
      reset: () => (node()?.__binText ? M.binEat.reset(node()) : null),
    });
    return () => h(Button, { ref: el, icon: binSvg(), onClick: (e) => { props.onClick?.(e); if (!e.defaultPrevented && !controlled()) go(); } },
      { default: () => textOf(slots.default?.()) || 'Delete' });
  },
});
/**
 * <DeleteButton variant="danger" @done="removeRow(id)">Delete</DeleteButton>
 * Same as binEat(button, options): the bin opens and eats its own label letter by letter, chews, and "Deleted" rises in.
 * Click plays it (unless @click calls preventDefault); with `deleted` it follows the prop instead.
 */
export const DeleteButton = keyed('DeleteButton', DeleteInner, btnSig);

/* ------------------------------------------------------------------ download */

const DownloadInner = defineComponent({
  name: 'DownloadButtonInner',
  props: { progress: ANY, state: String, label: Function, ...anyProps('wait', 'done', 'fail', 'back', 'width') },
  setup(props, { slots }) {
    const el = shallowRef(null);
    let api = null;
    const opts = () => defined({ wait: props.wait, done: props.done, fail: props.fail, back: props.back, width: props.width });
    onMounted(() => {
      api = M.edgeProgress(nodeOf(el), { ...opts(), ...(props.label ? { label: (p) => (props.label ? props.label(p) : `${Math.round(p * 100)}%`) } : {}) });
      watch(opts, (o) => { if (api) Object.assign(api.opts, o); }, { deep: true });
      watch([() => props.state, () => props.progress], () => {
        const a = api; if (!a) return;
        const progress = props.progress;
        const want = props.state ?? (progress === undefined ? 'idle' : 'loading');
        if (want === 'idle') { if (a.state !== 'idle') a.reset(); }
        else if (want === 'loading') { if (a.state === 'done') a.reset(true); a.set(progress ?? null); }
        else if (want === 'done') a.done();
        else if (want === 'failed') { if (a.state === 'idle' || a.state === 'done') { a.reset(true); a.set(progress ?? 0); } a.fail(); }
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => { api?.destroy?.(); api = null; });
    return () => h(Button, { ref: el, icon: downloadSvg() }, { default: () => textOf(slots.default?.()) || 'Download' });
  },
});
/**
 * <DownloadButton :progress="p" :state="failed ? 'failed' : p === 1 ? 'done' : undefined" @click="start">Download</DownloadButton>
 * Same as edgeProgress(button, options): the button's own outline fills as `progress` (0–1) grows; null = size unknown
 * (a segment chases round). state 'done' glows, fills and ticks; 'failed' turns red and shakes; 'idle' puts it back.
 */
export const DownloadButton = keyed('DownloadButton', DownloadInner, btnSig);

/* ------------------------------------------------------------------ hold to confirm */

const HoldInner = defineComponent({
  name: 'HoldButtonInner',
  props: {
    confirmed: B, ...anyProps('duration', 'hint', 'done', 'back'), haptic: B, look: { type: String, default: 'fill' }, tone: { type: String, default: 'bad' },
    onConfirm: Function, onCancel: Function, icon: { type: ANY.type, default: 'trash' }, ...BTN_LOOK,
  },
  setup(props, { slots }) {
    const el = shallowRef(null), node = () => nodeOf(el);
    let api = null, prev = false;
    const opts = () => defined({ duration: props.duration, hint: props.hint, done: props.done, back: props.back, haptic: props.haptic });
    onMounted(() => {
      api = M.holdConfirm(node(), { ...opts(), look: props.look, tone: props.tone, onConfirm: (b, x) => props.onConfirm?.(b, x), onCancel: (b, x, p) => props.onCancel?.(b, x, p) });
      watch(opts, (o) => { if (api) Object.assign(api.opts, o); }, { deep: true });
      watch(() => props.confirmed, (c) => {
        if (c === undefined || !api) return;
        if (c && api.state !== 'done') api.confirm();
        else if (!c && prev && api.state === 'done') api.reset();
        prev = !!c;
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => {
      const a = api; api = null; if (!a) return;
      if (a.state === 'done') a.reset();      // put the icon and label back
      killAll(a.el); M.g.set(a.el, { clearProps: 'width,transform' }); a.destroy();
    });
    return () => {
      const text = textOf(slots.default?.());
      if (props.look === 'ring') {
        return h('button', { ref: el, type: 'button', 'aria-label': text, class: ['gk-iconbtn', props.size && 'gk-iconbtn--' + props.size] }, [iconNode(props.icon)]);
      }
      return h(Button, { ref: el, variant: props.variant, size: props.size, block: props.block, icon: props.icon }, { default: () => text });
    };
  },
});
/**
 * <HoldButton tone="bad" hint="Hold to delete" done="Deleted" @confirm="deleteBike(id)">Delete bike</HoldButton>
 * Same as holdConfirm(button, options): press and hold, colour floods the button (look="ring": a circle fills round a
 * round icon button) and only a full hold calls @confirm. Letting go early drains it, shows the hint and calls @cancel.
 */
export const HoldButton = keyed('HoldButton', HoldInner, (a, s) => [btnSig(a, s), at(a, 'look'), at(a, 'tone')].join('|'));

/* ------------------------------------------------------------------ expanding search */

const GLASS_IN = '<g class="gk-xs__glass"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/></g>';
const CROSS_IN = '<path class="gk-xs__x" d="M7 7l10 10" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path class="gk-xs__x" d="M17 7 7 17" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>';
const svg2 = (cls, html) => h('svg', { class: cls, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true', innerHTML: html });

const SearchInner = defineComponent({
  name: 'ExpandSearchInner',
  props: {
    placeholder: { type: String, default: 'Search…' }, label: { type: String, default: 'Search' }, closeLabel: { type: String, default: 'Close search' },
    name: { type: String, default: 'q' }, look: { type: String, default: 'outline' }, size: { type: String, default: 'md' },
    width: ANY, typing: B, autoClose: B, shortcut: String,
    ...modelProps(), onChange: Function, onSearch: Function,
    open: B, defaultOpen: B, 'onUpdate:open': Function, onOpen: Function, onClose: Function,
  },
  setup(props) {
    const box = ref(null), id = useId();
    const [text, setText] = useModel(props, { initial: '' });
    const start = props.modelValue ?? props.defaultValue;       // Vue draws the first text only; the field owns it after that
    let api = null;
    const opts = () => defined({ width: props.width, typing: props.typing, autoClose: props.autoClose, placeholder: props.placeholder, key: props.shortcut });
    onMounted(() => {
      api = M.expandSearch(box.value, {
        ...opts(),
        onInput: (v) => { if (v !== text.value) setText(v); },
        onSearch: (v) => props.onSearch?.(v),
        onOpen: () => { if (props.open !== true) props['onUpdate:open']?.(true); props.onOpen?.(); },
        onClose: () => { if (props.open !== false) props['onUpdate:open']?.(false); props.onClose?.(); },
      });
      if (props.open ?? props.defaultOpen) api.open();
      watch(opts, (o) => { if (api) Object.assign(api.opts, { key: '', ...o }); }, { deep: true });
      watch(() => props.modelValue, (v) => { const a = api; if (a && v !== undefined && a.input.value !== v) a.input.value = v; }, { flush: 'post' });
      watch(() => props.open, (o) => { const a = api; if (!a || o === undefined || a.isOpen === o) return; o ? a.open() : a.close(); }, { flush: 'post' });
    });
    onBeforeUnmount(() => {
      const a = api; api = null; if (!a) return;
      killAll(a.el); a.destroy();
      // leave the markup closed, as Vue drew it
      a.el.classList.remove('gk-is-open', 'gk-is-closing'); M.g.set([a.el, a.input], { clearProps: 'width,transform,opacity' });
      a.el.querySelector('.gk-xs__btn')?.setAttribute('aria-expanded', 'false');
      a.input.tabIndex = -1; a.input.placeholder = ''; const c = a.el.querySelector('.gk-xs__close'); if (c) c.tabIndex = -1;
      a.el.querySelectorAll('.gk-xs__x').forEach((x) => x.setAttribute('stroke-dashoffset', '1'));
    });
    return () => h('form', {
      ref: box, role: 'search', 'data-placeholder': props.placeholder,
      class: ['gk-xs', props.look === 'quiet' && 'gk-xs--quiet', props.size === 'sm' && 'gk-xs--sm'],
    }, [
      h('button', { type: 'button', class: 'gk-xs__btn', 'aria-label': props.label, 'aria-expanded': 'false', 'aria-controls': id }, [svg2('gk-xs__ic', GLASS_IN)]),
      h('input', { class: 'gk-xs__input', id, type: 'search', name: props.name, 'aria-label': props.label, autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', tabindex: '-1', value: start }),
      h('button', { type: 'button', class: 'gk-xs__close', 'aria-label': props.closeLabel, tabindex: '-1' }, [svg2(undefined, CROSS_IN)]),
    ]);
  },
});
/**
 * <ExpandSearch v-model="query" placeholder="Search bikes…" :width="280" shortcut="/" @search="go" />
 * Same as expandSearch(searchField(…)): a round magnifier that stretches into a field, types its hint in and draws a ×.
 * Escape clears, then closes. v-model (or default-value) + @change(text) for the text; v-model:open (or default-open)
 * + @open / @close for the open state.
 */
export const ExpandSearch = keyed('ExpandSearch', SearchInner, (a) => [at(a, 'look'), at(a, 'size'), at(a, 'name'), at(a, 'label'), at(a, 'closeLabel'), normalizeClass(a.class)].join('|'));

/* ------------------------------------------------------------------ liquid tab bar */

const LiquidInner = defineComponent({
  name: 'LiquidTabsInner',
  props: {
    items: { type: Array, default: () => [] }, ...modelProps(), onChange: Function, mode: String, splash: B,
    label: { type: String, default: 'Main' }, labels: { type: Boolean, default: true }, goo: { type: Boolean, default: true }, linkAs: ANY,
  },
  setup(props, { slots }) {
    const [v, set] = useModel(props, { initial: 0 });
    const first = v.value;              // Vue draws the starting tab only; the vanilla code moves it after that
    const nav = ref(null);
    const fid = 'lq-goo-' + useId().replace(/[^\w-]/g, '_');
    const opts = () => defined({ mode: props.mode, splash: props.splash });
    let api = null;
    onMounted(() => {
      api = M.liquidTabs(nav.value, { ...opts(), onChange: (i, tab) => set(i, tab) });
      watch(opts, (o) => { if (api) Object.assign(api.opts, o); }, { deep: true });
      watch(v, (x) => { const a = api; if (a && typeof x === 'number' && a.index !== x) a.select(x); }, { flush: 'post' });
    });
    onBeforeUnmount(() => { const a = api; api = null; if (a) { killAll(a.el); a.destroy(); } });
    return () => h('nav', {
      ref: nav, 'aria-label': props.label,
      class: ['gk-lq', !props.labels && 'gk-lq--icons', !props.goo && 'gk-lq--plain'], style: { '--gk-lq-goo': `url(#${fid})` },
    }, [
      h('svg', { class: 'gk-lq__defs', width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false' }, [
        h('filter', { id: fid, x: '-10%', y: '-90%', width: '120%', height: '280%', 'color-interpolation-filters': 'sRGB' }, [
          h('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 7 }),
          h('feColorMatrix', { values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11' }),
        ]),
      ]),
      h('span', { class: 'gk-lq__goo', 'aria-hidden': 'true' }, [h('span', { class: 'gk-lq__body' }), h('span', { class: 'gk-lq__drop' }), h('span', { class: 'gk-lq__drop' }), h('span', { class: 'gk-lq__bub' })]),
      h('span', { class: 'gk-lq__dot', 'aria-hidden': 'true' }),
      ...props.items.map((it, i) => h(it.href ? (props.linkAs || 'a') : 'button', {
        key: i, class: ['gk-lq__tab', i === first && 'gk-is-on'],
        ...(it.href ? (props.linkAs ? { to: it.href } : { href: it.href }) : { type: 'button' }), 'aria-current': i === first ? 'page' : undefined,
      }, [h('span', { class: 'gk-lq__ic', 'aria-hidden': 'true' }, [iconNode(it.icon)]), h('span', { class: 'gk-lq__lb' }, slots.label ? slots.label({ item: it, index: i }) : it.label)])),
    ]);
  },
});
/**
 * <LiquidTabs v-model="tab" :items="[{ label: 'Home', icon: 'home' }, { label: 'Bikes', icon: 'box' }]" mode="dip" />
 * Same as liquidTabs(liquidBar(items, …)): the bar and a bubble over the active tab move like one liquid.
 * v-model is the active index (or default-value); @change(index, tabElement). Items with href are links
 * (:link-as="NuxtLink" gets `to`). #label="{ item, index }" draws a label yourself.
 */
export const LiquidTabs = keyed('LiquidTabs', LiquidInner, (a) => [at(a, 'labels') !== false, at(a, 'goo') !== false, (a.items || []).map((it) => [textOf(it.label), typeof it.icon === 'string' ? it.icon : '', it.href ?? ''].join('~')).join('/')].join('|'));

/* ------------------------------------------------------------------ burger */

const BURGER_WORDS = { open: 'Open menu', close: 'Close menu' };
/**
 * <Burger v-model:open="menuOpen" controls="main-menu" />
 * Same as burger(button, open): three lines that turn into an ✕ and back. Vue owns `open` (v-model:open, or
 * default-open); a click or Escape asks for the other state (@toggle(next, button)). words: { open, close }
 * labels the button. icon-class styles the lines.
 */
export const Burger = defineComponent({
  name: 'Burger',
  props: {
    open: B, defaultOpen: B, 'onUpdate:open': Function, onToggle: Function, words: ANY, duration: { type: Number, default: 0.45 },
    controls: String, escape: { type: Boolean, default: true }, size: String, iconClass: ANY, onClick: Function,
  },
  setup(props) {
    const [on, set] = useModel(props, { prop: 'open', def: 'defaultOpen', event: 'onToggle', initial: false });
    const el = ref(null);
    onMounted(() => {
      let first = true;
      watch(() => !!on.value, (v) => { M.burger(el.value, v, { duration: first ? 0 : props.duration }); first = false; }, { immediate: true, flush: 'post' });
      watch(() => props.escape, (esc, _, onCleanup) => {
        if (!esc) return;
        const key = (e) => {
          if (e.key !== 'Escape' || !on.value || e.defaultPrevented) return;
          set(false, el.value); el.value?.focus();
        };
        document.addEventListener('keydown', key);
        onCleanup(() => document.removeEventListener('keydown', key));
      }, { immediate: true });
    });
    onBeforeUnmount(() => {
      const b = el.value; if (!b) return;
      b.__burger?.tl?.kill(); M.g.set(b.querySelectorAll('.gk-burger > i'), { clearProps: 'all' }); delete b.__burger;
    });
    return () => {
      const w = { ...BURGER_WORDS, ...props.words }, o = !!on.value;
      return h('button', {
        ref: el, type: 'button', 'aria-expanded': String(o), 'aria-label': o ? w.close : w.open, 'aria-controls': props.controls || undefined,
        class: ['gk-iconbtn', props.size && 'gk-iconbtn--' + props.size, o && 'gk-is-open'],
        onClick: (e) => { props.onClick?.(e); if (!e.defaultPrevented) set(!o, e.currentTarget); },
      }, [h('span', { class: ['gk-burger', props.iconClass], 'aria-hidden': 'true' }, [h('i'), h('i'), h('i')])]);
    };
  },
});
