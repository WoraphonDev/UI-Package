import type * as React from 'react';
import type { HostProps, Mounted } from './core.js';

/** An element, a ref to one, or (where it says so) a CSS selector. */
export type AnchorLike = HTMLElement | React.RefObject<HTMLElement | null> | null | undefined;

export interface ModalProps {
  /** Labels: { close } is the ✕ button's accessible name (default 'Close'). */
  words?: { close?: string };
  /** Open (true) or closed (false). It opens and closes with its animation. */
  open: boolean;
  /** Called when the modal closes itself (✕, scrim, Esc): set open to false here. */
  onClose?: () => void;
  /** Called with false when it closes itself (after onClose): set open to false here. The same name as Popover's. */
  onOpenChange?: (open: boolean) => void;
  /** The heading. Text or React nodes; may change while open. */
  title?: React.ReactNode;
  /** A smaller line under the heading. Text or React nodes; may change while open. */
  sub?: React.ReactNode;
  /** '' (540px), 'sm' (420px) or 'lg' (760px). */
  size?: '' | 'sm' | 'lg';
  /** The element it zooms out of: an element or a ref to one. */
  anchor?: AnchorLike;
  /** Buttons at the bottom. */
  footer?: React.ReactNode;
  /** The body. */
  children?: React.ReactNode;
}
/** <Modal open={open} onClose={() => setOpen(false)} title="Edit">…</Modal> — zooms out of `anchor`; bottom sheet on phones. */
export function Modal(props: ModalProps): React.ReactElement | null;

export interface ReaderProps extends Omit<ModalProps, 'size' | 'footer' | 'children'> {
  /** A thin bar under the head that fills as the text is read. */
  progress?: boolean;
  /** Optional bar that stays at the bottom over a line: a link first (start side), a button last (end side). */
  footer?: React.ReactNode;
  /** The document; wrap it in <div className="gk-prose"> for article spacing. Links to #id scroll it. */
  children?: React.ReactNode;
}
/** <Reader open={open} onClose={() => setOpen(false)} title="Privacy policy" progress>…</Reader> — a long document to
    read: 800px wide, head and footer stay put while the text scrolls; a sheet up to 92% of the screen on phones. */
export function Reader(props: ReaderProps): React.ReactElement | null;

export interface DrawerProps {
  /** Labels: { close } is the ✕ button's accessible name (default 'Close'). */
  words?: { close?: string };
  /** Open (true) or closed (false). */
  open: boolean;
  /** Called when the drawer closes itself (✕, scrim, Esc, another drawer opening): set open to false here. */
  onClose?: () => void;
  /** Called with false when it closes itself (after onClose): set open to false here. The same name as Popover's. */
  onOpenChange?: (open: boolean) => void;
  /** The heading. Text or React nodes. */
  title?: React.ReactNode;
  /** A smaller line under the heading. */
  sub?: React.ReactNode;
  /** Something before the heading, e.g. an avatar. */
  head?: React.ReactNode;
  /** Which side it slides in from (phones: always a bottom sheet). Default 'right'. */
  side?: 'right' | 'left';
  /** Buttons at the bottom. */
  footer?: React.ReactNode;
  /** The body; its children drift up one by one as it lands. */
  children?: React.ReactNode;
}
/** <Drawer open={open} onClose={() => setOpen(false)} title="Somchai K.">…</Drawer> */
export function Drawer(props: DrawerProps): React.ReactElement | null;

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
/** const confirm = useConfirm(); — the same, and a dialog still open when the component unmounts is closed. */
export function useConfirm(): (options?: ConfirmOptions) => Promise<boolean>;

