/* Types for @gecko-ui-kit/components (hand-written; checked by npm run check:types).
   Builders return HTML strings (drop them into innerHTML), then bindAll(root) wires them and animateBits(root)
   plays meters, rings, steps and count-ups. Pieces built on an element take (el | selector, options) and return
   a handle with .el and .destroy(), or null when the element is not found.
   The piece sections below were drafted from each file's doc block (src/<file>.js) and checked by hand: options
   the block names are typed from their defaults; handle members the React package also types are exact, the rest
   are left as any. */
import type { IconName } from '@gecko-ui-kit/icons';
export { icon } from '@gecko-ui-kit/icons';

/** An element or a selector (the first match is used). */
export type Target = string | Element | null | undefined;
/** Any function: format(n), source(query), a render callback… */
type Fn = (...args: any[]) => any;
/** An on… callback. */
type Callback = (...args: any[]) => any;
/** Texts a piece shows: { label: 'ค้นหา', … }. Unknown keys are ignored. */
export type Words = Record<string, any>;
/** Texts a piece shows, with its known keys suggested. */
export type WordsOf<K extends string> = { [P in K]?: any } & Record<string, any>;
/** What every piece returns. */
export interface PieceHandle {
  readonly el: HTMLElement;
  destroy(): void;
}
/** Colour words used across the kit. */
export type Tone = 'accent' | 'good' | 'warn' | 'bad' | 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {});
/** A person for av(), avs() and cell(). */
export interface Person { name: string; ini?: string; tone?: Tone }
/** Extra attributes written into a builder's tag, as HTML: 'data-id="7" disabled'. */
export type Attrs = string;

/* ---------- core builders (HTML strings) ---------- */

/** Escape text for HTML. */
export function esc(value: unknown): string;
export interface BtnOptions {
  variant?: '' | 'primary' | 'dark' | 'ghost' | 'danger' | (string & {});
  size?: '' | 'sm' | 'lg';
  icon?: IconName;
  iconRight?: IconName;
  block?: boolean;
  /** Leans towards the pointer (motion magnetic()). */
  magnetic?: boolean;
  cls?: string;
  type?: 'button' | 'submit' | 'reset';
  attrs?: Attrs;
}
/** btn('Save', { variant: 'primary', size: 'sm', icon: 'check' }). label is HTML: pass user text through esc() or html``. */
export function btn(label: Html, options?: BtnOptions): string;
/** A round icon button; label is its aria-label. */
export function iconBtn(icon: IconName, label: string, options?: { size?: '' | 'sm' | 'lg'; cls?: string; attrs?: Attrs }): string;
/** tag('Active', 'good'|'warn'|'bad'|'accent'|'plain', dot = true) */
export function tag(text: string, tone?: 'good' | 'warn' | 'bad' | 'accent' | 'plain' | (string & {}), dot?: boolean): string;
export function badge(n: number | string, tone?: string): string;
/** av({ name, ini, tone }, 'sm'|'lg', online). No person = an "add" circle. */
export function av(person: Person | null | undefined, size?: '' | 'sm' | 'lg', online?: boolean): string;
/** 'Ada Lovelace' → 'AL'. */
export function initials(name?: string): string;
/** Overlapping avatars, '+3' after max. */
export function avs(people: Person[], max?: number): string;
/** Avatar + name + a small line. */
export function cell(person: Person | null | undefined, sub?: string): string;
/** title, sub, right and body are HTML: pass user text through esc() or html``. */
export interface CardOptions { title?: Html; sub?: Html; right?: Html; body?: Html; flush?: boolean; lift?: boolean; cls?: string }
/** card({ title, sub, right, body, flush, lift }) */
export function card(options?: CardOptions): string;
/** A card head: title, sub and something on the right (all HTML). */
export function chead(title: Html, sub?: Html, right?: Html): string;
/** A figure with a label (all HTML). */
export function kpi(label: Html, value: Html | number, sub?: Html, cls?: string): string;
/** A number that counts up when animateBits / countAll runs: num(1234, '฿', '', 0) */
export function num(value: number, pre?: string, suf?: string, decimals?: number): string;
/** One option of seg(), tabs() or chips(): [id, label, icon?, count?] or a plain id. */
export type Choice = string | [id: string, label: string, icon?: IconName, count?: number];
/** seg('view', [['list','List','list'], ['grid','Grid','cards']], 'list') */
export function seg(name: string, options: Choice[], value: string, opts?: { size?: '' | 'sm' }): string;
/** A switch; bindAll makes it flip. */
export function sw(on: boolean, label?: string, attrs?: Attrs): string;
/** A checkbox; bindAll makes it tick. */
export function chk(on: boolean, label?: string, attrs?: Attrs): string;
/** meter(0.7, 'good'|'warn'|'bad') — fills when animateBits runs. */
export function meter(f: number, tone?: '' | 'good' | 'warn' | 'bad'): string;
/** A ring that fills to f (0–1) when animateBits runs. */
export function ring(f: number, size?: number, stroke?: number, label?: string): string;
/** Numbered steps; `now` is the current one (0-based). */
export function steps(labels: string[], now: number): string;
/** An empty state: icon, title, text and an action (title, body and action are HTML). */
export function empty(icon: IconName, title: Html, body?: Html, action?: Html): string;
/** tabs([['a','Overview'], ['b','Activity', 3]], 'a') — bindTabs makes the line follow. */
export function tabs(items: Array<[id: string, label: string, count?: number]>, value: string, options?: { name?: string }): string;
/** Chips you press; multi: several at once (value is then an array). */
export function chips(items: Choice[], value: string | string[], options?: { name?: string; multi?: boolean }): string;
/** A label around a control, with a hint under it (all HTML). */
export function field(label: Html, control: Html, hint?: Html): string;
export function input(options?: { value?: string | number; placeholder?: string; type?: string; a?: Attrs }): string;
export function select(options: Array<string | [id: string, label: string]>, value?: string, attrs?: Attrs): string;
/** Slider with a filled track (bindRanges keeps the fill in step). */
export function range(options?: { min?: number; max?: number; step?: number; value?: number; a?: Attrs }): string;
/** Colour picker drawn as a round swatch. */
export function swatch(value?: string, attrs?: Attrs): string;
export function searchbox(placeholder?: string): string;

/* ---------- behaviours ---------- */

/** Where a binder looks: an element (itself or what is inside) or the document. */
export type Root = ParentNode & Partial<Element> | Document;
/** Segmented control: the thumb follows the pressed button. */
export function bindSeg(root: Root, onChange?: (name: string, value: string, button: HTMLElement) => void): void;
/** Tabs: the underline stretches to the selected tab. */
export function bindTabs(root: Root, onChange?: (name: string, value: string, button: HTMLElement) => void): void;
/** Chips: value is a string, or an array for multi chips. */
export function bindChips(root: Root, onChange?: (name: string, value: string | string[], button: HTMLElement) => void): void;
export function bindSwitches(root: Root, onChange?: (button: HTMLElement, on: boolean) => void): void;
export function bindChecks(root: Root, onChange?: (button: HTMLElement, on: boolean) => void): void;
/** Play meters, rings, steps and count-ups inside root. */
export function animateBits(root: Root): void;
/** Sliders: keep the filled part of the track in step with the value. */
export function bindRanges(root: Root): void;
/** Colour swatches give a small pop when a colour is picked. */
export function bindSwatches(root: Root): void;
/** Extra binders other packages plugged in with enhance(). */
export const enhancers: Array<(root: Root) => void>;
/** Plug in a binder bindAll() runs too (overlays upgrades <select>s this way). */
export function enhance(fn: (root: Root) => void): void;
/** Run the kit's button binders (copy, like, bell, listing, seller, quantity, toggle group, follow, resend), then the plugged-in ones. */
export function runEnhancers(root: Root): void;
export interface BindAllHandlers {
  seg?: (name: string, value: string, button: HTMLElement) => void;
  tabs?: (name: string, value: string, button: HTMLElement) => void;
  chips?: (name: string, value: string | string[], button: HTMLElement) => void;
  sw?: (button: HTMLElement, on: boolean) => void;
  chk?: (button: HTMLElement, on: boolean) => void;
  otp?: (code: string, el: HTMLElement) => void;
}
/** Wire every kind of control inside root. */
export function bindAll(root: Root, handlers?: BindAllHandlers): void;

/* ---------- small helpers ---------- */

/** swipeItem({ body, start, end, id, look, label }) → HTML for one row of swipeActions(). */
export interface SwipeAction { id: string; label: string; icon?: IconName | string; tone?: 'good' | 'bad' | 'warn' | 'accent' | 'neutral'; remove?: boolean }
export function swipeItem(options?: { body?: string; start?: SwipeAction[]; end?: SwipeAction[]; id?: string; look?: 'both' | 'icons' | 'labels'; label?: string }): string;
/** The words for a date range ('8 – 12 Dec · 4 days'). */
export function formatRange(value: { start: string | Date | null; end: string | Date | null } | null | undefined, options?: { locale?: string; count?: 'days' | 'nights' | false | (string & {}); words?: Words; withCount?: boolean }): string;
/** '14:30' → '14:30' or '2:30 PM'. */
export function formatTime(time: string | null | undefined, options?: { hour12?: boolean; am?: string; pm?: string }): string;
/** Which page numbers to show: [1, 'gap-l', 4, 5, 6, 'gap-r', 20]. */
export function pageWindow(pages: number, page: number, siblings?: number, boundaries?: number): Array<number | 'gap-l' | 'gap-r'>;
export interface SkeletonHtmlOptions { rows?: number; avatar?: boolean; media?: boolean; lines?: number; cols?: number; shimmer?: boolean; label?: string; words?: Words }
/** The same placeholder markup as skeleton(), as a string. */
export function skeletonHtml(look?: 'list' | 'card' | 'text' | 'table', options?: SkeletonHtmlOptions): string;
export interface SpinnerOptions {
  /** px, or any CSS length ('1.2em'). */
  size?: number | string;
  tone?: 'accent' | 'ink' | 'muted' | 'good' | 'warn' | 'bad' | 'current';
  /** Seconds per lap. */
  speed?: number;
  track?: boolean;
  label?: string;
  stack?: boolean;
  words?: { loading?: string };
  /** Hidden from screen readers. */
  decorative?: boolean;
  cls?: string;
}
/** Orbit loader HTML (pure CSS). */
export function spinner(options?: SpinnerOptions): string;
/** 1536 → '1.5 KB'. */
export function formatBytes(bytes: number): string;

/* ---------- one-time code ---------- */

export interface OtpOptions { length?: number; split?: boolean; mask?: boolean; letters?: boolean; label?: string; name?: string }
/** otp({ length: 6 }) → HTML of the code boxes. */
export function otp(options?: OtpOptions): string;
/** Wire every .gk-otp inside root. onComplete(code, el) runs when the last box is filled. */
export function bindOtp(root: Root, onComplete?: (code: string, el: HTMLElement) => void): void;
/** Play the answer: good (green wave, a tick) or bad (red + shake, boxes empty). */
export function otpState(el: Element, state: 'good' | 'bad' | '', options?: { gather?: boolean; clear?: boolean }): unknown;
export function otpClear(el: Element, options?: { focus?: boolean }): void;
export function otpValue(el: Element): string;

/* ---------- button builders (HTML strings; bindAll wires them) ---------- */

interface Look { size?: '' | 'sm' | 'lg'; cls?: string; attrs?: Attrs; words?: Words }
export interface LikeBtnOptions extends Look {
  kind?: 'heart' | 'star' | 'bookmark';
  pressed?: boolean;
  /** A number shows a rolling count (null = none). */
  count?: number | null;
  label?: string;
  onLabel?: string;
  iconOnly?: boolean;
  tone?: Tone;
  format?: (n: number) => string;
}
export function likeBtn(options?: LikeBtnOptions): string;
/** Wire every like button inside root. */
export function bindLikes(root?: Root): LikeButtonHandle[];
export interface BellBtnOptions extends Look { on?: boolean; label?: string; iconOnly?: boolean; tone?: Tone }
export function bellBtn(options?: BellBtnOptions): string;
export function bindBells(root?: Root): BellSwitchHandle[];
export interface PayBtnOptions extends Look { label?: string; variant?: 'dark' | 'primary'; block?: boolean; icon?: IconName | '' }
export function payBtn(options?: PayBtnOptions): string;
export interface CopyBtnOptions extends Look { label?: string; iconOnly?: boolean; variant?: '' | 'ghost' | 'primary' }
/** A copy button: text goes to the clipboard. */
export function copyBtn(text?: string, options?: CopyBtnOptions): string;
/** The text in a quiet box with a copy button at its end. */
export function copyField(text?: string, options?: { label?: string; mono?: boolean; words?: Words; cls?: string }): string;
export function bindCopies(root?: Root): void;
/** Copy text (falls back to a hidden field where the Clipboard API is missing). */
export function writeClipboard(text: string): Promise<boolean>;
export interface FollowBtnOptions extends Look {
  following?: boolean;
  count?: number;
  /** Who is followed, for screen readers. */
  name?: string;
  variant?: 'primary' | 'dark' | 'soft';
  block?: boolean;
  iconOnly?: boolean;
  format?: (n: number) => string;
}
export function followBtn(options?: FollowBtnOptions): string;
export function bindFollows(root?: Root): FollowButtonHandle[];
export interface QtyBtnOptions extends Look {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  start?: number;
  label?: string;
  icon?: IconName | '';
  item?: string;
  variant?: 'primary' | 'dark' | 'soft';
  block?: boolean;
  bin?: boolean;
  disabled?: boolean;
  format?: (n: number) => string;
}
export function qtyBtn(options?: QtyBtnOptions): string;
export function bindQtys(root?: Root): QtyButtonHandle[];
export interface ResendBtnOptions extends Look {
  label?: string;
  seconds?: number;
  startCounting?: boolean;
  variant?: 'link' | '' | 'ghost' | 'primary' | 'dark';
  icon?: IconName | '';
  block?: boolean;
}
export function resendBtn(options?: ResendBtnOptions): string;
export function bindResends(root?: Root): ResendButtonHandle[];
export type ToggleItem = string | [id: string, label?: string, icon?: IconName] | { id: string; label?: string; icon?: IconName; disabled?: boolean };
export interface ToggleGroupHtmlOptions extends Look {
  items?: ToggleItem[];
  value?: string | string[] | null;
  multiple?: boolean;
  iconOnly?: boolean;
  block?: boolean;
  label?: string;
  disabled?: boolean;
}
export function toggleGroupHtml(options?: ToggleGroupHtmlOptions): string;
export function bindToggleGroups(root?: Root): ToggleGroupHandle[];
export interface GlowBtnOptions extends Omit<BtnOptions, 'magnetic'> {
  soft?: boolean;
  /** The edge is lit but does not move. */
  still?: boolean;
}
/** A .gk-btn with a streak of light lapping its edge. */
export function glowBtn(label: string, options?: GlowBtnOptions): string;

/* ---------- listing card / seller badge ---------- */

export interface ListingCardOptions {
  id?: string;
  href?: string;
  title?: string;
  photos?: Array<string | { src: string; alt?: string; width?: number; height?: number; widths?: number[] }>;
  /** The first card(s) at the top of a page: the first photo loads at once. */
  priority?: boolean;
  /** How wide the photo shows (with setImageLoader the browser picks the file). */
  sizes?: string;
  price?: number | string;
  unit?: string;
  rating?: number | null;
  reviews?: number | null;
  location?: string;
  distance?: number | string;
  badges?: Array<string | { text: string; icon?: IconName; tone?: Tone }>;
  promoted?: boolean;
  saved?: boolean;
  layout?: 'grid' | 'row';
  heading?: number;
  ratio?: string;
  format?: (n: number) => string;
  words?: Words;
  cls?: string;
  attrs?: Attrs;
}
/** An item for rent: swipeable photos, price, stars, place, a save heart. */
export function listingCard(options?: ListingCardOptions): string;
export interface BindListingOptions extends ListingCardOptions {
  /** The heart; return a promise that fails to put it back. */
  onSave?: (saved: boolean, id: string, card: BindListingHandle) => unknown;
  /** The card was opened; call event.preventDefault() for your router. */
  onOpen?: (id: string, event: Event, card: BindListingHandle) => void;
  onPhoto?: (index: number, card: BindListingHandle) => void;
}
export interface BindListingHandle extends PieceHandle {
  readonly id: string;
  readonly saved: boolean;
  setSaved(on: boolean, options?: { silent?: boolean }): void;
  readonly promoted: boolean;
  setPromoted(on: boolean, options?: { animate?: boolean }): void;
  readonly index: number;
  go(index: number, animate?: boolean): void;
  next(): void;
  prev(): void;
}
/** Wire one .gk-lst card (or build one in an empty element). */
export function bindListing(el: Target, options?: BindListingOptions): BindListingHandle | null;
export function bindListings(root?: Root): BindListingHandle[];

export interface SellerBadgeOptions {
  name?: string;
  /** Photo URL, else initials on a tinted circle. */
  photo?: string;
  initials?: string;
  tone?: Tone;
  href?: string;
  verified?: boolean;
  level?: string;
  location?: string;
  rating?: number | null;
  reviews?: number | null;
  rentals?: number | null;
  /** Minutes (60 → 'Replies within an hour') or your own text. */
  reply?: number | string | null;
  since?: number | string | Date | null;
  layout?: 'row' | 'card';
  actions?: Array<string | { id: string; label?: string; icon?: IconName; primary?: boolean }> | null;
  following?: boolean;
  words?: Words;
  cls?: string;
  [option: string]: unknown;
}
export function sellerBadge(options?: SellerBadgeOptions): string;
export interface BindSellerOptions extends SellerBadgeOptions {
  onContact?: (s: BindSellerHandle) => void;
  /** May return a promise: if it fails the heart goes back. */
  onFollow?: (on: boolean, s: BindSellerHandle) => unknown;
  onAction?: (id: string, s: BindSellerHandle) => void;
}
export interface BindSellerHandle extends PieceHandle {
  readonly following: boolean;
  update(options: SellerBadgeOptions): void;
}
export function bindSeller(el: Target, options?: BindSellerOptions): BindSellerHandle | null;
export function bindSellers(root?: Root): BindSellerHandle[];

