import type { VNodeChild, Ref, MaybeRefOrGetter } from 'vue';
import type { GeckoComponent, DefaultSlot, EnhancerProps, DateLike, ModelProps, OpenProps } from './core.js';

/** An element, a template ref to one, or a component (its element is used). */
export type AnchorLike = Element | Ref<Element | null | undefined> | { $el: Element } | null | undefined;

/* ---------------- Modal ---------------- */
export interface ModalProps {
  /** Labels: { close } is the ✕ button's accessible name (default 'Close'). */
  words?: { close?: string };
  /** Open (true) or closed (false); use v-model:open. It opens and closes with its animation. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** Called when the modal closes itself (✕, scrim, Esc), after v-model:open turned false. */
  onClose?: () => void;
  /** The heading (or the #title slot). May change while open. */
  title?: string;
  /** A smaller line under the heading (or the #sub slot). */
  sub?: string;
  /** '' (540px), 'sm' (420px) or 'lg' (760px). */
  size?: '' | 'sm' | 'lg';
  /** The element it zooms out of. */
  anchor?: AnchorLike;
}
/** <Modal v-model:open="open" title="Edit">…<template #footer>…</template></Modal> — bottom sheet on phones. */
export const Modal: GeckoComponent<ModalProps, { default?: () => VNodeChild; title?: () => VNodeChild; sub?: () => VNodeChild; footer?: () => VNodeChild }>;

/* ---------------- Reader ---------------- */
export interface ReaderProps extends Omit<ModalProps, 'size'> {
  /** A thin bar under the head that fills as the text is read. */
  progress?: boolean;
}
/** <Reader v-model:open="open" title="Privacy policy" progress>…<template #footer>…</template></Reader> — a long
    document to read: 800px wide, head and footer stay put while the text scrolls; a sheet up to 92% of the screen on phones. */
export const Reader: GeckoComponent<ReaderProps, { default?: () => VNodeChild; title?: () => VNodeChild; sub?: () => VNodeChild; footer?: () => VNodeChild }>;

/* ---------------- Drawer ---------------- */
export interface DrawerProps {
  /** Labels: { close } is the ✕ button's accessible name (default 'Close'). */
  words?: { close?: string };
  /** Open (true) or closed (false); use v-model:open. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** Called when the drawer closes itself (✕, scrim, Esc, another drawer opening). */
  onClose?: () => void;
  /** The heading (or the #title slot). */
  title?: string;
  /** A smaller line under the heading (or the #sub slot). */
  sub?: string;
  /** Something before the heading, e.g. initials (or the #head slot, e.g. an avatar). */
  head?: string;
  /** Which side it slides in from (phones: always a bottom sheet). Default 'right'. */
  side?: 'right' | 'left';
}
/** <Drawer v-model:open="open" title="Somchai K.">…<template #footer>…</template></Drawer> — its content drifts up as it lands. */
export const Drawer: GeckoComponent<DrawerProps, { default?: () => VNodeChild; title?: () => VNodeChild; sub?: () => VNodeChild; head?: () => VNodeChild; footer?: () => VNodeChild }>;

/* ---------------- confirm ---------------- */
export interface ConfirmOptions {
  /** The question. Plain text. Default 'Are you sure?'. */
  title?: string;
  /** More detail under it. Plain text. */
  body?: string;
  /** The OK button's text. Default 'Confirm'. */
  ok?: string;
  /** The cancel button's text. Default 'Cancel'. */
  cancel?: string;
  /** A red OK button (for deleting). */
  danger?: boolean;
  /** The element it zooms out of. */
  anchor?: AnchorLike;
}
/** const ok = await confirm({ title, body, ok: 'Delete', danger: true }) — true for OK, false otherwise. Text only (safe). */
export function confirm(options?: ConfirmOptions): Promise<boolean>;
/** const confirm = useConfirm() in setup — the same, and a dialog still open when the component unmounts is closed. */
export function useConfirm(): (options?: ConfirmOptions) => Promise<boolean>;

