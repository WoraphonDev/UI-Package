'use client';
/* App shell: AppShell and its parts (Sidebar, Topbar, PageHeader, MobileTabbar) as React components.

   The vanilla createShell() owns everything: it draws the frame, runs a hash router and renders pages from
   HTML strings. In a Next.js app the router is Next's and the pages are React, so these components draw the
   same markup themselves (the same CSS styles it, it renders on the server) and only borrow the motion:
   the stretchy pill, the sub-menu accordion, the rail collapse with FLIP, the hover flyout, the split-letter
   title, the tab underline, the bell wiggle, the theme reveal, the intro and the page slide.

   Routing: pass the current path (usePathname()) and onNavigate (router.push). Every link is a real <a href>
   (or your `link` component, e.g. Next's Link); a plain click calls onNavigate(href) instead of loading the page.
   An item's address is item.href, else `${base}/${id}`; a sub-page's is `${itemHref}/${subId}` (or its own href). */
import { createContext, forwardRef, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState, Fragment } from 'react';
import { createPortal, flushSync } from 'react-dom';
import * as M from '@gecko-ui-kit/motion';
import * as O from '@gecko-ui-kit/overlays';
import { esc } from '@gecko-ui-kit/components';
import { h, cx, Icon, iconNode, useLatest, useIsoLayoutEffect } from './core.js';

const { g, D, RM, $$ } = M;

const WORDS = {
  sidebar: 'Sidebar', main: 'Main', collapse: 'Collapse sidebar', expand: 'Expand sidebar', collapseTip: 'Collapse  [', expandTip: 'Expand  [',
  account: 'account', open: 'Open', menu: 'Open menu', breadcrumb: 'Breadcrumb', search: 'Search', searchPlaceholder: 'Search…', searchKey: '⌘K',
  theme: 'Switch theme', themeTip: 'Theme', bell: 'Notifications', primary: 'New', tabs: 'Tabs', more: 'More', sections: 'Sections',
  shortcuts: 'Keyboard shortcuts', replay: 'Replay intro', searchPages: 'Search pages…', goTo: 'Go to', toggleRail: 'Collapse / expand sidebar',
  thisList: 'This list', close: 'Close',
};
const wordsOf = (w) => (w ? { ...WORDS, ...w } : WORDS);

