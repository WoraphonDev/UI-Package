import type { VNodeChild } from 'vue';
import type { GeckoComponent, ModelProps, IconLike, DateLike, OpenProps } from './core.js';

type Words<K extends string> = Partial<Record<K, string | ((...a: any[]) => string)>>;
/** An avatar: a name (initials come from it), or initials and a colour. */
type Person = { name?: string; ini?: string; tone?: 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {}) };

/* ---------------- Accordion ---------------- */
export interface AccordionItem {
  /** Defaults to its position (1, 2, 3…). */
  id?: string | number;
  /** The heading text (or the #title slot). */
  title?: string;
  /** A small line under the title. */
  sub?: string;
  /** An icon before the title. */
  icon?: string;
  /** A small count or word at the end of the heading. */
  badge?: string | number;
  /** Text the panel shows when open (or the #content slot). */
  content?: string;
  /** Starts open (when neither v-model nor default-value is given). */
  open?: boolean;
  disabled?: boolean;
  [key: string]: unknown;
}
export interface AccordionHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  /** The open ids. */
  readonly value: string[];
  isOpen(id: string | number): boolean;
  open(id: string | number): boolean;
  close(id: string | number): boolean;
  toggle(id: string | number): boolean;
  /** Only with multiple. */
  openAll(): boolean;
  closeAll(): void;
  /** Hide what doesn't match and mark hits; returns how many match. (Marks split the text a #title slot drew: clear it before that text changes.) */
  filter(text: string, options?: { open?: boolean }): number;
  destroy(): void;
}
export interface AccordionProps extends ModelProps<(string | number)[]> {
  items: AccordionItem[];
  /** false: opening one closes the others. */
  multiple?: boolean;
  /** false: one always stays open. */
  collapsible?: boolean;
  look?: 'lines' | 'cards';
  marker?: 'chevron' | 'plus';
  /** Heading level around each button (3). */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** After a click, with every open id. */
  onChange?: (value: string[], acc: AccordionHandle) => void;
  /** For every item that opens or closes. */
  onToggle?: (id: string, open: boolean, acc: AccordionHandle) => void;
}
export interface AccordionSlots {
  /** Each open panel's content. */
  content?: (scope: { item: AccordionItem; index: number }) => VNodeChild;
  /** Each heading (instead of the title text). */
  title?: (scope: { item: AccordionItem; index: number }) => VNodeChild;
}
/** <Accordion v-model="open" :items="faq"><template #content="{ item }">…</template></Accordion> — template ref → AccordionHandle */
export const Accordion: GeckoComponent<AccordionProps, AccordionSlots>;

/* ---------------- Carousel ---------------- */
export interface CarouselHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly index: number;
  readonly count: number;
  readonly positions: number;
  go(index: number): boolean;
  next(): boolean;
  prev(): boolean;
  play(): void;
  pause(): void;
  /** Measure again (after the box changed size in a way it could not see). */
  update(): void;
  destroy(): void;
}
export interface CarouselProps extends ModelProps<number> {
  /** Slides in view, or by the carousel's own width: { 0: 1, 600: 2, 960: 3 }. */
  perView?: number | Record<number, number>;
  /** px between slides (12). */
  gap?: number;
  /** px of the next slide left showing. */
  peek?: number;
  /** Slides beside the current one shrink back (one in view). */
  focus?: boolean;
  /** Next at the end goes back to the first. */
  rewind?: boolean;
  /** ms per slide (0 = off); pauses on hover, focus and drag. */
  autoplay?: number;
  arrows?: boolean;
  dots?: boolean;
  /** Name for screen readers. */
  label?: string;
  /** The first slide when there is no v-model or default-value (0). */
  start?: number;
  words?: Words<'label' | 'prev' | 'next' | 'slide' | 'goTo' | 'pause' | 'play'>;
  onChange?: (index: number, c: CarouselHandle) => void;
}
/** <Carousel v-model="slide"><BikeCard v-for="b in bikes" :key="b.id" :bike="b" /></Carousel> — each child is a slide */
export const Carousel: GeckoComponent<CarouselProps, { default?: () => VNodeChild }>;

/* ---------------- BeforeAfter ---------------- */
export interface BeforeAfterHandle { readonly el: HTMLElement; readonly root: HTMLElement; readonly value: number; set(value: number, animate?: boolean): BeforeAfterHandle; destroy(): void }
export interface BeforeAfterProps extends ModelProps<number> {
  /** The "before" side as text (or the #before slot, e.g. an <img>). */
  before?: string;
  /** The "after" side as text (or the #after slot). */
  after?: string;
  /** The divider follows the mouse without pressing. */
  hover?: boolean;
  /** Sweep once when it first scrolls into view. */
  hint?: boolean;
  /** The “Before” / “After” tags. */
  labels?: boolean;
  /** Aspect ratio of the frame ('4/3'; '' = as tall as the content). */
  ratio?: string;
  /** Arrow-key step in % (Shift × 4). */
  step?: number;
  /** Where the divider starts, 0–100, when there is no v-model or default-value (50). */
  start?: number;
  words?: Words<'before' | 'after' | 'label' | 'value'>;
  /** 0–100, while it moves. */
  onChange?: (value: number, ba: BeforeAfterHandle) => void;
}
/** <BeforeAfter><template #before><img …/></template><template #after><img …/></template></BeforeAfter> */
export const BeforeAfter: GeckoComponent<BeforeAfterProps, { before?: () => VNodeChild; after?: () => VNodeChild }>;

/* ---------------- Tree ---------------- */
export interface TreeItem {
  id: string | number;
  label: string;
  icon?: string;
  iconOpen?: string;
  badge?: string | number;
  /** Nested items, or true: loaded with load() the first time it opens. */
  children?: TreeItem[] | true;
  open?: boolean;
  selected?: boolean;
  checked?: boolean;
  disabled?: boolean;
  [key: string]: unknown;
}
export interface TreeInfo { id: string; label: string; item: TreeItem; depth: number; parent: string | null; open: boolean; selected: boolean; checked: boolean | 'mixed'; branch: boolean; loaded: boolean }
export interface TreeHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly value: string[];
  readonly checked: string[];
  readonly checkedLeaves: string[];
  get(id: string | number): TreeInfo | null;
  select(ids: string | number | (string | number)[] | null): boolean;
  check(id: string | number, on?: boolean): boolean;
  open(id: string | number): boolean;
  close(id: string | number): boolean;
  toggle(id: string | number): boolean;
  expandAll(): void;
  collapseAll(): void;
  reveal(id: string | number, options?: { select?: boolean; focus?: boolean }): boolean;
  filter(text: string): number;
  add(parentId: string | number | null, item: TreeItem, index?: number): string | null;
  remove(id: string | number): boolean;
  rename(id: string | number, label: string): boolean;
  destroy(): void;
}
export interface TreeProps extends ModelProps<string | number | (string | number)[] | null> {
  items: TreeItem[];
  select?: 'single' | 'multiple' | 'none';
  /** Checkboxes; a branch ticks everything inside it. */
  checkable?: boolean;
  /** Guide lines down each open branch. */
  lines?: boolean;
  /** Folder / open folder / file when an item has no icon. */
  icons?: boolean;
  /** Clicking a branch's row opens or closes it. */
  openOnClick?: boolean;
  /** px per level. */
  indent?: number;
  /** Ticked ids (v-model:checked; applied with check()). */
  checked?: (string | number)[];
  'onUpdate:checked'?: (ids: string[]) => void;
  /** Children of a branch with children: true. */
  load?: (item: TreeItem, t: TreeHandle) => Promise<TreeItem[]> | TreeItem[];
  /** Name for screen readers. */
  label?: string;
  words?: Words<'label' | 'loading' | 'empty' | 'error' | 'retry' | 'loaded'>;
  onSelect?: (ids: string[], item: TreeInfo | null, t: TreeHandle) => void;
  onCheck?: (ids: string[], t: TreeHandle) => void;
  onToggle?: (id: string, open: boolean, t: TreeHandle) => void;
  /** Enter or double click on an item. */
  onActivate?: (item: TreeInfo, t: TreeHandle) => void;
}
/** <Tree v-model="picked" :items="folders" @activate="open" /> — template ref → TreeHandle */
export const Tree: GeckoComponent<TreeProps>;

/* ---------------- DataGrid ---------------- */
export type Row = Record<string, any>;
export interface GridColumn<R extends Row = Row> {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'bool' | 'date';
  /** For select: [value, label] pairs or plain values. */
  options?: (string | number | [string | number, string])[];
  /** Editable in place. */
  edit?: boolean;
  /** A filter list above the grid (select / bool columns). */
  filter?: boolean;
  filterLabel?: string;
  align?: 'left' | 'right';
  width?: string;
  wrap?: boolean;
  /** Trusted HTML for the cell — escape app text yourself. */
  render?: (value: any, row: R) => string;
  /** Text for the cell (escaped for you). */
  format?: (value: any, row: R) => string | number;
  /** An error message, or '' when fine. */
  validate?: (value: any, row: R) => string | void;
  sort?: false;
  min?: number; max?: number; step?: number;
}
export interface DataGridHandle<R extends Row = Row> {
  readonly el: HTMLElement;
  rows(): R[];
  visible(): R[];
  setRows(rows: R[]): void;
  /** The same as setRows (the name every list piece shares). */
  setItems(rows: R[]): void;
  search(q: string): void;
  filter(key: string, value?: string): void;
  sort(key: string, dir?: 1 | -1): void;
  page(p: number): void;
  reset(): void;
  add(row?: Partial<R>): R;
  remove(ids: string | string[]): void;
  selected(): R[];
  destroy(): void;
}
export interface DataGridProps<R extends Row = Row> {
  columns: GridColumn<R>[];
  /** Applied in place with setRows() when it changes. */
  rows: R[];
  /** The id field (vanilla `id`, default 'id'). */
  rowKey?: string;
  search?: boolean;
  searchPlaceholder?: string;
  /** Rows per page (0 = no pages). */
  pageSize?: number;
  /** Row checkboxes. */
  select?: boolean;
  /** An "Add row" button. */
  add?: boolean;
  addLabel?: string;
  /** Delete buttons. */
  remove?: boolean;
  density?: 'comfy' | 'compact';
  stripes?: boolean;
  newRow?: () => Partial<R>;
  emptyText?: string;
  onChange?: (row: R, key: string, value: any, old: any) => void;
  onAdd?: (row: R) => void;
  onRemove?: (rows: R[]) => void;
  onView?: (view: { rows: R[]; total: number }) => void;
}
/** <DataGrid :columns="…" :rows="bikes" @change="save" /> — template ref → DataGridHandle */
export const DataGrid: GeckoComponent<DataGridProps>;

