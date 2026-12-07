'use client';
/* Data display from @gecko-ui-kit/components as React components: Accordion, Carousel, BeforeAfter, Tree,
   DataGrid, VirtualList, Timeline, Calendar, SwipeItem + SwipeActions, Kanban, Notifications, Activity,
   Pagination, Breadcrumbs, Skeleton, Alert.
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

const vlKey = (o, item, i) => {
  if (o.key) return o.key(item, i);
  if (item != null && typeof item === 'object') return item.id ?? item.key ?? i;
  return typeof o.items === 'number' ? i : item;
};

const VirtualListInner = mounted('VirtualList', (el, o) => {
  let list = null;
  const opts = without(o, ['slots', 'react', 'defaultValue']);
  opts.value = o.value !== undefined ? o.value : o.defaultValue;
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
 * value / defaultValue: the key of the picked row (selectable). ref → { update, scrollTo, select, refresh, range, count, el }.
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