/* ---------------- Popover ---------------- */
export interface PopoverHandle {
  open(): void;
  close(): void;
  /** True while it is open. */
  readonly isOpen: boolean;
  /** The open panel (.gk-pop), or null. */
  readonly el: HTMLElement | null;
}
export interface PopoverProps {
  /** Open or not; use v-model:open. Leave it out to let a click on the trigger toggle it. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** Without v-model: start open. */
  defaultOpen?: boolean;
  /** Called with the new state when the trigger is clicked or it closes itself (click outside, Esc, resize). */
  onOpenChange?: (open: boolean) => void;
  /** Text inside (or the #content slot, which gets { close }). */
  content?: string;
  /** Line it up with the trigger's start, center or end. Default 'start'. */
  align?: 'start' | 'center' | 'end';
  /** Extra class on the panel, e.g. 'pop--wide' (380px). */
  className?: string;
  /** Read out by screen readers. */
  label?: string;
}
/** <Popover><Button>Share</Button><template #content="{ close }">…</template></Popover> — template ref → PopoverHandle. */
export const Popover: GeckoComponent<PopoverProps, { default?: () => VNodeChild; content?: (props: { close: () => void }) => VNodeChild }>;

/* ---------------- Menu ---------------- */
/** A menu row: '-' is a line, { section } a small heading, anything else an action. */
export type MenuItem = '-' | { section: string } | MenuAction;
export interface MenuAction {
  /** Text of the row. */
  label: string;
  /** An icon name from @gecko-ui-kit/icons. */
  icon?: string;
  /** A shortcut hint shown on the right (bind the key yourself). */
  kbd?: string;
  /** Red text, for deleting. */
  danger?: boolean;
  /** Runs after the menu closed, with the trigger element. */
  run?: (trigger: HTMLElement) => void;
  /** Anything else you need back in onSelect. */
  [key: string]: unknown;
}
export interface MenuHandle {
  open(): void;
  close(): void;
  readonly isOpen: boolean;
  /** The open panel (.gk-pop), or null. */
  readonly el: HTMLElement | null;
}
export interface MenuProps extends OpenProps {
  /** The rows. */
  items: MenuItem[];
  /** Called after an action row is picked (after its run), with the item and its index in items. */
  onSelect?: (item: MenuAction, index: number) => void;
  /** Line it up with the trigger's start, center or end. Default 'start'. */
  align?: 'start' | 'center' | 'end';
  /** Extra class on the panel. */
  className?: string;
  /** Read out by screen readers. */
  label?: string;
}
/** <Menu :items="[…]" @select="…"><IconButton icon="more" label="More" /></Menu> — template ref → MenuHandle. */
export const Menu: GeckoComponent<MenuProps, DefaultSlot>;

/* ---------------- ContextMenu ---------------- */
/** A context-menu row: '-' / { sep: true } a line, { section } a heading, { items } a submenu, { checked } a tick. */
export type ContextMenuItem = '-' | { sep: true } | { section: string } | ContextMenuAction;
export interface ContextMenuAction {
  /** Text of the row. */
  label: string;
  /** An icon name from @gecko-ui-kit/icons. */
  icon?: string;
  /** A shortcut hint shown on the right (bind the key yourself). */
  kbd?: string;
  /** A second, smaller line. */
  hint?: string;
  /** Greyed out; it shakes when clicked. */
  disabled?: boolean;
  /** Red text, for deleting. */
  danger?: boolean;
  /** A tick column; picking flips it (on a copy) before run / onSelect get the item. */
  checked?: boolean;
  /** A submenu. */
  items?: ContextMenuItem[];
  /** Runs after the menu closed, with the element that was right-clicked and the (copied) item. */
  run?: (el: HTMLElement, item: any) => void;
  [key: string]: unknown;
}
export interface ContextMenuHandle {
  /** Open it at a point (viewport px), for the element el (default: the wrapper). */
  open(x: number, y: number, el?: HTMLElement): boolean | undefined;
  close(): void;
  readonly isOpen: boolean;
  /** The open menu, or null. */
  readonly menu: HTMLElement | null;
  /** The wrapper element. */
  readonly el: HTMLElement | null;
}
export interface ContextMenuProps extends OpenProps {
  /** The rows, or (event, el) => rows on every open (event is null for ref.open()). Return [] for the browser's own menu. */
  items: ContextMenuItem[] | ((event: Event | null, el: HTMLElement) => ContextMenuItem[] | null | undefined);
  /** Called after a row is picked (after its run), with the (copied) item and the element. */
  onSelect?: (item: any, el: HTMLElement) => void;
  /** Called when it opens, with the element. */
  onOpen?: (el: HTMLElement) => void;
  /** Called when it closes, with the element. */
  onClose?: (el: HTMLElement) => void;
  /** Only elements inside that match open the menu (el = that element). */
  selector?: string;
  /** ms a finger must rest to open it on touch (0 = off). Default 500. */
  longPress?: number;
  /** Shift + right-click shows the browser's own menu. Default true. */
  nativeOnShift?: boolean;
  /** Show item icons. Default true. */
  icons?: boolean;
  /** Show kbd hints. Default true. */
  shortcuts?: boolean;
  /** label: the menu's name for screen readers (text or (el) => text). */
  words?: { label?: string | ((el: HTMLElement) => string) };
  /** The wrapper element. Default 'div'. */
  as?: string;
}
/** <ContextMenu :items="…">…</ContextMenu> — right-click / long-press / Shift+F10 menu. Template ref → ContextMenuHandle. */
export const ContextMenu: GeckoComponent<ContextMenuProps, DefaultSlot>;

