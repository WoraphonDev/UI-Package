/* Browser: hydrate the server HTML of every fixture inside <StrictMode>, run its check, unmount it. */
import { StrictMode, Component, type ReactNode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import fixtures from './all';
import type { Tools } from './fixture';

type Problem = { fx: string; what: string };
const problems: Problem[] = [];
let current = '(page)';
const report = (what: string, fx = current) => problems.push({ fx, what });
const origError = console.error;
console.error = (...a: unknown[]) => { report('console.error: ' + a.map((x) => (x instanceof Error ? x.message : String(x))).join(' ').slice(0, 400)); origError(...a); };
const origWarn = console.warn;
console.warn = (...a: unknown[]) => { report('console.warn: ' + a.map(String).join(' ').slice(0, 300)); origWarn(...a); };
addEventListener('error', (e) => report('error: ' + (e.error?.stack || e.message)));
addEventListener('unhandledrejection', (e) => report('unhandled rejection: ' + (e.reason?.stack || e.reason)));

class Boundary extends Component<{ name: string; children: ReactNode }, { err: unknown }> {
  state = { err: null as unknown };
  static getDerivedStateFromError(err: unknown) { return { err }; }
  componentDidCatch(err: unknown) { report('render error: ' + ((err as Error)?.stack || err), this.props.name); }
  render() { return this.state.err ? null : this.props.children; }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const roots = new Map<string, Root>();

/* One fixture at a time: show its server HTML, hydrate it, check it, unmount it, hide it again.
   Only one is on screen, so a fixed sidebar or a sticky bar of another fixture never covers it. */
function hydrate(f: (typeof fixtures)[number], sec: HTMLElement) {
  const logged: unknown[][] = []; (sec as any).__logged = logged;
  const log = (...a: unknown[]) => { logged.push(a); };
  try {
    roots.set(f.name, hydrateRoot(sec, <StrictMode><Boundary name={f.name}>{f.render({ log })}</Boundary></StrictMode>, {
      onRecoverableError: (e: unknown) => report('hydration: ' + ((e as Error)?.message || e), f.name),
    }));
  } catch (e) { report('hydrate throws: ' + ((e as Error)?.stack || e), f.name); }
}

function tools(root: HTMLElement): Tools {
  const find = (t: Element | string | null) => (typeof t === 'string' ? root.querySelector(t) || document.querySelector(t) : t) as HTMLElement | null;
  return {
    root,
    $: (s) => root.querySelector(s),
    $$: (s) => [...root.querySelectorAll(s)] as any,
    sleep,
    async click(t) { const el = find(t); if (!el) throw new Error(`click: ${String(t)} not found`); el.click(); await sleep(30); },
    async type(t, text) {
      const el = find(t) as HTMLInputElement | null; if (!el) throw new Error(`type: ${String(t)} not found`);
      el.focus();
      const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
      for (const ch of text) { set ? set.call(el, el.value + ch) : (el.value += ch); el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); await sleep(10); }
      el.dispatchEvent(new Event('change', { bubbles: true }));
    },
    async key(t, key, init = {}) {
      const el = find(t); if (!el) throw new Error(`key: ${String(t)} not found`);
      el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
      el.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true, ...init }));
      await sleep(30);
    },
    log: (...a) => (root as any).__logged.push(a),
    get logged() { return (root as any).__logged; },
  };
}

const seen = new WeakSet<Element>();
const visibleOutside = (mark: boolean) => [...document.body.children].filter((el) => !el.matches('section[data-fx], script, #gecko-test-skip'))
  .flatMap((el) => [el, ...el.querySelectorAll('*')])
  .filter((el) => !seen.has(el)).filter((el) => { const r = (el as HTMLElement).getBoundingClientRect?.(); return r && r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none'; })
  .map((el) => { if (mark) seen.add(el); return el; }).map((el) => `<${el.tagName.toLowerCase()} class="${(el as HTMLElement).className?.baseVal ?? (el as HTMLElement).className}">`);

async function checkAll(names?: string[]) {
  for (const f of fixtures) {
    if (names && !names.includes(f.name)) continue;
    const sec = document.querySelector<HTMLElement>(`section[data-fx="${CSS.escape(f.name)}"]`);
    if (!sec) continue;
    current = f.name;
    sec.classList.add('gk-is-on'); scrollTo(0, 0);
    hydrate(f, sec);
    await sleep(250);
    if (!sec.childElementCount && !sec.textContent) report('renders nothing');
    if (document.documentElement.scrollWidth > innerWidth + 1) report(`wider than the screen by ${document.documentElement.scrollWidth - innerWidth}px (sideways scroll)`);
    if (f.check) {
      try {
        const res = await Promise.race([Promise.resolve(f.check(sec, tools(sec))), sleep(15000).then(() => 'check took longer than 15 s')]);
        if (res) report(String(res));
      } catch (e) { report('check throws: ' + ((e as Error)?.stack || e)); }
    }
    await sleep(60);
    try { roots.get(f.name)?.unmount(); } catch (e) { report('unmount throws: ' + ((e as Error)?.stack || e)); }
    let left = visibleOutside(false);
    for (let waited = 0; left.length && waited < 1500; waited += 100) { await sleep(100); left = visibleOutside(false); }
    left = visibleOutside(true);
    if (left.length) report('left on screen after unmount: ' + [...new Set(left)].slice(0, 5).join(' '));
    // React 19 writes <link rel="preload"> for a high-priority image into the server HTML (in a real page it lands in
    // <head>, here in the section) and leaves it there on purpose: that one is React's, not the component's
    if ([...sec.children].some((c) => !c.matches('link[rel="preload"]'))) report('section not empty after unmount');
    sec.classList.remove('gk-is-on');
  }
  current = '(page)';
  return problems;
}

(window as any).__gecko = { checkAll, problems, names: fixtures.map((f) => f.name) };
