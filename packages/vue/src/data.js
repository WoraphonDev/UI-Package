/* Data display from @gecko-ui-kit/components as Vue components: Accordion, Carousel, BeforeAfter, Tree,
   DataGrid, VirtualList, Timeline, Calendar, SwipeItem + SwipeActions, Kanban, Notifications, Activity,
   Pagination, Breadcrumbs, Skeleton, Alert.
   Most are mounted pieces: the vanilla code builds and animates them inside one element. Where the content is
   the app's own (accordion panels, slides, pictures, kanban cards, list rows, the alert message, what a
   skeleton covers) it comes from your slots and is drawn by Vue with <Teleport> into the elements the vanilla
   piece made (only in the browser, after mount, so the server HTML and hydration always match).
   Data changes (rows, events, cards, items…) are applied in place with the piece's own methods, so its
   motion plays (a new card grows in, a removed one folds away) instead of the whole thing being drawn again. */
import { defineComponent, ref, shallowRef, watch, onMounted, onBeforeUnmount, Teleport, Fragment, Comment, Text, isVNode } from 'vue';
import * as C from '@gecko-ui-kit/components';
import { h, B, ANY, anyProps, iconNode, mounted, changedOnly, same, modelProps } from './core.js';

/* ---------------- shared helpers ---------------- */

/** Per-handle notes (quiet flag, extra elements) without touching the vanilla handle. */
const notes = new WeakMap();
const note = (handle) => { let n = notes.get(handle); if (!n) notes.set(handle, n = {}); return n; };
/** Run fn with the piece's own callbacks muted (a prop change is not a user change). */
const quietly = (handle, fn) => { const n = note(handle); n.quiet = true; try { return fn(); } finally { n.quiet = false; } };
const isQuiet = (handle) => !!(handle && notes.get(handle)?.quiet);
/** Drop our own (Vue-only) keys before options reach the vanilla code. */
const without = (o, keys) => { const r = { ...o }; keys.forEach((k) => delete r[k]); return r; };
/** A prop that is true / false or a word ('auto', 'view'); `<Activity intro>` still gives true. */
const BS = { type: [Boolean, String], default: undefined };

/* Holders: elements inside a mounted piece that Vue draws slot content into (<Teleport>).
   The inner (mounted) component reports Map<key, { el, item?, index? }> after each mount or in-place change;
   the outer one renders one Teleport per entry. */
const sameMap = (a, b) => {
  if (a === b) return true;
  if (!a || !b || a.size !== b.size) return false;
  for (const [k, v] of a) { const w = b.get(k); if (!w || w.el !== v.el || w.item !== v.item || w.index !== v.index) return false; }
  return true;
};
/** Map of key → { el } from elements found in a root. */
const slotMap = (pairs) => new Map(pairs.filter(([, el]) => el).map(([k, el]) => [k, { el }]));
/** One Teleport per holder: draw(key, entry) → nodes (or nothing). */
const teleports = (map, draw) => (map ? [...map].map(([k, s]) => {
  const n = draw(k, s);
  return n == null || n === false || n === '' ? null : h(Teleport, { key: k, to: s.el }, Array.isArray(n) ? n : [n]);
}) : []);
/** A template ref that forwards to another component's template ref (the inner piece's handle). */
const forward = (r) => new Proxy({}, {
  get(t, k) { if (k in t) return t[k]; const x = r.value; return x == null ? undefined : x[k]; },
  has(t, k) { if (k in t) return true; const x = r.value; return x != null && k in x; },
});
/** Slot content as a flat list: v-for fragments opened up, comments and blank text dropped. */
const flatNodes = (nodes) => (nodes == null ? [] : Array.isArray(nodes) ? nodes : [nodes]).flatMap((n) => {
  if (!isVNode(n)) return n == null || n === false || n === '' ? [] : [n];
  if (n.type === Fragment) return flatNodes(n.children);
  if (n.type === Comment) return [];
  if (n.type === Text && !String(n.children).trim()) return [];
  return [n];
});

/**
 * An outer component around a mounted piece (Inner) whose holders get slot content:
 *   render(props, slots, state) → { props: extra props for Inner, draw(key, entry) → nodes for that holder }
 *   setup(props, innerRef, mapRef) → state (optional, once per instance)
 * Every prop Inner knows and every attribute is passed on to Inner (class, style… land on the piece's element), and a
 * template ref on the outer component is Inner's handle.
 */
function slotted(name, Inner, props, render, setup) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props,
    setup(p, { slots, attrs, expose }) {
      const inner = shallowRef(null), map = shallowRef(null);
      const report = (m) => { if (!sameMap(map.value, m)) map.value = m; };
      expose(forward(inner));
      const state = setup?.(p, inner, map);
      return () => {
        const r = render(p, slots, state);
        const pass = {};
        for (const k in p) if (k in Inner.props) pass[k] = p[k];
        return [h(Inner, { ...attrs, ...pass, ...r.props, report, ref: inner }), ...teleports(map.value, r.draw)];
      };
    },
  });
}

/* ---------------- Accordion ---------------- */

