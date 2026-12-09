/* Types for @gecko-ui-kit/motion (hand-written; checked by npm run check:types).
   Every helper takes elements or a selector and returns the GSAP tween / timeline, or a small handle. */
import { gsap } from 'gsap';

/** An element, a selector, a NodeList or an array of elements. */
export type Targets = string | Element | ArrayLike<Element> | null | undefined;
/** One element or a selector (the first match is used). */
export type Target = string | Element | null | undefined;
/** A handle that stops what it started. */
export interface Stoppable { destroy(): void }
/** What magnetic(), lift(), tilt()… return: the elements they wired and a way to undo it. */
export interface Wired extends Stoppable { readonly els: HTMLElement[] }

/* ---------- core ---------- */

/** The GSAP instance the kit animates with. */
export const g: typeof gsap;
export { gsap };
/** true when motion should be skipped (OS setting, or forced with reduceMotion(true)). */
export function RM(): boolean;
/** A duration / delay that collapses to 0 under reduced motion. */
export function D(value: number): number;
/** Elements from a selector, NodeList, array or single element. */
export function $$<E extends Element = HTMLElement>(sel: Targets, root?: ParentNode): E[];
/** Escape text for HTML. */
export function esc(value: unknown): string;
/** Pointer can hover precisely (mouse / trackpad). Magnetic + lift only run when this matches. */
export const fine: MediaQueryList | { matches: false };
/** Hover effects wait for this (set ready.v = true after your intro animation). */
export const ready: { v: boolean };
/** Force reduced motion on / off (null = follow the OS). */
export function reduceMotion(on: boolean | null): void;

/** Strict Content-Security-Policy mode (style-src without 'unsafe-inline'): Gecko writes data-gk-css="…" instead of
    style="…" and applies it through el.style. Call it before Gecko draws anything, on the server too. */
export function strictCsp(on?: boolean): void;
/** true in strict CSP mode. */
export function isStrictCsp(): boolean;
/** ' style="…"', or ' data-gk-css="…"' in strict CSP mode; text must already be escaped for an attribute. */
export function styleAttr(text: string): string;
/** Apply the data-gk-css inside root at once (otherwise done a moment after it is added). */
export function applyCss(root?: ParentNode): void;
/** The data-gk-css watcher as a script for <head> (with your CSP nonce or hash): sizes and colours from the first paint. */
export function strictCspScript(): string;
/** Play every animation faster / slower: speed(0.5) = half speed, speed(1) = normal. */
export function speed(scale: number): void;

/* ---------- text ---------- */

/** Wrap each letter of el in .gk-ch spans (once) and return them. */
export function split(el: Element): HTMLElement[];
export interface TitleOptions { delay?: number; stagger?: number; tilt?: number; duration?: number }
/** title(h1, { delay, stagger, tilt }) — letters rise into place. */
export function title(el: Element | null | undefined, options?: TitleOptions): GSAPAnimation;
/** Change the text and play the title reveal again. */
export function retitle(el: Element | null | undefined, text: string, options?: TitleOptions): GSAPAnimation;

/* ---------- enter ---------- */

export function rise(els: Targets, options?: { y?: number; stagger?: number; delay?: number; duration?: number }): GSAPTimeline;
export function slide(els: Targets, options?: { x?: number; y?: number; stagger?: number; delay?: number; duration?: number }): GSAPAnimation;
/** Cards dealt onto the table, tilted left and right. */
export function deal(els: Targets, options?: { delay?: number; stagger?: number; tilt?: number }): GSAPAnimation;
export function reveal(el: Element | null | undefined, y?: number): GSAPAnimation;

/* ---------- feedback ---------- */

export function flash(el: Element | null | undefined): GSAPAnimation;
/** A number ticks up (green) or down (red). */
export function tick(el: Element | null | undefined, up: boolean): GSAPAnimation;
export function pop(el: Element | null | undefined): GSAPAnimation;
export function shake(el: Element | null | undefined): GSAPAnimation;
export function wiggle(el: Element | null | undefined): GSAPAnimation;

