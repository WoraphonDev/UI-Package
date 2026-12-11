/* Types for @gecko-ui-kit/overlays (hand-written; checked by npm run check:types).
   Every overlay goes into one layer host and is tracked in `stack`, so Esc / closeTop() closes the newest one. */
import type { IconName } from '@gecko-ui-kit/icons';
import type { Html } from '@gecko-ui-kit/components';

/** An element or a selector (the first match is used). */
export type Target = string | Element | null | undefined;
/** HTML string, or an element that is moved inside. */
/** HTML (a string, or html`` / raw() from components), or an element that is moved inside. With strictHtml() on, a
 *  plain string shows as text. */
export type Content = Html | Node;
type Fn = (...args: any[]) => any;

/** One open overlay in `stack`. */
export interface Layer {
  kind: 'pop' | 'modal' | 'drawer' | 'palette' | (string & {});
  el: HTMLElement;
  close(): void;
  anchor?: Element;
  scrim?: HTMLElement;
  /** The page behind does not scroll while it is open. */
  lock?: boolean;
  /** What had focus before it opened (gets it back on close). */
  opener?: Element | null;
  closing?: boolean;
}
/** Every open overlay, oldest first. */
export const stack: Layer[];
/** Below this width (px) modals and drawers become bottom sheets (760). */
export const config: { mobile: number };
/** Close every overlay, or only those of one kind ('pop', 'modal', 'drawer', 'palette'). */
export function closeAll(kind?: string): void;
/** Close the newest overlay; false when none was open. */
export function closeTop(): boolean;
/** Esc closes the newest overlay. Safe to call more than once. */
export function bindEscape(): void;

/* ---------- popover / menu ---------- */

export interface PopoverOptions {
  align?: 'start' | 'center' | 'end';
  className?: string;
  /** Name for screen readers. */
  label?: string;
  /** false leaves its controls alone (no bindAll). */
  bind?: boolean;
  onMount?: (el: HTMLElement, close: () => void) => void;
  /** Runs once the popover is gone. */
  onClose?: (el: HTMLElement) => void;
}
/** popover(anchorEl, html | (close) => html | element, options) */
export function popover(anchor: Element, html: Content | ((close: () => void) => Content), options?: PopoverOptions): Layer;

export type MenuItem =
  | '-'
  | { label: string; section?: true }
  | { label: string; icon?: IconName; kbd?: string; danger?: boolean; run: (anchor: Element) => void };
/** menu(anchor, [{ label: 'Section' }, { icon, label, kbd, run }, '-', …], { align }) */
export function menu(anchor: Element, items: MenuItem[], options?: PopoverOptions): Layer;

/* ---------- dropdown ---------- */

export interface DropdownHandle {
  button: HTMLButtonElement;
  open(): void;
  close(): void;
  /** Show the <select>'s current value again (after you set it in code). */
  sync(): void;
}
/** Turn a native <select> into an animated dropdown (the <select> stays and keeps the value). */
export function dropdown(select: HTMLSelectElement, options?: { size?: '' | 'sm' }): DropdownHandle;
/** Upgrade every <select> inside root (add data-native to skip one). */
export function dropdowns(root?: ParentNode, options?: { size?: '' | 'sm' }): DropdownHandle[];

/* ---------- modal / drawer / confirm ---------- */

export interface ModalOptions {
  /** HTML (text with strictHtml() on); html`` escapes user text in it. */
  title?: Html;
  sub?: Html;
  body?: Html;
  foot?: Html;
  /** It zooms out of this element. */
  anchor?: Element;
  size?: '' | 'sm' | 'lg';
  words?: { close?: string };
  onMount?: (el: HTMLElement, close: () => void) => void;
  onClose?: (el: HTMLElement) => void;
}
/** A dialog that zooms out of the anchor; a bottom sheet on phones. */
export function modal(options?: ModalOptions): Layer;
export interface ConfirmOptions { title?: Html; body?: Html; ok?: string; cancel?: string; danger?: boolean; anchor?: Element }
/** confirm({ title, body, ok: 'Delete', danger: true, anchor }) → true when confirmed. */
export function confirm(options?: ConfirmOptions): Promise<boolean>;
export interface ReaderOptions {
  /** HTML (text with strictHtml() on); html`` escapes user text in it. */
  title?: Html;
  sub?: Html;
  /** The document. Wrap it in <div class="gk-prose"> (tokens/prose.css) for article spacing. Links to #id scroll it. */
  body?: Html;
  /** Optional bar that stays at the bottom over a line: a link on the start side, a button (data-close) on the end side. */
  footer?: Html;
  /** Same as footer (the name modal() uses). */
  foot?: Html;
  /** A thin bar under the head that fills as the text is read. */
  progress?: boolean;
  /** It zooms out of this element. Focus goes back to what opened it when it closes. */
  anchor?: Element;
  words?: { close?: string };
  /** Called with the text's own element (the part that scrolls). */
  onMount?: (body: HTMLElement, close: () => void) => void;
  onClose?: (el: HTMLElement) => void;
}
/** A long document to read (privacy policy, terms, a shop's rules): 800px wide, the head and footer stay put while the
    text scrolls between them with room under its last line; a sheet up to 92% of the screen on phones. */
