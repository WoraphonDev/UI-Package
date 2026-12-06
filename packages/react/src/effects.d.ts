import type * as React from 'react';
import type { IconLike } from './core.js';
import type { ButtonProps } from './basics.js';

type ButtonAttrs = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;
/** The look of a .gk-btn (same as <Button>): variant, size, icon, block. */
interface BtnLook {
  /** primary · dark · danger · ghost … (btn--variant). */
  variant?: string;
  /** sm · lg (btn--size). */
  size?: string;
  /** Full width. */
  block?: boolean;
}

/* ------------------------------------------------------------------ indicator */

export interface IndicatorOptions {
  /** Which element in the pill's parent is the active one. Default: [aria-current], [aria-selected="true"], [aria-pressed="true"], .gk-is-active. */
  selector?: string;
  /** Corner radius of the pill in px (13; 99 = round ends). */
  radius?: number;
  /** An underline instead of a pill (full height cut off; style its height with CSS). */
  line?: boolean;
  /** Seconds for the leading edge (0.36). */
  lead?: number;
  /** Seconds for the trailing edge (0.55). */
  trail?: number;
  /** Seconds for the other two edges (0.45). */
  cross?: number;
}
/** const pill = useIndicator(current, { radius: 99 }) — put ref={pill} on a <span> inside the menu; it stretches to the active item when `current` changes. */
export function useIndicator<E extends HTMLElement = HTMLSpanElement>(active: unknown, options?: IndicatorOptions): React.MutableRefObject<E | null>;

export interface IndicatorProps extends IndicatorOptions, React.HTMLAttributes<HTMLElement> {
  /** The element to render (div). */
  as?: React.ElementType;
  /** Anything that changes when the active item changes (the current page, tab id…). */
  active?: unknown;
  /** Class of the pill (then the default accent background is left off). */
  pillClassName?: string;
  /** Inline style of the pill. */
  pillStyle?: React.CSSProperties;
}
/** <Indicator as="nav" active={page} radius={99}>…items with aria-current…</Indicator> — a stretchy pill that follows the active child. */
export const Indicator: React.ForwardRefExoticComponent<IndicatorProps & React.RefAttributes<HTMLElement>>;

/* ------------------------------------------------------------------ page swap */

export interface SwapTiming {
  /** Seconds the old page takes to leave (0.18). */
  out?: number;
  /** Seconds the new page takes to slide in (0.7). */
  in?: number;
  /** Pixels the old page steps back (16). */
  shift?: number;
  /** Pixels the new page slides in from (26). */
  enter?: number;
}
export interface PageSwapProps extends Omit<React.HTMLAttributes<HTMLElement>, 'dir'> {
  as?: React.ElementType;
  /** The page's identity (route, tab id). When it changes, the old page leaves and the new children slide in. */
  swapKey: React.Key;
  /** 1 = forward (new page from the right), -1 = back (from the left). */
  dir?: 1 | -1 | number;
  /** Blocks that fade and drop on the way out (.gk-card, .gk-kpi, .lane, [data-swap]). */
  leave?: string;
  /** Header parts that lift away (.gk-phead, .gk-tabs, .gk-toolbar, .gk-chips). */
  head?: string;
  /** Timing for this swap only (default: the shared swapTiming). */
  timing?: SwapTiming;
  /** Called right after the new page is in (e.g. to rise its cards). */
  onSwap?: (view: HTMLElement) => void;
}
/** <PageSwap swapKey={pathname} dir={1}>{page}</PageSwap> — page transition between children keyed by a route or value. */
export const PageSwap: React.ForwardRefExoticComponent<PageSwapProps & React.RefAttributes<HTMLElement>>;

/* ------------------------------------------------------------------ feedback */