/* ---------- count ---------- */

export interface CountOptions { duration?: number; delay?: number; from?: number }
/** count(el, 1234, v => '฿' + Math.round(v), { duration, delay, from }) */
export function count(el: Element | null | undefined, to: number, format?: (value: number) => string | number, options?: CountOptions): GSAPAnimation;
/** Every [data-count="1234" data-pre="฿" data-suf="h" data-dec="1"] inside root counts up from 0. */
export function countAll(root?: ParentNode, selector?: string): void;

/* ---------- hover ---------- */

export interface MagneticOptions {
  /** Share of the pointer's sideways distance it moves (0.2). */
  strength?: number;
  /** Share of the up / down distance (0.28). */
  strengthY?: number;
}
/** .gk-magnetic buttons inside root lean towards the pointer. */
export function magnetic(root?: ParentNode & Element | Document, options?: MagneticOptions): Wired;
/** [data-lift] cards inside root rise on hover (y px, -4). */
export function lift(root?: ParentNode & Element | Document, y?: number): Wired;

/* ---------- indicator ---------- */

export interface IndicatorOptions {
  /** false = jump there (true). */
  animate?: boolean;
  /** Corner radius in px (13), or 'auto' = the target's own radius. */
  radius?: number | 'auto';
  /** An underline instead of a pill. */
  line?: boolean;
  /** Seconds for the leading edge (0.36). */
  lead?: number;
  /** Seconds for the trailing edge (0.55). */
  trail?: number;
  /** Seconds for the other two edges (0.45). */
  cross?: number;
}
/** Stretch the pill `ind` onto `target` (leading edge first, then the trailing edge). */
export function indicator(ind: HTMLElement | null | undefined, target: Element | null | undefined, options?: IndicatorOptions): void;
/** Keep an indicator on its target while the layout resizes. Returns a stop() function. */
export function trackIndicator(ind: HTMLElement, getTarget: () => Element | null | undefined, options?: IndicatorOptions): () => void;
export const indicatorTiming: { lead: number; trail: number; cross: number };

/* ---------- charts ---------- */

/** Fill a meter bar to f (0–1). */
export function meter(bar: Element, f: number, delay?: number): GSAPAnimation;
export function growX(els: Targets, options?: { stagger?: number; delay?: number; duration?: number; to?: number }): GSAPAnimation;
export function growY(els: Targets, options?: { stagger?: number; delay?: number; ease?: string; duration?: number }): GSAPAnimation;
/** Bars grow to values / max (first: the first time, from zero). */
export function bars(els: Targets, values: number[], max: number, options?: { first?: boolean }): GSAPTimeline;
/** Fill an SVG ring circle to f (0–1). */
export function ring(circle: SVGCircleElement | Element, f: number, options?: { delay?: number; from?: number }): GSAPAnimation;
/** Move a .gk-steps list from step prev to step now. */
export function steps(root: Element, now: number, prev: number): GSAPTimeline;
/** Slide a .gk-switch knob on or off. */
export function switchKnob(btn: Element, on: boolean, animate?: boolean): unknown;
/** True when el sits in right-to-left text (dir="rtl" on it or a parent). */
export function isRtl(el: Element | null | undefined): boolean;

/* ---------- drag ---------- */

