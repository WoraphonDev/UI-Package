/* App shell: AppShell and its parts (Sidebar, Topbar, PageHeader, MobileTabbar) as Vue components.

   The vanilla createShell() owns everything: it draws the frame, runs a hash router and renders pages from
   HTML strings. In a Nuxt / vue-router app the router is yours and the pages are Vue, so these components draw
   the same markup themselves (the same CSS styles it, it renders on the server) and only borrow the motion:
   the stretchy pill, the sub-menu accordion, the rail collapse with FLIP, the hover flyout, the split-letter
   title, the tab underline, the bell wiggle, the theme reveal, the intro and the page slide.

   Routing: pass the current path (`:path="route.path"`) and `@navigate` (router.push / navigateTo). Every link is
   a real <a href> (or your `link` component, e.g. NuxtLink or RouterLink, given `to`); a plain click calls
   onNavigate(href) instead of loading the page. Without @navigate a `link` component navigates by itself.
   An item's address is item.href, else `${base}/${id}`; a sub-page's is `${itemHref}/${subId}` (or its own href). */
import { defineComponent, ref, reactive, computed, watch, nextTick, provide, inject, onMounted, onUpdated, onBeforeUnmount, Teleport } from 'vue';
import * as M from '@gecko-ui-kit/motion';
import { g, D, RM, $$, localized } from '@gecko-ui-kit/motion';
import * as O from '@gecko-ui-kit/overlays';
import { esc, raw } from '@gecko-ui-kit/components';
import { h, ANY, Icon, iconNode, useModel, modelProps } from './core.js';
import { Avatar } from './basics.js';


/* Every text the shell shows (English); words: { … } changes the ones you pass. Same keys and defaults as WORDS in
   @gecko-ui-kit/react (src/shell.js) and createShell() in @gecko-ui-kit/shell: keep the three maps alike. */
const WORDS = localized('shell', {
  sidebar: 'Sidebar', main: 'Main', collapse: 'Collapse sidebar', expand: 'Expand sidebar', collapseTip: 'Collapse  [', expandTip: 'Expand  [',
  account: 'account', open: 'Open', menu: 'Open menu', breadcrumb: 'Breadcrumb', search: 'Search', searchPlaceholder: 'Search…', searchKey: '⌘K',
  theme: 'Switch theme', themeTip: 'Theme', bell: 'Notifications', primary: 'New', tabs: 'Tabs', more: 'More', sections: 'Sections',
  shortcuts: 'Keyboard shortcuts', replay: 'Replay intro', searchPages: 'Search pages…', goTo: 'Go to', toggleRail: 'Collapse / expand sidebar',
  thisList: 'This list', close: 'Close', empty: 'Nothing here yet', emptyHint: 'Add a page for this route.',   // empty / emptyHint: only the vanilla shell draws them
  loadFailed: 'This page could not load', loadFailedHint: 'Check the connection and try again.', retry: 'Try again', loading: 'Loading page',   // only the vanilla shell (lazy pages, load())
});
const wordsOf = (w) => (w ? { ...WORDS, ...w } : WORDS);