/* ---------- swipe actions / back to top ---------- */

export interface SwipeActionsOptions {
  full?: boolean;
  fullAt?: number;
  single?: boolean;
  haptic?: boolean;
  keepRows?: boolean;
  /** Return false to keep the row. */
  onAction?: (id: string, ctx: { row: HTMLElement; id: string; action: SwipeAction; undo(): void }, sw: SwipeActionsHandle) => boolean | void;
  onOpen?: (row: HTMLElement, side: 'start' | 'end') => void;
  onClose?: (row: HTMLElement) => void;
}
export interface SwipeActionsHandle extends PieceHandle {
  open(row: Target, side?: 'start' | 'end'): void;
  close(row?: Target): void;
  /** A nudge that hints at the gesture. */
  peek(row?: Target, side?: 'start' | 'end'): void;
  readonly openRow: HTMLElement | null;
}
/** Slide a list row to show buttons behind it; a long swipe runs the edge one. */
export function swipeActions(list: Target, options?: SwipeActionsOptions): SwipeActionsHandle | null;

export interface BackToTopOptions {
  /** window, or a scrolling element / selector. */
  target?: Window | Target;
  offset?: number;
  side?: 'right' | 'left';
  bottom?: number;
  inset?: number;
  size?: '' | 'sm' | 'lg';
  ring?: boolean;
  variant?: 'card' | 'dark' | 'primary';
  label?: string;
  container?: Target;
  focusTo?: Target;
  onTop?: (top: BackToTopHandle) => void;
  words?: { label?: string };
}
export interface BackToTopHandle extends PieceHandle {
  show(): void;
  hide(): void;
  toTop(): void;
  readonly visible: boolean;
  /** 0 → 1. */
  readonly progress: number;
  update(options: BackToTopOptions): void;
}
/** A round floating button with a ring that fills as you scroll. */
export function backToTop(options?: BackToTopOptions): BackToTopHandle | null;

/* ---------- grid (src/grid.js) ---------- */
export interface GridOptions {
  columns?: any;
  align?: string;
  width?: unknown;
  wrap?: unknown;
  render?: Fn;
  format?: Fn;
  sort?: any;
  rows?: any[];
  id?: string;
  search?: boolean;
  searchPlaceholder?: unknown;
  pageSize?: any;
  select?: boolean;
  add?: boolean;
  remove?: boolean;
  density?: 'comfy' | 'compact' | (string & {});
  stripes?: boolean;
  newRow?: Fn;
  emptyText?: unknown;
  onChange?: Callback;
  onAdd?: Callback;
  onRemove?: Callback;
  addLabel?: string;
  onView?: Callback;
}
export interface GridHandle extends PieceHandle {
}
/** See src/grid.js. */
export function grid(el: Target, options?: GridOptions): GridHandle | null;

/* ---------- timeline (src/timeline.js) ---------- */
export interface TimelineOptions {
  /** what is booked: bikes, rooms, people */
  rows?: any[];
  items?: any[];
  from?: any;
  days?: number;
  locale?: string;
  title?: string;
  edit?: boolean;
  overlap?: any;
  minDays?: number;
  now?: any;
  late?: any;
  dayWidth?: unknown;
  rowHeight?: unknown;
  labelWidth?: Fn;
  /** the second line on each bar */
  sub?: Fn;
  words?: WordsOf<'day' | 'days' | 'booking'>;
  onChange?: Callback;
  onOpen?: Callback;
  onAdd?: Callback;
  onClash?: Callback;
  today?: any;
}
export interface TimelineHandle extends PieceHandle {
  items(...args: any[]): any;
  setItems(...args: any[]): any;
  add(...args: any[]): any;
  update(...args: any[]): any;
  remove(...args: any[]): any;
  undo(): boolean;
  go(...args: any[]): any;
  today(...args: any[]): any;
  readonly from: string;
}
/** See src/timeline.js. */
export function timeline(el: Target, options?: TimelineOptions): TimelineHandle | null;

/* ---------- dateRange (src/daterange.js) ---------- */
export interface DateRangeOptions {
  mode?: 'range' | 'single' | (string & {});
  value?: Record<string, any>;
  months?: any;
  min?: unknown;
  max?: any;
  /** days that cannot be picked */
  disabled?: Fn;
  count?: any;
  minDays?: number;
  maxDays?: any;
  blockSpan?: any;
  presets?: any[] | Record<string, any>;
  locale?: string;
  weekStart?: any;
  words?: Words;
  /** end is null while the end is still to be picked */
  onChange?: Callback;
  /** 'blocked' | 'short' | 'long' | 'off' */
  onInvalid?: Callback;
}
export interface DateRangeHandle extends PieceHandle {
  readonly value: any;
  set(...args: any[]): any;
  clear(...args: any[]): any;
  go(...args: any[]): any;
}
/** See src/daterange.js. */
export function dateRange(el: Target, options?: DateRangeOptions): DateRangeHandle | null;

/* ---------- kanban (src/kanban.js) ---------- */
export interface KanbanOptions {
  /** limit: how many cards it should hold */
  columns?: any[];
  cards?: any[] | Record<string, any>;
  /** your own card inside the frame (default: tags, title, text, meta) */
  render?: Fn;
  /** true: a full column takes no more cards */
  strictLimit?: boolean;
  /** your own rules, e.g. only reviewed work goes to Done */
  canDrop?: Fn;
  /** after a drop; return false to put it back */
  onMove?: Callback;
  /** a click or Enter on a card */
  onOpen?: Callback;
  /** shows an "Add card" button under each column */
  onAdd?: Callback;
  /** every text, for another language */
  words?: Words;
}
export interface KanbanHandle extends PieceHandle {
  cards(...args: any[]): any;
  add(...args: any[]): any;
  update(...args: any[]): any;
  remove(...args: any[]): any;
  move(...args: any[]): any;
  setItems(...args: any[]): any;
}
/** See src/kanban.js. */
export function kanban(el: Target, options?: KanbanOptions): KanbanHandle | null;

/* ---------- signaturePad (src/signature.js) ---------- */
export interface SignaturePadOptions {
  color?: any;
  /** thinnest and thickest line in px */
  width?: any[];
  /** fast = thin, slow or pressed hard = thick (false: one even width) */
  pressure?: boolean;
  /** the line and × to sign on */
  guide?: boolean;
  /** undo and clear buttons in the corner */
  tools?: boolean;
  /** show a signature that can't be changed */
  readOnly?: boolean;
  words?: Words;
  /** after every change / after each stroke */
  onChange?: Callback;
  /** after every change / after each stroke */
  onEnd?: Callback;
}
export interface SignaturePadHandle extends PieceHandle {
  readonly isEmpty: boolean;
  undo(...args: any[]): any;
  clear(...args: any[]): any;
  replay(...args: any[]): any;
  toJSON(...args: any[]): any;
  fromJSON(...args: any[]): any;
  toImage(opts?: { type?: string; background?: string; color?: string; trim?: boolean; scale?: number; margin?: number }): string;
  toSVG(opts?: { color?: string }): string;
}
/** See src/signature.js. */
export function signaturePad(el: Target, options?: SignaturePadOptions): SignaturePadHandle | null;

/* ---------- photoUpload (src/upload.js) ---------- */
export interface PhotoUploadOptions {
  /** like <input accept>: 'image/jpeg,image/png,.heic' */
  accept?: string;
  /** most photos (0 = no limit) */
  max?: number;
  /** MB per photo (0 = no limit) */
  maxSize?: number;
  /** photos that are already uploaded */
  value?: any[];
  /** your upload; call progress(0…1) */
  upload?: Fn;
  /** uploads at the same time */
  concurrent?: number;
  /** make big photos smaller first (optional) */
  resize?: Record<string, any>;
  /** label the first photo "Cover" */
  cover?: boolean;
  sortable?: boolean;
  readOnly?: boolean;
  capture?: any;
  words?: Words;
  onChange?: Callback;
  onReject?: Callback;
  onUploaded?: Callback;
  onError?: Callback;
}
export interface PhotoUploadHandle extends PieceHandle {
  readonly items: any;
  readonly value: unknown[];
  readonly busy: boolean;
  settled(): Promise<unknown[]>;
  add(...args: any[]): any;
  remove(...args: any[]): any;
  move(...args: any[]): any;
  retry(...args: any[]): any;
  clear(...args: any[]): any;
  open(...args: any[]): any;
  setValue(...args: any[]): any;
}
/** See src/upload.js. */
export function photoUpload(el: Target, options?: PhotoUploadOptions): PhotoUploadHandle | null;

/* ---------- multiSelect (src/multiselect.js) ---------- */
export interface MultiSelectOptions {
  options?: any[] | Record<string, any>;
  value?: any[];
  placeholder?: string;
  /** most you can pick (0 = no limit) */
  max?: number;
  /** true, or (text) => option | Promise<option>: offer to create what was typed */
  creatable?: boolean | Fn;
  /** close the list after each pick */
  closeOnSelect?: boolean;
  /** adds hidden inputs (name="tags") so a plain <form> sends the values */
  name?: string;
  disabled?: boolean;
  words?: Words;
  onChange?: Callback;
  onCreate?: Callback;
}
export interface MultiSelectHandle extends PieceHandle {
  readonly value: string[];
  readonly selected: any;
  set(...args: any[]): any;
  add(...args: any[]): any;
  remove(...args: any[]): any;
  clear(...args: any[]): any;
  open(...args: any[]): any;
  close(...args: any[]): any;
  setOptions(...args: any[]): any;
  setItems(...args: any[]): any;
  focus(...args: any[]): any;
}
/** See src/multiselect.js. */
export function multiSelect(el: Target, options?: MultiSelectOptions): MultiSelectHandle | null;

/* ---------- timePicker (src/timepicker.js) ---------- */
export interface TimePickerOptions {
  look?: 'wheel' | 'slots' | (string & {});
  /** 'HH:MM', 24-hour (wheel: defaults to the nearest allowed time to now) */
  value?: string | number;
  /** minutes between choices (slots: 30) */
  step?: number;
  min?: string;
  max?: string;
  /** times that can't be picked */
  disabled?: Fn;
  /** show 2:30 PM instead of 14:30 (the value stays 24-hour) */
  hour12?: boolean;
  words?: Words;
  onChange?: Callback;
}
export interface TimePickerHandle extends PieceHandle {
  readonly value: string | null;
  set(...args: any[]): any;
  setDisabled(...args: any[]): any;
}
/** See src/timepicker.js. */
export function timePicker(el: Target, options?: TimePickerOptions): TimePickerHandle | null;

/* ---------- stepper (src/stepper.js) ---------- */
export interface StepperOptions {
  /** step 0.5 shows one decimal, 0.25 two */
  value?: number;
  /** step 0.5 shows one decimal, 0.25 two */
  min?: number;
  /** step 0.5 shows one decimal, 0.25 two */
  max?: number;
  /** step 0.5 shows one decimal, 0.25 two */
  step?: number;
  /** after the number */
  unit?: Fn;
  /** before the number */
  prefix?: string;
  /** default: grouped digits for the locale (1,250) */
  format?: Fn;
  locale?: any;
  size?: '' | 'sm' | 'lg' | (string & {});
  /** a hidden input, so a plain <form> sends the value */
  name?: string;
  disabled?: boolean;
  words?: WordsOf<'label' | 'less' | 'more' | 'min' | 'max'>;
  onChange?: Callback;
}
export interface StepperHandle extends PieceHandle {
  readonly value: number;
  set(...args: any[]): any;
  stepBy(dir: 1 | -1): boolean;
  setRange(...args: any[]): any;
}
/** See src/stepper.js. */
export function stepper(el: Target, options?: StepperOptions): StepperHandle | null;

/* ---------- notifications (src/notifications.js) ---------- */
export interface NotificationsOptions {
  items?: any[];
  /** Date | ms | ISO string (default: now) */
  id?: string;
  /** Date | ms | ISO string (default: now) */
  time?: unknown;
  /** plain text; meta is a small word after the time ("Roadmap") */
  title?: string;
  /** plain text; meta is a small word after the time ("Roadmap") */
  body?: unknown;
  /** plain text; meta is a small word after the time ("Roadmap") */
  meta?: unknown;
  person?: Record<string, any>;
  /** icon tile, or a small badge on the avatar */
  icon?: string;
  /** icon tile, or a small badge on the avatar */
  tone?: any;
  /** trusted markup instead of person + title */
  html?: unknown;
  /** the row becomes a link */
  href?: unknown;
  read?: boolean;
  actions?: any[];
  dismissible?: boolean;
  /** Today · Yesterday · Earlier */
  group?: boolean;
  filter?: 'all' | 'unread' | (string & {});
  header?: boolean;
  tabs?: boolean;
  markAll?: boolean;
  /** the list scrolls past this; 0 = grow with the list */
  height?: number;
  /** no border or background (for inside a popover or a card) */
  plain?: boolean;
  /** your own time text */
  locale?: any;
  /** your own time text */
  when?: Fn;
  words?: Words;
  onOpen?: Callback;
  onDismiss?: Callback;
  onChange?: Callback;
  emptyIcon?: string;
  onAction?: Callback;
}
export interface NotificationsHandle extends PieceHandle {
  readonly items: any;
  readonly unread: number;
  readonly filter: 'all' | 'unread';
  add(...args: any[]): any;
  update(...args: any[]): any;
  read(ids: string | number | (string | number)[], read?: boolean): number;
  readAll(): void;
  remove(id: string | number): void;
  setFilter(filter: 'all' | 'unread'): void;
  setItems(...args: any[]): any;
}
/** See src/notifications.js. */
export function notifications(el: Target, options?: NotificationsOptions): NotificationsHandle | null;

/* ---------- accordion (src/accordion.js) ---------- */
export interface AccordionOptions {
  items?: any[];
  /** false: opening one closes the others */
  multiple?: boolean;
  /** false: one always stays open */
  collapsible?: boolean;
  look?: 'lines' | 'cards' | (string & {});
  marker?: 'chevron' | 'plus' | (string & {});
  /** heading level around each button */
  level?: number;
  onToggle?: Callback;
}
export interface AccordionHandle extends PieceHandle {
  readonly value: string[];
  isOpen(id: string | number): boolean;
  open(id: string | number): boolean;
  close(id: string | number): boolean;
  toggle(id: string | number): boolean;
  openAll(): boolean;
  closeAll(): void;
  filter(text: string, options?: { open?: boolean }): number;
}
/** See src/accordion.js. */
export function accordion(el: Target, options?: AccordionOptions): AccordionHandle | null;

/* ---------- rating (src/rating.js) ---------- */
export interface RatingOptions {
  value?: number;
  max?: number;
  /** pick in halves (3.5) */
  half?: boolean;
  /** show a score; any number fills partly (4.3) */
  readOnly?: boolean;
  /** picking the same score again clears it */
  clearable?: boolean;
  icon?: any;
  size?: '' | 'sm' | 'lg' | (string & {});
  /** a word beside the stars */
  labels?: any[];
  /** the number beside the stars */
  showValue?: boolean;
  /** a hidden input, so a plain <form> sends it */
  name?: string;
  disabled?: boolean;
  words?: WordsOf<'label' | 'of' | 'none' | 'cleared'>;
  onChange?: Callback;
}
export interface RatingHandle extends PieceHandle {
  readonly value: number;
  set(value: number, opts?: { silent?: boolean }): void;
  setReadOnly(readOnly: boolean): void;
}
/** See src/rating.js. */
export function rating(el: Target, options?: RatingOptions): RatingHandle | null;

/* ---------- carousel (src/carousel.js) ---------- */
export interface CarouselOptions {
  /** or leave out: the children of el become the slides */
  slides?: any[];
  /** by the carousel's own width */
  perView?: number | Record<string, any>;
  /** peek: px of the next slide left showing */
  gap?: number;
  /** peek: px of the next slide left showing */
  peek?: number;
  /** slides beside the current one shrink back (one in view) */
  focus?: boolean;
  /** next at the end goes back to the first */
  rewind?: boolean;
  /** ms per slide; pauses on hover, focus and drag */
  autoplay?: number;
  arrows?: boolean;
  dots?: boolean;
  start?: number;
  label?: string;
  words?: WordsOf<'label' | 'prev' | 'next' | 'slide' | 'goTo' | 'pause' | 'play'>;
  onChange?: Callback;
}
export interface CarouselHandle extends PieceHandle {
  readonly index: number;
  readonly count: number;
  go(index: number): boolean;
  next(): boolean;
  prev(): boolean;
  play(): void;
  pause(): void;
  update(): void;
}
/** See src/carousel.js. */
export function carousel(el: Target, options?: CarouselOptions): CarouselHandle | null;

