import type { DefineSetupFnComponent, SlotsType, VNode, VNodeChild, Component, ShallowRef, MaybeRefOrGetter, PropType } from 'vue';

/** Join class names, skipping empty ones. */
export function cx(...names: unknown[]): string;
export const h: typeof import('vue').h;

/** A Boolean prop that stays undefined when not given (so the vanilla default applies). */
export const B: { type: BooleanConstructor; default: undefined };
/** A prop of any type. */
export const ANY: { type: null; default: undefined };
export function anyProps<K extends string>(...names: K[]): Record<K, { type: null; default: undefined }>;

/** Same data by content (functions always count as the same). */
export function same(a: unknown, b: unknown): boolean;
/** A plain, non-reactive copy of arrays and plain objects (refs read, everything else kept). */
export function snap<T>(value: T): T;
export function changedOnly(next: object, prev: object, keys: string[]): boolean;
/** The option keys whose value changed, except those in skip (default ['defaultValue']). */
export function changedKeys(next: Record<string, any>, prev: Record<string, any>, skip?: string[]): string[];
/** Stop what a vanilla call returned: destroy(), revert(), kill(), stop() or a stop function. */
export function stop(handle: unknown): void;
/** An element from an element, a template ref or a component (its $el); anything else as it is. */
export function toEl<T = unknown>(x: T): any;
/** One object for expose() that forwards to the live vanilla handle get() returns; extras win over the handle. */
export function handleProxy<E extends object = {}>(get: () => unknown, extras?: E): any;
/** Options with every function swapped for a stable caller of latest.current[key]. */
export function liveOptions<O extends Record<string, any>>(opts: O, latest: { current: Record<string, any> }): O;
/** Undo esc(): &amp; &lt; &gt; &quot; and &#NN; back to their characters. */
export function unescHtml(s: string): string;
/** A builder's HTML as { tag, attrs, inner }. */
export function outerOf(html: string): { tag: string; attrs: Record<string, string>; inner: string };
/** Keep the classes the vanilla code added across Vue's class patches: call in setup, call the result in render with the class Vue writes. */
export function keepClasses(el: Readonly<{ value: Element | null | undefined }>): (cls: unknown) => void;
/** 'YYYY-MM-DD' of a local Date. */
export function isoDay(d: Date): string;
/** A Date or a date string → 'YYYY-MM-DD'; null when empty. */
export function dayText(d: Date | string | null | undefined): string | null;
/** false on the server and during hydration, true once mounted. */
export function useClient(): Readonly<ShallowRef<boolean>>;
/** The main value of a markup piece with or without v-model: [value, set(next, ...extra)]. */
export function useModel<T = any>(props: Record<string, any>, opts?: { prop?: string; def?: string; event?: string | null; initial?: T }): [Readonly<{ value: T }>, (next: T, ...extra: any[]) => void];
export function modelProps(prop?: string): Record<string, unknown>;

/** What a template ref on a mounted component gives you: the vanilla handle's methods and values, plus `el`. */
export type Mounted<H> = H & { readonly el: HTMLElement };

/**
 * A Gecko component's type: P = its props (callbacks are onX props, so `@x` works), S = its slots.
 * Every component also takes class, style and any other attribute (they go on its element).
 */