/** Animate el from an old rect to where it is now, then squash like it landed. */
export function landFrom(el: Element, rect: DOMRect | { left: number; top: number; width: number; height: number }, options?: { squash?: boolean; rotate?: number }): GSAPTimeline;
export interface DragOptions {
  /** Scale and rotation while held ({ scale: 1.04, rotation: 1.5 }). */
  lift?: { scale?: number; rotation?: number };
  /** Drop zones (get .gk-is-target while hovered; '.drop'). */
  targets?: Targets;
  onStart?: (el: HTMLElement) => void;
  onMove?: (zone: HTMLElement | null, event: PointerEvent) => void;
  /** Return false to snap back. */
  onDrop?: (zone: HTMLElement, rect: DOMRect) => boolean | void;
  onCancel?: () => void;
  /** A press without moving. */
  onClick?: () => void;
}
/** Start a drag from a pointerdown event. */
export function drag(el: HTMLElement, event: PointerEvent, options?: DragOptions): { back(): void } | void;
/** Make every child matching `items` inside root draggable between `zones`. Moves the DOM node. */
export function sortable(root: Element, options?: { items?: string; zones?: string; onChange?: (el: HTMLElement, zone: HTMLElement, from: HTMLElement) => void }): Stoppable;

/* ---------- theme ---------- */

export type Theme = 'light' | 'dark';
export interface ThemeOptions {
  /** localStorage key the choice is saved under ('gecko:theme'; '' = don't save). */
  storageKey?: string;
  /** ms the circle takes to spread (450). */
  duration?: number;
  easing?: string;
}
/** Switch to `next`, spreading as a circle from the `from` element (View Transitions where the browser has them). */
export function theme(next: Theme, from?: Element | null, options?: ThemeOptions): Promise<void>;
export function toggleTheme(from?: Element | null, options?: ThemeOptions): Promise<void>;
export function getTheme(): Theme;
/** Apply the saved theme on load (call early to avoid a flash). */
export function restoreTheme(storageKey?: string): void;

/* ---------- page swap ---------- */

/** await swap(view, 1, () => { view.innerHTML = next }) — old cards leave, new ones rise (dir 1 forward, -1 back). */
export function swap(view: HTMLElement, dir: number, render: () => void, options?: { leave?: string; head?: string }): Promise<void>;
export const swapTiming: { out: number; in: number; shift: number; enter: number };

/* ---------- overlay ---------- */

export function popIn(el: Element, origin?: string): GSAPAnimation;
/** Shrink away, then call done (at once under reduced motion). */
export function popOut(el: Element, done?: () => void): GSAPAnimation | void;
/** Grow from the anchor element (a menu from its button). */
export function zoomFrom(el: Element, anchor: Element): GSAPAnimation;
export function fadeIn(el: Element, duration?: number): GSAPAnimation;

/* ---------- button motions ---------- */

export interface SendOffOptions {
  done?: string;
  path?: 'up' | 'straight' | 'loop';
  trail?: boolean;
  /** Seconds before it resets (0 = stay sent; call sendOff.reset(button) yourself). */
  back?: number;
  duration?: number;
  onDone?: (btn: HTMLElement) => void;
}
/** The paper plane in the button flies off and the label becomes "Sent". */
export const sendOff: ((btn: HTMLElement, options?: SendOffOptions) => GSAPTimeline | void) & { reset(btn: HTMLElement): GSAPTimeline | void };

export interface BinEatOptions {
  done?: string;
  /** Which letter jumps first ('first' = the one next to the bin). */
  order?: 'first' | 'last';
  chew?: boolean;
  /** Seconds before the word comes back (0 = stay; call binEat.reset(button) yourself). */
  back?: number;
  onDone?: (btn: HTMLElement) => void;
}
/** The bin eats the button's label letter by letter. */
export const binEat: ((btn: HTMLElement, options?: BinEatOptions) => GSAPTimeline | void) & { reset(btn: HTMLElement): GSAPTimeline | void };
/** The bin icon binEat() animates (lid and body as separate groups). */
export const binIcon: string;