const ACC_PROPS = { ...anyProps('look', 'marker', 'level'), multiple: B, collapsible: B, onToggle: Function };
const AccordionInner = mounted('Accordion', (el, o) => {
  const open = new Set([].concat(o.value ?? o.defaultValue ?? []).map(String));
  const useValue = o.value !== undefined || o.defaultValue !== undefined;
  const items = (o.items || []).map((it, i) => ({ ...it, id: String(it.id ?? i + 1), open: useValue ? open.has(String(it.id ?? i + 1)) : it.open }));
  let pending = false;
  const acc = C.accordion(el, {
    ...without(o, ['report', 'value', 'defaultValue', 'onChange', 'nodeTitles']), items,
    onToggle: (id, isOpen, a) => {
      if (isQuiet(a)) return;
      o.onToggle?.(id, isOpen, a);
      if (!pending) { pending = true; queueMicrotask(() => { pending = false; if (notes.has(a) && !note(a).dead) o.onChange?.(a.value, a); }); }
    },
  });
  note(acc);
  o.report?.(slotMap(acc?.root ? [...acc.root.querySelectorAll(':scope > .gk-acc__item')].flatMap((it) => [
    [`b:${it.dataset.id}`, it.querySelector('.gk-acc__body')],
    ...(o.nodeTitles?.includes(it.dataset.id) ? [[`t:${it.dataset.id}`, it.querySelector('.gk-acc__title')]] : []),
  ]) : []));
  const destroy = acc.destroy;
  return Object.assign(acc, { destroy() { note(acc).dead = true; destroy(); } });
}, {
  props: { ...ACC_PROPS, ...anyProps('items', 'nodeTitles'), report: Function },
  model: { event: 'onChange' },
  update(acc, next, prev) {
    if (changedOnly(next, prev, ['defaultValue'])) return true;
    if (changedOnly(next, prev, ['value', 'defaultValue'])) {
      const want = new Set([].concat(next.value ?? []).map(String));
      quietly(acc, () => {
        acc.value.filter((id) => !want.has(id)).forEach((id) => acc.close(id));
        want.forEach((id) => { if (!acc.isOpen(id)) acc.open(id); });
      });
      return true;
    }
    return false;
  },
});

/**
 * <Accordion v-model="open" :items="[{ id: 'pay', title: 'Payment', sub: 'Cash or card' }, …]">
 *   <template #content="{ item }"><PaymentForm v-if="item.id === 'pay'" /></template>
 * </Accordion>
 * Same as accordion(el, options). Each panel shows the #content slot (or the item's `content` text);
 * a #title slot draws every heading instead of the `title` text. Both get { item, index }.
 * v-model (or default-value): the open ids. @change(openIds, acc) · @toggle(id, open, acc).
 * ref → the handle (open, close, closeAll, filter…).
 */
export const Accordion = slotted('Accordion', AccordionInner, {
  ...ACC_PROPS, items: { type: Array, default: () => [] }, ...modelProps(), onChange: Function,
}, (p, slots) => {
  const items = p.items || [];
  const ids = items.map((it, i) => String(it.id ?? i + 1));
  const data = items.map(({ content, title, ...it }, i) => ({ ...it, id: ids[i], title: slots.title || title == null ? '' : String(title) }));
  return {
    props: { items: data, nodeTitles: slots.title ? ids : [] },
    draw: (k) => {
      const i = ids.indexOf(k.slice(2));
      if (i < 0) return null;
      const scope = { item: items[i], index: i };
      if (k[0] === 't') return slots.title?.(scope);
      return slots.content ? slots.content(scope) : items[i].content ?? null;
    },
  };
});

/* ---------------- Carousel ---------------- */

const CR_PROPS = { ...anyProps('perView', 'gap', 'peek', 'autoplay', 'label', 'words', 'start'), focus: B, rewind: B, arrows: B, dots: B };
const CarouselInner = mounted('Carousel', (el, o) => {
  const c = C.carousel(el, {
    ...without(o, ['report', 'count', 'value', 'defaultValue']),
    slides: Array.from({ length: o.count }, () => ''),
    start: o.value ?? o.defaultValue ?? o.start ?? 0,
    onChange: (i, h2) => { if (!isQuiet(h2)) o.onChange?.(i, h2); },
  });
  note(c);
  o.report?.(slotMap(c ? [...c.root.querySelectorAll('.gk-cr__slide')].map((s, i) => [String(i), s]) : []));
  return c;
}, {
  props: { ...CR_PROPS, count: ANY, report: Function },
  model: { event: 'onChange' },
  update(c, next, prev) {
    if (changedOnly(next, prev, ['defaultValue'])) return true;
    if (changedOnly(next, prev, ['value', 'defaultValue'])) { if (next.value != null && next.value !== c.index) quietly(c, () => c.go(next.value)); return true; }
    return false;
  },
});

/**
 * <Carousel v-model="slide" :per-view="{ 0: 1, 640: 2 }" :peek="40" label="Bikes">
 *   <BikeCard v-for="b in bikes" :key="b.id" :bike="b" />
 * </Carousel>
 * Same as carousel(el, options); each child of the default slot is one slide. v-model (or default-value): the
 * slide index. @change(index, c). ref → { index, count, go(i), next(), prev(), play(), pause(), update(), el }.
 */
export const Carousel = slotted('Carousel', CarouselInner, { ...CR_PROPS, ...modelProps(), onChange: Function }, (p, slots) => {
  const kids = flatNodes(slots.default?.());
  return { props: { count: kids.length }, draw: (k) => kids[+k] ?? null };
});

/* ---------------- BeforeAfter ---------------- */

const BA_PROPS = { ...anyProps('ratio', 'step', 'words', 'start'), hover: B, hint: B, labels: B };
const BeforeAfterInner = mounted('BeforeAfter', (el, o) => {
  const ba = C.beforeAfter(el, { ...without(o, ['report', 'value', 'defaultValue']), before: '', after: '', start: o.value ?? o.defaultValue ?? o.start ?? 50 });
  o.report?.(slotMap(ba ? [['before', ba.root.querySelector('.gk-ba__before')], ['after', ba.root.querySelector('.gk-ba__after')]] : []));
  return ba;
}, {
  props: { ...BA_PROPS, report: Function },
  model: { event: 'onChange' },
  update(ba, next, prev) {
    if (changedOnly(next, prev, ['defaultValue'])) return true;
    if (changedOnly(next, prev, ['value', 'defaultValue'])) { if (next.value != null && Math.round(next.value) !== ba.value) ba.set(next.value); return true; }
    return false;
  },
});