/* ---------------- Tooltip ---------------- */
export interface TooltipProps {
  /** The label (a line break makes a second line), or the #text slot. Empty = no tooltip. */
  text?: string;
  /** 'below' (default) or 'right' (beside it, as in a collapsed sidebar). */
  side?: 'below' | 'right';
  /** Turn it off for now. */
  disabled?: boolean;
}
/** <Tooltip text="Edit"><IconButton icon="edit" label="Edit" /></Tooltip> — on hover / focus; hidden on phones. */
export const Tooltip: GeckoComponent<TooltipProps, { default?: () => VNodeChild; text?: () => VNodeChild }>;

/* ---------------- toast ---------------- */
export interface ToastOptions {
  /** Shows an Undo button that calls this. */
  undo?: () => void;
  /** Colour of the icon: '' | 'good' | 'warn' | 'bad'. */
  tone?: '' | 'good' | 'warn' | 'bad';
  /** Old shortcut for tone: 'warn'. */
  warn?: boolean;
  /** An icon name. Default 'check' ('alert' for warn). */
  icon?: string;
  /** ms before it goes. Default 4200. */
  duration?: number;
  /** Text of the Undo button. Default 'Undo'. */
  undoLabel?: string;
  /** Toast shown after Undo. Default 'Undone'. */
  undoneText?: string;
}
/** toast('Booking saved', { tone: 'good' }) → close(). Call it from anywhere in the browser. Plain text (safe). */
export function toast(text: string, options?: ToastOptions): () => void;

/* ---------------- CookieBanner ---------------- */
export interface CookieCategory {
  /** Key in the choices object. */
  id: string;
  /** Name shown. */
  label?: string;
  /** A line about it. */
  text?: string;
  /** Always on and locked (e.g. necessary). */
  required?: boolean;
}
export type CookieChoices = Record<string, boolean>;
export interface CookieBannerHandle {
  /** The saved choice, or null if none yet. */
  readonly choices: CookieChoices | null;
  /** True while it is on screen. */
  readonly visible: boolean;
  /** The banner element. */
  readonly el: HTMLElement | null;
  /** True when that type is allowed (required ones always are). */
  allowed(id: string): boolean;
  /** Bring it back (e.g. from a "Cookie settings" link). settings: open the switches too. */
  open(options?: { settings?: boolean; focus?: boolean }): void;
  close(): void;
  /** Forget the saved choice. */
  reset(): void;
}
export interface CookieBannerProps {
  /** The cookie types. Default: necessary (locked on), analytics, marketing. */
  categories?: CookieCategory[];
  /** Where the choice is saved in localStorage ('' = not saved). Default 'gecko:consent'. */
  storageKey?: string;
  /** Raise it when the categories change: everyone is asked again. Default 1. */
  version?: number;
  /** 'auto' = show when there is no saved choice; false = only on ref.open(). */
  show?: 'auto' | false;
  /** 'bottom' (full-width bar) or 'start' / 'end' (a card in a bottom corner). */
  position?: 'bottom' | 'start' | 'end';
  /** Show it along the bottom of this element (element, template ref or selector) instead of the window. */
  mount?: AnchorLike | string;
  /** Link to your privacy policy. */
  policy?: string;
  /** Texts: label, title, text, accept, reject, settings, save, always, policy. */
  words?: Partial<Record<'label' | 'title' | 'text' | 'accept' | 'reject' | 'settings' | 'save' | 'always' | 'policy', string>>;
  /** Called after a choice, with every type → allowed, and { action: 'accept' | 'reject' | 'save', at }. */
  onChange?: (choices: CookieChoices, info: { action: 'accept' | 'reject' | 'save'; at: number }) => void;
}
/** <CookieBanner policy="/privacy" @change="…" /> — asks once which cookies are allowed. Template ref → CookieBannerHandle. */
export const CookieBanner: GeckoComponent<CookieBannerProps>;

