/* The shell's HTML, without the DOM: the sidebar, topbar, page header and body, and the phone tab bar, as strings.
   createShell() draws with these in the browser and renderShell() on a server (Node, Astro), so both give the same
   markup and the browser can take over a frame the server drew.

   frame(config, state) → { opt, W, …, sideHTML(), topHTML(), pageHTML(route), tabbarHTML() }
   state is read when a builder runs: { route, subsShut, rail(), bell, api, failed(error, route) }. */
import { icon } from '@gecko-ui-kit/icons';
import { esc, localized, burgerIcon } from '@gecko-ui-kit/motion';
import { av, empty } from '@gecko-ui-kit/components';
import { createRouter, isPattern } from './router.js';

/** Every text the shell shows (English). createShell({ words: { search: 'ค้นหา', more: 'เพิ่มเติม' } }) changes the ones you pass.
    Same keys as WORDS in @gecko-ui-kit/react (src/shell.js): keep the two maps alike. */
export const WORDS = localized('shell', {
  sidebar: 'Sidebar', main: 'Main', collapse: 'Collapse sidebar', expand: 'Expand sidebar', collapseTip: 'Collapse  [', expandTip: 'Expand  [',
  account: 'account', open: 'Open', menu: 'Open menu', breadcrumb: 'Breadcrumb', search: 'Search', searchPlaceholder: 'Search…', searchKey: '⌘K',
  theme: 'Switch theme', themeTip: 'Theme', bell: 'Notifications', primary: 'New', tabs: 'Tabs', more: 'More', sections: 'Sections',
  shortcuts: 'Keyboard shortcuts', replay: 'Replay intro', searchPages: 'Search pages…', goTo: 'Go to', toggleRail: 'Collapse / expand sidebar',
  thisList: 'This list', close: 'Close', empty: 'Nothing here yet', emptyHint: 'Add a page for this route.',
  loadFailed: 'This page could not load', loadFailedHint: 'Check the connection and try again.', retry: 'Try again', loading: 'Loading page',
});

/** A nav item's badge number (count may be a number or a function). */
export const countOf = (n) => (typeof n.count === 'function' ? n.count() : n.count) ?? 0;

