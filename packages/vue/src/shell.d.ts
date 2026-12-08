import type { Component, VNodeChild } from 'vue';
import type { GeckoComponent, IconLike, ModelProps } from './core.js';

/** A sub-page: [id, label] or [id, label, href], or { id, label, href }. */
export type ShellSub = [id: string, label: string, href?: string] | { id: string; label: string; href?: string };
export interface ShellItem {
  /** Route id: the address is `${base}/${id}` unless href is given. */
  id: string;
  /** Text in the menu, breadcrumbs, tab bar and palette. */
  label: string;
  /** An icon name from @gecko-ui-kit/icons, a component or a VNode. */
  icon?: IconLike;
  /** Its own address (e.g. '/' for the home page). */
  href?: string;
  /** A number badge (hidden at 0) or a function giving it; it flashes when it changes. */
  count?: number | (() => number);
  /** Sub-pages: unfold under the item when it is open, and become tabs in <PageHeader>. */
  subs?: ShellSub[];
  /** A short line in the rail flyout and the palette. */
  blurb?: string;
  /** false: no sub-page tabs in <PageHeader> for this item. */
  tabs?: boolean;
}
export interface ShellGroup {
  /** Small heading over the group (optional). */
  label?: string;
  items: ShellItem[];
}
/** An account-menu row: '-' a line, { section } a heading, else an action. */
export type ShellMenuItem = '-' | { section: string } | { label: string; icon?: string; kbd?: string; danger?: boolean; run?: (button: HTMLElement) => void };
export interface ShellUser {
  name: string;
  /** Initials in the avatar (default: from the name). */
  ini?: string;
  /** Avatar colour: indigo teal rose amber violet green slate sky. */
  tone?: string;
  /** Second line, e.g. 'Manager'. */
  role?: string;
  /** Green dot. Default true. */
  online?: boolean;
  /** Rows in the account menu. */
  menu?: ShellMenuItem[];
}
export interface ShellBrand {
  name: string;
  sub?: string;
  /** An icon name, or your logo as a component or VNode. Default 'logo'. */
  icon?: IconLike;
  /** Where the brand links to (default: the home item). */
  href?: string;
}
/** Every text the shell shows (English defaults); pass the ones you want to change. */
export interface ShellWords {
  sidebar?: string; main?: string; collapse?: string; expand?: string; collapseTip?: string; expandTip?: string; account?: string; open?: string;
  menu?: string; breadcrumb?: string; search?: string; searchPlaceholder?: string; searchKey?: string; theme?: string; themeTip?: string;
  bell?: string; primary?: string; tabs?: string; more?: string; sections?: string; shortcuts?: string; replay?: string; searchPages?: string;
  goTo?: string; toggleRail?: string; thisList?: string; close?: string;
  /** Only the vanilla shell (createShell) draws these: an empty page's title and hint. */
  empty?: string; emptyHint?: string;
}
/** What every part needs to know about the menu and where we are. */
export interface ShellNavProps {
  /** Groups of menu items. */
  nav: ShellGroup[];
  /** Items pinned to the bottom (settings, help). */
  end?: ShellItem[];
  /** The current path, e.g. useRoute().path. It picks the current item and sub-page. */
  path?: string;
  /** Prefix for item addresses (e.g. '/app'). Default ''. */
  base?: string;
  /** Id of the home item (brand link). Default: the first item. */
  home?: string;
  /** Called with the address on a plain click of any link, and from menus, the palette and keys (e.g. router.push / navigateTo). */
  onNavigate?: (href: string) => void;
  /** The component links are drawn with (e.g. NuxtLink or RouterLink; it gets `to`). Default a plain <a href>. */
  link?: Component | string;
  /** Texts. */
  words?: ShellWords;
}

/** What a template ref on <Sidebar> gives you. */
export interface SidebarHandle {
  /** Collapse (true) or expand (false) with the motion. Call it from an event handler. */
  setRail(rail: boolean): void;
  isRail(): boolean;
  /** The <aside>. */
  readonly el: HTMLElement | null;
}
export interface SidebarProps extends ShellNavProps {
  /** Top of the sidebar. */
  brand?: ShellBrand;
  /** Account button at the bottom. */
  user?: ShellUser | null;
  /** Prefix for saved choices: '<key>:pinned'. Default 'gecko'. */
  storageKey?: string;
  /** With nothing saved, narrower windows start as a rail. Default 1280. */
  railBreakpoint?: number;
  /** Phone layout at this width and below. Default 760. */
  mobile?: number;
}
/** The main menu with pill, sub-pages, rail + flyout. Template ref → SidebarHandle. */
export const Sidebar: GeckoComponent<SidebarProps>;

export interface TopbarProps extends ShellNavProps {
  /** Text for the first breadcrumb. */
  crumbsRoot?: string;
  /** { placeholder, onOpen } or false to hide the search button. */
  search?: false | { placeholder?: string; onOpen?: () => void };
  /** false hides the theme switch. */
  theme?: boolean;
  /** A bell with a number badge: it wiggles when count goes up. */
  bell?: { count?: number; onClick?: (button: HTMLElement) => void } | null;
  /** The main button on the right (icon only on phones). */
  primary?: { label?: string; icon?: IconLike; tip?: string; run?: (button: HTMLElement) => void } | null;
  /** Called by the search button when search.onOpen is not given. */
  onSearch?: () => void;
  /** Prefix for the saved theme: '<key>:theme'. Default 'gecko'. */
  storageKey?: string;
}
/** The bar above the page. Default slot: extra buttons before the theme switch. Template ref: .$el is the <header>. */
export const Topbar: GeckoComponent<TopbarProps, { default?: () => VNodeChild }>;

