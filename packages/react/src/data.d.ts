import type * as React from 'react';
import type { HostProps, Mounted, IconLike, DateLike } from './core.js';
import type { Person } from './basics.js';

type Ref<H> = React.RefAttributes<Mounted<H>>;
type Words<K extends string> = Partial<Record<K, string | ((...a: any[]) => string)>>;

/* ---------- Accordion ---------- */
export interface AccordionItem {
  /** Defaults to its position (1, 2, 3…). */
  id?: string | number;
  /** The heading: text or any React content. */
  title: React.ReactNode;
  /** A small line under the title. */
  sub?: string;
  /** An icon before the title. */
  icon?: string;
  /** A small count or word at the end of the heading. */
  badge?: string | number;
  /** What the panel shows when open (React content). */
  content?: React.ReactNode;
  /** Starts open (when neither value nor defaultValue is given). */
  open?: boolean;
  disabled?: boolean;
}
export interface AccordionHandle {
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
  /** The open ids. */
  readonly value: string[];
  isOpen(id: string | number): boolean;
  open(id: string | number): boolean;
  close(id: string | number): boolean;
  toggle(id: string | number): boolean;
  /** Only with multiple. */
  openAll(): boolean;
  closeAll(): void;
  /** Hide what doesn't match and mark hits; returns how many match. (Marks split the text React drew: clear it before that text changes.) */
  filter(text: string, options?: { open?: boolean }): number;
  destroy(): void;
}
export interface AccordionProps extends HostProps {
  items: AccordionItem[];
  /** The open ids (controlled). */
  value?: (string | number)[];
  /** The open ids to start with. */
  defaultValue?: (string | number)[];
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
/** <Accordion items={[{ id: 'pay', title: 'Payment', content: <PaymentForm /> }]} /> */
export const Accordion: React.ForwardRefExoticComponent<AccordionProps & Ref<AccordionHandle>>;

/* ---------- Carousel ---------- */
export interface CarouselHandle {
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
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
export interface CarouselProps extends HostProps {
  /** Each child is one slide. */
  children?: React.ReactNode;
  /** The current slide (controlled). */
  value?: number;
  /** The slide to start on (vanilla `start`). */
  defaultValue?: number;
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
  words?: Words<'label' | 'prev' | 'next' | 'slide' | 'goTo' | 'pause' | 'play'>;
  onChange?: (index: number, c: CarouselHandle) => void;
}
/** <Carousel perView={{ 0: 1, 640: 2 }}>{slides}</Carousel> */
export const Carousel: React.ForwardRefExoticComponent<CarouselProps & Ref<CarouselHandle>>;

/* ---------- BeforeAfter ---------- */
export interface BeforeAfterHandle { readonly root: HTMLElement; readonly el: HTMLElement; readonly value: number; set(value: number, animate?: boolean): BeforeAfterHandle; destroy(): void }
export interface BeforeAfterProps extends HostProps {
  /** The "before" side (React content, e.g. an <img>). */
  before?: React.ReactNode;
  /** The "after" side. */
  after?: React.ReactNode;
  /** Where the divider is, 0–100 (controlled). */
  value?: number;
  /** Where it starts (vanilla `start`, default 50). */
  defaultValue?: number;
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
  words?: Words<'before' | 'after' | 'label' | 'value'>;
  /** 0–100, while it moves. */
  onChange?: (value: number, ba: BeforeAfterHandle) => void;
}
/** <BeforeAfter before={<img …/>} after={<img …/>} /> */
export const BeforeAfter: React.ForwardRefExoticComponent<BeforeAfterProps & Ref<BeforeAfterHandle>>;

/* ---------- Tree ---------- */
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
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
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
export interface TreeProps extends HostProps {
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
  /** Selected ids (controlled; applied with select()). */
  value?: string | number | (string | number)[] | null;
  /** Selected ids to start with. */
  defaultValue?: string | number | (string | number)[] | null;
  /** Ticked ids (applied with check()). */
  checked?: (string | number)[];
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
/** <Tree items={folders} onSelect={…} /> */
export const Tree: React.ForwardRefExoticComponent<TreeProps & Ref<TreeHandle>>;

/* ---------- DataGrid ---------- */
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
export interface DataGridProps<R extends Row = Row> extends HostProps {
  columns: GridColumn<R>[];
  /** Applied in place with setRows() when it changes. */
  rows: R[];
  /** The id field (default 'id'). */
  id?: string;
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
/** <DataGrid columns={…} rows={…} /> */
export const DataGrid: React.ForwardRefExoticComponent<DataGridProps & Ref<DataGridHandle>>;

/* ---------- VirtualList ---------- */
export interface VirtualListHandle<T = any> {
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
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
export interface VirtualListProps<T = any> extends HostProps {
  /** An array, or just a count (the item is then its index). Applied in place with update(). */
  items: T[] | number;
  /** A React row. */
  renderItem?: (item: T, index: number) => React.ReactNode;
  /** Or: trusted HTML / a Node for each row. */
  render?: (item: T, index: number) => string | Node;
  /** px for every row, or 'auto' (measured as rows show). */
  rowHeight?: number | 'auto';
  /** With 'auto': the guess for rows not measured yet. */
  estimate?: number;
  /** Viewport height (px or CSS length); leave out to fill the element. */
  height?: number | string;
  /** Extra rows kept above and below the view. */
  overscan?: number;
  /** Keeps heights, selection and scroll place across item changes (default item.id ?? item.key ?? index). */
  itemKey?: (item: T, index: number) => unknown;
  /** A listbox with an active row and one picked row. */
  selectable?: boolean;
  /** Key of the picked row (controlled). */
  value?: unknown;
  /** Key of the picked row to start with. */
  defaultValue?: unknown;
  /** Name for screen readers. */
  label?: string;
  words?: Words<'label' | 'empty' | 'count'>;
  onSelect?: (item: T, index: number, list: VirtualListHandle<T>) => void;
  onRange?: (range: { start: number; end: number; rendered: number; count: number }, list: VirtualListHandle<T>) => void;
}
/** <VirtualList items={rows} renderItem={(r) => <Row r={r} />} /> */
export const VirtualList: React.ForwardRefExoticComponent<VirtualListProps & Ref<VirtualListHandle>>;

/* ---------- Timeline ---------- */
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
export interface TimelineProps extends HostProps {
  rows: TimelineRow[];
  /** Applied in place (add / update / remove) when it changes. */
  items: Booking[];
  /** First day shown (default today). */
  from?: DateLike;
  days?: number;
  locale?: string;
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
/** <Timeline rows={bikes} items={bookings} /> */
export const Timeline: React.ForwardRefExoticComponent<TimelineProps & Ref<TimelineHandle>>;

/* ---------- Calendar ---------- */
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
export interface CalendarProps extends HostProps {
  events?: CalendarEvent[];
  /** The month on show (applied with go()). */
  month?: DateLike;
  /** The picked day (controlled; applied with select()). */
  value?: DateLike | null;
  /** The picked day to start with. */
  defaultValue?: DateLike | null;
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
/** <Calendar events={…} onDay={…} /> */
export const Calendar: React.ForwardRefExoticComponent<CalendarProps & Ref<CalendarHandle>>;

/* ---------- Swipe ---------- */
export interface SwipeAction {
  id: string;
  label?: string;
  /** An icon name or any React node. */
  icon?: IconLike;
  tone?: 'good' | 'bad' | 'warn' | 'accent' | 'neutral';
  /** Running it slides the row off (and hides it). */
  remove?: boolean;
}
export interface SwipeItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'id'> {
  /** data-id (ctx.id in onAction). */
  id?: string | number;
  /** Shown when the row is pulled right (first = at the edge). */
  start?: SwipeAction[];
  /** Shown when the row is pulled left (first = at the edge, the one a long swipe runs). */
  end?: SwipeAction[];
  look?: 'both' | 'icons' | 'labels';
  /** Accessible name for the row (otherwise its text is read). */
  label?: string;
}
/** <SwipeItem id="b1" end={[…]}>row</SwipeItem> */
export const SwipeItem: React.ForwardRefExoticComponent<SwipeItemProps & React.RefAttributes<HTMLDivElement>>;

export interface SwipeContext { row: HTMLElement; id?: string; action: string; undo(): boolean }
export interface SwipeHandle {
  readonly el: HTMLElement;
  readonly openRow: HTMLElement | null;
  open(row: Element | string, side?: 'start' | 'end'): SwipeHandle;
  close(row?: Element | string): SwipeHandle;
  peek(row?: Element | string, side?: 'start' | 'end'): SwipeHandle;
  destroy(): void;
}
export interface SwipeActionsProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  /** A long swipe runs the edge action. */
  full?: boolean;
  /** How far (share of the row's width) a long swipe must go. */
  fullAt?: number;
  /** Opening one row shuts the others. */
  single?: boolean;
  /** A tiny buzz on phones when a long swipe is ready. */
  haptic?: boolean;
  /** A removed row is hidden, not taken out of the page (default true here: React owns the rows). */
  keepRows?: boolean;
  /** Return false to keep a row whose action has remove: true. */
  onAction?: (action: string, ctx: SwipeContext, sw: SwipeHandle) => boolean | void;
  onOpen?: (row: HTMLElement, side: 'start' | 'end', sw: SwipeHandle) => void;
  onClose?: (row: HTMLElement, sw: SwipeHandle) => void;
}
/** <SwipeActions onAction={…}>{rows}</SwipeActions> */
export const SwipeActions: React.ForwardRefExoticComponent<SwipeActionsProps & React.RefAttributes<HTMLElement>>;

/* ---------- Kanban ---------- */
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
export interface KanbanProps<T extends KanbanCard = KanbanCard> extends HostProps {
  columns: KanbanColumn[];
  /** In the order they show. Applied in place when it changes. */
  cards: T[];
  /** Draw each card with React. */
  renderCard?: (card: T) => React.ReactNode;
  /** Or: trusted HTML for each card. */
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
/** <Kanban columns={…} cards={…} renderCard={(c) => <Card c={c} />} /> */
export const Kanban: React.ForwardRefExoticComponent<KanbanProps<any> & Ref<KanbanHandle>>;

/* ---------- Notifications ---------- */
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
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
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
export interface NotificationsProps extends HostProps {
  /** Applied in place when it changes. */
  items: NotificationItem[];
  /** Today · Yesterday · Earlier. */
  group?: boolean;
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
  onChange?: (unread: number, nf: NotificationsHandle) => void;
}
/** <Notifications items={…} /> */
export const Notifications: React.ForwardRefExoticComponent<NotificationsProps & Ref<NotificationsHandle>>;

/* ---------- Activity ---------- */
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
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
  readonly items: ActivityItem[];
  add(item: ActivityItem | ActivityItem[]): void;
  remove(id: string | number): ActivityHandle;
  set(items: ActivityItem[]): ActivityHandle;
  play(): ActivityHandle;
  destroy(): void;
}
export interface ActivityProps extends HostProps {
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
/** <Activity items={…} /> */
export const Activity: React.ForwardRefExoticComponent<ActivityProps & Ref<ActivityHandle>>;

/* ---------- Pagination ---------- */
export interface PaginationHandle {
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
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
export interface PaginationProps extends HostProps {
  /** Number of items. */
  total: number;
  /** The page, from 1 (controlled). */
  value?: number;
  /** The page to start on (vanilla `page`). */
  defaultValue?: number;
  pageSize?: number;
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
/** <Pagination total={240} value={page} onChange={setPage} /> */
export const Pagination: React.ForwardRefExoticComponent<PaginationProps & Ref<PaginationHandle>>;

/* ---------- Breadcrumbs ---------- */
export interface Crumb { label: string; href?: string; icon?: string; id?: string | number }
export interface BreadcrumbsHandle { readonly root: HTMLElement; readonly el: HTMLElement; readonly items: Crumb[]; set(items: Crumb[], options?: { animate?: boolean }): void; expand(): void; destroy(): void }
export interface BreadcrumbsProps extends HostProps {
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
/** <Breadcrumbs items={…} onNavigate={…} /> */
export const Breadcrumbs: React.ForwardRefExoticComponent<BreadcrumbsProps & Ref<BreadcrumbsHandle>>;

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
export interface NavbarProps extends HostProps {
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
/** <Navbar variant="row" links={…} current={page} user={me} onNavigate={…} /> */
export const Navbar: React.ForwardRefExoticComponent<NavbarProps & Ref<NavbarHandle>>;

/* ---------- Skeleton ---------- */
export interface SkeletonHandle {
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
  readonly content: HTMLElement;
  readonly busy: boolean;
  reveal(content?: undefined, options?: { stagger?: boolean }): Promise<void>;
  loading(on?: boolean): Promise<void>;
  destroy(options?: { keep?: boolean }): void;
}
export interface SkeletonProps extends HostProps {
  /** The real content. */
  children?: React.ReactNode;
  /** true: placeholders; false: the content rises into place (default true). */
  loading?: boolean;
  /** custom: every element in the children with data-sk becomes a grey block of its own size. */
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
/** <Skeleton loading={!data}>{data && <List data={data} />}</Skeleton> */
export const Skeleton: React.ForwardRefExoticComponent<SkeletonProps & Ref<SkeletonHandle>>;

/* ---------- Alert ---------- */
export interface AlertAction { label: string; primary?: boolean; run?: (a: AlertHandle, button: HTMLButtonElement) => unknown }
export interface AlertHandle {
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
  readonly open: boolean;
  readonly tone: 'info' | 'good' | 'warn' | 'bad';
  update(next: { tone?: 'info' | 'good' | 'warn' | 'bad'; title?: string; icon?: string | false; actions?: AlertAction[] }): AlertHandle;
  close(): Promise<void>;
  show(): Promise<void>;
  shake(): AlertHandle;
  destroy(): void;
}
export interface AlertProps extends HostProps {
  /** The message (vanilla `body`). */
  children?: React.ReactNode;
  tone?: 'info' | 'good' | 'warn' | 'bad';
  title?: string;
  /** Default per tone (info · check · alert · close); false for none. */
  icon?: string | false;
  look?: 'soft' | 'outline' | 'solid' | 'banner';
  /** A close button (and Esc while focus is inside). */
  dismissible?: boolean;
  /** run may return a Promise: the button waits until it settles. */
  actions?: AlertAction[];
  /** false folds it away; true grows it back (default true). */
  open?: boolean;
  words?: Words<'close'>;
  /** After it closed from inside (✕ or Esc): set open to false there. */
  onClose?: (a: AlertHandle) => void;
}
/** <Alert tone="good" title="Saved">Your booking is confirmed.</Alert> */
export const Alert: React.ForwardRefExoticComponent<AlertProps & Ref<AlertHandle>>;

/* ---------- Chat ---------- */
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
export interface ChatProps extends HostProps {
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
/** <Chat messages={messages} onSend={send} /> — bubbles, ticks, typing dots and a box to write in. */
export const Chat: React.ForwardRefExoticComponent<ChatProps & Ref<ChatHandle>>;

/* ---------- Countdown ---------- */
export interface CountdownHandle {
  /** ms left. */
  readonly left: number;
  readonly ended: boolean;
  /** Count to another moment. */
  set(to: Date | string | number): CountdownHandle;
  stop(): CountdownHandle;
  start(): CountdownHandle;
  destroy(): void;
}
export interface CountdownProps extends HostProps {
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
/** <Countdown to={returnAt} /> — each digit drops in like a station board. */
export const Countdown: React.ForwardRefExoticComponent<CountdownProps & Ref<CountdownHandle>>;

/* ---------- CompareTable ---------- */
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
  readonly value: string | number | null;
  /** Choose a plan (no onSelect). */
  select(id: string | number): CompareTableHandle;
  destroy(): void;
}
export interface CompareTableProps extends HostProps {
  plans: ComparePlan[];
  features: CompareFeature[];
  /** The recommended plan's id (the band rests there; it gets the "Popular" badge). */
  highlight?: string | number;
  /** px: under this width it shows one plan at a time (620). */
  narrow?: number;
  words?: { yes?: string; no?: string; choose?: string; chosen?: string; recommended?: string; plans?: string };
  /** The chosen plan's id (controlled; applied in place). */
  value?: string | number | null;
  defaultValue?: string | number | null;
  onSelect?: (plan: ComparePlan) => void;
}
/** <CompareTable plans={plans} features={features} highlight="plus" /> — plans side by side. */
export const CompareTable: React.ForwardRefExoticComponent<CompareTableProps & Ref<CompareTableHandle>>;

/* ---------- Checklist ---------- */
export interface ChecklistItem { id?: string | number; text: string; done?: boolean; [key: string]: unknown }
export interface ChecklistHandle {
  readonly items: (ChecklistItem & { id: string; done: boolean })[];
  add(text: string): ChecklistItem;
  /** Same ids in the same order: ticks and words change in place; else it redraws (no onChange). */
  set(items: ChecklistItem[]): ChecklistHandle;
  toggle(id: string | number, done?: boolean): ChecklistHandle;
  remove(id: string | number): ChecklistHandle;
  update(options: Partial<ChecklistProps>): ChecklistHandle;
  destroy(): void;
}
export interface ChecklistProps extends Omit<HostProps, 'title'> {
  /** The items (controlled; applied in place). */
  value?: ChecklistItem[];
  defaultValue?: ChecklistItem[];
  /** The heading: true (words.title), your text, or false for none. */
  title?: boolean | string;
  /** Ticked items move into a folded "Done (n)" group. */
  hideDone?: boolean;
  /** What people may do (all true by default). */
  add?: boolean;
  edit?: boolean;
  remove?: boolean;
  sort?: boolean;
  readOnly?: boolean;
  /** When all are done: 'glow' (default) | 'confetti' | false. */
  celebrate?: 'glow' | 'confetti' | false;
  words?: Words<'title' | 'add' | 'addButton' | 'remove' | 'edit' | 'move' | 'done' | 'allDone' | 'progress' | 'hint' | 'added' | 'removed' | 'moved' | 'empty'>;
  onChange?: (items: (ChecklistItem & { id: string; done: boolean })[], list: ChecklistHandle) => void;
}
/** <Checklist value={steps} onChange={setSteps} /> — sub-tasks with a drawn strike-through and a progress bar. */
export const Checklist: React.ForwardRefExoticComponent<ChecklistProps & Ref<ChecklistHandle>>;

/* ---------- Gantt ---------- */
export interface GanttTask {
  id: string | number;
  name: string;
  /** 'YYYY-MM-DD'. */
  start: string;
  /** 'YYYY-MM-DD', the last day of work (counts). Ignored for a milestone. */
  end?: string;
  /** 0–100. */
  progress?: number;
  /** Ids of tasks that must end before this one starts. */
  deps?: (string | number)[];
  group?: string;
  who?: string;
  /** Any CSS colour. */
  color?: string;
  /** A diamond on its start day. */
  milestone?: boolean;
  [key: string]: unknown;
}
export interface GanttHandle {
  readonly tasks: GanttTask[];
  /** First and last day shown ('YYYY-MM-DD'). */
  readonly from: string;
  readonly to: string;
  /** New tasks: bars glide to their new days (no onChange). */
  set(tasks: GanttTask[]): GanttHandle;
  update(options: Partial<GanttProps>): GanttHandle;
  scrollTo(date: DateLike, smooth?: boolean): unknown;
  destroy(): void;
}
export interface GanttProps extends HostProps {
  /** The tasks (controlled; bars glide in place). */
  value?: GanttTask[];
  defaultValue?: GanttTask[];
  /** First and last day shown (default: from the tasks). */
  from?: DateLike;
  to?: DateLike;
  /** px per day (default from CSS --gk-gt-day). */
  dayWidth?: number;
  /** px for the names column (default from CSS --gk-gt-label). */
  labelWidth?: number;
  readOnly?: boolean;
  /** 'push' later tasks along (default) | 'warn' (the arrow turns red). */
  onConflict?: 'push' | 'warn';
  /** Header rows for task.group (default true). */
  groups?: boolean;
  /** Dependency arrows (default true). */
  links?: boolean;
  /** The day of the red line (default today; false = none). */
  today?: DateLike | false;
  scrollToToday?: boolean;
  locale?: string;
  /** The small line under a name. */
  sub?: (task: GanttTask, days: number) => string;
  words?: Words<'chart' | 'task' | 'today' | 'milestone' | 'day' | 'days' | 'done' | 'tasks' | 'pushed' | 'late' | 'hint'>;
  onChange?: (tasks: GanttTask[], changed: GanttTask, plan: GanttHandle) => void;
  onOpen?: (task: GanttTask, bar: HTMLElement, plan: GanttHandle) => void;
}
/** <Gantt value={tasks} onChange={setTasks} /> — a project plan with bars you drag and stretch. */
export const Gantt: React.ForwardRefExoticComponent<GanttProps & Ref<GanttHandle>>;

/* ---------- PriceSummary ---------- */
export interface PriceExtra { id: string | number; label: string; price: number; /** 'unit' (× units, default) | 'once'. */ per?: 'unit' | 'once'; /** Ticked (default true). */ on?: boolean }
export interface PriceDiscount { type: 'percent' | 'amount'; value: number; label?: string }
export interface PriceLine { id: string; kind: string; label: string; amount: number; [key: string]: unknown }
export interface PriceSummaryHandle {
  readonly total: number;
  readonly lines: PriceLine[];
  readonly extras: (PriceExtra & { on: boolean })[];
  /** Turn an extra on or off (flips it when on is left out). */
  toggle(id: string | number, on?: boolean): PriceSummaryHandle;
  update(options: Partial<PriceSummaryProps>): PriceSummaryHandle;
  destroy(): void;
}
export interface PriceSummaryProps extends Omit<HostProps, 'title'> {
  /** Price per unit (day, night, hour…). */
  rate: number;
  /** How many units (1). */
  units?: number;
  extras?: PriceExtra[];
  /** Every extra gets a tick box inside the summary. */
  toggleExtras?: boolean;
  discount?: PriceDiscount | null;
  /** A service fee: an amount or { value, type, label } (0 = none). */
  fee?: number | { value: number; type?: 'percent' | 'amount'; label?: string };
  deposit?: number;
  /** 'separate' (refundable, not in the total; default) | 'included'. */
  depositMode?: 'separate' | 'included';
  /** Shows a coupon field: return a discount, or null when the code does not work. */
  coupon?: (code: string) => PriceDiscount | null | Promise<PriceDiscount | null>;
  /** Money. */
  format?: (n: number) => string;
  /** Rounding for % amounts. */
  round?: (n: number) => number;
  /** The heading: true, your text, or false. */
  title?: boolean | string;
  /** The "You save" tag (default true). */
  saving?: boolean;
  words?: Words<'title' | 'unit' | 'units' | 'base' | 'perUnit' | 'once' | 'extras' | 'discount' | 'fee' | 'deposit' | 'refundable' | 'depositNote' | 'total' | 'save' | 'coupon' | 'apply' | 'couponBad' | 'couponOk' | 'removeCoupon'>;
  /** People ticking an extra or using a coupon. */
  onChange?: (sum: { total: number; lines: PriceLine[]; extras: (PriceExtra & { on: boolean })[]; discount: PriceDiscount | null }, ps: PriceSummaryHandle) => void;
}
/** <PriceSummary rate={320} units={3} extras={extras} /> — a booking's breakdown whose amounts roll. */
export const PriceSummary: React.ForwardRefExoticComponent<PriceSummaryProps & Ref<PriceSummaryHandle>>;

/* ---------- ReviewSummary ---------- */
export interface ReviewSummaryHandle {
  /** The star bar picked (1–5) or null. */
  readonly filter: number | null;
  readonly value: number | null;
  readonly average: number;
  readonly total: number;
  /** From code (no onFilter). */
  setFilter(stars: number | null): ReviewSummaryHandle;
  update(options: Partial<ReviewSummaryProps>): ReviewSummaryHandle;
  destroy(): void;
}
export interface ReviewSummaryProps extends HostProps {
  /** How many reviews gave each score. */
  counts?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  /** Or the reviews themselves. */
  reviews?: ({ stars?: number; rating?: number } | number)[];
  /** Your own average (default: from the counts). */
  average?: number | null;
  /** Sub-scores shown as small meters. */
  aspects?: { label: string; score: number }[];
  aspectMax?: number;
  /** The star bar picked (1–5) or null for all (controlled; lit in place). */
  value?: number | null;
  defaultValue?: number | null;
  /** Bars are buttons that filter (default true). */
  filterable?: boolean;
  barText?: 'count' | 'percent';
  locale?: string;
  words?: Words<'label' | 'reviews' | 'outOf' | 'filterBy' | 'bar' | 'showing' | 'all' | 'aspects' | 'aspect'>;
  onFilter?: (stars: number | null, rs: ReviewSummaryHandle) => void;
}
/** <ReviewSummary counts={counts} value={stars} onFilter={setStars} /> — the average and five bars that filter. */
export const ReviewSummary: React.ForwardRefExoticComponent<ReviewSummaryProps & Ref<ReviewSummaryHandle>>;

/* ---------- ListingCard ---------- */
export type ListingBadge = 'instant' | 'new' | (string & {}) | { text: string; icon?: string; tone?: string };
/** What listingCard() draws (also the items of ListingGrid and BoostPicker's preview). */
export interface ListingCardOptions {
  id?: string | number;
  /** The whole card links there (none = the title is a button; use onOpen). */
  href?: string;
  title: string;
  photos?: (string | { src: string; alt?: string })[];
  price?: number | null;
  /** A key of words.units ('hour' | 'day' | 'night' | 'week' | 'month') or any word (default 'day'). */
  unit?: string;
  /** No rating = no stars; null also hides the "New" pill. */
  rating?: number | null;
  reviews?: number;
  location?: string;
  /** km (a number, through words.distance) or a text. */
  distance?: number | string;
  badges?: ListingBadge[];
  promoted?: boolean;
  saved?: boolean;
  layout?: 'grid' | 'row';
  /** Heading level of the title (3). */
  heading?: number;
  /** Photo box ratio ('4/3'). */
  ratio?: string;
  /** Money. */
  format?: (n: number) => string;
  words?: Partial<Record<'save' | 'prev' | 'next' | 'photos' | 'promoted' | 'instant' | 'new', string>> & {
    photo?: (i: number, n: number) => string; per?: (unit: string) => string; units?: Record<string, string>;
    rated?: (r: number, n: number) => string; reviews?: (n: string) => string; distance?: (km: number) => string;
  };
  /** Extra classes and raw attributes on the card. */
  cls?: string;
  attrs?: string;
  [key: string]: unknown;
}
export interface ListingCardHandle {
  readonly id: string | null;
  readonly saved: boolean;
  setSaved(on: boolean, x?: { silent?: boolean; animate?: boolean }): ListingCardHandle;
  readonly promoted: boolean;
  setPromoted(on: boolean, x?: { animate?: boolean }): ListingCardHandle;
  /** The photo shown. */
  readonly index: number;
  go(i: number, animate?: boolean): ListingCardHandle;
  next(): ListingCardHandle;
  prev(): ListingCardHandle;
  readonly el: HTMLElement;
}
export interface ListingCardProps extends Omit<ListingCardOptions, 'saved'> {
  className?: string;
  /** The heart (controlled). */
  saved?: boolean;
  defaultSaved?: boolean;
  /** A new value pops the Promoted tag in (or away). */
  promoted?: boolean;
  /** The heart; return a promise that fails to put it back. */
  onSave?: (saved: boolean, id: string | null, card: ListingCardHandle) => unknown;
  /** The card was opened (link or photo); call event.preventDefault() for your router. */
  onOpen?: (id: string | null, event: MouseEvent, card: ListingCardHandle) => void;
  onPhoto?: (index: number, card: ListingCardHandle) => void;
}
/** <ListingCard title="Honda Click 125" photos={photos} price={320} /> — an item for rent with swipeable photos and a save heart. */
export const ListingCard: React.ForwardRefExoticComponent<ListingCardProps & React.RefAttributes<ListingCardHandle>>;

/* ---------- ListingGrid ---------- */
export interface ListingGridHandle {
  readonly items: ListingCardOptions[];
  readonly page: number;
  readonly loading: boolean;
  readonly done: boolean;
  readonly cards: ListingCardHandle[];
  readonly ads: AdSlotHandle[];
  /** Load the next page now. */
  more(): unknown;
  append(items: ListingCardOptions[]): ListingGridHandle;
  /** Start again (with these items as page 1, or empty and load page 1). */
  reset(items?: ListingCardOptions[]): ListingGridHandle;
  update(options: Partial<ListingGridProps>): ListingGridHandle;
  destroy(): void;
}
export interface ListingGridProps extends HostProps {
  /** Listings on hand (page 1). New items start it again with them. */
  items?: ListingCardOptions[];
  /** The next page (1, 2, 3…); [] = the end; throw = an error with "Try again". */
  load?: (page: number) => Promise<ListingCardOptions[]> | ListingCardOptions[];
  /** Load when the end comes near (default true; false = a "Load more" button). */
  auto?: boolean;
  margin?: string;
  /** Placeholder cards while loading (3). */
  skeletons?: number;
  layout?: 'grid' | 'row';
  /** Smallest card width in px (240). */
  min?: number;
  /** ListingCard options for every card (format, words, unit…). */
  card?: Partial<ListingCardOptions>;
  /** Your own card markup (an HTML string) instead of listingCard(). */
  render?: (item: ListingCardOptions, i: number) => string;
  /** The n-th ad (0, 1, 2…); see AdSlot load. None = no ads. */
  loadAd?: (n: number) => AdCreative | null | Promise<AdCreative | null>;
  adFirst?: number;
  /** One ad after every n cards (6; 0 = only the first). */
  adEvery?: number;
  /** More AdSlot options (fallback, label, margin, words). */
  ad?: Partial<AdSlotProps>;
  words?: Words<'more' | 'loading' | 'end' | 'error' | 'retry' | 'loaded' | 'empty'>;
  onSave?: (saved: boolean, id: string | null, item: ListingCardOptions) => unknown;
  onOpen?: (id: string | null, event: MouseEvent, item: ListingCardOptions) => void;
  onLoad?: (items: ListingCardOptions[], page: number) => void;
  onAdImpression?: (info: AdInfo) => void;
  onAdClick?: (info: AdInfo) => void;
}
/** <ListingGrid items={page1} load={loadPage} loadAd={loadAd} /> — a feed of listing cards with in-feed ads. */
export const ListingGrid: React.ForwardRefExoticComponent<ListingGridProps & Ref<ListingGridHandle>>;

/* ---------- SellerBadge ---------- */
export interface SellerAction { id: string; label?: string; icon?: string; primary?: boolean }
export interface SellerBadgeHandle {
  readonly following: boolean;
  setFollowing(on: boolean): SellerBadgeHandle;
  readonly el: HTMLElement;
}
export interface SellerBadgeProps {
  name: string;
  /** A photo URL, else initials on a tinted circle. */
  photo?: string;
  initials?: string;
  tone?: string;
  /** The name links to the profile. */
  href?: string;
  verified?: boolean;
  /** 'top' ("Top lender") or a key you add to words.levels. */
  level?: string;
  /** A short line under the name (card layout). */
  location?: string;
  rating?: number | null;
  reviews?: number | null;
  rentals?: number | null;
  /** Minutes (60 → "Replies within an hour") or your own text. */
  reply?: number | string | null;
  /** A year, 'YYYY-MM' or a Date (only the year shows). */
  since?: number | string | Date | null;
  layout?: 'row' | 'card';
  /** Card buttons (default ['contact', 'follow']). */
  actions?: (string | SellerAction)[];
  /** The Follow heart (controlled). */
  following?: boolean;
  defaultFollowing?: boolean;
  className?: string;
  cls?: string;
  words?: Partial<Record<'verified' | 'verifiedHint' | 'rating' | 'noRating' | 'contact' | 'follow' | 'following', string>> & {
    levels?: Record<string, string>; reviews?: string | ((n: number) => string); rentals?: string | ((n: number) => string);
    since?: (year: number | string) => string; reply?: (min: number) => string; ratingOf?: (r: string) => string;
  };
  onContact?: (s: SellerBadgeHandle) => void;
  /** May return a promise: if it fails the heart goes back. */
  onFollow?: (on: boolean, s: SellerBadgeHandle) => unknown;
  onAction?: (id: string, s: SellerBadgeHandle) => void;
}
/** <SellerBadge name="Somchai P." verified rating={4.9} /> — who you would rent from, at a glance. */
export const SellerBadge: React.ForwardRefExoticComponent<SellerBadgeProps & React.RefAttributes<SellerBadgeHandle>>;

/* ---------- AdSlot ---------- */
/** An ad: your own HTML, or a picture / text ad the slot draws. */
export type AdCreative = { html: string } | { image?: string; href?: string; title?: string; alt?: string; text?: string; brand?: string; cta?: string };
export type AdSize = 'leaderboard' | 'mobile-banner' | 'rectangle' | 'skyscraper' | 'billboard' | 'infeed' | { w: number; h: number };
export interface AdInfo { size: string; fit: string; index: number; creative: AdCreative | null; house: boolean; slot: AdSlotHandle; href?: string; event?: Event }
export interface AdSlotHandle {
  readonly loaded: boolean;
  readonly state: 'waiting' | 'loading' | 'shown' | 'fallback' | 'empty';
  readonly creative: AdCreative | null;
  /** Ask for a new ad (the old one fades out first). */
  reload(): AdSlotHandle;
  update(options: Partial<AdSlotProps>): AdSlotHandle;
  destroy(): void;
}
export interface AdSlotProps extends HostProps {
  /** Default 'rectangle'. */
  size?: AdSize;
  /** The ad (sync or a promise); null = no ad. */
  load?: (info: AdInfo) => AdCreative | null | Promise<AdCreative | null>;
  /** No ad: null folds away; a creative; { href, text, sub } = a house "Advertise here"; or a function returning one. */
  fallback?: AdCreative | { href?: string; text?: string; sub?: string } | ((info: AdInfo) => unknown) | null;
  /** Ask only when it comes near the screen (default true). */
  lazy?: boolean;
  margin?: string;
  /** The "Ad" tag: true, your text, or false. */
  label?: boolean | string;
  /** e.g. '_blank' for creative links. */
  target?: string;
  /** Passed back in info (handy in feeds). */
  index?: number;
  words?: Words<'ad' | 'sponsored' | 'loading' | 'advertise' | 'advertiseSub'>;
  /** Once per creative, when at least half has been on screen for one second. */
  onImpression?: (info: AdInfo) => void;
  onClick?: (info: AdInfo) => void;
  onLoad?: (info: AdInfo) => void;
  onError?: (error: unknown) => void;
}
/** <AdSlot size="rectangle" load={loadAd} /> — a place for an ad that keeps its size and counts viewable impressions. */
export const AdSlot: React.ForwardRefExoticComponent<AdSlotProps & Ref<AdSlotHandle>>;

/* ---------- Tracker ---------- */
export interface TrackerStage {
  id: string | number;
  label?: string;
  /** A small line with when it happened ('Mon 10:00'). */
  time?: string;
  /** A second small line ('Order #1042'). */
  sub?: string;
  /** "Expected by {time}", shown until the stage is done. */
  expected?: string;
  /** 'warn' (late, amber) | 'bad' (a problem, red). */
  flag?: 'warn' | 'bad';
  /** The short line that explains the flag. */
  note?: string;
}
export interface TrackerHandle {
  /** The current stage id. */
  readonly value: string | number | null;
  readonly index: number;
  readonly stage: TrackerStage | null;
  /** Move to a stage (animated; quiet unless { silent: false }). */
  set(id: string | number, options?: { animate?: boolean; silent?: boolean }): TrackerHandle;
  /** One stage on (calls onChange). */
  next(): TrackerHandle;
  prev(): TrackerHandle;
  update(options: Partial<TrackerProps>): TrackerHandle;
  destroy(): void;
}
export interface TrackerProps extends HostProps {
  stages: TrackerStage[];
  /** The current stage id (controlled; default the first). A new value moves there with the motion. */
  value?: string | number | null;
  defaultValue?: string | number | null;
  /** The last stage, once reached, is drawn ticked (default true). */
  finish?: boolean;
  /** 'auto' (a row when there is room, a list when narrow; default) | 'horizontal' | 'vertical'. */
  direction?: 'auto' | 'horizontal' | 'vertical';
  /** auto: px each stage needs to stay in a row (120). */
  minStage?: number;
  size?: '' | 'sm';
  words?: Words<'label' | 'done' | 'now' | 'todo' | 'warn' | 'bad' | 'expected' | 'moved'>;
  /** After ref.next() / prev() (a new value prop is quiet). */
  onChange?: (id: string | number, stage: TrackerStage) => void;
}
/** <Tracker stages={stages} value={stage} /> — where something is on its way, like a parcel tracker. */
export const Tracker: React.ForwardRefExoticComponent<TrackerProps & Ref<TrackerHandle>>;

/* ---------- SegProgress ---------- */
export interface SegProgressHandle {
  readonly value: { index: number; fraction: number };
  readonly index: number;
  readonly playing: boolean;
  readonly ended: boolean;
  /** Go to a step (and how full its bar is). Quiet unless { silent: false }. */
  set(value: number | { index: number; fraction?: number }, options?: { animate?: boolean; silent?: boolean }): SegProgressHandle;
  next(): SegProgressHandle;
  prev(): SegProgressHandle;
  play(): SegProgressHandle;
  pause(): SegProgressHandle;
  update(options: Partial<SegProgressProps>): SegProgressHandle;
  destroy(): void;
}
export interface SegProgressProps extends HostProps {
  /** How many steps (4), or give `steps`. */
  count?: number;
  /** Step names, shown after the label and read out. */
  steps?: string[];
  /** The current step, 0-based (controlled). */
  value?: number;
  defaultValue?: number;
  /** How full the current bar is, 0…1 (when you drive it: duration 0). */
  fraction?: number;
  /** Seconds per step: > 0 fills by itself like stories (0 = you set the fraction). */
  duration?: number;
  /** Timed bars: a new value plays / pauses (default: plays when duration > 0). */
  playing?: boolean;
  /** Timed bars: start at once (default true; `playing` wins). */
  autoplay?: boolean;
  /** Timed bars: after the last step start again. */
  loop?: boolean;
  /** Every bar is a button that goes to its step (arrow keys too). */
  jump?: boolean;
  /** The "Step 2 of 4" line (default true). */
  label?: boolean;
  /** The pause / play button (default: with duration). */
  toggle?: boolean | null;
  /** 'media': white bars for on top of a photo or video. */
  look?: '' | 'media';
  size?: '' | 'sm' | 'lg';
  words?: Words<'step' | 'label' | 'steps' | 'goTo' | 'pause' | 'play'>;
  /** The step changed (a tap, the timer, ref.next()); not on a new value prop. */
  onChange?: (index: number, sp: SegProgressHandle) => void;
  onStep?: (index: number, sp: SegProgressHandle) => void;
  /** The last bar is full. */
  onEnd?: (sp: SegProgressHandle) => void;
}
/** <SegProgress steps={['Bike', 'Dates', 'Pay']} value={step} /> — story-style step bars. */
export const SegProgress: React.ForwardRefExoticComponent<SegProgressProps & Ref<SegProgressHandle>>;

/* ---------- Completeness ---------- */
export interface CompletenessItem {
  id: string | number;
  label?: string;
  /** Its share of the whole (weights need not add up to 100). */
  weight?: number;
  done?: boolean;
  /** A small line under a missing thing. */
  sub?: string;
}
export interface CompletenessHandle {
  readonly value: (CompletenessItem & { done: boolean })[];
  /** 0–100. */
  readonly percent: number;
  readonly folded: boolean;
  /** New items (quiet); rows that changed animate. */
  set(items: CompletenessItem[], options?: { animate?: boolean }): CompletenessHandle;
  /** Mark one thing done (animates, calls onChange). */
  complete(id: string | number): CompletenessHandle;
  /** Fold to the "Complete" badge (only at 100%) or open it (false). */
  fold(on?: boolean): CompletenessHandle;
  update(options: Partial<CompletenessProps>): CompletenessHandle;
  destroy(): void;
}
export interface CompletenessProps extends Omit<HostProps, 'title'> {
  /** The items (controlled; changed rows animate). */
  value?: CompletenessItem[];
  defaultValue?: CompletenessItem[];
  /** The heading (default words.title, "Your profile"). */
  title?: string;
  /** Ring size in px (64). */
  size?: number;
  /** The "next best thing" line (default true). */
  hint?: boolean;
  /** Glow + confetti at 100% (default true). */
  celebrate?: boolean;
  /** At 100% fold to a compact "Complete" badge (default true). */
  fold?: boolean;
  /** Seconds after 100% before it folds (1.4). */
  foldDelay?: number;
  words?: Words<'title' | 'pct' | 'next' | 'gain' | 'done' | 'todo' | 'complete' | 'allDone' | 'show' | 'hide'>;
  /** A missing thing (or the hint) was pressed: open the right form. */
  onPick?: (item: CompletenessItem, cp: CompletenessHandle) => void;
  /** After ref.complete(id). */
  onChange?: (items: (CompletenessItem & { done: boolean })[]) => void;
  /** Reached 100%. */
  onComplete?: (cp: CompletenessHandle) => void;
}
/** <Completeness value={items} onPick={openForm} /> — "Your profile is 60% complete". */
export const Completeness: React.ForwardRefExoticComponent<CompletenessProps & Ref<CompletenessHandle>>;

/* ---------- GoalBar ---------- */
export interface GoalMilestone { at: number; label?: string }
export interface GoalBarHandle {
  readonly value: number;
  /** Count to a new amount (quiet unless { silent: false }). */
  set(n: number, options?: { animate?: boolean; silent?: boolean }): GoalBarHandle;
  update(options: Partial<GoalBarProps>): GoalBarHandle;
  destroy(): void;
}
export interface GoalBarProps extends Omit<HostProps, 'title'> {
  /** The amount so far; a new value counts to it. */
  value?: number;
  /** The goal or the budget (100). */
  target?: number;
  /** 'goal' (past the target = good, default) | 'budget' (near = warn, past = bad). */
  mode?: 'goal' | 'budget';
  /** budget: the share where it turns amber (0.8). */
  warnAt?: number;
  milestones?: GoalMilestone[];
  /** Where you should be by today (a ghost bar + ahead / behind); null = none. */
  expected?: number | null;
  /** Amount → text, e.g. (n) => '฿' + n.toLocaleString(). A new function that writes the same text changes nothing. */
  format?: (n: number) => string;
  /** Words above the amount ("December sales"). */
  title?: string;
  /** A label for the target under the bar (default true). */
  showTarget?: boolean;
  /** goal: glow + confetti when reached (default true). */
  celebrate?: boolean;
  words?: Words<'label' | 'of' | 'toGo' | 'reached' | 'overGoal' | 'left' | 'overBudget' | 'target' | 'budget' | 'expected' | 'ahead' | 'behind' | 'onPlan' | 'underPlan' | 'overPlan'>;
  /** goal: crossed the target going up. */
  onReach?: (value: number, gb: GoalBarHandle) => void;
  /** budget: crossed 100% going up. */
  onOver?: (value: number, gb: GoalBarHandle) => void;
  /** A milestone was passed going up. */
  onMilestone?: (milestone: GoalMilestone, gb: GoalBarHandle) => void;
  /** After ref.set(n, { silent: false }). */
  onChange?: (value: number) => void;
}
/** <GoalBar value={sales} target={60000} /> — an amount counting toward a goal or a budget. */
export const GoalBar: React.ForwardRefExoticComponent<GoalBarProps & Ref<GoalBarHandle>>;

/* ---------- UploadQueue ---------- */
export type QueueStatus = 'queued' | 'uploading' | 'paused' | 'done' | 'error';
export interface QueueItem {
  id: string;
  name: string;
  size: number;
  type: string;
  kind: 'image' | 'pdf' | 'sheet' | 'archive' | 'media' | 'doc';
  status: QueueStatus;
  /** 0…1. */
  progress: number;
  error: string;
  /** What your upload function resolved with. */
  result: unknown;
  file: File | null;
}
/** A file, or a row without one ({ name, size, type }) that you drive by hand. */
export type QueueInput = File | { id?: string | number; name: string; size?: number; type?: string; file?: File };
export interface QueueUploadContext {
  /** progress(0…1) or progress(loadedBytes, totalBytes). */
  progress(fractionOrLoaded: number, total?: number): void;
  /** Aborts on pause, remove or cancel. */
  signal: AbortSignal;
  id: string;
  /** How far it got before a pause (0…1). */
  resumeFrom: number;
  attempt: number;
}
export interface QueueTotals { pct: number; done: number; total: number; speed: number; left: number }
export interface UploadQueueHandle {
  readonly value: QueueItem[];
  readonly items: QueueItem[];
  /** Something is queued or uploading. */
  readonly busy: boolean;
  /** Hand it files (a FileList, an array, one file) → the new rows. */
  add(files: FileList | QueueInput | QueueInput[]): QueueItem[];
  pause(id: string): UploadQueueHandle;
  resume(id: string): UploadQueueHandle;
  retry(id: string): UploadQueueHandle;
  remove(id: string): UploadQueueHandle;
  pauseAll(): UploadQueueHandle;
  resumeAll(): UploadQueueHandle;
  cancelAll(): UploadQueueHandle;
  clearDone(): UploadQueueHandle;
  /** Drive a row by hand (without an upload function). */
  progress(id: string, fraction: number): UploadQueueHandle;
  done(id: string, result?: unknown): UploadQueueHandle;
  fail(id: string, message?: string): UploadQueueHandle;
  collapse(on?: boolean): UploadQueueHandle;
  update(options: Partial<UploadQueueProps>): UploadQueueHandle;
  destroy(): void;
}
export interface UploadQueueProps extends HostProps {
  /** Your upload: resolve when it is stored, throw to fail; stop when signal aborts. Without it, drive rows by hand. */
  upload?: (file: File | QueueItem, ctx: QueueUploadContext) => Promise<unknown>;
  /** Uploads at the same time (2). */
  parallel?: number;
  /** Finished rows fold into a "5 done" group (default true). */
  fold?: boolean;
  /** ms a finished row stays first (1200). */
  foldDelay?: number;
  /** Only the header shows; a new value folds / opens the list. */
  collapsed?: boolean;
  /** Rows to start with (read once; the list is read-only after that: use ref.add()). */
  defaultValue?: QueueInput[];
  /** Bytes → text (default "2.3 MB"). */
  format?: (bytes: number) => string;
  words?: Partial<Record<string, string | ((...a: any[]) => string)>>;
  /** A row was added, removed or changed status (not on every percent). */
  onChange?: (items: QueueItem[], q: UploadQueueHandle) => void;
  /** At most once a frame while bytes move. */
  onProgress?: (items: QueueItem[], totals: QueueTotals, q: UploadQueueHandle) => void;
  /** Nothing is queued, uploading or paused any more. */
  onDone?: (items: QueueItem[], q: UploadQueueHandle) => void;
  onError?: (item: QueueItem, error: unknown, q: UploadQueueHandle) => void;
}
/** <UploadQueue ref={q} upload={send} /> then q.current.add(files) — many uploads in one panel. */
export const UploadQueue: React.ForwardRefExoticComponent<UploadQueueProps & Ref<UploadQueueHandle>>;

/* ---------- UsageBar ---------- */
export interface UsagePart {
  id: string | number;
  label?: string;
  value: number;
  /** Any CSS colour ('' = the kit's hues in turn). */
  color?: string;
}
export interface UsageBarHandle {
  readonly value: (UsagePart & { id: string; label: string; color: string })[];
  readonly used: number;
  readonly state: 'ok' | 'warn' | 'over';
  /** New amounts: every part glides to its size. */
  set(parts: UsagePart[]): UsageBarHandle;
  /** Light up one part (null = none). */
  highlight(id: string | number | null): void;
  update(options: Partial<UsageBarProps>): UsageBarHandle;
  destroy(): void;
}
export interface UsageBarProps extends Omit<HostProps, 'title'> {
  /** The parts; a new list glides them. */
  parts?: UsagePart[];
  /** Same as parts. */
  value?: UsagePart[];
  /** The limit (0 = none: the bar is the sum). */
  total?: number;
  /** used / total where the summary turns warm (0.85). */
  warnAt?: number;
  /** n → text (default bytes → KB / MB / GB). A new function that writes the same text changes nothing. */
  format?: (n: number) => string;
  /** A heading above the bar ('Storage'). */
  title?: string;
  size?: '' | 'sm' | 'lg';
  legend?: boolean;
  summary?: boolean;
  /** Each part's % in the legend too. */
  percent?: boolean;
  words?: Partial<Record<string, string | ((...a: any[]) => string)>>;
  /** A legend item was clicked (Enter / Space); without it the items only highlight. */
  onSelect?: (part: UsagePart & { id: string }, u: UsageBarHandle) => void;
}
/** <UsageBar parts={parts} total={15e9} /> — how much of a limit is used, and by what. */
export const UsageBar: React.ForwardRefExoticComponent<UsageBarProps & Ref<UsageBarHandle>>;

/* ---------- TimeLeft ---------- */
export interface TimeLeftHandle {
  /** ms left (below 0 when late). */
  readonly left: number;
  readonly state: 'normal' | 'warn' | 'over' | 'ended';
  /** 0…1 of the span left. */
  readonly fraction: number;
  /** What screen readers hear. */
  readonly label: string;
  update(options: Partial<TimeLeftProps>): TimeLeftHandle;
  start(): TimeLeftHandle;
  stop(): TimeLeftHandle;
  destroy(): void;
}
export interface TimeLeftProps extends HostProps {
  /** When the span began (the ring is full here). */
  start?: Date | string | number;
  /** When it ends; a new end sweeps the ring. */
  end: Date | string | number;
  /** Pretend it is this moment (the clock runs on from it), or a function that returns now in ms. */
  now?: number | Date | string | (() => number);
  /** The last part of the span that is "warn" (0.15); above 1 = ms left. */
  warnAt?: number;
  /** After the end, count the time late (default true). */
  overtime?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** The line under the ring: your text, false for none, or leave it for "Until 18:00". */
  label?: string | false;
  locale?: string;
  /** How the end is written in the label. */
  timeFormat?: (end: Date) => string;
  words?: Partial<Record<string, unknown>>;
  onWarn?: (t: TimeLeftHandle) => void;
  /** The time ran out (only when it crosses the end while shown). */
  onEnd?: (t: TimeLeftHandle) => void;
  /** Once a minute while late. */
  onOvertime?: (msLate: number, t: TimeLeftHandle) => void;
  onTick?: (msLeft: number, t: TimeLeftHandle) => void;
}
/** <TimeLeft start={pickupAt} end={returnAt} /> — a ring that empties as the time runs out, then counts the time late. */
export const TimeLeft: React.ForwardRefExoticComponent<TimeLeftProps & Ref<TimeLeftHandle>>;

/* ---------- marketplace, part 2 ---------- */
type Moment = Date | string | number;
type ElementTarget = Element | string | { current: Element | null } | null;

/* ---------- BookBar ---------- */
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
export interface BookBarProps extends HostProps {
  /** The price per unit. */
  price: number;
  /** 'day' (default) | 'night' | 'hour' | 'week' | 'month' | any word. */
  unit?: string;
  /** An old price, struck through. */
  was?: number | null;
  /** The picked dates: a ready label, or { start, end } (written with formatRange); null = "Add dates". */
  dates?: string | { start: DateLike; end: DateLike } | null;
  /** For { start, end }: count days (12–15 = 4) or nights (= 3). */
  count?: 'days' | 'nights';
  /** The total, shown in the button ("Book · ฿1,000"). */
  total?: number | null;
  /** A small line under the dates ('Free cancellation'). */
  note?: string;
  /** Your own button text. */
  cta?: string;
  /** The booking box: the bar shows only while it is out of sight. */
  watch?: ElementTarget;
  /** The scrolling box `watch` is in (default: the page). */
  root?: ElementTarget;
  /** Only on screens narrower than this (768); 0 = always. */
  below?: number;
  /** Fixed to the bottom of the screen (true), or at the bottom of the element's positioned parent. */
  fixed?: boolean;
  /** Without `watch`: show (true) or hide (false). */
  open?: boolean;
  format?: (n: number) => string;
  locale?: string;
  words?: Partial<{ label: string; per: (unit: string) => string; units: Record<string, string>; was: (p: string) => string; addDates: string;
    changeDates: (text: string) => string; book: string; bookTotal: (t: string) => string; busy: string; done: string; failed: string }>;
  /** The button: may return a promise (busy, then a tick); false / a rejection shakes it. */
  onBook?: (bar: BookBarHandle) => unknown;
  onDates?: (bar: BookBarHandle) => void;
  onShow?: (bar: BookBarHandle) => void;
  onHide?: (bar: BookBarHandle) => void;
}
/** <BookBar price={250} dates={range} total={1000} watch={boxRef} onBook={book} /> — a booking bar on the bottom of a phone screen. */
export const BookBar: React.ForwardRefExoticComponent<BookBarProps & Ref<BookBarHandle>>;

/* ---------- BookingRequest ---------- */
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
export interface BookingRequestProps extends HostProps {
  /** tone: an avatar colour (indigo teal rose amber violet green slate sky). */
  renter: { name: string; tone?: string; ini?: string; rating?: number; trips?: number; verified?: boolean };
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
  status?: BookingRequestStatus;
  format?: (n: number) => string;
  locale?: string;
  words?: Partial<Record<string, unknown>>;
  onAccept?: (req: BookingRequestHandle) => unknown;
  onDecline?: (reason: string, req: BookingRequestHandle) => unknown;
  onMessage?: (req: BookingRequestHandle) => void;
  onExpire?: (req: BookingRequestHandle) => void;
  onChange?: (status: BookingRequestStatus, req: BookingRequestHandle) => void;
}
/** <BookingRequest renter={…} listing={…} expiresAt={dueAt} onAccept={accept} /> — the owner's card for a rental request. */
export const BookingRequest: React.ForwardRefExoticComponent<BookingRequestProps & Ref<BookingRequestHandle>>;

/* ---------- CompareTray ---------- */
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
export interface CompareTrayProps extends HostProps {
  value?: CompareItem[];
  defaultValue?: CompareItem[];
  /** Places in the tray (3). */
  max?: number;
  /** The Compare button turns on from this many (2). */
  minimum?: number;
  /** Fixed to the bottom of the screen (true), or inside its positioned parent. */
  fixed?: boolean;
  words?: Partial<Record<string, unknown>>;
  onChange?: (items: CompareItem[], tray: CompareTrayHandle) => void;
  onCompare?: (items: CompareItem[], tray: CompareTrayHandle) => void;
  onFull?: (item: CompareItem, tray: CompareTrayHandle) => void;
}
/** <CompareTray value={picked} onChange={setPicked} onCompare={open} ref={tray} /> — tray.current.add(item, imgEl) flies a photo in. */
export const CompareTray: React.ForwardRefExoticComponent<CompareTrayProps & Ref<CompareTrayHandle>>;

/* ---------- SavedSearch ---------- */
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
export interface SavedSearchProps extends HostProps {
  /** What is being saved, shown as chips. */
  filters?: string[];
  /** The name to suggest (default: the filters joined). */
  name?: string;
  value?: SavedSearchValue | null;
  defaultValue?: SavedSearchValue | null;
  /** 'instant' | 'daily' | 'weekly', or your own (named in words.frequencies). */
  frequencies?: string[];
  /** The one picked first ('daily'). */
  frequency?: string;
  /** New matches, shown on the button while the alert is on. */
  newCount?: number;
  words?: Partial<Record<string, unknown>>;
  onSave?: (value: SavedSearchValue, ss: SavedSearchHandle) => unknown;
  onRemove?: (ss: SavedSearchHandle) => unknown;
  onChange?: (value: SavedSearchValue | null, ss: SavedSearchHandle) => void;
  onOpen?: (ss: SavedSearchHandle) => void;
  onClose?: (ss: SavedSearchHandle) => void;
  /** true when the panel opens, false when it closes (after onOpen / onClose). */
  onOpenChange?: (open: boolean) => void;
}
/** <SavedSearch filters={chips} value={alert} onChange={setAlert} onSave={save} /> — "Save search" that becomes "Alert on · Daily". */
export const SavedSearch: React.ForwardRefExoticComponent<SavedSearchProps & Ref<SavedSearchHandle>>;

/* ---------- OfferBox ---------- */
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
export interface OfferBoxProps extends HostProps {
  /** The asking price per unit. */
  asking: number;
  unit?: string;
  /** How many units; above 1 adds a total. */
  units?: number;
  value?: number;
  defaultValue?: number;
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
  words?: Partial<Record<string, unknown>>;
  onChange?: (amount: number, info: { zone: OfferZone; total: number }, offer: OfferBoxHandle) => void;
  onSend?: (offer: { amount: number; total: number; message: string }, box: OfferBoxHandle) => unknown;
  /** Accepting the owner's counter offer. */
  onAccept?: (amount: number, offer: OfferBoxHandle) => unknown;
  onAgain?: (offer: OfferBoxHandle) => void;
}
/** <OfferBox asking={250} units={7} value={offer} onChange={setOffer} onSend={send} /> — make an offer, then follow its answer. */
export const OfferBox: React.ForwardRefExoticComponent<OfferBoxProps & Ref<OfferBoxHandle>>;

/* ---------- SlotBid ---------- */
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
export interface SlotBidProps extends HostProps {
  /** The other daily bids. */
  bids: number[];
  /** Places shown (5); the rest are "Not shown". */
  spots?: number;
  /** Views a day by place, or (rank) => n. */
  views?: number[] | ((rank: number) => number);
  value?: number;
  defaultValue?: number;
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
  words?: Partial<Record<string, unknown>>;
  onChange?: (bid: number, info: SlotBidInfo, sb: SlotBidHandle) => void;
  onSubmit?: (bid: SlotBidInfo & { bid: number }, sb: SlotBidHandle) => unknown;
}
/** <SlotBid bids={others} value={bid} onChange={setBid} onSubmit={place} /> — bid for a ranked ad spot. */
export const SlotBid: React.ForwardRefExoticComponent<SlotBidProps & Ref<SlotBidHandle>>;

export {};