/* ---------------- LoadingBar ---------------- */
export interface LoadingBarOptions {
  /** Element (or template ref / selector) to run along the top of. Default: the window. */
  mount?: AnchorLike | string;
  /** Height in px (or any CSS length). Default 3. */
  height?: number | string;
  /** Any CSS colour. Default var(--gk-accent). */
  color?: string;
  /** Creep forward on its own: true, a speed (0.5 slower, 2 faster) or false. */
  trickle?: boolean | number;
  /** ms to wait before showing; loads done sooner never show it. Default 150. */
  delay?: number;
  /** The progress bar's name for screen readers. */
  label?: string;
  /** Texts: label, and loading / done / failed (announced politely; '' = say nothing). */
  words?: Partial<Record<'label' | 'loading' | 'done' | 'failed', string>>;
}
export interface LoadingBarHandle {
  /** Start a load (every start needs its done). */
  start(): LoadingBarHandle;
  /** Finish a load; done(true) finishes even if other loads still run. */
  done(all?: boolean): LoadingBarHandle;
  /** Turn red, run to the end, fade. */
  fail(): LoadingBarHandle;
  /** Jump to 0..1 (starts it if it isn't running). */
  set(value: number): LoadingBarHandle;
  /** Move forward by n (starts it if it isn't running). */
  inc(n?: number): LoadingBarHandle;
  readonly value: number;
  readonly loads: number;
  readonly active: boolean;
  readonly el: HTMLElement | null;
}
/** const bar = useLoadingBar() in setup; bar.start(); … bar.done() — options: an object, a ref or a getter. Removed on unmount. */
export function useLoadingBar(options?: MaybeRefOrGetter<LoadingBarOptions>): LoadingBarHandle;
export interface LoadingBarProps extends LoadingBarOptions {
  /** Starts the bar when it turns true, finishes it when it turns false. */
  active?: boolean;
}
/** <LoadingBar :active="saving" /> — the thin loading line along the top. Template ref → LoadingBarHandle. */
export const LoadingBar: GeckoComponent<LoadingBarProps>;

/* ---------------- CommandPalette ---------------- */
export interface PaletteItem {
  /** Main text. */
  title: string;
  /** Smaller line. */
  sub?: string;
  /** An icon name. Default 'arrowR'. */
  icon?: string;
  /** Runs after the palette closed. */
  run?: () => void;
  [key: string]: unknown;
}
export interface PaletteGroup {
  /** Small heading over the group. */
  label: string;
  items: PaletteItem[];
}
export interface CommandPaletteProps {
  /** Open (true) or closed (false); use v-model:open. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** Called when it closes itself (Esc, scrim, an item picked), after v-model:open turned false. */
  onClose?: () => void;
  /** Called after an item is picked (after its run). */
  onSelect?: (item: PaletteItem) => void;
  /** (q) → groups, called on every key with the trimmed, lowercased text ('' at first). */
  search: (query: string) => PaletteGroup[];
  /** Text in the empty field. Default 'Search…'. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyTitle?: string;
  /** The line under emptyTitle. */
  emptyBody?: string;
}
/** <CommandPalette v-model:open="open" :search="(q) => groups" /> — the ⌘K search window. */
export const CommandPalette: GeckoComponent<CommandPaletteProps>;

/* ---------------- Tour ---------------- */
export interface TourStep {
  /** What to point at: a template ref, an element, a component or a selector. Not on the page → skipped. Left out → bubble in the middle. */
  target?: string | AnchorLike;
  /** Heading of the bubble. */
  title?: string;
  /** Text of the bubble. */
  text?: string;
  /** Name of a Tour slot to show instead of text (the slot gets { step, index }). */
  slot?: string;
  /** Side for this step's bubble. */
  placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
  /** px between the target and the spotlight's edge. */
  padding?: number;
  /** Spotlight corners in px. */
  radius?: number | null;
}
export interface TourHandle {
  /** Open on step i (default: the start prop). False when there is nothing to show. */
  start(index?: number): boolean;
  next(): void;
  prev(): void;
  go(index: number): void;
  /** End it (onEnd(false)). */
  stop(): void;
  /** The step on screen, -1 when closed. */
  readonly index: number;
  readonly active: boolean;
}
export interface TourProps {
  /** The stops. */
  steps: TourStep[];
  /** Running (true) or not; use v-model:open. Setting it to false ends the tour without calling onEnd. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** The step it opens on. Default 0. */
  start?: number;
  /** After each step is shown. */
  onStep?: (index: number, step: TourStep) => void;
  /** When it ends by itself (after v-model:open turned false): finished = true when Done was pressed on the last step. */
  onEnd?: (finished: boolean) => void;
  /** Default side for the bubble. Default 'auto'. */
  placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
  /** px between the target and the spotlight's edge. Default 8. */
  padding?: number;
  /** Spotlight corners in px; null = the target's own + padding. */
  radius?: number | null;
  /** Dim the page and block clicks on it (default true); false = only a ring. */
  backdrop?: boolean;
  /** Scroll each target into view. Default true. */
  scroll?: boolean;
  /** Texts: label, next, back, skip, done, stepOf ('Step {n} of {total}' or (n, total) => text). */
  words?: Partial<Record<'label' | 'next' | 'back' | 'skip' | 'done', string>> & { stepOf?: string | ((n: number, total: number) => string) };
}
/** <Tour v-model:open="touring" :steps="[…]"><template #drag>…</template></Tour> — spotlight walk-through. Template ref → TourHandle. */
export const Tour: GeckoComponent<TourProps, Record<string, ((props: { step: TourStep; index: number }) => VNodeChild) | undefined>>;

