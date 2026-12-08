/* Data display from @gecko-ui-kit/components as Vue components: Accordion, Carousel, BeforeAfter, Tree,
   DataGrid, VirtualList, Timeline, Calendar, SwipeItem + SwipeActions, Kanban, Notifications, Activity,
   Pagination, Breadcrumbs, Skeleton, Alert, Chat, Countdown, CompareTable, and the marketplace pieces Checklist,
   Gantt, PriceSummary, ReviewSummary, ListingCard, ListingGrid, SellerBadge, AdSlot, and the progress pieces Tracker,
   SegProgress, Completeness, GoalBar, UploadQueue, UsageBar, TimeLeft, and more marketplace pieces BookBar,
   BookingRequest, CompareTray, SavedSearch, OfferBox, SlotBid.
   ListingCard and SellerBadge are markup pieces: Vue draws the builder's HTML (so it renders on the server) and the
   vanilla code wires it after mount.
   Most are mounted pieces: the vanilla code builds and animates them inside one element. Where the content is
   the app's own (accordion panels, slides, pictures, kanban cards, list rows, the alert message, what a
   skeleton covers) it comes from your slots and is drawn by Vue with <Teleport> into the elements the vanilla
   piece made (only in the browser, after mount, so the server HTML and hydration always match).
   Data changes (rows, events, cards, items…) are applied in place with the piece's own methods, so its
   motion plays (a new card grows in, a removed one folds away) instead of the whole thing being drawn again. */
import { defineComponent, ref, shallowRef, watch, onMounted, onUpdated, onBeforeUnmount, Teleport, Fragment, Comment, Text, isVNode } from 'vue';
import * as C from '@gecko-ui-kit/components';
import { h, B, ANY, anyProps, iconNode, mounted, changedOnly, same, snap, modelProps, withDefault } from './core.js';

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

/* ---------------- marketplace pieces ---------------- */

/* Changed options applied in place: the v-model value (option `key`) with put(handle, value) when it differs from
   what the piece holds, every other changed option with handle.update({ …changed }). A prop that was taken away
   (or one not in `only`, when given) mounts the piece again. */
const valueOr = (key, put, only) => (hd, next, prev) => {
  const ks = [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => k !== 'defaultValue' && !same(next[k], prev[k]));
  if (ks.some((k) => next[k] === undefined || (only && k !== key && !only.includes(k)))) return false;
  const patch = Object.fromEntries(ks.filter((k) => k !== key).map((k) => [k, next[k]]));
  if (Object.keys(patch).length) hd.update(patch);
  if (key && ks.includes(key)) put(hd, next[key]);
  return true;
};

/**
 * <Checklist v-model="task.subtasks" title="Before handover" celebrate="confetti" />
 * Same as checklist(el, options): ticks draw a strike-through, the progress bar and count roll, drag or Alt + arrows
 * to reorder, add / edit / delete in place. v-model = the items [{ id, text, done }]; a new value with the same ids
 * in the same order updates ticks and words in place (with motion), otherwise it redraws. Other props: update().
 * @change(items, cl). Template ref → { items, add(text), set, toggle(id, done?), remove(id), update, el }.
 */
export const Checklist = mounted('Checklist', withDefault(C.checklist, 'items'), {
  props: { ...anyProps('title', 'celebrate', 'words'), hideDone: B, add: B, edit: B, remove: B, sort: B, readOnly: B, onChange: Function },
  model: { key: 'items', event: 'onChange' },
  update: valueOr('items', (cl, v) => { if (!same(v ?? [], cl.items)) cl.set(v ?? []); }),
});

/**
 * <Gantt v-model="tasks" :today="'2026-12-08'" on-conflict="push" @open="(task) => openTask(task.id)" />
 * Same as gantt(el, options): bars against days with progress, milestones, groups, a today line and finish → start
 * arrows; drag or stretch a bar (it snaps to days). v-model = the tasks [{ id, name, start, end, progress, deps,
 * group, who, color, milestone }] ('YYYY-MM-DD', end inclusive); a new value glides the bars that are still there.
 * Other props: update() (keeps the scroll). @change(tasks, changed, gt), @open(task, bar, gt), sub(task, days) → text.
 * Template ref → { tasks, from, to, set, update, scrollTo(date, smooth), el }.
 */