export interface PopoverHandle {
  open(): void;
  close(): void;
  /** True while it is open. */
  readonly isOpen: boolean;
  /** The open panel (.gk-pop), or null. */
  readonly el: HTMLElement | null;
}
export interface PopoverProps {
  /** What goes inside: React nodes, or (close) => nodes. */
  content: React.ReactNode | ((close: () => void) => React.ReactNode);
  /** Controlled: open or not. Leave it out to let a click on the trigger toggle it. */
  open?: boolean;
  /** Uncontrolled: start open. */
  defaultOpen?: boolean;
  /** Called with the new state when the trigger is clicked or it closes itself (click outside, Esc, resize). */
  onOpenChange?: (open: boolean) => void;
  /** Line it up with the trigger's start, center or end. Default 'start'. */
  align?: 'start' | 'center' | 'end';
  /** Extra class on the panel, e.g. 'pop--wide' (380px). */
  className?: string;
  /** Read out by screen readers. */
  label?: string;
  /** The trigger: one element (a button). */
  children: React.ReactElement;
}
/** <Popover content={<ShareForm />}><Button>Share</Button></Popover> — pops out of its trigger. */
export const Popover: React.ForwardRefExoticComponent<PopoverProps & React.RefAttributes<PopoverHandle>>;

/** A menu row: '-' is a line, { section } a small heading, anything else an action. */
export type MenuItem = '-' | { section: string } | {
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
};
export interface MenuHandle {
  open(): void;
  close(): void;
  readonly isOpen: boolean;
}
export interface MenuProps {
  /** The rows. */
  items: MenuItem[];
  /** Called after an action row is picked (after its run), with the item and its index in items. */
  onSelect?: (item: Exclude<MenuItem, '-' | { section: string }>, index: number) => void;
  /** Called with true when it opens and false when it closes (a pick, click outside, Esc, ref.close()). */
  onOpenChange?: (open: boolean) => void;
  /** Line it up with the trigger's start, center or end. Default 'start'. */
  align?: 'start' | 'center' | 'end';
  /** Extra class on the panel. */
  className?: string;
  /** Read out by screen readers. */
  label?: string;
  /** The trigger: one element (a button). */
  children: React.ReactElement;
}
/** <Menu items={[…]} onSelect={…}><IconButton icon="more" label="More" /></Menu> */
export const Menu: React.ForwardRefExoticComponent<MenuProps & React.RefAttributes<MenuHandle>>;

/** A context-menu row: '-' / { sep: true } a line, { section } a heading, { items } a submenu, { checked } a tick. */
export type ContextMenuItem = '-' | { sep: true } | { section: string } | {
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
};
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
export interface ContextMenuProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onSelect'> {
  /** The rows, or (event, el) => rows on every open (event is null for ref.open()). Return [] for the browser's own menu. */
  items: ContextMenuItem[] | ((event: Event | null, el: HTMLElement) => ContextMenuItem[] | null | undefined);
  /** Called after a row is picked (after its run), with the (copied) item and the element. */
  onSelect?: (item: any, el: HTMLElement) => void;
  /** Called when it opens / closes, with the element. */
  onOpen?: (el: HTMLElement) => void;
  onClose?: (el: HTMLElement) => void;
  /** Called with true when it opens and false when it closes (after onOpen / onClose). */
  onOpenChange?: (open: boolean) => void;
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
  as?: React.ElementType;
  children?: React.ReactNode;
}
/** <ContextMenu items={…}>…</ContextMenu> — right-click / long-press / Shift+F10 menu that grows from the pointer. */
export const ContextMenu: React.ForwardRefExoticComponent<ContextMenuProps & React.RefAttributes<ContextMenuHandle>>;

export interface TooltipProps {
  /** The label: text (a line break makes a second line) or React nodes. Empty = no tooltip. */
  text: React.ReactNode;
  /** 'below' (default) or 'right' (beside it, as in a collapsed sidebar). */
  side?: 'below' | 'right';
  /** Turn it off for now. */
  disabled?: boolean;
  /** The element it explains: one element. */
  children: React.ReactElement;
}
/** <Tooltip text="Edit"><IconButton icon="edit" label="Edit" /></Tooltip> — on hover / focus; hidden on phones. */
export function Tooltip(props: TooltipProps): React.ReactElement;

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
  /** Show it along the bottom of this element instead of the window. */
  mount?: AnchorLike | string;
  /** Link to your privacy policy. */
  policy?: string;
  /** Texts: label, title, text, accept, reject, settings, save, always, policy. */
  words?: Partial<Record<'label' | 'title' | 'text' | 'accept' | 'reject' | 'settings' | 'save' | 'always' | 'policy', string>>;
  /** Called after a choice, with every type → allowed, and { action: 'accept' | 'reject' | 'save', at }. */
  onChange?: (choices: CookieChoices, info: { action: 'accept' | 'reject' | 'save'; at: number }) => void;
}
/** <CookieBanner policy="/privacy" onChange={…} /> — asks once which cookies are allowed, remembers it. */
export const CookieBanner: React.ForwardRefExoticComponent<CookieBannerProps & React.RefAttributes<CookieBannerHandle>>;