export function reader(options?: ReaderOptions): Layer;
export interface DrawerOptions extends Omit<ModalOptions, 'anchor' | 'size'> {
  /** Extra HTML in the head, under the title. */
  head?: Html;
  side?: 'right' | 'left';
}
/** A panel that slides in from the side; a bottom sheet on phones. */
export function drawer(options?: DrawerOptions): Layer;

/* ---------- toast / tooltips / palette ---------- */

export interface ToastOptions {
  /** Shows an Undo button that runs this. */
  undo?: () => void;
  warn?: boolean;
  tone?: '' | 'warn' | 'bad' | 'good' | (string & {});
  icon?: IconName;
  /** ms before it goes (4200). */
  duration?: number;
  undoLabel?: string;
  undoneText?: string;
}
/** toast('Saved', { undo, tone, icon, duration }) → close() */
export function toast(text: Html, options?: ToastOptions): () => void;
/** Call once: any element with data-tip="Text" shows a tooltip. */
export function initTips(options?: { selector?: string }): void;

export interface PaletteItem { title: string; sub?: string; icon?: IconName; html?: string; run?: () => void }
export interface PaletteGroup { label: string; items: PaletteItem[] }
export interface PaletteOptions {
  placeholder?: string;
  search?: (query: string) => PaletteGroup[];
  emptyTitle?: string;
  emptyBody?: string;
}
/** Command palette: arrow keys move a stretchy selection, Enter runs the item, Esc closes. Nothing when one is open. */
export function palette(options?: PaletteOptions): Layer | undefined;

/* ---------- lightbox ---------- */

export type LightboxItem = string | { src: string; alt?: string; caption?: string; w?: number; h?: number; from?: Target };
export interface LightboxOptions {
  start?: number;
  zoom?: number;
  maxZoom?: number;
  words?: { label?: string; close?: string; prev?: string; next?: string; zoomIn?: string; zoomOut?: string; count?: string; image?: string };
  onChange?: (index: number, lb: LightboxHandle) => void;
  onClose?: (index: number) => void;
}
export interface LightboxHandle {
  readonly index: number;
  go(index: number): void;
  next(): void;
  prev(): void;
  zoomTo(scale: number): void;
  close(): void;
  [key: string]: any;
}
/** Full-screen images that grow out of their thumbnails; swipe, zoom, drag down to close. */
export function lightbox(items: LightboxItem[], options?: LightboxOptions): LightboxHandle;
/** Clicking a [data-lightbox] element opens every element with the same value as one gallery. Returns stop(). */
export function lightboxAll(root?: ParentNode, options?: LightboxOptions & { selector?: string }): () => void;

/* ---------- context menu ---------- */

export type ContextMenuItem =
  | '-'
  | { sep: true }
  | { section: string }
  | { label: string; icon?: IconName | string; kbd?: string; hint?: string; disabled?: boolean; danger?: boolean; checked?: boolean; items?: ContextMenuItem[]; run?: (el: Element, item: any) => void };