export interface EdgeProgressOptions {
  /** The label while loading: a function of p (0–1). */
  label?: (p: number) => string;
  wait?: string;
  done?: string;
  fail?: string;
  /** Seconds before it resets after done (0 = stays). */
  back?: number;
  /** Outline width in px (2.5). */
  width?: number;
}
export interface EdgeProgressHandle {
  readonly el: HTMLElement;
  opts: EdgeProgressOptions;
  readonly progress: number;
  readonly state: 'idle' | 'loading' | 'done' | 'failed';
  /** Grow the outline to p (0–1). null = size unknown: a segment chases round the edge. */
  set(p: number | null): EdgeProgressHandle;
  done(): EdgeProgressHandle;
  fail(): EdgeProgressHandle;
  reset(quiet?: boolean): EdgeProgressHandle;
  destroy(): void;
}
/** The button's outline fills up as a download goes. */
export function edgeProgress(btn: HTMLElement, options?: EdgeProgressOptions): EdgeProgressHandle;
/** The two-part download icon edgeProgress() animates (arrow, tray, tick). */
export const downloadIcon: string;

export interface HoldConfirmOptions {
  /** Seconds to hold (1.2). */
  duration?: number;
  look?: 'fill' | 'ring';
  tone?: 'bad' | 'accent' | 'good' | 'warn';
  hint?: string;
  done?: string;
  /** Seconds until it resets by itself (0 = stays done until h.reset()). */
  back?: number;
  haptic?: boolean;
  onConfirm?: (btn: HTMLElement, h: HoldConfirmHandle) => void;
  onCancel?: (btn: HTMLElement, h: HoldConfirmHandle, progress: number) => void;
}
export interface HoldConfirmHandle {
  readonly el: HTMLElement;
  opts: HoldConfirmOptions;
  readonly progress: number;
  readonly state: 'idle' | 'holding' | 'done';
  confirm(): HoldConfirmHandle;
  reset(): HoldConfirmHandle;
  destroy(): void;
}
/** Press and hold to confirm (colour floods the button, or a ring fills round it). */
export function holdConfirm(btn: HTMLElement, options?: HoldConfirmOptions): HoldConfirmHandle;

/* ---------- search ---------- */

export interface SearchFieldOptions { placeholder?: string; label?: string; name?: string; look?: 'outline' | 'quiet'; size?: 'md' | 'sm' }
/** The markup expandSearch() opens and closes. */
export function searchField(options?: SearchFieldOptions): string;
export interface ExpandSearchOptions {
  /** Open width in px, or any CSS width such as '100%'. */
  width?: number | string;
  placeholder?: string;
  /** The placeholder types itself in. */
  typing?: boolean;
  /** Close when focus leaves an empty field. */
  autoClose?: boolean;
  /** A key that opens it from anywhere on the page ('/'). */
  key?: string;
  onOpen?: (s: ExpandSearchHandle) => void;
  onClose?: (s: ExpandSearchHandle) => void;
  onInput?: (value: string, s: ExpandSearchHandle) => void;
  onSearch?: (value: string, s: ExpandSearchHandle) => void;
}
export interface ExpandSearchHandle {
  readonly el: HTMLElement;
  readonly input: HTMLInputElement;
  opts: ExpandSearchOptions;
  readonly isOpen: boolean;
  open(): GSAPAnimation;
  close(): GSAPAnimation;
  toggle(): GSAPAnimation;
  clear(): void;
  destroy(): void;
}
/** A magnifier that stretches into a search field. */
export function expandSearch(el: Target, options?: ExpandSearchOptions): ExpandSearchHandle | null;

/* ---------- liquid tabs ---------- */

export interface LiquidItem { label: string; icon?: string; href?: string }
export function liquidBar(items: LiquidItem[], options?: { active?: number; label?: string; labels?: boolean; goo?: boolean }): string;
export interface LiquidTabsHandle {
  readonly el: HTMLElement;
  opts: Record<string, unknown>;
  readonly index: number;
  select(index: number, options?: { animate?: boolean }): GSAPAnimation;
  place(): void;
  destroy(): void;
}
/** A tab bar whose bubble flows to the picked tab like liquid. */
export function liquidTabs(el: Target, options?: { mode?: 'dip' | 'glide'; splash?: boolean; onChange?: (index: number, tab: HTMLElement) => void }): LiquidTabsHandle | null;

