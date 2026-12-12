/* Navbar: the bar across the top of a website (a storefront, a booking site), not the app shell's topbar. The logo,
   the main links with a pill on the current one, and on the right what a signed-in visitor reaches for: search,
   currency / language, theme, notifications, a call to action and the account menu that opens from their name.
   Three looks from one config (variant):
     'row'   one row: the links sit after the logo; the visitor's own pages (quick: bookings, messages, saved…) are
             at the top of the account menu, with their counts.
     'tabs'  two rows: a wide search field and the tools on top, a row of tabs below (the links, then the quick
             pages with their counts) with a line under the current one.
     'icons' one row: the quick pages are icon buttons with a short name under each and their counts on them; the
             call to action moves into the account menu.
   When the bar itself is narrow (under 760px, a container query, or sooner when the links do not fit) the links, quick pages, call to action, currency
   and theme fold into a menu button that drops a sheet; the account menu still opens from the avatar.
   How it moves: the pill (the line in 'tabs') stretches from the old link to the new one; the account menu grows
   from the corner it hangs from with its rows sliding in one after another; a count that goes up springs; the menu
   button turns into an ×; the sheet unrolls downwards. Escape, a click outside or tabbing away closes the menu or
   the sheet (Escape gives the focus back to its button); the arrow keys walk the menu. */
import { g, RM, $$, localized, indicator, trackIndicator, toggleTheme, getTheme, pop } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { takeOver, own, ico } from './util.js';

const WORDS = localized('navbar', {
  label: 'Site', links: 'Main', menu: 'Menu', search: 'Search', searchPlaceholder: 'Search…', searchKey: '⌘K',
  theme: 'Switch light / dark', bell: 'Notifications', bellShort: 'Alerts', account: 'My account', signIn: 'Sign in',
  locale: 'Currency and language',
});
const VARIANTS = ['row', 'tabs', 'icons'];
let uid = 0;

/**
 * const nav = navbar(el, {
 *   variant: 'row' | 'tabs' | 'icons',
 *   brand: { name, href, icon, html },             // html: your own logo markup (trusted) instead of the icon
 *   links: [{ id, label, href, icon }],            // the main menu (icons show in 'tabs' and in the phone sheet)
 *   current: 'home',                               // id of the link (or quick page) the visitor is on
 *   quick: [{ id, label, short, icon, href, count }],   // the visitor's own pages; short: the name under the icon
 *   search: { placeholder } | false,               // a button: you open your search (palette, page) in onSearch
 *   locale: { label: 'THB', flag: '🇹🇭' } | false,  // a button: you open your picker in onLocale
 *   theme: false,                                  // true: a light / dark button (saved under themeKey)
 *   bell: { count } | false,
 *   action: { label, href, icon } | false,         // the call to action ("List your shop")
 *   user: { name, sub, ini, src, menu: [{ id, label, icon, href, count, tone: 'bad' } | { divider: true }] } | null,
 *   signIn: { href } | false,                      // shown when there is no user
 *   sticky: false,                                 // stays at the top while the page scrolls (a shadow once it does)
 *   themeKey: 'gecko:theme', words: { … },
 *   onNavigate(item, e, nav),                      // a link, quick page or menu row (call e.preventDefault() to route yourself)
 *   onSearch(e, nav), onLocale(button, nav), onBell(button, nav), onAction(e, nav), onSignIn(e, nav),
 *   onTheme(theme, nav), onToggle(open, nav),      // onToggle: the account menu opened / closed
 * })
 * nav.current · nav.setCurrent(id) · nav.setCount(id | 'bell', n) · nav.count(id) · nav.open({ focus }) · nav.close({ focus })
 * nav.toggle() · nav.isOpen · nav.openSheet() · nav.closeSheet() · nav.set(options) (or nav.update) · nav.el · nav.destroy()
 */