export type GeckoComponent<P extends Record<string, any>, S extends Record<string, any> = {}> = DefineSetupFnComponent<P & Omit<HostAttrs, keyof P>, {}, SlotsType<S>>;
/** Attributes every component accepts besides its own props: they go on its element. */
export interface HostAttrs {
  id?: string;
  title?: string;
  role?: string;
  tabindex?: number | string;
  hidden?: boolean;
  lang?: string;
  dir?: string;
  onClick?: (event: MouseEvent) => void;
  onKeydown?: (event: KeyboardEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onPointerenter?: (event: PointerEvent) => void;
  onPointerleave?: (event: PointerEvent) => void;
  [attr: `aria-${string}`]: string | number | boolean | undefined;
  [attr: `data-${string}`]: string | number | boolean | undefined;
}
/** v-model props of a piece whose value is T. */
export interface ModelProps<T> {
  /** The value (v-model). Without v-model the piece keeps its own value. */
  modelValue?: T;
  /** The first value when there is no v-model. */
  defaultValue?: T;
  'onUpdate:modelValue'?: (value: T) => void;
}
/** v-model:open props of a piece that opens and closes: it turns false (or true) when the piece closes (or opens)
    by itself, and a new value opens / closes it. */
export interface OpenProps {
  /** Open or not (v-model:open). Leave it out to let the piece open and close on its own. */
  open?: boolean;
  'onUpdate:open'?: (open: boolean) => void;
}
/** Slots that take any content. */
export type DefaultSlot = { default?: () => VNodeChild };
/** Props of an enhancer: its options, plus `as` (the element to render, default div). */
export type EnhancerProps<O> = O & { as?: string };

/** v-model:open for a mounted / wired piece: which callbacks say it opened or closed, and how to read / set it. */
export interface OpenSpec {
  /** Callback name → its arguments to the new open state, e.g. { onOpen: () => true, onClose: () => false }. */
  on: Record<string, (...args: any[]) => unknown>;
  read?: (handle: any) => boolean;
  set?: (handle: any, open: boolean) => unknown;
}
export interface MountedSpec<O = any> {
  /** Adds v-model:open (see OpenSpec). */
  open?: OpenSpec;
  tag?: string;
  props?: Record<string, unknown>;
  model?: { key?: string; event?: string; arg?: number | ((...args: any[]) => unknown) };
  options?: (opts: any, props: any) => O;
  prepare?: (el: HTMLElement, options: O) => void;
  update?: (handle: any, next: O, prev: O, el: HTMLElement) => boolean;
}
/** Turn a vanilla mount(el, options) → handle into a component (see core.js). */
export function mounted<O = any>(name: string, mount: (el: HTMLElement, options: O) => unknown, spec?: MountedSpec<O>): GeckoComponent<any, any>;
export interface WiredSpec {
  props?: Record<string, unknown>;
  build: (options: any) => string;
  bind: (el: HTMLElement, options: any) => unknown;
  model?: { key: string; read: (handle: any) => unknown; write: (handle: any, value: any) => unknown; event?: string; arg?: number | ((...args: any[]) => unknown); sync?: (props: any, handle: any) => void };
  update?: (handle: any, patch: Record<string, any>, next: Record<string, any>, prev: Record<string, any>) => boolean;
  wrap?: string;
  /** Adds v-model:open (see OpenSpec). */
  open?: OpenSpec;
}
/** A markup piece drawn from its vanilla builder (same HTML on the server) and wired after mount (see core.js). */
export function wired(name: string, spec: WiredSpec): GeckoComponent<any, any>;
export interface EnhancerSpec { tag?: string; props?: Record<string, unknown>; update?: (handle: any, next: any, prev: any, el: HTMLElement) => boolean; rerunOnChildren?: boolean; defaults?: Record<string, unknown>; class?: string }
/** Turn a motion fn(el, options) into a wrapper component around slot content. */
export function enhancer(name: string, fn: (el: HTMLElement, options: any) => unknown, spec?: EnhancerSpec): GeckoComponent<any, DefaultSlot>;
/** An update for mounted(): apply changed options through the handle's methods. */
export function inPlace(map: Record<string, null | ((handle: any, value: any, next: any, prev: any, el: HTMLElement) => false | void)>): (handle: any, next: any, prev: any, el: HTMLElement) => boolean;
/** An update for mounted(): the v-model option `key` through put(handle, value), the rest through handle.update(patch). */
export function valueOr(key: string | null, put: ((handle: any, value: any) => unknown) | null, only?: string[]): (handle: any, next: any, prev: any) => boolean;
export function withDefault<O>(mount: (el: HTMLElement, o: O) => unknown, key?: string, from?: string): (el: HTMLElement, o: O) => unknown;
export function vnodeKey(nodes: unknown): string;

/**
 * Run a motion helper on an element you render. Returns a template ref to put on it.
 *   const card = useMotion(tilt, { max: 12 })   →   <div ref="card">
 * options: a value, a ref or a getter (it runs again when they change).
 */
export function useMotion<E extends Element = HTMLElement, O = any>(fn: (el: E, options: O) => unknown, options?: MaybeRefOrGetter<O>): ShallowRef<E | null>;

export interface IconProps {
  /** An icon name from @gecko-ui-kit/icons ('check', 'search'…). */
  name: string;
  /** px (number) or any CSS length. */
  size?: number | string;
  /** Stroke width (1.7). */
  stroke?: number | string;
}
/** <Icon name="search" /> — the kit's stroke icon as a real <svg class="gk-ico">. */
export const Icon: GeckoComponent<IconProps>;
/** An icon: a name ('check'), a component or a VNode. */
export type IconLike = string | Component | VNode;
export function iconNode(icon: IconLike | null | undefined | false, props?: Partial<IconProps>): VNode | null;
export function slotOr<T>(slot: ((...a: any[]) => T) | undefined, fallback: unknown, ...args: any[]): T | unknown;
export function hasContent(nodes: unknown): boolean;
/** The text of slot content made of text. */
export function textOf(nodes: unknown): string;

/** A date as a Date or an ISO string ('2026-12-04' or '2026-12-04T10:00'). */
export type DateLike = Date | string;

export {};
