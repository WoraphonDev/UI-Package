/* @gecko-ui-kit/shell — a full app frame from one config object.
   Sidebar (stretchy pill, sub-menu accordion, collapse to rail with FLIP, hover flyout),
   topbar (breadcrumbs, search → palette, theme reveal, bell, primary action),
   page header (split-letter title, tabs with a stretchy underline), a router (#/hash or real URLs,
   :params, query, 404, redirects, a guard) with direction-aware page swaps, mobile tab bar, keyboard
   shortcuts, intro animation.

   const app = createShell({
     mount: '#app',
     brand: { name: 'Acme', sub: 'Workspace', icon: 'logo' },
     nav: [{ label: 'Main', items: [{ id: 'home', label: 'Home', icon: 'home', subs: [['a','Overview'], ['b','Activity']] }] }],
     end: [{ id: 'settings', label: 'Settings', icon: 'settings' }],
     pages: { home: { head: (sub) => ({ title: 'Home', sub: 'Hello' }), body: (sub) => '<div class="gk-card">…</div>', mount: (el, sub, app) => {} } },
     words: { search: 'ค้นหา', more: 'เพิ่มเติม' },   // optional: any text the shell shows (see WORDS)
   });

   Routing (all optional; without them it works as before, on #/page/sub):
     router: 'history', base: '/app',            // real URLs (/app/rent/cb500x); the server must send this page for every /app/… path
     pages: { 'rent/:id': { head, body, mount } } // a key with :name parts (or a final *) matches many paths;
                                                  // every head / body / mount also gets the route last: { page, sub, params, query, path }
     pages: { 404: {…}, error: { body: (error, app) => html } }   // an unknown path, and a page whose body or mount throws
     meta: { description, image, jsonld… }    // site defaults for <head>; a page's own meta: object | (route, app) => object
                                              // adds to them on every page change (see setMeta in @gecko-ui-kit/components)
     redirects: { 'old/:id': 'rent/:id' },
     beforeEach: (to, from) => isSignedIn() || 'login',   // false stays put, a path goes there instead (may return a Promise)
   app.go('rent/cb500x?from=today') · app.href('rent/cb500x') · app.route() · app.on('route' | 'error', fn)
   app.setPage('rent', page)   // put a new version of a page in (hot reload); the page on screen draws again, same scroll

   Drawn on a server: renderShell(config, url) (src/render.js) gives the same frame as HTML; createShell then finds it
   in mount (data-gk-shell="server") and takes it over: no redraw, no intro, the page's mount() still runs.
*/
import { icon } from '@gecko-ui-kit/icons';
import * as M from '@gecko-ui-kit/motion';
import { g, D, RM, $$, esc } from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import { setMeta } from '@gecko-ui-kit/components';
import * as O from '@gecko-ui-kit/overlays';
import { isPattern } from './src/router.js';
import { frame, countOf } from './src/frame.js';
import { pageFor, needsWait, dataCache, loadData } from './src/pages.js';
export { renderShell, renderShellAsync } from './src/render.js';