export const navbar = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = {
    variant: 'row', brand: null, links: [], current: null, quick: [], search: false, locale: false, theme: false,
    bell: false, action: false, user: null, signIn: false, sticky: false, themeKey: 'gecko:theme', words: null, ...opts,
  };
  const id = `gk-nbar-${++uid}`;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const counts = new Map();   // id (or 'bell') → number, shared by every place the count shows
  let W, root, ind = null, stopTrack = null, cur = o.current, menuOpen = false, sheetOpen = false, menuTl = null, sheetTl = null;

  const variant = () => (VARIANTS.includes(o.variant) ? o.variant : 'row');
  const line = () => variant() === 'tabs';
  const indOpts = () => ({ radius: line() ? 2 : 10, line: line() });
  const fmt = (n) => (n > 99 ? '99+' : String(n));
  const same = (a, b) => a != null && b != null && String(a) === String(b);
  /** The options without counts, the current page and functions: equal shapes draw the same bar. */
  const shape = (x) => JSON.stringify({ ...x, current: null }, (k, v) => (k === 'count' || typeof v === 'function' ? undefined : v));

  /* ---------- markup ---------- */
  const badge = (key) => { const n = counts.get(String(key)) || 0; return `<span class="gk-nbar__n" data-count="${esc(key)}"${n ? '' : ' hidden'}>${n ? fmt(n) : ''}</span>`; };
  /** One link / quick page / menu row: an <a> with href, else a <button>. mark: it can be the current page. */
  const item = (it, kind, cls, inner, { mark = false, extra = '' } = {}) => {
    const a = `class="${cls}" data-k="${kind}" data-id="${esc(it.id ?? '')}"${mark && same(it.id, cur) ? ' aria-current="page"' : ''}${extra}`;
    return it.href != null ? `<a ${a} href="${esc(it.href)}">${inner}</a>` : `<button type="button" ${a}>${inner}</button>`;
  };
  const label = (it) => `<span>${esc(it.label ?? '')}</span>`;
  const brandHTML = () => {
    const b = o.brand || {};
    return `<a class="gk-nbar__brand" href="${esc(b.href ?? '/')}"${b.name ? '' : ` aria-label="${esc(W.label)}"`}>`
      + `<span class="gk-nbar__mark" aria-hidden="true">${b.html ?? ico(b.icon || 'logo')}</span>${b.name ? `<span class="gk-nbar__name">${esc(b.name)}</span>` : ''}</a>`;
  };
  const linksHTML = (cls, icons) => (o.links || []).map((it) => item(it, 'link', cls, `${icons && it.icon ? ico(it.icon) : ''}${label(it)}`, { mark: true })).join('');
  const quickHTML = (cls, icons) => (o.quick || []).map((it) => item(it, 'quick', cls, `${icons && it.icon ? ico(it.icon) : ''}${label(it)}${badge(it.id)}`, { mark: true })).join('');
  const searchBtn = (cls = '') => `<button type="button" class="gk-nbar__ib${cls}" data-act="search" aria-label="${esc(W.search)}">${icon('search')}</button>`;
  const searchField = () => `<button type="button" class="gk-nbar__field gk-nbar__wide" data-act="search" aria-label="${esc(W.search)}">${icon('search')}`
    + `<span>${esc(o.search.placeholder ?? W.searchPlaceholder)}</span>${W.searchKey ? `<kbd>${esc(W.searchKey)}</kbd>` : ''}</button>`;
  const localeBtn = (dot, cls = ' gk-nbar__wide') => {
    const l = o.locale || {};
    return `<button type="button" class="gk-nbar__loc${cls}" data-act="locale" aria-label="${esc(W.locale)}${l.label ? `: ${esc(l.label)}` : ''}">`
      + `${l.label ? `<span>${esc(l.label)}</span>` : ''}${dot && l.label && l.flag ? '<i aria-hidden="true">·</i>' : ''}${l.flag ? `<span class="gk-nbar__flag" aria-hidden="true">${esc(l.flag)}</span>` : ''}</button>`;
  };
  const themeBtn = (cls = ' gk-nbar__wide') => `<button type="button" class="gk-nbar__ib gk-nbar__ib--line${cls}" data-act="theme" aria-label="${esc(W.theme)}">${icon('moon', 'gk-i-moon')}${icon('sun', 'gk-i-sun')}</button>`;
  const bellBtn = (labelled) => labelled
    ? `<button type="button" class="gk-nbar__q" data-act="bell" aria-label="${esc(W.bell)}">${icon('bell')}<small aria-hidden="true">${esc(o.bell.label ?? W.bellShort)}</small>${badge('bell')}</button>`
    : `<button type="button" class="gk-nbar__ib gk-nbar__ib--line" data-act="bell" aria-label="${esc(W.bell)}">${icon('bell')}${badge('bell')}</button>`;
  const ctaHTML = (primary, cls = ' gk-nbar__wide') => {
    const a = o.action, c = `gk-btn${primary ? ' gk-btn--primary' : ' gk-nbar__cta--line'} gk-nbar__cta${cls}`;
    const inner = `${a.icon ? ico(a.icon) : ''}<span>${esc(a.label ?? '')}</span>`;
    return a.href != null ? `<a class="${c}" href="${esc(a.href)}" data-act="action">${inner}</a>` : `<button type="button" class="${c}" data-act="action">${inner}</button>`;
  };
  const av = (u) => `<span class="gk-nbar__av" aria-hidden="true">${u.src ? `<img src="${esc(u.src)}" alt="">` : esc(u.ini ?? (Array.from(String(u.name ?? '').trim())[0] || '?').toUpperCase())}</span>`;
  const meHTML = (withName, chev) => {
    const u = o.user;
    if (!u) {
      const s = o.signIn || {};
      return s.href != null ? `<a class="gk-btn gk-btn--primary gk-nbar__cta" href="${esc(s.href)}" data-act="signin">${esc(s.label ?? W.signIn)}</a>`
        : `<button type="button" class="gk-btn gk-btn--primary gk-nbar__cta" data-act="signin">${esc(s.label ?? W.signIn)}</button>`;
    }
    return `<div class="gk-nbar__me-wrap"><button type="button" class="gk-nbar__me" data-act="me" aria-expanded="false" aria-controls="${id}-menu" aria-label="${esc(W.account)}${u.name ? `: ${esc(u.name)}` : ''}">`
      + `${av(u)}${withName ? `<span class="gk-nbar__who"><b>${esc(u.name ?? '')}</b>${u.sub ? `<small>${esc(u.sub)}</small>` : ''}</span>` : ''}${chev ? icon('down', 'gk-nbar__chev') : ''}</button>`
      + `${menuHTML()}</div>`;
  };
  /** The account menu: in 'row' the quick pages come first, in 'icons' the call to action, then the user's own rows. */
  const menuHTML = () => {
    const v = variant(), rows = [];
    if (v === 'row') (o.quick || []).forEach((it) => rows.push(item(it, 'quick', 'gk-nbar__mi', `${it.icon ? ico(it.icon) : ''}${label(it)}${badge(it.id)}`)));
    if (v === 'icons' && o.action) rows.push(item({ ...o.action, id: '' }, 'action', 'gk-nbar__mi gk-nbar__mi--cta', `${ico(o.action.icon || 'plus')}${label(o.action)}`));
    (o.user?.menu || []).forEach((it) => rows.push(it.divider ? '<hr class="gk-nbar__sep">'
      : item(it, 'menu', `gk-nbar__mi${it.tone ? ` gk-nbar__mi--${esc(it.tone)}` : ''}`, `${it.icon ? ico(it.icon) : ''}${label(it)}${it.count != null ? badge(it.id) : ''}`)));
    return `<div class="gk-nbar__menu" id="${id}-menu" hidden><div class="gk-nbar__menu-head">${esc(W.account)}</div>${rows.join('')}</div>`;
  };
  const sheetHTML = () => {
    const foot = [o.action && ctaHTML(true, ''), o.locale && localeBtn(true, ''), o.theme && themeBtn('')].filter(Boolean).join('');
    return `<div class="gk-nbar__sheet" id="${id}-sheet" hidden><nav aria-label="${esc(W.links)}">${linksHTML('gk-nbar__si', true)}${quickHTML('gk-nbar__si', true)}</nav>`
      + `${foot ? `<div class="gk-nbar__sheet-foot">${foot}</div>` : ''}</div>`;
  };
  const burger = () => `<button type="button" class="gk-nbar__ib gk-nbar__burger" data-act="sheet" aria-expanded="false" aria-controls="${id}-sheet" aria-label="${esc(W.menu)}"><span></span><span></span></button>`;

  const draw = () => {
    W = { ...WORDS, ...o.words };
    for (const it of [...(o.quick || []), ...(o.user?.menu || [])]) if (it && it.id != null && it.count != null) counts.set(String(it.id), Math.max(0, +it.count || 0));
    if (o.bell && o.bell.count != null) counts.set('bell', Math.max(0, +o.bell.count || 0));
    const v = variant(), pillNav = `<nav class="gk-nbar__links" aria-label="${esc(W.links)}"><span class="gk-nbar__pill" aria-hidden="true"></span>${linksHTML('gk-nbar__link', false)}</nav>`;
    let left = '', tools = '', below = '';
    if (v === 'row') {
      left = pillNav;
      tools = [o.action && ctaHTML(false), o.search && searchBtn(), o.locale && localeBtn(false), o.theme && themeBtn(), o.bell && bellBtn(false), meHTML(true, true)].filter(Boolean).join('');
    } else if (v === 'tabs') {
      left = o.search ? searchField() : '';
      tools = [o.search && searchBtn(' gk-nbar__narrow'), o.locale && localeBtn(false), o.theme && themeBtn(), o.bell && bellBtn(false), o.action && ctaHTML(true), meHTML(false, false)].filter(Boolean).join('');
      below = `<nav class="gk-nbar__tabs" aria-label="${esc(W.links)}"><div class="gk-nbar__tabs-in"><span class="gk-nbar__line" aria-hidden="true"></span>`
        + `${linksHTML('gk-nbar__link', true)}${quickHTML('gk-nbar__link', true)}</div></nav>`;
    } else {
      left = pillNav;
      const quick = (o.quick || []).map((it) => item(it, 'quick', 'gk-nbar__q gk-nbar__wide', `${ico(it.icon || 'sparkle')}<small aria-hidden="true">${esc(it.short ?? it.label ?? '')}</small>${badge(it.id)}`,
        { mark: true, extra: ` aria-label="${esc(it.label ?? '')}"` })).join('');
      tools = [o.search && searchBtn(), o.locale && localeBtn(true), (quick || o.bell) && '<span class="gk-nbar__vr gk-nbar__wide" aria-hidden="true"></span>', quick, o.bell && bellBtn(true), meHTML(false, true)].filter(Boolean).join('');
    }
    el.innerHTML = `<div class="gk-nbar gk-nbar--${v}${o.sticky ? ' gk-nbar--sticky' : ''}">`
      + `<div class="gk-nbar__in">${brandHTML()}${left}<div class="gk-nbar__tools">${tools}${burger()}</div></div>${below}${sheetHTML()}</div>`;
    root = el.firstElementChild;
    el.classList.toggle('gk-nbar-sticky', !!o.sticky);   // sticky goes on your element: the bar's own parent is only as tall as the bar
    menuOpen = sheetOpen = false;
    stopTrack?.(); stopTrack = null;
    ind = root.querySelector('.gk-nbar__pill, .gk-nbar__line');
    if (ind) { indicator(ind, curEl(), { ...indOpts(), animate: false }); stopTrack = trackIndicator(ind, curEl, indOpts()); }
    stuck();
    fit();
  };
  const curEl = () => root.querySelector('.gk-nbar__links [aria-current], .gk-nbar__tabs [aria-current]');

  /* ---------- current page, counts ---------- */
  const setCurrent = (next, { animate = true } = {}) => {
    cur = next;
    root.querySelectorAll('[data-k="link"], [data-k="quick"]').forEach((a) => {
      if (a.closest('.gk-nbar__menu')) return;
      if (same(a.dataset.id, next)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (ind) indicator(ind, curEl(), { ...indOpts(), animate });
    return api;
  };
  const setCount = (key, n) => {
    const k = String(key), was = counts.get(k) || 0;
    n = Math.max(0, Math.round(+n) || 0);
    counts.set(k, n);
    root.querySelectorAll(`[data-count="${CSS.escape(k)}"]`).forEach((b) => {
      b.hidden = !n; b.textContent = n ? fmt(n) : '';
      if (n > was && !RM()) g.fromTo(b, { scale: 0.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' });
    });
    return api;
  };

  /* ---------- account menu ---------- */
  const menu = () => root.querySelector('.gk-nbar__menu');
  const meBtn = () => root.querySelector('[data-act="me"]');
  const rowsOf = (m) => [...m.querySelectorAll('a, button')];
  const openMenu = ({ focus = false } = {}) => {
    const m = menu();
    if (!m) return api;
    if (!menuOpen) {
      closeSheet();
      menuOpen = true; meBtn().setAttribute('aria-expanded', 'true'); m.hidden = false; root.classList.add('gk-is-menu');
      menuTl?.kill(); g.set([m, ...m.children], { clearProps: 'opacity,transform' });
      if (!RM()) {
        menuTl = g.timeline();
        menuTl.fromTo(m, { opacity: 0, y: -6, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power3.out', clearProps: 'opacity,transform' }, 0);
        menuTl.fromTo(m.children, { opacity: 0, y: -5 }, { opacity: 1, y: 0, duration: 0.28, stagger: 0.022, ease: 'power2.out', clearProps: 'opacity,transform' }, 0.04);
      }
      o.onToggle?.(true, api);
    }
    if (focus) rowsOf(m)[0]?.focus();
    return api;
  };
  const closeMenu = ({ focus = false } = {}) => {
    const m = menu();
    if (!m || !menuOpen) return api;
    menuOpen = false; meBtn().setAttribute('aria-expanded', 'false'); root.classList.remove('gk-is-menu');
    menuTl?.kill();
    const done = () => { m.hidden = true; g.set([m, ...m.children], { clearProps: 'opacity,transform' }); };
    if (RM()) done(); else menuTl = g.to(m, { opacity: 0, y: -4, duration: 0.16, ease: 'power2.in', onComplete: done });
    if (focus) meBtn()?.focus();
    o.onToggle?.(false, api);
    return api;
  };

  /* ---------- phone sheet ---------- */
  const sheet = () => root.querySelector('.gk-nbar__sheet');
  const sheetBtn = () => root.querySelector('[data-act="sheet"]');
  const openSheet = ({ focus = false } = {}) => {
    const s = sheet();
    if (sheetOpen || !s) return api;
    closeMenu();
    sheetOpen = true; sheetBtn().setAttribute('aria-expanded', 'true'); s.hidden = false; root.classList.add('gk-is-sheet');
    sheetTl?.kill();
    if (!RM()) {
      const rows = [...s.querySelectorAll('nav > *'), ...s.querySelectorAll('.gk-nbar__sheet-foot > *')];
      sheetTl = g.timeline();
      sheetTl.fromTo(s, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.42, ease: 'power3.out', clearProps: 'clipPath' }, 0);
      sheetTl.fromTo(rows, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.32, stagger: 0.035, ease: 'power2.out', clearProps: 'opacity,transform' }, 0.06);
    }
    if (focus) s.querySelector('a, button')?.focus();
    return api;
  };
  const closeSheet = ({ focus = false } = {}) => {
    const s = sheet();
    if (!sheetOpen || !s) return api;
    sheetOpen = false; sheetBtn().setAttribute('aria-expanded', 'false'); root.classList.remove('gk-is-sheet');
    sheetTl?.kill();
    const done = () => { s.hidden = true; g.set([s, ...s.querySelectorAll('*')], { clearProps: 'opacity,transform,clipPath' }); };
    if (RM()) done(); else sheetTl = g.to(s, { clipPath: 'inset(0 0 100% 0)', duration: 0.26, ease: 'power2.in', onComplete: done });
    if (focus) sheetBtn()?.focus();
    return api;
  };

  /* ---------- events ---------- */
  const find = (kind, key) => {
    const list = kind === 'link' ? o.links : kind === 'quick' ? o.quick : o.user?.menu;
    return (list || []).find((it) => it && !it.divider && String(it.id ?? '') === key);
  };
  on(el, 'click', (e) => {
    const t = e.target.closest('[data-act], [data-k]');
    if (!t || !root?.contains(t)) return;
    const act = t.dataset.act || (t.dataset.k === 'action' ? 'action' : '');
    if (act === 'me') { if (menuOpen) closeMenu(); else openMenu({ focus: e.detail === 0 }); return; }   // detail 0 = Enter / Space
    if (act === 'sheet') { if (sheetOpen) closeSheet(); else openSheet({ focus: e.detail === 0 }); return; }
    if (act === 'theme') { pop(t); Promise.resolve(toggleTheme(t, { storageKey: o.themeKey })).then(() => o.onTheme?.(getTheme(), api)); return; }
    if (act === 'locale') { o.onLocale?.(t, api); return; }
    if (act === 'bell') { o.onBell?.(t, api); return; }
    if (act) {
      closeMenu(); closeSheet();
      if (act === 'search') o.onSearch?.(e, api);
      else if (act === 'action') o.onAction?.(e, api);
      else if (act === 'signin') o.onSignIn?.(e, api);
      return;
    }
    const it = find(t.dataset.k, t.dataset.id);
    if (!it) return;
    const inMenu = !!t.closest('.gk-nbar__menu');
    closeMenu(); closeSheet();
    if (!inMenu && (t.dataset.k === 'link' || t.dataset.k === 'quick')) setCurrent(it.id);
    it.onClick?.(it, e, api);
    o.onNavigate?.(it, e, api);
  });
  on(el, 'keydown', (e) => {
    if (e.key === 'Escape' && (menuOpen || sheetOpen)) {
      e.preventDefault(); e.stopPropagation();
      if (menuOpen) closeMenu({ focus: true }); else closeSheet({ focus: true });
      return;
    }
    if (!menuOpen || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const rows = rowsOf(menu()), i = rows.indexOf(document.activeElement);
    if (i < 0 && document.activeElement !== meBtn()) return;
    e.preventDefault();
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : e.key === 'ArrowDown' ? Math.min(rows.length - 1, i + 1) : Math.max(0, i - 1);
    rows[n]?.focus();
  });
  on(el, 'focusout', (e) => {
    const to = e.relatedTarget;
    if (!to) return;
    if (menuOpen && !root.querySelector('.gk-nbar__me-wrap')?.contains(to)) closeMenu();
    if (sheetOpen && !root.contains(to)) closeSheet();
  });
  on(document, 'pointerdown', (e) => {
    if (menuOpen && !root.querySelector('.gk-nbar__me-wrap')?.contains(e.target)) closeMenu();
    if (sheetOpen && !root.contains(e.target)) closeSheet();
  });
  const stuck = () => root?.classList.toggle('gk-is-stuck', !!o.sticky && window.scrollY > 2);
  on(window, 'scroll', stuck, { passive: true });
  /* Long labels (Thai, German) can run out of room before the 760px fold: then the bar folds early. Measured with the
     fold off, in one go, so nothing flashes. */
  const fit = () => {
    if (!root) return;
    const inn = root.querySelector('.gk-nbar__in'), links = root.querySelector('.gk-nbar__links');
    root.classList.remove('gk-is-fold');
    const over = inn.scrollWidth > inn.clientWidth + 1 || (!!links?.offsetParent && links.scrollWidth > links.clientWidth + 1);
    root.classList.toggle('gk-is-fold', over);
  };
  // the bar grew wide again while the sheet was open: the menu button is gone, so the sheet goes too
  const ro = new ResizeObserver(() => { fit(); if (sheetOpen && !sheetBtn()?.offsetParent) closeSheet(); });
  ro.observe(el);
  document.fonts?.ready.then(fit);

  draw();

  const api = {
    get el() { return root; },
    get root() { return root; },
    get current() { return cur; },
    get isOpen() { return menuOpen; },
    get variant() { return variant(); },
    setCurrent, setCount,
    count: (key) => counts.get(String(key)) || 0,
    open: openMenu, close: closeMenu,
    toggle: () => (menuOpen ? closeMenu() : openMenu()),
    openSheet, closeSheet,
    /** New options (merged with the old ones). Only counts or the current page changed: they move in place (a count
        springs, the pill slides); anything else draws the bar again. */
    set(next = {}) {
      const merged = { ...o, ...next };
      if (shape(merged) === shape(o)) {
        o = merged;
        for (const it of [...(o.quick || []), ...(o.user?.menu || [])]) if (it && it.id != null && it.count != null && (+it.count || 0) !== api.count(it.id)) setCount(it.id, it.count);
        if (o.bell && o.bell.count != null && (+o.bell.count || 0) !== api.count('bell')) setCount('bell', o.bell.count);
        if ('current' in next && !same(next.current, cur)) setCurrent(next.current);
        return api;
      }
      menuTl?.kill(); sheetTl?.kill();
      o = merged;
      if ('current' in next) cur = next.current;
      draw();
      return api;
    },
    update: (next) => api.set(next),
    destroy() {
      ac.abort(); ro.disconnect(); stopTrack?.(); menuTl?.kill(); sheetTl?.kill();
      g.killTweensOf(root.querySelectorAll('*'));
      el.classList.remove('gk-nbar-sticky');
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