export interface ContextMenuOptions {
  /** Only elements inside target that match open the menu. */
  selector?: string;
  /** ms a finger must rest to open it on touch (500; 0 = off). */
  longPress?: number;
  nativeOnShift?: boolean;
  icons?: boolean;
  shortcuts?: boolean;
  words?: { label?: string | ((el: Element) => string) };
  onOpen?: (el: Element) => void;
  onClose?: (el: Element) => void;
}
export interface ContextMenuHandle {
  open(x: number, y: number, el?: Element): void;
  close(): void;
  setItems(items: ContextMenuItem[] | ((event: Event | null, el: Element) => ContextMenuItem[] | void)): void;
  readonly isOpen: boolean;
  /** The open menu. */
  readonly el: HTMLElement | null;
  destroy(): void;
}
/** A right-click (or long-press) menu with submenus, checks and keyboard moves. */
export function contextMenu(target: Target, items: ContextMenuItem[] | ((event: Event | null, el: Element) => ContextMenuItem[] | void), options?: ContextMenuOptions): ContextMenuHandle | null;

/* ---------- tour ---------- */

export type Placement = 'auto' | 'top' | 'bottom' | 'left' | 'right';
export interface TourStep { target?: Target; title?: string; text?: string; html?: Content; placement?: Placement; padding?: number; radius?: number | null }
export interface TourOptions {
  /** The step it opens on; false = don't open yet. */
  start?: number | false;
  placement?: Placement;
  padding?: number;
  radius?: number | null;
  backdrop?: boolean;
  scroll?: boolean;
  words?: { label?: string; next?: string; back?: string; skip?: string; done?: string; stepOf?: string | ((n: number, total: number) => string) };
  onStep?: (index: number, step: TourStep, t: TourHandle) => void;
  onEnd?: (finished: boolean, t: TourHandle) => void;
}
export interface TourHandle {
  start(index?: number): void;
  next(): void;
  prev(): void;
  go(index: number): void;
  stop(): void;
  destroy(): void;
  /** -1 when closed. */
  readonly index: number;
  readonly active: boolean;
}
/** A guided tour: a spotlight cut around each target and a bubble with Next / Back. */
export function tour(steps: TourStep[], options?: TourOptions): TourHandle;

/* ---------- loading bar ---------- */

export interface LoadingBarOptions {
  mount?: Target;
  height?: number | string;
  color?: string;
  trickle?: boolean | number;
  delay?: number;
  label?: string;
  words?: { label?: string; loading?: string; done?: string; failed?: string };
}
export interface LoadingBarHandle {
  start(): LoadingBarHandle;
  /** done(true): finish even if other loads still run. */
  done(all?: boolean): LoadingBarHandle;
  fail(): LoadingBarHandle;
  set(value: number): LoadingBarHandle;
  inc(amount?: number): LoadingBarHandle;
  readonly value: number;
  readonly loads: number;
  readonly active: boolean;
  readonly el: HTMLElement;
  destroy(): void;
}
/** A thin bar along the top that creeps forward while pages or data load. */
export function loadingBar(options?: LoadingBarOptions): LoadingBarHandle;

/* ---------- cookie banner ---------- */

export interface CookieCategory { id: string; label: string; text?: string; required?: boolean }
export interface CookieBannerOptions {
  categories?: CookieCategory[];
  storageKey?: string;
  version?: number;
  show?: 'auto' | false;
  position?: 'bottom' | 'start' | 'end';
  mount?: Target;
  policy?: string;
  words?: Record<string, string>;
  onChange?: (choices: Record<string, boolean>, info: { action: 'accept' | 'reject' | 'save'; at: number | string }) => void;
}
export interface CookieBannerHandle {
  /** The saved choice, or null. */
  readonly choices: Record<string, boolean> | null;
  allowed(id: string): boolean;
  open(options?: { settings?: boolean }): void;
  close(): void;
  /** Forget the saved choice. */
  reset(): void;
  readonly visible: boolean;
  readonly el: HTMLElement | null;
  destroy(): void;
}
/** Cookie consent: accept / reject / pick categories, saved with a version. */
export function cookieBanner(options?: CookieBannerOptions): CookieBannerHandle;

/* ---------- hover card ---------- */

export interface HoverCardData { title?: string; sub?: string; image?: string; initials?: string; tone?: string; body?: string; meta?: Array<[string, string]>; cover?: string }
/** A ready card body: avatar, name, a line under it, text and label / value rows. */
export function hoverCardHTML(data?: HoverCardData): string;
export interface HoverCardOptions {
  /** HTML, an element, or a promise of either. */
  content?: (trigger: HTMLElement) => Content | Promise<Content>;
  items?: string | null;
  delay?: number;
  hideDelay?: number;
  align?: 'start' | 'center' | 'end';
  width?: number;
  touch?: boolean;
  className?: string;
  onOpen?: (trigger: HTMLElement, card: HTMLElement) => void;
  onClose?: (trigger: HTMLElement) => void;
}
export interface HoverCardHandle { open(trigger: Element): void; close(): void; readonly isOpen: boolean; readonly trigger: HTMLElement | null; destroy(): void }
/** A card that opens when the pointer rests on a name or link. */
export function hoverCard(targets: string | Element | ArrayLike<Element>, options?: HoverCardOptions): HoverCardHandle;

