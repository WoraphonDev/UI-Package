/* Node: draw every fixture on the server, like Next.js does, and report what throws or warns. */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import fixtures from './all';

export function renderAll() {
  const out: { name: string; html: string; problems: string[] }[] = [];
  const log = () => {};
  for (const f of fixtures) {
    const problems: string[] = [];
    const orig = console.error, origWarn = console.warn;
    console.error = (...a: unknown[]) => problems.push('console.error on the server: ' + a.map(String).join(' ').slice(0, 300));
    console.warn = (...a: unknown[]) => problems.push('console.warn on the server: ' + a.map(String).join(' ').slice(0, 300));
    let html = '';
    try { html = renderToString(<StrictMode>{f.render({ log })}</StrictMode>); }
    catch (e) { problems.push('throws on the server: ' + ((e as Error)?.stack || e)); }
    finally { console.error = orig; console.warn = origWarn; }
    out.push({ name: f.name, html, problems });
  }
  return out;
}