/* ---------------- small helpers (no shell state) ---------------- */
/** before 0.2.1 the default prefix was "tandem": carry saved choices (rail, theme) over once */
const carryOldKeys = (KEY) => { try { for (const k of ['pinned', 'theme']) { const old = localStorage.getItem(`tandem:${k}`); if (old !== null && localStorage.getItem(KEY(k)) === null) localStorage.setItem(KEY(k), old); } } catch {} };
/** The list in the keyboard-shortcuts dialog: [['⌘ K or /', 'Search'], …] → <dl> */
const keysHTML = (keys) => `<dl class="gk-keys">${keys.map(([k, v]) => `<dt>${k.split(' ').map((x) => (x === 'or' || x === 'then' ? `<em>${x}</em>` : `<kbd>${x}</kbd>`)).join(' ')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;

export function createShell(cfg) {
  let route, laterGuard = null, subsShut = false, bellCount = 0;
  // the HTML builders (src/frame.js, shared with renderShell): they read the live state through these getters
  const F = frame(cfg, { get route() { return route; }, get subsShut() { return subsShut; }, rail: () => isRail(), get bell() { return bellCount; }, get api() { return api; }, failed: (err, r) => failed(err, r) });
  const { opt, W, ALL, ORDER, SUBS, HOME, TAB, HISTORY, BASE, router, clean, link, href, fullPath, pageOf, itemOf, brand, user, T } = F;
  const KEY = (k) => `${opt.storageKey}:${k}`;
  if (opt.storageKey === 'gecko') carryOldKeys(KEY);
  const listeners = { route: [], error: [], 'before-leave': [], 'after-enter': [] };
  /** Tell app.on() listeners, and the page as a DOM event on the mount element: gk:before-leave, gk:after-enter. */
  const emit = (ev, ...args) => { listeners[ev]?.forEach((f) => f(...args)); mountEl?.dispatchEvent(new CustomEvent(`gk:${ev}`, { detail: args })); };
  const cache = dataCache(opt.prefetchTime ?? 30000);   // data a prefetch fetched, used once by the next visit
  let loadCtl = null, bar = null, persistBox = null, seen = null;
  O.config.mobile = opt.mobile;
  const isMobile = () => innerWidth <= opt.mobile;

  /** The path in the address bar now. */
  const current = () => clean(HISTORY ? location.pathname + location.search : location.hash);
  /** The first page: redirects, then the guard when it answers at once (a Promise is checked after the first draw). */
  {
    const start = current(), moved = router.redirect(start);
    route = router.resolve(moved ?? start);
    const ok = opt.beforeEach?.(route, null);
    if (ok && typeof ok.then === 'function') laterGuard = ok;
    else if (ok === false) route = router.resolve('');
    else if (typeof ok === 'string') route = router.resolve(router.redirect(clean(ok)) ?? clean(ok));
    if (fullPath(route) !== start) history.replaceState(history.state, '', link(fullPath(route)));
  }
  const rank = (r) => ORDER.indexOf(r.page) * 100 + (SUBS[r.page]?.findIndex(([id]) => id === r.sub) ?? 0);

  /* ---------------- rail state ---------------- */
  const root = document.documentElement;
  const isRail = () => root.classList.contains('gk-is-rail');
  try { const p = localStorage.getItem(KEY('pinned')); if (p === '0' || (p === null && innerWidth < opt.railBreakpoint)) root.classList.add('gk-is-rail'); } catch {}

  /* ---------------- sidebar ---------------- */
  const { sideHTML, crumbs, topHTML, headOf, showTabs, bodyOf, pageHTML, tabbarHTML } = F;
  let side, snav, pill, view, flyout = null, flyTimer = null, railTl = null;
  const activeItem = () => snav?.querySelector(`.gk-snav__item[data-id="${route.page}"]`);
  function renderSide(animatePill = true, quiet = false) {
    const tmp = document.createElement('div'); tmp.innerHTML = sideHTML();
    const newNav = tmp.querySelector('.gk-snav'); newNav.querySelector('.gk-snav__pill').replaceWith(pill);
    snav.replaceChildren(...newNav.childNodes);
    const col = side.querySelector('.gk-collapse');
    col.setAttribute('aria-label', isRail() ? W.expand : W.collapse); col.dataset.tip = isRail() ? W.expandTip : W.collapseTip;
    const me = side.querySelector('.gk-side__me'); if (me) { me.toggleAttribute('data-tip', isRail()); if (isRail()) me.dataset.tip = user.name; }
    $$('.gk-collapse, .gk-side__me', side).forEach((x) => (isRail() ? (x.dataset.tipSide = 'right') : delete x.dataset.tipSide));
    const subs = side.querySelector('.gk-snav__subs');
    if (subs && !subs.hidden && !RM() && !quiet) {
      g.fromTo(subs, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity' });
      g.fromTo(subs.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', stagger: 0.03, delay: 0.06, clearProps: 'transform,opacity' });
    }
    M.indicator(pill, activeItem(), { animate: animatePill && !railTl, radius: 14 });
    bindSide();
  }
  /** Same section, another sub-page: only move the highlight; the list stays as it is (no rebuild, no unfold). */
  function markSub() {
    const want = href(route.page, route.sub);
    $$('.gk-snav__subs a', snav).forEach((a) => (a.getAttribute('href') === want ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  }
  function bindSide() {
    $$('.gk-snav__item', snav).forEach((a) => {
      const item = itemOf(a.dataset.id);
      a.addEventListener('pointerenter', () => M.fine.matches && openFly(item, a));
      a.addEventListener('pointerleave', closeFlySoon);
      a.addEventListener('focus', () => openFly(item, a)); a.addEventListener('blur', closeFlySoon);
      // clicking the open section folds / unfolds its sub-pages instead of jumping to its first page
      if (a.hasAttribute('aria-expanded')) a.addEventListener('click', (e) => { e.preventDefault(); toggleSubs(a); });
    });
  }
  /** Fold or unfold the open section's sub-pages (height + fade; the chevron turns in CSS). */
  function toggleSubs(a, open = subsShut) {
    const subs = side.querySelector('.gk-snav__subs'); if (!subs) return;
    subsShut = !open; a.setAttribute('aria-expanded', String(open));
    g.killTweensOf([subs, ...subs.children]);
    if (RM()) { subs.hidden = !open; g.set(subs, { clearProps: 'height,opacity' }); return; }
    if (open) {
      subs.hidden = false;
      g.fromTo(subs, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity' });
      g.fromTo(subs.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', stagger: 0.03, delay: 0.05, clearProps: 'transform,opacity' });
    } else {
      g.to(subs, { height: 0, opacity: 0, duration: 0.28, ease: 'power3.inOut', onComplete: () => { subs.hidden = true; g.set(subs, { clearProps: 'height,opacity' }); } });
    }
  }
  /* rail flyout: hover an icon in the rail to see its label and sub-pages */
  function openFly(item, a) {
    if (!isRail() || isMobile()) return;
    flyTimer?.kill();
    if (flyout?.dataset.id === item.id) return;
    flyout?.remove();
    const subs = SUBS[item.id], c = countOf(item), r = a.getBoundingClientRect();
    flyout = document.createElement('div'); flyout.className = 'gk-flyout'; flyout.dataset.id = item.id; flyout.setAttribute('role', 'menu');
    flyout.innerHTML = `<div class="gk-flyout__head"><b>${esc(item.label)}${c ? `<span class="gk-snav__count">${c}</span>` : ''}</b>${item.blurb ? `<small>${esc(item.blurb)}</small>` : ''}</div>` +
      (subs ? subs.map(([id, l]) => `<a role="menuitem" href="${href(item.id, id)}" ${route.page === item.id && route.sub === id ? 'aria-current="page"' : ''}>${icon('chevR')}${esc(l)}</a>`).join('') : `<a role="menuitem" href="${href(item.id)}" ${route.page === item.id ? 'aria-current="page"' : ''}>${icon('arrowR')}${esc(W.open)} ${esc(item.label.toLowerCase())}</a>`);
    document.body.appendChild(flyout);
    flyout.style.left = side.getBoundingClientRect().right + 10 + 'px';
    flyout.style.top = Math.max(8, Math.min(r.top + r.height / 2 - 30, innerHeight - flyout.offsetHeight - 8)) + 'px';
    flyout.addEventListener('pointerenter', () => flyTimer?.kill()); flyout.addEventListener('pointerleave', closeFlySoon);
    flyout.addEventListener('click', (e) => e.target.closest('a') && closeFly());
    if (!RM()) {
      g.fromTo(flyout, { opacity: 0, x: -10, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.34, ease: 'back.out(1.6)', transformOrigin: '0 30px', clearProps: 'transform,opacity' });
      g.fromTo(flyout.querySelectorAll('a'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', stagger: 0.03, delay: 0.05, clearProps: 'transform,opacity' });
    }
  }
  function closeFlySoon() { flyTimer?.kill(); flyTimer = g.delayedCall(0.18, closeFly); }
  function closeFly() { flyTimer?.kill(); if (!flyout) return; const f = flyout; flyout = null; RM() ? f.remove() : g.to(f, { opacity: 0, x: -6, duration: 0.14, ease: 'power2.in', onComplete: () => f.remove() }); }

  /* rail collapse / expand: FLIP the icons, clip the panel, slide the main column */
  const FLIP = [['.gk-side__head .gk-brand', '.gk-mark'], ['.gk-side__head .gk-collapse', ''], ['.gk-snav__item', '.gk-ico'], ['.gk-side__me', ':scope > .gk-av']];
  const FADE = '.gk-brand__text, .gk-side__group, .gk-snav__label, .gk-snav__chev, .gk-snav__count, .gk-snav__subs, .gk-side__me .gk-cell__text, .gk-side__me > .gk-ico';
  function setRail(rail) {
    railTl?.progress(1);
    if (isRail() === rail) return;
    closeFly();
    const main = document.querySelector('.gk-t-main');
    const apply = () => { root.classList.toggle('gk-is-rail', rail); try { if (innerWidth >= opt.railBreakpoint) localStorage.setItem(KEY('pinned'), rail ? '0' : '1'); } catch {} renderSide(false); };
    if (RM() || isMobile()) { apply(); return; }
    const collect = () => FLIP.flatMap(([s, r]) => $$(s, side).map((el) => ({ el, ref: (r ? el.querySelector(r) : el) ?? el, key: s + (el.dataset?.id ?? '') })));
    const els = collect();
    const w0 = side.offsetWidth, m0 = main.getBoundingClientRect().left;
    root.classList.toggle('gk-is-rail', rail); const w1 = side.offsetWidth, m1 = main.getBoundingClientRect().left; root.classList.toggle('gk-is-rail', !rail);
    const clip = (r) => `inset(0 ${r}px 0 0 round 22px)`;
    const flipIcons = (dur, ease) => {
      const before = new Map(els.map((x) => [x.key, x.ref.getBoundingClientRect()]));
      apply();
      const tl = g.timeline();
      collect().forEach((x) => {
        const b = before.get(x.key); if (!b) return;
        const a = x.ref.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
        tl.fromTo(x.el, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
        if (x.el.matches('.gk-snav__item[aria-current="page"]')) tl.fromTo(pill, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
      });
      return tl;
    };
    const cleanup = () => { g.set(side, { clearProps: 'clipPath' }); g.set(main, { clearProps: 'marginLeft' }); g.set([...$$(FADE, side), ...$$('.gk-snav__item, .gk-brand, .gk-collapse, .gk-side__me', side)], { clearProps: 'opacity,transform' }); g.set(pill, { clearProps: 'transform' }); railTl = null; };
    railTl = g.timeline({ onComplete: cleanup });
    if (rail) {
      railTl.to($$(FADE, side), { opacity: 0, x: -6, duration: 0.16, ease: 'power2.in', stagger: 0.004 }, 0);
      railTl.fromTo(side, { clipPath: clip(0) }, { clipPath: clip(w0 - w1), duration: 0.42, ease: 'power3.inOut' }, 0.05);
      railTl.fromTo(main, { marginLeft: m0 }, { marginLeft: m1, duration: 0.42, ease: 'power3.inOut' }, 0.05);
      railTl.add(() => { g.set(side, { clipPath: clip(0) }); railTl?.add(flipIcons(0.36, 'power3.out'), '>'); });
    } else {
      railTl.add(flipIcons(0.45, 'power3.out'), 0);
      railTl.fromTo(side, { clipPath: clip(w1 - w0) }, { clipPath: clip(0), duration: 0.5, ease: 'expo.out' }, 0);
      railTl.fromTo(main, { marginLeft: m0 }, { marginLeft: m1, duration: 0.5, ease: 'expo.out' }, 0);
      railTl.fromTo($$(FADE, side), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out', stagger: 0.01 }, 0.12);
    }
  }

  /* ---------------- topbar ---------------- */
  bellCount = T.bell?.count ?? 0;
  function setBell(n) {
    const b = document.querySelector('.gk-top__bell'); if (!b) return; const badge = b.querySelector('.gk-bell__n');
    const more = n > bellCount; bellCount = n; badge.textContent = n; badge.hidden = n === 0;
    if (more && !RM()) { M.wiggle(b.querySelector('svg')); g.fromTo(badge, { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }); }
  }

  /* ---------------- palette ---------------- */
  function openPalette() {
    const pages = ALL.flatMap((n) => (SUBS[n.id] ? SUBS[n.id].map(([id, l]) => ({ title: l, sub: n.label, icon: n.icon, run: () => go(href(n.id, id)) })) : [{ title: n.label, sub: n.blurb || '', icon: n.icon, run: () => go(href(n.id)) }]));
    O.palette({ placeholder: T.search?.placeholder || W.searchPages, search: (q) => [
      ...(opt.search?.(q) || []),
      { label: W.goTo, items: pages.filter((p) => !q || (p.title + ' ' + p.sub).toLowerCase().includes(q)).slice(0, q ? 12 : 8) },
    ] });
  }

  function shortcuts() {
    const keys = [['⌘ K or /', W.search], ['[', W.toggleRail], ['?', W.thisList], ['Esc', W.close], ...(opt.keys || []).map((k) => [k.key, k.label])];
    O.modal({ title: C.raw(esc(W.shortcuts)), size: 'sm', words: { close: W.close }, body: C.raw(keysHTML(keys)),
      onMount: (el) => M.slide(el.querySelectorAll('dt, dd'), { y: 6, stagger: 0.015 }) });
  }

  /* ---------------- pages ---------------- */
  function failed(err, r) {
    listeners.error.forEach((f) => f(err, r));
    if (!opt.pages.error) throw err;
    return opt.pages.error.body(err, api, r);
  }
  /** Run the page's mount; when it throws, put the error page in its body. */
  function mountOf(body, r, pg = pageOf(r)) {
    if (!pg?.mount || r.waiting || r.loadError) return undefined;
    try { return pg.mount(body, r.sub, api, r); } catch (err) { body.innerHTML = failed(err, r); return 'custom'; }
  }
  /** Wire the page header; quiet: no entrance (a frame the server drew, or a hot-reloaded page). */
  function mountHead(rootEl, r, quiet = false) {
    const pg = pageOf(r);
    if (!quiet) M.title(rootEl.querySelector('.gk-phead h1'));
    if (!quiet) M.slide(rootEl.querySelectorAll('.gk-phead__eyebrow, .gk-phead p, .gk-phead__actions > *'), { y: 10, stagger: 0.05, delay: 0.12 });
    const line = rootEl.querySelector('.gk-tabs__line');
    if (line) { const cur = () => rootEl.querySelector('.gk-tabs [aria-current="page"]'); M.indicator(line, cur(), { animate: false, radius: 2, line: true }); rootEl.__untrack?.(); rootEl.__untrack = M.trackIndicator(line, cur, { radius: 2, line: true }); }
    C.bindAll(rootEl.querySelector('.gk-phead'));
    if (!r.waiting && !r.loadError) pg?.headMount?.(rootEl.querySelector('.gk-phead'), r.sub, api, r);
  }
  function mountBody(rootEl, r, quiet = false) {
    const body = rootEl.querySelector('.page__body'); const pg = pageOf(r);
    C.bindAll(body); C.animateBits(body);
    if (mountOf(body, r, pg) !== 'custom' && !quiet) M.rise(body.querySelectorAll(':scope > .gk-card, :scope > .gk-grid > .gk-card, :scope > .gk-kpis > .gk-kpi, :scope > .gk-stack > .gk-card, :scope > [data-rise]'), { stagger: 0.05 });
    body.querySelector('[data-gk-retry]')?.addEventListener('click', retry);
    watchLinks(body);
    if (!r.waiting) emit('after-enter', r);
  }
  // <title>, and the description / sharing / JSON-LD tags when the config or the page has meta (see setMeta in components)
  const setTitle = (r) => { const m = F.metaFor(r); if (m) setMeta(m); else document.title = F.plainTitle(r); };
  /** adopt: the page's HTML is already in (drawn by renderShell on the server), only wire it. */
  function render(r, first = false, scroll = 0, { quiet = false, adopt = false } = {}) {
    if (!adopt) { const kept = keepPersist(view); view.innerHTML = pageHTML(r); putPersist(kept); }
    const el = view.firstElementChild;
    mountHead(el, r, quiet); mountBody(el, r, quiet); setTitle(r);
    if (!first) window.scrollTo({ top: scroll });
  }
  /* sub-page change in the same section: keep the header, re-title, swap only the body */
  function renderSub(r, dir, scroll = null) {
    const el = view.firstElementChild; const pg = pageOf(r); const head = headOf(r);
    const h1 = el.querySelector('.gk-phead h1');
    if (h1.dataset.text !== head.title) M.retitle(h1, head.title);
    const text = el.querySelector('.gk-phead__text');
    let p = el.querySelector('.gk-phead p');
    if (head.sub && !p) { p = document.createElement('p'); text.appendChild(p); }
    if (p && p.innerHTML !== (head.sub || '')) { if (head.sub) { p.innerHTML = head.sub; M.slide([p], { y: 6 }); } else p.remove(); }
    let acts = el.querySelector('.gk-phead__actions');
    if (head.actions && !acts) { acts = document.createElement('div'); acts.className = 'gk-phead__actions'; el.querySelector('.gk-phead').appendChild(acts); }
    if (acts && acts.innerHTML !== (head.actions || '')) { if (head.actions) { acts.innerHTML = head.actions; C.bindAll(acts); M.slide(acts.children, { y: 6 }); } else acts.remove(); }
    if (!r.loadError) pg?.headMount?.(el.querySelector('.gk-phead'), r.sub, api, r);
    el.querySelectorAll('.gk-tabs a').forEach((a) => (a.getAttribute('href') === href(r.page, r.sub) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const line = el.querySelector('.gk-tabs__line'); line && M.indicator(line, el.querySelector('.gk-tabs [aria-current="page"]'), { radius: 2, line: true });
    const body = el.querySelector('.page__body');
    M.swap(body, dir, () => { const kept = keepPersist(body); body.innerHTML = bodyOf(r, pg); putPersist(kept); mountBody(el, r); if (scroll != null) window.scrollTo({ top: scroll }); });
    setTitle(r); if (scroll == null) window.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
  }
  /** Swap to route `next` (the address bar already shows it). scroll: where to land (back / forward), else the top. */
  function show(next, scroll = null) {
    const prev = route;
    setSideOpen(false);
    if (fullPath(next) === fullPath(prev) && next.key === prev.key) return;
    const dir = rank(next) >= rank(prev) ? 1 : -1;
    if (next.page !== prev.page) subsShut = false;
    route = next; closeFly(); O.closeAll();   // a pop-over, dialog, sheet, tour or lightbox belongs to the page it was opened on
    if (next.page !== prev.page) renderSide(true); else markSub();
    const cr = document.querySelector('.gk-crumbs'); cr.innerHTML = crumbs(); M.slide(cr.children, { x: -6, y: 0, stagger: 0.02 });
    updateTabbar();
    emit('before-leave', next, prev);
    // View Transitions: elements marked data-gk-transition="name" on both pages (a card's photo → the detail page's
    // photo) grow from one place to the other; the rest cross-fades. Only where the browser has it and motion is on.
    if (useViewTransition()) {
      nameTransitions(true);
      const vt = document.startViewTransition(() => { render(next, false, scroll ?? 0, { quiet: true }); nameTransitions(true); });
      vt.finished.finally(() => nameTransitions(false));
    }
    // same section and same kind of page (another sub-page, or rent/a → rent/b): keep the header, swap the body
    else if (next.page === prev.page && (next.key === prev.key || (!isPattern(next.key) && !isPattern(prev.key) && !next.notFound && !prev.notFound))) renderSub(next, dir, scroll);
    else M.swap(view, dir, () => render(next, false, scroll ?? 0));
    listeners.route.forEach((f) => f(route, prev));
  }
  /** Where the address bar wants to go after redirects and the guard: a route, or null to stay. */
  async function decide(path, prev) {
    const moved = router.redirect(path);
    let next = router.resolve(moved ?? path), hops = 0;
    while (opt.beforeEach && hops++ < 5) {
      let ok = opt.beforeEach(next, prev);
      if (ok && typeof ok.then === 'function') ok = await ok;
      if (ok === false) return null;
      if (typeof ok !== 'string') break;
      const p = clean(ok); next = router.resolve(router.redirect(p) ?? p);
    }
    return next;
  }
  let token = 0;   // a newer navigation wins over a slower guard
  /** The address bar changed (a link, back / forward, go()): run redirects and the guard, then show the page. */
  async function onRoute(scroll = null) {
    const mine = ++token, prev = route, want = current();
    const next = await decide(want, prev);
    if (mine !== token) return;
    if (!next) { history.replaceState(history.state, '', link(fullPath(prev))); return; }   // the guard said no: put the address back
    if (fullPath(next) !== clean(want)) history.replaceState(history.state, '', link(fullPath(next)));
    const ready = await prepare(next, mine);   // a page's code (lazy) and data (load): the page on screen stays meanwhile
    if (!ready || mine !== token) return;
    show(ready, scroll);
  }
  /* ---------------- pages that load, prefetch, transitions ---------------- */
  const saveData = () => !!navigator.connection?.saveData;
  /** The data for route r: what a prefetch fetched (used once, while fresh), else load() now. */
  function dataFor(pg, r, signal) {
    if (typeof pg?.load !== 'function') return Promise.resolve(undefined);
    const kept = cache.get(fullPath(r));
    if (kept) { cache.drop(fullPath(r)); return kept; }
    return loadData(pg, r, { signal, app: api, prefetch: false });
  }
  /** Get route r ready: its page's code and its data (r.data, or r.loadError). null when a newer navigation won. */
  async function prepare(r, mine) {
    if (!needsWait(opt.pages, r)) return r;
    loadCtl?.abort();
    const ctl = loadCtl = new AbortController();
    bar ||= O.loadingBar({ mount: document.body, label: W.loading });
    bar.start(); view.setAttribute('aria-busy', 'true');
    let failedNow = false;
    try { const pg = await pageFor(opt.pages, r); r.data = await dataFor(pg, r, ctl.signal); }
    catch (err) {
      if (mine !== token) return null;   // left for another page while this one loaded
      failedNow = true; r.loadError = err; listeners.error.forEach((f) => f(err, r));
    } finally {
      if (loadCtl === ctl) { loadCtl = null; view.removeAttribute('aria-busy'); }
      failedNow ? bar.fail() : bar.done();
    }
    return mine === token ? r : null;
  }
  /** The "Try again" button of a page that could not load. */
  async function retry() {
    const mine = ++token, r = router.resolve(fullPath(route));
    const ready = await prepare(r, mine);
    if (!ready || mine !== token) return;
    route = ready; render(ready, false, scrollY);
  }
  /** Fetch a page's code, and its data unless { data: false }, before anyone opens it. */
  function prefetch(to, { data = true } = {}) {
    const p = clean(to);
    if (p === current()) return Promise.resolve();
    const r = router.resolve(router.redirect(p) ?? p);
    if (!needsWait(opt.pages, r)) return Promise.resolve();
    return pageFor(opt.pages, r).then((pg) => {
      if (!data || saveData() || typeof pg?.load !== 'function' || cache.get(fullPath(r))) return;
      cache.put(fullPath(r), loadData(pg, r, { signal: new AbortController().signal, app: api, prefetch: true }));
    }).catch(() => {});
  }
  /** The path a link inside this app goes to, or null (another site, a new tab, a download, a jump on this page). */
  function linkPath(a) {
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.getAttribute('rel')?.includes('external')) return null;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return null;
    if (!HISTORY) return u.hash.startsWith('#/') && u.pathname === location.pathname ? clean(u.hash) : null;
    if (!(BASE === '/' || u.pathname === BASE || u.pathname.startsWith(BASE + '/'))) return null;
    if (u.hash && u.pathname === location.pathname && u.search === location.search) return u.hash.startsWith('#/') ? clean(u.hash) : null;
    return clean(u.pathname + u.search);
  }
  const PREFETCH = opt.prefetch ?? 'hover';
  let hoverT = 0;
  /** Point at a link (or focus it, or touch it): fetch that page's code and data a moment before the click. */
  function onIntent(e) {
    const a = e.target.closest?.('a[href]'); if (!a || saveData()) return;
    clearTimeout(hoverT);
    const go = () => { if (Date.now() - (a.__gkPf || 0) < (opt.prefetchTime ?? 30000)) return; const p = linkPath(a); if (p == null) return; a.__gkPf = Date.now(); prefetch(p); };
    if (e.type === 'pointerover') hoverT = setTimeout(go, 65); else go();
  }
  /** prefetch: 'visible': links that come into view are fetched too. */
  function watchLinks(scope) {
    if (PREFETCH !== 'visible' || typeof IntersectionObserver === 'undefined') return;
    seen ||= new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { seen.unobserve(x.target); onIntent({ type: 'visible', target: x.target }); } }), { rootMargin: '120px' });
    scope.querySelectorAll('a[href]').forEach((a) => seen.observe(a));
  }
  const useViewTransition = () => typeof document.startViewTransition === 'function' && !RM() && (opt.viewTransitions === true || !!view.querySelector('[data-gk-transition]'));
  /** Give every data-gk-transition element its view-transition-name (the first of a name wins); off: take them away. */
  function nameTransitions(on) {
    const used = new Set();
    view.querySelectorAll('[data-gk-transition]').forEach((el) => {
      const n = el.dataset.gkTransition;
      if (!on || used.has(n) || !/^[a-z_][\w-]*$/i.test(n)) { el.style.viewTransitionName = ''; return; }
      used.add(n); el.style.viewTransitionName = n;
    });
  }
  /* data-gk-persist="player": that element lives on from page to page (a playing video, a chat) when the next page has
     a data-gk-persist="player" spot too. moveBefore keeps its state where the browser has it. */
  const move = (parent, el, before = null) => (parent.moveBefore ? parent.moveBefore(el, before) : parent.insertBefore(el, before));
  function keepPersist(scope) {
    const kept = new Map();
    scope.querySelectorAll('[data-gk-persist]').forEach((el) => {
      if (!persistBox) { persistBox = document.createElement('div'); persistBox.hidden = true; persistBox.className = 'gk-persist'; }
      if (!persistBox.isConnected) mountEl.append(persistBox);
      move(persistBox, el); kept.set(el.dataset.gkPersist, el);
    });
    return kept;
  }
  function putPersist(kept) {
    kept.forEach((el, name) => {
      const spot = view.querySelector(`[data-gk-persist="${CSS.escape(name)}"]`);
      if (spot) { move(spot.parentNode, el, spot); spot.remove(); }
    });
    persistBox?.replaceChildren();
  }

  /** Go to a path: app.go('rent/cb500x'), app.go('#/rent'), app.go('/app/rent?x=1'). */
  function go(to, { replace = false } = {}) {
    const p = clean(to);
    if (p === current()) return;
    if (!HISTORY) { if (replace) { history.replaceState(history.state, '', link(p)); onRoute(); } else location.hash = link(p); return; }
    history.replaceState({ ...history.state, gkScroll: scrollY }, '');   // remember where this page was scrolled, for back
    history[replace ? 'replaceState' : 'pushState']({}, '', link(p));
    onRoute();
  }
  /** History mode: a click on a link inside this app changes the page without loading a new one. */
  function onClick(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.getAttribute('rel')?.includes('external')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !(BASE === '/' || u.pathname === BASE || u.pathname.startsWith(BASE + '/'))) return;
    if (u.hash && u.pathname === location.pathname && u.search === location.search) {
      if (u.hash.startsWith('#/')) { e.preventDefault(); go(u.hash); }   // an old #/page link still works
      return;                                                            // else a jump on this page
    }
    e.preventDefault(); go(u.pathname + u.search);
  }
  /** Re-render the current page body (e.g. after data changed). { swap: true } animates it. */
  function refresh({ swap = false, dir = 1 } = {}) {
    const el = view.firstElementChild; const body = el.querySelector('.page__body'); const pg = pageOf(route);
    const run = () => { body.innerHTML = bodyOf(route, pg); mountBody(el, route); };
    return swap ? M.swap(body, dir, run) : run();
  }
  /** Hot reload: put a new version of a page in; when it is the page on screen, draw it again in place (same scroll,
      no page swap). With Vite: import.meta.hot.accept('./pages/rent.js', (m) => app.setPage('rent', m.default)). */
  function setPage(id, page) {
    const was = pageOf(route);
    F.setPage(id, page);
    const next = router.resolve(fullPath(route));   // a new pattern key may now match this path
    next.data = route.data;                         // the data load() gave stays
    if (next.key === route.key && pageOf(next) === was && was !== page) return;
    route = next;
    const y = scrollY; [...view.children].forEach((c) => c.__untrack?.());
    mountEl.querySelector('.gk-crumbs').innerHTML = crumbs();
    render(route, false, y, { quiet: true });
  }
  /** Re-read nav counts and tab badges; numbers that change flash. */
  function refreshCounts() {
    $$('.gk-snav__item', snav).forEach((a) => {
      const it = itemOf(a.dataset.id); if (it.count === undefined) return; const c = countOf(it); let el = a.querySelector('.gk-snav__count');
      if (!el && c > 0) { el = document.createElement('span'); el.className = 'gk-snav__count'; el.textContent = 0; a.querySelector('.gk-snav__chev')?.remove(); a.querySelector('.gk-snav__label').after(el); }
      if (el && +el.textContent !== c) { if (c) { el.textContent = c; M.flash(el); } else el.remove(); }
    });
    const counts = pageOf(route)?.counts?.(); if (!counts) return;
    view.querySelectorAll('.gk-tabs a').forEach((a) => {
      const id = a.getAttribute('href').split('/').pop(); let b = a.querySelector('.gk-badge'); const c = counts[id];
      if (!b && c > 0) { b = document.createElement('span'); b.className = 'gk-badge'; b.textContent = 0; a.appendChild(b); }
      if (b && +b.textContent !== c) { if (c) { b.textContent = c; M.flash(b); } else b.remove(); }
    });
  }

  /* ---------------- mobile tab bar ---------------- */
  function updateTabbar(animate = true) {
    const tb = document.querySelector('.gk-tabbar'); if (!tb) return;
    tb.querySelectorAll('a').forEach((a) => (a.dataset.id === route.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    M.indicator(tb.querySelector('.gk-tabbar__line'), tb.querySelector('a[aria-current]') || tb.querySelector('[data-more]'), { radius: 14, animate });
  }

  /* ---------------- intro ---------------- */
  function intro(replay = false) {
    M.ready.v = false;
    const tl = g.timeline({ onComplete: () => (M.ready.v = true) });
    if (!isMobile()) {
      tl.fromTo(side, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: D(0.7), ease: 'expo.out', clearProps: 'transform,opacity' });
      tl.fromTo($$('.gk-side__head > *, .gk-side__group, .gk-snav__item, .gk-snav__subs > a, .gk-side__foot > *', side), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: D(0.5), ease: 'power3.out', stagger: D(0.025), clearProps: 'transform,opacity' }, D(0.1));
      tl.fromTo(pill, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: D(0.6), ease: 'back.out(2)', transformOrigin: '50% 50%', clearProps: 'transform' }, D(0.45));
    }
    tl.fromTo(document.querySelectorAll('.gk-top__in > *'), { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.6), ease: 'expo.out', stagger: D(0.05), clearProps: 'transform,opacity' }, D(0.15));
    if (isMobile()) tl.fromTo('.gk-tabbar', { y: 90 }, { y: 0, duration: D(0.7), ease: 'expo.out', clearProps: 'transform' }, D(0.2));
    if (replay) { const el = view.firstElementChild; mountHead(el, route); mountBody(el, route); }
    if (RM()) M.ready.v = true;
    return tl;
  }

  /* ---------------- public API ---------------- */
  const api = {
    route: () => route, go, href: link, prefetch, refresh, refreshCounts, setPage, setRail, isRail, setBell, intro, shortcuts, palette: openPalette,
    on: (ev, fn) => { (listeners[ev] ||= []).push(fn); return () => (listeners[ev] = listeners[ev].filter((f) => f !== fn)); },
    el: { get root() { return mountEl; }, get side() { return side; }, get view() { return view; }, get top() { return mountEl.querySelector('.gk-top'); } },
    /** Take the shell away: window listeners, observers, timers and the markup go; mount it again with createShell. */
    destroy() {
      off.abort(); stopPill?.(); magnet?.destroy(); burgerApi?.destroy();
      loadCtl?.abort(); bar?.destroy(); bar = null; seen?.disconnect(); clearTimeout(hoverT); persistBox?.remove();
      flyTimer?.kill(); railTl?.kill(); flyout?.remove(); flyout = null;
      [...view.children].forEach((c) => c.__untrack?.());
      g.killTweensOf([mountEl, ...mountEl.querySelectorAll('*')]);
      root.classList.remove('gk-is-rail', 'gk-is-sideopen');
      mountEl.classList.remove('gk-t-app'); mountEl.innerHTML = '';
      for (const k in listeners) listeners[k] = [];
    },
  };

  /* ---------------- wiring (boot runs each once) ---------------- */
  /** Sidebar: the pill that follows the current page, collapse button, account menu, the scrim behind the phone
      drawer. Returns the pill tracker's stop(). */
  function bindSidebar() {
    bindSide(); renderSide(false, adopt); const stop = M.trackIndicator(pill, activeItem, { radius: 14 });
    side.querySelector('.gk-collapse').addEventListener('click', (e) => { M.pop(e.currentTarget); setRail(!isRail()); });
    side.querySelector('.gk-side__me')?.addEventListener('click', (e) => O.menu(e.currentTarget, [{ label: user.name }, ...(user.menu || []), ...(user.menu?.length ? ['-'] : []), { icon: 'help', label: W.shortcuts, kbd: '?', run: shortcuts }, { icon: 'refresh', label: W.replay, run: () => intro(true) }]));
    mountEl.querySelector('.gk-side__scrim').addEventListener('click', () => setSideOpen(false));
    return stop;
  }
  /** Topbar: shadow once the page scrolls, search, theme, bell, primary action, and the phone menu button.
      Returns the menu button's burger handle. */
  function bindTopbar() {
    addEventListener('scroll', () => top.classList.toggle('gk-is-stuck', scrollY > 4), { passive: true, signal: off.signal });
    top.querySelector('.gk-search')?.addEventListener('click', () => (T.search?.onOpen ? T.search.onOpen() : openPalette()));
    top.querySelector('.gk-top__theme')?.addEventListener('click', (e) => { M.pop(e.currentTarget); M.toggleTheme(e.currentTarget, { storageKey: KEY('theme') }); });
    top.querySelector('.gk-top__bell')?.addEventListener('click', (e) => T.bell.onClick?.(e.currentTarget, api));
    top.querySelector('.gk-top__new')?.addEventListener('click', (e) => T.primary.run?.(e.currentTarget, api));
    // mobile menu button: the three lines morph to ✕ while the sidebar drawer is open (aria-expanded follows)
    return M.bindBurger(top.querySelector('.gk-top__menu'), { controls: 'gk-side', escape: false, onToggle: (open) => root.classList.toggle('gk-is-sideopen', open) });
  }
  function setSideOpen(open) { root.classList.toggle('gk-is-sideopen', open); burgerApi?.set(open, { silent: true }); }
  /** Phone tab bar: "More" opens a menu of the pages that have no tab. */
  function bindTabbar() {
    mountEl.querySelector('.gk-tabbar [data-more]')?.addEventListener('click', (e) => O.menu(e.currentTarget, ALL.filter((n) => !TAB.includes(n.id)).map((n) => ({ icon: n.icon, label: n.label, run: () => go(href(n.id)) })), { align: 'end' }));
  }
  /** Keys. Always: Esc closes the newest overlay, else the phone sidebar (an Escape something else already handled is left
      alone). With opt.shortcuts: ⌘K and / search, ? this list, [ rail, plus opt.keys. */
  function onKey(e) {
    if (e.key === 'Escape') { if (e.defaultPrevented) return; if (O.closeTop()) { e.preventDefault(); return; } if (root.classList.contains('gk-is-sideopen')) { setSideOpen(false); top.querySelector('.gk-top__menu')?.focus(); } return; }
    if (!opt.shortcuts) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); top.querySelector('.gk-search')?.click(); return; }
    if (e.target.closest?.('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey || O.stack.length) return;
    if (e.key === '/') { e.preventDefault(); top.querySelector('.gk-search')?.click(); }
    else if (e.key === '?') shortcuts();
    else if (e.key === '[') setRail(!isRail());
    else (opt.keys || []).find((k) => k.key.toLowerCase() === e.key.toLowerCase())?.run?.(api);
  }

  /* ---------------- boot ---------------- */
  const mountEl = typeof opt.mount === 'string' ? document.querySelector(opt.mount) : opt.mount;
  M.restoreTheme(KEY('theme'));
  // a frame renderShell drew on the server for this same path: keep its markup and wire it (no redraw, no intro)
  const adopt = mountEl.dataset.gkShell === 'server' && mountEl.dataset.gkPath === fullPath(route) && !!mountEl.querySelector(':scope > .gk-side .gk-snav__pill') && !!mountEl.querySelector(':scope > .gk-t-main > .gk-view > .page');
  delete mountEl.dataset.gkShell; delete mountEl.dataset.gkPath;
  mountEl.classList.add('gk-t-app');
  if (!adopt) mountEl.innerHTML = F.frameHTML();
  side = mountEl.querySelector('.gk-side'); snav = side.querySelector('.gk-snav'); pill = snav.querySelector('.gk-snav__pill'); view = mountEl.querySelector('.gk-view');
  const top = mountEl.querySelector('.gk-top');
  const off = new AbortController(), on = { signal: off.signal };   // for the listeners on window, removed by destroy()
  const stopPill = bindSidebar();
  const burgerApi = bindTopbar();
  bindTabbar();
  O.initTips(); const magnet = M.magnetic(top);
  if (!needsWait(opt.pages, route)) render(route, true, 0, { quiet: adopt, adopt });
  else {
    // the first page waits for its code or data. A frame renderShellAsync drew keeps its markup and brought the data
    // along (<script data-gk-data>); otherwise the page shows grey blocks (its skeleton) until it is ready.
    const first = route, mine = ++token;
    const sent = adopt ? view.querySelector('script[data-gk-data]') : null;
    if (sent) { try { first.data = JSON.parse(sent.textContent); } catch { /* bad JSON: load it again */ } sent.remove(); }
    if (!sent) { first.waiting = true; render(first, true, 0, { quiet: adopt }); delete first.waiting; }
    const job = sent ? pageFor(opt.pages, first).then(() => first, (err) => { first.loadError = err; return first; }) : prepare(first, mine);
    job.then((r) => {
      if (!r || route !== first || mine !== token) return;
      render(r, true, 0, { quiet: true, adopt: !!sent && !r.loadError });   // the header already came in over the grey blocks
      if (!sent) M.rise(view.querySelectorAll('.page__body > *'), { stagger: 0.05 });
    });
  }
  requestAnimationFrame(() => updateTabbar(!adopt));
  if (PREFETCH && PREFETCH !== 'none') {
    for (const ev of ['pointerover', 'focusin', 'touchstart']) mountEl.addEventListener(ev, onIntent, { passive: true, signal: off.signal });
    if (PREFETCH === 'load') (window.requestIdleCallback || setTimeout)(() => ALL.forEach((n) => prefetch(href(n.id), { data: false })));
  }
  if (opt.intro && !adopt) intro();
  if (HISTORY) {
    addEventListener('popstate', (e) => onRoute(e.state?.gkScroll ?? 0), on);
    document.addEventListener('click', onClick, on);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  } else addEventListener('hashchange', () => onRoute(), on);
  // a guard that answered with a Promise: wait for it, then move if it says so
  laterGuard?.then((ok) => {
    if (ok === false) ok = '';
    if (typeof ok !== 'string') return;
    const p = clean(ok), next = router.resolve(router.redirect(p) ?? p);
    if (fullPath(next) !== current()) { history.replaceState(history.state, '', link(fullPath(next))); prepare(next, ++token).then((r) => r && show(r)); }
  });
  addEventListener('keydown', onKey, on);

  return api;
}