export interface LoadingBarOptions {
  /** Element (or ref / selector) to run along the top of. Default: the window. */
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
/** const bar = useLoadingBar(); bar.start(); … bar.done() — removed when the component unmounts. */
export function useLoadingBar(options?: LoadingBarOptions): LoadingBarHandle;
export interface LoadingBarProps extends LoadingBarOptions {
  /** Starts the bar when it turns true, finishes it when it turns false. */
  active?: boolean;
}
/** <LoadingBar active={isPending} /> — the thin loading line along the top. */
export const LoadingBar: React.ForwardRefExoticComponent<LoadingBarProps & React.RefAttributes<LoadingBarHandle>>;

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
  /** Open (true) or closed (false). */
  open: boolean;
  /** Called when it closes itself (Esc, scrim, an item picked): set open to false here. */
  onClose?: () => void;
  /** Called with false when it closes itself (after onClose): set open to false here. The same name as Popover's. */
  onOpenChange?: (open: boolean) => void;
  /** Called after an item is picked (after its run). */
  onSelect?: (item: PaletteItem) => void;
  /** (q) → groups, called on every key with the trimmed, lowercased text ('' at first). */
  search: (query: string) => PaletteGroup[];
  /** Text in the empty field. Default 'Search…'. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyTitle?: string;
  emptyBody?: string;
}
/** <CommandPalette open={open} onClose={…} search={(q) => groups} /> — the ⌘K search window. */
export function CommandPalette(props: CommandPaletteProps): null;

export interface TourStep {
  /** What to point at: a ref, an element or a selector. Not on the page → skipped. Left out → bubble in the middle. */
  target?: string | HTMLElement | React.RefObject<HTMLElement | null> | null;
  /** Heading of the bubble. */
  title?: string;
  /** Text of the bubble. */
  text?: string;
  /** React nodes instead of text. */
  content?: React.ReactNode;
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
  /** Running (true) or not. Setting it to false ends the tour without calling onEnd. */
  open?: boolean;
  /** The step it opens on. Default 0. */
  start?: number;
  /** After each step is shown. */
  onStep?: (index: number, step: TourStep) => void;
  /** When it ends by itself: finished = true when Done was pressed on the last step. Set open to false here. */
  onEnd?: (finished: boolean) => void;
  /** Called with false when it ends by itself (after onEnd). The same name as Popover's. */
  onOpenChange?: (open: boolean) => void;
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
/** <Tour open={touring} onEnd={() => setTouring(false)} steps={[…]} /> — spotlight walk-through. */
export const Tour: React.ForwardRefExoticComponent<TourProps & React.RefAttributes<TourHandle>>;

export interface LightboxImage {
  /** The big image. */
  src: string;
  alt?: string;
  caption?: string;
  /** Its size, if known (sharper opening animation). */
  w?: number;
  h?: number;
  /** The thumbnail it grows out of: an element, a ref or a selector. */
  from?: string | AnchorLike;
}
export interface LightboxProps {
  /** Image addresses or image objects. */
  items: Array<string | LightboxImage>;
  /** Open (true) or closed (false). */
  open: boolean;
  /** The image shown; changing it while open moves there. Default 0. */
  index?: number;
  /** Called when it closes itself (✕, Esc, drag down, a tap outside), with the last index: set open to false here. */
  onClose?: (index: number) => void;
  /** Called with false when it closes itself (after onClose): set open to false here. The same name as Popover's. */
  onOpenChange?: (open: boolean) => void;
  /** Called when another image comes on screen. */
  onChange?: (index: number) => void;
  /** Double-tap zoom. Default 2.5. */
  zoom?: number;
  /** The most a pinch may reach. Default 4. */
  maxZoom?: number;
  /** Texts: label, close, prev, next, zoomIn, zoomOut, count(i, n), image(i, n, caption). */
  words?: Record<string, string | ((...a: any[]) => string)>;
}
/** <Lightbox open={i >= 0} index={i} items={…} onClose={() => setI(-1)} /> — full-screen images. */
export function Lightbox(props: LightboxProps): null;

export interface LightboxGalleryProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Which elements open it. Default '[data-lightbox]'. */
  selector?: string;
  zoom?: number;
  maxZoom?: number;
  words?: LightboxProps['words'];
  onChange?: (index: number) => void;
  onClose?: (index: number) => void;
  /** Called with true on the click that opens it and false once it closed (after onClose). */
  onOpenChange?: (open: boolean) => void;
  /** The wrapper element. Default 'div'. */
  as?: React.ElementType;
  children?: React.ReactNode;
}
/** <LightboxGallery>…<a href="big.jpg" data-lightbox="bikes"><img …/></a>…</LightboxGallery> */
export const LightboxGallery: React.ForwardRefExoticComponent<LightboxGalleryProps & React.RefAttributes<HTMLElement>>;

/* ---------- HoverCard ---------- */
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
export interface HoverCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'content'> {
  /** What the card shows (e.g. <HoverCardBody … />). */
  content: React.ReactNode;
  /** The trigger's element ('span'). */
  as?: React.ElementType;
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
  className?: string;
  onOpen?: () => void;
  onClose?: () => void;
  /** Called with true when it opens and false when it closes (after onOpen / onClose). */
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}
/** <HoverCard content={<HoverCardBody title="Pim" />}><a href="/pim">Pim</a></HoverCard> */
export const HoverCard: React.ForwardRefExoticComponent<HoverCardProps & React.RefAttributes<HoverCardHandle>>;
/** The ready-made card layout: avatar, name, a line, text and label / value rows. */
export function HoverCardBody(props: HoverCardBodyProps & { children?: React.ReactNode }): React.ReactElement;

/* ---------- ShareButton ---------- */
export interface ShareTarget { id: string; label?: string; href?: string | ((d: { url: string; title: string; text: string }) => string); /** An <svg> string. */ icon?: string }
export interface ShareButtonHandle {
  open(x?: { native?: boolean | 'mobile' }): void;
  close(): void;
  readonly isOpen: boolean;
  readonly el: HTMLButtonElement | null;
}
export interface ShareButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  /** What is shared (default: the page). A string or () => string. */
  url?: string | (() => string);
  title?: string | (() => string);
  text?: string | (() => string);
  /** Order and choice (default ['line', 'facebook', 'x', 'email', 'copy']), or your own targets. */
  targets?: (string | ShareTarget)[];
  /** The device's share sheet: 'mobile' (default: touch screens that have it) | true | false (always the panel). */
  native?: 'mobile' | boolean;
  align?: 'start' | 'center' | 'end';
  /** ms before "Copied" rolls back (1600). */
  reset?: number;
  words?: Partial<Record<'share' | 'title' | 'line' | 'facebook' | 'x' | 'email' | 'copy' | 'copied' | 'failed' | 'announce', string>>;
  /** The button's text (default words.share); with iconOnly its aria-label. */
  label?: string;
  iconOnly?: boolean;
  variant?: '' | 'primary' | 'ghost';
  size?: '' | 'sm' | 'lg';
  /** 'line' | 'facebook' | 'x' | 'email' | 'copy' | 'native' | your id. */
  onShare?: (target: string, sh: ShareButtonHandle) => void;
  onOpen?: (panel: HTMLElement) => void;
  onClose?: () => void;
  /** Called with true when it opens and false when it closes (after onOpen / onClose). */
  onOpenChange?: (open: boolean) => void;
  /** Your own content instead of the label (the share glyph stays in front). */
  children?: React.ReactNode;
}
/** <ShareButton url={link} title={bike.name} /> — the phone's share sheet, or a panel with LINE, Facebook, X, email and Copy link. */
export const ShareButton: React.ForwardRefExoticComponent<ShareButtonProps & React.RefAttributes<ShareButtonHandle>>;