/* ---------------- Lightbox ---------------- */
export interface LightboxImage {
  /** The big image. */
  src: string;
  alt?: string;
  caption?: string;
  /** Its width, if known (sharper opening animation). */
  w?: number;
  /** Its height, if known. */
  h?: number;
  /** The thumbnail it grows out of: an element, a template ref or a selector. */
  from?: string | AnchorLike;
}
export interface LightboxProps {
  /** Image addresses or image objects. */
  items: Array<string | LightboxImage>;
  /** Open (true) or closed (false); use v-model:open. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** The image shown; use v-model:index. Changing it while open moves there. Default 0. */
  index?: number;
  'onUpdate:index'?: (index: number) => void;
  /** Called when it closes itself (✕, Esc, drag down, a tap outside), with the last index. */
  onClose?: (index: number) => void;
  /** Called when another image comes on screen. */
  onChange?: (index: number) => void;
  /** Double-tap zoom. Default 2.5. */
  zoom?: number;
  /** The most a pinch may reach. Default 4. */
  maxZoom?: number;
  /** Texts: label, close, prev, next, zoomIn, zoomOut, count(i, n), image(i, n, caption). */
  words?: Record<string, string | ((...a: any[]) => string)>;
}
/** <Lightbox v-model:open="shown" v-model:index="i" :items="…" /> — full-screen images. */
export const Lightbox: GeckoComponent<LightboxProps>;

export interface LightboxGalleryOptions {
  /** Which elements open it. Default '[data-lightbox]'. */
  selector?: string;
  /** Double-tap zoom. Default 2.5. */
  zoom?: number;
  /** The most a pinch may reach. Default 4. */
  maxZoom?: number;
  /** Texts, as in Lightbox. */
  words?: LightboxProps['words'];
  /** Called when another image comes on screen. */
  onChange?: (index: number) => void;
  /** Called when it closes, with the last index. */
  onClose?: (index: number) => void;
}
/** <LightboxGallery>…<a href="big.jpg" data-lightbox="bikes"><img …/></a>…</LightboxGallery> */
export const LightboxGallery: GeckoComponent<EnhancerProps<LightboxGalleryOptions>, DefaultSlot>;

/* ---------------- HoverCard ---------------- */
export interface HoverCardHandle {
  open(): void;
  close(): void;
  readonly isOpen: boolean;
  /** The trigger element. */
  readonly el: HTMLElement | null;
}
export interface HoverCardBodyProps {
  title?: string;
  sub?: string;
  /** A picture; else initials on a coloured circle. */
  image?: string;
  initials?: string;
  tone?: 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {});
  body?: string;
  /** [label, value] rows. */
  meta?: [string, string | number][];
  /** A picture across the top. */
  cover?: string;
}
export interface HoverCardProps extends OpenProps {
  /** The trigger's element ('span'). */
  as?: string;
  /** ms the pointer rests before it opens (450). */
  delay?: number;
  /** ms after leaving before it closes (220). */
  hideDelay?: number;
  /** Along the trigger: 'start' (default) | 'center' | 'end'. */
  align?: 'start' | 'center' | 'end';
  /** px (300). */
  width?: number;
  /** A tap opens it on touch screens (default false: the link works as usual). */
  touch?: boolean;
  /** Extra class on the card. */
  cardClass?: string;
  onOpen?: () => void;
  onClose?: () => void;
}
/** <HoverCard><a href="/pim">Pim</a><template #card><HoverCardBody title="Pim" /></template></HoverCard> */
export const HoverCard: GeckoComponent<HoverCardProps, { default?: () => VNodeChild; card?: () => VNodeChild }>;
/** The ready-made card layout: avatar, name, a line, text and label / value rows. */
export const HoverCardBody: GeckoComponent<HoverCardBodyProps, DefaultSlot>;