/** An element, a ref to one, or an event (its currentTarget). Left out: the hook's own ref. */
export type FeedbackTarget = Element | React.RefObject<Element | null> | { currentTarget: EventTarget | null } | null | undefined;
export interface Feedback<E extends HTMLElement = HTMLElement> {
  /** Put it on the element the feedback plays on. */
  ref: React.MutableRefObject<E | null>;
  /** Spring the icon inside (or the element) back from 70%: every press. */
  pop: (target?: FeedbackTarget) => unknown;
  /** A quick side-to-side “no”: wrong input, limit reached. */
  shake: (target?: FeedbackTarget) => unknown;
  /** A bell-style swing from the top: new notification. */
  wiggle: (target?: FeedbackTarget) => unknown;
  /** A value just changed: a small bounce and the accent colour. */
  flash: (target?: FeedbackTarget) => void;
  /** Tint green (up = true) or red (false) for a moment; CSS only, so it also runs with reduced motion. */
  tick: (up: boolean, target?: FeedbackTarget) => void;
}
/** const fb = useFeedback(); <form ref={fb.ref}> … fb.shake() — pop / shake / wiggle / flash / tick, cleaned up on unmount. */
export function useFeedback<E extends HTMLElement = HTMLElement>(): Feedback<E>;
/** const ref = useFlash(total) — the element bounces and lights up each time the value changes. */
export function useFlash<E extends HTMLElement = HTMLElement>(value: unknown): React.MutableRefObject<E | null>;
/** const ref = useTick(qty) — tints green when the number goes up, red when it goes down. */
export function useTick<E extends HTMLElement = HTMLElement>(value: number): React.MutableRefObject<E | null>;

/* ------------------------------------------------------------------ confetti */

export interface ConfettiOptions {
  /** Pieces of paper (120, at most 600). */
  count?: number;
  /** Width of the burst in degrees (100). */
  spread?: number;
  /** Which way it shoots: 90 = up, 45 = up and right, 135 = up and left. */
  angle?: number;
  /** How hard it shoots (1). */
  velocity?: number;
  /** Colours ('#…' or 'var(--token)'); default: the accent and theme hues. */
  colors?: string[];
  /** Shapes picked at random for each piece. */
  shapes?: Array<'rect' | 'circle' | 'strip' | 'star'>;
  /** How fast it falls (1; 0.5 floats, 2 drops). */
  gravity?: number;
  /** Seconds a piece lives at most (3). */
  duration?: number;
  zIndex?: number;
  /** With reduced motion: a few sparkles at the origin, or nothing. */
  reduced?: 'sparkle' | 'none';
}
/** Where a burst starts: an element, a selector, or a point in viewport pixels. */
export type ConfettiOrigin = Element | string | { x: number; y: number } | null | undefined;
/** A burst: resolves when the last piece is gone; stop() clears it now. */
export type ConfettiBurst = Promise<void> & { stop(): void };
/** confetti(origin, options) from @gecko-ui-kit/motion; confetti.clear() stops every burst. */
export const confetti: ((origin?: ConfettiOrigin, options?: ConfettiOptions) => ConfettiBurst) & { clear(): void };
/** const fire = useConfetti({ count: 150 }); fire(event) — bursts from an element, ref, event or point; stopped on unmount. */
export function useConfetti(options?: ConfettiOptions): (origin?: ConfettiOrigin | FeedbackTarget, options?: ConfettiOptions) => ConfettiBurst;

export interface ConfettiButtonProps extends ButtonProps, ConfettiOptions {
  /** Called when the last piece has landed. */
  onDone?: () => void;
}
/** <ConfettiButton variant="primary" icon="sparkle">Celebrate</ConfettiButton> — a Button that bursts confetti from itself on click. */
export const ConfettiButton: React.ForwardRefExoticComponent<ConfettiButtonProps & React.RefAttributes<HTMLButtonElement>>;

/* ------------------------------------------------------------------ sortable */

