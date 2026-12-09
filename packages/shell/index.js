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
*/
import { icon } from '@gecko-ui-kit/icons';
import * as M from '@gecko-ui-kit/motion';
import { g, D, RM, $$, esc, localized } from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import { setMeta } from '@gecko-ui-kit/components';
import * as O from '@gecko-ui-kit/overlays';
import { createRouter, isPattern } from './src/router.js';


/* ---------------- small helpers (no shell state) ---------------- */
/** A nav item's badge number (count may be a number or a function). */
const countOf = (n) => (typeof n.count === 'function' ? n.count() : n.count) ?? 0;
/** before 0.2.1 the default prefix was "tandem": carry saved choices (rail, theme) over once */
const carryOldKeys = (KEY) => { try { for (const k of ['pinned', 'theme']) { const old = localStorage.getItem(`tandem:${k}`); if (old !== null && localStorage.getItem(KEY(k)) === null) localStorage.setItem(KEY(k), old); } } catch {} };
/** The list in the keyboard-shortcuts dialog: [['⌘ K or /', 'Search'], …] → <dl> */
const keysHTML = (keys) => `<dl class="gk-keys">${keys.map(([k, v]) => `<dt>${k.split(' ').map((x) => (x === 'or' || x === 'then' ? `<em>${x}</em>` : `<kbd>${x}</kbd>`)).join(' ')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
/** Every text the shell shows (English). createShell({ words: { search: 'ค้นหา', more: 'เพิ่มเติม' } }) changes the ones you pass.
    Same keys as WORDS in @gecko-ui-kit/react (src/shell.js): keep the two maps alike. */
const WORDS = localized('shell', {
  sidebar: 'Sidebar', main: 'Main', collapse: 'Collapse sidebar', expand: 'Expand sidebar', collapseTip: 'Collapse  [', expandTip: 'Expand  [',
  account: 'account', open: 'Open', menu: 'Open menu', breadcrumb: 'Breadcrumb', search: 'Search', searchPlaceholder: 'Search…', searchKey: '⌘K',
  theme: 'Switch theme', themeTip: 'Theme', bell: 'Notifications', primary: 'New', tabs: 'Tabs', more: 'More', sections: 'Sections',
  shortcuts: 'Keyboard shortcuts', replay: 'Replay intro', searchPages: 'Search pages…', goTo: 'Go to', toggleRail: 'Collapse / expand sidebar',
  thisList: 'This list', close: 'Close', empty: 'Nothing here yet', emptyHint: 'Add a page for this route.',
});

export function createShell(cfg) {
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
  const KEY = (k) => `${opt.storageKey}:${k}`;
  if (opt.storageKey === 'gecko') carryOldKeys(KEY);
  const listeners = { route: [], error: [] };
  O.config.mobile = opt.mobile;
  const isMobile = () => innerWidth <= opt.mobile;

  /* ---------------- router ---------------- */
  const HISTORY = opt.router === 'history';
  const BASE = HISTORY ? '/' + String(opt.base || '').replace(/^\/+|\/+$/g, '') : '';
  const router = createRouter({ order: ORDER, subs: SUBS, home: HOME, pages: opt.pages, redirects: opt.redirects });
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
  /** The path in the address bar now. */
  const current = () => clean(HISTORY ? location.pathname + location.search : location.hash);
  const fullPath = (r) => r.path + (String(r.query) ? '?' + r.query : '');
  /** The first page: redirects, then the guard when it answers at once (a Promise is checked after the first draw). */
  let route, laterGuard = null;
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
  const pageOf = (r) => (isPattern(r.key) || r.notFound ? opt.pages[r.key] : opt.pages[`${r.page}/${r.sub}`] ?? opt.pages[r.page] ?? opt.fallback?.(r));
  const itemOf = (id) => ALL.find((n) => n.id === id);

  /* ---------------- rail state ---------------- */
  const root = document.documentElement;
  const isRail = () => root.classList.contains('gk-is-rail');
  try { const p = localStorage.getItem(KEY('pinned')); if (p === '0' || (p === null && innerWidth < opt.railBreakpoint)) root.classList.add('gk-is-rail'); } catch {}

  /* ---------------- sidebar ---------------- */
  const navItem = (n) => {
    const on = n.id === route.page, c = countOf(n), subs = SUBS[n.id], open = on && subs && !isRail();
    const exp = open ? ` aria-expanded="${!subsShut}" aria-controls="gk-snav-subs-${n.id}"` : '';
    return `<div class="gk-snav__wrap"><a class="gk-snav__item" data-id="${n.id}" href="${href(n.id)}" ${on ? 'aria-current="page"' : ''}${exp} aria-label="${esc(n.label)}">${icon(n.icon)}<span class="gk-snav__label">${esc(n.label)}</span>${c > 0 ? `<span class="gk-snav__count">${c}</span>` : ''}${subs && !c ? icon('chevR', 'gk-snav__chev') : ''}</a>${open ? `<div class="gk-snav__subs" id="gk-snav-subs-${n.id}"${subsShut ? ' hidden' : ''}>${subs.map(([id, l]) => `<a href="${href(n.id, id)}" ${id === route.sub ? 'aria-current="page"' : ''}>${esc(l)}</a>`).join('')}</div>` : ''}</div>`;
  };
  const brand = opt.brand || { name: 'App' };
  const user = opt.user;
  const sideHTML = () => `
    <div class="gk-side__head">
      <a class="gk-brand" href="${brand.href || href(HOME)}" aria-label="${esc(brand.name)}"><span class="gk-mark">${brand.html ?? icon(brand.icon || 'logo')}</span><span class="gk-brand__text"><b>${esc(brand.name)}</b>${brand.sub ? `<small>${esc(brand.sub)}</small>` : ''}</span></a>
      <button type="button" class="gk-collapse" aria-label="${esc(W.collapse)}" data-tip="${esc(W.collapseTip)}">${icon('panel')}</button>
    </div>
    <nav class="gk-snav" aria-label="${esc(W.main)}"><span class="gk-snav__pill"></span>
      ${NAV.map((grp) => `<div class="gk-snav__group">${grp.label ? `<span class="gk-side__group">${esc(grp.label)}</span>` : ''}${grp.items.map(navItem).join('')}</div>`).join('')}
      ${END.length ? `<div class="gk-snav__group gk-snav__group--end">${END.map(navItem).join('')}</div>` : ''}
    </nav>
    ${user ? `<div class="gk-side__foot"><button type="button" class="gk-side__me" aria-label="${esc(user.name)} — ${esc(W.account)}">${C.av(user, '', user.online ?? true)}<span class="gk-cell__text"><b>${esc(user.name)}</b>${user.role ? `<small>${esc(user.role)}</small>` : ''}</span>${icon('sort')}</button></div>` : ''}`;

  let side, snav, pill, view, flyout = null, flyTimer = null, railTl = null, subsShut = false;
  const activeItem = () => snav?.querySelector(`.gk-snav__item[data-id="${route.page}"]`);
  function renderSide(animatePill = true) {
    const tmp = document.createElement('div'); tmp.innerHTML = sideHTML();
    const newNav = tmp.querySelector('.gk-snav'); newNav.querySelector('.gk-snav__pill').replaceWith(pill);
    snav.replaceChildren(...newNav.childNodes);
    const col = side.querySelector('.gk-collapse');
    col.setAttribute('aria-label', isRail() ? W.expand : W.collapse); col.dataset.tip = isRail() ? W.expandTip : W.collapseTip;
    const me = side.querySelector('.gk-side__me'); if (me) { me.toggleAttribute('data-tip', isRail()); if (isRail()) me.dataset.tip = user.name; }
    $$('.gk-collapse, .gk-side__me', side).forEach((x) => (isRail() ? (x.dataset.tipSide = 'right') : delete x.dataset.tipSide));
    const subs = side.querySelector('.gk-snav__subs');
    if (subs && !subs.hidden && !RM()) {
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
  const T = opt.top;
  const crumbs = () => {
    const it = itemOf(route.page); const s = SUBS[route.page]?.find(([id]) => id === route.sub)?.[1];
    const here = isPattern(route.key) || !it ? headOf(route).title : '';   // a detail page (rent/:id) or the 404 page
    return `${opt.crumbsRoot ? `<span>${esc(opt.crumbsRoot)}</span>${icon('chevR')}` : ''}${it ? `<a href="${href(route.page)}">${esc(it.label)}</a>` : ''}${s ? `${icon('chevR')}<b>${esc(s)}</b>` : ''}${here ? `${it ? icon('chevR') : ''}<b>${esc(here)}</b>` : ''}`;
  };
  let bellCount = T.bell?.count ?? 0;
  const topHTML = () => `<div class="gk-top__in">
      <button type="button" class="gk-iconbtn gk-top__menu" aria-label="${esc(W.menu)}">${M.burgerIcon()}</button>
      <nav class="gk-crumbs" aria-label="${esc(W.breadcrumb)}">${crumbs()}</nav>
      ${T.search !== false ? `<button type="button" class="gk-search" aria-label="${esc(W.search)}">${icon('search')}<span>${esc(T.search?.placeholder || W.searchPlaceholder)}</span><kbd>${esc(W.searchKey)}</kbd></button>` : ''}
      ${T.html || ''}
      ${T.theme !== false ? `<button type="button" class="gk-iconbtn gk-top__theme" aria-label="${esc(W.theme)}" data-tip="${esc(W.themeTip)}">${icon('moon', 'gk-i-moon')}${icon('sun', 'gk-i-sun')}</button>` : ''}
      ${T.bell ? `<button type="button" class="gk-iconbtn gk-top__bell" aria-label="${esc(W.bell)}" data-tip="${esc(W.bell)}">${icon('bell')}<span class="gk-bell__n" ${bellCount ? '' : 'hidden'}>${bellCount}</span></button>` : ''}
      ${T.primary ? `<button type="button" class="gk-btn gk-btn--primary gk-top__new gk-magnetic" data-tip="${esc(T.primary.tip || '')}">${icon(T.primary.icon || 'plus')}<span>${esc(T.primary.label || W.primary)}</span></button>` : ''}
    </div>`;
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
    O.modal({ title: esc(W.shortcuts), size: 'sm', words: { close: W.close }, body: keysHTML(keys),
      onMount: (el) => M.slide(el.querySelectorAll('dt, dd'), { y: 6, stagger: 0.015 }) });
  }

  /* ---------------- pages ---------------- */
  const headOf = (r) => pageOf(r)?.head?.(r.sub, api, r) ?? { title: itemOf(r.page)?.label ?? r.page, sub: '' };
  const showTabs = (r) => SUBS[r.page] && r.sub && (itemOf(r.page)?.tabs ?? opt.tabs);
  /** The page's body HTML; when it throws, the error page (pages.error) if there is one. */
  const bodyOf = (r, pg = pageOf(r)) => {
    if (!pg) return '';
    try { return pg.body(r.sub, api, r); } catch (err) { return failed(err, r); }
  };
  function failed(err, r) {
    listeners.error.forEach((f) => f(err, r));
    if (!opt.pages.error) throw err;
    return opt.pages.error.body(err, api, r);
  }
  /** Run the page's mount; when it throws, put the error page in its body. */
  function mountOf(body, r, pg = pageOf(r)) {
    if (!pg?.mount) return undefined;
    try { return pg.mount(body, r.sub, api, r); } catch (err) { body.innerHTML = failed(err, r); return 'custom'; }
  }
  function pageHTML(r) {
    const pg = pageOf(r), head = headOf(r);
    return `<div class="page page--${r.page}" data-page="${r.page}">
      <header class="gk-phead"><div class="gk-phead__text">${head.eyebrow ? `<span class="gk-phead__eyebrow">${head.eyebrow}</span>` : ''}<h1 data-text="${esc(head.title)}">${esc(head.title)}</h1>${head.sub ? `<p>${head.sub}</p>` : ''}</div>${head.actions ? `<div class="gk-phead__actions">${head.actions}</div>` : ''}</header>
      ${showTabs(r) ? `<nav class="gk-tabs" aria-label="${esc(W.sections)}"><span class="gk-tabs__line"></span>${SUBS[r.page].map(([id, l]) => { const c = pg?.counts?.()[id]; return `<a href="${href(r.page, id)}" ${id === r.sub ? 'aria-current="page"' : ''}>${esc(l)}${c ? `<span class="gk-badge">${c}</span>` : ''}</a>`; }).join('')}</nav>` : ''}
      <div class="page__body">${pg ? bodyOf(r, pg) : C.empty('sparkle', esc(W.empty), esc(W.emptyHint))}</div></div>`;
  }
  function mountHead(rootEl, r) {
    const pg = pageOf(r);
    M.title(rootEl.querySelector('.gk-phead h1'));
    M.slide(rootEl.querySelectorAll('.gk-phead__eyebrow, .gk-phead p, .gk-phead__actions > *'), { y: 10, stagger: 0.05, delay: 0.12 });
    const line = rootEl.querySelector('.gk-tabs__line');
    if (line) { const cur = () => rootEl.querySelector('.gk-tabs [aria-current="page"]'); M.indicator(line, cur(), { animate: false, radius: 2, line: true }); rootEl.__untrack?.(); rootEl.__untrack = M.trackIndicator(line, cur, { radius: 2, line: true }); }
    C.bindAll(rootEl.querySelector('.gk-phead'));
    pg?.headMount?.(rootEl.querySelector('.gk-phead'), r.sub, api, r);
  }
  function mountBody(rootEl, r) {
    const body = rootEl.querySelector('.page__body'); const pg = pageOf(r);
    C.bindAll(body); C.animateBits(body);
    if (mountOf(body, r, pg) !== 'custom') M.rise(body.querySelectorAll(':scope > .gk-card, :scope > .gk-grid > .gk-card, :scope > .gk-kpis > .gk-kpi, :scope > .gk-stack > .gk-card, :scope > [data-rise]'), { stagger: 0.05 });
  }
  // <title>, and the description / sharing / JSON-LD tags when the config or the page has meta (see setMeta in components)
  const metaOf = (m, r) => (typeof m === 'function' ? m(r, api) : m) || null;
  const setTitle = (r) => {
    const site = metaOf(opt.meta, r), own = metaOf(pageOf(r)?.meta, r);
    if (!site && !own) { document.title = `${headOf(r).title}${opt.titleSuffix ?? (brand.name ? ' · ' + brand.name : '')}`; return; }
    setMeta({ siteName: brand.name, ...(opt.titleSuffix != null ? { titleSuffix: opt.titleSuffix } : {}), ...site, title: headOf(r).title, ...own });
  };
  function render(r, first = false, scroll = 0) {
    view.innerHTML = pageHTML(r); const el = view.firstElementChild;
    mountHead(el, r); mountBody(el, r); setTitle(r);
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
    pg?.headMount?.(el.querySelector('.gk-phead'), r.sub, api, r);
    el.querySelectorAll('.gk-tabs a').forEach((a) => (a.getAttribute('href') === href(r.page, r.sub) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const line = el.querySelector('.gk-tabs__line'); line && M.indicator(line, el.querySelector('.gk-tabs [aria-current="page"]'), { radius: 2, line: true });
    const body = el.querySelector('.page__body');
    M.swap(body, dir, () => { body.innerHTML = bodyOf(r, pg); mountBody(el, r); if (scroll != null) window.scrollTo({ top: scroll }); });
    setTitle(r); if (scroll == null) window.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
  }
  /** Swap to route `next` (the address bar already shows it). scroll: where to land (back / forward), else the top. */
  function show(next, scroll = null) {
    const prev = route;
    setSideOpen(false);
    if (fullPath(next) === fullPath(prev) && next.key === prev.key) return;
    const dir = rank(next) >= rank(prev) ? 1 : -1;
    if (next.page !== prev.page) subsShut = false;
    route = next; closeFly(); O.closeAll('pop'); O.closeAll('tour');
    if (next.page !== prev.page) renderSide(true); else markSub();
    const cr = document.querySelector('.gk-crumbs'); cr.innerHTML = crumbs(); M.slide(cr.children, { x: -6, y: 0, stagger: 0.02 });
    updateTabbar();
    // same section and same kind of page (another sub-page, or rent/a → rent/b): keep the header, swap the body
    if (next.page === prev.page && (next.key === prev.key || (!isPattern(next.key) && !isPattern(prev.key) && !next.notFound && !prev.notFound))) renderSub(next, dir, scroll);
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
    show(next, scroll);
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
  const tabbarHTML = () => `<span class="gk-tabbar__line"></span>${TAB.map((id) => { const it = itemOf(id); return `<a href="${href(id)}" data-id="${id}" ${route.page === id ? 'aria-current="page"' : ''}>${icon(it.icon)}<small>${esc(it.label)}</small></a>`; }).join('')}${ALL.length > TAB.length ? `<button type="button" data-more>${icon('menu')}<small>${esc(W.more)}</small></button>` : ''}`;
  function updateTabbar() {
    const tb = document.querySelector('.gk-tabbar'); if (!tb) return;
    tb.querySelectorAll('a').forEach((a) => (a.dataset.id === route.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    M.indicator(tb.querySelector('.gk-tabbar__line'), tb.querySelector('a[aria-current]') || tb.querySelector('[data-more]'), { radius: 14 });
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
    route: () => route, go, href: link, refresh, refreshCounts, setRail, isRail, setBell, intro, shortcuts, palette: openPalette,
    on: (ev, fn) => { (listeners[ev] ||= []).push(fn); return () => (listeners[ev] = listeners[ev].filter((f) => f !== fn)); },
    el: { get root() { return mountEl; }, get side() { return side; }, get view() { return view; }, get top() { return mountEl.querySelector('.gk-top'); } },
    /** Take the shell away: window listeners, observers, timers and the markup go; mount it again with createShell. */
    destroy() {
      off.abort(); stopPill?.(); magnet?.destroy(); burgerApi?.destroy();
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
    bindSide(); renderSide(false); const stop = M.trackIndicator(pill, activeItem, { radius: 14 });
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
  /** Keyboard shortcuts (opt.shortcuts): ⌘K and / search, ? this list, [ rail, Esc closes, plus opt.keys. */
  function onKey(e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); top.querySelector('.gk-search')?.click(); return; }
    if (e.key === 'Escape') { if (e.defaultPrevented) return; if (O.closeTop()) { e.preventDefault(); return; } if (root.classList.contains('gk-is-sideopen')) { setSideOpen(false); top.querySelector('.gk-top__menu')?.focus(); } return; }
    if (e.target.closest?.('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey || O.stack.length) return;
    if (e.key === '/') { e.preventDefault(); top.querySelector('.gk-search')?.click(); }
    else if (e.key === '?') shortcuts();
    else if (e.key === '[') setRail(!isRail());
    else (opt.keys || []).find((k) => k.key.toLowerCase() === e.key.toLowerCase())?.run?.(api);
  }

  /* ---------------- boot ---------------- */
  const mountEl = typeof opt.mount === 'string' ? document.querySelector(opt.mount) : opt.mount;
  M.restoreTheme(KEY('theme'));
  mountEl.classList.add('gk-t-app');
  mountEl.innerHTML = `<aside class="gk-side" id="gk-side" aria-label="${esc(W.sidebar)}">${sideHTML()}</aside><div class="gk-t-main"><header class="gk-top">${topHTML()}</header><main class="gk-view" tabindex="-1"></main></div><nav class="gk-tabbar" aria-label="${esc(W.tabs)}">${tabbarHTML()}</nav><div class="gk-side__scrim"></div>`;
  side = mountEl.querySelector('.gk-side'); snav = side.querySelector('.gk-snav'); pill = snav.querySelector('.gk-snav__pill'); view = mountEl.querySelector('.gk-view');
  const top = mountEl.querySelector('.gk-top');
  const off = new AbortController(), on = { signal: off.signal };   // for the listeners on window, removed by destroy()
  const stopPill = bindSidebar();
  const burgerApi = bindTopbar();
  bindTabbar();
  O.initTips(); const magnet = M.magnetic(top);
  render(route, true);
  requestAnimationFrame(updateTabbar);
  if (opt.intro) intro();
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
    if (fullPath(next) !== current()) { history.replaceState(history.state, '', link(fullPath(next))); show(next); }
  });
  if (opt.shortcuts) addEventListener('keydown', onKey, on);

  return api;
}