/* ---------- burger ---------- */

export interface BurgerWords { open?: string; close?: string }
export function burgerIcon(options?: { cls?: string }): string;
/** Morph the icon in button to ✕ (open = true) or back to ☰ (false); leave open out to toggle. */
export function burger(btn: Target, open?: boolean | null, options?: { duration?: number; words?: BurgerWords }): GSAPTimeline;
export interface BindBurgerOptions {
  onToggle?: (open: boolean, btn: HTMLElement) => void;
  open?: boolean;
  duration?: number;
  /** The button's label; false = leave it alone. */
  words?: BurgerWords | false;
  /** id of the menu: sets aria-controls. */
  controls?: string;
  /** Escape closes it and puts focus back on the button (true). */
  escape?: boolean;
}
export interface BurgerHandle {
  readonly el: HTMLElement;
  readonly open: boolean;
  set(open: boolean, options?: { silent?: boolean }): BurgerHandle;
  toggle(): BurgerHandle;
  destroy(): void;
}
export function bindBurger(btn: Target, options?: BindBurgerOptions): BurgerHandle | null;

/* ---------- numbers ---------- */

export interface OdometerOptions {
  /** Intl.NumberFormat options, or a function that returns the text. */
  format?: Intl.NumberFormatOptions | ((value: number) => string);
  locale?: string;
  duration?: number;
  stagger?: number;
  direction?: 'auto' | 'up' | 'down';
  ease?: string;
  /** First call only: roll in from this value. */
  from?: number;
}
/** Roll the digits of el to value like a mechanical counter. */
export const odometer: ((el: Target, value: number | string, options?: OdometerOptions) => GSAPTimeline) & {
  /** The last value. */
  value(el: Target): number | string | undefined;
  /** Plain text again, state forgotten. */
  clear(el: Target): void;
};

/* ---------- confetti ---------- */

export interface ConfettiOptions {
  count?: number;
  spread?: number;
  angle?: number;
  velocity?: number;
  colors?: string[];
  shapes?: Array<'rect' | 'circle' | 'strip' | 'star'>;
  gravity?: number;
  duration?: number;
  zIndex?: number;
  reduced?: 'sparkle' | 'none';
}
/** Where a burst starts: an element, a selector, or a point in viewport pixels. */
export type ConfettiOrigin = Element | string | { x: number; y: number } | null | undefined;
/** A burst: resolves when the last piece is gone; stop() clears it now. */
export type ConfettiBurst = Promise<void> & { stop(): void };
export const confetti: ((origin?: ConfettiOrigin, options?: ConfettiOptions) => ConfettiBurst) & { clear(): void };

/* ---------- text effects ---------- */

export interface TypewriterOptions {
  phrases?: string[];
  speed?: number;
  jitter?: number;
  eraseSpeed?: number;
  erase?: 'backspace' | 'select';
  hold?: number;
  gap?: number;
  delay?: number;
  loop?: boolean;
  caret?: 'bar' | 'block' | 'underscore' | false;
  whenVisible?: boolean;
  locale?: string;
  label?: string;
  onPhrase?: (index: number, text: string) => void;
}
export interface TypewriterHandle {
  readonly el: HTMLElement;
  /** Index of the phrase being typed. */
  readonly phrase: number;
  play(): TypewriterHandle;
  pause(): TypewriterHandle;
  restart(): TypewriterHandle;
  set(phrases: string[]): TypewriterHandle;
  destroy(): void;
}
export function typewriter(el: Target, options?: TypewriterOptions): TypewriterHandle | null;