export interface ReorderInfo<T> {
  /** The item that moved. */
  item: T;
  /** Its index in its old list (-1 when this list received it from another). */
  from: number;
  /** Its index in its new list (-1 when this list gave it away). */
  to: number;
  /** The list it came from (before the move). */
  fromList: T[];
  /** The list it went to (after the move). */
  toList: T[];
}
export interface SortableProps<T> extends Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'defaultValue'> {
  /** The items in order (controlled: update them in onReorder). */
  items?: T[];
  /** Starting items (uncontrolled: the list keeps its own order). */
  defaultItems?: T[];
  /** A stable key for each item (item.id, or the item itself). */
  getKey?: (item: T) => React.Key;
  /** Draws one item (it is wrapped in an element that can be dragged). */
  renderItem?: (item: T, index: number) => React.ReactNode;
  /** The new order of THIS list after a drop. */
  onReorder?: (next: T[], info: ReorderInfo<T>) => void;
  /** A press on an item without moving it. */
  onItemClick?: (item: T) => void;
  /** Lists with the same group can pass items to each other (a kanban board's lanes). */
  group?: string;
  /** The list element (div; ul gives li items). */
  as?: React.ElementType;
  /** The element around each item (div, or li inside ul/ol). */
  itemAs?: React.ElementType;
  /** Class of the element around each item. */
  itemClassName?: string;
  /** How an item looks in your hand: { scale: 1.04, rotation: 1.5 }. */
  lift?: { scale?: number; rotation?: number; [prop: string]: unknown };
  /** Squash like it landed (true) or a soft settle (false). */
  squash?: boolean;
  /** Degrees it tilts as it lands (3). */
  rotate?: number;
  /** Only start a drag from inside this selector (a grip icon). */
  handle?: string;
  /** Drawn before the items, inside the drop zone (a lane title). */
  children?: React.ReactNode;
}
/** <Sortable items={tasks} getKey={(t) => t.id} onReorder={setTasks} renderItem={(t) => <Card task={t} />} /> — drag to reorder; React keeps the order. */
export function Sortable<T>(props: SortableProps<T> & React.RefAttributes<HTMLElement>): React.ReactElement;

/* ------------------------------------------------------------------ theme */

export type Theme = 'light' | 'dark';
export interface ThemeOptions {
  /** localStorage key the choice is saved under ('gecko:theme'; '' = don't save). */
  storageKey?: string;
  /** Reveal length in ms (450). */
  duration?: number;
  /** Reveal easing (CSS). */
  easing?: string;
}
/** const [theme, setTheme] = useTheme() — 'light' on the server, the real theme in the browser; setTheme('dark', event) reveals it from that element. */
export function useTheme(options?: ThemeOptions): [Theme, (next: Theme | ((current: Theme) => Theme), from?: FeedbackTarget) => Promise<void>];

export interface ThemeToggleProps extends ThemeOptions, Omit<ButtonAttrs, 'onChange'> {
  /** Accessible name ('Switch theme'). */
  label?: string;
  /** sm (iconbtn--sm). */
  size?: string;
  /** The theme it switched to. */
  onChange?: (theme: Theme) => void;
}
/** <ThemeToggle /> — a round moon / sun button that switches light ↔ dark with a circular reveal. */
export const ThemeToggle: React.ForwardRefExoticComponent<ThemeToggleProps & React.RefAttributes<HTMLButtonElement>>;

/* ------------------------------------------------------------------ send / delete / download / hold */