/**
 * <BeforeAfter hint>
 *   <template #before><img src="/repairs/42-before.jpg" alt="Before repair" /></template>
 *   <template #after><img src="/repairs/42-after.jpg" alt="After repair" /></template>
 * </BeforeAfter>
 * Same as beforeAfter(el, options) with your content on each side (#before / #after slots, or `before` /
 * `after` text). v-model (or default-value): 0–100 (vanilla `start`). @change(value, ba) while it moves.
 * ref → { value, set(v, animate), el }.
 */
export const BeforeAfter = slotted('BeforeAfter', BeforeAfterInner, { ...BA_PROPS, before: ANY, after: ANY, ...modelProps(), onChange: Function }, (p, slots) => ({
  props: {},
  draw: (k) => (k === 'before' ? (slots.before ? slots.before() : p.before) : (slots.after ? slots.after() : p.after)),
}));

/* ---------------- Tree ---------------- */

/**
 * <Tree v-model="picked" v-model:checked="ticked" :items="folders" checkable label="Files" @activate="openFile" />
 * Same as tree(el, options). v-model (or default-value): the selected ids, applied in place with select();
 * v-model:checked: the ticked ids, applied in place with check(). Other changes (items…) draw it again.
 * @select(ids, item, t) · @check(ids, t) · @toggle(id, open, t) · @activate(item, t). ref → the handle.
 */
export const Tree = mounted('Tree', (el, o) => {
  const t = C.tree(el, {
    ...without(o, ['defaultValue', 'onUpdate:checked']), value: o.value ?? o.defaultValue ?? null,
    onSelect: (...a) => { if (!isQuiet(a[a.length - 1])) o.onSelect?.(...a); },
    onCheck: (...a) => { if (isQuiet(a[a.length - 1])) return; o['onUpdate:checked']?.(a[0]); o.onCheck?.(...a); },
  });
  note(t);
  return t;
}, {
  props: {
    ...anyProps('items', 'select', 'indent', 'checked', 'load', 'label', 'words'), checkable: B, lines: B, icons: B, openOnClick: B,
    onCheck: Function, onToggle: Function, onActivate: Function, 'onUpdate:checked': Function,
  },
  model: { event: 'onSelect' },
  update(t, next, prev) {
    if (changedOnly(next, prev, ['value', 'defaultValue', 'checked'])) {
      if (!same(next.value, prev.value) && next.value !== undefined && !same([].concat(next.value ?? []).map(String), t.value)) quietly(t, () => t.select(next.value));
      if (!same(next.checked, prev.checked) && next.checked != null) {
        const want = new Set([].concat(next.checked).map(String)), now = new Set(t.checked);
        quietly(t, () => {
          now.forEach((id) => { if (!want.has(id) && t.get(id)?.checked === true) t.check(id, false); });
          want.forEach((id) => { if (t.get(id)?.checked !== true) t.check(id, true); });
        });
      }
      return true;
    }
    return false;
  },
});

/* ---------------- DataGrid ---------------- */

/**
 * <DataGrid :columns="[{ key: 'plate', label: 'Plate' }, { key: 'rate', label: 'Rate / day', type: 'number', edit: true }]"
 *           :rows="bikes" @change="(row, key, value) => save(row.id, key, value)" />
 * Same as grid(el, options). A new `rows` is applied in place with setRows() (skipped when it already matches
 * the grid). row-key: the id field (vanilla `id`, default 'id'; a plain `id` attribute goes on the element).
 * columns[].render(value, row) returns trusted HTML: escape app text yourself (esc from components), or use format.
 * ref → { rows(), visible(), setRows, search, filter, sort, page, reset, add, remove, selected(), el }.
 */
export const DataGrid = mounted('DataGrid', (el, o) => C.grid(el, o), {
  props: {
    ...anyProps('columns', 'rows', 'rowKey', 'searchPlaceholder', 'pageSize', 'addLabel', 'density', 'newRow', 'emptyText'),
    search: B, select: B, add: B, remove: B, stripes: B, onChange: Function, onAdd: Function, onRemove: Function, onView: Function,
  },
  options: (o) => { const r = without(o, ['rowKey']); if (o.rowKey !== undefined) r.id = o.rowKey; return r; },
  update(g, next, prev) {
    if (changedOnly(next, prev, ['rows'])) { if (!same(next.rows ?? [], g.rows())) g.setRows(next.rows || []); return true; }
    return false;
  },
});

/* ---------------- VirtualList ---------------- */

const vlKey = (o, item, i) => {
  if (o.itemKey) return o.itemKey(item, i);
  if (item != null && typeof item === 'object') return item.id ?? item.key ?? i;
  return typeof o.items === 'number' ? i : item;
};