/* ---------- tree (src/tree.js) ---------- */
export interface TreeOptions {
  items?: any;
  select?: 'single' | 'multiple' | 'none' | (string & {});
  /** checkboxes; a branch ticks everything inside it */
  checkable?: boolean;
  /** guide lines down each open branch */
  lines?: boolean;
  /** folder / open folder / file when an item has no icon */
  icons?: boolean;
  /** clicking a branch's row opens or closes it (the chevron always does) */
  openOnClick?: boolean;
  indent?: number;
  /** ids to start with (or use selected / checked on items) */
  value?: unknown;
  /** ids to start with (or use selected / checked on items) */
  checked?: unknown;
  load?: Fn;
  /** name for screen readers */
  label?: string;
  words?: WordsOf<'label' | 'loading' | 'empty' | 'error' | 'retry' | 'loaded'>;
  onSelect?: Callback;
  onCheck?: Callback;
  onToggle?: Callback;
  onActivate?: Callback;
}
export interface TreeHandle extends PieceHandle {
  readonly value: string[];
  readonly checked: string[];
  readonly checkedLeaves: string[];
  get(...args: any[]): any;
  select(ids: string | number | (string | number)[] | null): boolean;
  check(id: string | number, on?: boolean): boolean;
  open(id: string | number): boolean;
  close(id: string | number): boolean;
  toggle(id: string | number): boolean;
  expandAll(): void;
  collapseAll(): void;
  reveal(id: string | number, options?: { select?: boolean; focus?: boolean }): boolean;
  filter(text: string): number;
  add(...args: any[]): any;
  remove(id: string | number): boolean;
  rename(id: string | number, label: string): boolean;
}
/** See src/tree.js. */
export function tree(el: Target, options?: TreeOptions): TreeHandle | null;

/* ---------- rangeSlider (src/rangeslider.js) ---------- */
export interface RangeSliderOptions {
  min?: number;
  max?: number;
  step?: number;
  /** [low, high]; default: the whole range */
  value?: any[];
  /** the least the two may be apart */
  minGap?: number;
  /** bubble, aria-valuetext, marks, inputs (default: grouped digits) */
  format?: Fn;
  /** reads the number inputs (default: the digits in the text) */
  parse?: Fn;
  /** ticks + labels under the track (a number: every n) */
  marks?: any[] | number;
  /** bars behind the track, spread evenly from min to max; */
  histogram?: any[];
  /** two number boxes under the track (commit on blur / Enter) */
  inputs?: boolean;
  /** two hidden inputs: price_min and price_max */
  name?: string;
  /** a heading with the range written out next to it */
  label?: string;
  disabled?: boolean;
  words?: WordsOf<'min' | 'max' | 'to' | 'range'>;
  /** every change while dragging */
  onInput?: Callback;
  /** when a drag ends, a key is pressed, a box is committed */
  onChange?: Callback;
}
export interface RangeSliderHandle extends PieceHandle {
  readonly value: [number, number];
  set(...args: any[]): any;
}
/** See src/rangeslider.js. */
export function rangeSlider(el: Target, options?: RangeSliderOptions): RangeSliderHandle | null;

/* ---------- tagsInput (src/tagsinput.js) ---------- */
export interface TagsInputOptions {
  value?: any[];
  placeholder?: string;
  /** a short list under the field, narrowed as you type */
  suggestions?: any[];
  /** most tags (0 = no limit); a counter shows n/max */
  max?: number;
  /** no repeats (ignores upper/lower case and accents) */
  unique?: boolean;
  /** characters or the keys 'Enter' / 'Tab' */
  separators?: any[] | string;
  /** false shows words.invalid */
  validate?: Fn | boolean;
  /** e.g. (t) => t.toLowerCase(); runs before the checks */
  transform?: Fn;
  /** a hidden input with the tags joined by commas */
  name?: string;
  disabled?: boolean;
  words?: WordsOf<'label' | 'placeholder' | 'hint' | 'remove' | 'added' | 'removed' | 'duplicate' | 'invalid' | 'max' | 'count' | 'suggestions'>;
  onChange?: Callback;
}
export interface TagsInputHandle extends PieceHandle {
  readonly value: string[];
  add(text: string): boolean;
  remove(tag: string | number): boolean;
  clear(...args: any[]): any;
  set(...args: any[]): any;
  focus(...args: any[]): any;
}
/** See src/tagsinput.js. */
export function tagsInput(el: Target, options?: TagsInputOptions): TagsInputHandle | null;

/* ---------- pagination (src/pagination.js) ---------- */
export interface PaginationOptions {
  /** number of items */
  total?: number;
  pageSize?: number;
  page?: number;
  /** numbers either side of the current one */
  siblings?: number;
  /** numbers always shown at each end */
  boundaries?: number;
  /** a page-size list (a plain <select class="gk-input">); null for none */
  sizes?: any[] | null;
  /** “21–30 of 240” */
  info?: boolean;
  /** simple: arrows + “Page 3 of 24” */
  look?: 'numbers' | 'simple' | (string & {});
  /** true | false | 'auto' (below compactAt px wide: no siblings, smaller buttons) */
  compact?: string | boolean;
  compactAt?: number;
  words?: WordsOf<'label' | 'prev' | 'next' | 'perPage' | 'none' | 'to'>;
  onChange?: Callback;
}
export interface PaginationHandle extends PieceHandle {
  readonly page: number;
  readonly pageSize: number;
  readonly pages: number;
  readonly total: number;
  go(page: number): boolean;
  next(): boolean;
  prev(): boolean;
  setTotal(total: number): number;
}
/** See src/pagination.js. */
export function pagination(el: Target, options?: PaginationOptions): PaginationHandle | null;

/* ---------- breadcrumbs (src/breadcrumbs.js) ---------- */
export interface BreadcrumbsOptions {
  /** no href → a <button>; the last one is the current page */
  items?: any[];
  /** more steps than this → the middle ones fold into “…” (0: only when the row does not fit) */
  max?: number;
  separator?: 'chevron' | 'slash' | 'dot' | (string & {});
  size?: '' | 'sm' | 'lg' | (string & {});
  words?: WordsOf<'label'>;
  /** a click on a step (call e.preventDefault() yourself for links) */
  onNavigate?: Callback;
}
export interface BreadcrumbsHandle extends PieceHandle {
  readonly items: any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  expand(...args: any[]): any;
}
/** See src/breadcrumbs.js. */
export function breadcrumbs(el: Target, options?: BreadcrumbsOptions): BreadcrumbsHandle | null;

/* ---------- navbar (src/navbar.js) ---------- */
export interface NavbarLink { id?: string | number; label?: string; href?: string; icon?: string; onClick?: Callback; [k: string]: any }
export interface NavbarQuick extends NavbarLink { /** the name under the icon in 'icons' */ short?: string; count?: number }
export interface NavbarMenuItem extends NavbarLink { count?: number; tone?: 'bad' | (string & {}); divider?: boolean }
export interface NavbarOptions {
  /** 'row': one row · 'tabs': search on top, tabs below · 'icons': the quick pages as labelled icons */
  variant?: 'row' | 'tabs' | 'icons';
  /** html: your own logo markup (trusted), instead of the icon */
  brand?: { name?: string; href?: string; icon?: string; html?: string } | null;
  links?: NavbarLink[];
  /** id of the link (or quick page) the visitor is on */
  current?: string | number | null;
  /** the visitor's own pages (bookings, messages, saved…), with their counts */
  quick?: NavbarQuick[];
  search?: { placeholder?: string } | boolean;
  locale?: { label?: string; flag?: string } | false;
  theme?: boolean;
  bell?: { count?: number; label?: string } | boolean;
  action?: { label?: string; href?: string; icon?: string } | false;
  user?: { name?: string; sub?: string; ini?: string; src?: string; menu?: NavbarMenuItem[] } | null;
  signIn?: { href?: string; label?: string } | boolean;
  /** stays at the top while the page scrolls, with a shadow once it does */
  sticky?: boolean;
  themeKey?: string;
  words?: WordsOf<'label' | 'links' | 'menu' | 'search' | 'searchPlaceholder' | 'searchKey' | 'theme' | 'bell' | 'bellShort' | 'account' | 'signIn' | 'locale'>;
  /** a link, quick page or menu row: (item, event, nav); call e.preventDefault() to route yourself */
  onNavigate?: Callback;
  onSearch?: Callback;
  /** (button, nav): open your own picker */
  onLocale?: Callback;
  onBell?: Callback;
  onAction?: Callback;
  onSignIn?: Callback;
  onTheme?: Callback;
  /** the account menu opened (true) or closed (false) */
  onToggle?: Callback;
}
export interface NavbarHandle extends PieceHandle {
  readonly current: string | number | null;
  readonly isOpen: boolean;
  readonly variant: 'row' | 'tabs' | 'icons';
  setCurrent(id: string | number | null, options?: { animate?: boolean }): NavbarHandle;
  /** id of a quick page / menu row, or 'bell' */
  setCount(id: string | number, n: number): NavbarHandle;
  count(id: string | number): number;
  open(options?: { focus?: boolean }): NavbarHandle;
  close(options?: { focus?: boolean }): NavbarHandle;
  toggle(): NavbarHandle;
  openSheet(options?: { focus?: boolean }): NavbarHandle;
  closeSheet(options?: { focus?: boolean }): NavbarHandle;
  set(options: NavbarOptions): NavbarHandle;
  update(options: NavbarOptions): NavbarHandle;
}
/** See src/navbar.js. */
export function navbar(el: Target, options?: NavbarOptions): NavbarHandle | null;

/* ---------- combobox (src/combobox.js) ---------- */
export interface ComboboxOptions {
  options?: any[];
  /** instead of options: ask your server */
  source?: Fn;
  /** the starting pick (use the object form with a source) */
  value?: 'th' | Record<string, any> | (string & {});
  placeholder?: string;
  /** an × button; Escape on a closed list clears */
  clearable?: boolean;
  /** Enter (or leaving the field) keeps the typed text as the value */
  allowCustom?: boolean;
  /** letters needed before the list (or the source) is asked */
  minChars?: number;
  /** ms to wait after typing before calling source */
  debounce?: number;
  /** rows shown at most (0 = all) */
  maxResults?: number;
  /** adds a hidden input so a plain <form> sends the value */
  name?: string;
  disabled?: boolean;
  /** a visible label (else the placeholder names the field) */
  label?: string;
  words?: WordsOf<'placeholder' | 'empty' | 'loading' | 'error' | 'retry' | 'clear' | 'toggle' | 'custom' | 'min' | 'results' | 'chosen' | 'cleared'>;
  onChange?: Callback;
  onInput?: Callback;
}
export interface ComboboxHandle extends PieceHandle {
  readonly value: string | null;
  readonly option: any;
  readonly isOpen: boolean;
  set(...args: any[]): any;
  clear(...args: any[]): any;
  open(...args: any[]): any;
  close(...args: any[]): any;
  focus(...args: any[]): any;
  setOptions(...args: any[]): any;
  setItems(...args: any[]): any;
}
/** See src/combobox.js. */
export function combobox(el: Target, options?: ComboboxOptions): ComboboxHandle | null;

/* ---------- fileDrop (src/filedrop.js) ---------- */
export interface FileDropOptions {
  /** like <input accept> ('' = anything) */
  accept?: string;
  /** false: one file; a new one replaces it */
  multiple?: boolean;
  /** bytes per file (0 = no limit) */
  maxSize?: any;
  /** most files (0 = no limit) */
  maxFiles?: number;
  /** call progress(0…1); without it files are only listed */
  upload?: Fn;
  /** start uploading as files are added (false: call fd.upload()) */
  auto?: boolean;
  /** uploads at the same time */
  concurrent?: number;
  /** a slim one-line zone */
  compact?: boolean;
  words?: Words;
  retry?: unknown;
  cancel?: unknown;
  remove?: unknown;
  tooBig?: unknown;
  wrongType?: unknown;
  tooMany?: unknown;
  added?: unknown;
  removed?: unknown;
  uploaded?: unknown;
  problem?: unknown;
  onChange?: Callback;
  onError?: Callback;
}
export interface FileDropHandle extends PieceHandle {
  readonly files: any;
  readonly value: unknown[];
  readonly busy: boolean;
  add(...args: any[]): any;
  remove(...args: any[]): any;
  retry(...args: any[]): any;
  cancel(...args: any[]): any;
  clear(...args: any[]): any;
  browse(...args: any[]): any;
  upload(): Promise<unknown[]>;
}
/** See src/filedrop.js. */
export function fileDrop(el: Target, options?: FileDropOptions): FileDropHandle | null;

/* ---------- skeleton (src/skeleton.js) ---------- */
export interface SkeletonOptions {
  look?: 'list' | 'card' | 'text' | 'table' | 'custom' | (string & {});
  /** list rows, cards, paragraphs or table rows */
  rows?: number;
  /** a round avatar in each row (and a byline on cards / text) */
  avatar?: boolean;
  /** a picture block (true by default for look: 'card') */
  media?: boolean | string;
  /** text lines per row / card / paragraph */
  lines?: number;
  /** table columns */
  cols?: number;
  /** the light that sweeps across the blocks */
  shimmer?: boolean;
  /** added to what screen readers hear: “Team: Loading…” */
  label?: string;
  words?: WordsOf<'loading' | 'loaded'>;
  loading?: any;
}
export interface SkeletonHandle extends PieceHandle {
  reveal(content?: undefined, options?: { stagger?: boolean }): Promise<void>;
  loading(on?: boolean): Promise<void>;
  readonly busy: boolean;
  readonly content: HTMLElement;
}
/** See src/skeleton.js. */
export function skeleton(el: Target, options?: SkeletonOptions): SkeletonHandle | null;

/* ---------- alert (src/alert.js) ---------- */
export interface AlertOptions {
  tone?: 'info' | 'good' | 'warn' | 'bad' | (string & {});
  title?: string;
  /** HTML (trusted), or a Node to put in (kept as it is across update()) */
  body?: string;
  /** default per tone (info · check · alert · close); false for none */
  icon?: string | boolean;
  /** banner: a full-width bar */
  look?: 'soft' | 'outline' | 'solid' | 'banner' | (string & {});
  /** a close button (and Esc while focus is inside) */
  dismissible?: boolean;
  actions?: Fn;
  /** false: starts closed, show() it later */
  open?: boolean;
  words?: WordsOf<'close'>;
  onClose?: Callback;
}
export interface AlertHandle extends PieceHandle {
  update(...args: any[]): any;
  close(): Promise<void>;
  show(): Promise<void>;
  shake(...args: any[]): any;
  readonly open: boolean;
  readonly tone: 'info' | 'good' | 'warn' | 'bad';
}
/** See src/alert.js. */
export function alert(el: Target, options?: AlertOptions): AlertHandle | null;

/* ---------- lineChart (src/linechart.js) ---------- */
export interface LineChartOptions {
  labels?: any[];
  series?: any;
  /** fill under each line */
  area?: boolean;
  /** monotone curve (never overshoots); false = straight segments */
  smooth?: boolean;
  /** each series sits on top of the ones before it */
  stacked?: boolean;
  /** px; the width follows the element */
  height?: number | Target;
  /** fix the axis ends (default: 0, or a nice value below the lowest point) */
  yMin?: unknown;
  /** fix the axis ends (default: 0, or a nice value below the lowest point) */
  yMax?: unknown;
  /** about how many steps on the y-axis (values are 1, 2 or 5 × 10ⁿ) */
  ticks?: number;
  /** values in the tooltip, table and announcements */
  format?: Fn;
  /** y-axis labels (default: format) */
  axisFormat?: Fn;
  /** horizontal guide lines */
  grid?: boolean;
  /** dots on hover only, always, or never */
  dots?: 'hover' | boolean | (string & {});
  tooltip?: boolean;
  legend?: boolean;
  /** name for screen readers */
  label?: string;
  words?: WordsOf<'label' | 'keys' | 'x' | 'total' | 'none' | 'shown' | 'hidden' | 'point' | 'range' | 'summary'>;
  /** the crosshair moved (index -1 when it hides); info = { label, values } */
  onPoint?: Callback;
}
export interface LineChartHandle extends PieceHandle {
}
/** See src/linechart.js. */
export function lineChart(el: Target, options?: LineChartOptions): LineChartHandle | null;

/* ---------- virtualList (src/virtuallist.js) ---------- */
export interface VirtualListOptions {
  /** an array, or just a count (render gets the index as the item) */
  items?: any[] | number;
  /** px for every row, or 'auto' (measured as rows show) */
  rowHeight?: number | string;
  /** with 'auto': the guess for rows not measured yet */
  estimate?: number | string;
  /** viewport height (px or any CSS length); leave out to fill el */
  height?: number;
  /** extra rows kept above and below the view */
  overscan?: number;
  render?: Fn;
  /** keeps measured heights, selection and scroll place across update() */
  key?: Fn;
  /** a listbox with an active row and one picked row */
  selectable?: boolean;
  /** key of the row picked at the start (selectable) */
  value?: unknown;
  /** name for screen readers */
  label?: string;
  words?: WordsOf<'label' | 'empty' | 'count'>;
  onSelect?: Callback;
  onRange?: Callback;
  count?: any;
}
export interface VirtualListHandle extends PieceHandle {
  update(...args: any[]): any;
  setItems(...args: any[]): any;
  scrollTo(index: number, options?: { align?: 'start' | 'center' | 'end' | 'auto'; smooth?: boolean }): Promise<void>;
  select(index: number, options?: { scroll?: boolean }): boolean;
  readonly selected: number;
  refresh(...args: any[]): any;
  readonly range: { start: number; end: number; rendered: number; count: number };
  readonly count: number;
}
/** See src/virtuallist.js. */
export function virtualList(el: Target, options?: VirtualListOptions): VirtualListHandle | null;