export interface SendButtonProps extends ButtonAttrs, BtnLook {
  /** The label (Send). */
  children?: React.ReactNode;
  /** The plane icon ('send'). */
  icon?: IconLike;
  /** Controlled: true flies it off, false brings it back. Left out, a click plays it. */
  sent?: boolean;
  /** Text after sending (Sent). */
  done?: string;
  /** Flight path. */
  path?: 'up' | 'straight' | 'loop';
  /** Dotted trail behind the plane. */
  trail?: boolean;
  /** Seconds before it comes back by itself (2.4; 0 = stays). Not used with `sent`. */
  back?: number;
  /** Seconds of the flight. */
  duration?: number;
  /** Called when "Sent" has rolled in. */
  onDone?: (button: HTMLButtonElement) => void;
}
/** <SendButton variant="primary" onClick={send}>Send</SendButton> — the plane flies off and "Sent" rolls in. */
export const SendButton: React.ForwardRefExoticComponent<SendButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface DeleteButtonProps extends ButtonAttrs, BtnLook {
  /** The label the bin eats (Delete). Text only. */
  children?: string;
  /** Controlled: true eats the label, false brings it back. Left out, a click plays it. */
  deleted?: boolean;
  /** Text afterwards (Deleted). */
  done?: string;
  /** Which letter jumps first: the one next to the bin, or the last. */
  order?: 'first' | 'last';
  /** The bin chews after the lid shuts. */
  chew?: boolean;
  /** Seconds before the word comes back (2.4; 0 = stays). Not used with `deleted`. */
  back?: number;
  /** Called when "Deleted" is in (remove the row here). */
  onDone?: (button: HTMLButtonElement) => void;
}
/** <DeleteButton variant="danger" onDone={remove}>Delete</DeleteButton> — the bin eats its own label. */
export const DeleteButton: React.ForwardRefExoticComponent<DeleteButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface DownloadButtonProps extends ButtonAttrs, BtnLook {
  /** The label (Download). Text only. */
  children?: string;
  /** 0–1 fills the outline; null = size unknown (a segment chases round); undefined = not started. */
  progress?: number | null;
  /** 'idle' | 'loading' | 'done' | 'failed'. Default: 'loading' once progress is given, else 'idle'. */
  state?: 'idle' | 'loading' | 'done' | 'failed';
  /** The label while loading, from the progress (default: '40%'). */
  label?: (progress: number) => string;
  /** The label while the size is unknown (Preparing…). */
  wait?: string;
  /** The label when done (Done). */
  done?: string;
  /** The label when failed (Try again). */
  fail?: string;
  /** Seconds after done before it resets by itself (0 = stays). */
  back?: number;
  /** Outline thickness in px (2.5). */
  width?: number;
}
/** <DownloadButton progress={0.4}>Download</DownloadButton> — the button's own outline is the progress bar. */
export const DownloadButton: React.ForwardRefExoticComponent<DownloadButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface HoldButtonProps extends ButtonAttrs, BtnLook {
  /** The label (with look="ring": the accessible name). Text only. */
  children?: string;
  /** The icon ('trash'); it turns into a tick when confirmed. */
  icon?: IconLike;
  /** Seconds to hold (1.2). */
  duration?: number;
  /** Colour floods the button, or a circle fills round a round icon button. */
  look?: 'fill' | 'ring';
  /** Colour of the fill. */
  tone?: 'bad' | 'accent' | 'good' | 'warn';
  /** Shown for a moment after letting go too early (Hold to confirm; '' = none). */
  hint?: string;
  /** The label afterwards (Done). */
  done?: string;
  /** Seconds until it resets by itself (0 = stays done). */
  back?: number;
  /** Small buzzes on phones. */
  haptic?: boolean;
  /** Controlled: true confirms it now, false (after true) resets it. */
  confirmed?: boolean;
  /** Held to the end: do the action here. */
  onConfirm?: (button: HTMLButtonElement, handle: unknown) => void;
  /** Let go too early (progress 0–1). */
  onCancel?: (button: HTMLButtonElement, handle: unknown, progress: number) => void;
}
/** <HoldButton tone="bad" onConfirm={remove}>Delete bike</HoldButton> — press and hold to confirm. */
export const HoldButton: React.ForwardRefExoticComponent<HoldButtonProps & React.RefAttributes<HTMLButtonElement>>;

/* ------------------------------------------------------------------ search */