/* ---------------- VirtualList ---------------- */
export interface VirtualListHandle<T = any> {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly range: { start: number; end: number; rendered: number; count: number };
  readonly count: number;
  readonly selected: number;
  readonly active: number;
  item(index: number): T;
  update(items: T[] | number): VirtualListHandle<T>;
  /** The same as update(items) (the name every list piece shares). */
  setItems(items: T[] | number): VirtualListHandle<T>;
  scrollTo(index: number, options?: { align?: 'start' | 'center' | 'end' | 'auto'; smooth?: boolean }): Promise<void>;
  select(index: number, options?: { scroll?: boolean }): boolean;
  refresh(): VirtualListHandle<T>;
  destroy(): void;
}
export interface VirtualListProps<T = any> extends ModelProps<unknown> {
  /** An array, or just a count (the item is then its index). Applied in place with update(). */
  items: T[] | number;
  /** Or instead of the #item slot: trusted HTML / a Node for each row. */
  render?: (item: T, index: number) => string | Node;
  /** px for every row, or 'auto' (measured as rows show). */
  rowHeight?: number | 'auto';
  /** With 'auto': the guess for rows not measured yet. */
  estimate?: number;
  /** Viewport height (px or CSS length); leave out to fill the element. */
  height?: number | string;
  /** Extra rows kept above and below the view. */
  overscan?: number;
  /** A row's key (vanilla `key`): keeps heights, selection and scroll place across item changes (default item.id ?? item.key ?? index). */
  itemKey?: (item: T, index: number) => unknown;
  /** A listbox with an active row and one picked row (v-model is its key). */
  selectable?: boolean;
  /** Name for screen readers. */
  label?: string;
  words?: Words<'label' | 'empty' | 'count'>;
  onSelect?: (item: T, index: number, list: VirtualListHandle<T>) => void;
  onRange?: (range: { start: number; end: number; rendered: number; count: number }, list: VirtualListHandle<T>) => void;
}
/** <VirtualList :items="riders" :row-height="56"><template #item="{ item }">…</template></VirtualList> */
export const VirtualList: GeckoComponent<VirtualListProps, { item?: (scope: { item: any; index: number }) => VNodeChild }>;

/* ---------------- Timeline ---------------- */
export interface TimelineRow { id: string | number; label: string; sub?: string; icon?: string }
export interface Booking {
  id: string | number;
  row: string | number;
  /** '2026-12-04' or '2026-12-04T10:00'. */
  start: DateLike;
  /** When it comes back. */
  end: DateLike;
  label?: string;
  status?: 'booked' | 'out' | 'late' | 'done' | 'service';
  color?: string;
  /** false: locked; 'end': can only be made longer. */
  edit?: boolean | 'end';
  [key: string]: unknown;
}
export interface TimelineHandle {
  readonly el: HTMLElement;
  readonly from: string;
  items(): (Booking & { start: string; end: string })[];
  setItems(items: Booking[]): TimelineHandle;
  add(item: Booking): Booking | null;
  update(id: string | number, patch: Partial<Booking>): Booking | null;
  remove(id: string | number): TimelineHandle;
  undo(): boolean;
  go(where: DateLike | number): TimelineHandle;
  today(): TimelineHandle;
  destroy(): void;
}
export interface TimelineProps {
  rows: TimelineRow[];
  /** Applied in place (add / update / remove) when it changes. */
  items: Booking[];
  /** First day shown (default today). */
  from?: DateLike;
  days?: number;
  locale?: string;
  /** The heading over the rows (not a tooltip). */
  title?: string;
  today?: DateLike;
  edit?: boolean;
  /** true lets bookings share a row. */
  overlap?: boolean;
  minDays?: number;
  /** A line at the current time. */
  now?: boolean;
  /** 'out' past its end shows as late. */
  late?: boolean;
  dayWidth?: number;
  rowHeight?: number;
  labelWidth?: number;
  /** The second line on each bar. */
  sub?: (item: Booking, days: number) => string;
  words?: Words<'day' | 'days' | 'clash' | 'clashBack' | 'picked' | 'undone' | 'booking'>;
  onChange?: (item: Booking, before: Booking) => void;
  onOpen?: (item: Booking, bar: HTMLElement) => void;
  onAdd?: (at: { row: string; start: string }) => void;
  onClash?: (item: Booking, other: Booking) => void;
}
/** <Timeline :rows="bikes" :items="bookings" /> — template ref → TimelineHandle */
export const Timeline: GeckoComponent<TimelineProps>;

/* ---------------- Calendar ---------------- */
export interface CalendarEvent {
  id?: string | number;
  title: string;
  start: DateLike;
  end?: DateLike;
  /** accent good warn bad indigo teal rose amber violet green slate sky, or any CSS colour. */
  tone?: string;
  /** false: a dot and the time instead of a bar. */
  allDay?: boolean;
  time?: string;
  [key: string]: unknown;
}
export interface CalendarHandle {
  readonly el: HTMLElement;
  readonly month: Date;
  readonly value: Date | null;
  readonly events: CalendarEvent[];
  go(date: DateLike): CalendarHandle;
  next(): CalendarHandle;
  prev(): CalendarHandle;
  today(): CalendarHandle;
  select(date: DateLike | null): CalendarHandle;
  setEvents(events: CalendarEvent[]): CalendarHandle;
  /** The same as setEvents (the name every list piece shares). */
  setItems(events: CalendarEvent[]): CalendarHandle;
  addEvent(event: CalendarEvent): CalendarHandle;
  removeEvent(id: string | number): CalendarHandle;
  destroy(): void;
}
export interface CalendarProps {
  /** The picked day (v-model; applied with select()). A click gives a Date. */
  modelValue?: DateLike | null;
  /** The picked day to start with. */
  defaultValue?: DateLike | null;
  'onUpdate:modelValue'?: (day: Date) => void;
  events?: CalendarEvent[];
  /** The month on show (v-model:month; applied with go()). */
  month?: DateLike;
  'onUpdate:month'?: (month: Date) => void;
  /** 1 = Monday, 0 = Sunday. */
  weekStart?: number;
  /** Month and day names through Intl ('th' gives Thai with the Buddhist year). */
  locale?: string;
  today?: DateLike;
  /** Chips shown per day; the rest go under “+2 more”. */
  maxPerDay?: number;
  selectable?: boolean;
  /** Drag an event to another day. */
  draggable?: boolean;
  size?: '' | 'sm';
  label?: string;
  words?: Words<'label' | 'prev' | 'next' | 'today' | 'todayMark' | 'count' | 'more' | 'moreLabel' | 'close' | 'moveHint' | 'moved'>;
  onMonth?: (date: Date, cal: CalendarHandle) => void;
  onDay?: (date: Date, events: CalendarEvent[], cal: CalendarHandle) => void;
  onEvent?: (event: CalendarEvent, cal: CalendarHandle) => void;
  /** Return false to put it back. */
  onMove?: (event: CalendarEvent, start: DateLike, end: DateLike, cal: CalendarHandle) => boolean | void;
}
/** <Calendar v-model="day" :events="bookings" @move="move" /> — template ref → CalendarHandle */
export const Calendar: GeckoComponent<CalendarProps>;

/* ---------------- Swipe ---------------- */
export interface SwipeAction {
  id: string;
  label?: string;
  /** An icon name, a component or a VNode. */
  icon?: IconLike;
  tone?: 'good' | 'bad' | 'warn' | 'accent' | 'neutral';
  /** Running it slides the row off (and hides it). */
  remove?: boolean;
}
export interface SwipeItemProps {
  /** data-id (ctx.id in @action). */
  id?: string | number;
  /** Shown when the row is pulled right (first = at the edge). */
  start?: SwipeAction[];
  /** Shown when the row is pulled left (first = at the edge, the one a long swipe runs). */
  end?: SwipeAction[];
  look?: 'both' | 'icons' | 'labels';
  /** Accessible name for the row (otherwise its text is read). */
  label?: string;
}
/** <SwipeItem id="b1" :end="[…]">row</SwipeItem> — the template ref's $el is the row */
export const SwipeItem: GeckoComponent<SwipeItemProps, { default?: () => VNodeChild }>;

export interface SwipeContext { row: HTMLElement; id?: string; action: string; undo(): boolean }
export interface SwipeHandle {
  readonly el: HTMLElement;
  readonly openRow: HTMLElement | null;
  open(row: Element | string, side?: 'start' | 'end'): SwipeHandle;
  close(row?: Element | string): SwipeHandle;
  peek(row?: Element | string, side?: 'start' | 'end'): SwipeHandle;
}
export interface SwipeActionsProps {
  /** The element to render (default div). */
  as?: string;
  /** A long swipe runs the edge action. */
  full?: boolean;
  /** How far (share of the row's width) a long swipe must go. */
  fullAt?: number;
  /** Opening one row shuts the others. */
  single?: boolean;
  /** A tiny buzz on phones when a long swipe is ready. */
  haptic?: boolean;
  /** A removed row is hidden, not taken out of the page (default true here: Vue owns the rows). */
  keepRows?: boolean;
  /** Return false to keep a row whose action has remove: true. */
  onAction?: (action: string, ctx: SwipeContext, sw: SwipeHandle) => boolean | void;
  onOpen?: (row: HTMLElement, side: 'start' | 'end', sw: SwipeHandle) => void;
  onClose?: (row: HTMLElement, sw: SwipeHandle) => void;
}
/** <SwipeActions @action="…"><SwipeItem v-for="…" /></SwipeActions> — template ref → SwipeHandle */
export const SwipeActions: GeckoComponent<SwipeActionsProps, { default?: () => VNodeChild }>;

