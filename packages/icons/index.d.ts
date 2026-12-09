/* Types for @gecko-ui-kit/icons (hand-written; checked by npm run check:types). */

/** Names of the built-in icons. Any name added with register() works too. */
export type BuiltInIconName =
  | 'logo' | 'today' | 'rota' | 'people' | 'hiring' | 'pay' | 'reviews' | 'kit' | 'tools' | 'settings'
  | 'help' | 'panel' | 'search' | 'bell' | 'moon' | 'sun' | 'plus' | 'check' | 'close' | 'chevR' | 'chevL'
  | 'down' | 'arrowR' | 'sort' | 'plane' | 'alert' | 'mail' | 'user' | 'coffee' | 'heart' | 'book' | 'bike'
  | 'piggy' | 'card' | 'chat' | 'box' | 'thermo' | 'edit' | 'eye' | 'send' | 'play' | 'pause' | 'list'
  | 'cards' | 'table' | 'clock' | 'phone' | 'pin' | 'trash' | 'download' | 'printer' | 'refresh' | 'key'
  | 'wrench' | 'clap' | 'flag' | 'store' | 'cake' | 'tag' | 'menu' | 'filter' | 'grip' | 'wallet' | 'sparkle'
  | 'laptop' | 'tablet' | 'knife' | 'shirt' | 'moto' | 'qr' | 'scan' | 'coffeeBean' | 'home' | 'calendar'
  | 'layers' | 'zap' | 'lock' | 'globe' | 'code' | 'copy' | 'external' | 'sliders' | 'move' | 'type'
  | 'droplet' | 'star' | 'image' | 'cursor' | 'bolt' | 'minus' | 'dots' | 'info' | 'window' | 'sidebar'
  | 'mobile' | 'desktop' | 'folder' | 'folderOpen' | 'file' | 'upload';
/** A built-in icon name, or one you added with register(). Unknown names draw 'sparkle'. */
export type IconName = BuiltInIconName | (string & {});

export interface IconOptions {
  /** Width and height in px (default: 1em from the .gk-ico CSS). */
  size?: number;
  /** Line width (1.7). */
  stroke?: number;
}

/** The SVG inside each icon (paths only, no <svg> wrapper), by name. register() adds to it. */
export const PATHS: Record<string, string>;
/** Every icon name, for pickers and docs (register() adds to it). */
export const ICONS: string[];
/** Add or replace an icon: register('rocket', '<path d="…"/>'). */
export function register(name: string, paths: string): void;
/** How icon() draws: 'inline' (default, each icon carries its paths) or 'sprite' (a <use> pointing at iconSprite()). */
export type IconMode = 'inline' | 'sprite';
export interface IconModeOptions {
  /** Sprite mode only: point at a sprite file on the same site ('/icons.svg', made by saving iconSprite()) instead of
      a sprite inside the page. The browser downloads it once and keeps it for every page. */
  url?: string;
}
/** Switch icon() between inline SVG (default) and sprite mode. In sprite mode put iconSprite() once in the page
    (or save it as a file and pass { url }). */
export function setIconMode(mode: IconMode, options?: IconModeOptions): void;
/** The current mode set by setIconMode() ('inline' by default). */
export function getIconMode(): IconMode;
/** The id of an icon's <symbol> in the sprite: iconId('search') → 'gk-i-search' (unknown names → 'gk-i-sparkle'). */
export function iconId(name: IconName): string;
/** One hidden <svg> with each icon once as a <symbol>; put it once near the top of <body>.
    names: only these icons (smaller); leave out for every icon, including ones added with register(). */
export function iconSprite(names?: readonly IconName[]): string;
/** Inline SVG string: icon('check'), icon('bell', 'big', { size: 20 }). Unknown names fall back to 'sparkle'. */
export function icon(name: IconName, cls?: string, options?: IconOptions): string;
export default icon;
