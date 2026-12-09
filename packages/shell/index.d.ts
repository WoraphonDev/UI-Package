/* Types for @gecko-ui-kit/shell (hand-written; checked by npm run check:types).
   createShell(config) builds the whole app frame: sidebar, topbar, page header, router, mobile tab bar. */
import type { IconName } from '@gecko-ui-kit/icons';
import type { MenuItem, PaletteGroup } from '@gecko-ui-kit/overlays';
import type { Meta } from '@gecko-ui-kit/components';

/** Where the router is now. */
export interface Route {
  /** The nav item id ('rent'), or the page key's first part. */
  page: string;
  /** The tab (sub-page) id, '' when none. */
  sub: string;
  /** The pages key that matched ('rent/:id', '404', 'home'). */
  key: string;
  /** Values of the :name parts (and '*' for a final star). */
  params: Record<string, string>;
  query: URLSearchParams;
  /** The path without the base or '#/' ('rent/cb500x?from=today'). */
  path: string;
  /** true when no page matched (the 404 page shows). */
  notFound: boolean;
  /** What the page's load() gave (undefined when it has none). */
  data?: any;
  /** Why the page's code or load() failed (its body shows the "could not load" message with Try again). */
  loadError?: unknown;
}
/** What a page's load() gets besides the route. */
export interface LoadContext {
  /** Aborted when the visitor leaves for another page before this one is ready. Pass it to fetch(). */
  signal: AbortSignal;
  app: Shell;
  /** true when a pointed-at link is being fetched ahead (the data is kept for 30 s, used by the next visit). */
  prefetch: boolean;
  /** true inside renderShellAsync (on a server). */
  server?: boolean;
}

export interface PageHead {
  title: string;
  /** The line under the title. */
  sub?: string;
  /** A small line above the title. */
  eyebrow?: string;
  /** HTML for buttons on the right of the header. */
  actions?: string;
}
/** One page. Every hook also gets the route last. */
export interface Page {
  head?: (sub: string, app: Shell, route: Route) => PageHead;
  /** The page's HTML. */
  body?: (sub: string, app: Shell, route: Route) => string;
  /** Wire the page after its HTML is in. Return 'custom' when you play the entrance yourself. */
  mount?: (el: HTMLElement, sub: string, app: Shell, route: Route) => 'custom' | void | unknown;
  /** Wire the page header (its buttons). */
  headMount?: (el: HTMLElement, sub: string, app: Shell, route: Route) => void;
  /** Badge numbers on the tabs, by tab id. */
  counts?: () => Record<string, number>;
  /** <head> tags for this page (description, sharing picture, canonical, JSON-LD), added to the config's meta. */
  meta?: Meta | ((route: Route, app: Shell) => Meta);
  /** Fetch the page's data first; head / body / mount find it in route.data. The page on screen stays (with a loading
      bar) until it is ready; a throw shows "could not load" with Try again. */
  load?: (route: Route, ctx: LoadContext) => unknown | Promise<unknown>;
  /** HTML shown while the page's code or data loads when the app opens on it (default: grey blocks). */
  skeleton?: (sub: string, app: Shell, route: Route) => string;
}
/** A page whose code is fetched the first time it is needed: () => import('./pages/rent.js') (its default export). */
export type LazyPage = () => Promise<Page | { default: Page }>;
/** The page shown when a page's body or mount throws. */
export interface ErrorPage {
  head?: (sub: string, app: Shell, route: Route) => PageHead;
  body: (error: unknown, app: Shell, route: Route) => string;
}

/** Pages by key. The 'error' page's body gets the error first: { error: { body: (error: unknown) => html } }. */
export type Pages = { [key: string]: Page | LazyPage } & { error?: ErrorPage };

export interface NavItem {
  id: string;
  label: string;
  icon?: IconName;
  /** Tabs of the page: [id, label]. */
  subs?: Array<[id: string, label: string]>;
  /** A badge number (or a function, asked again by refreshCounts()). */
  count?: number | (() => number);
  /** A line shown in search results. */
  blurb?: string;
  /** false hides the tab bar under the header for this page. */
  tabs?: boolean;
}
export interface NavGroup { label: string; items: NavItem[] }