/* ---------------- Kanban ---------------- */
export interface KanbanColumn { id: string | number; title: string; color?: string; limit?: number }
export interface KanbanCard {
  id: string | number;
  column: string | number;
  title?: string;
  text?: string;
  tags?: (string | { label: string; tone?: string })[];
  /** Trusted HTML (built-in card only). */
  meta?: string;
  color?: string;
  [key: string]: unknown;
}
export interface KanbanMove { from: string; to: string; index: number; fromIndex: number }
export interface KanbanHandle {
  readonly el: HTMLElement;
  cards(): KanbanCard[];
  add(card: KanbanCard, index?: number): KanbanCard | null;
  update(id: string | number, patch: Partial<KanbanCard>): KanbanCard | null;
  remove(id: string | number): KanbanHandle;
  move(id: string | number, column: string | number, index?: number): KanbanHandle;
  setCards(cards: KanbanCard[]): KanbanHandle;
  /** The same as setCards (the name every list piece shares). */
  setItems(cards: KanbanCard[]): KanbanHandle;
  destroy(): void;
}
export interface KanbanProps<T extends KanbanCard = KanbanCard> {
  columns: KanbanColumn[];
  /** In the order they show. Applied in place when it changes. */
  cards: T[];
  /** Or instead of the #card slot: trusted HTML for each card. */
  render?: (card: T) => string;
  /** A full column takes no more cards. */
  strictLimit?: boolean;
  canDrop?: (card: T, columnId: string) => boolean;
  /** After a drop; return false to put it back. */
  onMove?: (card: T, move: KanbanMove, kb: KanbanHandle) => boolean | void;
  onOpen?: (card: T, el: HTMLElement, kb: KanbanHandle) => void;
  /** Shows an "Add card" button under each column. */
  onAdd?: (columnId: string, kb: KanbanHandle) => void;
  words?: Words<'empty' | 'add' | 'hint' | 'grabbed' | 'moving' | 'dropped' | 'cancelled' | 'refused' | 'full'>;
}
/** <Kanban :columns="…" :cards="tasks"><template #card="{ card }">…</template></Kanban> — template ref → KanbanHandle */
export const Kanban: GeckoComponent<KanbanProps<any>, { card?: (scope: { card: any }) => VNodeChild }>;

/* ---------------- Notifications ---------------- */
export interface NotificationItem {
  id?: string | number;
  /** Date | ms | ISO string (default: now). */
  time?: Date | number | string;
  title?: string;
  body?: string;
  /** A small word after the time. */
  meta?: string;
  person?: Person;
  icon?: string;
  tone?: string;
  /** Trusted markup instead of person + title. */
  html?: string;
  /** The row becomes a link. */
  href?: string;
  read?: boolean;
  actions?: { id: string; label: string; variant?: string; done?: string }[];
  dismissible?: boolean;
  [key: string]: unknown;
}
export interface NotificationsHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly items: NotificationItem[];
  readonly unread: number;
  readonly filter: 'all' | 'unread';
  add(item: NotificationItem | NotificationItem[]): void;
  update(id: string | number, patch: Partial<NotificationItem>): boolean;
  read(ids: string | number | (string | number)[], read?: boolean): number;
  readAll(): void;
  remove(id: string | number): void;
  setFilter(filter: 'all' | 'unread'): void;
  setItems(items: NotificationItem[]): void;
  destroy(): void;
}
export interface NotificationsProps {
  /** Applied in place when it changes. */
  items: NotificationItem[];
  /** Today · Yesterday · Earlier. */
  group?: boolean;
  /** Applied in place with setFilter(). */
  filter?: 'all' | 'unread';
  header?: boolean;
  tabs?: boolean;
  markAll?: boolean;
  dismissible?: boolean;
  /** The list scrolls past this; 0 = grow with the list. */
  height?: number | string;
  /** No border or background. */
  plain?: boolean;
  locale?: string;
  /** Your own time text. */
  when?: (date: Date) => string;
  emptyIcon?: string;
  words?: Words<'title' | 'all' | 'unread' | 'markAll' | 'today' | 'yesterday' | 'earlier' | 'now' | 'empty' | 'emptyBody' | 'emptyUnread' | 'emptyUnreadBody' | 'newer' | 'dismiss' | 'unreadMark' | 'fresh' | 'allRead' | 'dismissed' | 'failed'>;
  onOpen?: (item: NotificationItem, nf: NotificationsHandle) => void;
  /** Resolve to a short result ("Accepted"), false to undo, or nothing. */
  onAction?: (item: NotificationItem, actionId: string, nf: NotificationsHandle) => Promise<string | false | void> | string | false | void;
  onDismiss?: (item: NotificationItem, nf: NotificationsHandle) => void;
  /** The unread count, after it changed. */
  onChange?: (unread: number, nf: NotificationsHandle) => void;
}
/** <Notifications :items="notes" @open="…" /> — template ref → NotificationsHandle */
export const Notifications: GeckoComponent<NotificationsProps>;

/* ---------------- Activity ---------------- */
export interface ActivityItem {
  id?: string | number;
  time?: Date | number | string;
  /** Bold before the text; an object also gives an avatar. */
  who?: string | Person;
  what?: string;
  /** Bold text instead of the name. */
  title?: string;
  detail?: string;
  icon?: string;
  tone?: string;
  /** Trusted markup instead of who + what. */
  html?: string;
  [key: string]: unknown;
}
export interface ActivityHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly items: ActivityItem[];
  add(item: ActivityItem | ActivityItem[]): void;
  remove(id: string | number): ActivityHandle;
  set(items: ActivityItem[]): ActivityHandle;
  play(): ActivityHandle;
  destroy(): void;
}
export interface ActivityProps {
  /** Newest first. New ones at the top are added with the push-down motion. */
  items: ActivityItem[];
  marks?: 'auto' | 'icon' | 'avatar' | 'dot';
  /** Halo on the newest mark. */
  latest?: boolean;
  /** Keep at most this many (0 = all). */
  max?: number;
  /** Draw the line + rise in: when it scrolls into view, at once, or not at all. */
  intro?: 'view' | boolean;
  locale?: string;
  format?: (date: Date) => string;
  /** Seconds between time updates (0 = never). */
  refresh?: number;
  label?: string;
  words?: Words<'label' | 'now' | 'added' | 'more'>;
}
/** <Activity :items="events" /> — template ref → ActivityHandle */
export const Activity: GeckoComponent<ActivityProps>;

/* ---------------- Pagination ---------------- */
export interface PaginationHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly page: number;
  readonly pageSize: number;
  readonly pages: number;
  readonly total: number;
  go(page: number): boolean;
  next(): boolean;
  prev(): boolean;
  setTotal(total: number): number;
  destroy(): void;
}
export interface PaginationProps extends ModelProps<number> {
  /** Number of items. */
  total: number;
  /** Items per page (v-model:page-size follows the size list). */
  pageSize?: number;
  'onUpdate:pageSize'?: (size: number) => void;
  /** Numbers either side of the current one. */
  siblings?: number;
  /** Numbers always shown at each end. */
  boundaries?: number;
  /** A page-size list; null for none. */
  sizes?: number[] | null;
  /** “21–30 of 240”. */
  info?: boolean;
  look?: 'numbers' | 'simple';
  compact?: boolean | 'auto';
  compactAt?: number;
  words?: Words<'label' | 'prev' | 'next' | 'perPage' | 'none' | 'page' | 'pageOf' | 'info' | 'num'>;
  onChange?: (page: number, pageSize: number, p: PaginationHandle) => void;
}
/** <Pagination v-model="page" :total="240" /> — template ref → PaginationHandle */
export const Pagination: GeckoComponent<PaginationProps>;

/* ---------------- Breadcrumbs ---------------- */
export interface Crumb { label: string; href?: string; icon?: string; id?: string | number }
export interface BreadcrumbsHandle { readonly el: HTMLElement; readonly root: HTMLElement; readonly items: Crumb[]; set(items: Crumb[], options?: { animate?: boolean }): void; expand(): void; destroy(): void }
export interface BreadcrumbsProps {
  /** No href → a button; the last one is the current page. Set in place when it changes. */
  items: Crumb[];
  /** More steps than this fold into “…” (0: only when the row does not fit). */
  max?: number;
  separator?: 'chevron' | 'slash' | 'dot';
  size?: '' | 'sm' | 'lg';
  words?: Words<'label' | 'more'>;
  /** A click on a step (call e.preventDefault() for links you route yourself). */
  onNavigate?: (item: Crumb, index: number, event: MouseEvent) => void;
}
/** <Breadcrumbs :items="crumbs" @navigate="…" /> — template ref → BreadcrumbsHandle */
export const Breadcrumbs: GeckoComponent<BreadcrumbsProps>;

/* ---------- Navbar ---------- */
export interface NavbarLink { id?: string | number; label?: string; href?: string; icon?: string; onClick?: (item: NavbarLink, event: MouseEvent, nav: NavbarHandle) => void }
export interface NavbarQuick extends NavbarLink { /** The name under the icon in variant 'icons'. */ short?: string; count?: number }
export interface NavbarMenuItem extends NavbarLink { count?: number; tone?: 'bad'; divider?: boolean }
export interface NavbarUser { name?: string; sub?: string; ini?: string; src?: string; menu?: NavbarMenuItem[] }
export interface NavbarHandle {
  readonly el: HTMLElement; readonly root: HTMLElement; readonly current: string | number | null; readonly isOpen: boolean; readonly variant: 'row' | 'tabs' | 'icons';
  setCurrent(id: string | number | null, options?: { animate?: boolean }): NavbarHandle;
  /** id of a quick page / menu row, or 'bell'. */
  setCount(id: string | number, n: number): NavbarHandle;
  count(id: string | number): number;
  open(options?: { focus?: boolean }): NavbarHandle; close(options?: { focus?: boolean }): NavbarHandle; toggle(): NavbarHandle;
  openSheet(options?: { focus?: boolean }): NavbarHandle; closeSheet(options?: { focus?: boolean }): NavbarHandle;
  set(options: Partial<NavbarProps>): NavbarHandle; destroy(): void;
}
export interface NavbarProps {
  /** 'row': one row · 'tabs': search and tools on top, tabs below · 'icons': the quick pages as icons with a name under each. */
  variant?: 'row' | 'tabs' | 'icons';
  /** html: your own logo markup (trusted) instead of the icon. */
  brand?: { name?: string; href?: string; icon?: string; html?: string } | null;
  links?: NavbarLink[];
  /** id of the link (or quick page) the visitor is on; a new one moves the pill. */
  current?: string | number | null;
  /** The visitor's own pages (bookings, messages, saved…) with their counts. */
  quick?: NavbarQuick[];
  search?: { placeholder?: string } | boolean;
  locale?: { label?: string; flag?: string } | false;
  theme?: boolean;
  bell?: { count?: number; label?: string } | boolean;
  /** The call to action ("List your shop"); in 'icons' it sits in the account menu. */
  action?: { label?: string; href?: string; icon?: string } | false;
  user?: NavbarUser | null;
  signIn?: { href?: string; label?: string } | boolean;
  /** Stays at the top while the page scrolls, with a shadow once it does. */
  sticky?: boolean;
  themeKey?: string;
  words?: Words<'label' | 'links' | 'menu' | 'search' | 'searchPlaceholder' | 'searchKey' | 'theme' | 'bell' | 'bellShort' | 'account' | 'signIn' | 'locale'>;
  /** A link, quick page or menu row (call e.preventDefault() to route yourself). */
  onNavigate?: (item: NavbarLink, event: MouseEvent, nav: NavbarHandle) => void;
  onSearch?: (event: MouseEvent, nav: NavbarHandle) => void;
  /** Open your own currency / language picker by the button. */
  onLocale?: (button: HTMLElement, nav: NavbarHandle) => void;
  onBell?: (button: HTMLElement, nav: NavbarHandle) => void;
  onAction?: (event: MouseEvent, nav: NavbarHandle) => void;
  onSignIn?: (event: MouseEvent, nav: NavbarHandle) => void;
  onTheme?: (theme: 'light' | 'dark', nav: NavbarHandle) => void;
  /** The account menu opened (true) or closed (false). */
  onToggle?: (open: boolean, nav: NavbarHandle) => void;
}
/** <Navbar variant="row" :links="links" :current="page" :user="me" @navigate="…" /> — template ref → NavbarHandle */
export const Navbar: GeckoComponent<NavbarProps>;