/* ---------- calendar (src/calendar.js) ---------- */
export interface CalendarOptions {
  /** any day in the month to show first (default: value, else today) */
  month?: Date;
  events?: any;
  /** allDay: false → a dot and the time instead of a bar */
  allDay?: boolean;
  /** allDay: false → a dot and the time instead of a bar */
  time?: any;
  /** 1 = Monday, 0 = Sunday */
  weekStart?: number;
  /** month and day names through Intl ('th' gives Thai with the Buddhist year) */
  locale?: string;
  today?: Date;
  /** chips shown per day; the rest go under “+2 more” */
  maxPerDay?: number;
  /** clicking a day marks it as picked */
  selectable?: boolean;
  /** drag an event to another day (touch: press and hold, then drag) */
  draggable?: boolean;
  /** sm: short days with thin colour bars instead of titles */
  size?: '' | 'sm' | (string & {});
  /** a picked day to start with */
  value?: null;
  /** name for screen readers (default words.label) */
  label?: string;
  words?: WordsOf<'label' | 'prev' | 'next' | 'today' | 'todayMark' | 'count' | 'more' | 'moreLabel' | 'close' | 'moveHint' | 'moved'>;
  onMonth?: Callback;
  onDay?: Callback;
  onEvent?: Callback;
  /** return false to put it back */
  onMove?: Callback;
}
export interface CalendarHandle extends PieceHandle {
  readonly month: Date;
  readonly value: Date | null;
  readonly events: any;
  go(...args: any[]): any;
  next(...args: any[]): any;
  prev(...args: any[]): any;
  today(...args: any[]): any;
  select(...args: any[]): any;
  setEvents(...args: any[]): any;
  setItems(...args: any[]): any;
  addEvent(...args: any[]): any;
  removeEvent(...args: any[]): any;
}
/** See src/calendar.js. */
export function calendar(el: Target, options?: CalendarOptions): CalendarHandle | null;

/* ---------- wizard (src/wizard.js) ---------- */
export interface WizardOptions {
  steps?: any;
  validate?: Fn;
  start?: number;
  /** the header cannot jump past steps that are not finished */
  linear?: boolean;
  header?: 'steps' | 'bar' | 'none' | (string & {});
  /** heading level of the panel titles */
  level?: number;
  words?: Words;
  onStep?: Callback;
  /** may return a Promise; false (or a message) keeps the last step open */
  onFinish?: Callback;
  label?: string;
  index?: any;
}
export interface WizardHandle extends PieceHandle {
  readonly index: number;
  readonly values: Record<string, unknown>;
  readonly finished: boolean;
  go(...args: any[]): any;
  next(): Promise<boolean>;
  back(...args: any[]): any;
  reset(...args: any[]): any;
  setBusy(...args: any[]): any;
}
/** See src/wizard.js. */
export function wizard(el: Target, options?: WizardOptions): WizardHandle | null;

/* ---------- donut (src/donut.js) ---------- */
export interface DonutOptions {
  data?: any;
  /** px across (shrinks with a narrow parent) */
  size?: number;
  /** px, width of the ring */
  thickness?: number;
  /** px between slices (sides stay parallel) */
  gap?: number;
  /** 'right' (drops below when there is no room) | 'bottom' | false */
  legend?: string | boolean;
  /** 'desc' (or true) | 'asc' — biggest first, or smallest first */
  sort?: boolean | string;
  /** values in the middle, legend, table and read-outs */
  format?: Fn;
  /** the line under the total in the middle; false = no text in the middle */
  centre?: string | boolean;
  /** name for screen readers */
  label?: string;
  words?: WordsOf<'label' | 'total' | 'keys' | 'pct' | 'slice' | 'summary' | 'selected' | 'cleared' | 'part' | 'value' | 'share'>;
  /** a slice was picked (index -1 when cleared); item = { label, value, share } */
  onSelect?: Callback;
}
export interface DonutHandle extends PieceHandle {
  /** slices morph to the new shares (matched by label) */
  set(...args: any[]): any;
  select(...args: any[]): any;
  readonly data: { label: string; value: number; share: number }[];
  readonly total: number;
  readonly selected: number;
}
/** See src/donut.js. */
export function donut(el: Target, options?: DonutOptions): DonutHandle | null;

/* ---------- gauge (src/gauge.js) ---------- */
export interface GaugeOptions {
  value?: number;
  min?: number;
  max?: number;
  /** a tick on the arc + "Goal 1,000" under the number (null = none) */
  goal?: number | null;
  zones?: any[];
  /** colour of the filled arc when there are no zones */
  tone?: string;
  /** the number, the ends and the read-out */
  format?: Fn;
  /** shown under the number, and the meter's name for screen readers */
  label?: string;
  /** px across (shrinks with a narrow parent) */
  size?: number;
  /** false = no needle; the number moves up inside the arc */
  needle?: boolean;
  /** min and max under the two ends of the arc */
  ends?: boolean;
  words?: WordsOf<'label' | 'goal' | 'reached' | 'valuetext'>;
}
export interface GaugeHandle extends PieceHandle {
  /** swings from where it is now */
  set(...args: any[]): any;
  readonly value: number;
}
/** See src/gauge.js. */
export function gauge(el: Target, options?: GaugeOptions): GaugeHandle | null;

/* ---------- passwordMeter (src/password.js) ---------- */
export interface PasswordMeterOptions {
  /** default: length (min), upper + lower, number, symbol */
  rules?: Fn;
  /** length for the default first rule */
  min?: number;
  /** pw.valid needs this score (0–4): 3 = “okay” */
  minScore?: number;
  /** your own scoring; met = [true, false, …] in rule order */
  score?: Fn | boolean;
  /** a show / hide eye inside the field */
  reveal?: boolean;
  /** the rules checklist */
  list?: boolean;
  /** the padlock that clicks shut when strong */
  lock?: boolean;
  /** element to put the meter in (default: right after the field / its <label>) */
  panel?: null | Target;
  words?: WordsOf<'empty' | 'tooWeak' | 'weak' | 'okay' | 'strong' | 'needs' | 'case' | 'number' | 'symbol' | 'met' | 'unmet' | 'show' | 'hide'>;
  onChange?: Callback;
}
export interface PasswordMeterHandle extends PieceHandle {
  readonly score: number;
  readonly level: any;
  readonly valid: boolean;
  readonly rules: Record<string, boolean>;
  check(...args: any[]): any;
  reveal(on: boolean): void;
}
/** See src/password.js. */
export function passwordMeter(el: Target, options?: PasswordMeterOptions): PasswordMeterHandle | null;

/* ---------- passwordToggle (src/password.js) ---------- */
export interface PasswordToggleOptions {
  words?: WordsOf<'show' | 'hide'>;
  onToggle?: Callback;
  rules?: any;
  min?: number;
  minScore?: number;
  score?: any;
  reveal?: boolean;
  list?: boolean;
  lock?: boolean;
  panel?: any;
  onChange?: Callback;
  shown?: any;
}
export interface PasswordToggleHandle extends PieceHandle {
  readonly shown: any;
  show(...args: any[]): any;
  readonly button: any;
}
/** See src/password.js. */
export function passwordToggle(el: Target, options?: PasswordToggleOptions): PasswordToggleHandle | null;

/* ---------- authForm (src/authform.js) ---------- */
export interface AuthFormOptions {
  /** start on sign in or create account */
  mode?: 'in' | 'up' | (string & {});
  /** forgot: true (button → onForgot) or a URL */
  fields?: Record<string, any> | boolean;
  /** strength meter on sign-up; or passwordMeter options { rules, min, minScore, score, list, lock } */
  meter?: boolean;
  /** shortest password on sign-up when meter is false */
  min?: number | boolean;
  /** fill in to start with */
  values?: Record<string, any>;
  /** your own extra checks */
  validate?: Fn;
  words?: Words;
  nameMissing?: unknown;
  emailMissing?: unknown;
  emailBad?: unknown;
  passwordMissing?: unknown;
  passwordWeak?: unknown;
  passwordShort?: Fn;
  confirmMissing?: unknown;
  confirmBad?: unknown;
  invalid?: Fn;
  busyIn?: unknown;
  busyUp?: unknown;
  doneIn?: unknown;
  doneUp?: unknown;
  failed?: unknown;
  show?: unknown;
  hide?: unknown;
  /** reject (or throw) to show an error; Error.field = 'email' marks that field */
  onSubmit?: Callback;
  onModeChange?: Callback;
  onForgot?: Callback;
}
export interface AuthFormHandle extends PieceHandle {
  readonly mode: any;
  setMode(...args: any[]): any;
  readonly values: any;
  readonly busy: boolean;
  setError(field: 'name' | 'email' | 'password' | 'confirm', message: string): void;
  reset(): void;
}
/** See src/authform.js. */
export function authForm(el: Target, options?: AuthFormOptions): AuthFormHandle | null;

/* ---------- form (src/form.js) ---------- */
/** Anything with Standard Schema's `~standard.validate` (Zod 3.24+, Valibot, ArkType…), an older Zod schema
 *  (safeParseAsync), or a function (values) → { field: message } | null. */
export type FormSchema =
  | { readonly '~standard': { validate(value: unknown): unknown } }
  | { safeParseAsync(value: unknown): Promise<unknown> }
  | ((values: Record<string, any>) => Record<string, string> | null | undefined | Promise<Record<string, string> | null | undefined>);
/** { field: message } ('' for the whole form), a list of issues ({ path, message }), or Zod's flatten(). */
export type FormErrors = Record<string, string | string[] | undefined> | ReadonlyArray<{ path?: ReadonlyArray<PropertyKey | { key: PropertyKey }>; message: string }>;
export interface FormWords {
  required?: string; choose?: string; check?: string; email?: string; url?: string; number?: string;
  minLength?: (n: number) => string; maxLength?: (n: number) => string; min?: (n: string) => string; max?: (n: string) => string;
  step?: string; pattern?: string; invalid?: (n: number) => string; failed?: string; offline?: string;
}
export interface FormSubmitContext { form: HTMLFormElement; formData: FormData; signal: AbortSignal; submitter?: HTMLElement | null }
export interface FormOptions<V = Record<string, any>, R = any> {
  schema?: FormSchema;
  /** Extra checks per field: return a message (or '' / false when fine). */
  checks?: Record<string, (value: any, values: V) => string | false | null | undefined | Promise<string | false | null | undefined>>;
  /** Your sender, or 'fetch' (posts the form to its action). Left out: the browser posts the form as usual once it checks out.
   *  Return { errors, message } to show the server's errors; throw an Error (error.field = 'name' marks a field). */
  submit?: 'fetch' | true | ((values: V, ctx: FormSubmitContext) => R | Promise<R>);
  onSuccess?: (result: R, values: V) => void;
  onError?: (error: unknown, values: V) => void;
  onInvalid?: (errors: Record<string, string>) => void;
  /** Adds a hidden field (and, with fetch, a header; header: '' for none). */
  csrf?: { name?: string; value: string | (() => string); header?: string };
  /** Build the values yourself. */
  parse?: (data: FormData, form: HTMLFormElement) => V;
  /** Clear the form after a good send. */
  reset?: boolean;
  /** When a field's message first shows: 'blur' (default: after you leave a field you changed), 'input' (while typing), 'submit'. */
  validateOn?: 'blur' | 'input' | 'submit';
  words?: FormWords;
}
export interface FormCheck<V = Record<string, any>> { ok: boolean; value: V; errors: Record<string, string> }
export interface FormHandle<V = Record<string, any>> {
  el: HTMLFormElement;
  values(): V;
  validate(): Promise<FormCheck<V>>;
  /** Show errors under fields; message (or an error for an unknown field) goes to the box at the top. Returns how many. */
  setErrors(errors: FormErrors, message?: string): number;
  clear(): void;
  /** Check and send, as if the button was pressed. Resolves true when it went through. */
  submit(): Promise<boolean>;
  /** Change options in place (errors on screen stay). */
  set(options: Partial<FormOptions<V>>): void;
  readonly busy: boolean;
  destroy(): void;
}
/** Wire a <form> you wrote: checks, errors under fields, busy button, one send at a time. */
export function form<V = Record<string, any>, R = any>(el: Target, options?: FormOptions<V, R>): FormHandle<V> | null;
/** The same checks on a server (or anywhere): schema + checks → { ok, value, errors }. */
export function checkValues<V = Record<string, any>>(values: V, options?: { schema?: FormSchema; checks?: FormOptions<V>['checks'] }): Promise<FormCheck<V>>;
/** One { field: message } map from issues, Zod's flatten() or a plain map. */
export function issuesToErrors(errors: unknown): Record<string, string>;

/* ---------- heatmap (src/heatmap.js) ---------- */
export interface HeatmapOptions {
  /** a missing day counts as 0, value: null = no data */
  data?: any[] | Date | null;
  /** the last day on show (default today) */
  end?: Date;
  /** columns */
  weeks?: number;
  /** 1 = Monday, 0 = Sunday (the top row) */
  weekStart?: number;
  /** shades above “nothing”: a count (split up to the busiest day) */
  levels?: number;
  tone?: any;
  /** the number in the card and labels (default Intl, in locale) */
  format?: Fn;
  /** day and month names through Intl */
  locale?: string;
  words?: WordsOf<'label' | 'keys' | 'less' | 'more' | 'count' | 'tip' | 'cell' | 'range' | 'summary' | 'selected'>;
  /** day = { date, value, level }; a click, Enter or Space */
  onSelect?: Callback;
}
export interface HeatmapHandle extends PieceHandle {
  set(...args: any[]): any;
  select(...args: any[]): any;
  readonly value: Date | null;
}
/** See src/heatmap.js. */
export function heatmap(el: Target, options?: HeatmapOptions): HeatmapHandle | null;

/* ---------- leaderboard (src/leaderboard.js) ---------- */
export interface LeaderboardOptions {
  /** avatar: a person for av() — { name, ini, tone } */
  items?: any[];
  /** rows shown (0 = all); a row that climbs into view slides in */
  max?: number;
  /** the number on each row (gets in-between values while it counts) */
  format?: Fn;
  /** a bar under each row, the leader = full width */
  bars?: boolean;
  /** gold, silver and bronze marks on the top three ranks */
  medals?: boolean;
  /** name for screen readers (default words.label) */
  label?: string;
  words?: WordsOf<'label' | 'place' | 'rank' | 'up' | 'down' | 'fresh' | 'freshSr' | 'movedUp' | 'joined' | 'dropped' | 'more'>;
}
export interface LeaderboardHandle extends PieceHandle {
  /** rows glide to their new ranks, bars stretch, numbers count */
  set(...args: any[]): any;
  /** rows glide to their new ranks, bars stretch, numbers count */
  setItems(...args: any[]): any;
  /** [{ …item, rank }] in rank order · lb.el · lb.destroy() */
  readonly items: any;
}
/** See src/leaderboard.js. */
export function leaderboard(el: Target, options?: LeaderboardOptions): LeaderboardHandle | null;

/* ---------- radioCards (src/radiocards.js) ---------- */
export interface RadioCardsOptions {
  /** the group name (a <legend>); hideLabel: true keeps it for screen readers only */
  label?: string | boolean;
  options?: any[];
  /** picked at the start ('' = none picked yet) */
  value?: string;
  /** list: one card per row; grid: cards side by side (min width: min) */
  layout?: 'list' | 'grid' | (string & {});
  /** grid only: the narrowest a card gets, in px */
  min?: number;
  /** the radios' name (sent with a form); made up if left out */
  name?: string;
  /** the browser asks for a pick before the form is sent */
  required?: boolean;
  /** the whole group */
  disabled?: boolean;
  /** read out as the group name when label is empty */
  words?: WordsOf<'group'>;
  onChange?: Callback;
  hideLabel?: boolean;
}
export interface RadioCardsHandle extends PieceHandle {
  readonly value: string;
  set(...args: any[]): any;
  focus(): void;
}
/** See src/radiocards.js. */
export function radioCards(el: Target, options?: RadioCardsOptions): RadioCardsHandle | null;

/* ---------- pricingToggle (src/pricing.js) ---------- */
export interface PricingToggleOptions {
  /** the switch; per = the small text after the price */
  periods?: any[];
  plans?: any[];
  /** or (periodId, plan) => text */
  note?: Record<string, any> | Fn;
  features?: any[];
  action?: any;
  /** the period shown first (default: the first one) */
  value?: string;
  /** Intl options, or (value, periodId, plan) => text */
  format?: Fn;
  /** for Intl (default: the browser's) */
  locale?: string;
  /** roll digit by digit (odometer) or count to the new number */
  motion?: 'roll' | 'count' | (string & {});
  /** on a later period, show the first period's price crossed out when it was higher */
  strike?: boolean;
  words?: WordsOf<'label' | 'was'>;
  onChange?: Callback;
  /** the plan's action button was pressed */
  onSelect?: Callback;
}
export interface PricingToggleHandle extends PieceHandle {
}
/** See src/pricing.js. */
export function pricingToggle(el: Target, options?: PricingToggleOptions): PricingToggleHandle | null;

/* ---------- subscribeForm (src/subscribe.js) ---------- */
export interface SubscribeFormOptions {
  /** fill the field in to start with */
  value?: string;
  /** the input's name */
  name?: string;
  /** an icon inside the field on the left, e.g. 'mail' */
  icon?: string;
  /** button beside the field (wraps under it when narrow) or always under it */
  layout?: 'row' | 'stack' | (string & {});
  /** your own extra check: return a message to refuse the address */
  validate?: Fn;
  /** ms after success before the empty form comes back (0 = stay thanked) */
  resetAfter?: number;
  words?: WordsOf<'label' | 'button' | 'hint' | 'missing' | 'bad' | 'busy' | 'done' | 'doneText' | 'failed'>;
  /** resolve (a string replaces doneText); reject or throw to show the error */
  onSubmit?: Callback;
}
export interface SubscribeFormHandle extends PieceHandle {
  readonly value: string;
  readonly state: 'idle' | 'bad' | 'busy' | 'done';
  setError(text: string): void;
  reset(): void;
}
/** See src/subscribe.js. */
export function subscribeForm(el: Target, options?: SubscribeFormOptions): SubscribeFormHandle | null;

