'use client';
/* Data display from @gecko-ui-kit/components as React components: Accordion, Carousel, BeforeAfter, Tree,
   DataGrid, VirtualList, Timeline, Calendar, SwipeItem + SwipeActions, Kanban, Notifications, Activity,
   Pagination, Breadcrumbs, Skeleton, Alert, Chat, Countdown, CompareTable, Checklist, Gantt, PriceSummary,
   ReviewSummary, ListingCard, ListingGrid, SellerBadge, AdSlot, and the progress pieces Tracker, SegProgress,
   Completeness, GoalBar, UploadQueue, UsageBar, TimeLeft, and more marketplace pieces BookBar, BookingRequest,
   CompareTray, SavedSearch, OfferBox, SlotBid.
   ListingCard and SellerBadge are markup pieces: they draw the vanilla builder's HTML (so they render on the
   server) and the vanilla code wires it on mount.
   Most are mounted pieces: the vanilla code builds and animates them inside one element. Where the content is
   the app's own (accordion panels, slides, pictures, kanban cards, list rows, the alert message, what a
   skeleton covers) it is drawn by React through portals into the elements the vanilla piece made.
   Data changes (rows, events, cards, items…) are applied in place with the piece's own methods, so its
   motion plays (a new card grows in, a removed one folds away) instead of the whole thing being drawn again. */
import { forwardRef, useCallback, useImperativeHandle, useRef, useState, Children, Fragment } from 'react';
import { createPortal, flushSync } from 'react-dom';
import * as C from '@gecko-ui-kit/components';
import { h, cx, iconNode, mounted, changedOnly, same, useIsoLayoutEffect, useLatest } from './core.js';

/* ---------------- shared helpers ---------------- */

/** Per-handle notes (quiet flag, extra elements) without touching the vanilla handle. */
const notes = new WeakMap();
const note = (handle) => { let n = notes.get(handle); if (!n) notes.set(handle, n = {}); return n; };
/** Run fn with the piece's own callbacks muted (a prop change is not a user change). */
const quietly = (handle, fn) => { const n = note(handle); n.quiet = true; try { return fn(); } finally { n.quiet = false; } };
const isQuiet = (handle) => !!(handle && notes.get(handle)?.quiet);
/** Drop our own (React-only) keys before options reach the vanilla code. */
const without = (o, keys) => { const r = { ...o }; keys.forEach((k) => delete r[k]); return r; };

/* Slots: elements inside a mounted piece that React draws content into (createPortal).
   The inner (mounted) component reports Map<key, element> after each mount; the outer one renders the portals. */
const sameMap = (a, b) => {
  if (a === b) return true;
  if (!a || !b || a.size !== b.size) return false;
  for (const [k, v] of a) { const w = b.get(k); if (!w || w.el !== v.el || w.item !== v.item || w.index !== v.index) return false; }
  return true;
};
function useSlots() {
  const [slots, setSlots] = useState(null);
  const report = useCallback((m) => setSlots((old) => (sameMap(old, m) ? old : m)), []);
  return [slots, report];
}
/** Portals for every slot: draw(key, entry) → ReactNode. */
const portals = (slots, draw) => (slots ? [...slots].map(([k, s]) => { const n = draw(k, s); return n == null ? null : createPortal(n, s.el, k); }) : null);
/** Map of key → { el } from elements found in a root. */
const slotMap = (pairs) => new Map(pairs.filter(([, el]) => el).map(([k, el]) => [k, { el }]));

/* `title` is a host prop in core (it would land on the element as a tooltip); pieces whose own option is
   called title get it through this wrapper under another name and take it back before mounting. */
const TITLE = '__geckoTitle';
const titled = (name, Inner) => {
  const C2 = forwardRef(function Titled({ title, ...rest }, ref) { return h(Inner, { ...rest, [TITLE]: title, ref }); });
  C2.displayName = name;
  return C2;
};
const takeTitle = (o) => { const r = without(o, [TITLE]); if (o[TITLE] !== undefined) r.title = o[TITLE]; return r; };

/* A mounted inner component + an outer one that forwards the ref (the inner's handle proxy). */
function useInnerRef(ref) {
  const inner = useRef(null);
  useImperativeHandle(ref, () => inner.current, []);
  return inner;
}

/* ---------------- Accordion ---------------- */