export interface ShellUser {
  name: string;
  role?: string;
  online?: boolean;
  /** Items of the account menu. */
  menu?: MenuItem[];
  ini?: string;
  tone?: string;
}
export interface ShellBrand { name?: string; sub?: string; icon?: IconName; href?: string; html?: string }
export interface ShellTop {
  /** The search button (opens the page palette, or onOpen). false = none. */
  search?: { placeholder?: string; onOpen?: () => void } | false;
  /** Extra HTML in the topbar. */
  html?: string;
  /** false hides the theme button. */
  theme?: boolean;
  bell?: { count?: number; onClick?: (btn: HTMLElement, app: Shell) => void } | false;
  primary?: { label?: string; icon?: IconName; tip?: string; run?: (btn: HTMLElement, app: Shell) => void } | false;
}
/** Every text the shell shows. */
export interface ShellWords {
  sidebar?: string; main?: string; collapse?: string; expand?: string; collapseTip?: string; expandTip?: string;
  account?: string; open?: string; menu?: string; breadcrumb?: string; search?: string; searchPlaceholder?: string; searchKey?: string;
  theme?: string; themeTip?: string; bell?: string; primary?: string; tabs?: string; more?: string; sections?: string;
  shortcuts?: string; replay?: string; searchPages?: string; goTo?: string; toggleRail?: string;
  thisList?: string; close?: string; empty?: string; emptyHint?: string;
  loadFailed?: string; loadFailedHint?: string; retry?: string; loading?: string;
}

export interface ShellConfig {
  /** Element or selector the app goes into ('#app'). */
  mount?: string | Element;
  /** The first page (default: the first nav item). */
  home?: string;
  nav?: NavGroup[];
  /** Items at the bottom of the sidebar (settings, help). */
  end?: NavItem[];
  /** Pages by id ('home'), id/sub ('home/a'), pattern ('rent/:id', 'files/*') and '404'; 'error' is an ErrorPage. */
  pages?: Pages;
  /** Show tab bars under page headers (true). */
  tabs?: boolean;
  /** Play the intro animation on load (true). */
  intro?: boolean;
  /** Keyboard shortcuts (⌘K, [, ?) (true). */
  shortcuts?: boolean;
  /** Prefix for saved choices in localStorage ('gecko'). */
  storageKey?: string;
  /** Below this width (px) the sidebar starts as a rail (1280). */
  railBreakpoint?: number;
  /** Below this width (px) it is the phone layout (760). */
  mobile?: number;
  /** First crumb of the breadcrumbs. */
  crumbsRoot?: string;
  top?: ShellTop;
  user?: ShellUser | null;
  /** Ids of the phone tab bar (default: the first four). */
  tabbar?: string[] | null;
  brand?: ShellBrand;
  words?: ShellWords;
  /** After the page title in document.title (default ' · ' + brand name). */
  titleSuffix?: string;
  /** Site defaults for <head> on every page; with this or a page's meta the shell calls setMeta() on each change. */
  meta?: Meta | ((route: Route, app: Shell) => Meta);
  /** Extra lines in the shortcuts dialog (you bind the keys). */
  keys?: Array<{ key: string; label: string; run?: () => void }>;
  /** More groups in the search palette. */
  search?: (query: string) => PaletteGroup[];
  /** A page for routes no key matches (before the 404 page). */
  fallback?: (route: Route) => Page | undefined;
  /** 'hash' (#/page/sub, the default) or 'history' (real URLs; the server must send this page for every path under base). */
  router?: 'hash' | 'history';
  /** Where the app lives with router 'history' ('/app'). */
  base?: string;
  /** Old path → new path, patterns allowed: { 'old/:id': 'rent/:id' }. */
  redirects?: Record<string, string>;
  /** Runs before every move: true goes on, false stays put, a path goes there instead (may return a Promise). */
  beforeEach?: ((to: Route, from: Route | null) => boolean | string | void | Promise<boolean | string | void>) | null;
  /** Fetch a page's code and data before the click: 'hover' (pointing at, focusing or touching a link; the default),
      'visible' (links that scroll into view too), 'load' (every nav page's code once the app is idle), false = never. */
  prefetch?: 'hover' | 'visible' | 'load' | false;
  /** How long (ms) prefetched data stays usable (30000). */
  prefetchTime?: number;
  /** Page changes use the browser's View Transitions (where it has them, and motion is on): true = always;
      default: only when the page has elements marked data-gk-transition="name" (they grow from one page to the next). */
  viewTransitions?: boolean;
  /** HTML shown while a page that the app opens on is loading (a page's own skeleton wins). */
  skeleton?: (route: Route) => string;
}