const VL_PROPS = { ...anyProps('items', 'render', 'rowHeight', 'estimate', 'height', 'overscan', 'itemKey', 'label', 'words'), selectable: B, onSelect: Function, onRange: Function };
const VirtualListInner = mounted('VirtualList', (el, o) => {
  let list = null;
  const opts = without(o, ['report', 'teleport', 'itemKey', 'modelValue', 'defaultValue', 'onUpdate:modelValue']);
  if (o.itemKey) opts.key = o.itemKey;
  opts.value = o.modelValue !== undefined ? o.modelValue : o.defaultValue;
  opts.onSelect = (item, index, l) => { if (isQuiet(l)) return; o['onUpdate:modelValue']?.(vlKey(o, item, index)); o.onSelect?.(item, index, l); };
  if (o.teleport) {
    /* Each row gets a holder (kept per key, so refresh() hands back the same one); Vue draws the #item slot
       into the holders that are on screen. */
    const boxes = new Map();
    let queued = false;
    const flush = () => {
      queued = false;
      if (!list || note(list).dead) return;
      const m = new Map();
      boxes.forEach((b, k) => { if (b.el.isConnected) m.set(String(k), b); else boxes.delete(k); });
      o.report?.(m);
    };
    opts.render = (item, index) => {
      const k = vlKey(o, item, index);
      let b = boxes.get(k);
      if (!b) { const d = document.createElement('div'); d.className = 'gk-vl__r'; d.style.display = 'contents'; b = { el: d }; }
      boxes.set(k, { el: b.el, item, index });
      if (!queued) { queued = true; queueMicrotask(flush); }
      return b.el;
    };
  }
  list = C.virtualList(el, opts);
  note(list);
  const destroy = list.destroy;
  return Object.assign(list, { destroy() { note(list).dead = true; destroy(); } });
}, {
  props: { ...VL_PROPS, ...modelProps(), teleport: B, report: Function },
  update(l, next, prev) {
    if (changedOnly(next, prev, ['items', 'modelValue', 'defaultValue'])) {
      if (!same(next.items, prev.items)) l.update(next.items);
      if (next.modelValue !== undefined && !same(next.modelValue, prev.modelValue)) {
        const items = typeof next.items === 'number' ? null : next.items || [];
        const n = items ? items.length : next.items;
        for (let i = 0; i < n; i++) if (same(vlKey(next, items ? items[i] : i, i), next.modelValue)) { quietly(l, () => l.select(i, { scroll: false })); break; }
      }
      return true;
    }
    return false;
  },
});

/**
 * <VirtualList v-model="picked" :items="riders" :row-height="56" :height="420" selectable @select="openRider">
 *   <template #item="{ item }"><RiderRow :rider="item" /></template>
 * </VirtualList>
 * Same as virtualList(el, options): only the rows in view are in the page. Draw rows with the #item slot
 * ({ item, index }) or with render(item, index) → trusted HTML / a Node. A new `items` is applied in place with
 * update(). v-model (or default-value): the key of the picked row (selectable); item-key: (item, index) → key
 * (vanilla `key`). ref → { update, scrollTo, select, refresh, range, count, el }.
 */
export const VirtualList = slotted('VirtualList', VirtualListInner, { ...VL_PROPS, ...modelProps() }, (p, slots) => ({
  props: { teleport: !!slots.item },
  draw: (k, s) => slots.item?.({ item: s.item, index: s.index }),
}), (p, inner, map) => {
  // rows measured as they show ('auto') are measured again once Vue has drawn their content
  watch(map, () => { if (p.rowHeight === 'auto') inner.value?.refresh?.(); }, { flush: 'post' });
});

/* ---------------- Timeline (bookings) ---------------- */

/**
 * <Timeline title="Fleet" :rows="bikes" :items="bookings" from="2026-12-01" :days="14" @change="(b) => saveBooking(b)" />
 * Same as timeline(el, options). A new `items` is applied in place (add / update / remove, so bars glide and grow);
 * nothing happens when it already matches what is on screen (e.g. after you store a drag from @change).
 * @change(item, before) · @open(item, bar) · @add({ row, start }) · @clash(item, other). ref → the handle (undo(), go()…).
 */
export const Timeline = mounted('Timeline', (el, o) => C.timeline(el, o), {
  props: {
    from: ANY, ...anyProps('rows', 'items', 'days', 'locale', 'title', 'today', 'minDays', 'dayWidth', 'rowHeight', 'labelWidth', 'sub', 'words'),
    edit: B, overlap: B, now: B, late: B, onChange: Function, onOpen: Function, onAdd: Function, onClash: Function,
  },
  update(tl, next, prev) {
    if (!changedOnly(next, prev, ['items'])) return false;
    const now = new Map(tl.items().map((x) => [String(x.id), x]));
    const want = next.items || [];
    const ids = new Set(want.map((x) => String(x.id)));
    now.forEach((x, id) => { if (!ids.has(id)) tl.remove(x.id); });
    want.forEach((x) => {
      const cur = now.get(String(x.id));
      if (!cur) { tl.add(x); return; }
      const patch = {};
      Object.keys(x).forEach((k) => {
        if (k === 'id') return;
        const a = x[k], b = cur[k];
        const differs = k === 'start' || k === 'end' ? String(a instanceof Date ? a.toISOString() : a) !== String(b) : !same(a, b);
        if (differs) patch[k] = a;
      });
      if (Object.keys(patch).length) tl.update(x.id, patch);
    });
    return true;
  },
});

/* ---------------- Calendar ---------------- */

const dayKey = (d) => { if (d == null || d === '') return null; if (d instanceof Date) return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; const [y, m, dd] = String(d).slice(0, 10).split('-').map(Number); return `${y}-${m - 1}-${dd}`; };
const monthKey = (d) => { const k = dayKey(d); return k && k.split('-').slice(0, 2).join('-'); };
/**
 * <Calendar v-model="day" v-model:month="month" :events="bookings" draggable @move="(ev, start, end) => move(ev.id, start, end)" />
 * Same as calendar(el, options). v-model (or default-value): the picked day, applied in place with select();
 * month (v-model:month): the month on show, applied with go(); a new `events` is applied with setEvents()
 * (skipped when it already matches, e.g. after storing a move).
 * @month(date, cal) · @day(date, events, cal) · @event(event, cal) · @move(event, start, end, cal) (return false to put it back).
 */