const AccordionInner = mounted('Accordion', (el, o) => {
  const open = new Set([].concat(o.value ?? o.defaultValue ?? []).map(String));
  const useValue = o.value !== undefined || o.defaultValue !== undefined;
  const items = (o.items || []).map((it, i) => ({ ...it, id: String(it.id ?? i + 1), open: useValue ? open.has(String(it.id ?? i + 1)) : it.open }));
  let pending = false;
  const acc = C.accordion(el, {
    ...without(o, ['slots', 'value', 'defaultValue', 'onChange', 'nodeTitles']), items,
    onToggle: (id, isOpen, a) => {
      if (isQuiet(a)) return;
      o.onToggle?.(id, isOpen, a);
      if (!pending) { pending = true; queueMicrotask(() => { pending = false; if (notes.has(a) && !note(a).dead) o.onChange?.(a.value, a); }); }
    },
  });
  note(acc);
  o.slots?.(slotMap(acc.root ? [...acc.root.querySelectorAll(':scope > .gk-acc__item')].flatMap((it) => [
    [`b:${it.dataset.id}`, it.querySelector('.gk-acc__body')],
    ...(o.nodeTitles?.includes(it.dataset.id) ? [[`t:${it.dataset.id}`, it.querySelector('.gk-acc__title')]] : []),
  ]) : []));
  const destroy = acc.destroy;
  return Object.assign(acc, { destroy() { note(acc).dead = true; destroy(); } });
}, {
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
 * <Accordion items={[{ id: 'pay', title: 'Payment', sub: 'Cash or card', content: <PaymentForm /> }]} defaultValue={['pay']} />
 * Same as accordion(el, options). Each item's `content` (and a `title` that is not plain text) is React content.
 * value / defaultValue: the open ids. onChange(openIds, acc) · onToggle(id, open, acc). ref → the handle (open, close, filter…).
 */
export const Accordion = forwardRef(function Accordion({ items = [], ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  const ids = items.map((it, i) => String(it.id ?? i + 1));
  const data = items.map(({ content, title, ...it }, i) => ({ ...it, id: ids[i], title: typeof title === 'string' || typeof title === 'number' ? String(title) : '' }));
  const nodeTitles = items.flatMap((it, i) => (it.title != null && typeof it.title === 'object' ? [ids[i]] : []));
  return h(Fragment, null,
    h(AccordionInner, { ...rest, items: data, nodeTitles, slots: report, ref: inner }),
    portals(slots, (k) => {
      const i = ids.indexOf(k.slice(2));
      if (i < 0) return null;
      return k[0] === 'b' ? items[i].content ?? null : items[i].title;
    }));
});

/* ---------------- Carousel ---------------- */

const CarouselInner = mounted('Carousel', (el, o) => {
  const c = C.carousel(el, {
    ...without(o, ['slots', 'count', 'value', 'defaultValue']),
    slides: Array.from({ length: o.count }, () => ''),
    start: o.value ?? o.defaultValue ?? o.start ?? 0,
    onChange: (i, h2) => { if (!isQuiet(h2)) o.onChange?.(i, h2); },
  });
  note(c);
  o.slots?.(slotMap(c ? [...c.root.querySelectorAll('.gk-cr__slide')].map((s, i) => [String(i), s]) : []));
  return c;
}, {
  update(c, next, prev) {
    if (changedOnly(next, prev, ['defaultValue'])) return true;
    if (changedOnly(next, prev, ['value', 'defaultValue'])) { if (next.value != null && next.value !== c.index) quietly(c, () => c.go(next.value)); return true; }
    return false;
  },
});

/**
 * <Carousel perView={{ 0: 1, 640: 2 }} peek={40} onChange={setSlide}>{bikes.map((b) => <BikeCard key={b.id} bike={b} />)}</Carousel>
 * Same as carousel(el, options); each child is one slide. value / defaultValue: the slide index.
 * onChange(index, c). ref → { index, count, go(i), next(), prev(), play(), pause(), update(), el }.
 */
export const Carousel = forwardRef(function Carousel({ children, ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  const kids = Children.toArray(children);
  return h(Fragment, null,
    h(CarouselInner, { ...rest, count: kids.length, slots: report, ref: inner }),
    portals(slots, (k) => kids[+k] ?? null));
});

/* ---------------- BeforeAfter ---------------- */

const BeforeAfterInner = mounted('BeforeAfter', (el, o) => {
  const ba = C.beforeAfter(el, { ...without(o, ['slots', 'value', 'defaultValue']), before: '', after: '', start: o.value ?? o.defaultValue ?? o.start ?? 50 });
  o.slots?.(slotMap(ba ? [['before', ba.root.querySelector('.gk-ba__before')], ['after', ba.root.querySelector('.gk-ba__after')]] : []));
  return ba;
}, {
  update(ba, next, prev) {
    if (changedOnly(next, prev, ['defaultValue'])) return true;
    if (changedOnly(next, prev, ['value', 'defaultValue'])) { if (next.value != null && Math.round(next.value) !== ba.value) ba.set(next.value); return true; }
    return false;
  },
});

/**
 * <BeforeAfter before={<img src="/scratched.jpg" alt="Before repair" />} after={<img src="/fixed.jpg" alt="After repair" />} hint />
 * Same as beforeAfter(el, options) with React content on each side. value / defaultValue: 0–100 (vanilla `start`).
 * onChange(value, ba) while it moves. ref → { value, set(v, animate), el }.
 */
export const BeforeAfter = forwardRef(function BeforeAfter({ before = null, after = null, ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  return h(Fragment, null,
    h(BeforeAfterInner, { ...rest, slots: report, ref: inner }),
    portals(slots, (k) => (k === 'before' ? before : after)));
});

/* ---------------- Tree ---------------- */

/**
 * <Tree items={folders} value={picked} onSelect={(ids) => setPicked(ids)} checkable label="Files" />
 * Same as tree(el, options). value (or defaultValue): selected ids, applied in place with select();
 * checked: ticked ids, applied in place with check(). Other changes (items…) draw it again.
 * onSelect(ids, item, t) · onCheck(ids, t) · onToggle(id, open, t) · onActivate(item, t). ref → the handle.
 */
export const Tree = mounted('Tree', (el, o) => {
  const t = C.tree(el, {
    ...without(o, ['defaultValue']), value: o.value ?? o.defaultValue ?? null,
    onSelect: (...a) => { if (!isQuiet(a[a.length - 1])) o.onSelect?.(...a); },
    onCheck: (...a) => { if (!isQuiet(a[a.length - 1])) o.onCheck?.(...a); },
  });
  note(t);
  return t;
}, {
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
 * <DataGrid columns={[{ key: 'plate', label: 'Plate' }, { key: 'rate', label: 'Rate / day', type: 'number', edit: true }]}
 *           rows={bikes} onChange={(row, key, value) => save(row.id, key, value)} />
 * Same as grid(el, options). A new `rows` is applied in place with setRows() (skipped when it already matches
 * the grid). columns[].render(value, row) returns trusted HTML: escape app text yourself (esc from components).
 * ref → { rows(), visible(), setRows, search, filter, sort, page, reset, add, remove, selected(), el }.
 */
export const DataGrid = mounted('DataGrid', (el, o) => C.grid(el, o), {
  update(g, next, prev) {
    if (changedOnly(next, prev, ['rows'])) { if (!same(next.rows ?? [], g.rows())) g.setRows(next.rows || []); return true; }
    return false;
  },
});

/* ---------------- VirtualList ---------------- */

/* itemKey, not key: React keeps `key` for itself and never hands it to the component */
const vlKey = (o, item, i) => {
  if (o.itemKey) return o.itemKey(item, i);
  if (item != null && typeof item === 'object') return item.id ?? item.key ?? i;
  return typeof o.items === 'number' ? i : item;
};

const VirtualListInner = mounted('VirtualList', (el, o) => {
  let list = null;
  const opts = without(o, ['slots', 'react', 'defaultValue', 'itemKey']);
  opts.value = o.value !== undefined ? o.value : o.defaultValue;
  if (o.itemKey) opts.key = o.itemKey;
  opts.onSelect = (item, index, l) => { if (!isQuiet(l)) o.onSelect?.(item, index, l); };
  if (o.react) {
    /* Each row gets a container (kept per key, so refresh() hands back the same one); React draws
       renderItem(item, index) into the containers that are on screen. */
    const boxes = new Map();
    let queued = false;
    const flush = () => {
      queued = false;
      if (!list || note(list).dead) return;
      const m = new Map();
      boxes.forEach((b, k) => { if (b.el.isConnected) m.set(String(k), b); else boxes.delete(k); });
      flushSync(() => o.slots?.(m));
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
  update(l, next, prev) {
    if (changedOnly(next, prev, ['items', 'value', 'defaultValue'])) {
      if (!same(next.items, prev.items)) l.update(next.items);
      if (next.value !== undefined && !same(next.value, prev.value)) {
        const items = typeof next.items === 'number' ? null : next.items || [];
        const n = items ? items.length : next.items;
        for (let i = 0; i < n; i++) if (same(vlKey(next, items ? items[i] : i, i), next.value)) { quietly(l, () => l.select(i, { scroll: false })); break; }
      }
      return true;
    }
    return false;
  },
});

/**
 * <VirtualList items={riders} rowHeight={56} height={420} renderItem={(r) => <RiderRow rider={r} />} selectable onSelect={open} />
 * Same as virtualList(el, options): only the rows in view are in the page. Draw rows with renderItem (React)
 * or with render(item, index) → trusted HTML / a Node. A new `items` is applied in place with update().
 * value / defaultValue: the key of the picked row (selectable); itemKey(item, index) → that key (vanilla `key`).
 * ref → { update, scrollTo, select, refresh, range, count, el }.
 */
export const VirtualList = forwardRef(function VirtualList({ renderItem, ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  const auto = rest.rowHeight === 'auto';
  useIsoLayoutEffect(() => { if (slots && auto) inner.current?.refresh?.(); }, [slots]);
  return h(Fragment, null,
    h(VirtualListInner, { ...rest, react: !!renderItem, slots: renderItem ? report : undefined, ref: inner }),
    renderItem ? portals(slots, (k, s) => renderItem(s.item, s.index)) : null);
});

/* ---------------- Timeline (bookings) ---------------- */

/**
 * <Timeline rows={bikes} items={bookings} from="2026-12-01" days={14} onChange={(b) => saveBooking(b)} />
 * Same as timeline(el, options). A new `items` is applied in place (add / update / remove, so bars glide and grow);
 * nothing happens when it already matches what is on screen (e.g. after you store a drag from onChange).
 * onChange(item, before) · onOpen(item, bar) · onAdd({ row, start }) · onClash(item, other). ref → the handle (undo(), go()…).
 */
export const Timeline = titled('Timeline', mounted('Timeline', (el, o) => C.timeline(el, takeTitle(o)), {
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
}));

/* ---------------- Calendar ---------------- */

const dayKey = (d) => { if (d == null || d === '') return null; if (d instanceof Date) return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; const [y, m, dd] = String(d).slice(0, 10).split('-').map(Number); return `${y}-${m - 1}-${dd}`; };
const monthKey = (d) => { const k = dayKey(d); return k && k.split('-').slice(0, 2).join('-'); };
/**
 * <Calendar events={bookings} value={day} onDay={(d) => setDay(d)} draggable onMove={(ev, start, end) => move(ev.id, start, end)} />
 * Same as calendar(el, options). value (or defaultValue): the picked day, applied in place with select();
 * month: the month on show, applied with go(); a new `events` is applied with setEvents() (skipped when it already
 * matches, e.g. after storing a move). onMonth(date, cal) · onDay(date, events, cal) · onEvent(event, cal) · onMove(event, start, end, cal).
 */
export const Calendar = mounted('Calendar', (el, o) => C.calendar(el, { ...without(o, ['defaultValue']), value: o.value ?? o.defaultValue ?? null }), {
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
  key: a.id, type: 'button', className: `gk-swp__act gk-swp__act--${SWIPE_TONES.has(a.tone) ? a.tone : 'neutral'}`,
  'data-act': a.id, 'data-remove': a.remove ? '' : undefined, tabIndex: -1,
}, h('span', { className: 'gk-swp__in' }, iconNode(a.icon), h('span', { className: 'gk-swp__lb' }, a.label ?? a.id)));

/**
 * <SwipeItem id={b.id} end={[{ id: 'cancel', label: 'Cancel', icon: 'trash', tone: 'bad', remove: true }]}>…your row…</SwipeItem>
 * Same markup as swipeItem({ body, start, end, id, look, label }); children are the row. Put the rows in a <SwipeActions>.
 * start: actions shown when the row is pulled right, end: when pulled left (listed from the edge inward).
 */
export const SwipeItem = forwardRef(function SwipeItem({ id, start = [], end = [], look = 'both', label, children, className, ...rest }, ref) {
  return h('div', {
    ref, ...rest, 'data-id': id != null && id !== '' ? String(id) : undefined,
    className: cx('gk-swp', (look === 'icons' || look === 'labels') && 'gk-swp--' + look, className),
  },
  h('div', { className: 'gk-swp__main', tabIndex: 0, 'aria-label': label || undefined, 'aria-keyshortcuts': 'ArrowLeft ArrowRight' }, children),
  h('div', { className: 'gk-swp__acts gk-swp__acts--start' }, start.map(swipeAct)),
  h('div', { className: 'gk-swp__acts gk-swp__acts--end' }, [...end].reverse().map(swipeAct)));
});

const SWIPE_OPTS = ['full', 'fullAt', 'single', 'haptic', 'keepRows', 'onAction', 'onOpen', 'onClose'];
/**
 * <SwipeActions className="gk-card gk-card--flush" onAction={(action, ctx) => …}>{rows.map((r) => <SwipeItem key={r.id} …/>)}</SwipeActions>
 * Same as swipeActions(list, options) on the element it renders. A row whose action has remove: true slides off and
 * is hidden (React still owns it: drop it from your list when you are done, or call ctx.undo() to bring it back).
 * onAction(action, ctx, sw) — ctx: { row, id, action, undo() }; return false to keep the row. onOpen(row, side) · onClose(row).
 * ref → the list element; the handle (open, close, peek) is on ref.current.__swp.
 */
export const SwipeActions = forwardRef(function SwipeActions({ as, children, ...props }, ref) {
  const el = useRef(null), cur = useRef(null);
  const opts = { keepRows: true }, dom = {};
  for (const k in props) (SWIPE_OPTS.includes(k) ? opts : dom)[k] = props[k];
  const latest = useLatest(opts);
  useImperativeHandle(ref, () => el.current, []);
  useIsoLayoutEffect(() => {
    const live = {};
    SWIPE_OPTS.forEach((k) => { live[k] = typeof latest.current[k] === 'function' ? (...a) => latest.current[k]?.(...a) : latest.current[k]; });
    const sw = C.swipeActions(el.current, live);
    cur.current = sw;
    return () => { cur.current = null; sw?.destroy(); };
  }, []);
  useIsoLayoutEffect(() => {
    const sw = cur.current; if (!sw) return;
    SWIPE_OPTS.forEach((k) => { if (typeof opts[k] !== 'function' && sw.opts[k] !== opts[k]) sw.opts[k] = opts[k]; });
  });
  return h(as || 'div', { ref: el, ...dom }, children);
});

/* ---------------- Kanban ---------------- */

const KanbanInner = mounted('Kanban', (el, o) => {
  const opts = without(o, ['slots', 'react']);
  if (o.react) opts.render = (c) => `<div class="gk-kb__r" data-kb-r="${C.esc(String(c.id))}" style="display:contents"></div>`;
  const kb = C.kanban(el, opts);
  note(kb).scan = () => o.slots?.(slotMap([...kb.el.querySelectorAll('[data-kb-r]')].map((x) => [x.dataset.kbR, x])));
  if (o.react) note(kb).scan();
  return kb;
}, {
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
 * <Kanban columns={[{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done', limit: 5 }]} cards={tasks}
 *         renderCard={(t) => <TaskCard task={t} />} onMove={(card, { to, index }) => moveTask(card.id, to, index)} />
 * Same as kanban(el, options). renderCard draws each card with React (or leave it out for the built-in card:
 * tags, title, text; `meta` is trusted HTML). A new `cards` is applied in place: added cards grow in, removed ones
 * fold away, moved ones slide. onMove(card, { from, to, index, fromIndex }, kb) (return false to put it back) ·
 * onOpen(card, el, kb) · onAdd(columnId, kb). ref → { cards(), add, update, remove, move, setCards, el }.
 */
export const Kanban = forwardRef(function Kanban({ renderCard, ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  const seen = useRef(new Map());
  (rest.cards || []).forEach((c) => seen.current.set(String(c.id), c));
  return h(Fragment, null,
    h(KanbanInner, { ...rest, react: !!renderCard, slots: renderCard ? report : undefined, ref: inner }),
    renderCard ? portals(slots, (k) => { const c = seen.current.get(k); return c ? renderCard(c) : null; }) : null);
});

/* ---------------- Notifications ---------------- */

/**
 * <Notifications items={notes} height={420} onOpen={(n) => markRead(n.id)} onAction={(n, id) => api.answer(n.id, id)} />
 * Same as notifications(el, options). A new `items` is applied in place: new ones slide in at the top, removed
 * ones fold away, changed ones are drawn again (read / unread lets the dot go). filter: 'all' | 'unread' in place.
 * onOpen(item, nf) · onAction(item, actionId, nf) → Promise<string | false | void> · onDismiss(item, nf) · onChange(unreadCount, nf).
 */
export const Notifications = mounted('Notifications', (el, o) => C.notifications(el, o), {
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
 * <Activity items={events} marks="auto" locale="th" />
 * Same as activity(el, options). Events newer than the ones on screen are added at the top with the push-down
 * motion; removed ones fold away; any other change sets the list again. ref → { items, add, remove, set, play(), el }.
 */
export const Activity = mounted('Activity', (el, o) => C.activity(el, o), {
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
 * <Pagination total={240} pageSize={10} value={page} onChange={(p, size) => { setPage(p); setSize(size); }} />
 * Same as pagination(el, options). value / defaultValue: the page (vanilla `page`), applied in place with go();
 * a new `total` is applied with setTotal(). onChange(page, pageSize, p). ref → { page, pageSize, pages, total, go, next, prev, setTotal, el }.
 */
export const Pagination = mounted('Pagination', (el, o) => {
  const p = C.pagination(el, {
    ...without(o, ['value', 'defaultValue']), page: o.value ?? o.defaultValue ?? o.page ?? 1,
    onChange: (page, size, x) => { if (!isQuiet(x)) o.onChange?.(page, size, x); },
  });
  note(p);
  return p;
}, {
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
 * <Breadcrumbs items={[{ label: 'Fleet', href: '/fleet' }, { label: 'Honda Click' }]} onNavigate={(it, i, e) => { e.preventDefault(); router.push(it.href) }} />
 * Same as breadcrumbs(el, options). A new `items` is set in place like a route change (shared steps stay, new ones slide in).
 * onNavigate(item, index, event). ref → { items, set(items), expand(), el }.
 */
export const Breadcrumbs = mounted('Breadcrumbs', (el, o) => C.breadcrumbs(el, o), {
  update(bc, next, prev) {
    if (changedOnly(next, prev, ['items'])) { bc.set(next.items || []); return true; }
    return false;
  },
});

/* ---------------- Skeleton ---------------- */

const SkeletonInner = mounted('Skeleton', (el, o) => {
  const sk = C.skeleton(el, without(o, ['slots', 'loading']));
  o.slots?.(slotMap(sk ? [['content', sk.content]] : []));
  if (sk && o.loading === false) sk.reveal(undefined, { stagger: false });
  return sk;
}, {
  update(sk, next, prev) {
    if (!changedOnly(next, prev, ['loading'])) return false;
    if (next.loading === false) sk.reveal(); else sk.loading(true);
    return true;
  },
});

/**
 * <Skeleton look="list" rows={4} loading={!riders}>{riders && <RiderList riders={riders} />}</Skeleton>
 * Same as skeleton(el, options): grey placeholders in the shape of what is loading. Children are the real content;
 * when `loading` turns false the placeholders fade row by row while the content rises into place (and back with true).
 * ref → { busy, reveal(), loading(on), content, el }.
 */
export const Skeleton = forwardRef(function Skeleton({ children, loading = true, ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  return h(Fragment, null,
    h(SkeletonInner, { ...rest, loading: !!loading, slots: report, ref: inner }),
    portals(slots, () => children ?? null));
});

/* ---------------- Alert ---------------- */

const AlertInner = mounted('Alert', (el, o) => {
  const box = document.createElement('div');
  box.className = 'gk-al__node'; box.style.display = 'contents';
  const a = C.alert(el, { ...takeTitle(without(o, ['slots', 'hasBody'])), body: o.hasBody ? box : '' });
  note(a).box = box;
  o.slots?.(slotMap([['body', box]]));
  return a;
}, {
  update(a, next, prev) {
    if (!changedOnly(next, prev, ['tone', TITLE, 'icon', 'actions', 'open', 'hasBody'])) return false;
    const patch = {};
    ['tone', 'icon', 'actions'].forEach((k) => { if (!same(next[k], prev[k])) patch[k] = next[k]; });
    if (next[TITLE] !== prev[TITLE]) patch.title = next[TITLE] ?? '';
    if (next.hasBody !== prev.hasBody) patch.body = next.hasBody ? note(a).box : '';
    if (Object.keys(patch).length) a.update(patch);
    if (next.open !== prev.open) { if (next.open === false) { if (a.open) a.close(); } else if (!a.open) a.show(); }
    return true;
  },
});

/**
 * <Alert tone="bad" title="Couldn't save the booking" dismissible open={show} onClose={() => setShow(false)}
 *        actions={[{ label: 'Try again', primary: true, run: () => save() }]}>The bike is already booked on those days.</Alert>
 * Same as alert(el, options); children are the message (vanilla `body`). tone, title, icon and actions change in
 * place with update() (colours cross-fade, the icon spins, the text slides). open: false folds it away, true grows it back.
 * onClose(a) after it closed (✕ or Esc). ref → { open, tone, update, close, show, shake, el }.
 */
export const Alert = forwardRef(function Alert({ children, title, ...rest }, ref) {
  const [slots, report] = useSlots();
  const inner = useInnerRef(ref);
  const hasBody = children != null && children !== false && children !== '';
  return h(Fragment, null,
    h(AlertInner, { ...rest, [TITLE]: title, hasBody, slots: report, ref: inner }),
    portals(slots, () => (hasBody ? children : null)));
});

/* ---------------- Chat ---------------- */

/**
 * <Chat me="me" people={people} messages={messages} onSend={(text) => api.send(text)} typing={othersTyping ? ['pim'] : false} />
 * Same as chat(el, options). Messages you send appear at once ("Sending…", then a tick when onSend's promise
 * settles; resolve to { id } so a later `messages` with that id does not show it twice). A new `messages` is
 * applied in place: new ids pop in, a changed status redraws its ticks; if earlier ids are gone (another
 * conversation) the list is drawn again. ref → { add, set, status, send, typing, messages, scrollToEnd, focus, el }.
 */
export const Chat = mounted('Chat', (el, o) => {
  const c = C.chat(el, without(o, ['typing']));
  if (o.typing) c.typing(o.typing);
  return c;
}, {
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
 * <Countdown to={booking.returnAt} onEnd={() => setLate(true)} />
 * Same as countdown(el, options): each digit drops in like a station board; warm in the last `urgent` seconds.
 * A new `to` restarts it in place. ref → { left, ended, set(to), stop(), start(), el }.
 */
export const Countdown = mounted('Countdown', (el, o) => C.countdown(el, o), {
  update(cd, next, prev) {
    if (!changedOnly(next, prev, ['to'])) return false;
    cd.set(next.to);
    return true;
  },
});

/* ---------------- CompareTable ---------------- */

/**
 * <CompareTable plans={plans} features={features} highlight="plus" value={plan} onSelect={(p) => setPlan(p.id)} />
 * Same as compareTable(el, options): a band glides to the column you point at, ticks draw in, one plan at a time
 * on narrow screens. A new `value` is chosen in place. ref → { value, select(id), el }.
 */
export const CompareTable = mounted('CompareTable', (el, o) => C.compareTable(el, without({ ...o, value: o.value ?? o.defaultValue ?? null }, ['defaultValue'])), {
  update(t, next, prev) {
    if (!changedOnly(next, prev, ['value', 'defaultValue'])) return false;
    if (next.value != null && String(next.value) !== String(t.value)) t.select(next.value);
    return true;
  },
});

/* ---------------- marketplace and planning: Checklist, Gantt, PriceSummary, ReviewSummary, ListingCard,
   ListingGrid, SellerBadge, AdSlot ---------------- */

/** The props that changed, for pieces with their own update(partial); null when a prop was taken away. */
const changes = (next, prev) => {
  const out = {};
  for (const k of new Set([...Object.keys(next), ...Object.keys(prev)])) {
    if (same(next[k], prev[k])) continue;
    if (!(k in next)) return null;
    out[k] = next[k];
  }
  return out;
};
/** Does the piece already hold this list? Every key the app gave must match (ids may come back as strings). */
const covers = (want, have) => Array.isArray(want) && Array.isArray(have) && want.length === have.length
  && want.every((w, i) => {
    const x = have[i];
    if (!w || typeof w !== 'object' || !x) return same(w, x);
    return Object.keys(w).every((k) => w[k] === undefined || (w[k] !== null && typeof w[k] === 'object' ? same(w[k], x[k]) || (Array.isArray(w[k]) && same(w[k].map(String), (x[k] || []).map(String))) : String(w[k]) === String(x[k])));
  });
const ymdOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** A Date made on every render (today={new Date()}) is the same day, so it is not new data: pass the day instead. */
const dayProps = (o, keys) => { const r = { ...o }; keys.forEach((k) => { if (r[k] instanceof Date) r[k] = ymdOf(r[k]); }); return r; };
/** Mount with `value` (or else `defaultValue`) as the vanilla option `key`. */
const valueAs = (mount, key) => (el, o) => {
  const { value, defaultValue, ...r } = o;
  const v = value !== undefined ? value : defaultValue;
  return mount(el, v !== undefined ? { ...r, [key]: v } : r);
};
/** An update that sends changed props to the piece's update() and the value to `apply(handle, value)`. */
const viaUpdate = (apply) => (hd, next, prev) => {
  const ch = changes(next, prev); if (!ch) return false;
  const has = 'value' in ch && ch.value !== undefined, v = ch.value;
  delete ch.value; delete ch.defaultValue;
  if (Object.keys(ch).length) hd.update(ch);
  if (has && apply) apply(hd, v);
  return true;
};
/* titled() for a piece whose own option is `title`, with the update working on the real names */
const titledUpdate = (fn) => (hd, next, prev, el) => fn(hd, takeTitle(next), takeTitle(prev), el);

/* ---------------- Checklist ---------------- */

/**
 * <Checklist title="Before handover" value={steps} onChange={setSteps} hideDone celebrate="confetti" />
 * Same as checklist(el, options): tick an item and a line strikes through it, the bar fills and the count rolls;
 * drag (or Alt + arrows) to reorder, add from the box at the bottom, double-click to change the words.
 * value: [{ id, text, done }]. A new `value` with the same ids updates ticks and words in place (with motion);
 * other props redraw it. onChange(items, list). ref → { items, add(text), set, toggle(id, done), remove(id), el }.
 */
export const Checklist = titled('Checklist', mounted('Checklist', (el, o) => valueAs(C.checklist, 'items')(el, takeTitle(o)), {
  update: titledUpdate(viaUpdate((cl, v) => { if (!covers(v || [], cl.items)) cl.set(v || []); })),
}));

/* ---------------- Gantt ---------------- */

/**
 * <Gantt value={tasks} onChange={(tasks, changed) => save(changed)} today={new Date()} onConflict="push" />
 * Same as gantt(el, options): bars from start to end day with progress, milestones, groups, a today line and
 * finish → start arrows; drag or stretch a bar (it snaps to days). value: [{ id, name, start, end, progress, deps,
 * group, who, color, milestone }] ('YYYY-MM-DD', end inclusive). A new `value` glides the bars in place; other props
 * redraw it (keeping the scroll). onChange(tasks, changedTask, plan), onOpen(task, bar, plan).
 * ref → { tasks, from, to, set, scrollTo(date), el }.
 */
export const Gantt = mounted('Gantt', valueAs(C.gantt, 'tasks'), {
  options: (o) => dayProps(o, ['from', 'to', 'today']),
  update: viaUpdate((gt, v) => { if (!covers(v || [], gt.tasks)) gt.set(v || []); }),
});

/* ---------------- PriceSummary ---------------- */

/**
 * <PriceSummary rate={320} units={days} extras={extras} discount={promo} fee={50} deposit={2000} format={baht} />
 * Same as priceSummary(el, options): the booking breakdown; when a prop changes the amounts roll digit by digit,
 * new lines grow in and old ones fold away (update in place). toggleExtras puts a tick box on each extra; coupon(code)
 * shows a coupon field. onChange({ total, lines, extras, discount }) when people tick an extra or use a coupon.
 * ref → { total, lines, extras, toggle(id, on), el }.
 */
export const PriceSummary = titled('PriceSummary', mounted('PriceSummary', (el, o) => C.priceSummary(el, takeTitle(o)), {
  update: titledUpdate(viaUpdate()),
}));

/* ---------------- ReviewSummary ---------------- */

/**
 * <ReviewSummary counts={{ 5: 96, 4: 22, 3: 6, 2: 2, 1: 2 }} aspects={scores} value={stars} onFilter={setStars} />
 * Same as reviewSummary(el, options): the average with stars filled to the fraction and five bars that grow in when
 * it comes into view. Tapping a bar filters by those stars: value is that star number (1–5) or null for all
 * (defaultValue to start with). A new `value` lights its bar in place; new counts glide the bars.
 * onFilter(stars | null, rs). ref → { filter, average, total, setFilter(n), el }.
 */
export const ReviewSummary = mounted('ReviewSummary', valueAs(C.reviewSummary, 'filter'), {
  update: viaUpdate((rs, v) => { if ((v ?? null) !== rs.filter) rs.setFilter(v ?? null); }),
});

/* ---------------- ListingCard (markup) ---------------- */

/* A ref value that stays the same object and forwards to the live handle (its methods and `el`). */
function useLiveRef(ref, cur) {
  const proxy = useRef(null);
  if (!proxy.current) {
    proxy.current = new Proxy({}, {
      get(_, k) { const x = cur.current; if (!x) return undefined; const v = x[k]; return typeof v === 'function' ? v.bind(x) : v; },
      has(_, k) { const x = cur.current; return !!x && k in x; },
    });
  }
  useImperativeHandle(ref, () => proxy.current, []);
  return proxy.current;
}
/** Attributes for the markup builders' `attrs` (id, aria-*, data-*), escaped. */
const attrText = (rest) => Object.entries(rest).filter(([k, v]) => isAttr(k) && v != null && v !== false)
  .map(([k, v]) => (v === true ? k : `${k}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`)).join(' ');
const isAttr = (k) => k === 'role' || k.startsWith('aria-') || k.startsWith('data-');

/**
 * <ListingCard id={bike.id} href={`/bikes/${bike.id}`} title={bike.name} photos={bike.photos} price={320} unit="day"
 *   rating={4.8} reviews={56} location="Nimman" badges={['instant']} saved={saved} onSave={(on) => toggleSave(bike.id, on)} />
 * The same HTML as listingCard() (renders on the server), wired by bindListing(): swipe or drag the photos, the heart
 * pops, the card lifts. saved (controlled) or defaultSaved; onSave(saved, id, card) may return a promise (it goes back
 * if it fails). promoted: a new value pops the tag in with a shine. onOpen(id, event, card) (call event.preventDefault()
 * for your router), onPhoto(index, card). Other props draw the card again.
 * ref → { id, saved, setSaved, promoted, setPromoted, index, go(i), next(), prev(), el }.
 */
export const ListingCard = forwardRef(function ListingCard({ saved, defaultSaved = false, promoted = false, onSave, onOpen, onPhoto, className, cls, attrs, ...opts }, ref) {
  const box = useRef(null), cur = useRef(null);
  const controlled = saved !== undefined;
  const latest = useLatest({ onSave, onOpen, onPhoto, controlled });
  const [, force] = useState(0);
  const proxy = useLiveRef(ref, cur);
  const card = { ...without(opts, Object.keys(opts).filter(isAttr)), cls: cx(cls, className) || undefined, attrs: [attrs, attrText(opts)].filter(Boolean).join(' ') || undefined };
  /* the parts bindListing() changes later (heart, Promoted tag) are drawn from the first value and kept until the card changes */
  const shape = C.listingCard({ ...card, saved: false, promoted: false });
  const snap = useRef(null);
  if (!snap.current || snap.current.shape !== shape) {
    const x = cur.current;
    const on = controlled ? !!saved : x ? x.saved : !!defaultSaved;
    snap.current = { shape, html: C.listingCard({ ...card, saved: on, promoted: !!promoted }) };
  }
  useIsoLayoutEffect(() => {
    const x = C.bindListing(box.current.firstElementChild, {
      words: opts.words,
      onSave: (on, id) => { const r = latest.current.onSave?.(on, id, proxy); if (latest.current.controlled) force((n) => n + 1); return r; },
      onOpen: (id, e) => latest.current.onOpen?.(id, e, proxy),
      onPhoto: (i) => latest.current.onPhoto?.(i, proxy),
    });
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x?.destroy(); };
  }, [shape]);
  useIsoLayoutEffect(() => {   // keep the vanilla state in step with the props
    const x = cur.current; if (!x) return;
    if (controlled && x.saved !== !!saved) x.setSaved(!!saved, { silent: true });
    if (x.promoted !== !!promoted) x.setPromoted(!!promoted);
  });
  return h('div', { key: shape, ref: box, style: { display: 'contents' }, 'data-gecko': 'ListingCard', dangerouslySetInnerHTML: { __html: snap.current.html } });
});

/* ---------------- ListingGrid ---------------- */

/**
 * <ListingGrid items={firstPage} load={(page) => api.search(query, page)} loadAd={(n) => api.ad('feed', n)} card={{ format: baht }}
 *   onOpen={(id, e) => { e.preventDefault(); router.push(`/bikes/${id}`); }} />
 * Same as listingGrid(el, options): listing cards in a grid that fits the screen, an in-feed ad every few cards, more
 * pages loaded near the end behind skeleton cards. New `items` start it again with them (a new search); other props
 * are used from then on (layout and min at once). onSave(saved, id, item), onOpen(id, event, item), onLoad(items, page),
 * onAdImpression(info), onAdClick(info). ref → { items, page, loading, done, cards, ads, more(), append(items), reset(items), el }.
 */
export const ListingGrid = mounted('ListingGrid', (el, o) => C.listingGrid(el, o), {
  update(lg, next, prev) {
    const ch = changes(next, prev); if (!ch) return false;
    const fresh = 'items' in ch; delete ch.items;
    if (Object.keys(ch).length) lg.update(ch);
    if (fresh) lg.reset(next.items || undefined);
    return true;
  },
});

/* ---------------- SellerBadge (markup) ---------------- */

/**
 * <SellerBadge name="Somchai P." photo={url} verified level="top" rating={4.9} reviews={128} rentals={312} reply={45}
 *   since={2021} layout="card" following={following} onFollow={(on) => api.follow(seller.id, on)} onContact={openChat} />
 * The same HTML as sellerBadge() (renders on the server), wired by bindSeller(): the verified tick draws itself, the level
 * tag pops and the numbers count up when it comes into view. following (controlled) or defaultFollowing; onFollow(on, s)
 * may return a promise (the heart goes back if it fails). onContact(s), onAction(id, s). Other props draw it again.
 * ref → { following, setFollowing(on), el }.
 */
export const SellerBadge = forwardRef(function SellerBadge({ following, defaultFollowing = false, onFollow, onContact, onAction, className, cls, ...opts }, ref) {
  const box = useRef(null), cur = useRef(null);
  const controlled = following !== undefined;
  const latest = useLatest({ onFollow, onContact, onAction, controlled });
  const [, force] = useState(0);
  const proxy = useLiveRef(ref, cur);
  const badge = { ...opts, cls: cx(cls, className) || undefined };
  const shape = C.sellerBadge({ ...badge, following: false });
  const snap = useRef(null);
  if (!snap.current || snap.current.shape !== shape) {
    const x = cur.current;
    const on = controlled ? !!following : x ? x.following : !!defaultFollowing;
    snap.current = { shape, html: C.sellerBadge({ ...badge, following: on }) };
  }
  useIsoLayoutEffect(() => {
    const x = C.bindSeller(box.current.firstElementChild, {
      onFollow: (on) => { const r = latest.current.onFollow?.(on, proxy); if (latest.current.controlled) force((n) => n + 1); return r; },
      onContact: () => latest.current.onContact?.(proxy),
      onAction: (id) => latest.current.onAction?.(id, proxy),
    });
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x?.destroy(); };
  }, [shape]);
  useIsoLayoutEffect(() => {
    const x = cur.current; if (!x) return;
    if (controlled && x.following !== !!following) x.setFollowing(!!following);
  });
  return h('div', { key: shape, ref: box, style: { display: 'contents' }, 'data-gecko': 'SellerBadge', dangerouslySetInnerHTML: { __html: snap.current.html } });
});

/* ---------------- AdSlot ---------------- */

/**
 * <AdSlot size="rectangle" load={(info) => api.ad('sidebar', info)} fallback={{ href: '/advertise' }} onImpression={track} />
 * Same as adSlot(el, options): keeps its size from the start, asks load() when it scrolls near (behind a shimmer),
 * fades the ad in, or shows the house ad / folds away. A new size, label or words redraws it and asks again; a new
 * load / fallback is used from the next reload(). onImpression(info) (≥ 50% for 1 s), onClick(info), onLoad, onError.
 * ref → { loaded, state, creative, reload(), el }.
 */
export const AdSlot = mounted('AdSlot', (el, o) => C.adSlot(el, o), {
  update: viaUpdate(),
});

/* ---------------- progress: Tracker, SegProgress, Completeness, GoalBar, UploadQueue, UsageBar, TimeLeft ---------------- */

/* format(n) as a prop is usually a new arrow function on every render. It is always called through the latest
   props; what decides whether the piece draws its amounts again is the text it writes for a few sample numbers,
   so format={(n) => '฿' + n} on each render changes nothing, and a new currency redraws. */
const FMT = '__geckoFormat';
const FMT_SAMPLES = [0, 1, 7.5, 1234.5, 1048576, -42];
const withFormatKey = (o) => {
  const f = o.format;
  if (typeof f !== 'function') return { ...o, [FMT]: undefined };
  let key;
  try { key = FMT_SAMPLES.map((n) => String(f(n))).join('\u0001'); } catch { key = '?'; }
  return { ...o, [FMT]: key };
};

/* ---------------- Tracker ---------------- */

/**
 * <Tracker stages={[{ id: 'booked', label: 'Booked', time: 'Mon 10:00' }, { id: 'out', label: 'Picked up' }, { id: 'back', label: 'Returned' }]}
 *   value={stage} onChange={(id) => setStage(id)} />
 * Same as tracker(el, options): stages behind are ticked, the current one breathes, the line fills and the dot
 * travels on. value (or defaultValue): the current stage id; a new value moves there with the motion (quietly).
 * New stages / words / size are applied in place (keeping the stage). onChange(id, stage) after ref.next() / prev().
 * ref → { value, index, stage, set(id), next(), prev(), el }.
 */
export const Tracker = mounted('Tracker', valueAs(C.tracker, 'value'), {
  update: viaUpdate((tr, v) => { if (v != null && String(v) !== String(tr.value)) tr.set(v); }),
});

/* ---------------- SegProgress ---------------- */

/**
 * <SegProgress steps={['Bike', 'Dates', 'Extras', 'Pay']} value={step} onChange={setStep} jump />
 * <SegProgress count={5} duration={5} playing={!paused} onEnd={() => closeStory()} look="media" />
 * Same as segProgress(el, options): story-style bars ("Step 2 of 4"). value (or defaultValue): the step index
 * (0-based); fraction: how full the current bar is (when you drive it, duration 0). A new value goes there quietly.
 * playing: a new value plays / pauses (timed bars). onChange(index, sp) when the step changes (a tap, the timer,
 * ref.next()), onStep(index, sp), onEnd(sp). ref → { value, index, playing, ended, set, next(), prev(), play(), pause(), el }.
 */
export const SegProgress = mounted('SegProgress', (el, o) => {
  const { value, defaultValue, fraction, playing, onChange, ...r } = o;
  const index = value !== undefined ? value : defaultValue;
  let sp = null;
  sp = C.segProgress(el, {
    ...r,
    ...(index !== undefined || fraction !== undefined ? { value: { index: index ?? 0, fraction: fraction ?? 0 } } : null),
    ...(playing !== undefined ? { autoplay: !!playing } : null),
    onChange: (v) => o.onChange?.(v.index, sp),
  });
  return sp;
}, {
  update(sp, next, prev) {
    const ch = changes(next, prev); if (!ch) return false;
    const vIn = 'value' in ch, fIn = 'fraction' in ch, pIn = 'playing' in ch;
    ['value', 'defaultValue', 'fraction', 'playing'].forEach((k) => delete ch[k]);
    if (Object.keys(ch).length) {
      sp.update(ch);
      if ('duration' in ch && next.playing === false && sp.playing) sp.pause();
    }
    if ((vIn && next.value != null && next.value !== sp.index) || (fIn && next.fraction != null)) {
      sp.set({ index: next.value ?? sp.index, fraction: next.fraction ?? 0 });
    }
    if (pIn && next.playing !== undefined && !!next.playing !== sp.playing) { if (next.playing) sp.play(); else sp.pause(); }
    return true;
  },
});

/* ---------------- Completeness ---------------- */

/**
 * <Completeness title="Your profile" value={items} onPick={(item) => openForm(item.id)} onComplete={() => toast('All set')} />
 * Same as completeness(el, options): a ring that counts to the share done, weighted items (missing ones are
 * buttons), a "next best thing" hint, confetti and a fold to a "Complete" badge at 100%.
 * value (or defaultValue): [{ id, label, weight, done, sub }]; a new value ticks the changed rows with motion.
 * onPick(item, cp) · onChange(items) after ref.complete(id) · onComplete(cp). ref → { value, percent, folded, set, complete(id), fold(on), el }.
 */
export const Completeness = titled('Completeness', mounted('Completeness', (el, o) => valueAs(C.completeness, 'items')(el, takeTitle(o)), {
  update: titledUpdate(viaUpdate((cp, v) => { if (!covers(v || [], cp.value)) cp.set(v || []); })),
}));

/* ---------------- GoalBar ---------------- */

/**
 * <GoalBar title="December sales" value={sales} target={60000} milestones={[{ at: 20000, label: 'Bronze' }]}
 *   expected={30000} format={(n) => '฿' + n.toLocaleString()} onReach={() => toast('Goal reached')} />
 * Same as goalBar(el, options): the amount counts up while the bar fills, milestones light up as it passes them,
 * a ghost bar shows where you should be. mode 'goal' celebrates past the target; 'budget' warns and stripes the
 * overflow. A new value counts to it in place; other props redraw it (no count-up). format: see FMT above.
 * onReach(value, gb) · onOver(value, gb) · onMilestone(m, gb). ref → { value, set(n), el }.
 */
export const GoalBar = titled('GoalBar', mounted('GoalBar', (el, o) => C.goalBar(el, without(takeTitle(o), [FMT])), {
  options: withFormatKey,
  update: titledUpdate((gb, next, prev) => {
    const ch = changes(next, prev); if (!ch) return false;
    const fmt = FMT in ch, has = 'value' in ch;
    delete ch[FMT]; delete ch.value; delete ch.defaultValue;
    if (Object.keys(ch).length || fmt) gb.update(ch);
    if (has && (+next.value || 0) !== gb.value) gb.set(next.value);
    return true;
  }),
}));

/* ---------------- UploadQueue ---------------- */

/**
 * <UploadQueue ref={queue} upload={(file, { progress, signal }) => api.upload(file, { onProgress: progress, signal })}
 *   onChange={(items) => setFiles(items)} onDone={(items) => toast('All uploaded')} />
 * …then queue.current.add(input.files) from your drop zone or file picker.
 * Same as uploadQueue(el, options): a few uploads run at once (parallel), the rest wait; per-row pause / retry /
 * remove; finished rows fold into a "5 done" group. Its list is read-only: it reports it through onChange(items, q)
 * (added, removed, a new status) and onProgress(items, totals, q); defaultValue: rows to start with.
 * collapsed: a new value folds / opens the list. upload, format and words are used live.
 * ref → { value, items, busy, add(files), pause(id), resume(id), retry(id), remove(id), pauseAll(), resumeAll(),
 * cancelAll(), clearDone(), progress(id, f), done(id, result), fail(id, msg), collapse(on), el }.
 */
export const UploadQueue = mounted('UploadQueue', (el, o) => {
  const { defaultValue, collapsed, ...r } = o;
  return C.uploadQueue(el, { ...r, collapsed: !!collapsed, ...(defaultValue ? { items: defaultValue } : null) });
}, {
  update(q, next, prev) {
    const ch = changes(next, prev); if (!ch) return false;
    const col = 'collapsed' in ch;
    ['collapsed', 'defaultValue', 'items', 'value'].forEach((k) => delete ch[k]);
    if (Object.keys(ch).length) q.update(ch);
    if (col && q.el.classList.contains('gk-is-collapsed') !== !!next.collapsed) q.collapse(!!next.collapsed);
    return true;
  },
});

/* ---------------- UsageBar ---------------- */

/**
 * <UsageBar title="Storage" parts={[{ id: 'photos', label: 'Photos', value: 1.2e9 }, { id: 'docs', label: 'Documents', value: 4e8 }]}
 *   total={15e9} onSelect={(part) => openFolder(part.id)} />
 * Same as usageBar(el, options): one bar of coloured parts with a legend and "2.4 GB of 15 GB used · 12.6 GB left";
 * the parts grow in when it first shows, warm near the limit, red over it. A new `parts` (or `value`) glides every
 * part to its size; other props redraw it in place. format (bytes by default): see FMT above.
 * onSelect(part, u). ref → { value, used, state, set(parts), highlight(id), el }.
 */
export const UsageBar = titled('UsageBar', mounted('UsageBar', (el, o) => C.usageBar(el, without(takeTitle(o), [FMT])), {
  options: withFormatKey,
  update: titledUpdate((u, next, prev) => {
    const ch = changes(next, prev); if (!ch) return false;
    const fmt = FMT in ch, hasParts = 'parts' in ch || 'value' in ch;
    const parts = next.parts ?? next.value ?? [];
    delete ch[FMT]; delete ch.parts; delete ch.value;
    if (Object.keys(ch).length || fmt) u.update(ch);
    if (hasParts && !covers(parts, u.value)) u.set(parts);
    return true;
  }),
}));

/* ---------------- TimeLeft ---------------- */

/**
 * <TimeLeft start={booking.pickupAt} end={booking.returnAt} onWarn={() => notify('1 hour left')} onEnd={() => setLate(true)} />
 * Same as timeLeft(el, options): a ring that empties as the time runs out, the time left in the middle, warm near
 * the end, then "+12m late" on a red ring. New props are applied in place: a new `end` (extend the rental) sweeps
 * the ring back. now: a function or a moment (ms / Date / string) to pretend it is; the clock runs on from there.
 * onWarn(t) · onEnd(t) · onOvertime(msLate, t) · onTick(msLeft, t). ref → { left, state, fraction, label, start(), stop(), el }.
 */
export const TimeLeft = mounted('TimeLeft', (el, o) => C.timeLeft(el, o), {
  update: viaUpdate(),
});

/* ---------------- marketplace, part 2: BookBar, BookingRequest, CompareTray, SavedSearch, OfferBox, SlotBid ---------------- */

/** A ref ({ current }) given where the vanilla piece wants an element or a selector. */
const deref = (x) => (x && typeof x === 'object' && 'current' in x ? x.current : x);

/**
 * <BookBar price={250} dates={{ start, end }} total={1000} watch={bookingBoxRef} onBook={() => api.book(id)} />
 * Same as bookBar(el, options): the bar fixed to the bottom of a phone screen with the price, the dates (or "Add
 * dates") and "Book · ฿1,000". watch: a ref (or selector) to the booking box; the bar rises while it is out of
 * sight. below: only under this width (768; 0 = always). open: show / hide it when there is no watch. New props are
 * applied in place (amounts roll, dates slide in). onBook may return a promise (busy, then a tick or a shake).
 * onDates(bar), onShow(bar), onHide(bar). ref → { shown, show(), hide(), update, el }.
 */
export const BookBar = mounted('BookBar', (el, o) => C.bookBar(el, o), {
  options: (o) => ({ ...o, watch: deref(o.watch), root: deref(o.root) }),
  update: viaUpdate(),
});

/**
 * <BookingRequest renter={{ name, rating, trips, verified }} listing={{ title, image }} dates={{ start, end }} total={1000}
 *   earn={900} sentAt={req.createdAt} expiresAt={req.dueAt} status={req.status} onAccept={() => api.accept(id)} />
 * Same as bookingRequest(el, options): the owner's card with a bar draining to the answer-by time; Accept → green
 * band and tick, Decline → reason chips. status ('pending' | 'accepted' | 'declined' | 'expired'): a new one shows
 * that answer (e.g. given on another device). onAccept / onDecline(reason) may return a promise; onChange(status),
 * onExpire, onMessage. ref → { status, reason, set(status), update, el }.
 */
export const BookingRequest = mounted('BookingRequest', (el, o) => C.bookingRequest(el, o), {
  update: viaUpdate(),
});

/**
 * <CompareTray value={picked} onChange={setPicked} max={3} onCompare={(items) => router.push(…)} ref={tray} />
 * Same as compareTray(el, options): a tray that rises from the bottom as listings are picked. value (or
 * defaultValue): the items [{ id, title, image, sub }]. To fly a photo in from its card, call
 * ref.current.add(item, cardImgEl) (or toggle) and keep value in step from onChange. A value with other ids is
 * applied in place. ref → { items, add(item, fromEl), remove(id), toggle(item, fromEl), has(id), clear(), set, el }.
 */
export const CompareTray = mounted('CompareTray', valueAs(C.compareTray, 'items'), {
  update: viaUpdate((tr, v) => { if (!covers(v || [], tr.items)) tr.set(v || []); }),
});

/**
 * <SavedSearch filters={['Scooter', 'Chiang Mai']} value={alert} onChange={setAlert}
 *   onSave={({ frequency, name }) => api.saveSearch(…)} onRemove={() => api.deleteSearch(id)} newCount={3} />
 * Same as savedSearch(el, options): a "Save search" bell button that stretches into a panel (filters, how often,
 * name) and shrinks back to "Alert on · Daily". value (or defaultValue): null or { frequency, name }; a new value is
 * shown in place. newCount: new matches, popped onto the button. ref → { value, open, show(), hide(), set, el }.
 */
export const SavedSearch = mounted('SavedSearch', valueAs(C.savedSearch, 'value'), {
  update: viaUpdate((ss, v) => ss.set(v ?? null)),
});

/**
 * <OfferBox asking={250} units={7} min={200} value={offer} onChange={setOffer} status={status} counter={240}
 *   onSend={({ amount, message }) => api.sendOffer(…)} onAccept={(amount) => api.acceptCounter(…)} />
 * Same as offerBox(el, options): the offer field with − / + and % chips, a likely ↔ unlikely bar, then a status line.
 * value (or defaultValue): the offer per unit; a new value glides there. status ('draft' | 'sent' | 'countered' |
 * 'accepted' | 'declined') and counter (the owner's price) move the status line along.
 * ref → { value, zone, status, set(amount), setStatus(status, { amount }), el }.
 */
export const OfferBox = mounted('OfferBox', valueAs(C.offerBox, 'value'), {
  update: viaUpdate((of, v) => { if (v != null && +v !== of.value) of.set(v); }),
});

/**
 * <SlotBid bids={[140, 115, 95]} spots={5} views={[2400, 1500, 950]} value={bid} onChange={setBid} days={7}
 *   onSubmit={({ bid, days }) => api.placeBid(slot.id, bid, days)} />
 * Same as slotBid(el, options): a ladder of ranked places where your row slides past the others as the daily bid
 * changes, "฿21 more for #1" with a one-tap bump, days × bid rolling. value (or defaultValue): your daily bid; a new
 * value slides your row there. onChange(bid, { rank, views, total, days }). ref → { value, rank, days, set(bid), el }.
 */
export const SlotBid = mounted('SlotBid', valueAs(C.slotBid, 'value'), {
  update: viaUpdate((sb, v) => { if (v != null && +v !== sb.value) sb.set(v); }),
});
