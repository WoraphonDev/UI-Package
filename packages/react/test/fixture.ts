import type { ReactNode } from 'react';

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
  /** Values the fixture's components reported (push to it from your onChange: log('change', v)). */
  log: (...entry: unknown[]) => void;
  logged: unknown[][];
}

/**
 * One test case. render() is drawn on the server (renderToString), then hydrated in the browser inside
 * <StrictMode> on a desktop (light) and a phone (dark, reduced motion). check() returns a problem as a string,
 * or nothing when all is well. After every check the component is unmounted, and nothing may be left on screen.
 */
export interface Fixture {
  /** Unique, e.g. 'Rating · controlled'. */
  name: string;
  render: (t: { log: Tools['log'] }) => ReactNode;
  check?: (root: HTMLElement, t: Tools) => Promise<string | void> | string | void;
}