/* ---------------- Skeleton ---------------- */
export interface SkeletonHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly content: HTMLElement;
  readonly busy: boolean;
  reveal(content?: undefined, options?: { stagger?: boolean }): Promise<void>;
  loading(on?: boolean): Promise<void>;
  destroy(options?: { keep?: boolean }): void;
}
export interface SkeletonProps {
  /** true: placeholders; false: the content rises into place (default true). */
  loading?: boolean;
  /** custom: every element in the content with data-sk becomes a grey block of its own size. */
  look?: 'list' | 'card' | 'text' | 'table' | 'custom';
  rows?: number;
  avatar?: boolean;
  media?: boolean;
  lines?: number;
  cols?: number;
  /** The light that sweeps across the blocks. */
  shimmer?: boolean;
  /** Added to what screen readers hear: “Team: Loading…”. */
  label?: string;
  words?: Words<'loading' | 'loaded'>;
}
/** <Skeleton :loading="!riders"><RiderList :riders="riders" /></Skeleton> — template ref → SkeletonHandle */
export const Skeleton: GeckoComponent<SkeletonProps, { default?: () => VNodeChild }>;

/* ---------------- Alert ---------------- */
export interface AlertAction { label: string; primary?: boolean; run?: (a: AlertHandle, button: HTMLButtonElement) => unknown }
export interface AlertHandle {
  readonly el: HTMLElement;
  readonly root: HTMLElement;
  readonly open: boolean;
  readonly tone: 'info' | 'good' | 'warn' | 'bad';
  update(next: { tone?: 'info' | 'good' | 'warn' | 'bad'; title?: string; icon?: string | false; actions?: AlertAction[] }): AlertHandle;
  close(): Promise<void>;
  show(): Promise<void>;
  shake(): AlertHandle;
  destroy(): void;
}
export interface AlertProps {
  tone?: 'info' | 'good' | 'warn' | 'bad';
  /** The heading (not a tooltip). */
  title?: string;
  /** Default per tone (info · check · alert · close); false for none. */
  icon?: string | false;
  look?: 'soft' | 'outline' | 'solid' | 'banner';
  /** A close button (and Esc while focus is inside). */
  dismissible?: boolean;
  /** run may return a Promise: the button waits until it settles. */
  actions?: AlertAction[];
  /** v-model:open — false folds it away; true grows it back (default true). */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  words?: Words<'close'>;
  /** After it closed from inside (✕ or Esc), after v-model:open turned false. */
  onClose?: (a: AlertHandle) => void;
}
/** <Alert tone="good" title="Saved" v-model:open="show">Your booking is confirmed.</Alert> — template ref → AlertHandle */
export const Alert: GeckoComponent<AlertProps, { default?: () => VNodeChild }>;

/* ---------------- Chat ---------------- */
export interface ChatMessage {
  id?: string | number;
  /** Who wrote it: your `me` id, or a person's id. */
  from: string | number;
  text: string;
  time?: Date | string | number;
  /** Yours only: 'sending' | 'sent' | 'read' | 'failed'. */
  status?: 'sending' | 'sent' | 'read' | 'failed';
}
export interface ChatPerson { id?: string | number; name: string; ini?: string; tone?: string }
export interface ChatHandle {
  /** Its element. */
  readonly el: HTMLElement;
  readonly messages: ChatMessage[];
  add(message: ChatMessage): ChatHandle;
  set(messages: ChatMessage[]): ChatHandle;
  status(id: string | number, status: 'sending' | 'sent' | 'read' | 'failed'): ChatHandle;
  /** Send as you (calls onSend). */
  send(text: string): Promise<boolean>;
  /** Show who is typing (ids or names), or false to hide. */
  typing(who: string | string[] | false): ChatHandle;
  scrollToEnd(): ChatHandle;
  focus(): ChatHandle;
  destroy(): void;
}
export interface ChatProps {
  /** Your id (default 'me'). */
  me?: string | number;
  /** { id: person } or a list with ids. */
  people?: Record<string, ChatPerson> | ChatPerson[];
  /** The conversation (applied in place when it grows). */
  messages?: ChatMessage[];
  /** Runs when you send; return a promise (it may resolve to { id, status }). Throw = "Not sent · Retry". */
  onSend?: (text: string, message: ChatMessage) => unknown;
  /** The box to write in (default true). */
  composer?: boolean;
  /** Their avatars (default true). */
  avatars?: boolean;
  /** Who is typing now (ids or names), or false. */
  typing?: string | string[] | false;
  /** How times are written. */
  time?: (date: Date) => string;
  words?: { log?: string; placeholder?: string; send?: string; newer?: string; sending?: string; sent?: string; read?: string; failed?: string; retry?: string; you?: string };
}
/** <Chat :messages="messages" :on-send="send" /> — template ref → ChatHandle */
export const Chat: GeckoComponent<ChatProps>;

/* ---------------- Countdown ---------------- */
export interface CountdownHandle {
  /** Its element. */
  readonly el: HTMLElement;
  /** ms left. */
  readonly left: number;
  readonly ended: boolean;
  /** Count to another moment. */
  set(to: Date | string | number): CountdownHandle;
  stop(): CountdownHandle;
  start(): CountdownHandle;
  destroy(): void;
}
export interface CountdownProps {
  /** The moment: a Date, a date string or a timestamp in ms. */
  to: Date | string | number;
  /** Which units to show (['d', 'h', 'm', 's']). */
  units?: ('d' | 'h' | 'm' | 's')[];
  /** Hide leading units that are 0 (default true). */
  hideZero?: boolean;
  /** 'long' (days) | 'short' (d) | 'none'. */
  labels?: 'long' | 'short' | 'none';
  /** 'cards' (tiles, default) | 'plain' (big digits with colons). */
  look?: 'cards' | 'plain';
  size?: '' | 'sm' | 'lg';
  /** Seconds left when it turns warm (60; 0 = never). */
  urgent?: number;
  words?: { d?: string; h?: string; m?: string; s?: string; label?: string; ended?: string };
  onEnd?: () => void;
  onTick?: (msLeft: number) => void;
}
/** <Countdown :to="returnAt" @end="late = true" /> — template ref → CountdownHandle */
export const Countdown: GeckoComponent<CountdownProps>;

/* ---------------- CompareTable ---------------- */
export interface ComparePlan { id: string | number; name: string; price?: string | number; period?: string; note?: string; badge?: string; cta?: string }
export interface CompareFeature {
  /** A section title row (with no label). */
  group?: string;
  label?: string;
  hint?: string;
  /** true ✓ · false – · a short text or number; by plan id, or in plan order. */
  values?: Record<string, boolean | string | number | null> | (boolean | string | number | null)[];
}
export interface CompareTableHandle {
  /** Its element. */
  readonly el: HTMLElement;
  readonly value: string | number | null;
  /** Choose a plan (no onSelect). */
  select(id: string | number): CompareTableHandle;
  destroy(): void;
}
export interface CompareTableProps extends ModelProps<string | number | null> {
  plans: ComparePlan[];
  features: CompareFeature[];
  /** The recommended plan's id (the band rests there; it gets the "Popular" badge). */
  highlight?: string | number;
  /** px: under this width it shows one plan at a time (620). */
  narrow?: number;
  words?: { yes?: string; no?: string; choose?: string; chosen?: string; recommended?: string; plans?: string };
  onSelect?: (plan: ComparePlan) => void;
}
/** <CompareTable v-model="plan" :plans="plans" :features="features" /> — template ref → CompareTableHandle */
export const CompareTable: GeckoComponent<CompareTableProps>;

/* ---------------- Checklist ---------------- */
export interface ChecklistItem { id?: string | number; text: string; done?: boolean }
export interface ChecklistHandle {
  readonly el: HTMLElement;
  readonly items: { id: string; text: string; done: boolean }[];
  /** Add an item at the end (it grows in). */
  add(text: string): { id: string; text: string; done: boolean };
  /** New items: same ids in the same order update in place, else it redraws. */
  set(items: ChecklistItem[]): ChecklistHandle;
  toggle(id: string | number, done?: boolean): ChecklistHandle;
  remove(id: string | number): ChecklistHandle;
  update(options: Partial<ChecklistProps>): ChecklistHandle;
  destroy(): void;
}
export interface ChecklistProps extends ModelProps<ChecklistItem[]> {
  /** The heading (true = words.title, false = none). */
  title?: boolean | string;
  /** Done items fold into a group at the end (false). */
  hideDone?: boolean;
  /** Let people add, edit, delete and reorder (all true). */
  add?: boolean;
  edit?: boolean;
  remove?: boolean;
  sort?: boolean;
  readOnly?: boolean;
  /** When the last one is ticked: 'glow' (default) | 'confetti' | false. */
  celebrate?: 'glow' | 'confetti' | false;
  words?: Words<'title' | 'add' | 'addButton' | 'remove' | 'edit' | 'move' | 'done' | 'allDone' | 'progress' | 'hint' | 'added' | 'removed' | 'moved' | 'empty'>;
  onChange?: (items: { id: string; text: string; done: boolean }[], cl: ChecklistHandle) => void;
}
/** <Checklist v-model="subtasks" /> — template ref → ChecklistHandle */
export const Checklist: GeckoComponent<ChecklistProps>;