export interface RotatorOptions {
  words?: string[];
  every?: number;
  effect?: 'roll' | 'drop' | 'slide' | 'blur' | 'letters';
  duration?: number;
  ease?: string;
  stagger?: number;
  auto?: boolean;
  whenVisible?: boolean;
  locale?: string;
  label?: string;
  onChange?: (index: number, word: string) => void;
}
export interface RotatorHandle {
  readonly el: HTMLElement;
  readonly index: number;
  next(): RotatorHandle;
  go(index: number): RotatorHandle;
  play(): RotatorHandle;
  pause(): RotatorHandle;
  set(words: string[]): RotatorHandle;
  destroy(): void;
}
export function rotator(el: Target, options?: RotatorOptions): RotatorHandle | null;

export interface ShineOptions {
  look?: 'gradient' | 'ink' | 'color';
  trigger?: 'loop' | 'view' | 'hover';
  duration?: number;
  repeatDelay?: number;
  delay?: number;
  ease?: string;
  angle?: number;
  width?: number;
  color?: string;
}
export interface ShineHandle { play(): void; pause(): void; destroy(): void; readonly tween: GSAPAnimation | null }
/** A band of light sweeps across the text. */
export function shine(el: Target, options?: ShineOptions): ShineHandle | null;

export interface HighlighterOptions {
  selector?: string;
  look?: 'marker' | 'underline';
  tone?: 'accent' | 'amber' | 'green' | 'rose' | 'sky' | 'violet';
  color?: string | null;
  trigger?: 'view' | 'now' | 'manual';
  threshold?: number;
  once?: boolean;
  duration?: number;
  stagger?: number;
  delay?: number;
  ease?: string;
}
export interface HighlighterHandle { play(): void; reset(): void; destroy(): void; readonly marks: HTMLElement[] }
/** A marker stroke draws across the <mark> words. */
export function highlighter(el: Target, options?: HighlighterOptions): HighlighterHandle | null;

/* ---------- scroll ---------- */

export interface ScrollRevealOptions {
  effect?: 'fade' | 'rise' | 'slide' | 'zoom' | 'blur';
  words?: boolean;
  y?: number;
  x?: number;
  scale?: number;
  blur?: number;
  duration?: number;
  stagger?: number;
  wordStagger?: number;
  delay?: number;
  ease?: string;
  once?: boolean;
  threshold?: number;
  rootMargin?: string;
  root?: Target;
  onEnter?: (el: Element) => void;
  onLeave?: (el: Element) => void;
}
export interface ScrollRevealHandle extends Wired { show(): void; reset(): void }
export function scrollReveal(targets: Targets, options?: ScrollRevealOptions): ScrollRevealHandle;
export interface BlurInOptions { blur?: number; y?: number; duration?: number; stagger?: number; delay?: number; ease?: string }
/** The words come into focus one by one. blurIn.clear(targets) puts the text back. */
export const blurIn: ((targets: Targets, options?: BlurInOptions) => GSAPAnimation) & { clear(targets: Targets): void };
/** A bar that fills as the page (or root) scrolls. */
export function scrollProgress(bar: Target, options?: { root?: Target; onChange?: ((p: number) => void) | null }): Stoppable;

export interface MarqueeOptions {
  /** Pixels per second (50). */
  speed?: number;
  direction?: 'left' | 'right';
  pauseOnHover?: boolean;
  /** Space between items (number = px, or any CSS length). */
  gap?: number | string | null;
  fade?: boolean;
  /** A button (or selector) that pauses and plays. */
  button?: Target;
  words?: { pause?: string; play?: string };
}
export interface MarqueeHandle {
  play(): void;
  pause(): void;
  toggle(): void;
  readonly paused: boolean;
  set(options: MarqueeOptions): void;
  refresh(): void;
  destroy(): void;
}
/** A strip of logos or words that scrolls by forever. */
export function marquee(el: Target, options?: MarqueeOptions): MarqueeHandle | null;

/* ---------- cards ---------- */

export interface TiltOptions { max?: number; scale?: number; perspective?: number; glare?: boolean; parallax?: number; follow?: number; spring?: number }
export function tilt(targets: Targets, options?: TiltOptions): Wired & { reset(): void };

