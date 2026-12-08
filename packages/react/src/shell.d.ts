import type * as React from 'react';

/** A sub-page: [id, label] or [id, label, href], or { id, label, href }. */
export type ShellSub = [id: string, label: string, href?: string] | { id: string; label: string; href?: string };
export interface ShellItem {
  /** Route id: the address is `${base}/${id}` unless href is given. */
  id: string;
  /** Text in the menu, breadcrumbs, tab bar and palette. */
  label: string;
  /** An icon name from @gecko-ui-kit/icons, or any React node. */
  icon?: string | React.ReactNode;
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
  /** An icon name or your logo as a React node. Default 'logo'. */
  icon?: string | React.ReactNode;
  /** Where the brand links to (default: the home item). */
  href?: string;
}
/** Every text the shell shows (English defaults); pass the ones you want to change. */
export interface ShellWords {
  sidebar?: string; main?: string; collapse?: string; expand?: string; collapseTip?: string; expandTip?: string; account?: string; open?: string;
  menu?: string; breadcrumb?: string; search?: string; searchPlaceholder?: string; searchKey?: string; theme?: string; themeTip?: string;
  bell?: string; primary?: string; tabs?: string; more?: string; sections?: string; shortcuts?: string; replay?: string; searchPages?: string;
  goTo?: string; toggleRail?: string; thisList?: string; close?: string;
  /** Same map as the vanilla shell's words; only the vanilla shell draws an empty page with these. */
  empty?: string; emptyHint?: string;
}
/** What every part needs to know about the menu and where we are. */
export interface ShellNavProps {
  /** Groups of menu items. */
  nav: ShellGroup[];
  /** Items pinned to the bottom (settings, help). */
  end?: ShellItem[];
  /** The current path, e.g. usePathname(). It picks the current item and sub-page. */
  path: string;
  /** Prefix for item addresses (e.g. '/app'). Default ''. */
  base?: string;
  /** Id of the home item (brand link). Default: the first item. */
  home?: string;
  /** Called with the address on a plain click of any link, and from menus, the palette and keys (e.g. router.push). */
  onNavigate?: (href: string) => void;
  /** The component links are drawn with (e.g. Next's Link). Default 'a'. */
  link?: React.ElementType;
  /** Texts. */
  words?: ShellWords;
}

export interface SidebarHandle {
  /** Collapse (true) or expand (false) with the motion. Call it from an event handler. */
  setRail(rail: boolean): void;
  isRail(): boolean;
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
/** The main menu with pill, sub-pages, rail + flyout. */
export const Sidebar: React.ForwardRefExoticComponent<SidebarProps & React.RefAttributes<SidebarHandle>>;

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
  primary?: { label?: string; icon?: string | React.ReactNode; tip?: string; run?: (button: HTMLElement) => void } | null;
  /** Called by the search button when search.onOpen is not given. */
  onSearch?: () => void;
  /** Prefix for the saved theme: '<key>:theme'. Default 'gecko'. */
  storageKey?: string;
  /** Extra buttons before the theme switch. */
  children?: React.ReactNode;
}
/** The bar above the page. ref → the <header>. */
export const Topbar: React.ForwardRefExoticComponent<TopbarProps & React.RefAttributes<HTMLElement>>;

export interface MobileTabbarProps extends ShellNavProps {
  /** Ids of the items that get a tab (default: the first four); the rest go under “More”. */
  tabbar?: string[];
}
/** The phone tab bar (hidden on wider screens). ref → the <nav>. */
export const MobileTabbar: React.ForwardRefExoticComponent<MobileTabbarProps & React.RefAttributes<HTMLElement>>;

/** A tab: { id, label, count, href } or [id, label, count?, href?]. */
export type PageTab = { id: string; label: React.ReactNode; count?: number; href?: string } | [id: string, label: string, count?: number, href?: string];
export interface PageHeaderProps {
  /** The big title (its letters roll up, again when it changes). */
  title: string;
  /** Small coloured line above it. */
  eyebrow?: React.ReactNode;
  /** A line of text under it. */
  sub?: React.ReactNode;
  /** Buttons on the right. */
  actions?: React.ReactNode;
  /** Tabs under it. Inside AppShell the current item's sub-pages are used by themselves; false hides them. */
  tabs?: PageTab[] | false;
  /** The chosen tab's id (for your own tabs). */
  value?: string;
  /** Called with the id when a button tab (one without href) is clicked. */
  onTabChange?: (id: string) => void;
  /** Number badges on the tabs: { tabId: n }. */
  counts?: Record<string, number>;
  className?: string;
  /** sections: the tabs' name for screen readers. */
  words?: ShellWords;
}
/** The top of a page. ref → the <header>. */
export const PageHeader: React.ForwardRefExoticComponent<PageHeaderProps & React.RefAttributes<HTMLElement>>;

export interface AppShellProps extends ShellNavProps {
  brand?: ShellBrand;
  user?: ShellUser | null;
  /** Topbar parts: search, theme, bell, primary, and extra (React nodes before the theme switch). */
  top?: { search?: TopbarProps['search']; theme?: boolean; bell?: TopbarProps['bell']; primary?: TopbarProps['primary']; extra?: React.ReactNode };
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
  keys?: Array<{ key: string; label: string; run?: (shell: ShellApi) => void }>;
  /** Extra groups at the top of the ⌘K palette: (q) → [{ label, items: [{ title, sub, icon, run }] }]. */
  search?: (query: string) => Array<{ label: string; items: Array<{ title: string; sub?: string; icon?: string; run?: () => void }> }>;
  /** Prefix for saved choices: '<key>:pinned', '<key>:theme'. Default 'gecko'. */
  storageKey?: string;
  /** With nothing saved, narrower windows start as a rail. Default 1280. */
  railBreakpoint?: number;
  /** Phone layout at this width and below (also sets the overlays' config.mobile). Default 760. */
  mobile?: number;
  className?: string;
  /** The page. */
  children?: React.ReactNode;
}
/** What useShell() gives inside <AppShell>. */
export interface ShellApi {
  /** The current item id (null when no item matches) and sub-page id ('' when none). */
  route: { page: string | null; sub: string };
  path: string;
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
/** The whole app frame around your page. */
export function AppShell(props: AppShellProps): React.ReactElement;
/** Inside <AppShell>: the shell's state and actions; null outside. */
export function useShell(): ShellApi | null;
/** A script for <head> that sets the saved theme and rail before the first paint. */
export function shellBootScript(options?: { storageKey?: string; railBreakpoint?: number }): string;

export {};