/* ---------------- ShareButton ---------------- */
export type ShareTarget = 'line' | 'facebook' | 'x' | 'email' | 'copy' | { id: string; label: string; href: string | ((d: { url: string; title: string; text: string }) => string); icon?: string };
export interface ShareButtonHandle {
  readonly el: HTMLButtonElement;
  readonly isOpen: boolean;
  /** native: use the device's share sheet (true / false; default: the native prop). */
  open(opts?: { native?: boolean | 'mobile' }): ShareButtonHandle;
  close(): ShareButtonHandle;
}
export interface ShareButtonProps extends OpenProps {
  /** What is shared (default: this page). */
  url?: string | (() => string);
  title?: string | (() => string);
  text?: string | (() => string);
  /** The button text ('Share'). */
  label?: string;
  /** A round icon button (the label becomes its aria-label). */
  iconOnly?: boolean;
  variant?: '' | 'primary' | 'ghost';
  size?: '' | 'sm' | 'lg';
  /** Which targets and in what order (line, facebook, x, email, copy), or your own. */
  targets?: ShareTarget[];
  /** The device's share sheet: 'mobile' (touch screens, default) | true | false (always the panel). */
  native?: boolean | 'mobile';
  align?: 'start' | 'center' | 'end';
  /** ms before "Copied" rolls back (1600). */
  reset?: number;
  words?: Partial<Record<'share' | 'title' | 'line' | 'facebook' | 'x' | 'email' | 'copy' | 'copied' | 'failed' | 'announce', string>>;
  onShare?: (target: string, sh: ShareButtonHandle) => void;
  onOpen?: (panel: HTMLElement) => void;
  onClose?: () => void;
}
/** <ShareButton :url="link" :title="bike.name" /> — template ref → ShareButtonHandle */
export const ShareButton: GeckoComponent<ShareButtonProps>;

/* ---------------- FilterBar ---------------- */
export type FilterOption = string | number | [string | number, string?] | { value: string | number; label?: string; count?: number; sub?: string };
interface FilterBase { id: string; label: string; /** Extra options for the rangeSlider / dateRange inside. */ picker?: Record<string, unknown> }
export type FilterDef =
  | (FilterBase & { type: 'options'; options: FilterOption[]; /** true (default): many may be ticked. */ multi?: boolean })
  | (FilterBase & { type: 'range'; min: number; max: number; step?: number; format?: (n: number) => string; histogram?: number[]; marks?: unknown[]; inputs?: boolean; minGap?: number })
  | (FilterBase & { type: 'search'; options: FilterOption[]; placeholder?: string })
  | (FilterBase & { type: 'dates'; min?: DateLike; max?: DateLike; minDays?: number; maxDays?: number; disabled?: unknown; locale?: string; weekStart?: number; count?: boolean })
  | (FilterBase & { type: 'toggle'; hint?: string });
/** { id: value } — options → an array (one value with multi: false), range → [lo, hi], search → the value, dates → { start, end }, toggle → true. Filters that are off are left out. */
export type FilterValue = Record<string, unknown>;
export interface FilterBarHandle {
  readonly el: HTMLElement;
  readonly value: FilterValue;
  /** The last result count (null until count() answers). */
  readonly count: number | null;
  /** From code (no @change); filters left out are cleared. */
  set(value: FilterValue): FilterBarHandle;
  /** Clear every filter (calls @change). */
  clear(): FilterBarHandle;
  open(id?: string): FilterBarHandle;
  close(): FilterBarHandle;
  /** Ask count() again now. */
  refresh(): FilterBarHandle;
  update(options: Partial<FilterBarProps>): FilterBarHandle;
  destroy(): void;
}
export interface FilterBarProps {
  modelValue?: FilterValue;
  defaultValue?: FilterValue;
  'onUpdate:modelValue'?: (value: FilterValue) => void;
  filters: FilterDef[];
  /** Filters shown as buttons on wide screens (4); the rest go under "More". */
  inline?: number;
  /** Results for these filters (asked again `delay` ms after a change); null = no count. */
  count?: (value: FilterValue) => number | null | Promise<number | null>;
  delay?: number;
  /** Removable chips under the bar (true). */
  chips?: boolean;
  locale?: string;
  words?: Partial<Record<'label' | 'filters' | 'more' | 'moreTitle' | 'clear' | 'clearAll' | 'apply' | 'show' | 'results' | 'remove' | 'search' | 'noMatch' | 'on', string | ((...a: any[]) => string)>>;
  onChange?: (value: FilterValue, fb: FilterBarHandle) => void;
  /** The "Show … results" button. */
  onApply?: (value: FilterValue, fb: FilterBarHandle) => void;
}
/** <FilterBar v-model="filters" :filters="defs" /> — template ref → FilterBarHandle */
export const FilterBar: GeckoComponent<FilterBarProps>;