/* ---------- activity (src/activity.js) ---------- */
export interface ActivityOptions {
  items?: any[];
  /** Date | ms | ISO string (default: now) */
  id?: string;
  /** Date | ms | ISO string (default: now) */
  time?: unknown;
  /** shown in bold before the text; an object also gives an avatar */
  who?: 'Pim' | Record<string, any> | (string & {});
  /** plain text */
  what?: string;
  /** bold text instead of the name (for status events with no person) */
  title?: string;
  /** optional second line */
  detail?: string;
  /** the mark: an icon in a tinted circle (tone: accent good warn bad plain indigo teal…) */
  icon?: string;
  /** the mark: an icon in a tinted circle (tone: accent good warn bad plain indigo teal…) */
  tone?: string;
  /** trusted markup instead of who + what */
  html?: unknown;
  /** auto: icon if it has one, else the avatar, else a dot */
  marks?: 'auto' | 'icon' | 'avatar' | 'dot' | (string & {});
  /** halo on the newest mark */
  latest?: boolean;
  /** keep at most this many (0 = all); the oldest fade out at the bottom */
  max?: number;
  /** draw the line + rise in: when it scrolls into view, at once, or not at all */
  intro?: 'view' | boolean | (string & {});
  /** for the relative times ('th', 'en-GB'…) */
  locale?: any;
  /** your own time text instead */
  format?: Fn;
  /** seconds between time updates (0 = never) */
  refresh?: number;
  /** name for screen readers (default words.label) */
  label?: string;
  words?: WordsOf<'label' | 'now' | 'added' | 'more'>;
}
export interface ActivityHandle extends PieceHandle {
  /** at the top, with a smooth push-down */
  add(...args: any[]): any;
  remove(...args: any[]): any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  play(...args: any[]): any;
  readonly items: any;
  readonly root: HTMLElement;
}
/** See src/activity.js. */
export function activity(el: Target, options?: ActivityOptions): ActivityHandle | null;

/* ---------- typing (src/typing.js) ---------- */
export interface TypingOptions {
  /** who is typing: 'Pim' or ['Pim', 'Mali'] (empty = no name) */
  names?: any[] | string;
  /** show the text beside the bubble (screen readers hear it either way) */
  text?: boolean;
  /** false: only the dots, for inside a list row or a button */
  bubble?: boolean;
  size?: '' | 'sm' | 'lg' | (string & {});
  /** colour of the dots */
  tone?: 'muted' | 'accent' | 'ink' | (string & {});
  /** the row closes up when hidden (and opens when shown) */
  collapse?: boolean;
  /** start shown */
  visible?: boolean;
  words?: WordsOf<'anon' | 'one' | 'two' | 'many'>;
}
export interface TypingHandle extends PieceHandle {
  show(...args: any[]): any;
  hide(...args: any[]): any;
  toggle(...args: any[]): any;
  set(...args: any[]): any;
  readonly visible: boolean;
  readonly text: string;
  readonly root: HTMLElement;
}
/** See src/typing.js. */
export function typing(el: Target, options?: TypingOptions): TypingHandle | null;

/* ---------- beforeAfter (src/beforeafter.js) ---------- */
export interface BeforeAfterOptions {
  /** HTML string or an element */
  before?: string | Target;
  /** (leave both out to use el's first two children) */
  after?: string;
  /** where the divider starts, 0–100 (% of the before side shown) */
  start?: number;
  /** the divider follows the mouse without pressing (mouse / trackpad only) */
  hover?: boolean;
  /** sweep once when it first scrolls into view */
  hint?: boolean;
  /** the “Before” / “After” tags */
  labels?: boolean;
  /** aspect ratio of the frame ('' = as tall as the content) */
  ratio?: string;
  /** arrow-key step in %, Shift × 4 */
  step?: number;
  words?: WordsOf<'before' | 'after' | 'label' | 'value'>;
  /** 0–100, while it moves */
  onChange?: Callback;
}
export interface BeforeAfterHandle extends PieceHandle {
  set(...args: any[]): any;
  value?: number;
  readonly root: any;
}
/** See src/beforeafter.js. */
export function beforeAfter(el: Target, options?: BeforeAfterOptions): BeforeAfterHandle | null;

/* ---------- likeButton (src/like.js) ---------- */
export interface LikeButtonOptions {
  kind?: 'heart' | 'star' | 'bookmark' | (string & {});
  /** count: null = no number */
  pressed?: boolean | null;
  /** count: null = no number */
  count?: number | null;
  /** bookmark defaults: 'Save' / 'Saved' */
  label?: string;
  /** bookmark defaults: 'Save' / 'Saved' */
  onLabel?: Callback;
  iconOnly?: boolean;
  size?: string;
  tone?: string;
  format?: Fn;
  words?: WordsOf<'like' | 'star' | 'save' | 'saved' | 'withCount'>;
  /** return a promise: if it fails, the button goes back */
  onChange?: Callback;
}
export interface LikeButtonHandle extends PieceHandle {
  readonly pressed: any;
  readonly count: any;
  set(...args: any[]): any;
  toggle(...args: any[]): any;
  setCount(...args: any[]): any;
}
/** See src/like.js. */
export function likeButton(el: Target, options?: LikeButtonOptions): LikeButtonHandle | null;

/* ---------- bellSwitch (src/bell.js) ---------- */
export interface BellSwitchOptions {
  on?: boolean;
  label?: string;
  iconOnly?: boolean;
  tone?: string;
  words?: WordsOf<'label' | 'on' | 'off'>;
  /** return a promise: if it fails, the switch goes back */
  onChange?: Callback;
}
export interface BellSwitchHandle extends PieceHandle {
  readonly on: any;
  set(...args: any[]): any;
  toggle(...args: any[]): any;
  ring(...args: any[]): any;
}
/** See src/bell.js. */
export function bellSwitch(el: Target, options?: BellSwitchOptions): BellSwitchHandle | null;

/* ---------- payButton (src/pay.js) ---------- */
export interface PayButtonOptions {
  /** resolve = paid; throw / reject / return false = failed */
  onPay?: Callback;
  /** when it builds the button */
  label?: string;
  /** when it builds the button */
  variant?: string;
  /** when it builds the button */
  size?: string;
  /** when it builds the button */
  block?: boolean;
  /** when it builds the button */
  icon?: string;
  /** the card swiping through the slot */
  card?: boolean;
  /** seconds "Processing" shows at least, so the swipe is seen */
  minBusy?: number;
  /** seconds before it returns to the start after paying (0 = stays "Paid") */
  back?: number;
  words?: WordsOf<'label' | 'busy' | 'done' | 'retry' | 'sayBusy' | 'sayDone'>;
  onDone?: Callback;
  onFail?: Callback;
}
export interface PayButtonHandle extends PieceHandle {
  readonly state: any;
  pay(...args: any[]): any;
  reset(...args: any[]): any;
  setLabel(...args: any[]): any;
}
/** See src/pay.js. */
export function payButton(el: Target, options?: PayButtonOptions): PayButtonHandle | null;

/* ---------- speedDial (src/speeddial.js) ---------- */
export interface SpeedDialOptions {
  /** icon: an icon name or an <svg> string */
  actions?: any[];
  /** where the actions fan out (down for a button near the top) */
  direction?: 'up' | 'down' | (string & {});
  /** which edge the button sits on; labels point inwards */
  side?: 'right' | 'left' | (string & {});
  /** false = icons only (the label still names each button) */
  labels?: boolean;
  /** true = pinned to the corner of the screen (--gk-sd-x / --gk-sd-y set the gap) */
  fixed?: boolean;
  /** the main button's icon (it turns into an ×) */
  icon?: string;
  /** label names the main button; actions names the list */
  words?: WordsOf<'label' | 'actions'>;
  onSelect?: Callback;
  onToggle?: Callback;
}
export interface SpeedDialHandle extends PieceHandle {
  readonly isOpen: boolean;
  open(...args: any[]): any;
  close(...args: any[]): any;
  toggle(...args: any[]): any;
  setActions(...args: any[]): any;
  setItems(...args: any[]): any;
}
/** See src/speeddial.js. */
export function speedDial(el: Target, options?: SpeedDialOptions): SpeedDialHandle | null;

/* ---------- copyButton (src/copy.js) ---------- */
export interface CopyButtonOptions {
  /** string, or () => string; default the button's data-copy, or data-copy-target's text */
  text?: string | Fn;
  /** ms before it rolls back to "Copy" (0 = stays "Copied") */
  reset?: number;
  words?: WordsOf<'copy' | 'copied' | 'failed' | 'announce'>;
  onCopy?: Callback;
  onError?: Callback;
  label?: any;
  iconOnly?: any;
  size?: any;
  variant?: any;
}
export interface CopyButtonHandle extends PieceHandle {
  copy(): Promise<boolean>;
  set(...args: any[]): any;
  readonly state: 'idle' | 'done' | 'failed';
}
/** See src/copy.js. */
export function copyButton(el: Target, options?: CopyButtonOptions): CopyButtonHandle | null;

/* ---------- inlineEdit (src/inlineedit.js) ---------- */
export interface InlineEditOptions {
  value?: string;
  /** the field's name for screen readers */
  label?: string;
  /** shown when empty (default words.empty) */
  placeholder?: string;
  /** a textarea (Ctrl / ⌘ + Enter saves) */
  multiline?: boolean;
  /** clicking away: 'save' | 'cancel' */
  blur?: string;
  maxLength?: null;
  /** return a message to refuse it */
  validate?: Fn;
  /** may return a promise; throw (or return false) to refuse, a string is the message */
  onSave?: Callback;
  onChange?: Callback;
  onCancel?: Callback;
  words?: WordsOf<'edit' | 'save' | 'cancel' | 'saved' | 'empty' | 'failed'>;
}
export interface InlineEditHandle extends PieceHandle {
  readonly value: string;
  readonly editing: boolean;
  edit(...args: any[]): any;
  save(): Promise<boolean>;
  cancel(...args: any[]): any;
  set(...args: any[]): any;
}
/** See src/inlineedit.js. */
export function inlineEdit(el: Target, options?: InlineEditOptions): InlineEditHandle | null;

/* ---------- mentionInput (src/mention.js) ---------- */
export interface MentionInputOptions {
  /** or (query) => list | Promise<list> */
  people?: any[] | Fn;
  value?: string;
  placeholder?: string;
  /** the box's name for screen readers */
  label?: string;
  /** starting height in lines (it grows to maxRows) */
  rows?: number;
  maxRows?: number;
  trigger?: string;
  /** most names in the list */
  max?: number;
  onChange?: Callback;
  onMention?: Callback;
  words?: WordsOf<'none' | 'label'>;
  onSubmit?: Callback;
}
export interface MentionInputHandle extends PieceHandle {
  readonly value: string;
  readonly mentions: any;
  set(...args: any[]): any;
  insert(...args: any[]): any;
  focus(...args: any[]): any;
  close(): void;
  setPeople(...args: any[]): any;
  setItems(...args: any[]): any;
}
/** See src/mention.js. */
export function mentionInput(el: Target, options?: MentionInputOptions): MentionInputHandle | null;

/* ---------- moneyInput (src/formatinput.js) ---------- */
export interface MoneyInputOptions {
  /** a number, or null for empty */
  value?: number | null;
  /** the sign; '' for none */
  currency?: string;
  /** the sign after the number (12.50 €) */
  after?: boolean;
  /** digits after the point (0 = whole numbers) */
  decimals?: number;
  /** how groups and the point are written (th-TH, de-DE…) */
  locale?: string;
  /** kept inside on blur */
  min?: null;
  /** kept inside on blur */
  max?: null;
  placeholder?: string;
  label?: string;
  size?: '' | 'sm' | (string & {});
  onChange?: Callback;
  pattern?: string;
  prefix?: string;
  onComplete?: Callback;
}
export interface MoneyInputHandle extends PieceHandle {
}
/** See src/formatinput.js. */
export function moneyInput(el: Target, options?: MoneyInputOptions): MoneyInputHandle | null;

/* ---------- phoneInput (src/formatinput.js) ---------- */
export interface PhoneInputOptions {
  /** digits (anything else is dropped) */
  value?: string;
  /** # = one digit; or (digits) => pattern, e.g. for landlines */
  pattern?: string | Fn;
  /** shown before the field, e.g. '+66' */
  prefix?: string | number;
  placeholder?: string;
  label?: string;
  size?: '' | 'sm' | (string & {});
  onChange?: Callback;
  onComplete?: Callback;
  currency?: string;
  after?: boolean;
  decimals?: number;
  locale?: any;
  min?: any;
  max?: any;
}
export interface PhoneInputHandle extends PieceHandle {
}
/** See src/formatinput.js. */
export function phoneInput(el: Target, options?: PhoneInputOptions): PhoneInputHandle | null;

/* ---------- countdown (src/countdown.js) ---------- */
export interface CountdownOptions {
  /** a Date, a date string or a timestamp in ms */
  to?: string | Date;
  units?: any[];
  /** hide leading units that are 0 (days, then hours…) */
  hideZero?: boolean;
  /** 'long' (days) | 'short' (d) | 'none' */
  labels?: string;
  /** 'cards' (each unit on a tile) | 'plain' (big digits with colons) */
  look?: string;
  /** '' | 'sm' | 'lg' */
  size?: string;
  /** seconds left when it turns warm (0 = never) */
  urgent?: number;
  words?: WordsOf<'d' | 'h' | 'm' | 's' | 'label' | 'ended'>;
  onEnd?: Callback;
  onTick?: Callback;
  now?: Fn;
}
export interface CountdownHandle extends PieceHandle {
  readonly left: number;
  readonly ended: boolean;
  set(...args: any[]): any;
  stop(...args: any[]): any;
  start(...args: any[]): any;
}
/** See src/countdown.js. */
export function countdown(el: Target, options?: CountdownOptions): CountdownHandle | null;