export const Calendar = mounted('Calendar', (el, o) => C.calendar(el, {
  ...without(o, ['defaultValue', 'onUpdate:month']), value: o.value ?? o.defaultValue ?? null,
  onMonth: (d, cal) => { o['onUpdate:month']?.(d); return o.onMonth?.(d, cal); },
}), {
  props: {
    ...anyProps('events', 'month', 'weekStart', 'locale', 'today', 'maxPerDay', 'size', 'label', 'words'), selectable: B, draggable: B,
    onMonth: Function, onEvent: Function, onMove: Function, 'onUpdate:month': Function,
  },
  model: { event: 'onDay' },
  update(cal, next, prev) {
    if (!changedOnly(next, prev, ['events', 'value', 'defaultValue', 'month'])) return false;
    if (!same(next.events, prev.events) && !same(next.events || [], cal.events)) cal.setEvents(next.events || []);
    if (!same(next.value, prev.value) && next.value !== undefined && dayKey(next.value) !== dayKey(cal.value)) cal.select(next.value);
    if (!same(next.month, prev.month) && next.month != null && monthKey(next.month) !== monthKey(cal.month)) cal.go(next.month);
    return true;
  },
});

/* ---------------- Swipe actions ---------------- */

const SWIPE_TONES = new Set(['good', 'bad', 'warn', 'accent', 'neutral']);
const swipeAct = (a) => h('button', {
  key: a.id, type: 'button', class: `gk-swp__act gk-swp__act--${SWIPE_TONES.has(a.tone) ? a.tone : 'neutral'}`,
  'data-act': a.id, 'data-remove': a.remove ? '' : undefined, tabindex: -1,
}, [h('span', { class: 'gk-swp__in' }, [iconNode(a.icon), h('span', { class: 'gk-swp__lb' }, a.label ?? a.id)])]);

/**
 * <SwipeItem :id="b.id" :end="[{ id: 'cancel', label: 'Cancel', icon: 'trash', tone: 'bad', remove: true }]">…your row…</SwipeItem>
 * Same markup as swipeItem({ body, start, end, id, look, label }); the default slot is the row. Put the rows in a
 * <SwipeActions>. start: actions shown when the row is pulled right, end: when pulled left (from the edge inward).
 */
export const SwipeItem = defineComponent({
  name: 'SwipeItem',
  props: { id: ANY, start: { type: Array, default: () => [] }, end: { type: Array, default: () => [] }, look: { type: String, default: 'both' }, label: String },
  setup(props, { slots }) {
    return () => h('div', {
      'data-id': props.id != null && props.id !== '' ? String(props.id) : undefined,
      class: ['gk-swp', (props.look === 'icons' || props.look === 'labels') && 'gk-swp--' + props.look],
    }, [
      h('div', { class: 'gk-swp__main', tabindex: 0, 'aria-label': props.label || undefined, 'aria-keyshortcuts': 'ArrowLeft ArrowRight' }, slots.default?.()),
      h('div', { class: 'gk-swp__acts gk-swp__acts--start' }, (props.start || []).map(swipeAct)),
      h('div', { class: 'gk-swp__acts gk-swp__acts--end' }, [...(props.end || [])].reverse().map(swipeAct)),
    ]);
  },
});

const SWIPE_OPTS = ['full', 'fullAt', 'single', 'haptic', 'keepRows'];
const SWIPE_FNS = ['onAction', 'onOpen', 'onClose'];
/**
 * <SwipeActions class="gk-card gk-card--flush" @action="(action, ctx) => …">
 *   <SwipeItem v-for="r in rows" :key="r.id" :id="r.id" :end="…">…</SwipeItem>
 * </SwipeActions>
 * Same as swipeActions(list, options) on the element it renders (`as` changes it, default div). A row whose action
 * has remove: true slides off and is hidden (Vue still owns it: drop it from your list when you are done, or call
 * ctx.undo() to bring it back). @action(action, ctx, sw) — ctx: { row, id, action, undo() }; return false to keep
 * the row. @open(row, side, sw) · @close(row, sw). ref → { open(row, side), close(row), peek(row, side), openRow, el }.
 */
export const SwipeActions = defineComponent({
  name: 'SwipeActions',
  props: { as: String, full: B, fullAt: Number, single: B, haptic: B, keepRows: { type: Boolean, default: true }, onAction: Function, onOpen: Function, onClose: Function },
  setup(props, { slots, expose }) {
    const el = ref(null);
    let sw = null;
    const plain = () => { const o = {}; SWIPE_OPTS.forEach((k) => { if (props[k] !== undefined) o[k] = props[k]; }); return o; };
    expose({
      open: (row, side) => sw?.open(row, side),
      close: (row) => sw?.close(row),
      peek: (row, side) => sw?.peek(row, side),
      get openRow() { return sw?.openRow ?? null; },
      get el() { return el.value; },
    });
    onMounted(() => {
      const live = plain();
      SWIPE_FNS.forEach((k) => { live[k] = (...a) => props[k]?.(...a); });
      sw = C.swipeActions(el.value, live);
      watch(plain, (o) => { if (sw) Object.keys(o).forEach((k) => { if (sw.opts[k] !== o[k]) sw.opts[k] = o[k]; }); });
    });
    onBeforeUnmount(() => { sw?.destroy(); sw = null; });
    return () => h(props.as || 'div', { ref: el }, slots.default?.());
  },
});