/* ---------- FilterBar ---------- */
export type FilterOption = string | number | [string | number, string?] | { value: string | number; label?: string; count?: number; sub?: string };
interface FilterBase { id: string; label: string; /** Extra options for the RangeSlider / DateRange inside. */ picker?: Record<string, unknown> }
export type FilterDef = FilterBase & (
  | { type: 'options'; options: FilterOption[]; /** Several at once (default true). */ multi?: boolean }
  | { type: 'range'; min: number; max: number; step?: number; format?: (n: number) => string; histogram?: number[]; marks?: unknown; inputs?: boolean; minGap?: number }
  | { type: 'search'; options: FilterOption[]; placeholder?: string }
  | { type: 'dates'; min?: string; max?: string; minDays?: number; maxDays?: number; disabled?: unknown; locale?: string; weekStart?: number; count?: boolean }
  | { type: 'toggle'; hint?: string }
);
/** { [filterId]: value }: options → an array (or one value with multi: false), range → [lo, hi], search → the value,
    dates → { start, end }, toggle → true. Inactive filters are left out. */
export type FilterValue = Record<string, unknown>;
export interface FilterBarHandle {
  readonly value: FilterValue;
  /** The last result count (null until count() answers). */
  readonly count: number | null;
  /** From code (no onChange); filters left out are cleared. */
  set(value: FilterValue): FilterBarHandle;
  /** Clear every filter (calls onChange). */
  clear(): FilterBarHandle;
  open(id?: string): FilterBarHandle;
  close(): FilterBarHandle;
  /** Ask count() again now. */
  refresh(): FilterBarHandle;
  update(options: Partial<FilterBarProps>): FilterBarHandle;
  destroy(): void;
}
export interface FilterBarProps {
  filters: FilterDef[];
  /** The chosen filters (controlled; applied in place). */
  value?: FilterValue;
  defaultValue?: FilterValue;
  /** Filters shown as buttons on wide screens (4); the rest go under "More". */
  inline?: number;
  /** Results for these filters (asked again `delay` ms after a change). */
  count?: (value: FilterValue) => number | null | Promise<number | null>;
  delay?: number;
  /** Removable chips under the bar (default true). */
  chips?: boolean;
  locale?: string;
  words?: Partial<Record<string, string | ((...a: any[]) => string)>>;
  onChange?: (value: FilterValue, fb: FilterBarHandle) => void;
  /** The "Show … results" button. */
  onApply?: (value: FilterValue, fb: FilterBarHandle) => void;
}
/** <FilterBar filters={filters} value={value} onChange={setValue} /> — filter buttons with panels, chips and a rolling count. */
export const FilterBar: React.ForwardRefExoticComponent<FilterBarProps & HostProps & React.RefAttributes<Mounted<FilterBarHandle>>>;