/* ---------- tracker (src/tracker.js) ---------- */
export interface TrackerOptions {
  /** in order */
  stages?: any[];
  /** the current stage id (default: the first) */
  value?: string;
  /** the last stage, once reached, is drawn as done (ticked), not as "in progress" */
  finish?: boolean;
  /** 'auto' (row when there is room, list when narrow) | 'horizontal' | 'vertical' */
  direction?: string;
  /** auto: px each stage needs to stay in a row */
  minStage?: number;
  /** '' | 'sm' */
  size?: string;
  /** strings with {time} / {label}, or functions */
  words?: WordsOf<'label' | 'done' | 'now' | 'todo' | 'warn' | 'bad' | 'expected' | 'moved'>;
  /** after next() / prev() (set() is quiet unless you pass { silent: false }) */
  onChange?: Callback;
}
export interface TrackerHandle extends PieceHandle {
  readonly value: string | number | null;
  readonly index: number;
  readonly stage: any;
  set(...args: any[]): any;
  next(...args: any[]): any;
  prev(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/tracker.js. */
export function tracker(el: Target, options?: TrackerOptions): TrackerHandle | null;

/* ---------- segProgress (src/segprogress.js) ---------- */
export interface SegProgressOptions {
  /** how many steps (or give `steps`) */
  count?: number;
  /** optional names: shown after the label and read out */
  steps?: any[];
  /** the current step (0-based), or { index: 1, fraction: 0.4 } */
  value?: number;
  /** seconds per step: > 0 fills by itself like stories (0 = you set the fraction) */
  duration?: number;
  /** with duration: start playing at once */
  autoplay?: boolean;
  /** with duration: after the last step start again */
  loop?: boolean;
  /** every bar is a button that goes to its step (arrow keys too) */
  jump?: boolean;
  /** the "Step 2 of 4" line above the bars */
  label?: boolean;
  /** the pause / play button (default: shown when duration > 0) */
  toggle?: null;
  /** '' | 'media' (white bars for on top of a photo or video) */
  look?: string;
  /** '' | 'sm' | 'lg' (bar thickness) */
  size?: string;
  /** strings with {n} / {total}, or functions */
  words?: WordsOf<'step' | 'label' | 'steps' | 'goTo' | 'pause' | 'play'>;
  /** a new step started (by time, next(), prev() or a tap) */
  onStep?: Callback;
  /** the last step is full */
  onEnd?: Callback;
  /** the step changed (not on every frame) */
  onChange?: Callback;
  fraction?: any;
  playing?: any;
}
export interface SegProgressHandle extends PieceHandle {
  readonly value: { index: number; fraction: number };
  readonly index: number;
  readonly playing: boolean;
  readonly ended: boolean;
  set(...args: any[]): any;
  next(...args: any[]): any;
  prev(...args: any[]): any;
  play(...args: any[]): any;
  pause(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/segprogress.js. */
export function segProgress(el: Target, options?: SegProgressOptions): SegProgressHandle | null;

/* ---------- completeness (src/completeness.js) ---------- */
export interface CompletenessOptions {
  /** the value */
  items?: any[];
  /** the heading (default words.title) */
  title?: string;
  /** ring size in px */
  size?: number;
  /** the "next best thing" line */
  hint?: boolean;
  /** glow + confetti at 100% */
  celebrate?: boolean;
  /** at 100% fold to a compact "Complete" badge (it can be opened again) */
  fold?: boolean;
  /** seconds after reaching 100% before it folds */
  foldDelay?: number;
  /** {p} {label}, or functions */
  words?: WordsOf<'title' | 'pct' | 'next' | 'gain' | 'done' | 'todo' | 'complete' | 'allDone' | 'show' | 'hide'>;
  /** a missing thing (or the hint) was pressed: open the right form */
  onPick?: Callback;
  /** after complete(id) */
  onChange?: Callback;
  /** reached 100% */
  onComplete?: Callback;
}
export interface CompletenessHandle extends PieceHandle {
  readonly value: any;
  readonly percent: number;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  complete(...args: any[]): any;
  fold(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/completeness.js. */
export function completeness(el: Target, options?: CompletenessOptions): CompletenessHandle | null;

/* ---------- goalBar (src/goalbar.js) ---------- */
export interface GoalBarOptions {
  /** the amount so far (the value) */
  value?: number;
  /** the goal, or the budget */
  target?: number;
  /** 'goal' (past the target = good) | 'budget' (near = warn, past = bad) */
  mode?: string;
  /** budget: the share of the budget where it turns amber */
  warnAt?: number;
  milestones?: any[];
  /** where you should be by today (a ghost bar + ahead / behind), null = none */
  expected?: number | null;
  /** money text, e.g. (n) => '฿' + n.toLocaleString() */
  format?: Fn | string;
  /** optional words above the amount (e.g. "December sales") */
  title?: string;
  /** a label for the target under the bar */
  showTarget?: boolean;
  /** goal: glow + confetti when the target is reached */
  celebrate?: boolean;
  words?: WordsOf<'label' | 'of' | 'toGo' | 'reached' | 'overGoal' | 'left' | 'overBudget' | 'target' | 'budget' | 'expected' | 'ahead' | 'behind' | 'onPlan' | 'underPlan' | 'overPlan'>;
  /** goal: crossed the target going up */
  onReach?: Callback;
  /** budget: crossed 100% going up */
  onOver?: Callback;
  /** a milestone was passed going up */
  onMilestone?: Callback;
  /** after set(n, { silent: false }) */
  onChange?: Callback;
}
export interface GoalBarHandle extends PieceHandle {
  readonly value: number;
  set(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/goalbar.js. */
export function goalBar(el: Target, options?: GoalBarOptions): GoalBarHandle | null;

/* ---------- uploadQueue (src/uploadqueue.js) ---------- */
export interface UploadQueueOptions {
  upload?: Fn;
  /** uploads at the same time; the rest wait as "Queued" */
  parallel?: number;
  /** finished rows fold into a "5 done" group */
  fold?: boolean;
  /** ms a finished row stays in the list first */
  foldDelay?: number;
  /** start with the list folded (only the header) */
  collapsed?: boolean;
  /** sizes and speeds */
  format?: Fn;
  words?: Words;
  left?: Fn;
  sec?: Fn;
  min?: Fn;
  hour?: Fn;
  speed?: Fn;
  queued?: unknown;
  pausedRow?: unknown;
  done?: unknown;
  failed?: unknown;
  total?: unknown;
  pauseAll?: unknown;
  resumeAll?: unknown;
  cancelAll?: unknown;
  collapse?: unknown;
  expand?: unknown;
  pause?: Fn;
  resume?: Fn;
  retry?: Fn;
  remove?: Fn;
  doneGroup?: Fn;
  sayDone?: Fn;
  sayFailed?: Fn;
  sayAll?: Fn;
  /** an item was added, removed or changed status (not on every percent) */
  onChange?: Callback;
  /** at most once a frame while bytes move */
  onProgress?: Callback;
  /** nothing is queued, uploading or paused any more */
  onDone?: Callback;
  onError?: Callback;
  items?: any;
  value?: any;
}
export interface UploadQueueHandle extends PieceHandle {
  add(...args: any[]): any;
  readonly value: any;
  readonly items: any;
  pause(...args: any[]): any;
  resume(...args: any[]): any;
  retry(...args: any[]): any;
  remove(...args: any[]): any;
  pauseAll(...args: any[]): any;
  resumeAll(...args: any[]): any;
  cancelAll(...args: any[]): any;
  clearDone(...args: any[]): any;
  progress(...args: any[]): any;
  done(...args: any[]): any;
  fail(...args: any[]): any;
  collapse(...args: any[]): any;
  readonly busy: boolean;
}
/** See src/uploadqueue.js. */
export function uploadQueue(el: Target, options?: UploadQueueOptions): UploadQueueHandle | null;

/* ---------- usageBar (src/usagebar.js) ---------- */
export interface UsageBarOptions {
  /** the value; color: any CSS colour ('' = the kit's hues in turn) */
  parts?: any[] | string;
  /** the limit (0 / null = no limit: the bar is the sum of the parts) */
  total?: number | null;
  /** used / total at which the summary turns warm (over 1 turns red) */
  warnAt?: number;
  /** n → text for every amount (default bytes → KB / MB / GB) */
  format?: Fn;
  /** optional heading above the bar, e.g. 'Storage' */
  title?: string;
  /** '' | 'sm' | 'lg' (bar thickness) */
  size?: string;
  /** the list of parts under the bar */
  legend?: boolean;
  /** the "x of y used · z left" line */
  summary?: boolean;
  /** show each part's % in the legend too */
  percent?: boolean;
  words?: WordsOf<'label' | 'full' | 'free' | 'amount'>;
  /** a legend item was clicked (Enter / Space); without it the items only highlight */
  onSelect?: Callback;
  value?: any;
}
export interface UsageBarHandle extends PieceHandle {
  readonly value: any;
  readonly used: number;
  readonly state: 'ok' | 'warn' | 'over';
  set(...args: any[]): any;
  update(...args: any[]): any;
  highlight(id: string | number | null): void;
}
/** See src/usagebar.js. */
export function usageBar(el: Target, options?: UsageBarOptions): UsageBarHandle | null;

/* ---------- timeLeft (src/timeleft.js) ---------- */
export interface TimeLeftOptions {
  /** a Date, a date string or ms: when the span began (the ring is full here) */
  start?: any;
  /** when it ends (the ring is empty here) */
  end?: any;
  /** a function, or a moment in ms (the clock then runs on from that moment) */
  now?: Fn;
  /** turns warn when this part of the span is left (0.15 = the last 15%); */
  warnAt?: number;
  /** after the end, count the time late; false = stop at "Time’s up" */
  overtime?: boolean;
  /** 'sm' | 'md' | 'lg' */
  size?: string;
  /** the line under the ring: a string, false for none, or leave it for words.label(time) */
  label?: any;
  /** for the end time in the label (Intl) */
  locale?: any;
  timeFormat?: Fn;
  words?: Words;
  leftLong?: Fn;
  lateLong?: Fn;
  warnSay?: Fn;
  onWarn?: Callback;
  onEnd?: Callback;
  onTick?: Callback;
  onOvertime?: Callback;
}
export interface TimeLeftHandle extends PieceHandle {
  readonly left: number;
  readonly state: 'normal' | 'warn' | 'over' | 'ended';
  readonly fraction: number;
  update(...args: any[]): any;
  stop(...args: any[]): any;
  start(...args: any[]): any;
}
/** See src/timeleft.js. */
export function timeLeft(el: Target, options?: TimeLeftOptions): TimeLeftHandle | null;

/* ---------- chat (src/chat.js) ---------- */
export interface ChatOptions {
  /** your id */
  me?: string;
  /** or an array with id */
  people?: Record<string, any>;
  /** status (yours): 'sending' | 'sent' | 'read' | 'failed' */
  messages?: any[] | string;
  /** return a promise; it may resolve to { id, time }; throw = failed */
  onSend?: Callback;
  /** the box to write in */
  composer?: boolean;
  avatars?: boolean;
  /** how times are written */
  time?: Fn;
  words?: WordsOf<'log' | 'placeholder' | 'send' | 'newer' | 'sending' | 'sent' | 'read' | 'failed' | 'retry' | 'you'>;
  typing?: any;
}
export interface ChatHandle extends PieceHandle {
  add(...args: any[]): any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  status(...args: any[]): any;
  typing(...args: any[]): any;
  send(text: string): Promise<boolean>;
  readonly messages: any;
  scrollToEnd(...args: any[]): any;
  focus(...args: any[]): any;
}
/** See src/chat.js. */
export function chat(el: Target, options?: ChatOptions): ChatHandle | null;

/* ---------- compareTable (src/compare.js) ---------- */
export interface CompareTableOptions {
  plans?: any[];
  features?: any[];
  /** the recommended column (gets the badge words.recommended unless it has its own) */
  highlight?: string;
  /** the chosen plan id */
  value?: null;
  /** px: under this width it shows one plan at a time */
  narrow?: number;
  onSelect?: Callback;
  words?: WordsOf<'yes' | 'no' | 'choose' | 'chosen' | 'recommended' | 'plans'>;
}
export interface CompareTableHandle extends PieceHandle {
  readonly value: string | number | null;
  select(...args: any[]): any;
}
/** See src/compare.js. */
export function compareTable(el: Target, options?: CompareTableOptions): CompareTableHandle | null;

/* ---------- inspectPins (src/inspect.js) ---------- */
export interface InspectPinsOptions {
  /** or backdrop: '<svg>…</svg>' | an Element */
  image?: string | Target;
  /** or backdrop: '<svg>…</svg>' | an Element */
  alt?: string | Target;
  /** box shape for a backdrop (an image keeps its own shape) */
  ratio?: string;
  /** x, y in % of the picture (0–100) */
  value?: any[];
  kinds?: any[];
  /** the check being done now: new pins get this stage */
  stage?: string;
  /** pins from another stage show faded and locked (false = all editable) */
  compare?: boolean;
  /** show the pins only (the panel still opens to read them) */
  readOnly?: boolean;
  /** let each pin carry a photo */
  photos?: boolean;
  /** upload it and return its URL (default: a local object URL) */
  onPhoto?: Callback;
  /** most pins allowed · show the list of marks */
  max?: any;
  /** most pins allowed · show the list of marks */
  list?: boolean;
  words?: Words;
  photoRemove?: unknown;
  photoFailed?: unknown;
  remove?: unknown;
  done?: unknown;
  close?: unknown;
  earlier?: unknown;
  stages?: Record<string, any>;
  added?: Fn;
  removed?: Fn;
  moved?: Fn;
  onChange?: Callback;
  onSelect?: Callback;
  backdrop?: any;
}
export interface InspectPinsHandle extends PieceHandle {
  readonly value: any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  add(...args: any[]): any;
  remove(id: string | number): unknown;
  select(...args: any[]): any;
  update(...args: any[]): any;
  readonly picture: HTMLElement;
}
/** See src/inspect.js. */
export function inspectPins(el: Target, options?: InspectPinsOptions): InspectPinsHandle | null;

/* ---------- priceSummary (src/pricesummary.js) ---------- */
export interface PriceSummaryOptions {
  /** price per unit (day, night, hour…) × how many */
  rate?: number;
  /** price per unit (day, night, hour…) × how many */
  units?: number;
  /** per: 'unit' | 'once' */
  extras?: any[] | string;
  /** true: every extra has a tick box inside the summary */
  toggleExtras?: boolean;
  /** or { type: 'amount', value: 100 } · null */
  discount?: Record<string, any> | null | number;
  /** or { value: 5, type: 'percent', label: 'Card fee' } · 0 = none */
  fee?: number | string;
  /** 'separate' (refundable, not in the total) | 'included' */
  deposit?: number | string;
  /** 'separate' (refundable, not in the total) | 'included' */
  depositMode?: string;
  /** shows a coupon field; return a discount object or null */
  coupon?: Fn | null;
  /** how money is written, e.g. (n) => '฿' + n.toLocaleString('th-TH') */
  format?: Fn | string;
  /** rounding for % amounts */
  round?: Fn;
  /** the heading · the "You save" tag */
  title?: boolean;
  /** the heading · the "You save" tag */
  saving?: boolean;
  words?: Words;
  refundable?: unknown;
  depositNote?: unknown;
  total?: unknown;
  save?: Fn;
  apply?: unknown;
  couponBad?: unknown;
  couponOk?: Fn;
  onChange?: Callback;
}
export interface PriceSummaryHandle extends PieceHandle {
  readonly total: number;
  readonly lines: any;
  readonly extras: any;
  update(...args: any[]): any;
  toggle(...args: any[]): any;
}
/** See src/pricesummary.js. */
export function priceSummary(el: Target, options?: PriceSummaryOptions): PriceSummaryHandle | null;

/* ---------- checklist (src/checklist.js) ---------- */
export interface ChecklistOptions {
  items?: any[];
  /** the heading (true = words.title, a string, or false for none) */
  title?: boolean;
  /** ticked items move into a folded "Done (n)" group */
  hideDone?: boolean;
  /** what people may do */
  add?: boolean;
  /** what people may do */
  edit?: boolean;
  /** what people may do */
  remove?: boolean;
  /** what people may do */
  sort?: boolean;
  /** nothing can change (not even the ticks) */
  readOnly?: boolean;
  /** when all are done: 'glow' | 'confetti' | false */
  celebrate?: string | boolean;
  words?: WordsOf<'title' | 'add' | 'addButton' | 'remove' | 'edit' | 'move' | 'allDone' | 'hint' | 'pos' | 'empty'>;
  onChange?: Callback;
}
export interface ChecklistHandle extends PieceHandle {
  readonly items: any;
  add(...args: any[]): any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  toggle(...args: any[]): any;
  remove(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/checklist.js. */
export function checklist(el: Target, options?: ChecklistOptions): ChecklistHandle | null;

/* ---------- gantt (src/gantt.js) ---------- */
export interface GanttOptions {
  /** both days count (end = the last day of work) */
  tasks?: any[];
  progress?: number;
  deps?: any[];
  group?: string;
  who?: string;
  color?: string;
  milestone?: any;
  /** first and last day shown (default: from the tasks, whole weeks, with room either side) */
  from?: unknown;
  /** first and last day shown (default: from the tasks, whole weeks, with room either side) */
  to?: unknown;
  /** px per day (zoom); default from CSS --gk-gt-day (narrower on phones) */
  dayWidth?: number;
  /** no dragging or arrow keys (bars can still be opened) */
  readOnly?: boolean;
  /** 'push' later tasks along | 'warn' only turn the arrow red */
  onConflict?: Callback;
  /** header rows for task.group (false = one flat list) */
  groups?: boolean;
  /** draw the dependency arrows */
  links?: boolean;
  /** the day the red line marks (false = no line) */
  today?: Date | boolean;
  /** start scrolled so today is in view */
  scrollToToday?: boolean;
  locale?: string;
  words?: WordsOf<'chart' | 'task' | 'today' | 'milestone' | 'day' | 'days' | 'done' | 'hint'>;
  /** the small line under a name on the left */
  sub?: Fn;
  onChange?: Callback;
  onOpen?: Callback;
  labelWidth?: any;
}
export interface GanttHandle extends PieceHandle {
  readonly tasks: any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  update(...args: any[]): any;
  scrollTo(...args: any[]): any;
}
/** See src/gantt.js. */
export function gantt(el: Target, options?: GanttOptions): GanttHandle | null;

/* ---------- adSlot (src/adslot.js) ---------- */
export interface AdSlotOptions {
  /** 'leaderboard' | 'mobile-banner' | 'rectangle' | 'skyscraper' | 'billboard' | 'infeed' | { w, h } */
  size?: string;
  /** sync or a Promise. creative: { html } | { image, href, title, text, alt, cta, brand } | null (no ad) */
  load?: Fn | null;
  /** null = fold away when there is no ad; a creative; { href, text, sub } = house "Advertise here"; */
  fallback?: null;
  lazy?: boolean;
  margin?: string;
  /** the "Ad" tag ("Sponsored" for infeed); a string = your own text; false = none */
  label?: boolean;
  /** e.g. '_blank' for creative links */
  target?: string;
  /** passed back in info (handy in feeds) */
  index?: number;
  words?: WordsOf<'ad' | 'sponsored' | 'loading' | 'advertise' | 'advertiseSub'>;
  onImpression?: Callback;
  onClick?: Callback;
  onLoad?: Callback;
  onError?: Callback;
}
export interface AdSlotHandle extends PieceHandle {
  readonly loaded: boolean;
  readonly state: 'waiting' | 'loading' | 'shown' | 'fallback' | 'empty';
  readonly creative: any;
  reload(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/adslot.js. */
export function adSlot(el: Target, options?: AdSlotOptions): AdSlotHandle | null;

/* ---------- listingGrid (src/listinggrid.js) ---------- */
export interface ListingGridOptions {
  /** listings already on hand (they count as page 1); each one is listingCard() options */
  items?: any[];
  /** the first n cards load their photo at once (the ones seen without scrolling) */
  priority?: number;
  /** the next page (1, 2, 3…; 2 first when items were given). [] = the end */
  load?: Fn;
  /** load when the end comes near (false = a "Load more" button) */
  auto?: boolean;
  /** how near the end before loading */
  margin?: string;
  /** placeholder cards while loading */
  skeletons?: number;
  /** cards side by side, or one row-card per line */
  layout?: 'grid' | 'row' | (string & {});
  /** smallest card width in px (the grid fits as many as it can) */
  min?: number;
  /** options for every card (format, words, unit…) */
  card?: Record<string, any>;
  /** your own card markup (instead of listingCard) */
  render?: Fn;
  /** the n-th ad (0, 1, 2…); see adSlot load(). No loadAd = no ads */
  loadAd?: Fn;
  /** the first ad after 3 cards, then one after every 6 */
  adFirst?: number;
  /** the first ad after 3 cards, then one after every 6 */
  adEvery?: number;
  /** more adSlot options (fallback, label, margin, words) */
  ad?: Record<string, any>;
  words?: WordsOf<'more' | 'loading' | 'end' | 'error' | 'retry' | 'loaded' | 'empty'>;
  onSave?: Callback;
  onOpen?: Callback;
  onLoad?: Callback;
  onAdImpression?: Callback;
  onAdClick?: Callback;
}
export interface ListingGridHandle extends PieceHandle {
  readonly items: any;
  readonly page: number;
  readonly loading: boolean;
  readonly done: boolean;
  more(): unknown;
  append(...args: any[]): any;
  reset(...args: any[]): any;
  setItems(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/listinggrid.js. */
export function listingGrid(el: Target, options?: ListingGridOptions): ListingGridHandle | null;

/* ---------- boostPicker (src/boost.js) ---------- */
export interface BoostPickerOptions {
  plans?: any[];
  /** the chosen plan id (null = none yet) */
  value?: null;
  /** listingCard() options for the preview (none = no preview) */
  listing?: Record<string, any>;
  /** when the promotion starts (a Date, '2026-12-08' or ms) */
  start?: Date | string;
  /** money */
  format?: Fn;
  locale?: any;
  formatDate?: Fn;
  words?: WordsOf<'plans' | 'days' | 'perDay' | 'starts' | 'ends' | 'total' | 'buy' | 'pick' | 'busy' | 'done' | 'failed' | 'preview' | 'reach' | 'now' | 'boosted'>;
  onChange?: Callback;
  /** may return a promise: the button is busy until it settles; reject / false = failed */
  onBuy?: Callback;
}
export interface BoostPickerHandle extends PieceHandle {
}
/** See src/boost.js. */
export function boostPicker(el: Target, options?: BoostPickerOptions): BoostPickerHandle | null;

/* ---------- adBooking (src/adbooking.js) ---------- */
export interface AdBookingOptions {
  placements?: any[] | 'side' | 'feed' | 'bottom' | (string & {});
  /** capacity: ads that can share the spot on one day (default: opts.capacity) */
  capacity?: unknown;
  value?: Record<string, any>;
  booked?: Fn;
  /** 0 = no limit */
  minDays?: number;
  /** 0 = no limit */
  maxDays?: number;
  /** first / last day that can be booked */
  min?: any;
  /** first / last day that can be booked */
  max?: null;
  locale?: string;
  weekStart?: number;
  /** money */
  format?: Fn;
  /** every text (see WORDS) */
  words?: Words;
  onChange?: Callback;
  onBook?: Callback;
}
export interface AdBookingHandle extends PieceHandle {
  readonly value: any;
  readonly total: number;
  readonly days: number;
  set(...args: any[]): any;
  update(...args: any[]): any;
  refresh(...args: any[]): any;
  go(...args: any[]): any;
}
/** See src/adbooking.js. */
export function adBooking(el: Target, options?: AdBookingOptions): AdBookingHandle | null;

/* ---------- reviewSummary (src/reviews.js) ---------- */
export interface ReviewSummaryOptions {
  /** or reviews: [{ stars: 5 }, …] */
  counts?: Record<string, any> | number;
  /** your own average (default: worked out from the counts) */
  average?: null;
  /** small meters, scores out of aspectMax */
  aspects?: any[];
  aspectMax?: number;
  /** a star bar picked to start with (1–5) */
  filter?: null;
  /** bars are buttons that filter */
  filterable?: boolean;
  barText?: 'count' | 'percent' | (string & {});
  /** number formatting (Intl) */
  locale?: any;
  /** every text (see WORDS) */
  words?: Words;
  onFilter?: Callback;
  reviews?: any;
}
export interface ReviewSummaryHandle extends PieceHandle {
  readonly filter: number | null;
  readonly value: number | null;
  setFilter(...args: any[]): any;
  update(...args: any[]): any;
  readonly average: number;
  readonly total: number;
}
/** See src/reviews.js. */
export function reviewSummary(el: Target, options?: ReviewSummaryOptions): ReviewSummaryHandle | null;

/* ---------- photoOrder (src/photoorder.js) ---------- */
export interface PhotoOrderOptions {
  /** photos already saved, in order ([0] is the cover); other keys are kept */
  value?: any[];
  /** most photos (0 = no limit) */
  max?: number;
  /** like <input accept>: 'image/jpeg,image/png,.heic' */
  accept?: string;
  /** MB per photo (0 = no limit) */
  maxSize?: number;
  /** call onProgress(0…1); none = keep the file's local URL */
  upload?: Fn;
  /** ms the "Undo" chip waits after a remove (0 = no undo) */
  undo?: number;
  /** first photo is the cover (badge + "Make cover" buttons) */
  cover?: boolean;
  words?: Words;
  onChange?: Callback;
  onReject?: Callback;
  onError?: Callback;
}
export interface PhotoOrderHandle extends PieceHandle {
  readonly photos: any;
  readonly items: any;
  readonly busy: boolean;
  set(...args: any[]): any;
  add(files: FileList | File[]): unknown[];
  remove(id: string): unknown;
  move(id: string, index: number): unknown;
  makeCover(id: string): unknown;
  retry(id: string): unknown;
  undo(): unknown;
  open(...args: any[]): any;
}
/** See src/photoorder.js. */
export function photoOrder(el: Target, options?: PhotoOrderOptions): PhotoOrderHandle | null;

/* ---------- adStats (src/adstats.js) ---------- */
export interface AdStatsOptions {
  /** card heading and a line under it */
  title?: string;
  /** card heading and a line under it */
  sub?: string;
  daily?: any[];
  previous?: Record<string, any>;
  /** total spent (else the sum of daily spend, if any); null = no money tiles */
  spend?: null;
  /** campaign days (Date, 'YYYY-MM-DD' or ms); today defaults to now */
  start?: unknown;
  /** campaign days (Date, 'YYYY-MM-DD' or ms); today defaults to now */
  end?: unknown;
  /** campaign days (Date, 'YYYY-MM-DD' or ms); today defaults to now */
  today?: unknown;
  /** 'running' | 'paused' | 'ended' | 'scheduled' (null = from the dates) */
  status?: null | string;
  /** 'pause' (Pause/Resume by status), 'extend', or { id, label, icon, primary } */
  actions?: any[] | string;
  /** 'bars' | 'line' */
  clicksAs?: string;
  chart?: boolean;
  /** money (spend, cost per click) */
  format?: Fn;
  /** counts (impressions, clicks) */
  number?: Fn;
  date?: Fn;
  words?: Words;
  /** may return a promise (button busy; 'pause'/'resume' then flip the status; false = don't) */
  onAction?: Callback;
  compare?: any;
}
export interface AdStatsHandle extends PieceHandle {
  readonly totals: any;
  readonly status: 'running' | 'paused' | 'ended' | 'scheduled';
  update(...args: any[]): any;
}
/** See src/adstats.js. */
export function adStats(el: Target, options?: AdStatsOptions): AdStatsHandle | null;

/* ---------- bookBar (src/bookbar.js) ---------- */
export interface BookBarOptions {
  /** the price per unit · 'day' | 'night' | 'hour' | 'week' | 'month' | any word */
  price?: number | string;
  /** the price per unit · 'day' | 'night' | 'hour' | 'week' | 'month' | any word */
  unit?: string;
  /** an old price, shown struck through */
  was?: null;
  /** the picked dates: a ready label ('12–15 Dec · 4 days') or { start, end } */
  dates?: null | string;
  /** for { start, end }: 'days' (12–15 = 4) | 'nights' (12–15 = 3) */
  count?: string | number;
  /** the total, shown in the button ("Book · ฿1,000"); null = just "Book" */
  total?: null;
  /** a small line under the price ('Free cancellation') */
  note?: string;
  /** your own button text (instead of words.book / bookTotal) */
  cta?: string;
  /** an element or selector: show the bar only while it is out of sight */
  watch?: null | Target;
  /** the scrolling box that `watch` is in (default: the page) */
  root?: null;
  /** only on screens narrower than this (px); 0 = always */
  below?: number;
  /** stick to the bottom of the screen; false = sit at the bottom of el's */
  fixed?: boolean;
  /** without `watch`: true / false shows or hides it; with `watch` it is automatic */
  open?: any;
  format?: Fn;
  locale?: any;
  words?: WordsOf<'label' | 'units' | 'addDates' | 'book' | 'busy' | 'done' | 'failed'>;
  onDates?: Callback;
  onShow?: Callback;
  onHide?: Callback;
  onBook?: Callback;
}
export interface BookBarHandle extends PieceHandle {
  readonly shown: boolean;
  show(...args: any[]): any;
  hide(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/bookbar.js. */
export function bookBar(el: Target, options?: BookBarOptions): BookBarHandle | null;

/* ---------- bookingRequest (src/bookingrequest.js) ---------- */
export interface BookingRequestOptions {
  /** tone: an av() colour */
  renter?: Record<string, any>;
  listing?: Record<string, any>;
  /** or a ready label; count: 'days' | 'nights' */
  dates?: Record<string, any>;
  /** what the renter pays · what the owner gets (either may be left out) */
  total?: number;
  /** what the renter pays · what the owner gets (either may be left out) */
  earn?: number;
  message?: string;
  /** when it was asked (the bar is full here) */
  sentAt?: any;
  /** the answer is due (the bar is empty here); none = no bar */
  expiresAt?: any;
  /** a function, or a moment (ms) the clock runs on from — for tests and demos */
  now?: Fn;
  /** the bar turns warm in the last 25% */
  warnAt?: number;
  /** the default (words.reasons); [] = decline without asking */
  reasons?: any[];
  /** 'pending' | 'accepted' | 'declined' | 'expired' */
  status?: string;
  format?: Fn;
  locale?: string;
  words?: Words;
  onMessage?: Callback;
  onExpire?: Callback;
  onChange?: Callback;
  count?: string;
  onAccept?: Callback;
  onDecline?: Callback;
}
export interface BookingRequestHandle extends PieceHandle {
  readonly status: any;
  readonly reason: string;
  set(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/bookingrequest.js. */
export function bookingRequest(el: Target, options?: BookingRequestOptions): BookingRequestHandle | null;

/* ---------- compareTray (src/comparetray.js) ---------- */
export interface CompareTrayOptions {
  /** [{ id, title, image, sub }] already picked (sub: a short line, e.g. the price) */
  items?: any[];
  /** places in the tray */
  max?: number;
  /** the Compare button turns on from this many */
  minimum?: number;
  /** stick to the bottom of the screen; false = sit where el is */
  fixed?: boolean;
  words?: WordsOf<'label' | 'title' | 'clear' | 'n' | 'n'>;
  onChange?: Callback;
  onCompare?: Callback;
  onFull?: Callback;
}
export interface CompareTrayHandle extends PieceHandle {
  readonly items: any;
  has(id: string | number): boolean;
  add(...args: any[]): any;
  remove(id: string | number): boolean;
  toggle(...args: any[]): any;
  clear(...args: any[]): any;
  set(...args: any[]): any;
  setItems(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/comparetray.js. */
export function compareTray(el: Target, options?: CompareTrayOptions): CompareTrayHandle | null;

/* ---------- savedSearch (src/savedsearch.js) ---------- */
export interface SavedSearchOptions {
  /** what is being saved, shown as chips */
  filters?: any[];
  /** the name to suggest (default: the filters joined with " · ") */
  name?: string;
  /** null = not saved yet · { frequency: 'daily', name } = an alert is on */
  value?: null | string;
  /** which to offer (their words come from words.frequencies) */
  frequencies?: any[];
  /** the one picked first */
  frequency?: string;
  /** new matches since last time, shown on the button when the alert is on */
  newCount?: number;
  words?: Words;
  onChange?: Callback;
  onOpen?: Callback;
  onClose?: Callback;
  onSave?: Callback;
  onRemove?: Callback;
}
export interface SavedSearchHandle extends PieceHandle {
  readonly value: any;
  readonly open: boolean;
  show(...args: any[]): any;
  hide(...args: any[]): any;
  set(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/savedsearch.js. */
export function savedSearch(el: Target, options?: SavedSearchOptions): SavedSearchHandle | null;

/* ---------- offerBox (src/offer.js) ---------- */
export interface OfferBoxOptions {
  /** the price per unit */
  asking?: number;
  /** how many units (the total = offer × units); units 1 hides the total */
  unit?: string | number;
  /** how many units (the total = offer × units); units 1 hides the total */
  units?: number;
  /** the offer to start with (default: 10 % below asking) */
  value?: number;
  /** the lowest the owner takes (null = no limit; it is never shown as a number) */
  min?: number | null;
  /** below min, Send stays off */
  strict?: boolean;
  /** − / + change it by this much */
  step?: number;
  /** quick "−x %" chips (the Asking chip is always added) */
  chips?: any[];
  /** the message box */
  message?: boolean;
  /** 'draft' | 'sent' | 'countered' | 'accepted' | 'declined' */
  status?: string;
  /** the owner's price when countered */
  counter?: null;
  format?: Fn;
  locale?: any;
  words?: Words;
  onChange?: Callback;
  onAgain?: Callback;
  onSend?: Callback;
  onAccept?: Callback;
}
export interface OfferBoxHandle extends PieceHandle {
}
/** See src/offer.js. */
export function offerBox(el: Target, options?: OfferBoxOptions): OfferBoxHandle | null;

/* ---------- slotBid (src/slotbid.js) ---------- */
export interface SlotBidOptions {
  /** the other daily bids (any order; no names are shown) */
  bids?: any[];
  /** how many places are shown (the rest are "Not shown") */
  spots?: number;
  views?: any[];
  /** your daily bid */
  value?: number;
  /** the slider's range and the − / + step */
  min?: number;
  /** the slider's range and the − / + step */
  max?: number;
  /** the slider's range and the − / + step */
  step?: number;
  /** how many days (null = no days / total row) */
  days?: number | null;
  /** the days to pick from, as a segmented control (empty = fixed) */
  dayChoices?: any[];
  /** under the title, e.g. 'Search results · "scooter" · Chiang Mai' */
  label?: string;
  format?: Fn;
  locale?: any;
  words?: Words;
  onChange?: Callback;
  onSubmit?: Callback;
}
export interface SlotBidHandle extends PieceHandle {
  readonly value: number;
  readonly rank: number;
  readonly days: number | null;
  set(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/slotbid.js. */
export function slotBid(el: Target, options?: SlotBidOptions): SlotBidHandle | null;

/* ---------- qtyButton (src/qtybutton.js) ---------- */
export interface QtyButtonOptions {
  /** start: what "Add" puts in (min + step) */
  value?: number;
  /** start: what "Add" puts in (min + step) */
  min?: number;
  /** start: what "Add" puts in (min + step) */
  max?: number;
  /** start: what "Add" puts in (min + step) */
  step?: number;
  /** start: what "Add" puts in (min + step) */
  start?: number;
  /** item names it for screen readers */
  label?: string;
  /** item names it for screen readers */
  icon?: string;
  /** item names it for screen readers */
  item?: string;
  size?: '' | 'sm' | 'lg' | (string & {});
  variant?: 'primary' | 'dark' | 'soft' | (string & {});
  block?: boolean;
  /** the − is a bin at the lowest amount */
  bin?: boolean;
  disabled?: boolean;
  format?: Fn;
  words?: WordsOf<'add' | 'less' | 'more' | 'remove' | 'label' | 'removed'>;
  onChange?: Callback;
}
export interface QtyButtonHandle extends PieceHandle {
  readonly value: any;
  readonly open: any;
  set(...args: any[]): any;
  stepBy(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/qtybutton.js. */
export function qtyButton(el: Target, options?: QtyButtonOptions): QtyButtonHandle | null;

/* ---------- swipeConfirm (src/swipeconfirm.js) ---------- */
export interface SwipeConfirmOptions {
  /** the words in the track and the handle's name (words.label) */
  label?: string;
  /** runs at the end; a promise shows the spinner; throw / reject / false = failed */
  onConfirm?: Callback;
  /** ms after "Confirmed" before it goes back by itself (0 = stays) */
  resetAfter?: number;
  /** let go past this share of the way and it finishes the trip */
  threshold?: number;
  tone?: 'accent' | 'good' | 'bad' | 'warn' | (string & {});
  disabled?: boolean;
  /** small buzzes on phones that support it */
  haptic?: boolean;
  words?: WordsOf<'label' | 'busy' | 'done' | 'failed' | 'hint'>;
  /** let go too early */
  onCancel?: Callback;
}
export interface SwipeConfirmHandle extends PieceHandle {
  readonly state: 'idle' | 'busy' | 'done';
  readonly progress: number;
  confirm(...args: any[]): any;
  reset(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/swipeconfirm.js. */
export function swipeConfirm(el: Target, options?: SwipeConfirmOptions): SwipeConfirmHandle | null;

/* ---------- toggleGroup (src/togglegroup.js) ---------- */
export interface ToggleGroupOptions {
  /** or [id, label, icon] or plain ids */
  items?: any[];
  /** one id, or an array when multiple */
  value?: 'b' | any[] | (string & {});
  /** true: each button turns on and off by itself */
  multiple?: boolean;
  /** may the last pressed one be let go? (default: yes when multiple, no when one) */
  allowEmpty?: any;
  iconOnly?: boolean;
  size?: '' | 'sm' | 'lg' | (string & {});
  block?: boolean;
  /** the group's name for screen readers */
  label?: string;
  disabled?: boolean;
  words?: WordsOf<'label'>;
  /** value: the id (or null) / the array of ids in item order */
  onChange?: Callback;
}
export interface ToggleGroupHandle extends PieceHandle {
  readonly value: string | null | string[];
  set(...args: any[]): any;
  toggle(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/togglegroup.js. */
export function toggleGroup(el: Target, options?: ToggleGroupOptions): ToggleGroupHandle | null;

/* ---------- followButton (src/follow.js) ---------- */
export interface FollowButtonOptions {
  following?: boolean;
  count?: number;
  name?: string;
  size?: '' | 'sm' | 'lg' | (string & {});
  variant?: 'primary' | 'dark' | 'soft' | (string & {});
  block?: boolean;
  format?: Fn;
  words?: WordsOf<'follow' | 'following' | 'unfollow'>;
  /** return a promise: if it fails, the button goes back and shakes */
  onChange?: Callback;
}
export interface FollowButtonHandle extends PieceHandle {
  readonly following: any;
  readonly count: any;
  set(...args: any[]): any;
  toggle(...args: any[]): any;
  setCount(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/follow.js. */
export function followButton(el: Target, options?: FollowButtonOptions): FollowButtonHandle | null;

/* ---------- resendButton (src/resend.js) ---------- */
export interface ResendButtonOptions {
  /** how long it rests after each send */
  seconds?: number;
  /** true = it starts resting (the first code was just sent) */
  startCounting?: boolean;
  /** send a new code; resolve = sent (countdown starts), throw / reject / false = failed */
  onResend?: Callback;
  /** the wait is over */
  onReady?: Callback;
  /** every whole second while it waits */
  onTick?: Callback;
  /** when it builds the button */
  label?: string;
  /** when it builds the button */
  variant?: string;
  /** when it builds the button */
  size?: string;
  /** when it builds the button */
  icon?: string;
  /** when it builds the button */
  block?: unknown;
  words?: Words;
}
export interface ResendButtonHandle extends PieceHandle {
  readonly state: any;
  readonly remaining: any;
  start(...args: any[]): any;
  reset(...args: any[]): any;
  resend(...args: any[]): any;
  update(...args: any[]): any;
}
/** See src/resend.js. */
export function resendButton(el: Target, options?: ResendButtonOptions): ResendButtonHandle | null;

/* ---------- glow (src/glow.js) ---------- */
export interface GlowOptions {
  /** the streak turns to face a nearby pointer (mouse / trackpad only) */
  follow?: boolean;
  /** px around the button where the pointer is "near" */
  reach?: number;
  /** the halo flashes once on each press */
  pulse?: boolean;
}
export interface GlowHandle extends PieceHandle {
  pulse(): void;
  update(...args: any[]): any;
}
/** See src/glow.js. */
export function glow(el: Target, options?: GlowOptions): GlowHandle | null;

/* ---------- hydrate (src/hydrate.js) ---------- */

/** Pieces hydrate() can build by name (each one's code is fetched only when the page has it). */
export type HydrateName =
  | 'accordion' | 'activity' | 'adBooking' | 'adSlot' | 'adStats' | 'alert' | 'authForm' | 'beforeAfter'
  | 'bellSwitch' | 'bookBar' | 'bookingRequest' | 'boostPicker' | 'breadcrumbs' | 'calendar' | 'carousel'
  | 'chat' | 'checklist' | 'combobox' | 'compareTable' | 'compareTray' | 'completeness' | 'copyButton'
  | 'countdown' | 'dateRange' | 'donut' | 'fileDrop' | 'followButton' | 'form' | 'gantt' | 'gauge' | 'glow' | 'goalBar'
  | 'grid' | 'heatmap' | 'inlineEdit' | 'inspectPins' | 'kanban' | 'leaderboard' | 'likeButton' | 'lineChart'
  | 'listingGrid' | 'mentionInput' | 'moneyInput' | 'multiSelect' | 'navbar' | 'notifications' | 'offerBox' | 'pagination'
  | 'passwordMeter' | 'passwordToggle' | 'payButton' | 'phoneInput' | 'photoOrder' | 'photoUpload'
  | 'priceSummary' | 'pricingToggle' | 'qtyButton' | 'radioCards' | 'rangeSlider' | 'rating' | 'resendButton'
  | 'reviewSummary' | 'savedSearch' | 'segProgress' | 'signaturePad' | 'skeleton' | 'slotBid' | 'speedDial'
  | 'stepper' | 'subscribeForm' | 'swipeConfirm' | 'tagsInput' | 'timeLeft' | 'timeline' | 'timePicker'
  | 'toggleGroup' | 'tracker' | 'tree' | 'typing' | 'uploadQueue' | 'usageBar' | 'virtualList' | 'wizard';
export const HYDRATE_NAMES: HydrateName[];
export interface IslandOptions {
  /** HTML already inside the element (slides, sections): it stays, good for search engines. */
  html?: string;
  /** 'load' (default) · 'idle' · 'visible' · 'media:(max-width: 760px)'. */
  when?: '' | 'load' | 'idle' | 'visible' | `media:${string}`;
  /** A name to pass functions with hydrate(root, { with: { [id]: { … } } }). */
  id?: string;
  tag?: string;
  cls?: string;
}
/** A placeholder for a piece, drawn on the server: <div data-gk="carousel" data-gk-opts="{…}">…</div>. Options must be JSON. */
export function island(name: HydrateName | (string & {}), options?: Record<string, unknown>, extra?: IslandOptions): string;
export interface HydrateOptions {
  /** Your own pieces, or ones from overlays / motion: { filterBar, marquee }. */
  pieces?: Record<string, (el: HTMLElement, options?: any) => any>;
  /** Options that JSON cannot hold (functions), by data-gk-id: { feed: { load, onChange } }. */
  with?: Record<string, Record<string, unknown>>;
  /** Also run bindAll(root) and animateBits(root) for plain controls: true (at once), 'idle' (in the first quiet
      moment, so GSAP comes later), false. */
  bind?: boolean | 'idle';
  onReady?: (handle: any, el: HTMLElement, name: string) => void;
  onError?: (error: unknown, el: HTMLElement, name: string) => void;
}
export interface Islands {
  /** Settles when the 'load' pieces are built. */
  ready: Promise<void>;
  /** A piece's handle, by its element or its data-gk-id. */
  get<H = any>(key: Element | string): H | undefined;
  /** Stop waiting and destroy every piece it built; keep(el) → true leaves that one built. */
  destroy(keep?: (el: HTMLElement) => boolean): void;
}
/** Bring HTML drawn on a server to life: build every [data-gk] piece inside root. */
export function hydrate(root?: ParentNode, options?: HydrateOptions): Islands;

/* ---------- images (src/img.js) ---------- */
/** Turns an image address into one the image service resizes: ({ src, width, quality }) → URL. */
export type ImageLoader = (args: { src: string; width: number; quality?: number }) => string;
export interface ImgSetOptions {
  /** The files to offer (default IMG_WIDTHS). */
  widths?: number[];
  /** How wide the image shows, e.g. '(max-width: 640px) 100vw, 400px'. */
  sizes?: string;
  quality?: number;
  /** Per image; default: the one from setImageLoader(). null turns it off. */
  loader?: ImageLoader | null;
  /** Leave out widths above this. */
  max?: number;
}
export interface ImgOptions extends Omit<ImgSetOptions, 'max'> {
  src: string;
  /** '' marks a decorative image. */
  alt?: string;
  /** The file's size in pixels: keeps its space before it loads. */
  width?: number | string;
  height?: number | string;
  /** '4/3' when width and height come from CSS. */
  ratio?: string | number;
  /** The page's main photo: load at once, high priority. */
  priority?: boolean;
  /** A colour or a tiny picture (data: URL) shown until the photo arrives. */
  placeholder?: string;
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  cls?: string;
  attrs?: string;
}
/** Widths offered when none are given. */
export const IMG_WIDTHS: number[];
/** One image CDN for every image of the kit (listing cards, seller badge, lightbox…). null turns it off. */
export function setImageLoader(loader: ImageLoader | null): void;
export function getImageLoader(): ImageLoader | null;
/** Ready-made loaders. */
export const loaders: {
  /** Cloudflare Image Resizing: /cdn-cgi/image/width=…,format=auto/<src>. */
  cloudflare(options?: { zone?: string; fit?: string; format?: string }): ImageLoader;
  /** imgix (w, q, auto=format). */
  imgix(options?: { domain?: string }): ImageLoader;
  /** Any service that reads the width (and quality) from query parameters. */
  query(options?: { width?: string; quality?: string; extra?: Record<string, string | number> }): ImageLoader;
};
/** '<img class="gk-img" …>': keeps its space, loads lazily, srcset with a loader. */
export function img(options: ImgOptions | string): string;
/** 'src="…" srcset="…" sizes="…"' for your own <img> (only src without a loader). */
export function imgSrc(src: string, options?: ImgSetOptions): string;
/** The plain values, for setting them from JS. */
export function imgSet(src: string, options?: ImgSetOptions): { src: string; srcset: string; sizes: string };
/** <link rel="preload"> for the page's main photo, for <head>. */
export function imgPreload(options: ImgOptions | string): string;

// ---- email (booking confirmed, receipt…: tables + inline styles for Gmail, Outlook, phone mail apps) ----
export interface EmailTheme {
  accent?: string; accentInk?: string; ink?: string; ink2?: string; muted?: string;
  line?: string; bg?: string; card?: string; soft?: string; good?: string; radius?: number; font?: string;
}
/** One part of the email body. Texts are escaped; `{ html }` is your own markup, written as it is. */
export type EmailBlock =
  | string | null | false | undefined
  | { text: string }
  | { heading: string }
  | { note: string }
  | { divider: true }
  | { rows: Array<[string, string | number]> }
  | { total: [string, string | number] }
  | { button: { label: string; href: string; color?: string; block?: boolean } }
  | { image: { src: string; alt?: string; width?: number; height?: number } }
  | { html: string; text?: string };
export interface EmailOptions {
  brand?: { name?: string; logo?: string; logoHeight?: number; href?: string };
  /** The grey line mail apps show after the subject. */
  preheader?: string;
  title?: string;
  intro?: string;
  blocks?: EmailBlock[];
  footer?: string;
  lang?: string;
  dir?: 'ltr' | 'rtl';
  theme?: EmailTheme;
}
/** The whole email: send `html` and `text` together (multipart). Runs on a server. */
export function email(options?: EmailOptions): { html: string; text: string };
export const EMAIL_THEME: Required<EmailTheme>;

/* ---------- SEO (src/seo.js) ---------- */

/** A schema.org object for JSON-LD (what schema.* returns, or your own). */
export type JsonLdData = Record<string, unknown>;
export interface MetaImage { src: string; width?: number; height?: number; alt?: string }
export interface Meta {
  /** The page's own title; <title> adds titleSuffix (default ' · ' + siteName). */
  title?: string;
  siteName?: string;
  titleSuffix?: string;
  description?: string;
  /** The one address of this page (also og:url unless url is given). */
  canonical?: string;
  url?: string;
  type?: 'website' | 'product' | 'article' | (string & {});
  /** The picture shown when the link is shared. */
  image?: string | MetaImage;
  robots?: string;
  /** Keep the page out of search results (robots: noindex, nofollow). */
  noindex?: boolean;
  /** The same page in other languages: { th: url, en: url, 'x-default': url }. */
  alternates?: Record<string, string>;
  /** og:locale, e.g. 'th-TH'; default: getLocale() when setLocale() was called. */
  locale?: string;
  twitter?: { site?: string; card?: 'summary' | 'summary_large_image' };
  jsonld?: JsonLdData | JsonLdData[];
}
export interface MetaTag { tag: 'title' | 'meta' | 'link' | 'script'; key: string; attrs?: Record<string, string>; text?: string }
/** The <head> tags as HTML, for a server (Astro: <Fragment set:html={metaTags(meta)} />). */
export function metaTags(meta: Meta): string;
/** The same tags as a list (to build them your own way). */
export function metaList(meta: Meta): MetaTag[];
/** Update document.title and the head tags in the browser; changes only its own tags. */
export function setMeta(meta: Meta): void;
/** One <script type="application/ld+json">, safe for text typed by users. */
export function jsonLd(data: JsonLdData): string;
export interface ProductSchemaOptions {
  name?: string;
  /** listingCard() style: title, photos, href, id. */
  title?: string;
  photos?: Array<string | { src: string; alt?: string }>;
  image?: string | string[];
  href?: string;
  url?: string;
  id?: string | number;
  sku?: string;
  description?: string;
  brand?: string | Record<string, unknown>;
  category?: string;
  price?: number | string | null;
  /** ISO 4217, e.g. 'THB'. */
  currency?: string;
  /** hour · day · night · week · month · year, or a UN/CEFACT code like 'DAY'. */
  unit?: string;
  /** 'InStock' (default with a price), 'OutOfStock', 'PreOrder'… or a full schema.org URL. */
  availability?: string;
  priceValidUntil?: string;
  seller?: string | Record<string, unknown>;
  /** Stars and how many reviews; both are needed for aggregateRating. */
  rating?: number | null;
  reviews?: number;
  reviewCount?: number;
  reviewList?: ReviewSchemaOptions | ReviewSchemaOptions[];
  /** Another schema.org type than Product, e.g. 'Car' or 'Vehicle'. */
  type?: string;
  [key: string]: unknown;
}
export interface ReviewSchemaOptions {
  author?: string | Record<string, unknown>;
  rating?: number;
  best?: number;
  body?: string;
  text?: string;
  title?: string;
  name?: string;
  date?: string | Date;
  item?: string | JsonLdData;
}
export interface OrganizationSchemaOptions {
  name: string;
  url?: string;
  logo?: string;
  description?: string;
  sameAs?: string[];
  phone?: string;
  telephone?: string;
  email?: string;
  address?: string | { street?: string; city?: string; region?: string; postcode?: string; country?: string };
  /** e.g. 'LocalBusiness'. */
  type?: string;
}
export const schema: {
  product(options: ProductSchemaOptions): JsonLdData;
  breadcrumbs(items: Array<[string, string?] | { name?: string; label?: string; url?: string; href?: string }>): JsonLdData;
  review(options: ReviewSchemaOptions): JsonLdData;
  faq(items: Array<[string, string] | { q?: string; a?: string; question?: string; answer?: string }>): JsonLdData;
  organization(options: OrganizationSchemaOptions): JsonLdData;
  website(options: { name: string; url: string; search?: string; lang?: string }): JsonLdData;
};

// ---- safe HTML: html`` escapes every ${value}; raw() marks your own markup ----
/** Markup made by html`` or raw(). String(x) or `${x}` gives the HTML, so it goes anywhere a string of HTML goes. */
export interface SafeHtml { readonly html: string; toString(): string }
/** An option that is written as HTML: a string of your own markup, or html`` / raw(). Put user text through esc() or html``. */
export type Html = string | SafeHtml;
/** html`<b>${user.name}</b>`: every ${value} is escaped, except raw() and nested html``. Arrays join; null, undefined and false write nothing. */
export function html(strings: TemplateStringsArray, ...values: unknown[]): SafeHtml;
/** Marks a string as HTML you trust (your own markup, an icon). Never wrap user text in raw(). */
export function raw(html: string | SafeHtml | null | undefined): SafeHtml;
/** True for a value made by html`` or raw(). */
export function isSafeHtml(value: unknown): value is SafeHtml;
/** From now on a plain string given to an overlay option that takes HTML (modal, drawer, toast, popover, tour step,
 *  hover card) shows as text; markup goes in only through html`` or raw(). Off by default. */
export function strictHtml(on?: boolean): void;
/** True while strictHtml() is on. */
export function isStrictHtml(): boolean;
/** An HTML option's value → the HTML to put in (escaped while strictHtml() is on, unless html`` / raw()). */
export function htmlIn(value: Html | null | undefined | false | number): string;

// ---- format: money, numbers, dates, ranges, "3 days ago", durations, sizes, lists; follow setLocale() ----
/** A date: a Date, milliseconds, 'YYYY-MM-DD' (a day, never shifts with time zones) or an ISO string. */
export type DateLike = Date | number | string;
export interface FormatBase {
  /** Override the language for this call ('th-TH', 'en-GB'…); default: setLocale(), then 'en'. */
  locale?: string;
}
export interface FormatDateOptions extends FormatBase {
  style?: 'short' | 'medium' | 'long' | 'full';
  /** Add the time: true ('short') or 'short' | 'medium'. Ignored for a 'YYYY-MM-DD' day. */
  time?: boolean | 'short' | 'medium';
  /** 'gregory' writes 2026 instead of the Buddhist year 2569 in Thai. */
  calendar?: string;
  timeZone?: string;
}
export const format: {
  /** Money: currency 'THB', 'USD'… (Thai: THB by default; other languages: a plain number unless you give one). */
  money(n: number, options?: FormatBase & { currency?: string | null; decimals?: number; compact?: boolean; display?: 'symbol' | 'narrowSymbol' | 'code' | 'name' }): string;
  /** 1234.5 → "1,234.5"; compact: "1.2K". */
  number(n: number, options?: FormatBase & { decimals?: number; compact?: boolean }): string;
  /** A fraction as a percent: 0.256 → "26%". */
  percent(n: number, options?: FormatBase & { decimals?: number }): string;
  /** "9 ธ.ค. 2569", "Dec 9, 2026". */
  date(d: DateLike, options?: FormatDateOptions): string;
  /** "14:30", "2:30 PM". */
  time(d: DateLike, options?: FormatBase & { seconds?: boolean; timeZone?: string }): string;
  /** "9–12 ธ.ค. 2569": shared parts written once. */
  range(start: DateLike, end?: DateLike | null, options?: FormatDateOptions): string;
  /** "3 days ago", "in 2 hours", "yesterday". now: the moment to count from (default Date.now()). */
  relative(d: DateLike, options?: FormatBase & { now?: DateLike; numeric?: 'auto' | 'always'; style?: 'long' | 'short' | 'narrow' }): string;
  /** ms or { days, hours, minutes, seconds } → "2 hours, 30 minutes". largest: how many units (default 2). */
  duration(v: number | { days?: number; hours?: number; minutes?: number; seconds?: number }, options?: FormatBase & { style?: 'long' | 'short' | 'narrow'; largest?: number; zero?: 'day' | 'hour' | 'minute' | 'second' }): string;
  /** A file size, 1024 to a kilobyte: 1536 → "1.5 kB". */
  bytes(n: number, options?: FormatBase & { style?: 'long' | 'short' | 'narrow' }): string;
  /** ['a', 'b', 'c'] → "a, b, and c". type 'disjunction' → "a, b, or c". */
  list(items: Array<string | number>, options?: FormatBase & { type?: 'conjunction' | 'disjunction' | 'unit'; style?: 'long' | 'short' | 'narrow' }): string;
};
