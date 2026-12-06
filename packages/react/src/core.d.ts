import type * as React from 'react';

/** Join class names, skipping empty ones. */
export function cx(...names: unknown[]): string;
export function useLatest<T>(value: T): React.MutableRefObject<T>;
/** Controlled (value) or uncontrolled (defaultValue) state, like React's own inputs. */
export function useControllable<T>(value: T | undefined, defaultValue: T | undefined, onChange?: (value: T, ...extra: any[]) => void): [T, (next: T, ...extra: any[]) => void, boolean];
export const useIsoLayoutEffect: typeof React.useLayoutEffect;
/** Same data by content (functions always count as the same). */
export function same(a: unknown, b: unknown): boolean;
export function changedOnly(next: object, prev: object, keys: string[]): boolean;
/** Stop what a vanilla call returned: destroy(), revert(), kill(), stop() or a stop function. */
export function stop(handle: unknown): void;
export function isHostProp(name: string): boolean;
export function splitProps<P extends object>(props: P, extraHost?: string[]): [Record<string, unknown>, Record<string, unknown>];
export const h: typeof React.createElement;

/** Props every mounted component accepts besides its own options: they go on its element. */
export interface HostProps {
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  title?: string;
  role?: string;
  tabIndex?: number;
  hidden?: boolean;
  lang?: string;
  dir?: string;
  [attr: `aria-${string}`]: string | number | boolean | undefined;
  [attr: `data-${string}`]: string | number | boolean | undefined;
}
/** What a ref on a mounted component gives you: the vanilla handle's methods and values, plus `el`. */
export type Mounted<H> = H & { readonly el: HTMLElement };

export interface MountedSpec<O> {
  tag?: string;
  options?: (props: any, all: any) => O;
  prepare?: (el: HTMLElement, options: O) => void;
  update?: (handle: any, next: O, prev: O, el: HTMLElement) => boolean;
  hostProps?: string[];
}
/** Turn mount(el, options) → handle into a React component. */
export function mounted<P extends object, H = any>(displayName: string, mount: (el: HTMLElement, options: any) => H, spec?: MountedSpec<any>):
  React.ForwardRefExoticComponent<React.PropsWithoutRef<P & HostProps> & React.RefAttributes<Mounted<H>>>;

export interface EnhancerSpec {
  tag?: string;
  options?: string[];
  defaults?: Record<string, unknown>;
  update?: (handle: any, next: any, prev: any, el: HTMLElement) => boolean;
  rerunOnChildren?: boolean;
}
/** Props of an enhancer component: its options, `as`, children and any prop of the element. */
export type EnhancerProps<O> = O & Omit<React.HTMLAttributes<HTMLElement>, keyof O> & { as?: React.ElementType; children?: React.ReactNode };
/** Turn a motion fn(el, options) into a wrapper component around children. */
export function enhancer<O extends object>(displayName: string, fn: (el: HTMLElement, options: O) => unknown, spec?: EnhancerSpec):
  React.ForwardRefExoticComponent<React.PropsWithoutRef<EnhancerProps<O>> & React.RefAttributes<HTMLElement>>;

/** Run a motion helper on an element you render: const ref = useMotion(tilt, { max: 12 }). */
export function useMotion<E extends HTMLElement = HTMLElement, O = any>(fn: (el: E, options: O) => unknown, options?: O, deps?: React.DependencyList): React.MutableRefObject<E | null>;
export function useMotion<E extends HTMLElement = HTMLElement>(fn: (el: E) => unknown, deps: React.DependencyList): React.MutableRefObject<E | null>;

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'name' | 'stroke'> {
  /** An icon name from @gecko-ui-kit/icons (ICONS lists them). Unknown names show 'sparkle'. */
  name: string;
  size?: number;
  stroke?: number;
}
/** <Icon name="search" /> — 24×24 stroke icon as an <svg class="gk-ico">. */
export function Icon(props: IconProps): React.ReactElement;
/** An icon name or any React node. */
export type IconLike = string | React.ReactNode;
export function iconNode(icon: IconLike, props?: Partial<IconProps>): React.ReactNode;

/** A date as a Date or an ISO string ('2026-12-04' or '2026-12-04T10:00'). */
export type DateLike = Date | string;

export {};
