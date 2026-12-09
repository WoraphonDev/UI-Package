/* renderShell(config, url): the app frame for one address as HTML, on a server (Node, Astro, any SSR), with no
   window or document. Same config as createShell, same router (history mode + base, :params, query, redirects, 404),
   same markup, so the browser shows a whole page before any JS runs, and createShell takes it over.

   const { html, head, status } = renderShell(config, Astro.url);
   html   the mount element with the frame inside: <div id="app" class="gk-t-app" data-gk-shell="server" …>…</div>
   head   <title> and the meta tags (the config's meta + the page's), for <head>
   status 200, or 404 when no page matched (pages['404'] is drawn)
   redirect  the address to send a 301 to when the path was an old one (redirects), else null
   route  the route, as app.route() gives it in the browser

   Not run on the server: beforeEach (check sign-in on the server yourself), page mount() / headMount(), and the
   saved rail and theme choices (the browser puts them back when createShell runs).
   A page's head / body / meta get an `app` with route() and href(); the rest does nothing there (app.server is true). */
import { esc } from '@gecko-ui-kit/motion';
import { metaList } from '@gecko-ui-kit/components';
import { frame } from './frame.js';

const noop = () => {};
/** One head tag as HTML, marked data-gk-meta like setMeta's own, so the browser updates these instead of adding more. */
const tagHTML = (t) => {
  if (t.tag === 'title') return `<title>${esc(t.text)}</title>`;
  const at = Object.entries(t.attrs || {}).map(([k, v]) => ` ${k}="${esc(v)}"`).join('') + ` data-gk-meta="${esc(t.key)}"`;
  return t.tag === 'script' ? `<script${at}>${t.text}</script>` : `<${t.tag}${at}>`;
};

export function renderShell(cfg = {}, url = '') {
  let route, broke = false;
  const api = {
    server: true, route: () => route, href: (to) => F.link(to),
    go: noop, refresh: noop, refreshCounts: noop, setRail: noop, isRail: () => false, setBell: noop, intro: noop,
    shortcuts: noop, palette: noop, destroy: noop, setPage: noop, on: () => noop,
    el: { root: null, side: null, view: null, top: null },
  };
  const failed = (err, r) => {   // a body that throws: the error page when there is one, else the error goes up
    broke = true;
    if (!F.opt.pages.error) throw err;
    return F.opt.pages.error.body(err, api, r);
  };
  const F = frame(cfg, { get route() { return route; }, subsShut: false, rail: () => false, bell: cfg.top?.bell?.count ?? 0, api, failed });

  // the path this app sees: after the base (history mode) or after '#/' (hash mode: browsers do not send the hash,
  // so a server only knows it when you pass it)
  const u = String(url ?? '');
  const hash = u.indexOf('#');
  const start = F.HISTORY ? F.clean(hash < 0 ? u : u.slice(0, hash)) : (hash < 0 ? '' : F.clean(u.slice(hash)));
  const moved = F.router.redirect(start);
  route = F.router.resolve(moved ?? start);

  const main = F.pageHTML(route);
  const meta = F.metaFor(route);
  const head = meta ? metaList(meta).map(tagHTML).join('\n') : `<title>${esc(F.plainTitle(route))}</title>`;
  const id = typeof F.opt.mount === 'string' && /^#[\w-]+$/.test(F.opt.mount) ? ` id="${F.opt.mount.slice(1)}"` : '';
  // a page that failed on the server is drawn again by the browser (no data-gk-shell), so its mount() sees its own HTML
  const mark = broke ? '' : ` data-gk-shell="server" data-gk-path="${esc(F.fullPath(route))}"`;
  const html = `<div${id} class="gk-t-app"${mark}>${F.frameHTML(main)}</div>`;
  return { html, head, status: route.notFound ? 404 : 200, redirect: moved != null ? F.link(F.fullPath(route)) : null, route };
}