/* ---------------- ReportButton · ReportDialog ---------------- */
export interface ReportResult { reason: string; details: string; files?: File[]; email?: string }
export interface ReportOptions {
  /** default: scam, photos, price, prohibited, spam, other. */
  reasons?: (string | { id: string; label?: string; hint?: string })[];
  /** What is being reported, shown on top. */
  subject?: string;
  /** Start with these filled in. */
  reason?: string | null;
  details?: string;
  /** Reasons that need a description (['other']; true = all, false = none). */
  requireDetails?: string[] | boolean;
  minLength?: number;
  maxLength?: number;
  /** Screenshots (false). */
  allowFiles?: boolean;
  maxFiles?: number;
  accept?: string;
  /** MB per file (5). */
  maxSize?: number;
  /** An optional email field (false). */
  askEmail?: boolean;
  email?: string;
  /** Send it: may return a promise; reject with a string to show your own words. */
  onSubmit?: (result: ReportResult) => unknown;
  /** ms before the thank-you closes by itself (2600; 0 = stays). */
  autoClose?: number;
  words?: { reasons?: Record<string, { label?: string; hint?: string }>; [key: string]: string | ((...a: any[]) => string) | Record<string, { label?: string; hint?: string }> | undefined };
}
export interface ReportButtonHandle {
  readonly el: HTMLButtonElement;
  readonly reported: boolean;
  /** Open the dialog: its promise. */
  open(): Promise<ReportResult | null> | null;
}
export interface ReportButtonProps extends ReportOptions {
  /** 'link' (quiet text with a flag, default) | 'button'. */
  look?: 'link' | 'button';
  /** After a sent report it turns into a disabled "Reported". */
  once?: boolean;
  onResult?: (result: ReportResult | null) => void;
}
/** <ReportButton subject="Honda Click" :on-submit="send" /> — template ref → ReportButtonHandle */
export const ReportButton: GeckoComponent<ReportButtonProps>;
export interface ReportDialogProps extends ReportOptions {
  /** v-model:open. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
  /** The dialog grows out of it (desktop). */
  anchor?: AnchorLike;
  /** Sent (the result) or closed from inside (null). */
  onResult?: (result: ReportResult | null) => void;
}
/** <ReportDialog v-model:open="reporting" :on-submit="send" /> */
export const ReportDialog: GeckoComponent<ReportDialogProps>;

/* ---------------- SplitButton ---------------- */
export type SplitItem = '-' | { label: string; section: true } | { id: string; label: string; icon?: string; danger?: boolean; kbd?: string };
export interface SplitAction { id: string; label: string; icon?: string; [key: string]: unknown }
export interface SplitButtonHandle {
  readonly el: HTMLElement;
  readonly main: HTMLButtonElement;
  /** The ▾ button. */
  readonly toggle: HTMLButtonElement;
  /** With remember: the id of the action the main half does now (null = the main one). */
  readonly value: string | null;
  readonly isOpen: boolean;
  set(id: string | null, options?: { animate?: boolean }): SplitButtonHandle;
  open(): SplitButtonHandle;
  close(): SplitButtonHandle;
}
export interface SplitButtonProps extends ModelProps<string | null>, OpenProps {
  /** The main action ('Save'). */
  label?: string;
  /** The id the main action reports (default 'main'). */
  mainId?: string;
  icon?: string;
  items?: SplitItem[];
  variant?: '' | 'primary' | 'dark' | 'ghost';
  size?: '' | 'sm' | 'lg';
  block?: boolean;
  /** The main half takes the last action picked (v-model = its id). */
  remember?: boolean;
  /** The menu lines up with the right ('end', default) or left edge. */
  align?: 'end' | 'start';
  words?: { more?: string; group?: string };
  /** The main half was pressed: the action it does now. */
  onClick?: (action: SplitAction, handle: SplitButtonHandle) => void;
  /** An action was picked from the menu. */
  onSelect?: (item: SplitAction, handle: SplitButtonHandle) => void;
  /** With remember: the main half now does another action. */
  onChange?: (id: string | null, item: SplitAction, handle: SplitButtonHandle) => void;
  onOpen?: (menu: HTMLElement, handle: SplitButtonHandle) => void;
  onClose?: (handle: SplitButtonHandle) => void;
}
/** <SplitButton label="Save" :items="more" @click="save" @select="(it) => run(it.id)" /> — template ref → SplitButtonHandle */
export const SplitButton: GeckoComponent<SplitButtonProps>;