/* ---------------- Gantt ---------------- */
export interface GanttTask {
  id: string | number;
  name: string;
  /** 'YYYY-MM-DD' (or a Date). */
  start: DateLike;
  /** 'YYYY-MM-DD', inclusive (a milestone needs only start). */
  end?: DateLike;
  /** 0–100. */
  progress?: number;
  /** Ids this task waits for (finish → start). */
  deps?: (string | number)[];
  group?: string;
  /** Who does it (shown under the name). */
  who?: string;
  color?: string;
  milestone?: boolean;
}
export interface GanttHandle {
  readonly el: HTMLElement;
  readonly tasks: GanttTask[];
  readonly from: string;
  readonly to: string;
  /** New tasks: bars still there glide to their new days; a different list redraws. */
  set(tasks: GanttTask[]): GanttHandle;
  update(options: Partial<GanttProps>): GanttHandle;
  scrollTo(date: DateLike, smooth?: boolean): void;
  destroy(): void;
}
export interface GanttProps extends ModelProps<GanttTask[]> {
  /** First and last day shown (default: from the tasks). */
  from?: DateLike;
  to?: DateLike;
  /** px per day (34; 30 on phones). */
  dayWidth?: number;
  /** px of the names column (210; 128 on phones). */
  labelWidth?: number;
  readOnly?: boolean;
  /** When a bar moves into a task that waits for it: 'push' the later ones along, or 'warn'. */
  onConflict?: 'push' | 'warn';
  /** Group headers (true). */
  groups?: boolean;
  /** Dependency arrows (true). */
  links?: boolean;
  /** The today line (a date, or false for none). */
  today?: DateLike | false;
  /** Scroll so today is in view at the start (true). */
  scrollToToday?: boolean;
  locale?: string;
  /** The line under a name. */
  sub?: (task: GanttTask, days: number) => string;
  words?: Words<'chart' | 'task' | 'today' | 'milestone' | 'day' | 'days' | 'done' | 'tasks' | 'pushed' | 'late' | 'hint' | 'week'>;
  onChange?: (tasks: GanttTask[], changed: GanttTask, gt: GanttHandle) => void;
  onOpen?: (task: GanttTask, bar: HTMLElement, gt: GanttHandle) => void;
}
/** <Gantt v-model="tasks" /> — template ref → GanttHandle */
export const Gantt: GeckoComponent<GanttProps>;

/* ---------------- PriceSummary ---------------- */
export interface PriceExtra { id: string | number; label: string; price: number; per?: 'unit' | 'once'; on?: boolean }
export interface PriceDiscount { type: 'percent' | 'amount'; value: number; label?: string }
export interface PriceLine { id: string; label: string; amount: number; [key: string]: unknown }
export interface PriceSummaryHandle {
  readonly el: HTMLElement;
  readonly total: number;
  readonly lines: PriceLine[];
  readonly extras: (PriceExtra & { on: boolean })[];
  update(options: Partial<PriceSummaryProps>): PriceSummaryHandle;
  /** Turn an extra on or off (flips it when on is left out). */
  toggle(id: string | number, on?: boolean): PriceSummaryHandle;
  destroy(): void;
}
export interface PriceSummaryProps {
  /** Price per unit (per day…). */
  rate?: number;
  units?: number;
  extras?: PriceExtra[];
  /** Let people tick extras on and off (false). */
  toggleExtras?: boolean;
  discount?: PriceDiscount | null;
  /** A service fee: an amount, or { value, type: 'percent' | 'amount', label }. */
  fee?: number | { value: number; type?: 'percent' | 'amount'; label?: string };
  deposit?: number;
  /** The deposit on its own line under the total ('separate'), or in it ('included'). */
  depositMode?: 'separate' | 'included';
  /** Shows a coupon field: code → a discount, null (not valid) or a promise of one. */
  coupon?: (code: string) => PriceDiscount | null | Promise<PriceDiscount | null>;
  /** Money. */
  format?: (n: number) => string;
  round?: number | ((n: number) => number);
  /** The heading (true = words.title, false = none). */
  title?: boolean | string;
  /** "You save …" under the total (true). */
  saving?: boolean;
  words?: Words<'title' | 'unit' | 'units' | 'base' | 'perUnit' | 'once' | 'extras' | 'discount' | 'fee' | 'deposit' | 'refundable' | 'depositNote' | 'total' | 'save' | 'coupon' | 'apply' | 'couponBad' | 'couponOk' | 'removeCoupon'>;
  onChange?: (summary: { total: number; lines: PriceLine[]; extras: (PriceExtra & { on: boolean })[]; discount: PriceDiscount | null }, ps: PriceSummaryHandle) => void;
}
/** <PriceSummary :rate="350" :units="3" /> — template ref → PriceSummaryHandle */
export const PriceSummary: GeckoComponent<PriceSummaryProps>;

/* ---------------- ReviewSummary ---------------- */
export type StarCounts = Partial<Record<1 | 2 | 3 | 4 | 5 | '1' | '2' | '3' | '4' | '5', number>>;
export interface ReviewSummaryHandle {
  readonly el: HTMLElement;
  readonly filter: number | null;
  readonly value: number | null;
  readonly average: number;
  readonly total: number;
  /** Pick a star bar (1–5) or null for all (no @filter). */
  setFilter(stars: number | null): ReviewSummaryHandle;
  set(stars: number | null): ReviewSummaryHandle;
  update(options: Partial<ReviewSummaryProps>): ReviewSummaryHandle;
  destroy(): void;
}
export interface ReviewSummaryProps extends ModelProps<number | null> {
  /** How many reviews gave each number of stars. */
  counts?: StarCounts;
  /** Or the reviews themselves (each with stars). */
  reviews?: { stars?: number; rating?: number }[];
  /** The average to show (default: from the counts). */
  average?: number;
  /** Sub-scores with meters. */
  aspects?: { label: string; score: number }[];
  /** The top of the sub-score scale (5). */
  aspectMax?: number;
  /** Tapping a bar filters by those stars (true). */
  filterable?: boolean;
  /** What the bars say: 'count' (default) or 'percent'. */
  barText?: 'count' | 'percent';
  locale?: string;
  words?: Words<'label' | 'reviews' | 'outOf' | 'filterBy' | 'bar' | 'showing' | 'all' | 'aspects' | 'aspect'>;
  onFilter?: (stars: number | null, rs: ReviewSummaryHandle) => void;
}
/** <ReviewSummary v-model="stars" :counts="counts" /> — template ref → ReviewSummaryHandle */
export const ReviewSummary: GeckoComponent<ReviewSummaryProps>;

/* ---------------- ListingCard ---------------- */
export type ListingBadge = 'instant' | 'new' | (string & {}) | { text: string; icon?: string; tone?: string };
/** What listingCard() draws (also the items of ListingGrid and the preview of BoostPicker). */
export interface ListingCardOptions {
  id?: string | number;
  /** The whole card links here (none = the title is a button: use @open). */
  href?: string;
  title?: string;
  photos?: (string | { src: string; alt?: string })[];
  price?: number;
  /** 'day' (default), 'hour', 'night', 'week', 'month' or any word. */
  unit?: string;
  /** Stars (no rating = none; null also hides the "New" pill). */
  rating?: number | null;
  reviews?: number;
  location?: string;
  /** km (shown through words.distance) or your own text. */
  distance?: number | string;
  badges?: ListingBadge[];
  promoted?: boolean;
  saved?: boolean;
  layout?: 'grid' | 'row';
  /** Heading level of the title (3). */
  heading?: 2 | 3 | 4 | 5 | 6;
  /** Photo shape ('4/3'). */
  ratio?: string;
  /** Money. */
  format?: (n: number) => string;
  words?: Words<'save' | 'prev' | 'next' | 'photos' | 'photo' | 'promoted' | 'instant' | 'new' | 'per' | 'rated' | 'reviews' | 'distance'> & { units?: Record<string, string> };
}
/** A listing in a ListingGrid: card options plus any data of your own. */
export type ListingItem = ListingCardOptions & { [key: string]: unknown };
export interface ListingCardHandle {
  readonly el: HTMLElement;
  readonly id: string | null;
  readonly saved: boolean;
  /** Fill or empty the heart (silent: true skips @save). */
  setSaved(on: boolean, opts?: { silent?: boolean; animate?: boolean }): ListingCardHandle;
  readonly promoted: boolean;
  setPromoted(on: boolean, opts?: { animate?: boolean }): ListingCardHandle;
  /** The photo on show. */
  readonly index: number;
  go(index: number, animate?: boolean): ListingCardHandle;
  next(): ListingCardHandle;
  prev(): ListingCardHandle;
  destroy(): void;
}
export interface ListingCardProps extends Omit<ListingCardOptions, 'saved' | 'promoted'> {
  /** The heart (v-model:saved). */
  saved?: boolean;
  'onUpdate:saved'?: (saved: boolean) => void;
  /** Adds or takes away the Promoted tag (with a shine). */
  promoted?: boolean;
  /** The heart was pressed: return a promise that fails to put it back. */
  onSave?: (saved: boolean, id: string | null, card: ListingCardHandle) => unknown;
  /** The card was opened (link or photo): call event.preventDefault() to route yourself. */
  onOpen?: (id: string | null, event: MouseEvent, card: ListingCardHandle) => void;
  onPhoto?: (index: number, card: ListingCardHandle) => void;
}
/** <ListingCard v-bind="bike" v-model:saved="saved" /> — template ref → ListingCardHandle */
export const ListingCard: GeckoComponent<ListingCardProps>;

/* ---------------- ListingGrid ---------------- */
export interface ListingGridHandle {
  readonly el: HTMLElement;
  readonly items: ListingItem[];
  readonly page: number;
  readonly loading: boolean;
  readonly done: boolean;
  /** The bindListing handles of the cards. */
  readonly cards: ListingCardHandle[];
  readonly ads: AdSlotHandle[];
  /** Load the next page now. */
  more(): unknown;
  /** Add listings at the end (they rise in). */
  append(items: ListingItem[]): ListingGridHandle;
  /** Start again: with these items as page 1, or empty and load page 1. */
  reset(items?: ListingItem[]): ListingGridHandle;
  update(options: Partial<ListingGridProps>): ListingGridHandle;
  destroy(): void;
}
export interface ListingGridProps {
  /** Listings on hand (page 1); a new array starts again from it. */
  items?: ListingItem[];
  /** The next page (2, 3… when items were given): resolve to [] at the end; throw = "Try again". */
  load?: (page: number) => Promise<ListingItem[]> | ListingItem[];
  /** Load when the end comes near (true; false = a "Load more" button). */
  auto?: boolean;
  /** How near the end before loading ('400px'). */
  margin?: string;
  /** Placeholder cards while loading (3). */
  skeletons?: number;
  layout?: 'grid' | 'row';
  /** Smallest card width in px (240). */
  min?: number;
  /** Options for every card (format, words, unit…). */
  card?: Partial<ListingCardOptions>;
  /** Your own card markup, as an HTML string (instead of listingCard). */
  render?: (item: ListingItem, index: number) => string;
  /** The n-th ad (0, 1, 2…); see AdSlot's load. None = no ads. */
  loadAd?: (n: number) => AdCreative | null | Promise<AdCreative | null>;
  /** The first ad after this many cards (3), then one after every adEvery (6; 0 = only the first). */
  adFirst?: number;
  adEvery?: number;
  /** More AdSlot options (fallback, label, margin, words); size is 'infeed'. */
  ad?: Partial<AdSlotProps>;
  words?: Words<'more' | 'loading' | 'end' | 'error' | 'retry' | 'loaded' | 'empty'>;
  onSave?: (saved: boolean, id: string | null, item: ListingItem) => unknown;
  onOpen?: (id: string | null, event: MouseEvent, item: ListingItem) => void;
  onLoad?: (items: ListingItem[], page: number) => void;
  onAdImpression?: (info: AdInfo) => void;
  onAdClick?: (info: AdInfo) => void;
}
/** <ListingGrid :items="results" :load="nextPage" /> — template ref → ListingGridHandle */
export const ListingGrid: GeckoComponent<ListingGridProps>;