/* ---------- share ---------- */

export interface ShareData { url: string; title?: string; text?: string }
export interface ShareTarget { id: string; label: string; href: (d: ShareData) => string; icon?: string }
export interface ShareBtnOptions {
  url?: string;
  title?: string;
  text?: string;
  label?: string;
  iconOnly?: boolean;
  variant?: '' | 'primary' | 'ghost';
  size?: '' | 'sm' | 'lg';
  words?: Record<string, string>;
  cls?: string;
}
/** A button with the share glyph (bindAll / bindShares wires it). */
export function shareBtn(options?: ShareBtnOptions): string;
export interface ShareButtonOptions {
  url?: string | (() => string);
  title?: string | (() => string);
  text?: string | (() => string);
  targets?: Array<'line' | 'facebook' | 'x' | 'email' | 'copy' | ShareTarget | (string & {})>;
  native?: 'mobile' | boolean;
  align?: 'start' | 'center' | 'end';
  reset?: number;
  words?: Record<string, string>;
  onShare?: (target: string, sh: ShareButtonHandle) => void;
  onOpen?: (panel: HTMLElement) => void;
  onClose?: () => void;
}
export interface ShareButtonHandle {
  open(options?: { native?: boolean | 'mobile' }): void;
  close(): void;
  readonly isOpen: boolean;
  update(options: ShareButtonOptions): void;
  readonly el: HTMLElement;
  destroy(): void;
}
/** A share button: the device's share sheet on phones, or a panel of places to share. */
export function shareButton(el: Target, options?: ShareButtonOptions): ShareButtonHandle | null;
/** Wire every [data-share] button inside root. */
export function bindShares(root?: ParentNode & Partial<Element>): void;
/** Link builders by place: SHARE_TARGETS.line({ url }) → the share link. */
export const SHARE_TARGETS: Record<string, (d: ShareData) => string>;
/** The share and place glyphs as SVG strings. */
export const SHARE_GLYPHS: Record<string, string>;

/* ---------- filter bar ---------- */

export interface FilterDef {
  id: string;
  type: 'options' | 'range' | 'search' | 'dates' | 'toggle';
  label: string;
  options?: Array<string | { value: string; label?: string; count?: number }>;
  multi?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number;
  format?: (n: number) => string;
  histogram?: number[];
  placeholder?: string;
  minDays?: number;
  hint?: string;
  /** Extra options for the rangeSlider / dateRange inside. */
  picker?: Record<string, unknown>;
}
export interface FilterBarOptions {
  filters?: FilterDef[];
  value?: Record<string, unknown>;
  inline?: number;
  count?: (value: Record<string, unknown>) => number | Promise<number>;
  delay?: number;
  chips?: boolean;
  locale?: string;
  words?: Record<string, any>;
  onChange?: (value: Record<string, unknown>, fb: FilterBarHandle) => void;
  onApply?: (value: Record<string, unknown>, fb: FilterBarHandle) => void;
}
export interface FilterBarHandle {
  readonly value: Record<string, unknown>;
  set(value: Record<string, unknown>): void;
  clear(): void;
  open(id?: string): void;
  close(): void;
  refresh(): void;
  readonly count: number | null;
  update(options: FilterBarOptions): void;
  readonly el: HTMLElement;
  destroy(): void;
}
/** Search filters as buttons that open panels, with chips and a live result count. */
export function filterBar(el: Target, options?: FilterBarOptions): FilterBarHandle | null;

/* ---------- report ---------- */

