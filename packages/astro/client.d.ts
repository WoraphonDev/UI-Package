/* Types for @gecko-ui-kit/astro/client. */
import type { Islands } from '@gecko-ui-kit/components';

export interface StartOptions {
  /** hydrate()'s bind: true (default) · 'idle' · false. */
  bind?: boolean | 'idle';
  /** Per language, the dictionaries setLocale() takes, or a function that loads them (only on a page in that
      language): { th: () => Promise.all([import('@gecko-ui-kit/components/locales/th.js')]) }. */
  words?: Record<string, object[] | (() => Promise<object[]>)>;
  /** Strict Content-Security-Policy mode (strictCsp() from @gecko-ui-kit/motion). */
  csp?: boolean;
  /** Your own pieces, by name. */
  pieces?: Record<string, (el: HTMLElement, options?: any) => any>;
  /** Options that JSON cannot hold (functions), by data-gk-id. */
  with?: Record<string, Record<string, unknown>>;
}
/** Bring every page to life (again after each <ClientRouter /> page change). The integration calls it for you. */
export function start(options?: StartOptions): {
  /** The hydrate() handles of the pages so far. */
  islands(): Islands[];
  /** Stop listening and take every piece down. */
  stop(): void;
};