/* ---------------- Kanban ---------------- */

const KB_PROPS = { ...anyProps('columns', 'cards', 'render', 'canDrop', 'words'), strictLimit: B, onMove: Function, onOpen: Function, onAdd: Function };
const KanbanInner = mounted('Kanban', (el, o) => {
  const opts = without(o, ['report', 'teleport']);
  if (o.teleport) opts.render = (c) => `<div class="gk-kb__r" data-kb-r="${C.esc(String(c.id))}" style="display:contents"></div>`;
  const kb = C.kanban(el, opts);
  note(kb).scan = () => o.report?.(slotMap([...kb.el.querySelectorAll('[data-kb-r]')].map((x) => [x.dataset.kbR, x])));
  if (o.teleport) note(kb).scan();
  return kb;
}, {
  props: { ...KB_PROPS, teleport: B, report: Function },
  update(kb, next, prev) {
    if (!changedOnly(next, prev, ['cards'])) return false;
    const want = next.cards || [];
    const strip = (c) => { const { column, ...r } = c; return r; };
    const nowById = () => new Map(kb.cards().map((c) => [String(c.id), c]));
    let now = nowById();
    const ids = new Set(want.map((c) => String(c.id)));
    now.forEach((c, id) => { if (!ids.has(id)) kb.remove(c.id); });
    (next.columns || []).forEach((col) => {
      want.filter((c) => String(c.column) === String(col.id)).forEach((c, i) => {
        const had = now.get(String(c.id));
        if (!had) { kb.add(c, i); now = nowById(); return; }
        const fields = strip(c), was = strip(had);
        if (!same(fields, Object.fromEntries(Object.keys(fields).map((k) => [k, was[k]])))) kb.update(c.id, fields);
        const list = kb.cards().filter((x) => String(x.column) === String(col.id) && ids.has(String(x.id)));
        const at = list.findIndex((x) => String(x.id) === String(c.id));
        if (String(had.column) !== String(col.id) || at !== i) { kb.move(c.id, col.id, i); now = nowById(); }
      });
    });
    note(kb).scan?.();
    return true;
  },
});

/**
 * <Kanban :columns="[{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done', limit: 5 }]" :cards="tasks"
 *         @move="(card, { to, index }) => moveTask(card.id, to, index)">
 *   <template #card="{ card }"><TaskCard :task="card" /></template>
 * </Kanban>
 * Same as kanban(el, options). The #card slot ({ card }) draws each card (or leave it out for the built-in card:
 * tags, title, text; `meta` is trusted HTML). A new `cards` is applied in place: added cards grow in, removed ones
 * fold away, moved ones slide. @move(card, { from, to, index, fromIndex }, kb) (return false to put it back) ·
 * @open(card, el, kb) · @add(columnId, kb). ref → { cards(), add, update, remove, move, setCards, el }.
 */
export const Kanban = slotted('Kanban', KanbanInner, KB_PROPS, (p, slots, seen) => {
  // cards stay drawn while they fold away, after they left `cards`
  (p.cards || []).forEach((c) => seen.set(String(c.id), c));
  return {
    props: { teleport: !!slots.card },
    draw: (k) => { const c = seen.get(k); return c ? slots.card?.({ card: c }) : null; },
  };
}, () => new Map());

/* ---------------- Notifications ---------------- */

/**
 * <Notifications :items="notes" :height="420" @open="(n) => markRead(n.id)" @action="(n, id) => api.answer(n.id, id)" />
 * Same as notifications(el, options). A new `items` is applied in place: new ones slide in at the top, removed
 * ones fold away, changed ones are drawn again (read / unread lets the dot go). filter: 'all' | 'unread' in place.
 * @open(item, nf) · @action(item, actionId, nf) → Promise<string | false | void> · @dismiss(item, nf) · @change(unreadCount, nf).
 */
export const Notifications = mounted('Notifications', (el, o) => C.notifications(el, o), {
  props: {
    ...anyProps('items', 'filter', 'height', 'locale', 'when', 'emptyIcon', 'words'), group: B, header: B, tabs: B, markAll: B, dismissible: B, plain: B,
    onOpen: Function, onAction: Function, onDismiss: Function, onChange: Function,
  },
  update(nf, next, prev) {
    if (!changedOnly(next, prev, ['items', 'filter'])) return false;
    if (next.filter !== prev.filter && next.filter && nf.filter !== next.filter) nf.setFilter(next.filter);
    if (same(next.items, prev.items)) return true;
    const now = new Map(nf.items.map((x) => [x.id, x]));
    const want = next.items || [];
    const ids = new Set(want.map((x) => String(x.id)));
    now.forEach((x, id) => { if (!ids.has(id)) nf.remove(id); });
    const fresh = want.filter((x) => x.id == null || !now.has(String(x.id)));
    want.forEach((x) => {
      const cur = x.id != null && now.get(String(x.id)); if (!cur) return;
      const patch = {};
      Object.keys(x).forEach((k) => { if (k !== 'id' && k !== 'read' && !same(x[k], cur[k])) patch[k] = x[k]; });
      if (Object.keys(patch).length) nf.update(x.id, patch);
      if (!!x.read !== !!cur.read) nf.read(x.id, !!x.read);
    });
    if (fresh.length) nf.add(fresh);
    return true;
  },
});

/* ---------------- Activity ---------------- */

/**
 * <Activity :items="events" marks="auto" locale="th" />
 * Same as activity(el, options). Events newer than the ones on screen are added at the top with the push-down
 * motion; removed ones fold away; any other change sets the list again. ref → { items, add, remove, set, play(), el }.
 */