export const Gantt = mounted('Gantt', withDefault(C.gantt, 'tasks'), {
  props: { ...anyProps('from', 'to', 'dayWidth', 'labelWidth', 'onConflict', 'today', 'locale', 'sub', 'words'), readOnly: B, groups: B, links: B, scrollToToday: B, onChange: Function, onOpen: Function },
  model: { key: 'tasks', event: 'onChange' },
  update: valueOr('tasks', (gt, v) => { if (!same(v ?? [], gt.tasks)) gt.set(v ?? []); }),
});

/**
 * <PriceSummary :rate="bike.price" :units="days" :extras="extras" toggle-extras :deposit="3000" :format="baht" />
 * Same as priceSummary(el, options): rate × units, extras, discount, fee, deposit and total. A changed prop goes
 * through update(), so the amounts roll and lines grow in or fold away. @change({ total, lines, extras, discount }, ps)
 * when the person ticks an extra or applies a coupon (coupon(code) → discount | null | Promise shows the field).
 * Template ref → { total, lines, extras, update, toggle(id, on?), el }.
 */
export const PriceSummary = mounted('PriceSummary', (el, o) => C.priceSummary(el, o), {
  props: { ...anyProps('rate', 'units', 'extras', 'discount', 'fee', 'deposit', 'depositMode', 'coupon', 'format', 'round', 'title', 'words'), toggleExtras: B, saving: B, onChange: Function },
  update: valueOr(null, null),
});

/**
 * <ReviewSummary v-model="stars" :counts="{ 5: 120, 4: 31, 3: 6, 2: 1, 1: 2 }" :aspects="[{ label: 'Cleanliness', score: 4.9 }]" />
 * Same as reviewSummary(el, options): the big average with stars filled to the fraction, five bars that grow in
 * when seen and filter by stars when tapped, sub-score meters. v-model = the star filter (1–5, null = all), from
 * @filter(stars, rs); a new value is applied with setFilter(). New numbers glide with update().
 * Template ref → { filter, average, total, setFilter, update, el }.
 */
export const ReviewSummary = mounted('ReviewSummary', withDefault(C.reviewSummary, 'filter'), {
  props: { ...anyProps('counts', 'reviews', 'average', 'aspects', 'aspectMax', 'barText', 'locale', 'words'), filterable: B, onFilter: Function },
  model: { key: 'filter', event: 'onFilter' },
  update: valueOr('filter', (rs, v) => { const n = v == null ? null : +v; if (n !== rs.filter) rs.setFilter(n); }),
});

/* --- markup pieces drawn from a vanilla builder --- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"' };
const unesc = (s) => s.replace(/&(amp|lt|gt|quot|#\d+);/g, (m, k) => (k[0] === '#' ? String.fromCharCode(+k.slice(1)) : ENT[k]));
/** A builder's HTML as { tag, attrs, inner }: Vue draws the outer element itself (its attributes as props) and the rest
    as innerHTML, so the server HTML is exactly the builder's. */