/* ---------- report ---------- */
export interface ReportReason { id: string; label?: string; hint?: string }
export interface ReportData { reason: string; details: string; files?: File[]; email?: string }
export interface ReportDialogOptions {
  /** Default: scam, photos, price, prohibited, spam, other. */
  reasons?: (string | ReportReason)[] | null;
  /** What is reported, shown on top ('Honda Click 125 · Chiang Mai'). */
  subject?: string;
  /** Start with these filled in. */
  reason?: string | null;
  details?: string;
  /** Reasons that need a description (default ['other']; true = all, false = none). */
  requireDetails?: string[] | boolean;
  minLength?: number;
  maxLength?: number;
  /** Screenshots (data.files). */
  allowFiles?: boolean;
  maxFiles?: number;
  accept?: string;
  /** MB each. */
  maxSize?: number;
  /** Ask for an email (data.email). */
  askEmail?: boolean;
  email?: string;
  /** Send it; a rejected promise shows words.failed (reject with a string to show your own words). */
  onSubmit?: (data: ReportData) => unknown;
  /** ms the thank-you stays before it closes (2600; 0 = until Close). */
  autoClose?: number;
  words?: Record<string, unknown>;
}
export interface ReportButtonHandle {
  readonly reported: boolean;
  /** Open the dialog: its promise of the data, or null. */
  open(): Promise<ReportData | null> | null;
  destroy(): void;
}
export interface ReportButtonProps extends ReportDialogOptions {
  /** 'link' (quiet text with a flag; default) | 'button'. */
  look?: 'link' | 'button';
  /** After a sent report it turns into a disabled "Reported". */
  once?: boolean;
  /** What the dialog gave back (null when closed). */
  onResult?: (result: ReportData | null) => void;
  /** Called with true when its dialog opens and false once it is closed (after onResult). */
  onOpenChange?: (open: boolean) => void;
}
/** <ReportButton subject={bike.name} onSubmit={send} /> — a "Report listing" link that opens the report dialog. */
export const ReportButton: React.ForwardRefExoticComponent<ReportButtonProps & HostProps & React.RefAttributes<Mounted<ReportButtonHandle>>>;
export interface ReportDialogProps extends ReportDialogOptions {
  /** Opens when it turns true; turning it false closes it (a sent report's thank-you is left to finish). */
  open: boolean;
  /** Called with false once the dialog is done (sent or closed): set open to false here. */
  onOpenChange?: (open: boolean) => void;
  /** The data once sent, or null when closed without sending. */
  onResult?: (result: ReportData | null) => void;
  /** The dialog grows out of it (desktop). */
  anchor?: AnchorLike;
}
/** <ReportDialog open={open} onOpenChange={setOpen} onSubmit={send} /> — the two-step report dialog, opened by state. */
export function ReportDialog(props: ReportDialogProps): null;