export interface MobileTabbarProps extends ShellNavProps {
  /** Ids of the items that get a tab (default: the first four); the rest go under “More”. */
  tabbar?: string[];
}
/** The phone tab bar (hidden on wider screens). Template ref: .$el is the <nav>. */
export const MobileTabbar: GeckoComponent<MobileTabbarProps>;

/** A tab: { id, label, count, href } or [id, label, count?, href?]. */
export type PageTab = { id: string; label: string; count?: number; href?: string } | [id: string, label: string, count?: number, href?: string];
export interface PageHeaderProps extends ModelProps<string> {
  /** The big title (its letters roll up, again when it changes). */
  title: string;
  /** Small coloured line above it (or the #eyebrow slot). */
  eyebrow?: string;
  /** A line of text under it (or the #sub slot). */
  sub?: string;
  /** Buttons on the right: use the #actions slot (a text here is shown as is). */
  actions?: string;
  /** Tabs under it. Inside AppShell the current item's sub-pages are used by themselves; false hides them. */
  tabs?: PageTab[] | false;
  /** Called with the id when a button tab (one without href) is clicked (after v-model is set). */
  onTabChange?: (id: string) => void;
  /** Number badges on the tabs: { tabId: n }. */
  counts?: Record<string, number>;
  /** sections: the tabs' name for screen readers. */
  words?: ShellWords;
}
/** What a template ref on <PageHeader> gives you. */
export interface PageHeaderHandle {
  /** The <header>. */
  readonly el: HTMLElement | null;
}
/** The top of a page. v-model = the chosen button tab. Template ref → PageHeaderHandle. */
export const PageHeader: GeckoComponent<PageHeaderProps, { eyebrow?: () => VNodeChild; sub?: () => VNodeChild; actions?: () => VNodeChild }>;

/** A key of your own: shown under ?, run with the shell. */
export interface ShellKey { key: string; label: string; run?: (shell: ShellApi) => void }
/** A group at the top of the ⌘K palette. */
export interface ShellSearchGroup { label: string; items: Array<{ title: string; sub?: string; icon?: string; run?: () => void }> }
export interface AppShellProps extends ShellNavProps {
  brand?: ShellBrand;
  user?: ShellUser | null;
  /** Topbar parts: search, theme, bell, primary (extra buttons: the #extra slot). */
  top?: { search?: TopbarProps['search']; theme?: boolean; bell?: TopbarProps['bell']; primary?: TopbarProps['primary'] };
  /** Text for the first breadcrumb. */
  crumbsRoot?: string;
  /** Ids of the items in the phone tab bar (default: the first four). */
  tabbar?: string[];
  /** Sub-pages as tabs in <PageHeader> (item.tabs overrides). Default true. */
  tabs?: boolean;
  /** Sidebar and topbar play in on load. Default true. */
  intro?: boolean;
  /** The built-in keys: ⌘K and / search, [ rail, ? list, Esc close. Default true. */
  shortcuts?: boolean;
  /** Your own single-key shortcuts, also listed under ?. */
  keys?: ShellKey[];
  /** Extra groups at the top of the ⌘K palette: (q) → [{ label, items: [{ title, sub, icon, run }] }]. */
  search?: (query: string) => ShellSearchGroup[];
  /** Prefix for saved choices: '<key>:pinned', '<key>:theme'. Default 'gecko'. */
  storageKey?: string;
  /** With nothing saved, narrower windows start as a rail. Default 1280. */
  railBreakpoint?: number;
  /** Phone layout at this width and below (also sets the overlays' config.mobile). Default 760. */
  mobile?: number;
}
/** What useShell() gives inside <AppShell>: a reactive object (route and path follow the current path). */
export interface ShellApi {
  /** The current item id (null when no item matches) and sub-page id ('' when none). */
  readonly route: { page: string | null; sub: string };
  readonly path: string | undefined;
  /** Go somewhere (onNavigate, else a normal page load). */
  navigate(href: string): void;
  /** Open search (top.search.onOpen or the palette). */
  palette(): void;
  /** Open the keyboard shortcuts list. */
  shortcuts(): void;
  /** Play the intro again. */
  intro(): void;
  /** Collapse / expand the sidebar (from an event handler). */
  setRail(rail: boolean): void;
  isRail(): boolean;
}
/** The whole app frame around your page (default slot); #extra: buttons in the topbar before the theme switch. */
export const AppShell: GeckoComponent<AppShellProps, { default?: () => VNodeChild; extra?: () => VNodeChild }>;
/** Inside <AppShell> (call it in setup()): the shell's state and actions; null outside. */
export function useShell(): ShellApi | null;
/** A script for <head> that sets the saved theme and rail before the first paint. */
export function shellBootScript(options?: { storageKey?: string; railBreakpoint?: number }): string;

export {};