/* ---------------- routes from nav + path ---------------- */
const clean = (p) => (String(p ?? '/').replace(/[?#].*$/, '').replace(/\/+$/, '') || '/');
const normSub = (s) => (Array.isArray(s) ? { id: String(s[0]), label: s[1] ?? s[0], href: s[2] } : { ...s, id: String(s.id) });

/** nav + end → everything the parts need to know about the menu and where we are. */
function model({ nav = [], end = [], base = '', path, home }) {
  const all = [...nav.flatMap((grp) => grp.items || []), ...end];
  const hrefOf = (it, subId) => {
    const ih = it.href ?? `${base}/${it.id}`;
    if (!subId) return ih;
    const s = (it.subs || []).map(normSub).find((x) => x.id === subId);
    return s?.href ?? `${ih === '/' ? '' : ih}/${subId}`;
  };
  const subsOf = (it) => (it?.subs?.length ? it.subs.map(normSub).map((s) => ({ ...s, href: hrefOf(it, s.id) })) : null);
  const p = clean(path);
  let item = null, score = -1;
  for (const it of all) {
    const ih = clean(hrefOf(it));
    if ((p === ih || (ih !== '/' && p.startsWith(ih + '/'))) && ih.length > score) { item = it; score = ih.length; }
  }
  if (!item && home && path == null) item = all.find((it) => it.id === home) || null;
  let sub = '';
  const subs = subsOf(item);
  if (subs) sub = subs.find((s) => { const sh = clean(s.href); return p === sh || p.startsWith(sh + '/'); })?.id ?? '';
  const order = all.map((it) => it.id);
  const rank = item ? order.indexOf(item.id) * 100 + Math.max(0, subs?.findIndex((s) => s.id === sub) ?? 0) : -1;
  return { all, hrefOf, subsOf, item, page: item?.id ?? null, sub, rank, itemOf: (id) => all.find((it) => it.id === id) };
}
const countOf = (it) => (typeof it.count === 'function' ? it.count() : it.count) ?? 0;

/* ---------------- navigation ---------------- */
const go = (onNavigate, href) => { if (onNavigate) onNavigate(href); else location.assign(href); };
/** A real link; a plain left click calls onNavigate(href) instead of loading the page. */
const NavLink = forwardRef(function NavLink({ href, onNavigate, link, onClick, ...rest }, ref) {
  return h(link || 'a', {
    ref, href, ...rest,
    onClick: (e) => {
      onClick?.(e);
      if (e.defaultPrevented || !onNavigate || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return;
      e.preventDefault(); onNavigate(href);
    },
  });
});

/* html.gk-is-sideopen: the sidebar shown as a drawer on phones. Every part hears about it through one event. */
const SIDE_EVENT = 'gecko:sideopen';
const setSideOpen = (open) => {
  const root = document.documentElement;
  if (root.classList.contains('gk-is-sideopen') === !!open) return;
  root.classList.toggle('gk-is-sideopen', !!open);
  window.dispatchEvent(new CustomEvent(SIDE_EVENT, { detail: !!open }));
};

/* menu items for O.menu: '-' · { section } heading · { icon, label, kbd, danger, run } */
const toMenu = (items) => (items || []).filter((it) => it != null && it !== false).map((it) => {
  if (it === '-' || it.sep) return '-';
  if (it.section != null) return { label: String(it.section) };
  return { icon: typeof it.icon === 'string' ? it.icon : undefined, label: String(it.label ?? ''), kbd: it.kbd ? esc(it.kbd) : '', danger: !!it.danger, run: (a) => it.run?.(a) };
});

const ShellCtx = createContext(null);
/**
 * Inside <AppShell>: { route: { page, sub }, path, navigate(href), palette(), shortcuts(), intro(), setRail(b), isRail() }.
 * Outside: null.
 */
export const useShell = () => useContext(ShellCtx);

/* ======================================================================= */
/* Sidebar                                                                 */
/* ======================================================================= */
/* FLIP targets and the parts that fade while the sidebar collapses / expands (same as the vanilla shell) */
const FLIP = [['.gk-side__head .gk-brand', '.gk-mark'], ['.gk-side__head .gk-collapse', ''], ['.gk-snav__item', '.gk-ico'], ['.gk-side__me', ':scope > .gk-av']];
const FADE = '.gk-brand__text, .gk-side__group, .gk-snav__label, .gk-snav__chev, .gk-snav__count, .gk-snav__subs, .gk-side__me .gk-cell__text, .gk-side__me > .gk-ico';
const RISE = ':scope > .gk-card, :scope > .gk-grid > .gk-card, :scope > .gk-kpis > .gk-kpi, :scope > .gk-stack > .gk-card, [data-rise]';

/**
 * <Sidebar brand={{ name: 'MotoRent', sub: 'Chiang Mai', icon: 'logo' }} nav={nav} end={end} user={me}
 *          path={pathname} onNavigate={router.push} />
 * The main menu: a pill stretches to the current item, the open section unfolds its sub-pages (click it to fold),
 * numbers flash when they change, it collapses to a rail of icons (with a flyout on hover) and saves that choice.
 * On phones it is a drawer opened by the Topbar's menu button. ref → { setRail(b), isRail(), el }.
 */
export const Sidebar = forwardRef(function Sidebar({ brand = { name: 'App' }, nav, end, user, path, base, home, onNavigate, link, storageKey = 'gecko', railBreakpoint = 1280, mobile = 760, words }, ref) {
  const W = wordsOf(words);
  const m = model({ nav, end, base, path, home });
  const L = { onNavigate, link };
  const side = useRef(null), pill = useRef(null), flyEl = useRef(null);
  const [rail, setRailState] = useState(false);
  const [phone, setPhone] = useState(false);     // on phones the sidebar is a full drawer, even when saved as a rail
  const railTl = useRef(null), first = useRef(true);
  const [subs, setSubs] = useState({ page: m.page, shut: false, hidden: false });
  if (subs.page !== m.page) setSubs({ page: m.page, shut: false, hidden: false });
  const [fly, setFly] = useState(null);       // { id, left, top }
  const flyTimer = useRef(null);
  const KEY = (k) => `${storageKey}:${k}`;
  const isMobile = () => innerWidth <= mobile;
  const state = useLatest({ rail, m, railBreakpoint, storageKey });

  /* ----- rail ----- */
  const setRail = (r) => {
    railTl.current?.progress(1);
    if (state.current.rail === r) return;
    closeFly(true);
    const root = document.documentElement, sideEl = side.current, main = document.querySelector('.gk-t-main');
    const apply = () => {
      root.classList.toggle('gk-is-rail', r);
      try { if (innerWidth >= state.current.railBreakpoint) localStorage.setItem(`${state.current.storageKey}:pinned`, r ? '0' : '1'); } catch {}
      flushSync(() => setRailState(r));
    };
    if (RM() || isMobile() || !sideEl) { apply(); return; }
    const collect = () => FLIP.flatMap(([s, rf]) => $$(s, sideEl).map((el) => ({ el, ref: (rf ? el.querySelector(rf) : el) ?? el, key: s + (el.dataset?.id ?? '') })));
    const els = collect();
    const w0 = sideEl.offsetWidth, m0 = main?.getBoundingClientRect().left ?? 0;
    root.classList.toggle('gk-is-rail', r); const w1 = sideEl.offsetWidth, m1 = main?.getBoundingClientRect().left ?? 0; root.classList.toggle('gk-is-rail', !r);
    const clip = (x) => `inset(0 ${x}px 0 0 round 22px)`;
    const flipIcons = (dur, ease) => {
      const before = new Map(els.map((x) => [x.key, x.ref.getBoundingClientRect()]));
      apply();
      const tl = g.timeline();
      collect().forEach((x) => {
        const b = before.get(x.key); if (!b) return;
        const a = x.ref.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
        tl.fromTo(x.el, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
        if (x.el.matches('.gk-snav__item[aria-current="page"]')) tl.fromTo(pill.current, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
      });
      return tl;
    };
    const cleanup = () => {
      g.set(sideEl, { clearProps: 'clipPath' }); if (main) g.set(main, { clearProps: 'marginLeft' });
      g.set([...$$(FADE, sideEl), ...$$('.gk-snav__item, .gk-brand, .gk-collapse, .gk-side__me', sideEl)], { clearProps: 'opacity,transform' });
      g.set(pill.current, { clearProps: 'transform' }); railTl.current = null;
    };
    const tl = railTl.current = g.timeline({ onComplete: cleanup });
    if (r) {
      tl.to($$(FADE, sideEl), { opacity: 0, x: -6, duration: 0.16, ease: 'power2.in', stagger: 0.004 }, 0);
      tl.fromTo(sideEl, { clipPath: clip(0) }, { clipPath: clip(w0 - w1), duration: 0.42, ease: 'power3.inOut' }, 0.05);
      if (main) tl.fromTo(main, { marginLeft: m0 }, { marginLeft: m1, duration: 0.42, ease: 'power3.inOut' }, 0.05);
      tl.add(() => { g.set(sideEl, { clipPath: clip(0) }); railTl.current?.add(flipIcons(0.36, 'power3.out'), '>'); });
    } else {
      tl.add(flipIcons(0.45, 'power3.out'), 0);
      tl.fromTo(sideEl, { clipPath: clip(w1 - w0) }, { clipPath: clip(0), duration: 0.5, ease: 'expo.out' }, 0);
      if (main) tl.fromTo(main, { marginLeft: m0 }, { marginLeft: m1, duration: 0.5, ease: 'expo.out' }, 0);
      tl.fromTo($$(FADE, sideEl), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out', stagger: 0.01 }, 0.12);
    }
  };
  useImperativeHandle(ref, () => ({ setRail: (r) => setRail(!!r), isRail: () => state.current.rail, get el() { return side.current; } }), []);

  // the saved choice (or a narrow window) starts it as a rail; the classes go when the sidebar does
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    let r = root.classList.contains('gk-is-rail');
    try { const p = localStorage.getItem(KEY('pinned')); if (p === '0' || (p === null && innerWidth < railBreakpoint)) r = true; } catch {}
    root.classList.toggle('gk-is-rail', r); setRailState(r);
    O.initTips();
    const mq = matchMedia(`(max-width: ${mobile}px)`), onMq = () => setPhone(mq.matches); onMq();
    mq.addEventListener('change', onMq);
    const stopTrack = M.trackIndicator(pill.current, () => side.current?.querySelector('.gk-snav__item[aria-current="page"]'), { radius: 14 });
    return () => {
      stopTrack(); mq.removeEventListener('change', onMq); railTl.current?.kill(); railTl.current = null; flyTimer.current?.kill();
      root.classList.remove('gk-is-rail', 'gk-is-sideopen');
    };
  }, []);

  /* ----- pill, sub-pages, counts ----- */
  const counts = useRef({});
  const shown = useRef({ page: m.page, rail, phone });
  useIsoLayoutEffect(() => {
    const el = side.current; if (!el) return;
    const moved = shown.current.page !== m.page && shown.current.rail === rail && shown.current.phone === phone;   // a new page, not a boot / rail change
    shown.current = { page: m.page, rail, phone };
    M.indicator(pill.current, el.querySelector('.gk-snav__item[aria-current="page"]'), { animate: moved && !railTl.current, radius: 14 });
    const list = el.querySelector('.gk-snav__subs');
    if (moved && list && !list.hidden && !RM() && !railTl.current) {
      g.fromTo(list, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity' });
      g.fromTo(list.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', stagger: 0.03, delay: 0.06, clearProps: 'transform,opacity' });
    }
  }, [m.page, rail, phone]);
  useIsoLayoutEffect(() => {
    const now = {}; m.all.forEach((it) => { if (it.count !== undefined) now[it.id] = countOf(it); });
    if (!first.current) for (const id in now) if (now[id] !== counts.current[id] && now[id] > 0) {
      const c = side.current?.querySelector(`.gk-snav__item[data-id="${CSS.escape(id)}"] .gk-snav__count`); if (c) M.flash(c);
    }
    counts.current = now; first.current = false;
  });
  // moving somewhere closes the phone drawer and the flyout
  useEffect(() => { if (!first.current) { setSideOpen(false); closeFly(true); } }, [path]);

  const toggleSubs = () => {
    const list = side.current?.querySelector('.gk-snav__subs'); if (!list) return;
    const open = subs.shut;
    g.killTweensOf([list, ...list.children]);
    if (open) {
      flushSync(() => setSubs((s) => ({ ...s, shut: false, hidden: false })));
      if (!RM()) {
        g.fromTo(list, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity' });
        g.fromTo(list.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', stagger: 0.03, delay: 0.05, clearProps: 'transform,opacity' });
      }
    } else if (RM()) setSubs((s) => ({ ...s, shut: true, hidden: true }));
    else {
      setSubs((s) => ({ ...s, shut: true }));
      g.to(list, { height: 0, opacity: 0, duration: 0.28, ease: 'power3.inOut', onComplete: () => { flushSync(() => setSubs((s) => (s.shut ? { ...s, hidden: true } : s))); g.set(list, { clearProps: 'height,opacity' }); } });
    }
  };

  /* ----- rail flyout ----- */
  const openFly = (item, a) => {
    if (!state.current.rail || isMobile()) return;
    flyTimer.current?.kill();
    if (fly?.id === item.id && !fly.out) return;
    const r = a.getBoundingClientRect();
    setFly({ id: item.id, left: side.current.getBoundingClientRect().right + 10, y: r.top + r.height / 2 - 30 });
  };
  function closeFly(now = false) {
    flyTimer.current?.kill();
    const el = flyEl.current;
    if (now || RM() || !el) { setFly(null); return; }
    setFly((f) => (f ? { ...f, out: true } : f));
    g.to(el, { opacity: 0, x: -6, duration: 0.14, ease: 'power2.in', onComplete: () => setFly((f) => (f?.out ? null : f)) });
  }
  const closeFlySoon = () => { flyTimer.current?.kill(); flyTimer.current = g.delayedCall(0.18, () => closeFly()); };
  useIsoLayoutEffect(() => {
    const el = flyEl.current; if (!el || fly?.out) return;
    el.style.top = Math.max(8, Math.min(fly.y, innerHeight - el.offsetHeight - 8)) + 'px';
    if (!RM()) {
      g.fromTo(el, { opacity: 0, x: -10, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.34, ease: 'back.out(1.6)', transformOrigin: '0 30px', clearProps: 'transform,opacity', overwrite: true });
      g.fromTo(el.querySelectorAll('a'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', stagger: 0.03, delay: 0.05, clearProps: 'transform,opacity' });
    }
  }, [fly?.id, fly?.out]);

  /* ----- account menu ----- */
  const openMe = (e) => {
    const btn = e.currentTarget;
    O.bindEscape();
    O.menu(btn, toMenu([{ section: user.name }, ...(user.menu || [])]));
  };

  /* ----- markup ----- */
  const navItem = (n) => {
    const on = n.id === m.page, c = countOf(n), list = m.subsOf(n), open = on && !!list && (!rail || phone);
    return h('div', { className: 'gk-snav__wrap', key: n.id },
      h(NavLink, {
        ...L, className: 'gk-snav__item', 'data-id': n.id, href: m.hrefOf(n), 'aria-current': on ? 'page' : undefined,
        'aria-expanded': open ? !subs.shut : undefined, 'aria-controls': open ? `gk-snav-subs-${n.id}` : undefined, 'aria-label': n.label,
        onClick: open ? (e) => { e.preventDefault(); toggleSubs(); } : undefined,
        onPointerEnter: (e) => { if (M.fine.matches) openFly(n, e.currentTarget); }, onPointerLeave: closeFlySoon,
        onFocus: (e) => openFly(n, e.currentTarget), onBlur: closeFlySoon,
      }, iconNode(n.icon), h('span', { className: 'gk-snav__label' }, n.label), c > 0 ? h('span', { className: 'gk-snav__count' }, c) : null,
      list && !c ? h(Icon, { name: 'chevR', className: 'gk-snav__chev' }) : null),
      open ? h('div', { className: 'gk-snav__subs', id: `gk-snav-subs-${n.id}`, hidden: subs.hidden },
        list.map((s) => h(NavLink, { ...L, key: s.id, href: s.href, 'aria-current': s.id === m.sub ? 'page' : undefined }, s.label))) : null);
  };
  const flyItem = fly && m.itemOf(fly.id);
  const flyList = flyItem && m.subsOf(flyItem), flyCount = flyItem ? countOf(flyItem) : 0;
  return h(Fragment, null,
    h('aside', { className: 'gk-side', id: 'gk-side', 'aria-label': W.sidebar, ref: side },
      h('div', { className: 'gk-side__head' },
        h(NavLink, { ...L, className: 'gk-brand', href: brand.href ?? (m.itemOf(home) ? m.hrefOf(m.itemOf(home)) : m.all[0] ? m.hrefOf(m.all[0]) : '/'), 'aria-label': brand.name },
          h('span', { className: 'gk-mark' }, iconNode(brand.icon || 'logo')),
          h('span', { className: 'gk-brand__text' }, h('b', null, brand.name), brand.sub ? h('small', null, brand.sub) : null)),
        h('button', {
          type: 'button', className: 'gk-collapse', 'aria-label': rail ? W.expand : W.collapse, 'data-tip': rail ? W.expandTip : W.collapseTip,
          'data-tip-side': rail ? 'right' : undefined, onClick: (e) => { M.pop(e.currentTarget); setRail(!state.current.rail); },
        }, h(Icon, { name: 'panel' }))),
      h('nav', { className: 'gk-snav', 'aria-label': W.main },
        h('span', { className: 'gk-snav__pill', ref: pill }),
        (nav || []).map((grp, i) => h('div', { className: 'gk-snav__group', key: i }, grp.label ? h('span', { className: 'gk-side__group' }, grp.label) : null, (grp.items || []).map(navItem))),
        end?.length ? h('div', { className: 'gk-snav__group gk-snav__group--end' }, end.map(navItem)) : null),
      user ? h('div', { className: 'gk-side__foot' },
        h('button', { type: 'button', className: 'gk-side__me', 'aria-label': `${user.name} — ${W.account}`, 'data-tip': rail ? user.name : undefined, 'data-tip-side': rail ? 'right' : undefined, onClick: openMe },
          h(Avatar, { person: user, online: user.online ?? true }),
          h('span', { className: 'gk-cell__text' }, h('b', null, user.name), user.role ? h('small', null, user.role) : null),
          h(Icon, { name: 'sort' }))) : null),
    h('div', { className: 'gk-side__scrim', onClick: () => setSideOpen(false) }),
    fly && flyItem ? createPortal(h('div', {
      ref: flyEl, className: 'gk-flyout', 'data-id': flyItem.id, role: 'menu', style: { left: fly.left, top: fly.y },
      onPointerEnter: () => flyTimer.current?.kill(), onPointerLeave: closeFlySoon,
      onClick: (e) => { if (e.target.closest('a')) closeFly(); },
    },
    h('div', { className: 'gk-flyout__head' }, h('b', null, flyItem.label, flyCount ? h('span', { className: 'gk-snav__count' }, flyCount) : null), flyItem.blurb ? h('small', null, flyItem.blurb) : null),
    flyList
      ? flyList.map((s) => h(NavLink, { ...L, key: s.id, role: 'menuitem', href: s.href, 'aria-current': m.page === flyItem.id && m.sub === s.id ? 'page' : undefined }, h(Icon, { name: 'chevR' }), s.label))
      : h(NavLink, { ...L, role: 'menuitem', href: m.hrefOf(flyItem), 'aria-current': m.page === flyItem.id ? 'page' : undefined }, h(Icon, { name: 'arrowR' }), `${W.open} ${String(flyItem.label).toLowerCase()}`)), document.body) : null);
});

const initials = (name = '') => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
/* the same markup as av(person, '', online) */
const Avatar = ({ person, online }) => h('span', { className: `gk-av gk-av--${person.tone || 'indigo'}`, title: person.name }, person.ini ?? initials(person.name), online ? h('i', { className: 'gk-av__on' }) : null);

/* ======================================================================= */
/* Topbar                                                                  */
/* ======================================================================= */
/**
 * <Topbar nav={nav} path={pathname} onNavigate={router.push} crumbsRoot="MotoRent"
 *         search={{ placeholder: 'Search bikes…', onOpen: openSearch }} bell={{ count: unread, onClick: openInbox }}
 *         primary={{ label: 'New booking', icon: 'plus', run: newBooking }}>{extra buttons}</Topbar>
 * The bar above the page: menu button (phones), breadcrumbs from the route, a search button, your own
 * buttons (children), a theme switch that spreads from the button, a bell whose badge pops when the number
 * goes up, and one main action. It frosts over the page once you scroll.
 */
export const Topbar = forwardRef(function Topbar({ nav, end, path, base, home, onNavigate, link, crumbsRoot = '', search, theme = true, bell, primary, onSearch, storageKey = 'gecko', words, children }, ref) {
  const W = wordsOf(words);
  const m = model({ nav, end, base, path, home });
  const L = { onNavigate, link };
  const top = useRef(null), menuBtn = useRef(null), bellBtn = useRef(null), crumbs = useRef(null), first = useRef(true);
  const [stuck, setStuck] = useState(false);
  useImperativeHandle(ref, () => top.current, []);
  useEffect(() => {
    if (theme !== false) M.restoreTheme(`${storageKey}:theme`);
    const onScroll = () => setStuck(scrollY > 4); onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    const b = M.bindBurger(menuBtn.current, { controls: 'gk-side', escape: false, onToggle: (open) => setSideOpen(open) });
    const sync = (e) => b?.set(e.detail, { silent: true });
    addEventListener(SIDE_EVENT, sync);
    M.magnetic(top.current);
    return () => { removeEventListener('scroll', onScroll); removeEventListener(SIDE_EVENT, sync); b?.destroy(); };
  }, []);
  // breadcrumbs slide in after a move
  useIsoLayoutEffect(() => { if (!first.current && crumbs.current) M.slide(crumbs.current.children, { x: -6, y: 0, stagger: 0.02 }); }, [m.page, m.sub]);
  // the bell wiggles and its badge pops when the number goes up
  const count = bell?.count ?? 0, prevCount = useRef(count);
  useIsoLayoutEffect(() => {
    const was = prevCount.current; prevCount.current = count;
    if (first.current || count <= was || RM() || !bellBtn.current) return;
    M.wiggle(bellBtn.current.querySelector('svg'));
    g.fromTo(bellBtn.current.querySelector('.gk-bell__n'), { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
  }, [count]);
  useEffect(() => { first.current = false; }, []);

  const subLabel = m.sub && m.subsOf(m.item)?.find((s) => s.id === m.sub)?.label;
  const s = search === false ? null : search || {};
  return h('header', { className: cx('gk-top', stuck && 'gk-is-stuck'), ref: top },
    h('div', { className: 'gk-top__in' },
      h('button', { type: 'button', className: 'gk-iconbtn gk-top__menu', 'aria-label': W.menu, ref: menuBtn }, h('span', { className: 'gk-burger', 'aria-hidden': true }, h('i'), h('i'), h('i'))),
      h('nav', { className: 'gk-crumbs', 'aria-label': W.breadcrumb, ref: crumbs },
        crumbsRoot ? h(Fragment, null, h('span', null, crumbsRoot), h(Icon, { name: 'chevR' })) : null,
        m.item ? h(NavLink, { ...L, href: m.hrefOf(m.item) }, m.item.label) : null,
        subLabel ? h(Fragment, null, h(Icon, { name: 'chevR' }), h('b', null, subLabel)) : null),
      s ? h('button', { type: 'button', className: 'gk-search', 'aria-label': W.search, onClick: () => (s.onOpen ? s.onOpen() : onSearch?.()) },
        h(Icon, { name: 'search' }), h('span', null, s.placeholder || W.searchPlaceholder), h('kbd', null, W.searchKey)) : null,
      children,
      theme !== false ? h('button', {
        type: 'button', className: 'gk-iconbtn gk-top__theme', 'aria-label': W.theme, 'data-tip': W.themeTip,
        onClick: (e) => { M.pop(e.currentTarget); M.toggleTheme(e.currentTarget, { storageKey: `${storageKey}:theme` }); },
      }, h(Icon, { name: 'moon', className: 'gk-i-moon' }), h(Icon, { name: 'sun', className: 'gk-i-sun' })) : null,
      bell ? h('button', { type: 'button', className: 'gk-iconbtn gk-top__bell', 'aria-label': W.bell, 'data-tip': W.bell, ref: bellBtn, onClick: (e) => bell.onClick?.(e.currentTarget) },
        h(Icon, { name: 'bell' }), h('span', { className: 'gk-bell__n', hidden: !count }, count)) : null,
      primary ? h('button', { type: 'button', className: 'gk-btn gk-btn--primary gk-top__new gk-magnetic', 'data-tip': primary.tip || '', onClick: (e) => primary.run?.(e.currentTarget) },
        iconNode(primary.icon || 'plus'), h('span', null, primary.label || W.primary)) : null));
});

/* ======================================================================= */
/* Mobile tab bar                                                          */
/* ======================================================================= */
/**
 * <MobileTabbar nav={nav} end={end} path={pathname} onNavigate={router.push} tabbar={['today', 'bikes', 'bookings', 'riders']} />
 * On phones (CSS: 760px and below) a tab bar sits at the bottom with your main sections; a soft highlight
 * stretches to the current one and “More” lists the rest. Hidden on wider screens.
 */
export const MobileTabbar = forwardRef(function MobileTabbar({ nav, end, path, base, home, onNavigate, link, tabbar, words }, ref) {
  const W = wordsOf(words);
  const m = model({ nav, end, base, path, home });
  const L = { onNavigate, link };
  const el = useRef(null), line = useRef(null);
  const ids = tabbar || m.all.slice(0, 4).map((it) => it.id);
  const rest = m.all.filter((it) => !ids.includes(it.id));
  const target = () => el.current?.querySelector('a[aria-current]') || el.current?.querySelector('[data-more]');
  useImperativeHandle(ref, () => el.current, []);
  useIsoLayoutEffect(() => M.trackIndicator(line.current, target, { radius: 14 }), []);
  useIsoLayoutEffect(() => { M.indicator(line.current, target(), { radius: 14 }); }, [m.page]);
  return h('nav', { className: 'gk-tabbar', 'aria-label': W.tabs, ref: el },
    h('span', { className: 'gk-tabbar__line', ref: line }),
    ids.map((id) => { const it = m.itemOf(id); return it ? h(NavLink, { ...L, key: id, href: m.hrefOf(it), 'data-id': id, 'aria-current': m.page === id ? 'page' : undefined }, iconNode(it.icon), h('small', null, it.label)) : null; }),
    rest.length ? h('button', {
      type: 'button', 'data-more': '', onClick: (e) => { O.bindEscape(); O.menu(e.currentTarget, toMenu(rest.map((it) => ({ icon: it.icon, label: it.label, run: () => go(onNavigate, m.hrefOf(it)) }))), { align: 'end' }); },
    }, h(Icon, { name: 'menu' }), h('small', null, W.more)) : null);
});

/* ======================================================================= */
/* Page header                                                             */
/* ======================================================================= */
/* the same markup split() from @gecko-ui-kit/motion makes, so title() animates it without touching it.
   Letters are grapheme clusters, so Thai vowels and tone marks stay on their letter. */
const seg = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const chars = (w) => (seg ? [...seg.segment(w)].map((x) => x.segment) : [...w]);
const splitTitle = (t) => String(t).trim().split(' ').map((w, i) => h(Fragment, { key: i }, i ? ' ' : null,
  h('span', { className: 'gk-word', 'aria-hidden': true }, chars(w).map((c, j) => h('span', { className: 'gk-ch', key: j }, c)))));
const normTab = (t) => (Array.isArray(t) ? { id: String(t[0]), label: t[1] ?? t[0], count: t[2], href: t[3] } : { ...t, id: String(t.id) });

/**
 * <PageHeader eyebrow="Monday 7 December" title="Bookings" sub="Who rides what, day by day."
 *             actions={<Button variant="primary" icon="plus">New booking</Button>} counts={{ requests: 3 }} />
 * The top of a page: an eyebrow, a big title whose letters roll up (again when it changes), a line of text,
 * buttons on the right and tabs with an underline that stretches to the chosen one.
 * Inside <AppShell>, an item with sub-pages gets its sub-pages as link tabs by itself (tabs={false} hides them).
 * Or pass tabs: [{ id, label, count, href }] (or [id, label, count, href]) — with href they are links,
 * without they are buttons: value + onTabChange(id).
 */
export const PageHeader = forwardRef(function PageHeader({ title = '', eyebrow, sub, actions, tabs, value, onTabChange, counts, className, words }, ref) {
  const W = wordsOf(words);
  const ctx = useContext(ShellCtx);
  const el = useRef(null), h1 = useRef(null), line = useRef(null), tabsEl = useRef(null), first = useRef(true);
  useImperativeHandle(ref, () => el.current, []);
  let list = null, current = value, links = false, L = {};
  if (Array.isArray(tabs)) { list = tabs.map(normTab); links = list.some((t) => t.href != null); if (ctx) L = ctx.linkProps; }
  else if (tabs !== false && ctx) {
    const r = ctx.model, it = r.item, subs = r.subsOf(it);
    if (subs && (it.tabs ?? ctx.tabs) !== false) { list = subs.map((s) => ({ id: s.id, label: s.label, href: s.href })); current = r.sub; links = true; L = ctx.linkProps; }
  }
  if (list && counts) list = list.map((t) => (counts[t.id] != null ? { ...t, count: counts[t.id] } : t));
  const cur = () => tabsEl.current?.querySelector('[aria-current="page"], [aria-selected="true"]');

  useIsoLayoutEffect(() => {
    M.title(h1.current);
    if (first.current) M.slide(el.current.querySelectorAll('.gk-phead__eyebrow, .gk-phead p, .gk-phead__actions > *'), { y: 10, stagger: 0.05, delay: 0.12 });
  }, [title]);
  useIsoLayoutEffect(() => { if (!first.current) { const p = el.current.querySelector('.gk-phead p'); if (p) M.slide([p], { y: 6 }); } }, [typeof sub === 'string' ? sub : null]);
  useIsoLayoutEffect(() => { if (line.current) M.indicator(line.current, cur(), { animate: !first.current, radius: 2, line: true }); }, [current, !!list]);
  useIsoLayoutEffect(() => (line.current ? M.trackIndicator(line.current, cur, { radius: 2, line: true }) : undefined), [!!list]);
  useEffect(() => { first.current = false; }, []);

  const badge = (n) => (n ? h('span', { className: 'gk-badge' }, n) : null);
  return h(Fragment, null,
    h('header', { className: cx('gk-phead', className), ref: el },
      h('div', { className: 'gk-phead__text' },
        eyebrow ? h('span', { className: 'gk-phead__eyebrow' }, eyebrow) : null,
        h('h1', { ref: h1, 'data-text': String(title), 'data-split': String(title), 'aria-label': String(title) }, splitTitle(title)),
        sub ? h('p', null, sub) : null),
      actions ? h('div', { className: 'gk-phead__actions' }, actions) : null),
    list ? (links
      ? h('nav', { className: 'gk-tabs', 'aria-label': W.sections, ref: tabsEl }, h('span', { className: 'gk-tabs__line', ref: line }),
        list.map((t) => h(NavLink, { ...L, key: t.id, href: t.href ?? '#', 'aria-current': t.id === current ? 'page' : undefined }, t.label, badge(t.count))))
      : h('div', { className: 'gk-tabs', role: 'tablist', ref: tabsEl }, h('span', { className: 'gk-tabs__line', ref: line }),
        list.map((t) => h('button', {
          key: t.id, type: 'button', role: 'tab', 'data-v': t.id, 'aria-selected': t.id === current,
          onClick: () => { if (t.id !== current) onTabChange?.(t.id); },
        }, t.label, badge(t.count))))) : null);
});

/* ======================================================================= */
/* AppShell                                                                */
/* ======================================================================= */
/**
 * A script for <head> that puts the saved theme and rail on <html> before the first paint (no jump).
 *   <script dangerouslySetInnerHTML={{ __html: shellBootScript({ storageKey: 'motorent' }) }} />
 * (Add suppressHydrationWarning to your <html>, since this changes it before React wakes up.)
 */
export const shellBootScript = ({ storageKey = 'gecko', railBreakpoint = 1280 } = {}) =>
  `try{var d=document.documentElement,k=${JSON.stringify(String(storageKey)).replace(/</g, '\\u003c')},t=localStorage.getItem(k+':theme');if(t)d.dataset.theme=t;var p=localStorage.getItem(k+':pinned');if(p==='0'||(p===null&&innerWidth<${Number(railBreakpoint) || 1280}))d.classList.add('gk-is-rail')}catch(e){}`;

/**
 * <AppShell brand={…} nav={nav} end={end} user={me} path={usePathname()} onNavigate={(href) => router.push(href)}
 *           top={{ search: { placeholder: 'Search…' }, bell: { count, onClick }, primary: { label: 'New', run } }}>
 *   {page content}
 * </AppShell>
 * The whole frame: Sidebar (rail, flyout), Topbar, your page in <main class="gk-view">, the phone tab bar,
 * the ⌘K palette (pages + your search(q) groups), keyboard shortcuts (⌘K / search, [ rail, ? list, Esc close,
 * your keys) and the intro. When the path changes the new page slides in from the direction of travel.
 * Use <PageHeader> at the top of each page. useShell() inside gives { route, navigate, palette, setRail… }.
 */
export function AppShell({ brand, nav, end, user, path, base, home, onNavigate, link, top = {}, crumbsRoot, tabbar, tabs = true, intro = true, shortcuts = true,
  keys, search, storageKey = 'gecko', railBreakpoint = 1280, mobile = 760, words, className, children }) {
  const W = wordsOf(words);
  const m = model({ nav, end, base, path, home });
  const sideRef = useRef(null), view = useRef(null), root = useRef(null), pal = useRef(null), introTl = useRef(null), prev = useRef(null);
  const latest = useLatest({ m, onNavigate, keys, search, top, W, intro, shortcuts });
  const navigate = (href) => go(latest.current.onNavigate, href);

  const palette = () => {
    const { m: mm, W: w, search: extra, top: t } = latest.current;
    const pages = mm.all.flatMap((n) => {
      const list = mm.subsOf(n), ic = typeof n.icon === 'string' ? n.icon : undefined;
      return list ? list.map((s) => ({ title: String(s.label), sub: String(n.label), icon: ic, run: () => navigate(s.href) }))
        : [{ title: String(n.label), sub: n.blurb || '', icon: ic, run: () => navigate(mm.hrefOf(n)) }];
    });
    O.bindEscape();
    const l = O.palette({
      placeholder: t.search?.placeholder || w.searchPages,
      search: (q) => [
        ...(extra?.(q) || []).map((gr) => ({ label: gr.label ?? '', items: (gr.items || []).map(({ html, ...it }) => it) })),
        { label: w.goTo, items: pages.filter((p) => !q || (p.title + ' ' + p.sub).toLowerCase().includes(q)).slice(0, q ? 12 : 8) },
      ],
    });
    if (l) pal.current = l;
  };
  const openSearch = () => { const s = latest.current.top.search; if (s === false) return; if (s?.onOpen) s.onOpen(); else palette(); };
  const showShortcuts = () => {
    const { W: w, keys: k } = latest.current;
    const list = [['⌘ K or /', w.search], ['[', w.toggleRail], ['?', w.thisList], ['Esc', w.close], ...(k || []).map((x) => [x.key, x.label])];
    O.bindEscape();
    O.modal({
      title: esc(w.shortcuts), size: 'sm',
      body: `<dl class="gk-keys">${list.map(([kk, v]) => `<dt>${String(kk).split(' ').map((x) => (x === 'or' || x === 'then' ? `<em>${x}</em>` : `<kbd>${esc(x)}</kbd>`)).join(' ')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`,
      onMount: (el) => M.slide(el.querySelectorAll('dt, dd'), { y: 6, stagger: 0.015 }),
    });
  };
  const playIntro = () => {
    const el = root.current; if (!el) return null;
    introTl.current?.progress(1);
    const side = el.querySelector('.gk-side'), pill = el.querySelector('.gk-snav__pill'), phone = innerWidth <= mobile;
    M.ready.v = false;
    const tl = g.timeline({ onComplete: () => { M.ready.v = true; } });
    if (!phone && side) {
      tl.fromTo(side, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: D(0.7), ease: 'expo.out', clearProps: 'transform,opacity' });
      tl.fromTo($$('.gk-side__head > *, .gk-side__group, .gk-snav__item, .gk-snav__subs > a, .gk-side__foot > *', side), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: D(0.5), ease: 'power3.out', stagger: D(0.025), clearProps: 'transform,opacity' }, D(0.1));
      tl.fromTo(pill, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: D(0.6), ease: 'back.out(2)', transformOrigin: '50% 50%', clearProps: 'transform' }, D(0.45));
    }
    const bits = el.querySelectorAll('.gk-top__in > *');
    if (bits.length) tl.fromTo(bits, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.6), ease: 'expo.out', stagger: D(0.05), clearProps: 'transform,opacity' }, D(0.15));
    const tb = el.querySelector('.gk-tabbar');
    if (phone && tb) tl.fromTo(tb, { y: 90 }, { y: 0, duration: D(0.7), ease: 'expo.out', clearProps: 'transform' }, D(0.2));
    if (RM()) M.ready.v = true;
    introTl.current = tl;
    return tl;
  };

  const ctx = useMemo(() => ({
    model: m, tabs, linkProps: { onNavigate, link }, path, route: { page: m.page, sub: m.sub }, navigate,
    palette: openSearch, shortcuts: showShortcuts, intro: () => { playIntro(); },
    setRail: (r) => sideRef.current?.setRail(r), isRail: () => !!sideRef.current?.isRail(),
  }), [path, nav, end, base, home, tabs, onNavigate, link]);

  const ctxRef = useLatest(ctx);
  // boot: overlay width, intro, keys
  useIsoLayoutEffect(() => {
    O.config.mobile = mobile;
    if (latest.current.intro) playIntro();
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
      if (e.key === 'Escape') {
        if (e.defaultPrevented) return;
        if (O.closeTop()) { e.preventDefault(); return; }
        if (document.documentElement.classList.contains('gk-is-sideopen')) { setSideOpen(false); root.current?.querySelector('.gk-top__menu')?.focus(); }
        return;
      }
      if (!latest.current.shortcuts || e.target.closest?.('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey || O.stack.length) return;
      if (e.key === '/') { e.preventDefault(); openSearch(); }
      else if (e.key === '?') showShortcuts();
      else if (e.key === '[') sideRef.current?.setRail(!sideRef.current.isRail());
      else (latest.current.keys || []).find((k) => String(k.key).toLowerCase() === e.key.toLowerCase())?.run?.(ctxRef.current);
    };
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('keydown', onKey);
      introTl.current?.kill(); introTl.current = null; M.ready.v = true;
      if (pal.current && !pal.current.closing) pal.current.close(); pal.current = null;
    };
  }, []);

  // a new page slides in from the direction of travel; popovers and tours close
  useIsoLayoutEffect(() => {
    const was = prev.current; prev.current = m;
    if (!was || (was.page === m.page && was.sub === m.sub)) return;
    O.closeAll('pop'); O.closeAll('tour');
    const v = view.current; if (!v || RM()) return;
    const dir = m.rank >= was.rank ? 1 : -1;
    g.fromTo(v, { x: dir * M.swapTiming.enter }, { x: 0, duration: M.swapTiming.in, ease: 'expo.out', overwrite: true, clearProps: 'transform' });
    M.rise(v.querySelectorAll(RISE), { stagger: 0.05 });
  }, [m.page, m.sub]);

  const me = user ? { ...user, menu: [...(user.menu || []), ...(shortcuts || intro ? ['-'] : []),
    ...(shortcuts ? [{ icon: 'help', label: W.shortcuts, kbd: '?', run: showShortcuts }] : []),
    ...(intro ? [{ icon: 'refresh', label: W.replay, run: () => playIntro() }] : [])] } : null;
  const bag = { nav, end, path, base, home, onNavigate, link, words };
  return h(ShellCtx.Provider, { value: ctx },
    h('div', { className: cx('gk-t-app', className), ref: root },
      h(Sidebar, { ...bag, ref: sideRef, brand, user: me, storageKey, railBreakpoint, mobile }),
      h('div', { className: 'gk-t-main' },
        h(Topbar, { ...bag, crumbsRoot, search: top.search, theme: top.theme, bell: top.bell, primary: top.primary, onSearch: palette, storageKey }, top.extra),
        h('main', { className: 'gk-view', tabIndex: -1, ref: view }, children)),
      h(MobileTabbar, { ...bag, tabbar })));
}