/* ---------- SplitButton ---------- */
export type SplitItem = '-' | { label: string; section: true } | { id: string; label: string; icon?: string; danger?: boolean; kbd?: string };
export interface SplitAction { id: string; label: string; icon?: string; [key: string]: unknown }
export interface SplitHandle {
  readonly el: HTMLElement;
  /** The main half's button. */
  readonly main: HTMLButtonElement;
  /** The ▾ button. */
  readonly toggle: HTMLButtonElement;
  /** With remember: the id of the action the main half does now (null = the main one). */
  readonly value: string | null;
  readonly isOpen: boolean;
  /** Make the main half do this action (with remember; null = the main one). No onChange. */
  set(id: string | null, options?: { animate?: boolean }): SplitHandle;
  open(): SplitHandle;
  close(): SplitHandle;
}
export interface SplitButtonProps {
  /** The main action ('Save'). */
  label: string;
  /** The main action's id, given back to onClick (default 'main'). */
  actionId?: string;
  /** An icon before the label. */
  icon?: string;
  /** The menu: actions, '-' lines and { label, section: true } headings. */
  items: SplitItem[];
  /** The main half takes the label (and icon) of the last action picked from the menu. */
  remember?: boolean;
  /** Controlled (with remember): the id of the action the main half does (null = the main one). */
  value?: string | null;
  /** Uncontrolled: the remembered action at the start. */
  defaultValue?: string | null;
  /** The menu lines up with the right ('end', default) or left ('start') edge. */
  align?: 'end' | 'start';
  variant?: '' | 'primary' | 'dark' | 'ghost';
  size?: '' | 'sm' | 'lg';
  block?: boolean;
  /** more: the ▾'s name ("More actions"); group: the group's name (default the label). */
  words?: { more?: string; group?: string };
  /** The main half was pressed: the action it does now. */
  onClick?: (action: SplitAction, handle: Mounted<SplitHandle>) => void;
  /** An action was picked from the menu. */
  onSelect?: (item: SplitAction, handle: Mounted<SplitHandle>) => void;
  /** With remember: the main half now does another action (null = the main one). */
  onChange?: (id: string | null, item: SplitAction, handle: Mounted<SplitHandle>) => void;
  onOpen?: (menu: HTMLElement, handle: Mounted<SplitHandle>) => void;
  onClose?: (handle: Mounted<SplitHandle>) => void;
  /** Called with true when it opens and false when it closes (after onOpen / onClose). */
  onOpenChange?: (open: boolean) => void;
  className?: string;
  cls?: string;
  id?: string;
  title?: string;
  [attr: `aria-${string}`]: string | number | boolean | undefined;
  [attr: `data-${string}`]: string | number | boolean | undefined;
}
/** <SplitButton label="Save" items={[{ id: 'draft', label: 'Save as draft' }]} onClick={save} onSelect={(it) => save(it.id)} /> */
export const SplitButton: React.ForwardRefExoticComponent<SplitButtonProps & React.RefAttributes<Mounted<SplitHandle>>>;

