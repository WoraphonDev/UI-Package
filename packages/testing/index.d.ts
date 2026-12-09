/* Types for @gecko-ui-kit/testing. */
import type { Islands, HydrateOptions } from '@gecko-ui-kit/components';

/** Motion off and the browser features jsdom / happy-dom lack. Returns restore(). */
export function setupGecko(options?: {
  /** false (default): Gecko's motion is off, so every change shows at once. */
  motion?: boolean;
  /** true (default): every observed element counts as on screen at once. */
  visible?: boolean;
}): () => void;
export interface Mounted {
  el: HTMLElement;
  islands: Islands;
  unmount(): void;
}
/** Put HTML (or an element) in the page and bring it to life like an app does: hydrate(), then the plain controls. */
export function mount(html: string | Node, options?: Pick<HydrateOptions, 'bind' | 'with' | 'pieces'> & { into?: Element }): Mounted;
/** Pieces built and every animation at its end. */
export function settle(options?: { rounds?: number }): Promise<void>;
/** Every animation that can end, at its end, now. */
export function finishMotion(): void;
/** Take down everything mount() put up and stop every animation (afterEach). */
export function cleanup(): void;