export interface Shell {
  /** Where the router is now. */
  route(): Route;
  /** Go to a path ('rent/cb500x?from=today'); replace: true keeps it out of the back history. */
  go(to: string, options?: { replace?: boolean }): void;
  /** The link for a path (with '#/' or the base). */
  href(path: string): string;
  /** Draw the page body again (swap: with the page-swap motion, dir 1 / -1). */
  refresh(options?: { swap?: boolean; dir?: number }): Promise<void> | void;
  /** Ask nav badges and tab counts again. */
  refreshCounts(): void;
  setRail(rail: boolean): void;
  isRail(): boolean;
  /** The number on the bell (it wiggles when it grows). */
  setBell(count: number): void;
  /** Play the intro (replay: again, now). */
  intro(replay?: boolean): void;
  /** Open the keyboard-shortcuts dialog. */
  shortcuts(): void;
  /** Open the search palette. */
  palette(): void;
  /** Listen: 'route' (route, previous), 'error' (error, route), 'before-leave' (next, current: just before the swap),
      'after-enter' (route: the new page is in and wired). Returns off(). The last two are also DOM events on the
      mount element: gk:before-leave, gk:after-enter (event.detail = the same arguments). */
  on(event: 'route', fn: (route: Route, prev: Route | null) => void): () => void;
  on(event: 'error', fn: (error: unknown, route: Route) => void): () => void;
  on(event: 'before-leave', fn: (next: Route, current: Route) => void): () => void;
  on(event: 'after-enter', fn: (route: Route) => void): () => void;
  /** Fetch a page's code (and its load() data unless data: false) ahead, e.g. when a card comes into view. */
  prefetch(path: string, options?: { data?: boolean }): Promise<void>;
  readonly el: { readonly root: HTMLElement; readonly side: HTMLElement; readonly view: HTMLElement; readonly top: HTMLElement | null };
  /** Take the shell away (listeners, timers and markup); mount it again with createShell. */
  destroy(): void;
  /** Put a new version of a page in (hot reload). When it is the page on screen it draws again in place, same scroll.
      Vite: import.meta.hot.accept('./pages/rent.js', (m) => app.setPage('rent', m.default)). */
  setPage(id: string, page: Page): void;
  /** true in the app that renderShell gives pages on a server (no DOM there: only route() and href() do something). */
  readonly server?: boolean;
}

/** What renderShell gives back. */
export interface ShellRender {
  /** The mount element with the whole frame inside: <div id="app" class="gk-t-app" data-gk-shell="server" …>…</div>.
      createShell finds it in the browser and takes it over (no redraw, no intro). */
  html: string;
  /** <title> and the meta tags (config meta + the page's), for <head>. */
  head: string;
  /** 200, 404 when no page matched, 500 when the page's load() failed (renderShellAsync). */
  status: 200 | 404 | 500;
  /** The address to send a 301 to when the path was an old one (config redirects), else null. */
  redirect: string | null;
  route: Route;
}
/** Draw the shell for one address on a server (Node, Astro): no window or document needed. url: a path ('/app/rent/x?y=1')
    or a full URL (Astro.url). beforeEach, mount() and the saved rail / theme are left to the browser. */
export function renderShell(config: ShellConfig, url: string | URL): ShellRender;
/** renderShell for pages that load: fetches the page's code, runs its load() (ctx.server is true), draws the page with
    that data and puts the data in the HTML, so the browser takes it over without fetching again. */
export function renderShellAsync(config: ShellConfig, url: string | URL): Promise<ShellRender>;

/** Build the app frame from one config object. */
export function createShell(config: ShellConfig): Shell;