/* ---------------- SellerBadge ---------------- */
export type SellerAction = 'contact' | 'follow' | (string & {}) | { id: string; label?: string; icon?: string; primary?: boolean };
export interface SellerBadgeHandle {
  readonly el: HTMLElement;
  readonly following: boolean;
  /** Fill or empty the Follow heart (no @follow). */
  setFollowing(on: boolean): SellerBadgeHandle;
  destroy(): void;
}
export interface SellerBadgeProps {
  name: string;
  /** A photo URL (else initials on a tinted circle). */
  photo?: string;
  initials?: string;
  tone?: Person['tone'];
  /** The name links here. */
  href?: string;
  verified?: boolean;
  /** 'top' (words.levels.top = 'Top lender') or any key you add to words.levels. */
  level?: string;
  /** A short line under the name (card). */
  location?: string;
  rating?: number | null;
  reviews?: number | null;
  rentals?: number | null;
  /** Minutes (60 → 'Replies within an hour') or your own text. */
  reply?: number | string | null;
  /** Member since: 2021, '2021-03' or a Date (only the year shows). */
  since?: number | string | Date | null;
  layout?: 'row' | 'card';
  /** Card buttons (default ['contact', 'follow']). */
  actions?: SellerAction[];
  /** The Follow heart (v-model:following). */
  following?: boolean;
  'onUpdate:following'?: (on: boolean) => void;
  words?: Words<'verified' | 'verifiedHint' | 'rating' | 'noRating' | 'reviews' | 'rentals' | 'since' | 'reply' | 'contact' | 'follow' | 'following' | 'ratingOf'> & { levels?: Record<string, string> };
  onContact?: (badge: SellerBadgeHandle) => void;
  /** May return a promise: if it fails the heart goes back. */
  onFollow?: (on: boolean, badge: SellerBadgeHandle) => unknown;
  onAction?: (id: string, badge: SellerBadgeHandle) => void;
}
/** <SellerBadge name="Somchai P." verified layout="card" /> — template ref → SellerBadgeHandle */
export const SellerBadge: GeckoComponent<SellerBadgeProps>;

/* ---------------- AdSlot ---------------- */
export type AdSize = 'leaderboard' | 'mobile-banner' | 'rectangle' | 'skyscraper' | 'billboard' | 'infeed' | { w: number; h: number };
/** An ad: your own HTML, or a picture with a link and texts. */
export type AdCreative = { html: string } | { image?: string; href?: string; title?: string; alt?: string; text?: string; brand?: string; cta?: string };
export interface AdInfo {
  size: AdSize;
  /** The size shown now ('mobile-banner' for a narrow leaderboard). */
  fit: string;
  index: number;
  creative: AdCreative | null;
  house: boolean;
  slot: HTMLElement;
  href?: string;
  event?: Event;
}
export interface AdSlotHandle {
  readonly el: HTMLElement;
  readonly loaded: boolean;
  readonly state: 'waiting' | 'loading' | 'shown' | 'fallback' | 'empty';
  readonly creative: AdCreative | null;
  /** Ask for a new ad (the old one fades out first). */
  reload(): AdSlotHandle;
  update(options: Partial<AdSlotProps>): AdSlotHandle;
  destroy(): void;
}
export interface AdSlotProps {
  size?: AdSize;
  /** The ad, sync or a promise; null = no ad. */
  load?: (info: AdInfo) => AdCreative | null | Promise<AdCreative | null>;
  /** When there is no ad: null folds it away; a creative; { href, text, sub } = a house "Advertise here"; or a function. */
  fallback?: AdCreative | { href: string; text?: string; sub?: string } | null | ((info: AdInfo) => unknown);
  /** Ask only when it comes near the screen (true; false = now). */
  lazy?: boolean;
  margin?: string;
  /** The "Ad" tag (true), your own text, or false. */
  label?: boolean | string;
  /** e.g. '_blank' for creative links. */
  target?: string;
  /** Passed back in info (feeds). */
  index?: number;
  words?: Words<'ad' | 'sponsored' | 'loading' | 'advertise' | 'advertiseSub'>;
  /** Seen: ≥ 50 % in view for 1 s, once per creative. */
  onImpression?: (info: AdInfo) => void;
  /** The ad was clicked (info.event.preventDefault() is allowed). */
  onClick?: (info: AdInfo) => void;
  onLoad?: (info: AdInfo) => void;
  onError?: (error: unknown) => void;
}
/** <AdSlot size="leaderboard" :load="getAd" /> — template ref → AdSlotHandle */
export const AdSlot: GeckoComponent<AdSlotProps>;

/* ---------------- Tracker ---------------- */
export interface TrackerStage {
  id: string | number;
  /** The name (default: the id). */
  label?: string;
  /** When it happened ('Mon 10:00'). */
  time?: string;
  /** A second line ('Order #1042'). */
  sub?: string;
  /** Shown as "Expected by {time}" until the stage is done. */
  expected?: string;
  /** 'warn' (late, amber) | 'bad' (a problem, red). */
  flag?: 'warn' | 'bad' | '' | null;
  /** The short line that explains the flag. */
  note?: string;
}
export interface TrackerHandle {
  readonly el: HTMLElement;
  /** The current stage id. */
  readonly value: string | number | null;
  readonly index: number;
  readonly stage: TrackerStage | null;
  /** Move to a stage (animated). Quiet unless { silent: false }. */
  set(id: string | number, options?: { animate?: boolean; silent?: boolean }): TrackerHandle;
  /** One stage on (emits @change). */
  next(): TrackerHandle;
  prev(): TrackerHandle;
  update(options: Partial<TrackerProps>): TrackerHandle;
  destroy(): void;
}
export interface TrackerProps extends ModelProps<string | number> {
  stages: TrackerStage[];
  /** The last stage, once reached, is drawn ticked (true). */
  finish?: boolean;
  /** 'auto' (a row when there is room, a list when narrow) | 'horizontal' | 'vertical'. */
  direction?: 'auto' | 'horizontal' | 'vertical';
  /** auto: px each stage needs to stay in a row (120). */
  minStage?: number;
  size?: '' | 'sm';
  words?: Words<'label' | 'done' | 'now' | 'todo' | 'warn' | 'bad' | 'expected' | 'moved'>;
  /** After next() / prev() (a v-model change is quiet). */
  onChange?: (id: string | number, stage: TrackerStage) => void;
}
/** <Tracker v-model="stage" :stages="stages" /> — template ref → TrackerHandle */
export const Tracker: GeckoComponent<TrackerProps>;

/* ---------------- SegProgress ---------------- */
export interface SegProgressValue { index: number; fraction: number }
export interface SegProgressHandle {
  readonly el: HTMLElement;
  readonly value: SegProgressValue;
  readonly index: number;
  readonly playing: boolean;
  readonly ended: boolean;
  /** Go to a step (and how full its bar is). Quiet unless { silent: false }. */
  set(value: number | SegProgressValue, options?: { animate?: boolean; silent?: boolean }): SegProgressHandle;
  next(): SegProgressHandle;
  prev(): SegProgressHandle;
  play(): SegProgressHandle;
  pause(): SegProgressHandle;
  update(options: Partial<SegProgressProps>): SegProgressHandle;
  destroy(): void;
}
export interface SegProgressProps extends ModelProps<number> {
  /** How many steps (4), or give `steps`. */
  count?: number;
  /** Step names, shown after the label and read out. */
  steps?: string[];
  /** How full the current bar is (0–1), when duration is 0. */
  fraction?: number;
  /** Seconds per step: > 0 fills by itself like stories (0 = you set the fraction). */
  duration?: number;
  /** With duration: start playing at once (true). */
  autoplay?: boolean;
  /** With duration: play (true) or pause (false). */
  playing?: boolean;
  /** With duration: after the last step start again. */
  loop?: boolean;
  /** Every bar is a button (arrow keys too). */
  jump?: boolean;
  /** The "Step 2 of 4" line (true). */
  label?: boolean;
  /** The pause / play button (default: shown when duration > 0). */
  toggle?: boolean;
  /** 'media': white bars for on top of a photo or video. */
  look?: '' | 'media';
  size?: '' | 'sm' | 'lg';
  words?: Words<'step' | 'label' | 'steps' | 'goTo' | 'pause' | 'play'>;
  /** A new step started (by time, a tap, next() or prev()). */
  onStep?: (index: number, handle: SegProgressHandle) => void;
  /** The last step is full. */
  onEnd?: (handle: SegProgressHandle) => void;
  /** The step changed (not on every frame). */
  onChange?: (value: SegProgressValue) => void;
}
/** <SegProgress v-model="step" :steps="['Bike', 'Dates', 'Pay']" jump /> — template ref → SegProgressHandle */
export const SegProgress: GeckoComponent<SegProgressProps>;

/* ---------------- Completeness ---------------- */
export interface CompletenessItem {
  id: string | number;
  label?: string;
  /** Its share of the whole (weights need not add up to 100). */
  weight?: number;
  done?: boolean;
  /** A hint under a missing item. */
  sub?: string;
  [key: string]: unknown;
}
export interface CompletenessHandle {
  readonly el: HTMLElement;
  /** Copies of the items. */
  readonly value: CompletenessItem[];
  /** 0–100. */
  readonly percent: number;
  readonly folded: boolean;
  set(items: CompletenessItem[], options?: { animate?: boolean }): CompletenessHandle;
  /** Mark one done (animates, emits @change). */
  complete(id: string | number): CompletenessHandle;
  /** Fold to the badge (only when complete) or open it. */
  fold(on?: boolean): CompletenessHandle;
  update(options: Partial<CompletenessProps>): CompletenessHandle;
  destroy(): void;
}
export interface CompletenessProps extends ModelProps<CompletenessItem[]> {
  /** The heading (default words.title, "Your profile"). */
  title?: string;
  /** Ring size in px (64). */
  size?: number;
  /** The "next best thing" line (true). */
  hint?: boolean;
  /** Glow + confetti at 100 % (true). */
  celebrate?: boolean;
  /** At 100 % fold to a compact "Complete" badge (true). */
  fold?: boolean;
  /** Seconds before it folds (1.4). */
  foldDelay?: number;
  words?: Words<'title' | 'pct' | 'next' | 'gain' | 'done' | 'todo' | 'complete' | 'allDone' | 'show' | 'hide'>;
  /** A missing item (or the hint) was pressed: open the right form. */
  onPick?: (item: CompletenessItem, handle: CompletenessHandle) => void;
  /** After complete(id). */
  onChange?: (items: CompletenessItem[]) => void;
  /** Reached 100 %. */
  onComplete?: (handle: CompletenessHandle) => void;
}
/** <Completeness v-model="steps" @pick="(item) => open(item.id)" /> — template ref → CompletenessHandle */
export const Completeness: GeckoComponent<CompletenessProps>;