export interface ExpandSearchProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onChange' | 'defaultValue' | 'onSubmit'> {
  /** The hint that types itself in (Search…). */
  placeholder?: string;
  /** Accessible name of the button and field (Search). */
  label?: string;
  /** Accessible name of the × (Close search). */
  closeLabel?: string;
  /** The field's name (q). */
  name?: string;
  /** Look when closed. */
  look?: 'outline' | 'quiet';
  size?: 'md' | 'sm';
  /** Open width: px, or any CSS width such as '100%' (260). */
  width?: number | string;
  /** The hint types itself in (true). */
  typing?: boolean;
  /** Close when focus leaves an empty field (true). */
  autoClose?: boolean;
  /** A key that opens it from anywhere on the page, e.g. '/' (the vanilla `key` option). */
  shortcut?: string;
  /** The text (controlled). */
  value?: string;
  /** The starting text (uncontrolled). */
  defaultValue?: string;
  /** Every change of the text (typing, clearing). */
  onChange?: (value: string) => void;
  /** Enter, or a click on the magnifier with text in it. */
  onSearch?: (value: string) => void;
  /** Open (controlled). */
  open?: boolean;
  /** Start open. */
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}
/** <ExpandSearch placeholder="Search bikes…" onChange={setQ} /> — a magnifier that stretches into a search field. */
export const ExpandSearch: React.ForwardRefExoticComponent<ExpandSearchProps & React.RefAttributes<HTMLFormElement>>;

/* ------------------------------------------------------------------ liquid tabs */

export interface LiquidItem {
  label: React.ReactNode;
  /** An icon name or any React node. */
  icon?: IconLike;
  /** Makes the tab a link. */
  href?: string;
}
export interface LiquidTabsProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange' | 'defaultValue'> {
  items: LiquidItem[];
  /** The active index (controlled). */
  value?: number;
  /** The starting index (0). */
  defaultValue?: number;
  /** A tab was picked (click or arrow keys). */
  onChange?: (index: number, tab: HTMLElement) => void;
  /** 'dip': the bubble sinks, runs along the bar and swells up; 'glide': it slides across. */
  mode?: 'dip' | 'glide';
  /** Droplets splash (true). */
  splash?: boolean;
  /** Accessible name of the nav (Main). */
  label?: string;
  /** Show labels (false: icons only, labels stay for screen readers). */
  labels?: boolean;
  /** Melt the shapes together (false: plain shapes). */
  goo?: boolean;
  /** Component for items with href (Next.js Link). */
  linkAs?: React.ElementType;
}
/** <LiquidTabs items={[…]} value={tab} onChange={setTab} /> — a tab bar where a liquid bubble moves to the active tab. */
export const LiquidTabs: React.ForwardRefExoticComponent<LiquidTabsProps & React.RefAttributes<HTMLElement>>;

/* ------------------------------------------------------------------ burger */

export interface BurgerProps extends Omit<ButtonAttrs, 'onToggle'> {
  /** Open (controlled). */
  open?: boolean;
  /** Start open (uncontrolled). */
  defaultOpen?: boolean;
  /** A click or Escape asks for this state. */
  onToggle?: (open: boolean, button: HTMLButtonElement | null) => void;
  /** The button's label: { open: 'Open menu', close: 'Close menu' }. */
  words?: { open?: string; close?: string };
  /** Seconds of the morph (0.45). */
  duration?: number;
  /** id of the menu it opens (aria-controls). */
  controls?: string;
  /** Escape closes it and puts focus back on the button (true). */
  escape?: boolean;
  /** sm (iconbtn--sm). */
  size?: string;
  /** Class of the three lines (size them with --gk-burger-w, --gk-burger-h, --gk-burger-t). */
  iconClassName?: string;
}
/** <Burger open={open} onToggle={setOpen} controls="menu" /> — three lines that turn into an ✕. */
export const Burger: React.ForwardRefExoticComponent<BurgerProps & React.RefAttributes<HTMLButtonElement>>;

export {};