export interface SpotlightOptions { items?: Targets; size?: number; follow?: number; border?: boolean; fill?: boolean; focus?: boolean }
export function spotlight(group: Target, options?: SpotlightOptions): { moveTo(x: number, y: number): void; destroy(): void } | null;

export interface ExpandOptions {
  /** Put the card's details into the panel just before it opens (may return a promise). */
  fill?: ((panel: HTMLElement, card: HTMLElement) => unknown) | null;
  trigger?: boolean;
  duration?: number;
  ease?: string;
  shared?: boolean;
  content?: string | null;
  backdrop?: boolean;
  lock?: boolean;
  onOpen?: (card: HTMLElement) => void;
  onClose?: (card: HTMLElement) => void;
  onOpened?: (card: HTMLElement) => void;
  onClosed?: (card: HTMLElement) => void;
}
export interface ExpandHandle {
  open(card: Target): Promise<void> | void;
  close(): Promise<void> | void;
  toggle(card: Target): Promise<void> | void;
  readonly isOpen: boolean;
  readonly card: HTMLElement | null;
  readonly panel: HTMLElement;
  set(options: ExpandOptions): void;
  refresh(): void;
  destroy(): void;
}
/** A card grows into a full panel (shared parts fly between them). */
export function expand(cards: Targets | (() => Targets), panel: Target, options?: ExpandOptions): ExpandHandle | null;

export interface RippleOptions { items?: string | null; color?: string | null; opacity?: number; duration?: number; center?: boolean; keys?: boolean }
export function ripple(targets: Targets, options?: RippleOptions): Wired & { play(el: Target, x?: number, y?: number): void };

export interface StackCardsOptions { items?: string | Element[] | null; top?: number; peek?: number; shrink?: number; dim?: number }
export function stackCards(list: Target, options?: StackCardsOptions): Wired & { refresh(): void };

export interface PullRefreshOptions {
  /** Runs on release past the line; return a promise and the badge spins until it settles. */
  onRefresh?: (() => unknown) | null;
  distance?: number;
  max?: number;
  rest?: number;
  mouse?: boolean;
  words?: { pull?: string; release?: string; busy?: string; done?: string };
}
export interface PullRefreshHandle { refresh(): Promise<void>; readonly busy: boolean; destroy(): void }
export function pullRefresh(list: Target, options?: PullRefreshOptions): PullRefreshHandle | null;

/* ---------------- shared words (src/locale.js) ---------------- */
/** One piece's words: strings, functions that build a phrase, nested maps or lists. */
export type LocaleWords = Record<string, unknown>;
/** A dictionary: piece name → its words, e.g. the default export of '@gecko-ui-kit/components/locales/th.js'. */
export type LocaleDict = Record<string, LocaleWords>;
/** Switch every built-in text at once: setLocale('th', th, overlaysTh, shellTh). Replaces the dictionary, sets
    <html lang>, tells onLocale listeners. No arguments → back to English. Pieces keep the words they were built with. */
export function setLocale(lang?: string, ...dicts: LocaleDict[]): void;
/** The Intl locale for the language set ('th' → 'th-TH', 'zh' → 'zh-CN', 'ru' → 'ru-RU'); undefined until setLocale. */
export function getLocale(): string | undefined;
/** Add or change words without switching language (nested maps merge one level). */
export function addWords(dict: LocaleDict): void;
/** A piece's words: its English defaults, then the dictionary's, then the ones passed to the piece. */
export function wordsFor<T extends object>(piece: string, defaults: T, own?: Partial<T> | null): T;
/** Called after every setLocale(); returns a function that stops listening. */
export function onLocale(fn: (lang: string | undefined) => void): () => void;
/** Words that always read the current dictionary (used inside the packages). */
export function localized<T extends object>(piece: string, defaults: T): T;