export const Activity = mounted('Activity', (el, o) => C.activity(el, o), {
  props: { ...anyProps('items', 'marks', 'max', 'locale', 'format', 'refresh', 'label', 'words'), intro: BS, latest: B },
  update(a, next, prev) {
    if (!changedOnly(next, prev, ['items'])) return false;
    const now = a.items, want = next.items || [];
    const nowIds = new Set(now.map((x) => x.id)), ids = new Set(want.map((x) => String(x.id)));
    if (want.some((x) => x.id == null)) { a.set(want); return true; }
    now.forEach((x) => { if (!ids.has(x.id)) a.remove(x.id); });
    const kept = want.filter((x) => nowIds.has(String(x.id)));
    const fresh = want.filter((x) => !nowIds.has(String(x.id)));
    const changed = kept.some((x) => { const c = now.find((y) => y.id === String(x.id)); return Object.keys(x).some((k) => k !== 'id' && !same(x[k], c[k])); });
    const topOnly = want.slice(0, fresh.length).every((x) => !nowIds.has(String(x.id)));
    if (changed || !topOnly) { a.set(want); return true; }
    if (fresh.length) a.add(fresh);
    return true;
  },
});

/* ---------------- Pagination ---------------- */

/**
 * <Pagination v-model="page" v-model:page-size="size" :total="240" />
 * Same as pagination(el, options). v-model (or default-value): the page (vanilla `page`), applied in place with go();
 * v-model:page-size follows the size list; a new `total` is applied with setTotal() (a page that no longer exists
 * is reported). @change(page, pageSize, p). ref → { page, pageSize, pages, total, go, next, prev, setTotal, el }.
 */
export const Pagination = mounted('Pagination', (el, o) => {
  let size = +o.pageSize || 10;
  const p = C.pagination(el, {
    ...without(o, ['value', 'defaultValue', 'onUpdate:pageSize']), page: o.value ?? o.defaultValue ?? o.page ?? 1,
    onChange: (page, sz, x) => {
      if (isQuiet(x)) return;
      if (sz !== size) { size = sz; o['onUpdate:pageSize']?.(sz); }
      o.onChange?.(page, sz, x);
    },
  });
  note(p);
  return p;
}, {
  props: {
    ...anyProps('total', 'pageSize', 'siblings', 'boundaries', 'sizes', 'look', 'compactAt', 'words'), info: B, compact: BS,
    'onUpdate:pageSize': Function,
  },
  model: { event: 'onChange' },
  update(p, next, prev) {
    if (!changedOnly(next, prev, ['value', 'defaultValue', 'total', 'pageSize'])) return false;
    if (!same(next.pageSize, prev.pageSize) && +next.pageSize !== p.pageSize) return false;
    if (next.total !== prev.total) p.setTotal(next.total);       // a page that no longer exists is reported
    if (next.value != null && next.value !== p.page) quietly(p, () => p.go(next.value));
    return true;
  },
});

/* ---------------- Breadcrumbs ---------------- */

/**
 * <Breadcrumbs :items="[{ label: 'Fleet', href: '/fleet' }, { label: 'Honda Click' }]"
 *              @navigate="(it, i, e) => { e.preventDefault(); router.push(it.href) }" />
 * Same as breadcrumbs(el, options). A new `items` is set in place like a route change (shared steps stay, new
 * ones slide in). @navigate(item, index, event). ref → { items, set(items), expand(), el }.
 */
export const Breadcrumbs = mounted('Breadcrumbs', (el, o) => C.breadcrumbs(el, o), {
  props: { ...anyProps('items', 'max', 'separator', 'size', 'words'), onNavigate: Function },
  update(bc, next, prev) {
    if (changedOnly(next, prev, ['items'])) { bc.set(next.items || []); return true; }
    return false;
  },
});

/* ---------------- Skeleton ---------------- */

const SK_PROPS = { ...anyProps('look', 'rows', 'lines', 'cols', 'label', 'words'), avatar: B, media: B, shimmer: B };
const SkeletonInner = mounted('Skeleton', (el, o) => {
  const sk = C.skeleton(el, without(o, ['report', 'loading']));
  o.report?.(slotMap(sk ? [['content', sk.content]] : []));
  if (sk && o.loading === false) sk.reveal(undefined, { stagger: false });
  return sk;
}, {
  props: { ...SK_PROPS, loading: B, report: Function },
  update(sk, next, prev) {
    if (!changedOnly(next, prev, ['loading'])) return false;
    if (next.loading === false) sk.reveal(); else sk.loading(true);
    return true;
  },
});

/**
 * <Skeleton look="list" :rows="4" :loading="!riders"><RiderList v-if="riders" :riders="riders" /></Skeleton>
 * Same as skeleton(el, options): grey placeholders in the shape of what is loading. The default slot is the real
 * content; when `loading` turns false the placeholders fade row by row while the content rises into place
 * (and back with true). ref → { busy, reveal(), loading(on), content, el }.
 */
export const Skeleton = slotted('Skeleton', SkeletonInner, { ...SK_PROPS, loading: { type: Boolean, default: true } }, (p, slots) => ({
  props: { loading: p.loading !== false },
  draw: () => slots.default?.() ?? null,
}));

/* ---------------- Alert ---------------- */