/* ---------- background task ---------- */
export type BgTaskStatus = 'running' | 'done' | 'error' | 'closed';
export interface BgTaskHandle {
  readonly status: BgTaskStatus;
  /** 0…1, or null while it can't tell. */
  readonly value: number | null;
  readonly minimized: boolean;
  /** Aborts on Cancel / close (with `run`). */
  readonly signal: AbortSignal | undefined;
  readonly el: HTMLElement;
  /** How far it is (null = the sliding "can't tell" stripe) and the line under the bar. */
  progress(n: number | null, sub?: string): BgTaskHandle;
  /** Finished: a drawn tick, "Done", an optional action button; hides by itself after autoHide. */
  done(options?: { title?: string; sub?: string; action?: string; onAction?: (task: BgTaskHandle) => void; autoHide?: number }): BgTaskHandle;
  /** Failed: red, the message, Retry (with run or onRetry). */
  fail(message?: string): BgTaskHandle;
  minimize(focus?: boolean): BgTaskHandle;
  expand(focus?: boolean): BgTaskHandle;
  /** Animated away (aborts a running job); calls onClose. */
  close(): BgTaskHandle;
  /** Removed at once, no callbacks. */
  destroy(): void;
}
export interface BgTaskOptions {
  /** 'Exporting report…' */
  title?: string;
  /** The line under the bar ('12 of 40 pages'). */
  sub?: string;
  /** 0…1, or null for "can't tell" (default). */
  progress?: number | null;
  /** An icon name (default 'download'). */
  icon?: string;
  /** Corner: 'end' (default) | 'start'. */
  place?: 'end' | 'start';
  /** Start as the small pill. */
  minimized?: boolean;
  /** Open cards per corner before the oldest shrink to pills (3; 2 on phones; 0 = no limit). */
  maxCards?: number;
  /** The pill's label while it can't tell. */
  short?: string;
  /** Show the time left, worked out from the speed (default true). */
  eta?: boolean;
  /** Show Cancel while it runs (default true). */
  cancel?: boolean;
  /** The button shown when done ('Open file'). */
  action?: string;
  doneTitle?: string;
  doneSub?: string;
  /** ms a finished card stays (6000; 0 = until closed); waits while hovered or focused. */
  autoHide?: number;
  /** Resolves → done, throws → fail(message); task.signal aborts on Cancel. */
  run?: (task: BgTaskHandle) => unknown;
  words?: Partial<Record<string, string | ((...a: any[]) => string)>>;
  onCancel?: (task: BgTaskHandle) => void;
  onAction?: (task: BgTaskHandle) => void;
  onRetry?: (task: BgTaskHandle) => void;
  onDone?: (task: BgTaskHandle) => void;
  onFail?: (message: string, task: BgTaskHandle) => void;
  /** It went away (closed, cancelled, the action, or hidden by itself). */
  onClose?: (task: BgTaskHandle) => void;
}
/** const start = useBgTask(); start({ title, run }) → the task. Cards still open when the component unmounts are closed. */
export function useBgTask(): (options?: BgTaskOptions) => BgTaskHandle;
export interface BgTaskProps extends Omit<BgTaskOptions, 'minimized'> {
  /** 'running' (default) | 'done' | 'error' finishes it; back to 'running' starts a new card. */
  status?: 'running' | 'done' | 'error';
  /** The message when status is 'error'. */
  error?: string;
  /** Small pill (controlled, with onMinimizedChange). */
  minimized?: boolean;
  defaultMinimized?: boolean;
  /** The card was minimised or opened again (its button, the pill, or another card making room). */
  onMinimizedChange?: (minimized: boolean, task: BgTaskHandle) => void;
}
/** <BgTask title="Exporting…" progress={p} /> — a card in the corner for a long job; opens on mount. */
export const BgTask: React.ForwardRefExoticComponent<BgTaskProps & React.RefAttributes<BgTaskHandle>>;

export {};