/* ---------------- GoalBar ---------------- */
export interface GoalMilestone { at: number; label?: string }
export interface GoalBarHandle {
  readonly el: HTMLElement;
  readonly value: number;
  /** Move to a new amount (counts and fills). Quiet unless { silent: false }. */
  set(value: number, options?: { animate?: boolean; silent?: boolean }): GoalBarHandle;
  update(options: Partial<GoalBarProps>): GoalBarHandle;
  destroy(): void;
}
export interface GoalBarProps {
  /** The amount so far (shown; a new one counts and fills to it). */
  value?: number;
  /** The goal or the budget (100). */
  target?: number;
  /** 'goal': past the target is good · 'budget': near it warns, past it is bad. */
  mode?: 'goal' | 'budget';
  /** budget: the share where it turns amber (0.8). */
  warnAt?: number;
  milestones?: GoalMilestone[];
  /** Where you should be by today (a ghost bar + ahead / behind); null = none. */
  expected?: number | null;
  /** Amount text, e.g. (n) => '฿' + n.toLocaleString(). */
  format?: (n: number) => string;
  /** Words above the amount ('December sales'). */
  title?: string;
  /** The target label under the bar (true). */
  showTarget?: boolean;
  /** goal: glow + confetti when reached (true). */
  celebrate?: boolean;
  words?: Words<'label' | 'of' | 'toGo' | 'reached' | 'overGoal' | 'left' | 'overBudget' | 'target' | 'budget' | 'expected' | 'ahead' | 'behind' | 'onPlan' | 'underPlan' | 'overPlan'>;
  /** goal: crossed the target going up. */
  onReach?: (value: number, handle: GoalBarHandle) => void;
  /** budget: crossed 100 % going up. */
  onOver?: (value: number, handle: GoalBarHandle) => void;
  /** A milestone was passed going up. */
  onMilestone?: (milestone: GoalMilestone, handle: GoalBarHandle) => void;
  /** After ref.set(n, { silent: false }). */
  onChange?: (value: number) => void;
}
/** <GoalBar :value="sales" :target="60000" :format="baht" /> — template ref → GoalBarHandle */
export const GoalBar: GeckoComponent<GoalBarProps>;

/* ---------------- UploadQueue ---------------- */
export type QueueStatus = 'queued' | 'uploading' | 'paused' | 'done' | 'error';
export interface QueueItem {
  id: string;
  name: string;
  size: number;
  type: string;
  kind: 'image' | 'pdf' | 'sheet' | 'archive' | 'media' | 'doc';
  status: QueueStatus;
  /** 0–1. */
  progress: number;
  error: string;
  /** What your upload function resolved with. */
  result: unknown;
  file: File | null;
}
/** A file, or something that describes one (rows you drive by hand). */
export type QueueInput = File | { name: string; size?: number; type?: string; id?: string | number; file?: File };
export interface QueueTotals { pct: number; done: number; total: number; speed: number; left: number }
export interface QueueUploadContext {
  /** progress(0…1) or progress(loadedBytes, totalBytes). */
  progress: (loaded: number, total?: number) => void;
  /** Aborts on pause, remove or cancel. */
  signal: AbortSignal;
  id: string;
  /** How far it got before a pause (0–1). */
  resumeFrom: number;
  attempt: number;
}
export interface UploadQueueHandle {
  readonly el: HTMLElement;
  readonly value: QueueItem[];
  readonly items: QueueItem[];
  /** Something is queued or uploading. */
  readonly busy: boolean;
  /** Hand it files (a FileList, an array or one file) → the new items. */
  add(files: FileList | QueueInput | QueueInput[]): QueueItem[];
  pause(id: string): UploadQueueHandle;
  resume(id: string): UploadQueueHandle;
  retry(id: string): UploadQueueHandle;
  remove(id: string): UploadQueueHandle;
  pauseAll(): UploadQueueHandle;
  resumeAll(): UploadQueueHandle;
  cancelAll(): UploadQueueHandle;
  clearDone(): UploadQueueHandle;
  /** Drive a row by hand. */
  progress(id: string, fraction: number): UploadQueueHandle;
  done(id: string, result?: unknown): UploadQueueHandle;
  fail(id: string, message?: string): UploadQueueHandle;
  collapse(on?: boolean): UploadQueueHandle;
  update(options: Partial<UploadQueueProps>): UploadQueueHandle;
  destroy(): void;
}
export interface UploadQueueProps {
  /** Your upload (the File, or the item when you added a description): a promise; call progress(); stop when signal aborts. Without it, drive rows by hand. */
  upload?: (file: File | QueueItem, context: QueueUploadContext) => Promise<unknown>;
  /** The first list (only read when it mounts; later use add()). */
  items?: QueueInput[];
  /** Uploads at the same time (2). */
  parallel?: number;
  /** Finished rows fold into a "5 done" group (true). */
  fold?: boolean;
  /** ms a finished row stays first (1200). */
  foldDelay?: number;
  /** Only the header shows. */
  collapsed?: boolean;
  /** Sizes and speeds (bytes → '2.4 MB'). */
  format?: (bytes: number) => string;
  words?: Record<string, string | ((...a: any[]) => string)>;
  /** An item was added, removed or changed status (not on every percent). */
  onChange?: (items: QueueItem[], handle: UploadQueueHandle) => void;
  /** At most once a frame while bytes move. */
  onProgress?: (items: QueueItem[], totals: QueueTotals, handle: UploadQueueHandle) => void;
  /** Nothing is queued, uploading or paused any more. */
  onDone?: (items: QueueItem[], handle: UploadQueueHandle) => void;
  onError?: (item: QueueItem, error: unknown, handle: UploadQueueHandle) => void;
}
/** <UploadQueue ref="queue" :upload="send" @change="(items) => (files = items)" /> — queue.value.add(files); template ref → UploadQueueHandle */
export const UploadQueue: GeckoComponent<UploadQueueProps>;

/* ---------------- UsageBar ---------------- */
export interface UsagePart {
  id: string | number;
  label?: string;
  value: number;
  /** Any CSS colour ('' = the kit's hues in turn). */
  color?: string;
}
export interface UsageBarHandle {
  readonly el: HTMLElement;
  readonly value: UsagePart[];
  readonly used: number;
  readonly state: 'ok' | 'warn' | 'over';
  /** New parts: each glides to its size. */
  set(parts: UsagePart[]): UsageBarHandle;
  update(options: Partial<UsageBarProps>): UsageBarHandle;
  /** Light up one part (null = none). */
  highlight(id: string | number | null): void;
  destroy(): void;
}
export interface UsageBarProps {
  /** The parts (shown; a new array glides to it). */
  parts?: UsagePart[];
  /** The limit (0 / null = none: the bar is the sum of the parts). */
  total?: number | null;
  /** used / total where the summary turns warm (0.85). */
  warnAt?: number;
  /** Amount text (default bytes → KB / MB / GB). */
  format?: (n: number) => string;
  title?: string;
  size?: '' | 'sm' | 'lg';
  /** The list of parts under the bar (true). */
  legend?: boolean;
  /** The "x of y used · z left" line (true). */
  summary?: boolean;
  /** Each part's % in the legend too. */
  percent?: boolean;
  words?: Words<'label' | 'used' | 'usedOnly' | 'left' | 'over' | 'full' | 'free' | 'part'>;
  /** A legend item was pressed (it makes them buttons). */
  onSelect?: (part: UsagePart, handle: UsageBarHandle) => void;
}
/** <UsageBar :parts="parts" :total="15e9" title="Storage" /> — template ref → UsageBarHandle */
export const UsageBar: GeckoComponent<UsageBarProps>;

/* ---------------- TimeLeft ---------------- */
export interface TimeLeftHandle {
  readonly el: HTMLElement;
  /** ms left (below 0 when late). */
  readonly left: number;
  readonly state: 'normal' | 'warn' | 'over' | 'ended';
  /** 0–1 of the span left. */
  readonly fraction: number;
  /** What a screen reader hears. */
  readonly label: string;
  update(options: Partial<TimeLeftProps>): TimeLeftHandle;
  start(): TimeLeftHandle;
  stop(): TimeLeftHandle;
  destroy(): void;
}
export interface TimeLeftProps {
  /** When the span began (the ring is full here). */
  start?: Date | string | number;
  /** When it ends (the ring is empty here). */
  end: Date | string | number;
  /** A clock function, or a moment the clock runs on from (tests, demos). */
  now?: (() => number) | Date | string | number;
  /** Warn when this share of the span is left (0.15); above 1 = ms left. */
  warnAt?: number;
  /** After the end, count the time late (true); false = stop at "Time's up". */
  overtime?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** The line under the ring: text, false for none, or leave it for words.label(time). */
  label?: string | false;
  locale?: string;
  /** How the end is written in the label. */
  timeFormat?: (end: Date) => string;
  words?: Words<'left' | 'late' | 'ended' | 'over' | 'label' | 'days' | 'hours' | 'minutes' | 'lessThanMinute' | 'leftLong' | 'lateLong' | 'warnSay' | 'endSay'> & { units?: { d?: string; h?: string; m?: string; s?: string } };
  onWarn?: (handle: TimeLeftHandle) => void;
  /** The time ran out (only when it crosses the end). */
  onEnd?: (handle: TimeLeftHandle) => void;
  /** Once a minute while late. */
  onOvertime?: (msLate: number, handle: TimeLeftHandle) => void;
  onTick?: (msLeft: number, handle: TimeLeftHandle) => void;
}
/** <TimeLeft :start="pickupAt" :end="returnAt" @end="markLate" /> — template ref → TimeLeftHandle */
export const TimeLeft: GeckoComponent<TimeLeftProps>;

/* ---------------- marketplace, part 2 ---------------- */
type Moment = Date | string | number;
type ElementTarget = Element | string | { value: Element | null | undefined } | null;

