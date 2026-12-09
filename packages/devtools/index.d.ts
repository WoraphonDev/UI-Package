/* Types for @gecko-ui-kit/devtools. */
export interface FoundPiece {
  el: HTMLElement;
  /** The piece's name (data-gk), e.g. 'carousel'. */
  name: string;
  /** Its data-gk-id, or ''. */
  id: string;
  /** When it is built: 'load', 'visible', 'idle', 'media:(…)'. */
  when: string;
  options: Record<string, unknown>;
  state: 'built' | 'loading' | 'waiting' | 'not built';
  /** Set when its options are not valid JSON. */
  error?: string;
}
export interface Issue {
  el: Element;
  /** name: a control with no name · alt: a photo with no alt · label: a field with no label · contrast: faint text. */
  kind: 'name' | 'alt' | 'label' | 'contrast';
  message: string;
}
export interface ScanResult {
  islands: FoundPiece[];
  /** How many of each component the page draws ('btn', 'card', …), most first. */
  components: { name: string; count: number }[];
  issues: Issue[];
  strictCsp: boolean;
}
/** What the panel shows, as data. */
export function scan(root?: Document | Element, options?: { contrast?: boolean; max?: number }): ScanResult;
/** The name a screen reader would read for an element, roughly. */
export function nameOf(el: Element): string;
/** A computed colour ('rgb(…)', 'rgba(…)', 'color(srgb …)') → [r, g, b, a], or null. */
export function parseColor(color: string): [number, number, number, number] | null;
/** WCAG contrast ratio of two [r, g, b] colours (1 to 21). */
export function contrast(a: number[], b: number[]): number;
export interface DevtoolsHandle {
  refresh(): ScanResult;
  open(): void;
  close(): void;
  destroy(): void;
}
/** The panel inside an element or shadow root you give (Astro's dev toolbar uses this). */
export function panel(container: Element | ShadowRoot, options?: { inline?: boolean; open?: boolean; root?: Document | Element }): DevtoolsHandle;
/** The "Gecko" button in the corner and its panel. Only while you develop. */
export function devtools(options?: { open?: boolean; root?: Document | Element }): DevtoolsHandle;