export function frame(cfg, st) {
  const opt = {
    mount: '#app', home: null, tabs: true, intro: true, shortcuts: true, storageKey: 'gecko',
    railBreakpoint: 1280, mobile: 760, crumbsRoot: '', end: [], pages: {}, top: {}, user: null, tabbar: null,
    router: 'hash', base: '', redirects: {}, beforeEach: null,
    ...cfg,
  };
  const W = { ...WORDS, ...opt.words };
  const NAV = opt.nav || [];
  const END = opt.end || [];
  const ALL = [...NAV.flatMap((n) => n.items), ...END];
  const ORDER = ALL.map((i) => i.id);
  const SUBS = Object.fromEntries(ALL.filter((i) => i.subs?.length).map((i) => [i.id, i.subs]));
  const HOME = opt.home || ORDER[0];
  const TAB = opt.tabbar || ORDER.slice(0, 4);

  /* ---------------- router ---------------- */
  const HISTORY = opt.router === 'history';
  const BASE = HISTORY ? '/' + String(opt.base || '').replace(/^\/+|\/+$/g, '') : '';
  const make = () => createRouter({ order: ORDER, subs: SUBS, home: HOME, pages: opt.pages, redirects: opt.redirects });
  let inner = make();
  /** resolve / redirect; built again when setPage() adds a page key it did not know. */
  const router = { resolve: (p) => inner.resolve(p), redirect: (p) => inner.redirect(p) };
  /** Put a page in (or replace one). A new key (a new 'rent/:id' pattern) makes the router learn it. */
  const setPage = (id, page) => { const fresh = !(id in opt.pages); opt.pages[id] = page; if (fresh) inner = make(); };
  /** A path ('rent/cb500x?x=1', '/rent', '#/rent', or a full address in this app) → 'rent/cb500x?x=1'. */
  const clean = (to) => {
    let t = String(to ?? '');
    if (HISTORY && /^https?:/.test(t)) { const u = new URL(t); t = u.pathname + u.search; }
    if (HISTORY && BASE !== '/' && (t === BASE || t.startsWith(BASE + '/') || t.startsWith(BASE + '?'))) t = t.slice(BASE.length);
    return t.replace(/^[#/]+/, '');
  };
  /** The link for a path: '#/rent/cb500x' (hash) or '/app/rent/cb500x' (history). */
  const link = (to) => { const p = clean(to); return HISTORY ? (BASE === '/' ? '/' : BASE + '/') + p : `#/${p}`; };
  /** A nav page or sub-page's link. */
  const href = (page, sub) => link(`${page}${sub ? '/' + sub : ''}`);
  const fullPath = (r) => r.path + (String(r.query) ? '?' + r.query : '');
  // a page still waiting for its code (() => import(…)) counts as no page until it is loaded (src/pages.js)
  const live = (p) => (typeof p === 'function' ? null : p);
  const pageOf = (r) => (isPattern(r.key) || r.notFound ? live(opt.pages[r.key]) : live(opt.pages[`${r.page}/${r.sub}`] ?? opt.pages[r.page]) ?? opt.fallback?.(r));
  const itemOf = (id) => ALL.find((n) => n.id === id);

  /* ---------------- sidebar ---------------- */
  const brand = opt.brand || { name: 'App' };
  const user = opt.user;
  const navItem = (n) => {
    const route = st.route, subsShut = st.subsShut;
    const on = n.id === route.page, c = countOf(n), subs = SUBS[n.id], open = on && subs && !st.rail();
    const exp = open ? ` aria-expanded="${!subsShut}" aria-controls="gk-snav-subs-${n.id}"` : '';
    return `<div class="gk-snav__wrap"><a class="gk-snav__item" data-id="${n.id}" href="${href(n.id)}" ${on ? 'aria-current="page"' : ''}${exp} aria-label="${esc(n.label)}">${icon(n.icon)}<span class="gk-snav__label">${esc(n.label)}</span>${c > 0 ? `<span class="gk-snav__count">${c}</span>` : ''}${subs && !c ? icon('chevR', 'gk-snav__chev') : ''}</a>${open ? `<div class="gk-snav__subs" id="gk-snav-subs-${n.id}"${subsShut ? ' hidden' : ''}>${subs.map(([id, l]) => `<a href="${href(n.id, id)}" ${id === route.sub ? 'aria-current="page"' : ''}>${esc(l)}</a>`).join('')}</div>` : ''}</div>`;
  };
  const sideHTML = () => `
    <div class="gk-side__head">
      <a class="gk-brand" href="${esc(brand.href || href(HOME))}" aria-label="${esc(brand.name)}"><span class="gk-mark">${brand.html ?? icon(brand.icon || 'logo')}</span><span class="gk-brand__text"><b>${esc(brand.name)}</b>${brand.sub ? `<small>${esc(brand.sub)}</small>` : ''}</span></a>
      <button type="button" class="gk-collapse" aria-label="${esc(W.collapse)}" data-tip="${esc(W.collapseTip)}">${icon('panel')}</button>
    </div>
    <nav class="gk-snav" aria-label="${esc(W.main)}"><span class="gk-snav__pill"></span>
      ${NAV.map((grp) => `<div class="gk-snav__group">${grp.label ? `<span class="gk-side__group">${esc(grp.label)}</span>` : ''}${grp.items.map(navItem).join('')}</div>`).join('')}
      ${END.length ? `<div class="gk-snav__group gk-snav__group--end">${END.map(navItem).join('')}</div>` : ''}
    </nav>
    ${user ? `<div class="gk-side__foot"><button type="button" class="gk-side__me" aria-label="${esc(user.name)} — ${esc(W.account)}">${av(user, '', user.online ?? true)}<span class="gk-cell__text"><b>${esc(user.name)}</b>${user.role ? `<small>${esc(user.role)}</small>` : ''}</span>${icon('sort')}</button></div>` : ''}`;

  /* ---------------- topbar ---------------- */
  const T = opt.top;
  const crumbs = () => {
    const route = st.route;
    const it = itemOf(route.page); const s = SUBS[route.page]?.find(([id]) => id === route.sub)?.[1];
    const here = isPattern(route.key) || !it ? headOf(route).title : '';   // a detail page (rent/:id) or the 404 page
    return `${opt.crumbsRoot ? `<span>${esc(opt.crumbsRoot)}</span>${icon('chevR')}` : ''}${it ? `<a href="${href(route.page)}">${esc(it.label)}</a>` : ''}${s ? `${icon('chevR')}<b>${esc(s)}</b>` : ''}${here ? `${it ? icon('chevR') : ''}<b>${esc(here)}</b>` : ''}`;
  };
  const topHTML = () => {
    const bellCount = st.bell;
    return `<div class="gk-top__in">
      <button type="button" class="gk-iconbtn gk-top__menu" aria-label="${esc(W.menu)}">${burgerIcon()}</button>
      <nav class="gk-crumbs" aria-label="${esc(W.breadcrumb)}">${crumbs()}</nav>
      ${T.search !== false ? `<button type="button" class="gk-search" aria-label="${esc(W.search)}">${icon('search')}<span>${esc(T.search?.placeholder || W.searchPlaceholder)}</span><kbd>${esc(W.searchKey)}</kbd></button>` : ''}
      ${T.html || ''}
      ${T.theme !== false ? `<button type="button" class="gk-iconbtn gk-top__theme" aria-label="${esc(W.theme)}" data-tip="${esc(W.themeTip)}">${icon('moon', 'gk-i-moon')}${icon('sun', 'gk-i-sun')}</button>` : ''}
      ${T.bell ? `<button type="button" class="gk-iconbtn gk-top__bell" aria-label="${esc(W.bell)}" data-tip="${esc(W.bell)}">${icon('bell')}<span class="gk-bell__n" ${bellCount ? '' : 'hidden'}>${bellCount}</span></button>` : ''}
      ${T.primary ? `<button type="button" class="gk-btn gk-btn--primary gk-top__new gk-magnetic" data-tip="${esc(T.primary.tip || '')}">${icon(T.primary.icon || 'plus')}<span>${esc(T.primary.label || W.primary)}</span></button>` : ''}
    </div>`;
  };

  /* ---------------- pages ---------------- */
  // while a page waits for load() (or it failed) there is no route.data yet: its own head is not asked
  const ready = (r) => !r.waiting && !r.loadError;
  const headOf = (r) => (ready(r) ? pageOf(r)?.head?.(r.sub, st.api, r) : null) ?? { title: itemOf(r.page)?.label ?? (ready(r) ? r.page : ''), sub: '' };
  const showTabs = (r) => SUBS[r.page] && r.sub && (itemOf(r.page)?.tabs ?? opt.tabs);
  /** The page's body HTML; when it throws, the error page (pages.error) if there is one. */
  const bodyOf = (r, pg = pageOf(r)) => {
    if (r.loadError) return loadErrorHTML(r);
    if (r.waiting) return pg?.skeleton?.(r.sub, st.api, r) ?? opt.skeleton?.(r) ?? skeletonHTML();
    if (!pg) return '';
    try { return pg.body(r.sub, st.api, r); } catch (err) { return st.failed(err, r); }
  };
  /** The page's code or data did not come: say so, with a button that tries again (createShell wires it). */
  const loadErrorHTML = () => empty('alert', esc(W.loadFailed), `${esc(W.loadFailedHint)}</p><p><button type="button" class="gk-btn gk-btn--primary" data-gk-retry>${esc(W.retry)}</button>`);
  /** Grey blocks while a page that opens first is not ready (a page's own skeleton() wins). */
  const skeletonHTML = () => `<div class="gk-page-skel" role="status" aria-label="${esc(W.loading)}"><span></span><span></span><span></span></div>`;
  const pageHTML = (r) => {
    const pg = pageOf(r), head = headOf(r);
    return `<div class="page page--${r.page}" data-page="${r.page}">
      <header class="gk-phead"><div class="gk-phead__text">${head.eyebrow ? `<span class="gk-phead__eyebrow">${head.eyebrow}</span>` : ''}<h1 data-text="${esc(head.title)}">${esc(head.title)}</h1>${head.sub ? `<p>${head.sub}</p>` : ''}</div>${head.actions ? `<div class="gk-phead__actions">${head.actions}</div>` : ''}</header>
      ${showTabs(r) ? `<nav class="gk-tabs" aria-label="${esc(W.sections)}"><span class="gk-tabs__line"></span>${SUBS[r.page].map(([id, l]) => { const c = pg?.counts?.()[id]; return `<a href="${href(r.page, id)}" ${id === r.sub ? 'aria-current="page"' : ''}>${esc(l)}${c ? `<span class="gk-badge">${c}</span>` : ''}</a>`; }).join('')}</nav>` : ''}
      <div class="page__body">${pg || r.loadError || r.waiting ? bodyOf(r, pg) : empty('sparkle', esc(W.empty), esc(W.emptyHint))}</div></div>`;
  };
  // <title> and the head tags: the config's meta, then the page's own (see setMeta / metaList in components)
  const metaOf = (m, r) => (typeof m === 'function' ? m(r, st.api) : m) || null;
  /** null when neither the config nor the page has meta (then only <title> changes). */
  const metaFor = (r) => {
    const site = metaOf(opt.meta, r), own = ready(r) ? metaOf(pageOf(r)?.meta, r) : null;
    if (!site && !own) return null;
    return { siteName: brand.name, ...(opt.titleSuffix != null ? { titleSuffix: opt.titleSuffix } : {}), ...site, title: headOf(r).title, ...own };
  };
  const plainTitle = (r) => `${headOf(r).title}${opt.titleSuffix ?? (brand.name ? ' · ' + brand.name : '')}`;

  /* ---------------- mobile tab bar ---------------- */
  const tabbarHTML = () => `<span class="gk-tabbar__line"></span>${TAB.map((id) => { const it = itemOf(id); return `<a href="${href(id)}" data-id="${id}" ${st.route.page === id ? 'aria-current="page"' : ''}>${icon(it.icon)}<small>${esc(it.label)}</small></a>`; }).join('')}${ALL.length > TAB.length ? `<button type="button" data-more>${icon('menu')}<small>${esc(W.more)}</small></button>` : ''}`;

  /** The whole frame inside the mount element; view: the page HTML for <main> ('' in the browser, filled after). */
  const frameHTML = (view = '') => `<aside class="gk-side" id="gk-side" aria-label="${esc(W.sidebar)}">${sideHTML()}</aside><div class="gk-t-main"><header class="gk-top">${topHTML()}</header><main class="gk-view" tabindex="-1">${view}</main></div><nav class="gk-tabbar" aria-label="${esc(W.tabs)}">${tabbarHTML()}</nav><div class="gk-side__scrim"></div>`;

  return {
    opt, W, NAV, END, ALL, ORDER, SUBS, HOME, TAB, HISTORY, BASE, router, setPage, clean, link, href, fullPath, pageOf, itemOf,
    brand, user, T, sideHTML, crumbs, topHTML, headOf, showTabs, bodyOf, pageHTML, metaFor, plainTitle, tabbarHTML, frameHTML,
  };
}