/* ---------------- BgTask ---------------- */
export type BgTaskStatus = 'running' | 'done' | 'error' | 'closed';
export interface BgTaskHandle {
  readonly el: HTMLElement;
  readonly status: BgTaskStatus;
  /** 0–1, or null while it cannot tell. */
  readonly value: number | null;
  readonly minimized: boolean;
  /** Aborts on Cancel / close (with run). */
  readonly signal: AbortSignal | undefined;
  /** A new percent (null = a sliding stripe) and, optionally, a new line under the bar. */
  progress(value: number | null, sub?: string): BgTaskHandle;
  done(options?: { title?: string; sub?: string; action?: string; onAction?: (task: BgTaskHandle) => void; autoHide?: number }): BgTaskHandle;
  fail(message?: string): BgTaskHandle;
  minimize(focus?: boolean): BgTaskHandle;
  expand(focus?: boolean): BgTaskHandle;
  /** Close it (animated; a running job is aborted). */
  close(): BgTaskHandle;
  /** Remove it at once, no callbacks. */
  destroy(): void;
}
type BgTaskWords = Partial<Record<'region' | 'working' | 'cancel' | 'minimize' | 'close' | 'done' | 'failed' | 'failedShort' | 'retry', string>
  & Record<'show' | 'left' | 'sec' | 'min' | 'hour' | 'sayStart' | 'sayAt' | 'sayDone' | 'sayFailed', (...a: any[]) => string>>;
export interface BgTaskOptions {
  /** 'Exporting report…' */
  title?: string;
  /** The line under the bar ('12 of 40 pages'). */
  sub?: string;
  /** 0–1, or null for "can't tell" (a sliding stripe). */
  progress?: number | null;
  /** An icon name ('download'). */
  icon?: string;
  /** 'end' (bottom right) | 'start' (bottom left). */
  place?: 'end' | 'start';
  /** Start as the small pill. */
  minimized?: boolean;
  /** Open cards in one corner (3; 2 on narrow screens); older ones become pills. 0 = no limit. */
  maxCards?: number;
  /** The pill's label while it has no percent. */
  short?: string;
  /** "About 2 min left" from the speed so far (true). */
  eta?: boolean;
  /** Show Cancel while it runs (true). */
  cancel?: boolean;
  /** The button shown when done ('Open file'). */
  action?: string;
  doneTitle?: string;
  doneSub?: string;
  /** ms a finished card stays (6000; 0 = until closed). */
  autoHide?: number;
  /** Resolves → done, throws → fail(error.message); task.signal aborts on Cancel. */
  run?: (task: BgTaskHandle) => unknown;
  words?: BgTaskWords;
  onCancel?: (task: BgTaskHandle) => void;
  onAction?: (task: BgTaskHandle) => void;
  onRetry?: (task: BgTaskHandle) => void;
  onDone?: (task: BgTaskHandle) => void;
  onFail?: (message: string, task: BgTaskHandle) => void;
  onClose?: (task: BgTaskHandle) => void;
}
export interface BgTaskProps extends Omit<BgTaskOptions, 'minimized'> {
  /** 'running' (default) · 'done' → done() · 'error' → fail(error). */
  status?: 'running' | 'done' | 'error';
  /** The reason shown when status is 'error'. */
  error?: string;
  /** The pill (v-model:minimized): also set when the person minimises it or a corner gets too full. */
  minimized?: boolean;
  'onUpdate:minimized'?: (minimized: boolean) => void;
  /** Open by default; false closes it, true again starts a new card (v-model:open). */
  open?: boolean;
  /** Set to false when it closes itself (✕, Cancel, the action, auto-hide). */
  'onUpdate:open'?: (open: boolean) => void;
}
/** <BgTask title="Exporting…" :progress="p" :status="state" v-model:minimized="small" /> — renders nothing in place; template ref → BgTaskHandle */
export const BgTask: GeckoComponent<BgTaskProps>;
/** const start = useBgTask() in setup; start({ title, run }) → BgTaskHandle. Cards still open on unmount are removed. */
export function useBgTask(): (options?: BgTaskOptions) => BgTaskHandle;

export {};
