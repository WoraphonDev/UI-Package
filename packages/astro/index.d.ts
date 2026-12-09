/* Types for @gecko-ui-kit/astro (hand-written; checked by npm run check:types). */

export interface GeckoAstroOptions {
  /** true: tokens, motion, components (+ overlays, shell when installed) · false: none · or the ones to put in. */
  css?: boolean | Array<'tokens' | 'page' | 'motion' | 'components' | 'overlays' | 'shell'>;
  /** Also tokens/page.css: Gecko styles the whole page (body font, links, focus ring). Default false. */
  page?: boolean;
  /** Build the pieces and wire the controls in the browser on every page (true); false: call start() yourself. */
  hydrate?: boolean;
  /** hydrate()'s bind: true (default) · 'idle' · false. */
  bind?: boolean | 'idle';
  /** Gecko's words for these languages, chosen by each page's <html lang>. */
  locales?: Array<'th' | 'zh' | 'ru'>;
  /** The saved light / dark choice on <html> before the first paint; storageKey as in toggleTheme (default 'gecko'). */
  theme?: boolean | { storageKey?: string };
  /** Strict Content-Security-Policy mode (style-src without 'unsafe-inline', e.g. Astro's security.csp). */
  csp?: boolean;
  /** astro dev: a "Gecko" app in Astro's dev toolbar (pieces, accessibility checks, motion), when
   *  @gecko-ui-kit/devtools is installed. Default true. */
  devtools?: boolean;
  /** Plus Jakarta Sans and Anuphan downloaded at build time and served from your site (Astro 6 Fonts API).
   *  Also put <GeckoFonts /> from '@gecko-ui-kit/astro/GeckoFonts.astro' in <head>. Default false. */
  fonts?: boolean;
}
/** Astro's Fonts API entries for Gecko's two fonts (cssVariable --gk-font-latin and --gk-font-thai). */
export function geckoFonts(fontProviders: { google(): unknown }): Array<Record<string, unknown>>;
/** The Astro integration: integrations: [gecko({ locales: ['th'] })]. */
export default function gecko(options?: GeckoAstroOptions): {
  name: string;
  hooks: Record<string, (...args: any[]) => void | Promise<void>>;
};
/** The <head> script the theme option adds, for your own layout. */
export function themeScript(options?: { storageKey?: string }): string;

/** Props every Gecko Astro component takes, besides the piece's own options. */
export interface IslandProps {
  /** When it is built: 'load' (default) · 'idle' · 'visible' · 'media:(max-width: 760px)'. */
  when?: '' | 'load' | 'idle' | 'visible' | `media:${string}`;
  /** A name to pass functions in start({ with: { [id]: { … } } }). */
  id?: string;
  /** The element ('div'). */
  tag?: string;
  class?: string;
}
/** A piece's options without the ones that are functions (an island's options are JSON). */
export type JsonOptions<T> = { [K in keyof T as NonNullable<T[K]> extends (...args: any[]) => any ? never : K]?: T[K] };