export interface ReportReason { id: string; label: string; hint?: string }
export interface ReportResult { reason: string; details: string; files?: File[]; email?: string }
export interface ReportDialogOptions {
  reasons?: ReportReason[] | null;
  subject?: string;
  reason?: string | null;
  details?: string;
  requireDetails?: string[] | boolean;
  minLength?: number;
  maxLength?: number;
  allowFiles?: boolean;
  maxFiles?: number;
  accept?: string;
  /** MB each. */
  maxSize?: number;
  askEmail?: boolean;
  email?: string;
  onSubmit?: (data: ReportResult) => unknown;
  autoClose?: number;
  anchor?: Element;
  words?: Record<string, any>;
}
/** A report flow: pick a reason, describe it, send. null when closed before sending. The promise has .close(). */
export function reportDialog(options?: ReportDialogOptions): Promise<ReportResult | null> & { close(): void };
export interface ReportButtonOptions extends ReportDialogOptions {
  look?: 'link' | 'button';
  once?: boolean;
  onResult?: (result: ReportResult | null) => void;
}
export interface ReportButtonHandle { open(): Promise<ReportResult | null>; readonly reported: boolean; readonly el: HTMLElement; destroy(): void }
export function reportButton(el: Target, options?: ReportButtonOptions): ReportButtonHandle | null;

/* ---------- split button ---------- */

export interface SplitBtnOptions { label?: string; icon?: IconName; variant?: '' | 'primary' | 'dark' | 'ghost'; size?: '' | 'sm' | 'lg'; block?: boolean; words?: { more?: string; group?: string }; cls?: string; attrs?: string }
/** The markup of a split button (main action + ▾). */
export function splitBtn(options?: SplitBtnOptions): string;
export type SplitItem = '-' | { label: string; section: true } | { id: string; label: string; icon?: IconName; danger?: boolean; disabled?: boolean };
export interface SplitAction { id: string; label: string; icon?: string }
export interface SplitButtonOptions extends Omit<SplitBtnOptions, 'cls' | 'attrs'> {
  id?: string;
  items?: SplitItem[];
  remember?: boolean;
  value?: string | null;
  align?: 'start' | 'end';
  onClick?: (action: SplitAction, s: SplitButtonHandle) => void;
  onSelect?: (item: SplitItem, s: SplitButtonHandle) => void;
  onChange?: (id: string, item: SplitItem, s: SplitButtonHandle) => void;
  onOpen?: (menu: HTMLElement, s: SplitButtonHandle) => void;
  onClose?: (s: SplitButtonHandle) => void;
}
export interface SplitButtonHandle {
  readonly value: string | null;
  set(id: string | null): void;
  open(): void;
  close(): void;
  readonly isOpen: boolean;
  update(options: SplitButtonOptions): void;
  readonly el: HTMLElement;
  readonly main: HTMLButtonElement;
  readonly toggle: HTMLButtonElement;
  destroy(): void;
}
export function splitButton(el: Target, options?: SplitButtonOptions): SplitButtonHandle | null;

/* ---------- background task ---------- */

export interface BgTaskOptions {
  title?: string;
  sub?: string;
  progress?: number | null;
  icon?: IconName;
  place?: 'end' | 'start';
  minimized?: boolean;
  maxCards?: number;
  short?: string;
  eta?: boolean;
  cancel?: boolean;
  action?: string;
  doneTitle?: string;
  doneSub?: string;
  autoHide?: number;
  run?: (task: BgTaskHandle) => Promise<unknown>;
  words?: Record<string, string | Fn>;
  onCancel?: (task: BgTaskHandle) => void;
  onAction?: (task: BgTaskHandle) => void;
  onRetry?: (task: BgTaskHandle) => void;
  onDone?: (task: BgTaskHandle) => void;
  onFail?: (message: string, task: BgTaskHandle) => void;
  onClose?: (task: BgTaskHandle) => void;
}
export interface BgTaskHandle {
  progress(value: number | null, sub?: string): BgTaskHandle;
  done(options?: { title?: string; sub?: string; action?: string; onAction?: (task: BgTaskHandle) => void }): BgTaskHandle;
  fail(message?: string): BgTaskHandle;
  minimize(focus?: boolean): BgTaskHandle;
  expand(focus?: boolean): BgTaskHandle;
  close(): void;
  readonly status: 'running' | 'done' | 'error' | 'closed';
  readonly value: number | null;
  readonly minimized: boolean;
  readonly signal: AbortSignal;
  readonly el: HTMLElement;
  destroy(): void;
}
/** A card in the corner for a long job (export, upload): progress, time left, Cancel, then Done / Retry. */
export function bgTask(options?: BgTaskOptions): BgTaskHandle;
