/* Node: draw every fixture on the server, like Nuxt does, and report what throws or warns. */
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { GeckoUI } from '@gecko-ui-kit/vue';
import fixtures from './all';

export async function renderAll() {
  const out: { name: string; html: string; problems: string[] }[] = [];
  const log = () => {};
  for (const f of fixtures) {
    const problems: string[] = [];
    const orig = console.error, origWarn = console.warn;
    console.error = (...a: unknown[]) => problems.push('console.error on the server: ' + a.map(String).join(' ').slice(0, 300));
    console.warn = (...a: unknown[]) => problems.push('console.warn on the server: ' + a.map(String).join(' ').slice(0, 300));
    let html = '';
    try {
      const app = createSSRApp({ name: 'Fixture', template: f.template, setup: () => ({ log, ...f.setup?.({ log }) }) });
      app.use(GeckoUI);
      app.config.warnHandler = (msg, _i, trace) => problems.push('Vue warning on the server: ' + msg + (trace ? ' ' + trace.trim().split('\n')[0] : ''));
      app.config.errorHandler = (err) => problems.push('error on the server: ' + ((err as Error)?.stack || err));
      html = await renderToString(app);
    } catch (e) { problems.push('throws on the server: ' + ((e as Error)?.stack || e)); }
    finally { console.error = orig; console.warn = origWarn; }
    out.push({ name: f.name, html, problems });
  }
  return out;
}