/* ---------------- BookBar ---------------- */
export interface BookBarHandle {
  readonly el: HTMLElement;
  /** Is the bar on screen now? */
  readonly shown: boolean;
  /** Show / hide it (only for a bar without `watch`). */
  show(): BookBarHandle;
  hide(): BookBarHandle;
  update(options: Partial<BookBarProps>): BookBarHandle;
  destroy(): void;
}
export interface BookBarProps {
  /** The price per unit. */
  price: number;
  /** 'day' (default) | 'night' | 'hour' | 'week' | 'month' | any word. */
  unit?: string;
  /** An old price, struck through. */
  was?: number | null;
  /** The picked dates: a ready label, or { start, end } (written with formatRange); null = "Add dates". */
  dates?: string | { start: DateLike; end: DateLike } | null;
  count?: 'days' | 'nights';
  /** The total, shown in the button ("Book · ฿1,000"). */
  total?: number | null;
  /** A small line under the dates. */
  note?: string;
  /** Your own button text. */
  cta?: string;
  /** The booking box (a template ref, an element or a selector): the bar shows while it is out of sight. */
  watch?: ElementTarget;
  /** The scrolling box `watch` is in (default: the page). */
  root?: ElementTarget;
  /** Only on screens narrower than this (768); 0 = always. */
  below?: number;
  /** Fixed to the bottom of the screen (true), or at the bottom of its positioned parent. */
  fixed?: boolean;
  /** Without `watch`: show (true) or hide (false). */
  open?: boolean;
  format?: (n: number) => string;
  locale?: string;
  words?: Words<'label' | 'per' | 'was' | 'addDates' | 'changeDates' | 'book' | 'bookTotal' | 'busy' | 'done' | 'failed'> & { units?: Record<string, string> };
  /** The button: may return a promise (busy, then a tick); false / a rejection shakes it. */
  onBook?: (bar: BookBarHandle) => unknown;
  onDates?: (bar: BookBarHandle) => void;
  onShow?: (bar: BookBarHandle) => void;
  onHide?: (bar: BookBarHandle) => void;
}
/** <BookBar :price="250" :dates="range" :total="1000" :watch="box" @book="book" /> — template ref → BookBarHandle */
export const BookBar: GeckoComponent<BookBarProps>;

/* ---------------- BookingRequest ---------------- */
export type BookingRequestStatus = 'pending' | 'accepted' | 'declined' | 'expired';
export interface BookingRequestHandle {
  readonly el: HTMLElement;
  readonly status: BookingRequestStatus;
  /** The reason picked when declining. */
  readonly reason: string;
  set(status: BookingRequestStatus, options?: { reason?: string; animate?: boolean; silent?: boolean }): BookingRequestHandle;
  update(options: Partial<BookingRequestProps>): BookingRequestHandle;
  destroy(): void;
}
export interface BookingRequestProps extends ModelProps<BookingRequestStatus> {
  /** tone: an avatar colour. */
  renter: Person & { rating?: number; trips?: number; verified?: boolean };
  listing?: { title: string; image?: string };
  dates?: string | { start: DateLike; end: DateLike } | null;
  count?: 'days' | 'nights';
  /** What the renter pays. */
  total?: number | null;
  /** What the owner gets. */
  earn?: number | null;
  message?: string;
  /** When it was asked (the bar is full here). */
  sentAt?: Moment;
  /** The answer is due (the bar is empty here); none = no bar. */
  expiresAt?: Moment;
  /** A clock, or a moment the clock runs on from (tests, demos). */
  now?: Moment | (() => number);
  /** The bar turns warm in this last part (0.25). */
  warnAt?: number;
  /** The chips for Decline; [] = decline at once. */
  reasons?: string[];
  format?: (n: number) => string;
  locale?: string;
  words?: Record<string, unknown>;
  onAccept?: (req: BookingRequestHandle) => unknown;
  onDecline?: (reason: string, req: BookingRequestHandle) => unknown;
  onMessage?: (req: BookingRequestHandle) => void;
  onExpire?: (req: BookingRequestHandle) => void;
  onChange?: (status: BookingRequestStatus, req: BookingRequestHandle) => void;
}
/** <BookingRequest v-model="status" :renter="…" :expires-at="dueAt" @accept="accept" /> — template ref → BookingRequestHandle */
export const BookingRequest: GeckoComponent<BookingRequestProps>;

/* ---------------- CompareTray ---------------- */
export interface CompareItem { id: string | number; title: string; image?: string; sub?: string }
export interface CompareTrayHandle {
  readonly el: HTMLElement;
  readonly items: CompareItem[];
  has(id: string | number): boolean;
  /** fromEl: the card or its photo, where the flying copy starts. false when full or already in. */
  add(item: CompareItem, fromEl?: Element | string | null): boolean;
  remove(id: string | number): boolean;
  /** true when the item is in the tray afterwards. */
  toggle(item: CompareItem, fromEl?: Element | string | null): boolean;
  clear(): CompareTrayHandle;
  set(items: CompareItem[]): CompareTrayHandle;
  update(options: Partial<CompareTrayProps>): CompareTrayHandle;
  destroy(): void;
}
export interface CompareTrayProps extends ModelProps<CompareItem[]> {
  /** Places in the tray (3). */
  max?: number;
  /** The Compare button turns on from this many (2). */
  minimum?: number;
  /** Fixed to the bottom of the screen (true), or inside its positioned parent. */
  fixed?: boolean;
  words?: Record<string, unknown>;
  onChange?: (items: CompareItem[], tray: CompareTrayHandle) => void;
  onCompare?: (items: CompareItem[], tray: CompareTrayHandle) => void;
  onFull?: (item: CompareItem, tray: CompareTrayHandle) => void;
}
/** <CompareTray v-model="picked" ref="tray" @compare="open" /> — tray.value.add(item, imgEl) flies a photo in. */
export const CompareTray: GeckoComponent<CompareTrayProps>;

/* ---------------- SavedSearch ---------------- */
export interface SavedSearchValue { frequency: string; name: string }
export interface SavedSearchHandle {
  readonly el: HTMLElement;
  readonly value: SavedSearchValue | null;
  /** Is the panel open? */
  readonly open: boolean;
  show(): SavedSearchHandle;
  hide(): SavedSearchHandle;
  set(value: SavedSearchValue | null, options?: { animate?: boolean }): SavedSearchHandle;
  update(options: Partial<SavedSearchProps>): SavedSearchHandle;
  destroy(): void;
}
export interface SavedSearchProps extends ModelProps<SavedSearchValue | null>, OpenProps {
  /** What is being saved, shown as chips. */
  filters?: string[];
  /** The name to suggest (default: the filters joined). */
  name?: string;
  /** 'instant' | 'daily' | 'weekly', or your own (named in words.frequencies). */
  frequencies?: string[];
  /** The one picked first ('daily'). */
  frequency?: string;
  /** New matches, shown on the button while the alert is on. */
  newCount?: number;
  words?: Record<string, unknown>;
  onSave?: (value: SavedSearchValue, ss: SavedSearchHandle) => unknown;
  onRemove?: (ss: SavedSearchHandle) => unknown;
  onChange?: (value: SavedSearchValue | null, ss: SavedSearchHandle) => void;
  onOpen?: (ss: SavedSearchHandle) => void;
  onClose?: (ss: SavedSearchHandle) => void;
}
/** <SavedSearch v-model="alert" :filters="chips" @save="save" /> — template ref → SavedSearchHandle */
export const SavedSearch: GeckoComponent<SavedSearchProps>;

/* ---------------- OfferBox ---------------- */
export type OfferZone = 'great' | 'good' | 'low' | 'tooLow';
export type OfferStatus = 'draft' | 'sent' | 'countered' | 'accepted' | 'declined';
export interface OfferBoxHandle {
  readonly el: HTMLElement;
  readonly value: number;
  readonly zone: OfferZone;
  readonly status: OfferStatus;
  /** The owner's price when countered. */
  readonly counter: number | null;
  set(amount: number, options?: { silent?: boolean }): OfferBoxHandle;
  setStatus(status: OfferStatus, options?: { amount?: number; animate?: boolean }): OfferBoxHandle;
  update(options: Partial<OfferBoxProps>): OfferBoxHandle;
  destroy(): void;
}
export interface OfferBoxProps extends ModelProps<number> {
  /** The asking price per unit. */
  asking: number;
  unit?: string;
  /** How many units; above 1 adds a total. */
  units?: number;
  /** The owner's lowest price (only its effect shows). */
  min?: number | null;
  /** Below min, Send stays off (true). */
  strict?: boolean;
  step?: number;
  /** "−x %" chips ([5, 10, 15]). */
  chips?: number[];
  /** The message box (true). */
  message?: boolean;
  status?: OfferStatus;
  counter?: number | null;
  format?: (n: number) => string;
  locale?: string;
  words?: Record<string, unknown>;
  onChange?: (amount: number, info: { zone: OfferZone; total: number }, offer: OfferBoxHandle) => void;
  onSend?: (offer: { amount: number; total: number; message: string }, box: OfferBoxHandle) => unknown;
  /** Accepting the owner's counter offer. */
  onAccept?: (amount: number, offer: OfferBoxHandle) => unknown;
  onAgain?: (offer: OfferBoxHandle) => void;
}
/** <OfferBox v-model="offer" :asking="250" :units="7" @send="send" /> — template ref → OfferBoxHandle */
export const OfferBox: GeckoComponent<OfferBoxProps>;

/* ---------------- SlotBid ---------------- */
export interface SlotBidInfo { rank: number; views: number; days: number | null; total: number }
export interface SlotBidHandle {
  readonly el: HTMLElement;
  readonly value: number;
  /** 1… or 0 when the bid is too low to be shown. */
  readonly rank: number;
  readonly days: number | null;
  set(bid: number, options?: { silent?: boolean }): SlotBidHandle;
  update(options: Partial<SlotBidProps>): SlotBidHandle;
  destroy(): void;
}
export interface SlotBidProps extends ModelProps<number> {
  /** The other daily bids. */
  bids: number[];
  /** Places shown (5); the rest are "Not shown". */
  spots?: number;
  /** Views a day by place, or (rank) => n. */
  views?: number[] | ((rank: number) => number);
  min?: number;
  max?: number;
  step?: number;
  /** null = no days and total. */
  days?: number | null;
  /** The days to pick from ([3, 7, 14, 30]); [] = fixed. */
  dayChoices?: number[];
  /** A line under the title. */
  label?: string;
  format?: (n: number) => string;
  locale?: string;
  words?: Record<string, unknown>;
  onChange?: (bid: number, info: SlotBidInfo, sb: SlotBidHandle) => void;
  onSubmit?: (bid: SlotBidInfo & { bid: number }, sb: SlotBidHandle) => unknown;
}
/** <SlotBid v-model="bid" :bids="others" @submit="place" /> — template ref → SlotBidHandle */
export const SlotBid: GeckoComponent<SlotBidProps>;

export {};
