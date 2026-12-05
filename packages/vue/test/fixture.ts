/** Helpers a fixture's check() gets. Everything runs inside the test page. */
export interface Tools {
  /** The fixture's own <section>. */
  root: HTMLElement;
  $: <E extends Element = HTMLElement>(sel: string) => E | null;
  $$: <E extends Element = HTMLElement>(sel: string) => E[];
  sleep: (ms: number) => Promise<void>;
  /** Click an element (or the first match of a selector inside root, then in the whole page). */
  click: (target: Element | string | null) => Promise<void>;
  /** Type into an input/textarea like a user (input events per letter). */
  type: (target: Element | string | null, text: string) => Promise<void>;
  /** Press a key on an element (keydown + keyup). */
  key: (target: Element | string | null, key: string, init?: KeyboardEventInit) => Promise<void>;
  /** Values the fixture reported (push to it from a handler: log('change', v)). */
  log: (...entry: unknown[]) => void;
  logged: unknown[][];
  /** What setup() returned (refs are live: state.score.value = 4, then await t.tick()). */
  state: Record<string, any>;
  /** Wait for Vue to apply changes (nextTick + a frame). */
  tick: () => Promise<void>;
}

/**
 * One test case, written the way a Vue / Nuxt app writes it: a template plus the data it uses.
 * The template is drawn on the server (renderToString), then hydrated in the browser on a desktop (light) and a
 * phone (dark, reduced motion); check() runs; the app is unmounted and nothing may be left on screen. Then it is
 * mounted once more from scratch and unmounted again (catches clean-up that only works once).
 * Every component of the package is registered by name (app.use(GeckoUI)), so the template can use <Rating> etc.
 */
export interface Fixture {
  /** Unique, e.g. 'Rating · v-model'. */
  name: string;
  /** The template, as in a .vue file. */
  template: string;
  /** Runs inside setup(): return the refs, data and functions the template uses (log is always there too). */
  setup?: (t: { log: Tools['log'] }) => Record<string, unknown>;
  /** Return a problem as a string, or nothing when all is well. */
  check?: (root: HTMLElement, t: Tools) => Promise<string | void> | string | void;
}