const outer = (html) => {
  const m = /^<([a-z][\w-]*)([^>]*)>/i.exec(html);
  const attrs = {};
  for (const [, k, v] of m[2].matchAll(/([^\s=]+)(?:="([^"]*)")?/g)) attrs[k] = v == null ? '' : unesc(v);
  return { tag: m[1], attrs, inner: html.slice(m[0].length, html.lastIndexOf(`</${m[1]}>`)) };
};
const isThenable = (r) => !!r && typeof r.then === 'function';
/* After a promise from a callback fails, the vanilla piece switches back: tell v-model about it too. */
const onFail = (r, fn) => { if (isThenable(r)) Promise.resolve(r).catch(() => Promise.resolve().then(fn)); };

/**
 * A markup piece: build(options) → HTML, bind(el, props, handleRef) → handle.
 * states: { prop: { read(handle), write(handle, on) } } — values the vanilla code changes itself later (saved,
 * following, promoted). They are drawn from the first value and then only go through write(), so Vue never redraws
 * them. Any other prop draws the HTML again (a new element, keyed by that HTML) and binds it again.
 * restore(handle, el, states): after Vue patched the same element (e.g. a new class), put back what it may have reset.
 */
function markupPiece(name, { build, bind, props: decl, states, restore }) {
  const own = Object.keys(decl).filter((k) => !/^on[A-Z]/.test(k) && !(k in states));
  return defineComponent({
    name,
    props: decl,
    setup(props, { expose }) {
      const el = ref(null), cur = { value: null };
      expose(forward(cur));
      const applied = {};
      let s = null;
      const view = () => {
        const o = {};
        for (const k of own) { const v = snap(props[k]); if (v !== undefined) o[k] = v; }
        const shape = build({ ...o, ...Object.fromEntries(Object.keys(states).map((k) => [k, false])) });   // the HTML without the states
        if (s && s.shape === shape) return s;
        const x = cur.value;
        const st = Object.fromEntries(Object.keys(states).map((k) => [k, x ? states[k].read(x) : !!props[k]]));
        return (s = { shape, st, ...outer(build({ ...o, ...st })) });
      };
      const apply = () => {
        const x = cur.value; if (!x) return;
        for (const k in states) {
          if (props[k] !== undefined && states[k].read(x) !== !!props[k]) states[k].write(x, !!props[k]);
          applied[k] = states[k].read(x);
        }
      };
      const wire = () => { cur.value = bind(el.value, props, cur); apply(); };
      const unwire = () => { const x = cur.value; cur.value = null; x?.destroy(); };
      onMounted(() => {
        wire();
        watch(() => Object.keys(states).map((k) => props[k]), apply, { flush: 'post' });
      });
      onUpdated(() => {
        const x = cur.value; if (!x) return;
        if (x.el !== el.value) { unwire(); wire(); }     // drawn again (other props changed): bind the new element
        else restore?.(x, el.value, applied);
      });
      onBeforeUnmount(unwire);
      return () => {
        const v = view();
        return h(v.tag, { ...v.attrs, key: v.shape, ref: el, innerHTML: v.inner });
      };
    },
  });
}

/**
 * <ListingCard v-bind="bike" v-model:saved="bike.saved" :href="`/bikes/${bike.id}`" :format="baht" @save="(on, id) => api.save(id, on)" />
 * Same as listingCard() + bindListing(): swipeable photos, price per unit, stars, place, a save heart, Promoted /
 * Instant book tags; the whole card is one link. Drawn on the server; wired after mount.
 * v-model:saved = the heart (@save(saved, id, card) may return a promise: if it fails the heart and v-model go back).
 * promoted: true / false adds or takes away the Promoted tag with a shine. Any other prop draws the card again.
 * @open(id, event, card) (call event.preventDefault() to route yourself), @photo(index, card).
 * Template ref → { id, saved, setSaved, promoted, setPromoted, index, go, next, prev, el }.
 */
export const ListingCard = markupPiece('ListingCard', {
  build: C.listingCard,
  props: {
    ...anyProps('id', 'href', 'title', 'photos', 'price', 'unit', 'rating', 'reviews', 'location', 'distance', 'badges', 'layout', 'heading', 'ratio', 'format', 'words'),
    saved: B, promoted: B, onSave: Function, onOpen: Function, onPhoto: Function, 'onUpdate:saved': Function,
  },
  states: {
    saved: { read: (x) => x.saved, write: (x, on) => x.setSaved(on, { silent: true }) },
    promoted: { read: (x) => x.promoted, write: (x, on) => x.setPromoted(on) },
  },
  restore: (x, el, st) => el.classList.toggle('gk-lst--promoted', !!st.promoted),
  bind: (el, props, cur) => C.bindListing(el, {
    words: snap(props.words),
    onSave: (on, id, x) => {
      props['onUpdate:saved']?.(on);
      const r = props.onSave?.(on, id, x);
      onFail(r, () => { if (cur.value === x && x.saved !== on) props['onUpdate:saved']?.(x.saved); });
      return r;
    },
    onOpen: (id, e, x) => props.onOpen?.(id, e, x),
    onPhoto: (i, x) => props.onPhoto?.(i, x),
  }),
});

/**
 * <ListingGrid :items="results" :load="(page) => api.search(query, page)" :card="{ format: baht }" :load-ad="(n) => ads.next(n)" />
 * Same as listingGrid(el, options): listing cards with an infeed ad every few cards, more pages loaded near the end
 * behind skeleton cards, new cards rising in. A new `items` starts again from it (reset(), for a new search);
 * layout, min, card and words change in place; other props mount it again. @save(saved, id, item),
 * @open(id, event, item), @load(items, page), @ad-impression(info), @ad-click(info). render(item, i) → HTML string
 * is for your own card markup. Template ref → { items, page, loading, done, cards, ads, more(), append(items), reset(items?), el }.
 */
export const ListingGrid = mounted('ListingGrid', (el, o) => C.listingGrid(el, o), {
  props: {
    ...anyProps('items', 'load', 'margin', 'skeletons', 'layout', 'min', 'card', 'render', 'loadAd', 'adFirst', 'adEvery', 'ad', 'words'),
    auto: B, onSave: Function, onOpen: Function, onLoad: Function, onAdImpression: Function, onAdClick: Function,
  },
  update: valueOr('items', (lg, v) => lg.reset(v ?? []), ['layout', 'min', 'card', 'words']),
});

/**
 * <SellerBadge :name="owner.name" :photo="owner.photo" verified level="top" :rating="4.9" :reviews="128" :rentals="312"
 *              :reply="45" :since="2021" layout="card" v-model:following="follows" @contact="openChat" />
 * Same as sellerBadge() + bindSeller(): photo or initials, name, a Verified seal, a "Top lender" tag, rating, rentals,
 * reply time; 'row' or 'card' (Contact + Follow). Drawn on the server; when it first comes into view the seal draws
 * itself and the numbers count up. v-model:following = the Follow heart (@follow(on, badge) may return a promise: if
 * it fails both go back). @contact(badge), @action(id, badge). Any other prop draws it again.
 * Template ref → { following, setFollowing(on), el }.
 */
export const SellerBadge = markupPiece('SellerBadge', {
  build: C.sellerBadge,
  props: {
    ...anyProps('name', 'photo', 'initials', 'tone', 'href', 'level', 'location', 'rating', 'reviews', 'rentals', 'reply', 'since', 'layout', 'actions', 'words'),
    verified: B, following: B, onContact: Function, onFollow: Function, onAction: Function, 'onUpdate:following': Function,
  },
  states: { following: { read: (x) => x.following, write: (x, on) => x.setFollowing(on) } },
  bind: (el, props, cur) => C.bindSeller(el, {
    onContact: (x) => props.onContact?.(x),
    onAction: (id, x) => props.onAction?.(id, x),
    onFollow: (on, x) => {
      props['onUpdate:following']?.(on);
      const r = props.onFollow?.(on, x);
      onFail(r, () => { if (cur.value === x && x.following !== on) props['onUpdate:following']?.(x.following); });
      return r;
    },
  }),
});

/**
 * <AdSlot size="leaderboard" :load="(info) => ads.fetch('home-top', info)" :fallback="{ href: '/advertise', text: 'Advertise here' }"
 *         @impression="(info) => ads.seen(info)" />
 * Same as adSlot(el, options): keeps its size from the start, loads when scrolled near (behind a shimmer), shows the
 * creative ({ html } or { image, href, title, text, brand, cta }), a house ad or folds away, and reports viewable
 * impressions (≥ 50 % for 1 s) and clicks. A new size, label or words redraws and asks again (update()); a new
 * load / fallback is kept for the next reload(). @impression(info), @click(info), @load(info), @error(err).
 * Template ref → { loaded, state, creative, reload(), update, el }.
 */
export const AdSlot = mounted('AdSlot', (el, o) => C.adSlot(el, o), {
  props: { ...anyProps('size', 'load', 'fallback', 'margin', 'label', 'target', 'index', 'words'), lazy: B, onImpression: Function, onClick: Function, onLoad: Function, onError: Function },
  update: valueOr(null, null, ['size', 'label', 'words', 'fallback', 'target', 'index']),
});

/* ---------------- progress pieces ---------------- */

/** The option keys that changed between two option objects (defaultValue left out: it only counts at mount). */
const changedKeys = (next, prev) => [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => k !== 'defaultValue' && !same(next[k], prev[k]));

/**
 * <Tracker v-model="booking.stage" :stages="[{ id: 'booked', label: 'Booked', time: 'Mon 10:00' }, { id: 'out', label: 'Picked up' },
 *          { id: 'use', label: 'In use', expected: 'Fri 18:00' }, { id: 'back', label: 'Returned' }]" />
 * Same as tracker(el, options): stages behind are ticked, the current one breathes, a new value fills the line and the
 * dot travels there. A stage can carry time, sub, expected and flag ('warn' | 'bad') + note. Row on wide boxes, list on
 * narrow ones (direction 'auto' | 'horizontal' | 'vertical', min-stage). v-model = the current stage id (default: the
 * first); ref.next() / ref.prev() move it and emit @change(id, stage). New stages, words or size draw it again in place,
 * keeping the stage. Template ref → { value, index, stage, set(id), next(), prev(), update, el }.
 */
export const Tracker = mounted('Tracker', withDefault(C.tracker), {
  props: { ...anyProps('stages', 'direction', 'minStage', 'size', 'words'), finish: B, onChange: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (tr, v) => { if (v != null && String(v) !== String(tr.value)) tr.set(v); }),
});

/**
 * <SegProgress v-model="step" :steps="['Bike', 'Dates', 'Extras', 'Pay']" jump />
 * <SegProgress v-model="story" :count="5" :duration="5" look="media" :playing="!paused" @end="next" />
 * Same as segProgress(el, options): a row of short bars like a story's, "Step 2 of 4" above them. v-model = the step
 * index (0-based); `fraction` fills the current bar part way (0–1, when duration is 0). duration > 0: each bar fills
 * by itself and the next one starts (@step(index), @change({ index, fraction })), then @end. playing: true / false plays
 * or pauses it (it starts with autoplay). jump: tap a bar or use the arrow keys. Other props: update() in place.
 * Template ref → { value, index, playing, ended, set, next(), prev(), play(), pause(), update, el }.
 */
export const SegProgress = mounted('SegProgress', (el, o) => {
  const { value, defaultValue, fraction, playing, ...rest } = o;
  const index = +(value ?? defaultValue ?? 0) || 0;
  return C.segProgress(el, { ...rest, ...(playing !== undefined ? { autoplay: playing } : null), value: fraction != null ? { index, fraction: +fraction || 0 } : index });
}, {
  props: {
    ...anyProps('count', 'steps', 'duration', 'fraction', 'toggle', 'look', 'size', 'words'),
    autoplay: B, loop: B, jump: B, label: B, playing: B, onStep: Function, onEnd: Function, onChange: Function,
  },
  model: { event: 'onChange', arg: (v) => (v && typeof v === 'object' ? v.index : v) },
  update(sp, next, prev) {
    const ks = changedKeys(next, prev);
    if (ks.some((k) => next[k] === undefined && k !== 'fraction' && k !== 'playing' && k !== 'value')) return false;
    const patch = {};
    ks.forEach((k) => { if (k !== 'value' && k !== 'fraction' && k !== 'playing') patch[k] = next[k]; });
    if (Object.keys(patch).length) sp.update(patch);
    if (ks.includes('value') || ks.includes('fraction')) {
      const index = next.value !== undefined ? Math.round(+next.value || 0) : sp.index;
      // the value the parent got from @change comes back: nothing to do (the timer keeps running)
      if (index !== sp.index || (ks.includes('fraction') && next.fraction != null)) sp.set(next.fraction != null ? { index, fraction: +next.fraction || 0 } : index);
    }
    if (ks.includes('playing') && next.playing !== undefined && next.playing !== sp.playing) { if (next.playing) sp.play(); else sp.pause(); }
    return true;
  },
});

const doneFlags = (items) => (items || []).map((it) => ({ ...it, done: !!it.done }));
/**
 * <Completeness v-model="profile.steps" title="Your profile" @pick="(item) => openForm(item.id)" />
 * Same as completeness(el, options): a ring that counts to the share done, weighted items (done ones ticked and struck,
 * missing ones are buttons → @pick(item, cp)), a "next best thing" hint, confetti and a fold to a "Complete" badge at 100%.
 * v-model = the items [{ id, label, weight, done, sub }]; a new value ticks the changed rows in place (new or removed
 * ids draw it again). ref.complete(id) ticks one and emits @change(items). @complete(cp) at 100%.
 * Other props: title, size, hint, celebrate, fold, fold-delay, words (update() in place).
 * Template ref → { value, percent, folded, set, complete(id), fold(on), update, el }.
 */
export const Completeness = mounted('Completeness', withDefault(C.completeness, 'items'), {
  props: { ...anyProps('title', 'size', 'foldDelay', 'words'), hint: B, celebrate: B, fold: B, onPick: Function, onComplete: Function, onChange: Function },
  model: { key: 'items', event: 'onChange' },
  update: valueOr('items', (cp, v) => { if (!same(doneFlags(v), cp.value)) cp.set(v ?? []); }),
});

/**
 * <GoalBar :value="sales" :target="60000" :milestones="[{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }]"
 *          :expected="30000" :format="baht" title="December sales" @reach="party" />
 * Same as goalBar(el, options): the amount counts up while the bar fills; milestone markers light up as the fill passes
 * them; past the target the scale grows. mode 'goal' (reaching it is good: green + confetti) or 'budget' (amber from
 * warn-at, red past 100 %). `value` is shown, not edited (no v-model): a new value counts and fills to it and fires
 * @milestone(m) / @reach(value) / @over(value) when it crosses them going up. Other props: update() in place.
 * Template ref → { value, set(n, { silent }), update, el }.
 */
export const GoalBar = mounted('GoalBar', (el, o) => C.goalBar(el, o), {
  props: {
    ...anyProps('value', 'target', 'mode', 'warnAt', 'milestones', 'expected', 'format', 'title', 'words'), showTarget: B, celebrate: B,
    onReach: Function, onOver: Function, onMilestone: Function, onChange: Function,
  },
  update: valueOr('value', (gb, v) => { gb.set(+v || 0); }),
});

/**
 * <UploadQueue ref="queue" :upload="(file, { progress, signal }) => api.upload(file, { onProgress: progress, signal })"
 *              @change="(items) => (files = items)" @done="toast('All uploaded')" />
 * …  queue.value.add(input.files)
 * Same as uploadQueue(el, options): one panel that runs many uploads a few at a time, with a total bar, speed, time
 * left, pause / resume / retry / remove per row, and done rows folding into a "5 done" group. It is not a drop zone:
 * give it files through the template ref's add(files). Its items are read-only, so there is no v-model:
 * @change(items, q) reports them (added, removed or a new status), @progress(items, totals, q) while bytes move,
 * @done(items, q) when nothing is left to run, @error(item, err, q). `items` only gives the first list (at mount).
 * upload(file, { progress, signal, id, resumeFrom, attempt }) → promise (the latest function is always used).
 * collapsed folds the list in place; parallel, fold, fold-delay, format, words: update().
 * Template ref → { value, items, busy, add, pause(id), resume(id), retry(id), remove(id), pauseAll, resumeAll, cancelAll,
 * clearDone, progress(id, f), done(id), fail(id, msg), collapse(on), update, el }.
 */
export const UploadQueue = mounted('UploadQueue', (el, o) => C.uploadQueue(el, o), {
  props: {
    ...anyProps('upload', 'items', 'parallel', 'foldDelay', 'format', 'words'), fold: B, collapsed: B,
    onChange: Function, onProgress: Function, onDone: Function, onError: Function,
  },
  update(q, next, prev) {
    const ks = changedKeys(next, prev).filter((k) => k !== 'items');   // items: only the first list
    if (ks.some((k) => next[k] === undefined)) return false;
    const patch = {};
    ks.forEach((k) => { if (k === 'collapsed') q.collapse(!!next.collapsed); else patch[k] = next[k]; });
    if (Object.keys(patch).length) q.update(patch);
    return true;
  },
});

/**
 * <UsageBar :parts="[{ id: 'photos', label: 'Photos', value: 4.2e9 }, { id: 'docs', label: 'Documents', value: 1.1e9 }]"
 *           :total="15e9" title="Storage" @select="(part) => openFolder(part.id)" />
 * Same as usageBar(el, options): one bar of coloured parts with a legend and "x of y used · z left"; parts grow in
 * the first time it is on screen, warm near the limit (warn-at), red over it. `parts` is shown, not edited (no v-model):
 * a new array glides every part to its size (set()). Other props (total, warn-at, format, title, size, legend,
 * summary, percent, words) go through update(). @select(part, u) makes the legend items buttons.
 * Template ref → { value, used, state, set(parts), update, highlight(id), el }.
 */
export const UsageBar = mounted('UsageBar', (el, o) => C.usageBar(el, o), {
  props: { ...anyProps('parts', 'total', 'warnAt', 'format', 'title', 'size', 'words'), legend: B, summary: B, percent: B, onSelect: Function },
  update(u, next, prev) {
    const ks = changedKeys(next, prev);
    if (ks.some((k) => next[k] === undefined && k !== 'parts')) return false;
    if (ks.length === 1 && ks[0] === 'parts') { u.set(next.parts ?? []); return true; }
    const patch = Object.fromEntries(ks.map((k) => [k, k === 'parts' ? next.parts ?? [] : next[k]]));
    u.update(patch);
    return true;
  },
});

/**
 * <TimeLeft :start="booking.pickupAt" :end="booking.returnAt" :warn-at="30 * 60e3" @warn="remind" @end="markLate" />
 * Same as timeLeft(el, options): a ring that empties as the time runs out, the time left in the middle ("2d 4h",
 * "2h 15m", "14:59"), "Until 18:00" under it; warm near the end (warn-at: a share of the span, or ms when above 1),
 * then it counts the overtime up on a red ring (overtime: false stops at "Time's up"). Display only: a new end
 * (extend a rental) sweeps the ring back; every prop goes through update(). now: a function, or a moment (ms / Date)
 * the clock runs on from (tests, demos). @warn(tl), @end(tl), @overtime(msLate, tl) once a minute, @tick(msLeft, tl).
 * Template ref → { left, state, fraction, label, update, start(), stop(), el }.
 */
export const TimeLeft = mounted('TimeLeft', (el, o) => C.timeLeft(el, o), {
  props: {
    ...anyProps('start', 'end', 'now', 'warnAt', 'size', 'label', 'locale', 'timeFormat', 'words'), overtime: B,
    onWarn: Function, onEnd: Function, onOvertime: Function, onTick: Function,
  },
  update: valueOr(null, null),
});

/* ---------------- marketplace, part 2: BookBar, BookingRequest, CompareTray, SavedSearch, OfferBox, SlotBid ---------------- */

/** A ref ({ value } from vue, { current }) given where the vanilla piece wants an element or a selector. */
const deref = (x) => (x && typeof x === 'object' && !(typeof Element !== 'undefined' && x instanceof Element)
  ? ('current' in x ? x.current : '__v_isRef' in x || 'value' in x ? x.value : x) : x);

/**
 * <BookBar :price="250" :dates="{ start, end }" :total="1000" :watch="bookingBox" @book="book" />
 * Same as bookBar(el, options): the bar fixed to the bottom of a phone screen with the price, the dates (or "Add
 * dates") and "Book · ฿1,000". watch: the booking box (a template ref, an element or a selector); the bar rises while
 * it is out of sight. below: only under this width (768; 0 = always). open: show / hide it when there is no watch.
 * Props are applied in place (amounts roll, dates slide in). @book may return a promise (busy, then a tick or a
 * shake). @dates, @show, @hide. Template ref → { shown, show(), hide(), update, el }.
 */
export const BookBar = mounted('BookBar', (el, o) => C.bookBar(el, o), {
  props: { ...anyProps('price', 'unit', 'was', 'dates', 'count', 'total', 'note', 'cta', 'watch', 'root', 'below', 'format', 'locale', 'words'), fixed: B, open: B,
    onBook: Function, onDates: Function, onShow: Function, onHide: Function },
  options: (o) => ({ ...o, watch: deref(o.watch), root: deref(o.root) }),
  update: valueOr(null, null),
});

/**
 * <BookingRequest v-model="req.status" :renter="req.renter" :listing="bike" :dates="{ start, end }" :total="1000"
 *   :earn="900" :sent-at="req.createdAt" :expires-at="req.dueAt" @accept="accept" @decline="(reason) => decline(reason)" />
 * Same as bookingRequest(el, options): the owner's card with a bar draining to the answer-by time; Accept → a green
 * band and a tick, Decline → reason chips. v-model = the status: 'pending' | 'accepted' | 'declined' |
 * 'expired'; a new status shows that answer in place. @accept / @decline(reason) may return a promise; @change(status),
 * @expire, @message (shows a Message button). Template ref → { status, reason, set(status), update, el }.
 */
export const BookingRequest = mounted('BookingRequest', withDefault(C.bookingRequest, 'status'), {
  props: { ...anyProps('renter', 'listing', 'dates', 'count', 'total', 'earn', 'message', 'sentAt', 'expiresAt', 'now', 'warnAt', 'reasons', 'format', 'locale', 'words'),
    onAccept: Function, onDecline: Function, onMessage: Function, onExpire: Function },
  model: { key: 'status', event: 'onChange' },
  update: valueOr('status', (r, v) => { if (v && v !== r.status) r.set(v, { silent: true }); }),
});

/**
 * <CompareTray v-model="picked" :max="3" ref="tray" @compare="(items) => router.push(…)" />
 * Same as compareTray(el, options): a tray that rises from the bottom as listings are picked. v-model = the items
 * [{ id, title, image, sub }]. To fly a photo in from its card, call tray.value.add(item, imgEl) (or toggle); v-model
 * follows. A value with other ids is applied in place. @change(items), @compare(items), @full(item).
 * Template ref → { items, add(item, fromEl), remove(id), toggle(item, fromEl), has(id), clear(), set, el }.
 */
export const CompareTray = mounted('CompareTray', withDefault(C.compareTray, 'items'), {
  props: { ...anyProps('max', 'minimum', 'words'), fixed: B, onCompare: Function, onFull: Function },
  model: { key: 'items', event: 'onChange' },
  update: valueOr('items', (tr, v) => { if (!same(v ?? [], tr.items)) tr.set(v ?? []); }),
});

/**
 * <SavedSearch v-model="alert" :filters="['Scooter', 'Chiang Mai']" :new-count="3" @save="save" @remove="unsave" />
 * Same as savedSearch(el, options): a "Save search" bell button that stretches into a panel (filters, how often, a
 * name) and shrinks back to "Alert on · Daily". v-model = null or { frequency, name }; a new value is shown in place.
 * @save({ frequency, name }) / @remove may return a promise; @open, @close. new-count pops a count onto the button.
 * Template ref → { value, open, show(), hide(), set, el }.
 */
export const SavedSearch = mounted('SavedSearch', withDefault(C.savedSearch), {
  props: { ...anyProps('filters', 'name', 'frequencies', 'frequency', 'newCount', 'words'), onSave: Function, onRemove: Function, onOpen: Function, onClose: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (ss, v) => ss.set(v ?? null)),
});

/**
 * <OfferBox v-model="offer" :asking="250" :units="7" :min="200" :status="status" :counter="240" @send="send" @accept="takeCounter" />
 * Same as offerBox(el, options): the offer field with − / + and % chips, a likely ↔ unlikely bar, then a status line.
 * v-model = the offer per unit (a new value glides there). status ('draft' | 'sent' | 'countered' | 'accepted' |
 * 'declined') and counter (the owner's price) move the status line along. @send({ amount, total, message }) and
 * @accept(amount) may return a promise; @again. Template ref → { value, zone, status, set, setStatus(status, { amount }), el }.
 */
export const OfferBox = mounted('OfferBox', withDefault(C.offerBox), {
  props: { ...anyProps('asking', 'unit', 'units', 'min', 'step', 'chips', 'status', 'counter', 'format', 'locale', 'words'), strict: B, message: B,
    onSend: Function, onAccept: Function, onAgain: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (of, v) => { if (v != null && +v !== of.value) of.set(v); }),
});

/**
 * <SlotBid v-model="bid" :bids="[140, 115, 95]" :spots="5" :views="[2400, 1500, 950]" :days="7" @submit="placeBid" />
 * Same as slotBid(el, options): a ladder of ranked places where your row slides past the others as the daily bid
 * changes, "฿21 more for #1" with a one-tap bump, days × bid rolling. v-model = your daily bid. @change(bid, { rank,
 * views, total, days }), @submit({ bid, rank, views, days, total }) may return a promise.
 * Template ref → { value, rank, days, set(bid), update, el }.
 */
export const SlotBid = mounted('SlotBid', withDefault(C.slotBid), {
  props: { ...anyProps('bids', 'spots', 'views', 'min', 'max', 'step', 'days', 'dayChoices', 'label', 'format', 'locale', 'words'), onSubmit: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (sb, v) => { if (v != null && +v !== sb.value) sb.set(v); }),
});