const AL_PROPS = { ...anyProps('tone', 'title', 'icon', 'look', 'actions', 'words'), dismissible: B, open: B, onClose: Function, 'onUpdate:open': Function };
const AlertInner = mounted('Alert', (el, o) => {
  const box = document.createElement('div');
  box.className = 'gk-al__node'; box.style.display = 'contents';
  let a = null;
  a = C.alert(el, {
    ...without(o, ['report', 'hasBody', 'onUpdate:open']), body: o.hasBody ? box : '',
    onClose: (x) => {
      const n = note(x);
      if (n.byProp) { n.byProp = false; return; }      // closed because the app set open to false
      o['onUpdate:open']?.(false); o.onClose?.(x);
    },
  });
  note(a).box = box;
  o.report?.(slotMap([['body', box]]));
  return a;
}, {
  props: { ...AL_PROPS, hasBody: B, report: Function },
  update(a, next, prev) {
    if (!changedOnly(next, prev, ['tone', 'title', 'icon', 'actions', 'open', 'hasBody'])) return false;
    const patch = {};
    ['tone', 'icon', 'actions'].forEach((k) => { if (!same(next[k], prev[k])) patch[k] = next[k]; });
    if (next.title !== prev.title) patch.title = next.title ?? '';
    if (next.hasBody !== prev.hasBody) patch.body = next.hasBody ? note(a).box : '';
    if (Object.keys(patch).length) a.update(patch);
    if (next.open !== prev.open) {
      if (next.open === false) { if (a.open) { note(a).byProp = true; a.close(); } }
      else if (!a.open) a.show();
    }
    return true;
  },
});

/**
 * <Alert v-model:open="show" tone="bad" title="Couldn't save the booking" dismissible
 *        :actions="[{ label: 'Try again', primary: true, run: () => save() }]">The bike is already booked on those days.</Alert>
 * Same as alert(el, options); the default slot is the message (vanilla `body`). tone, title, icon and actions change
 * in place with update() (colours cross-fade, the icon spins, the text slides). open: false folds it away, true grows
 * it back. Closing from inside (✕ or Esc) sets v-model:open to false, then calls @close(a).
 * ref → { open, tone, update, close, show, shake, el }.
 */
export const Alert = slotted('Alert', AlertInner, AL_PROPS, (p, slots) => {
  const body = slots.default?.();
  const hasBody = flatNodes(body).length > 0;
  return { props: { hasBody }, draw: () => (hasBody ? body : null) };
});

/* ---------------- Chat ---------------- */

/**
 * <Chat me="me" :people="people" :messages="messages" :on-send="(text) => api.send(text)" :typing="othersTyping ? ['pim'] : false" />
 * Same as chat(el, options). Messages you send appear at once ("Sending…", then a tick when on-send's promise
 * settles; resolve to { id } so a later `messages` with that id does not show it twice). A new `messages` is
 * applied in place: new ids pop in, a changed status redraws its ticks; if earlier ids are gone (another
 * conversation) the list is drawn again. Template ref → { add, set, status, send, typing, messages, scrollToEnd, focus, el }.
 */
export const Chat = mounted('Chat', (el, o) => {
  const c = C.chat(el, without(o, ['typing']));
  if (o.typing) c.typing(o.typing);
  return c;
}, {
  props: { ...anyProps('me', 'people', 'messages', 'onSend', 'time', 'words', 'typing'), composer: B, avatars: B },
  update(c, next, prev) {
    if (!changedOnly(next, prev, ['messages', 'typing'])) return false;
    if (!same(next.typing, prev.typing)) c.typing(next.typing || false);
    if (same(next.messages, prev.messages)) return true;
    const want = next.messages || [], had = prev.messages || [];
    const wantIds = new Set(want.map((m) => String(m.id)));
    if (had.some((m) => m.id != null && !wantIds.has(String(m.id)))) { c.set(want); return true; }
    const now = new Map(c.messages.map((m) => [String(m.id), m]));
    want.forEach((m) => {
      const cur = m.id != null && now.get(String(m.id));
      if (!cur) c.add(m);
      else if (m.status && m.status !== cur.status) c.status(m.id, m.status);
    });
    return true;
  },
});

/* ---------------- Countdown ---------------- */

/**
 * <Countdown :to="booking.returnAt" @end="late = true" />
 * Same as countdown(el, options): each digit drops in like a station board; warm in the last `urgent` seconds.
 * A new `to` restarts it in place. Template ref → { left, ended, set(to), stop(), start(), el }.
 */
export const Countdown = mounted('Countdown', (el, o) => C.countdown(el, o), {
  props: { ...anyProps('to', 'units', 'labels', 'look', 'size', 'urgent', 'words'), hideZero: B, onEnd: Function, onTick: Function },
  update(cd, next, prev) {
    if (!changedOnly(next, prev, ['to'])) return false;
    cd.set(next.to);
    return true;
  },
});

/* ---------------- CompareTable ---------------- */

/**
 * <CompareTable v-model="plan" :plans="plans" :features="features" highlight="plus" @select="(p) => checkout(p)" />
 * Same as compareTable(el, options): a band glides to the column you point at, ticks draw in, one plan at a time
 * on narrow screens. v-model is the chosen plan's id (follows @select). Template ref → { value, select(id), el }.
 */
export const CompareTable = mounted('CompareTable', (el, o) => C.compareTable(el, without({ ...o, value: o.value ?? o.defaultValue ?? null }, ['defaultValue'])), {
  props: { ...anyProps('plans', 'features', 'highlight', 'narrow', 'words'), onSelect: Function },
  model: { event: 'onSelect', arg: (plan) => plan?.id ?? null },
  update(t, next, prev) {
    if (!changedOnly(next, prev, ['value', 'defaultValue'])) return false;
    if (next.value != null && String(next.value) !== String(t.value)) t.select(next.value);
    return true;
  },
});
