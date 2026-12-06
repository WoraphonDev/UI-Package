/* Browser: hydrate the server HTML of every fixture, run its check, unmount it; then mount it once more from
   scratch and unmount it again. */
import { createSSRApp, createApp, nextTick, type App, type Component } from 'vue';
import { GeckoUI } from '@gecko-ui-kit/vue';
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

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function makeApp(f: (typeof fixtures)[number], ssr: boolean, box: { state: Record<string, any>; logged: unknown[][] }): App {
  const log = (...a: unknown[]) => { box.logged.push(a); };
  const comp: Component = { name: 'Fixture', template: f.template, setup: () => ({ log, ...(box.state = f.setup?.({ log }) ?? {}) }) };
  const app = (ssr ? createSSRApp : createApp)(comp);
  app.use(GeckoUI);
  app.config.warnHandler = (msg, _i, trace) => report('Vue warning: ' + msg + (trace ? ' ' + trace.trim().split('\n')[0] : ''), f.name);
  app.config.errorHandler = (err) => report('error: ' + ((err as Error)?.stack || err), f.name);
  return app;
}

function tools(root: HTMLElement, box: { state: Record<string, any>; logged: unknown[][] }): Tools {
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
    log: (...a) => box.logged.push(a),
    get logged() { return box.logged; },
    get state() { return box.state; },
    async tick() { await nextTick(); await sleep(20); },
  };
}

const seen = new WeakSet<Element>();
const visibleOutside = (mark: boolean) => [...document.body.children].filter((el) => !el.matches('section[data-fx], script, #gecko-test-skip'))
  .flatMap((el) => [el, ...el.querySelectorAll('*')])
  .filter((el) => !seen.has(el)).filter((el) => { const r = (el as HTMLElement).getBoundingClientRect?.(); return r && r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none'; })
  .map((el) => { if (mark) seen.add(el); return el; }).map((el) => `<${el.tagName.toLowerCase()} class="${(el as any).className?.baseVal ?? (el as HTMLElement).className}">`);

async function leftovers(sec: HTMLElement, when: string) {
  let left = visibleOutside(false);
  for (let waited = 0; left.length && waited < 1500; waited += 100) { await sleep(100); left = visibleOutside(false); }
  left = visibleOutside(true);
  if (left.length) report(`left on screen after ${when}: ` + [...new Set(left)].slice(0, 5).join(' '));
  if ([...sec.childNodes].some((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent!.trim()))) report(`section not empty after ${when}`);
}

/* One fixture at a time: show its server HTML, hydrate it, check it, unmount it, mount it again, unmount it.
   Only one is on screen, so a fixed sidebar or a sticky bar of another fixture never covers it. */
async function checkAll(names?: string[]) {
  for (const f of fixtures) {
    if (names && !names.includes(f.name)) continue;
    const sec = document.querySelector<HTMLElement>(`section[data-fx="${CSS.escape(f.name)}"]`);
    if (!sec) continue;
    current = f.name;
    sec.classList.add('gk-is-on'); scrollTo(0, 0);
    const box = { state: {} as Record<string, any>, logged: [] as unknown[][] };
    let app: App | null = null;
    try { app = makeApp(f, true, box); app.mount(sec); } catch (e) { report('hydrate throws: ' + ((e as Error)?.stack || e)); }
    await sleep(250);
    if (!sec.childElementCount && !sec.textContent!.trim()) report('renders nothing');
    if (document.documentElement.scrollWidth > innerWidth + 1) report(`wider than the screen by ${document.documentElement.scrollWidth - innerWidth}px (sideways scroll)`);
    if (f.check) {
      try {
        const res = await Promise.race([Promise.resolve(f.check(sec, tools(sec, box))), sleep(15000).then(() => 'check took longer than 15 s')]);
        if (res) report(String(res));
      } catch (e) { report('check throws: ' + ((e as Error)?.stack || e)); }
    }
    await sleep(60);
    try { app?.unmount(); } catch (e) { report('unmount throws: ' + ((e as Error)?.stack || e)); }
    await leftovers(sec, 'unmount');
    // again, from scratch (a second mount must work and clean up as well as the first)
    sec.textContent = '';
    try {
      const again = makeApp(f, false, { state: {}, logged: [] });
      again.mount(sec); await sleep(150);
      if (!sec.childElementCount && !sec.textContent!.trim()) report('renders nothing when mounted a second time');
      again.unmount();
    } catch (e) { report('second mount throws: ' + ((e as Error)?.stack || e)); }
    await leftovers(sec, 'the second unmount');
    sec.classList.remove('gk-is-on');
  }
  current = '(page)';
  return problems;
}

(window as any).__gecko = { checkAll, problems, names: fixtures.map((f) => f.name) };