/* ---------------- routes from nav + path ---------------- */
const clean = (p) => (String(p ?? '/').replace(/[?#].*$/, '').replace(/\/+$/, '') || '/');
const normSub = (s) => (Array.isArray(s) ? { id: String(s[0]), label: s[1] ?? s[0], href: s[2] } : { ...s, id: String(s.id) });

/** nav + end → everything the parts need to know about the menu and where we are. */
function model({ nav = [], end = [], base = '', path, home }) {
  const all = [...(nav || []).flatMap((grp) => grp.items || []), ...(end || [])];
  const hrefOf = (it, subId) => {
    const ih = it.href ?? `${base || ''}/${it.id}`;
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
const modelOf = (props) => computed(() => model({ nav: props.nav, end: props.end, base: props.base, path: props.path, home: props.home }));

/* The props every part shares (see ShellNavProps in shell.d.ts). */
const navProps = () => ({
  nav: { type: Array, default: () => [] }, end: Array, path: String, base: String, home: String,
  onNavigate: Function, link: ANY, words: Object,
});

/* ---------------- navigation ---------------- */
const go = (onNavigate, href) => { if (onNavigate) onNavigate(href); else location.assign(href); };
/**
 * A real link; a plain left click calls onNavigate(href) instead of loading the page.
 * With a `link` component (NuxtLink, RouterLink) it gets `to` and our click runs first (capture), so when
 * onNavigate is given the link sees the click as handled and does not navigate a second time.
 */
function navLink({ onNavigate, link }, { href, onClick, ...rest }, kids) {
  const click = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || !onNavigate || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return;
    e.preventDefault(); onNavigate(href);
  };
  return link && link !== 'a'
    ? h(link, { to: href, ...rest, onClickCapture: click }, { default: () => kids })
    : h('a', { href, ...rest, onClick: click }, kids);
}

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

const SHELL = Symbol('gecko-shell');
/**
 * Inside <AppShell> (call it in setup()): a reactive object
 *   { route: { page, sub }, path, navigate(href), palette(), shortcuts(), intro(), setRail(b), isRail() }
 * route and path follow the current path. Outside: null.
 *   const shell = useShell();   →   {{ shell?.route.page }}   ·   shell.navigate('/bikes')
 */
export const useShell = () => inject(SHELL, null)?.api ?? null;

/* ======================================================================= */
/* Sidebar                                                                 */
/* ======================================================================= */
/* FLIP targets and the parts that fade while the sidebar collapses / expands (same as the vanilla shell) */
const FLIP = [['.gk-side__head .gk-brand', '.gk-mark'], ['.gk-side__head .gk-collapse', ''], ['.gk-snav__item', '.gk-ico'], ['.gk-side__me', ':scope > .gk-av']];
const FADE = '.gk-brand__text, .gk-side__group, .gk-snav__label, .gk-snav__chev, .gk-snav__count, .gk-snav__subs, .gk-side__me .gk-cell__text, .gk-side__me > .gk-ico';
const RISE = ':scope > .gk-card, :scope > .gk-grid > .gk-card, :scope > .gk-kpis > .gk-kpi, :scope > .gk-stack > .gk-card, [data-rise]';


/**
 * <Sidebar :brand="{ name: 'MotoRent', sub: 'Chiang Mai', icon: 'logo' }" :nav="nav" :end="end" :user="me"
 *          :path="route.path" @navigate="(href) => router.push(href)" />
 * The main menu: a pill stretches to the current item, the open section unfolds its sub-pages (click it to fold),
 * numbers flash when they change, it collapses to a rail of icons (with a flyout on hover) and saves that choice.
 * On phones it is a drawer opened by the Topbar's menu button.
 * Template ref → { setRail(b), isRail(), el }.
 */
export const Sidebar = defineComponent({
  name: 'Sidebar',
  inheritAttrs: false,
  props: {
    ...navProps(), brand: { type: Object, default: () => ({ name: 'App' }) }, user: Object,
    storageKey: { type: String, default: 'gecko' }, railBreakpoint: { type: Number, default: 1280 }, mobile: { type: Number, default: 760 },
  },
  setup(props, { attrs, expose }) {
    const m = modelOf(props);
    const W = computed(() => wordsOf(props.words));
    const L = () => ({ onNavigate: props.onNavigate, link: props.link });
    const side = ref(null), pill = ref(null), flyEl = ref(null);
    const rail = ref(false);
    const phone = ref(false);      // on phones the sidebar is a full drawer, even when saved as a rail
    let railTl = null, flyTimer = null, stopTrack = null, mq = null;
    const subs = reactive({ page: m.value.page, shut: false, hidden: false });
    watch(() => m.value.page, (p) => { if (subs.page !== p) Object.assign(subs, { page: p, shut: false, hidden: false }); }, { flush: 'pre' });
    const fly = ref(null);         // { id, left, y, out }
    const isMobile = () => innerWidth <= props.mobile;

    /* ----- rail ----- */
    const setRail = (r) => {
      railTl?.progress(1);
      if (rail.value === r) return;
      closeFly(true);
      const root = document.documentElement, sideEl = side.value, main = document.querySelector('.gk-t-main');
      const apply = () => {
        root.classList.toggle('gk-is-rail', r);
        try { if (innerWidth >= props.railBreakpoint) localStorage.setItem(`${props.storageKey}:pinned`, r ? '0' : '1'); } catch {}
        rail.value = r;
      };
      if (RM() || isMobile() || !sideEl) { apply(); return; }
      const collect = () => FLIP.flatMap(([s, rf]) => $$(s, sideEl).map((el) => ({ el, ref: (rf ? el.querySelector(rf) : el) ?? el, key: s + (el.dataset?.id ?? '') })));
      const els = collect();
      const w0 = sideEl.offsetWidth, m0 = main?.getBoundingClientRect().left ?? 0;
      root.classList.toggle('gk-is-rail', r); const w1 = sideEl.offsetWidth, m1 = main?.getBoundingClientRect().left ?? 0; root.classList.toggle('gk-is-rail', !r);
      const clip = (x) => `inset(0 ${x}px 0 0 round 22px)`;
      // measure, switch, then (once Vue has drawn the new state, before the next paint) slide every icon from where
      // it was: those tweens go into the rail timeline at `at` (room is kept for them there, so it does not end first)
      let tl = null;
      const flipIcons = (dur, ease, at) => {
        const before = new Map(els.map((x) => [x.key, x.ref.getBoundingClientRect()]));
        apply();
        nextTick(() => {
          if (!tl || railTl !== tl || !side.value) return;
          const sub = g.timeline();
          collect().forEach((x) => {
            const b = before.get(x.key); if (!b) return;
            const a = x.ref.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
            if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
            sub.fromTo(x.el, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
            if (x.el.matches('.gk-snav__item[aria-current="page"]')) sub.fromTo(pill.value, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
          });
          tl.add(sub, at);
        });
      };
      const cleanup = () => {
        g.set(sideEl, { clearProps: 'clipPath' }); if (main) g.set(main, { clearProps: 'marginLeft' });
        g.set([...$$(FADE, sideEl), ...$$('.gk-snav__item, .gk-brand, .gk-collapse, .gk-side__me', sideEl)], { clearProps: 'opacity,transform' });
        g.set(pill.value, { clearProps: 'transform' }); railTl = null;
      };
      tl = railTl = g.timeline({ onComplete: cleanup });
      if (r) {
        tl.to($$(FADE, sideEl), { opacity: 0, x: -6, duration: 0.16, ease: 'power2.in', stagger: 0.004 }, 0);
        tl.fromTo(sideEl, { clipPath: clip(0) }, { clipPath: clip(w0 - w1), duration: 0.42, ease: 'power3.inOut' }, 0.05);
        if (main) tl.fromTo(main, { marginLeft: m0 }, { marginLeft: m1, duration: 0.42, ease: 'power3.inOut' }, 0.05);
        const at = tl.duration();
        tl.add(() => { g.set(sideEl, { clipPath: clip(0) }); flipIcons(0.36, 'power3.out', at); }, at);
        tl.add(() => {}, at + 0.36);
      } else {
        flipIcons(0.45, 'power3.out', 0);
        tl.fromTo(sideEl, { clipPath: clip(w1 - w0) }, { clipPath: clip(0), duration: 0.5, ease: 'expo.out' }, 0);
        if (main) tl.fromTo(main, { marginLeft: m0 }, { marginLeft: m1, duration: 0.5, ease: 'expo.out' }, 0);
        tl.fromTo($$(FADE, sideEl), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out', stagger: 0.01 }, 0.12);
      }
    };
    expose({ setRail: (r) => setRail(!!r), isRail: () => rail.value, get el() { return side.value; } });

    /* ----- pill, sub-pages, counts ----- */
    let counts = {}, shown = null;
    const placePill = () => {
      const el = side.value; if (!el) return;
      const moved = !!shown && shown.page !== m.value.page && shown.rail === rail.value && shown.phone === phone.value;   // a new page, not a boot / rail change
      shown = { page: m.value.page, rail: rail.value, phone: phone.value };
      M.indicator(pill.value, el.querySelector('.gk-snav__item[aria-current="page"]'), { animate: moved && !railTl, radius: 14 });
      const list = el.querySelector('.gk-snav__subs');
      if (moved && list && !list.hidden && !RM() && !railTl) {
        g.fromTo(list, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity' });
        g.fromTo(list.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', stagger: 0.03, delay: 0.06, clearProps: 'transform,opacity' });
      }
    };
    const readCounts = () => { const now = {}; m.value.all.forEach((it) => { if (it.count !== undefined) now[it.id] = countOf(it); }); return now; };

    // the saved choice (or a narrow window) starts it as a rail; the classes go when the sidebar does
    onMounted(() => {
      const root = document.documentElement;
      let r = root.classList.contains('gk-is-rail');
      try { const p = localStorage.getItem(`${props.storageKey}:pinned`); if (p === '0' || (p === null && innerWidth < props.railBreakpoint)) r = true; } catch {}
      root.classList.toggle('gk-is-rail', r); rail.value = r;
      O.initTips();
      mq = matchMedia(`(max-width: ${props.mobile}px)`); onMq(); mq.addEventListener('change', onMq);
      stopTrack = M.trackIndicator(pill.value, () => side.value?.querySelector('.gk-snav__item[aria-current="page"]'), { radius: 14 });
      counts = readCounts();
      nextTick(() => {
        placePill();
        watch(() => `${m.value.page}\u0001${rail.value}\u0001${phone.value}`, placePill, { flush: 'post' });
      });
      // moving somewhere closes the phone drawer and the flyout
      watch(() => props.path, () => { setSideOpen(false); closeFly(true); });
    });
    const onMq = () => { phone.value = !!mq?.matches; };
    // numbers flash when they change
    onUpdated(() => {
      const now = readCounts();
      for (const id in now) if (now[id] !== counts[id] && now[id] > 0) {
        const c = side.value?.querySelector(`.gk-snav__item[data-id="${CSS.escape(id)}"] .gk-snav__count`); if (c) M.flash(c);
      }
      counts = now;
    });
    onBeforeUnmount(() => {
      stopTrack?.(); stopTrack = null; mq?.removeEventListener('change', onMq); railTl?.kill(); railTl = null; flyTimer?.kill(); flyTimer = null;
      if (flyEl.value) g.killTweensOf(flyEl.value);
      document.documentElement.classList.remove('gk-is-rail', 'gk-is-sideopen');
    });

    const toggleSubs = () => {
      const list = side.value?.querySelector('.gk-snav__subs'); if (!list) return;
      const open = subs.shut;
      g.killTweensOf([list, ...list.children]);
      if (open) {
        subs.shut = false; subs.hidden = false;
        nextTick(() => {
          if (RM() || !list.isConnected) return;
          g.fromTo(list, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity' });
          g.fromTo(list.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', stagger: 0.03, delay: 0.05, clearProps: 'transform,opacity' });
        });
      } else if (RM()) { subs.shut = true; subs.hidden = true; }
      else {
        subs.shut = true;
        g.to(list, { height: 0, opacity: 0, duration: 0.28, ease: 'power3.inOut', onComplete: () => { if (subs.shut) subs.hidden = true; nextTick(() => g.set(list, { clearProps: 'height,opacity' })); } });
      }
    };

    /* ----- rail flyout ----- */
    const openFly = (item, a) => {
      if (!rail.value || isMobile()) return;
      flyTimer?.kill();
      if (fly.value?.id === item.id && !fly.value.out) return;
      const r = a.getBoundingClientRect();
      fly.value = { id: item.id, left: side.value.getBoundingClientRect().right + 10, y: r.top + r.height / 2 - 30 };
    };
    function closeFly(now = false) {
      flyTimer?.kill();
      const el = flyEl.value;
      if (now || RM() || !el) { fly.value = null; return; }
      if (fly.value) fly.value = { ...fly.value, out: true };
      g.to(el, { opacity: 0, x: -6, duration: 0.14, ease: 'power2.in', onComplete: () => { if (fly.value?.out) fly.value = null; } });
    }
    const closeFlySoon = () => { flyTimer?.kill(); flyTimer = g.delayedCall(0.18, () => closeFly()); };
    watch(() => `${fly.value?.id ?? ''}\u0001${!!fly.value?.out}`, () => {
      const el = flyEl.value; if (!el || fly.value?.out) return;
      el.style.top = Math.max(8, Math.min(fly.value.y, innerHeight - el.offsetHeight - 8)) + 'px';
      if (!RM()) {
        g.fromTo(el, { opacity: 0, x: -10, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.34, ease: 'back.out(1.6)', transformOrigin: '0 30px', clearProps: 'transform,opacity', overwrite: true });
        g.fromTo(el.querySelectorAll('a'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', stagger: 0.03, delay: 0.05, clearProps: 'transform,opacity' });
      }
    }, { flush: 'post' });

    /* ----- account menu ----- */
    const openMe = (e) => {
      O.bindEscape();
      O.menu(e.currentTarget, toMenu([{ section: props.user.name }, ...(props.user.menu || [])]));
    };

    /* ----- markup ----- */
    return () => {
      const mm = m.value, w = W.value, l = L(), isRail = rail.value, user = props.user, brand = props.brand || { name: 'App' };
      const navItem = (n) => {
        const on = n.id === mm.page, c = countOf(n), list = mm.subsOf(n), open = on && !!list && (!isRail || phone.value);
        return h('div', { class: 'gk-snav__wrap', key: n.id }, [
          navLink(l, {
            class: 'gk-snav__item', 'data-id': n.id, href: mm.hrefOf(n), 'aria-current': on ? 'page' : undefined,
            'aria-expanded': open ? !subs.shut : undefined, 'aria-controls': open ? `gk-snav-subs-${n.id}` : undefined, 'aria-label': n.label,
            onClick: open ? (e) => { e.preventDefault(); toggleSubs(); } : undefined,
            onPointerenter: (e) => { if (M.fine.matches) openFly(n, e.currentTarget); }, onPointerleave: closeFlySoon,
            onFocus: (e) => openFly(n, e.currentTarget), onBlur: closeFlySoon,
          }, [iconNode(n.icon), h('span', { class: 'gk-snav__label' }, n.label), c > 0 ? h('span', { class: 'gk-snav__count' }, c) : null,
            list && !c ? h(Icon, { name: 'chevR', class: 'gk-snav__chev' }) : null]),
          open ? h('div', { class: 'gk-snav__subs', id: `gk-snav-subs-${n.id}`, hidden: subs.hidden },
            list.map((s) => navLink(l, { key: s.id, href: s.href, 'aria-current': s.id === mm.sub ? 'page' : undefined }, [s.label]))) : null,
        ]);
      };
      const f = fly.value, flyItem = f && mm.itemOf(f.id);
      const flyList = flyItem && mm.subsOf(flyItem), flyCount = flyItem ? countOf(flyItem) : 0;
      const homeItem = mm.itemOf(props.home);
      return [
        h('aside', { ...attrs, class: ['gk-side', attrs.class], id: 'gk-side', 'aria-label': w.sidebar, ref: side }, [
          h('div', { class: 'gk-side__head' }, [
            navLink(l, { class: 'gk-brand', href: brand.href ?? (homeItem ? mm.hrefOf(homeItem) : mm.all[0] ? mm.hrefOf(mm.all[0]) : '/'), 'aria-label': brand.name }, [
              h('span', { class: 'gk-mark' }, [iconNode(brand.icon || 'logo')]),
              h('span', { class: 'gk-brand__text' }, [h('b', null, brand.name), brand.sub ? h('small', null, brand.sub) : null]),
            ]),
            h('button', {
              type: 'button', class: 'gk-collapse', 'aria-label': isRail ? w.expand : w.collapse, 'data-tip': isRail ? w.expandTip : w.collapseTip,
              'data-tip-side': isRail ? 'right' : undefined, onClick: (e) => { M.pop(e.currentTarget); setRail(!rail.value); },
            }, [h(Icon, { name: 'panel' })]),
          ]),
          h('nav', { class: 'gk-snav', 'aria-label': w.main }, [
            h('span', { class: 'gk-snav__pill', ref: pill }),
            ...(props.nav || []).map((grp, i) => h('div', { class: 'gk-snav__group', key: i }, [grp.label ? h('span', { class: 'gk-side__group' }, grp.label) : null, ...(grp.items || []).map(navItem)])),
            props.end?.length ? h('div', { class: 'gk-snav__group gk-snav__group--end', key: 'end' }, props.end.map(navItem)) : null,
          ]),
          user ? h('div', { class: 'gk-side__foot' }, [
            h('button', { type: 'button', class: 'gk-side__me', 'aria-label': `${user.name} — ${w.account}`, 'data-tip': isRail ? user.name : undefined, 'data-tip-side': isRail ? 'right' : undefined, onClick: openMe }, [
              h(Avatar, { name: user.name, ini: user.ini, tone: user.tone, online: user.online ?? true }),
              h('span', { class: 'gk-cell__text' }, [h('b', null, user.name), user.role ? h('small', null, user.role) : null]),
              h(Icon, { name: 'sort' }),
            ]),
          ]) : null,
        ]),
        h('div', { class: 'gk-side__scrim', onClick: () => setSideOpen(false) }),
        f && flyItem ? h(Teleport, { to: 'body' }, [h('div', {
          ref: flyEl, class: 'gk-flyout', 'data-id': flyItem.id, role: 'menu', style: { left: f.left + 'px', top: f.y + 'px' },
          onPointerenter: () => flyTimer?.kill(), onPointerleave: closeFlySoon,
          onClick: (e) => { if (e.target.closest('a')) closeFly(); },
        }, [
          h('div', { class: 'gk-flyout__head' }, [h('b', null, [flyItem.label, flyCount ? h('span', { class: 'gk-snav__count' }, flyCount) : null]), flyItem.blurb ? h('small', null, flyItem.blurb) : null]),
          ...(flyList
            ? flyList.map((s) => navLink(l, { key: s.id, role: 'menuitem', href: s.href, 'aria-current': mm.page === flyItem.id && mm.sub === s.id ? 'page' : undefined }, [h(Icon, { name: 'chevR' }), s.label]))
            : [navLink(l, { role: 'menuitem', href: mm.hrefOf(flyItem), 'aria-current': mm.page === flyItem.id ? 'page' : undefined }, [h(Icon, { name: 'arrowR' }), `${w.open} ${String(flyItem.label).toLowerCase()}`])]),
        ])]) : null,
      ];
    };
  },
});

/* ======================================================================= */
/* Topbar                                                                  */
/* ======================================================================= */
/**
 * <Topbar :nav="nav" :path="route.path" @navigate="router.push" crumbs-root="MotoRent"
 *         :search="{ placeholder: 'Search bikes…', onOpen: openSearch }" :bell="{ count: unread, onClick: openInbox }"
 *         :primary="{ label: 'New booking', icon: 'plus', run: newBooking }">…extra buttons…</Topbar>
 * The bar above the page: menu button (phones), breadcrumbs from the route, a search button, your own
 * buttons (default slot), a theme switch that spreads from the button, a bell whose badge pops when the number
 * goes up, and one main action. It frosts over the page once you scroll. Template ref: .$el is the <header>.
 */
export const Topbar = defineComponent({
  name: 'Topbar',
  props: {
    ...navProps(), crumbsRoot: { type: String, default: '' }, search: ANY, theme: { type: Boolean, default: true }, bell: Object, primary: Object,
    onSearch: Function, storageKey: { type: String, default: 'gecko' },
  },
  setup(props, { slots }) {
    const m = modelOf(props);
    const W = computed(() => wordsOf(props.words));
    const top = ref(null), menuBtn = ref(null), bellBtn = ref(null), crumbs = ref(null);
    const stuck = ref(false);
    const count = computed(() => props.bell?.count ?? 0);
    let burgerApi = null, mag = null;
    const onScroll = () => { stuck.value = scrollY > 4; };
    const sync = (e) => burgerApi?.set(e.detail, { silent: true });
    onMounted(() => {
      if (props.theme !== false) M.restoreTheme(`${props.storageKey}:theme`);
      onScroll();
      addEventListener('scroll', onScroll, { passive: true });
      burgerApi = M.bindBurger(menuBtn.value, { controls: 'gk-side', escape: false, onToggle: (open) => setSideOpen(open) });
      addEventListener(SIDE_EVENT, sync);
      mag = M.magnetic(top.value);
      // breadcrumbs slide in after a move
      watch(() => `${m.value.page}\u0001${m.value.sub}`, () => { if (crumbs.value) M.slide(crumbs.value.children, { x: -6, y: 0, stagger: 0.02 }); }, { flush: 'post' });
      // the bell wiggles and its badge pops when the number goes up
      watch(count, (now, was) => {
        if (now <= was || RM() || !bellBtn.value) return;
        M.wiggle(bellBtn.value.querySelector('svg'));
        g.fromTo(bellBtn.value.querySelector('.gk-bell__n'), { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
      }, { flush: 'post' });
    });
    onBeforeUnmount(() => {
      removeEventListener('scroll', onScroll); removeEventListener(SIDE_EVENT, sync);
      burgerApi?.destroy(); burgerApi = null; mag?.destroy(); mag = null;
      if (bellBtn.value) g.killTweensOf([bellBtn.value.querySelector('svg'), bellBtn.value.querySelector('.gk-bell__n')]);
    });

    return () => {
      const mm = m.value, w = W.value, l = { onNavigate: props.onNavigate, link: props.link };
      const subLabel = mm.sub && mm.subsOf(mm.item)?.find((s) => s.id === mm.sub)?.label;
      const s = props.search === false ? null : props.search || {};
      const bell = props.bell, primary = props.primary;
      return h('header', { class: ['gk-top', stuck.value && 'gk-is-stuck'], ref: top }, [
        h('div', { class: 'gk-top__in' }, [
          h('button', { type: 'button', class: 'gk-iconbtn gk-top__menu', 'aria-label': w.menu, ref: menuBtn }, [h('span', { class: 'gk-burger', 'aria-hidden': 'true' }, [h('i'), h('i'), h('i')])]),
          h('nav', { class: 'gk-crumbs', 'aria-label': w.breadcrumb, ref: crumbs }, [
            ...(props.crumbsRoot ? [h('span', null, props.crumbsRoot), h(Icon, { name: 'chevR' })] : []),
            mm.item ? navLink(l, { href: mm.hrefOf(mm.item) }, [mm.item.label]) : null,
            ...(subLabel ? [h(Icon, { name: 'chevR' }), h('b', null, subLabel)] : []),
          ]),
          s ? h('button', { type: 'button', class: 'gk-search', 'aria-label': w.search, onClick: () => (s.onOpen ? s.onOpen() : props.onSearch?.()) }, [
            h(Icon, { name: 'search' }), h('span', null, s.placeholder || w.searchPlaceholder), h('kbd', null, w.searchKey)]) : null,
          ...(slots.default?.() ?? []),
          props.theme !== false ? h('button', {
            type: 'button', class: 'gk-iconbtn gk-top__theme', 'aria-label': w.theme, 'data-tip': w.themeTip,
            onClick: (e) => { M.pop(e.currentTarget); M.toggleTheme(e.currentTarget, { storageKey: `${props.storageKey}:theme` }); },
          }, [h(Icon, { name: 'moon', class: 'gk-i-moon' }), h(Icon, { name: 'sun', class: 'gk-i-sun' })]) : null,
          bell ? h('button', { type: 'button', class: 'gk-iconbtn gk-top__bell', 'aria-label': w.bell, 'data-tip': w.bell, ref: bellBtn, onClick: (e) => bell.onClick?.(e.currentTarget) }, [
            h(Icon, { name: 'bell' }), h('span', { class: 'gk-bell__n', hidden: !count.value }, count.value)]) : null,
          primary ? h('button', { type: 'button', class: 'gk-btn gk-btn--primary gk-top__new gk-magnetic', 'data-tip': primary.tip || '', onClick: (e) => primary.run?.(e.currentTarget) }, [
            iconNode(primary.icon || 'plus'), h('span', null, primary.label || w.primary)]) : null,
        ]),
      ]);
    };
  },
});

/* ======================================================================= */
/* Mobile tab bar                                                          */
/* ======================================================================= */
/**
 * <MobileTabbar :nav="nav" :end="end" :path="route.path" @navigate="router.push" :tabbar="['today', 'bikes', 'bookings', 'riders']" />
 * On phones (CSS: 760px and below) a tab bar sits at the bottom with your main sections; a soft highlight
 * stretches to the current one and “More” lists the rest. Hidden on wider screens. Template ref: .$el is the <nav>.
 */
export const MobileTabbar = defineComponent({
  name: 'MobileTabbar',
  props: { ...navProps(), tabbar: Array },
  setup(props) {
    const m = modelOf(props);
    const el = ref(null), line = ref(null);
    const target = () => el.value?.querySelector('a[aria-current]') || el.value?.querySelector('[data-more]');
    let stopTrack = null;
    onMounted(() => {
      stopTrack = M.trackIndicator(line.value, target, { radius: 14 });
      watch(() => m.value.page, () => { M.indicator(line.value, target(), { radius: 14 }); }, { flush: 'post', immediate: true });
    });
    onBeforeUnmount(() => { stopTrack?.(); stopTrack = null; });
    return () => {
      const mm = m.value, w = wordsOf(props.words), l = { onNavigate: props.onNavigate, link: props.link };
      const ids = props.tabbar || mm.all.slice(0, 4).map((it) => it.id);
      const rest = mm.all.filter((it) => !ids.includes(it.id));
      return h('nav', { class: 'gk-tabbar', 'aria-label': w.tabs, ref: el }, [
        h('span', { class: 'gk-tabbar__line', ref: line }),
        ...ids.map((id) => { const it = mm.itemOf(id); return it ? navLink(l, { key: id, href: mm.hrefOf(it), 'data-id': id, 'aria-current': mm.page === id ? 'page' : undefined }, [iconNode(it.icon), h('small', null, it.label)]) : null; }),
        rest.length ? h('button', {
          type: 'button', 'data-more': '',
          onClick: (e) => { O.bindEscape(); O.menu(e.currentTarget, toMenu(rest.map((it) => ({ icon: it.icon, label: it.label, run: () => go(props.onNavigate, mm.hrefOf(it)) }))), { align: 'end' }); },
        }, [h(Icon, { name: 'menu' }), h('small', null, w.more)]) : null,
      ]);
    };
  },
});

/* ======================================================================= */
/* Page header                                                             */
/* ======================================================================= */
/* the same markup split() from @gecko-ui-kit/motion makes, so title() animates it without touching it.
   Letters are grapheme clusters, so Thai vowels and tone marks stay on their letter. */
const seg = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const chars = (w) => (seg ? [...seg.segment(w)].map((x) => x.segment) : [...w]);
const splitTitle = (t) => String(t).trim().split(' ').flatMap((w, i) => [
  i ? ' ' : null,
  h('span', { class: 'gk-word', 'aria-hidden': 'true', key: 'w' + i }, chars(w).map((c, j) => h('span', { class: 'gk-ch', key: j }, c))),
]).filter((x) => x !== null);
const normTab = (t) => (Array.isArray(t) ? { id: String(t[0]), label: t[1] ?? t[0], count: t[2], href: t[3] } : { ...t, id: String(t.id) });
const filled = (x) => x != null && x !== false && x !== '';

/**
 * <PageHeader eyebrow="Monday 7 December" title="Bookings" sub="Who rides what, day by day." :counts="{ requests: 3 }">
 *   <template #actions><Button variant="primary" icon="plus">New booking</Button></template>
 * </PageHeader>
 * The top of a page: an eyebrow, a big title whose letters roll up (again when it changes), a line of text,
 * buttons on the right (#actions) and tabs with an underline that stretches to the chosen one.
 * Inside <AppShell>, an item with sub-pages gets its sub-pages as link tabs by itself (:tabs="false" hides them).
 * Or pass tabs: [{ id, label, count, href }] (or [id, label, count, href]) — with href they are links,
 * without they are buttons: v-model (the chosen tab's id) + @tab-change(id).
 * eyebrow / sub: text props or #eyebrow / #sub slots. Template ref → { el } (the <header>).
 */
export const PageHeader = defineComponent({
  name: 'PageHeader',
  inheritAttrs: false,
  props: { ...modelProps(), title: { type: String, default: '' }, eyebrow: ANY, sub: ANY, actions: ANY, tabs: ANY, onTabChange: Function, counts: Object, words: Object },
  setup(props, { slots, attrs, expose }) {
    const ctx = inject(SHELL, null);
    const [chosen, choose] = useModel(props, { event: 'onTabChange' });
    const el = ref(null), h1 = ref(null), line = ref(null), tabsEl = ref(null);
    expose({ get el() { return el.value; } });

    const tabsOf = () => {
      let list = null, current = chosen.value, links = false, L = {};
      if (Array.isArray(props.tabs)) { list = props.tabs.map(normTab); links = list.some((t) => t.href != null); if (ctx) L = ctx.linkProps(); }
      else if (props.tabs !== false && ctx) {
        const r = ctx.model.value, it = r.item, subs = r.subsOf(it);
        if (subs && (it.tabs ?? ctx.tabs()) !== false) { list = subs.map((s) => ({ id: s.id, label: s.label, href: s.href })); current = r.sub; links = true; L = ctx.linkProps(); }
      }
      if (list && props.counts) list = list.map((t) => (props.counts[t.id] != null ? { ...t, count: props.counts[t.id] } : t));
      return { list, current, links, L };
    };
    const state = computed(tabsOf);
    const cur = () => tabsEl.value?.querySelector('[aria-current="page"], [aria-selected="true"]');

    let stopTrack = null;
    const track = (on) => { stopTrack?.(); stopTrack = on && line.value ? M.trackIndicator(line.value, cur, { radius: 2, line: true }) : null; };
    onMounted(() => {
      M.title(h1.value);
      M.slide(el.value.querySelectorAll('.gk-phead__eyebrow, .gk-phead p, .gk-phead__actions > *'), { y: 10, stagger: 0.05, delay: 0.12 });
      if (line.value) M.indicator(line.value, cur(), { animate: false, radius: 2, line: true });
      track(!!state.value.list);
      watch(() => props.title, () => M.title(h1.value), { flush: 'post' });
      watch(() => (typeof props.sub === 'string' ? props.sub : null), () => { const p = el.value?.querySelector('.gk-phead p'); if (p) M.slide([p], { y: 6 }); }, { flush: 'post' });
      watch(() => `${state.value.current}\u0001${!!state.value.list}`, () => { if (line.value) M.indicator(line.value, cur(), { animate: true, radius: 2, line: true }); }, { flush: 'post' });
      watch(() => !!state.value.list, track, { flush: 'post' });
    });
    onBeforeUnmount(() => { stopTrack?.(); stopTrack = null; });

    const badge = (n) => (n ? h('span', { class: 'gk-badge' }, n) : null);
    return () => {
      const w = wordsOf(props.words), title = String(props.title ?? '');
      const { list, current, links, L } = state.value;
      const eyebrow = slots.eyebrow ? slots.eyebrow() : props.eyebrow;
      const sub = slots.sub ? slots.sub() : props.sub;
      const actions = slots.actions ? slots.actions() : props.actions;
      return [
        h('header', { ...attrs, class: ['gk-phead', attrs.class], ref: el }, [
          h('div', { class: 'gk-phead__text' }, [
            filled(eyebrow) ? h('span', { class: 'gk-phead__eyebrow' }, eyebrow) : null,
            h('h1', { ref: h1, 'data-text': title, 'data-split': title, 'aria-label': title }, splitTitle(title)),
            filled(sub) ? h('p', null, sub) : null,
          ]),
          filled(actions) ? h('div', { class: 'gk-phead__actions' }, actions) : null,
        ]),
        list ? (links
          ? h('nav', { class: 'gk-tabs', 'aria-label': w.sections, ref: tabsEl }, [h('span', { class: 'gk-tabs__line', ref: line }),
            ...list.map((t) => navLink(L, { key: t.id, href: t.href ?? '#', 'aria-current': t.id === current ? 'page' : undefined }, [t.label, badge(t.count)]))])
          : h('div', { class: 'gk-tabs', role: 'tablist', ref: tabsEl }, [h('span', { class: 'gk-tabs__line', ref: line }),
            ...list.map((t) => h('button', {
              key: t.id, type: 'button', role: 'tab', 'data-v': t.id, 'aria-selected': t.id === current,
              onClick: () => { if (t.id !== current) choose(t.id); },
            }, [t.label, badge(t.count)]))])) : null,
      ];
    };
  },
});

/* ======================================================================= */
/* AppShell                                                                */
/* ======================================================================= */
/**
 * A script for <head> that puts the saved theme and rail on <html> before the first paint (no jump).
 *   Nuxt:  useHead({ script: [{ innerHTML: shellBootScript({ storageKey: 'motorent' }), tagPriority: 'critical' }] })
 */
export const shellBootScript = ({ storageKey = 'gecko', railBreakpoint = 1280 } = {}) =>
  `try{var d=document.documentElement,k=${JSON.stringify(String(storageKey)).replace(/</g, '\\u003c')},t=localStorage.getItem(k+':theme');if(t)d.dataset.theme=t;var p=localStorage.getItem(k+':pinned');if(p==='0'||(p===null&&innerWidth<${Number(railBreakpoint) || 1280}))d.classList.add('gk-is-rail')}catch(e){}`;

/**
 * <AppShell :brand="brand" :nav="nav" :end="end" :user="me" :path="route.path" @navigate="(href) => router.push(href)"
 *           :link="NuxtLink" :top="{ search: { placeholder: 'Search…' }, bell: { count, onClick }, primary: { label: 'New', run } }">
 *   <NuxtPage />
 *   <template #extra>…buttons before the theme switch…</template>
 * </AppShell>
 * The whole frame: Sidebar (rail, flyout), Topbar, your page in <main class="gk-view">, the phone tab bar,
 * the ⌘K palette (pages + your search(q) groups), keyboard shortcuts (⌘K / search, [ rail, ? list, Esc close,
 * your keys) and the intro. When the path changes the new page slides in from the direction of travel.
 * Use <PageHeader> at the top of each page. useShell() inside gives { route, navigate, palette, setRail… }.
 */
export const AppShell = defineComponent({
  name: 'AppShell',
  props: {
    ...navProps(), brand: Object, user: Object, top: { type: Object, default: () => ({}) }, crumbsRoot: String, tabbar: Array,
    tabs: { type: Boolean, default: true }, intro: { type: Boolean, default: true }, shortcuts: { type: Boolean, default: true },
    keys: Array, search: Function, storageKey: { type: String, default: 'gecko' }, railBreakpoint: { type: Number, default: 1280 }, mobile: { type: Number, default: 760 },
  },
  setup(props, { slots }) {
    const m = modelOf(props);
    const W = computed(() => wordsOf(props.words));
    const sideRef = ref(null), view = ref(null), root = ref(null);
    let pal = null, introTl = null, onKey = null;
    const navigate = (href) => go(props.onNavigate, href);

    const palette = () => {
      const mm = m.value, w = W.value, extra = props.search, t = props.top || {};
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
      if (l) pal = l;
    };
    const openSearch = () => { const s = props.top?.search; if (s === false) return; if (s?.onOpen) s.onOpen(); else palette(); };
    const showShortcuts = () => {
      const w = W.value, k = props.keys;
      const list = [['⌘ K or /', w.search], ['[', w.toggleRail], ['?', w.thisList], ['Esc', w.close], ...(k || []).map((x) => [x.key, x.label])];
      O.bindEscape();
      O.modal({
        title: raw(esc(w.shortcuts)), size: 'sm',
        body: raw(`<dl class="gk-keys">${list.map(([kk, v]) => `<dt>${String(kk).split(' ').map((x) => (x === 'or' || x === 'then' ? `<em>${x}</em>` : `<kbd>${esc(x)}</kbd>`)).join(' ')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`),
        onMount: (el) => M.slide(el.querySelectorAll('dt, dd'), { y: 6, stagger: 0.015 }),
      });
    };
    const playIntro = () => {
      const el = root.value; if (!el) return null;
      introTl?.progress(1);
      const side = el.querySelector('.gk-side'), pill = el.querySelector('.gk-snav__pill'), phone = innerWidth <= props.mobile;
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
      introTl = tl;
      return tl;
    };

    const api = reactive({
      route: computed(() => ({ page: m.value.page, sub: m.value.sub })),
      path: computed(() => props.path),
      navigate, palette: openSearch, shortcuts: showShortcuts, intro: () => { playIntro(); },
      setRail: (r) => sideRef.value?.setRail(r), isRail: () => !!sideRef.value?.isRail(),
    });
    provide(SHELL, { api, model: m, tabs: () => props.tabs, linkProps: () => ({ onNavigate: props.onNavigate, link: props.link }) });

    // boot: overlay width, intro, keys
    onMounted(() => {
      O.config.mobile = props.mobile;
      if (props.intro) playIntro();
      onKey = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
        if (e.key === 'Escape') {
          if (e.defaultPrevented) return;
          if (O.closeTop()) { e.preventDefault(); return; }
          if (document.documentElement.classList.contains('gk-is-sideopen')) { setSideOpen(false); root.value?.querySelector('.gk-top__menu')?.focus(); }
          return;
        }
        if (!props.shortcuts || e.target.closest?.('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey || O.stack.length) return;
        if (e.key === '/') { e.preventDefault(); openSearch(); }
        else if (e.key === '?') showShortcuts();
        else if (e.key === '[') sideRef.value?.setRail(!sideRef.value.isRail());
        else (props.keys || []).find((k) => String(k.key).toLowerCase() === e.key.toLowerCase())?.run?.(api);
      };
      addEventListener('keydown', onKey);
      // a new page slides in from the direction of travel; popovers and tours close
      let was = { page: m.value.page, sub: m.value.sub, rank: m.value.rank };
      watch(() => `${m.value.page}\u0001${m.value.sub}`, () => {
        const now = m.value, before = was; was = { page: now.page, sub: now.sub, rank: now.rank };
        O.closeAll('pop'); O.closeAll('tour');
        const v = view.value; if (!v || RM()) return;
        const dir = now.rank >= before.rank ? 1 : -1;
        g.fromTo(v, { x: dir * M.swapTiming.enter }, { x: 0, duration: M.swapTiming.in, ease: 'expo.out', overwrite: true, clearProps: 'transform' });
        M.rise(v.querySelectorAll(RISE), { stagger: 0.05 });
      }, { flush: 'post' });
    });
    onBeforeUnmount(() => {
      if (onKey) removeEventListener('keydown', onKey); onKey = null;
      introTl?.kill(); introTl = null; M.ready.v = true;
      if (view.value) g.killTweensOf(view.value);
      if (pal && !pal.closing) pal.close(); pal = null;
    });

    return () => {
      const w = W.value, user = props.user, top = props.top || {};
      const me = user ? { ...user, menu: [...(user.menu || []), ...(props.shortcuts || props.intro ? ['-'] : []),
        ...(props.shortcuts ? [{ icon: 'help', label: w.shortcuts, kbd: '?', run: showShortcuts }] : []),
        ...(props.intro ? [{ icon: 'refresh', label: w.replay, run: () => playIntro() }] : [])] } : null;
      const bag = { nav: props.nav, end: props.end, path: props.path, base: props.base, home: props.home, onNavigate: props.onNavigate, link: props.link, words: props.words };
      return h('div', { class: 'gk-t-app', ref: root }, [
        h(Sidebar, { ...bag, ref: sideRef, brand: props.brand, user: me, storageKey: props.storageKey, railBreakpoint: props.railBreakpoint, mobile: props.mobile }),
        h('div', { class: 'gk-t-main' }, [
          h(Topbar, { ...bag, crumbsRoot: props.crumbsRoot, search: top.search, theme: top.theme, bell: top.bell, primary: top.primary, onSearch: palette, storageKey: props.storageKey }, slots.extra ? { default: () => slots.extra() } : undefined),
          h('main', { class: 'gk-view', tabindex: -1, ref: view }, slots.default?.()),
        ]),
        h(MobileTabbar, { ...bag, tabbar: props.tabbar }),
      ]);
    };
  },
});
