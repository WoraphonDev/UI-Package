/* ==========================================================================
   Tandem · shell.js — sidebar, topbar, router, page swap, shortcuts
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av } = UI;
  const Pages = (window.Pages = window.Pages || {});

  const NAV = [
    { label: 'Floor', items: [
      { id: 'today', label: 'Today', icon: 'today', blurb: 'Who’s on, what needs you' },
      { id: 'rota', label: 'Rota', icon: 'rota', blurb: 'Plan the week, cover the gaps', count: () => DB.leave.filter((l) => l.status === 'open').length + 1 },
      { id: 'people', label: 'People', icon: 'people', blurb: 'Everyone across six sites' },
      { id: 'hiring', label: 'Hiring', icon: 'hiring', blurb: 'Roles, candidates, trials', count: () => DB.candidates.filter((c) => c.stage === 'applied').length },
    ] },
    { label: 'Grow', items: [
      { id: 'pay', label: 'Pay', icon: 'pay', blurb: 'Pay runs, bands and benefits' },
      { id: 'reviews', label: 'Reviews', icon: 'reviews', blurb: 'Check-ins, goals and kudos' },
    ] },
    { label: 'Run', items: [
      { id: 'kit', label: 'Kit', icon: 'kit', blurb: 'Devices, keys and uniforms', count: () => DB.kitReq.filter((r) => r.status === 'open').length },
      { id: 'tools', label: 'Tools', icon: 'tools', blurb: 'Apps and who can use them' },
    ] },
  ];
  const END = [{ id: 'settings', label: 'Settings', icon: 'settings', blurb: 'Company, roles and alerts' }, { id: 'help', label: 'Help', icon: 'help', blurb: 'Answers and a person' }];
  const ALL = [...NAV.flatMap((n) => n.items), ...END];
  const SUBS = {
    rota: [['day', 'Day'], ['week', 'Week'], ['leave', 'Time off'], ['timesheets', 'Timesheets']],
    people: [['directory', 'Directory'], ['shops', 'Shops & teams'], ['onboarding', 'Onboarding']],
    hiring: [['pipeline', 'Pipeline'], ['openings', 'Openings'], ['interviews', 'Interviews']],
    pay: [['run', 'Pay run'], ['bands', 'Pay bands'], ['benefits', 'Benefits']],
    reviews: [['cycle', 'Check-ins'], ['goals', 'Goals'], ['kudos', 'Kudos']],
    kit: [['issued', 'Issued'], ['stock', 'By shop'], ['requests', 'Requests']],
    tools: [['apps', 'Apps'], ['access', 'Who has what']],
    settings: [['company', 'Company'], ['roles', 'Roles & access'], ['alerts', 'Notifications'], ['data', 'Data']],
  };
  const ORDER = ALL.map((i) => i.id);

  /* ---------------- router ---------------- */
  const parse = (h = location.hash) => {
    const parts = h.replace(/^#\/?/, '').split('/').filter(Boolean);
    const page = ORDER.includes(parts[0]) ? parts[0] : 'today';
    const subs = SUBS[page]; let sub = '';
    if (subs) sub = subs.some(([id]) => id === parts[1]) ? parts[1] : subs[0][0];
    return { page, sub };
  };
  let route = parse();
  const rank = (r) => ORDER.indexOf(r.page) * 10 + (SUBS[r.page]?.findIndex(([id]) => id === r.sub) ?? 0);

  /* ---------------- rail state ---------------- */
  const isRail = () => document.documentElement.classList.contains('is-rail');
  try { const pinned = localStorage.getItem('tandem:pinned'); if (pinned === '0' || (pinned === null && innerWidth < 1280)) document.documentElement.classList.add('is-rail'); } catch {}

  /* ---------------- sidebar ---------------- */
  const navItem = (n) => {
    const on = n.id === route.page, c = n.count?.() ?? 0, subs = SUBS[n.id];
    return `<div class="snav__wrap"><a class="snav__item" data-id="${n.id}" href="#/${n.id}" ${on ? 'aria-current="page"' : ''} aria-label="${n.label}">${icon(n.icon)}<span class="snav__label">${n.label}</span>${c > 0 ? `<span class="snav__count">${c}</span>` : ''}${subs && !c ? icon(on ? 'down' : 'chevR', 'snav__chev') : ''}</a>${on && subs && !isRail() ? `<div class="snav__subs">${subs.map(([id, l]) => `<a href="#/${n.id}/${id}" ${id === route.sub ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</div>` : ''}</div>`;
  };
  const sideHTML = () => `
    <div class="side__head">
      <a class="brand" href="#/today" aria-label="Tandem — Today"><span class="mark">${icon('logo')}</span><span class="brand__text"><b>Tandem</b><small>${DB.company}</small></span></a>
      <button type="button" class="collapse" aria-label="Collapse sidebar" data-tip="Collapse  [">${icon('panel')}</button>
    </div>
    <nav class="snav" aria-label="Main"><span class="snav__pill"></span>
      ${NAV.map((grp) => `<div class="snav__group"><span class="side__group">${grp.label}</span>${grp.items.map(navItem).join('')}</div>`).join('')}
      <div class="snav__group snav__group--end">${END.map(navItem).join('')}</div>
    </nav>
    <div class="side__foot"><button type="button" class="side__me" aria-label="${esc(DB.me.name)} — account">${av(DB.me, '', true)}<span class="cell__text"><b>${esc(DB.me.name)}</b><small>${esc(DB.me.role)}</small></span>${icon('sort')}</button></div>`;

  let side, snav, pill, flyout = null, flyTimer = null;
  const activeItem = () => snav?.querySelector(`.snav__item[data-id="${route.page}"]`);
  function renderSide(animatePill = true) {
    const prevSubs = !!side.querySelector('.snav__subs');
    // keep the pill element so it can animate between items
    const groups = sideHTML();
    const tmp = document.createElement('div'); tmp.innerHTML = groups;
    const newNav = tmp.querySelector('.snav'); newNav.querySelector('.snav__pill').replaceWith(pill);
    snav.replaceChildren(...newNav.childNodes);
    side.querySelector('.collapse').setAttribute('aria-label', isRail() ? 'Expand sidebar' : 'Collapse sidebar');
    side.querySelector('.collapse').dataset.tip = isRail() ? 'Expand  [' : 'Collapse  [';
    side.querySelector('.side__me').toggleAttribute('data-tip', isRail()); if (isRail()) side.querySelector('.side__me').dataset.tip = DB.me.name;
    const subs = side.querySelector('.snav__subs');
    if (subs && !RM()) {
      g.fromTo(subs, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity' });
      g.fromTo(subs.children, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', stagger: 0.03, delay: 0.06, clearProps: 'transform,opacity' });
    }
    M.indicator(pill, activeItem(), { animate: animatePill && !railTl, radius: 14 });
    bindSide();
  }
  function bindSide() {
    $$('.snav__item', snav).forEach((a) => {
      const item = ALL.find((n) => n.id === a.dataset.id);
      a.addEventListener('pointerenter', () => M.fine.matches && openFly(item, a));
      a.addEventListener('pointerleave', closeFlySoon);
      a.addEventListener('focus', () => openFly(item, a)); a.addEventListener('blur', closeFlySoon);
    });
  }
  /* rail flyout */
  function openFly(item, a) {
    if (!isRail() || innerWidth <= 760) return;
    flyTimer?.kill();
    if (flyout?.dataset.id === item.id) return;
    flyout?.remove();
    const subs = SUBS[item.id], c = item.count?.() ?? 0, r = a.getBoundingClientRect();
    flyout = document.createElement('div'); flyout.className = 'flyout'; flyout.dataset.id = item.id; flyout.setAttribute('role', 'menu');
    flyout.innerHTML = `<div class="flyout__head"><b>${item.label}${c ? `<span class="snav__count">${c}</span>` : ''}</b><small>${item.blurb}</small></div>` +
      (subs ? subs.map(([id, l]) => `<a role="menuitem" href="#/${item.id}/${id}" ${route.page === item.id && route.sub === id ? 'aria-current="page"' : ''}>${icon('chevR')}${l}</a>`).join('') : `<a role="menuitem" href="#/${item.id}" ${route.page === item.id ? 'aria-current="page"' : ''}>${icon('arrowR')}Open ${item.label.toLowerCase()}</a>`);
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

  /* rail collapse / expand — FLIP icons, clip the panel, slide the main column */
  let railTl = null;
  const FLIP = [['.side__head .brand', '.mark'], ['.side__head .collapse', ''], ['.snav__item', '.ico'], ['.side__me', ':scope > .av']];
  const FADE = '.brand__text, .side__group, .snav__label, .snav__chev, .snav__count, .snav__subs, .side__me .cell__text, .side__me > .ico';
  function setRail(rail) {
    const root = document.documentElement; railTl?.progress(1);
    if (isRail() === rail) return;
    closeFly();
    const main = document.querySelector('.main');
    const apply = () => { root.classList.toggle('is-rail', rail); try { if (innerWidth >= 1280) localStorage.setItem('tandem:pinned', rail ? '0' : '1'); } catch {} renderSide(false); };
    if (RM() || innerWidth <= 760) { apply(); return; }
    const els = FLIP.flatMap(([s, r]) => [...side.querySelectorAll(s)].map((el) => ({ el, ref: (r ? el.querySelector(r) : el) ?? el, key: el.dataset?.id || s })));
    const fades = side.querySelectorAll(FADE);
    const w0 = side.offsetWidth, m0 = main.getBoundingClientRect().left;
    root.classList.toggle('is-rail', rail); const w1 = side.offsetWidth, m1 = main.getBoundingClientRect().left; root.classList.toggle('is-rail', !rail);
    const clip = (r) => `inset(0 ${r}px 0 0 round 22px)`;
    const flipIcons = (dur, ease) => {
      const before = new Map(els.map((x) => [x.key + (x.el.dataset?.id ?? ''), x.ref.getBoundingClientRect()]));
      apply();
      const after = FLIP.flatMap(([s, r]) => [...side.querySelectorAll(s)].map((el) => ({ el, ref: (r ? el.querySelector(r) : el) ?? el, key: el.dataset?.id || s })));
      const tl = g.timeline();
      after.forEach((x) => {
        const b = before.get(x.key + (x.el.dataset?.id ?? '')); if (!b) return;
        const a = x.ref.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
        tl.fromTo(x.el, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
        if (x.el.matches('.snav__item[aria-current="page"]')) tl.fromTo(pill, { x: dx, y: dy }, { x: 0, y: 0, duration: dur, ease }, 0);
      });
      return tl;
    };
    const margin = (from, to, dur, ease, at) => railTl.fromTo(main, { marginLeft: from }, { marginLeft: to, duration: dur, ease }, at);
    const cleanup = () => { g.set(side, { clearProps: 'clipPath' }); g.set(main, { clearProps: 'marginLeft' }); g.set([...side.querySelectorAll(FADE), ...side.querySelectorAll('.snav__item, .brand, .collapse, .side__me')], { clearProps: 'opacity,transform' }); g.set(pill, { clearProps: 'transform' }); railTl = null; };
    if (rail) {
      railTl = g.timeline({ onComplete: cleanup });
      railTl.to(fades, { opacity: 0, x: -6, duration: 0.16, ease: 'power2.in', stagger: 0.004 }, 0);
      railTl.fromTo(side, { clipPath: clip(0) }, { clipPath: clip(w0 - w1), duration: 0.42, ease: 'power3.inOut' }, 0.05);
      margin(m0, m1, 0.42, 'power3.inOut', 0.05);
      railTl.add(() => { g.set(side, { clipPath: clip(0) }); railTl?.add(flipIcons(0.36, 'power3.out'), '>'); });
    } else {
      railTl = g.timeline({ onComplete: cleanup });
      railTl.add(flipIcons(0.45, 'power3.out'), 0);
      railTl.fromTo(side, { clipPath: clip(w1 - w0) }, { clipPath: clip(0), duration: 0.5, ease: 'expo.out' }, 0);
      margin(m0, m1, 0.5, 'expo.out', 0);
      railTl.fromTo(side.querySelectorAll(FADE), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out', stagger: 0.01 }, 0.12);
    }
  }

  /* ---------------- topbar ---------------- */
  const crumbs = () => {
    const it = ALL.find((n) => n.id === route.page); const s = SUBS[route.page]?.find(([id]) => id === route.sub)?.[1];
    return `<span>${DB.company}</span>${icon('chevR')}<a href="#/${route.page}">${it.label}</a>${s ? `${icon('chevR')}<b>${s}</b>` : ''}`;
  };
  let bellCount = DB.notices.filter((n) => n.unread).length;
  const topHTML = () => `<div class="top__in">
      <button type="button" class="iconbtn top__menu" aria-label="Open menu">${icon('menu')}</button>
      <nav class="crumbs" aria-label="Breadcrumb">${crumbs()}</nav>
      <button type="button" class="search" aria-label="Search">${icon('search')}<span>Search people, shifts, pages…</span><kbd>⌘K</kbd></button>
      <button type="button" class="clockpill is-on" aria-label="Time clock"><span class="clockpill__dot"></span><span class="clockpill__t"></span></button>
      <button type="button" class="iconbtn top__theme" aria-label="Switch theme" data-tip="Theme">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}</button>
      <button type="button" class="iconbtn top__bell" aria-label="Notifications" data-tip="Notifications">${icon('bell')}<span class="bell__n">${bellCount}</span></button>
      <button type="button" class="btn btn--primary top__new magnetic" aria-label="New" data-tip="New  N">${icon('plus')}<span>New</span></button>
    </div>`;
  function setBell(n) {
    const b = document.querySelector('.top__bell'); const badge = b.querySelector('.bell__n');
    const more = n > bellCount; bellCount = n; badge.textContent = n; badge.hidden = n === 0;
    if (more && !RM()) {
      g.fromTo(b.querySelector('svg'), { rotation: 0 }, { keyframes: { rotation: [0, 16, -14, 10, -6, 0] }, duration: 0.8, ease: 'power2.out', transformOrigin: '50% 10%' });
      g.fromTo(badge, { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    }
  }
  function tickClock() {
    const c = DB.clock, el = document.querySelector('.clockpill'); if (!el) return;
    const w = c.mode === 'on' ? c.worked + (Date.now() - c.since) / 3.6e6 : c.worked;
    el.className = `clockpill is-${c.mode}`;
    el.querySelector('.clockpill__t').textContent = c.mode === 'out' ? 'Clock in' : c.mode === 'break' ? 'On break' : `On shift · ${UI.hrs(w)}`;
  }
  function clockPop(anchor) {
    const c = DB.clock; const now = new Date();
    UI.popover(anchor, (close) => `<div class="clockpop"><div class="clockpop__head"><b>${now.toTimeString().slice(0, 5)}</b><small>${now.toDateString()}</small></div>
      <div class="clockpop__stats"><div><small>Worked today</small><b>${UI.hrs(c.worked + (c.mode === 'on' ? (Date.now() - c.since) / 3.6e6 : 0))}</b></div><div><small>Break</small><b>${UI.hrs(c.brk)}</b></div><div><small>In since</small><b>08:52</b></div></div>
      <div class="clockpop__acts">${c.mode === 'out' ? UI.btn('Clock in', { cls: 'btn--primary btn--block', ic: 'play', attrs: 'data-c="in"' }) : c.mode === 'on' ? UI.btn('Start break', { cls: 'btn--block', ic: 'coffee', attrs: 'data-c="break"' }) + UI.btn('Clock out', { cls: 'btn--dark btn--block', ic: 'pause', attrs: 'data-c="out"' }) : UI.btn('End break', { cls: 'btn--primary btn--block', ic: 'play', attrs: 'data-c="in"' })}</div></div>`,
      { align: 'end', label: 'Time clock', onMount: (el, close) => {
        M.slide(el.querySelectorAll('.clockpop__stats > div'), { y: 8, stagger: 0.04, delay: 0.06 });
        el.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return;
          const m = b.dataset.c; if (c.mode === 'on') c.worked += (Date.now() - c.since) / 3.6e6; c.mode = m === 'in' ? 'on' : m; c.since = Date.now(); tickClock(); close();
          UI.toast(m === 'in' ? 'Clocked in — have a good shift' : m === 'break' ? 'Break started' : 'Clocked out', { ic: m === 'out' ? 'pause' : 'clock' }); M.flash(document.querySelector('.clockpill__t')); });
      } });
  }
  function bellPop(anchor) {
    UI.popover(anchor, () => `<div class="notices"><div class="notices__head"><b>Notifications</b><button type="button" class="link" data-read>Mark all read</button></div><div class="notices__list">${DB.notices.map((n) => `<div class="notice ${n.unread ? 'is-unread' : ''}"><span class="notice__ico tone--${n.tone}">${icon(n.icon)}</span><span class="notice__text"><b>${n.title}</b><small>${n.body}</small><em>${n.t}</em></span></div>`).join('')}</div></div>`,
      { align: 'end', label: 'Notifications', className: 'pop--wide', onMount: (el) => {
        if (!RM()) g.fromTo(el.querySelector('.notices__list').children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04, delay: 0.08, clearProps: 'transform,opacity' });
        el.querySelector('[data-read]').addEventListener('click', () => { DB.notices.forEach((n) => (n.unread = false)); el.querySelectorAll('.is-unread').forEach((x) => x.classList.remove('is-unread')); setBell(0); });
      } });
  }
  const newMenu = (anchor) => UI.menu(anchor, [{ label: 'New' }, { icon: 'rota', label: 'Add a shift', run: (a) => Forms.shift(a) }, { icon: 'plane', label: 'Book time off', run: (a) => Forms.leave(a) }, { icon: 'hiring', label: 'Add a new starter', run: (a) => Forms.starter(a) }, '-', { icon: 'store', label: 'Open a role', run: (a) => Forms.role(a) }, { icon: 'clap', label: 'Send kudos', run: (a) => Forms.kudos(a) }], { align: 'end', label: 'New' });
  const meMenu = (anchor) => UI.menu(anchor, [{ label: DB.me.name }, { icon: 'user', label: 'My profile', run: () => person(DB.me.id) }, { icon: 'settings', label: 'Settings', run: () => (location.hash = '#/settings') }, { icon: 'help', label: 'Keyboard shortcuts', kbd: '?', run: shortcuts }, '-', { icon: 'refresh', label: 'Replay intro', run: () => intro(true) }], { align: 'start', label: 'Account' });

  /* ---------------- shared forms (used by New menu & pages) ---------------- */
  const field = (label, input) => `<label class="field"><span>${label}</span>${input}</label>`;
  const select = (opts, v = '') => `<select class="input">${opts.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  const Forms = {
    shift: (a, pre = {}) => UI.modal({ title: 'Add a shift', sub: 'It shows on the rota straight away.', anchor: a,
      body: `<div class="grid2">${field('Shop', select(DB.sites.map((s) => s.name), DB.site(pre.site || 'ari').name))}${field('Who', select(['Open shift', ...DB.people.map((p) => p.name)]))}${field('From', '<input class="input" type="time" value="07:00">')}${field('To', '<input class="input" type="time" value="15:00">')}</div>${field('Role', select(['Barista', 'Counter', 'Kitchen', 'Baker', 'Bartender']))}`,
      foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Add shift', { cls: 'btn--primary', ic: 'plus', attrs: 'data-ok' })}`,
      onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { close(); UI.toast('Shift added to the rota', { undo: () => {} }); }) }),
    leave: (a) => UI.modal({ title: 'Book time off', sub: 'Goes to your shop lead to approve.', anchor: a,
      body: `${UI.seg('kind', ['Holiday', 'Sick', 'Training', 'Other'], 'Holiday')}<div class="grid2">${field('From', '<input class="input" type="date" value="2026-11-17">')}${field('To', '<input class="input" type="date" value="2026-11-19">')}</div>${field('Note', '<textarea class="input" rows="3" placeholder="Anything your lead should know"></textarea>')}`,
      foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Send request', { cls: 'btn--primary', ic: 'send', attrs: 'data-ok' })}`,
      onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { close(); UI.toast('Request sent to your shop lead', { ic: 'plane' }); }) }),
    starter: (a) => UI.modal({ title: 'Add a new starter', sub: 'We’ll build their onboarding checklist.', anchor: a,
      body: `<div class="grid2">${field('Full name', '<input class="input" placeholder="e.g. Nong Fah Siri" data-autofocus>')}${field('Role', select(['Barista', 'Counter', 'Kitchen', 'Baker', 'Bartender']))}${field('Shop', select(DB.sites.map((s) => s.name)))}${field('Start date', '<input class="input" type="date" value="2026-11-17">')}</div>${field('Buddy', select(DB.people.map((p) => p.name)))}`,
      foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Add starter', { cls: 'btn--primary', ic: 'check', attrs: 'data-ok' })}`,
      onMount: (el, close) => { const ok = el.querySelector('[data-ok]'); ok.addEventListener('click', () => { const n = el.querySelector('input'); if (!n.value.trim()) { M.shake(n.closest('.field')); n.focus(); return; } close(); UI.toast(`${esc(n.value.split(' ')[0])} added · checklist ready`, { ic: 'user' }); }); } }),
    role: (a) => UI.modal({ title: 'Open a role', anchor: a, body: `<div class="grid2">${field('Role', '<input class="input" value="Barista" data-autofocus>')}${field('Shop', select(DB.sites.map((s) => s.name)))}</div>${field('Pay', '<input class="input" value="฿95 / h">')}${field('About the role', '<textarea class="input" rows="3"></textarea>')}`, foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Post role', { cls: 'btn--primary', ic: 'send', attrs: 'data-ok' })}`, onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { close(); UI.toast('Role posted to the careers page', { ic: 'store' }); }) }),
    kudos: (a, to) => UI.modal({ title: 'Send kudos', sub: 'Say thank you out loud.', anchor: a, body: `${field('To', select(DB.people.map((p) => p.name), to ? DB.p(to).name : ''))}${UI.seg('tag', ['Above & beyond', 'Team player', 'Craft', 'Leadership'], 'Team player')}${field('What did they do?', '<textarea class="input" rows="3" data-autofocus></textarea>')}`, foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Send kudos', { cls: 'btn--primary', ic: 'clap', attrs: 'data-ok' })}`, onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
      const txt = el.querySelector('textarea'); if (!txt.value.trim()) { M.shake(txt.closest('.field')); txt.focus(); return; }
      const toName = el.querySelector('select').value; const toP = DB.people.find((p) => p.name === toName);
      DB.kudos.unshift({ id: 'k' + Date.now(), to: toP.id, from: DB.me.id, tag: el.querySelector('[data-seg="tag"] [aria-pressed="true"]')?.dataset.v || 'Team player', text: txt.value.trim(), claps: 0, when: 'Just now', tone: 'plain' });
      close(); UI.toast(`Kudos sent to ${esc(toP.first)} 👏`, { ic: 'clap' }); setBell(bellCount + 1);
      if (route.page === 'reviews' && route.sub === 'kudos') setTimeout(() => refresh({ swap: true }), 250);
    }) }),
  };

  /* ---------------- person drawer (used from everywhere) ---------------- */
  function person(id) {
    const p = DB.p(id); if (!p) return; const s = DB.site(p.site);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const wk = DB.week.filter((w) => w.who === id);
    const kit = DB.kit.filter((k) => k.who === id);
    UI.drawer({ title: esc(p.name), sub: `${esc(p.role)} · ${s.name}`, head: av(p, 'lg', p.status === 'active'),
      body: `<div class="dsec"><div class="tags">${UI.tag(p.status === 'active' ? 'Active' : p.status === 'off' ? 'Off today' : 'On leave', p.status === 'active' ? 'good' : 'warn')}${UI.tag(p.type, 'plain', false)}</div><small class="muted">${p.years} yrs at Saeng · since ${2026 - p.years}</small></div>
        <div class="kpis kpis--3">${UI.kpi('This week', UI.num(p.weekH, '', ' h'))}${UI.kpi('Rate', UI.num(p.rate, '฿', '/h'))}${UI.kpi('Leave left', UI.num(12.5, '', ' d', 1))}</div>
        <div class="dsec"><h4>This week</h4><div class="wkstrip">${days.map((d, i) => { const w = wk.find((x) => x.day === i); return `<span class="${i === 2 ? 'is-today' : ''} ${w ? 'is-on' : ''}"><small>${d}</small><b>${w ? UI.hm(w.from).slice(0, 2) + '–' + UI.hm(w.to).slice(0, 2) : 'off'}</b></span>`; }).join('')}</div></div>
        <div class="dsec"><h4>Contact</h4><dl class="dl"><dt>Email</dt><dd>${p.email}</dd><dt>Phone</dt><dd>${p.phone}</dd><dt>Shop</dt><dd>${UI.sitedot(p.site)} ${s.name}</dd><dt>Birthday</dt><dd>${p.birthday}</dd></dl></div>
        <div class="dsec"><h4>Kit</h4>${kit.length ? kit.map((k) => `<div class="krow">${icon(UI.kindIcon[k.kind])}<span class="cell__text"><b>${k.name}</b><small>${k.id} · since ${k.since}</small></span>${UI.tag(k.cond, k.cond === 'Good' ? 'good' : 'warn')}</div>`).join('') : '<p class="muted">Nothing issued.</p>'}</div>
        <div class="dsec"><h4>Apps</h4><div class="tags">${DB.apps.filter((a, k) => DB.access[id]?.[k]).map((a) => `<span class="tag tag--plain">${icon(a.icon)}${a.name}</span>`).join('') || '<span class="muted">None yet</span>'}</div></div>`,
      foot: `${UI.btn('Time off', { ic: 'plane', attrs: 'data-a="leave"' })}${UI.btn('Kudos', { ic: 'clap', attrs: 'data-a="kudos"' })}${UI.btn('Message', { cls: 'btn--primary', ic: 'chat', attrs: 'data-a="msg"' })}`,
      onMount: (el, close) => {
        M.slide(el.querySelectorAll('.wkstrip span'), { y: 8, stagger: 0.03, delay: 0.25 });
        el.querySelector('.drawer__foot').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return;
          if (b.dataset.a === 'msg') { close(); UI.toast(`Opened a chat with ${esc(p.first)} in Huddle`, { ic: 'chat' }); }
          if (b.dataset.a === 'kudos') Forms.kudos(b, id); if (b.dataset.a === 'leave') Forms.leave(b); });
      } });
  }

  function shortcuts() {
    UI.modal({ title: 'Keyboard shortcuts', size: 'sm', body: `<dl class="keys">${[['⌘ K or /', 'Search'], ['[', 'Collapse / expand sidebar'], ['N', 'New…'], ['G then T', 'Today'], ['G then R', 'Rota'], ['G then P', 'People'], ['G then H', 'Hiring'], ['G then Y', 'Pay'], ['G then V', 'Reviews'], ['G then K', 'Kit'], ['Esc', 'Close'], ['?', 'This list']].map(([k, v]) => `<dt>${k.split(' ').map((x) => (x === 'or' || x === 'then' ? `<em>${x}</em>` : `<kbd>${x}</kbd>`)).join(' ')}</dt><dd>${v}</dd>`).join('')}</dl>`,
      onMount: (el) => M.slide(el.querySelectorAll('dt, dd'), { y: 6, stagger: 0.015 }) });
  }

  /* ---------------- page rendering ---------------- */
  let view;
  function pageHTML(r) {
    const pg = Pages[r.page]; const subs = SUBS[r.page];
    const head = pg?.head?.(r.sub) ?? { title: r.page, sub: '' };
    return `<div class="page page--${r.page}" data-page="${r.page}">
      <header class="phead"><div class="phead__text"><h1 data-text="${esc(head.title)}">${esc(head.title)}</h1>${head.sub ? `<p>${head.sub}</p>` : ''}</div>${head.actions ? `<div class="phead__actions">${head.actions}</div>` : ''}</header>
      ${subs ? `<nav class="tabs" aria-label="Sections"><span class="tabs__line"></span>${subs.map(([id, l]) => { const c = pg?.counts?.()[id]; return `<a href="#/${r.page}/${id}" ${id === r.sub ? 'aria-current="page"' : ''}>${l}${c ? `<span class="badge">${c}</span>` : ''}</a>`; }).join('')}</nav>` : ''}
      <div class="page__body">${pg ? pg.body(r.sub) : UI.empty('sparkle', 'Coming soon', '')}</div></div>`;
  }
  function mountHead(root, r, animTitle = true) {
    const pg = Pages[r.page];
    const h1 = root.querySelector('.phead h1');
    if (animTitle) M.title(h1);
    M.slide(root.querySelectorAll('.phead p, .phead__actions > *'), { y: 10, stagger: 0.05, delay: 0.12 });
    const line = root.querySelector('.tabs__line');
    if (line) { const cur = () => root.querySelector('.tabs [aria-current="page"]'); M.indicator(line, cur(), { animate: false, radius: 2, line: true }); root.__untrack?.(); root.__untrack = M.trackIndicator(line, cur, { radius: 2, line: true }); }
    UI.bindAll(root.querySelector('.phead'));
    pg?.headMount?.(root.querySelector('.phead'), r.sub);
  }
  function mountBody(root, r) {
    const body = root.querySelector('.page__body'); const pg = Pages[r.page];
    UI.bindAll(body); UI.animateBits(body);
    // default entrance if page doesn't animate itself
    if (!pg?.mount || pg.mount(body, r.sub) !== 'custom') M.rise(body.querySelectorAll(':scope > .card, :scope > .grid > .card, :scope > .kpis > .kpi, :scope > .cols > .card, :scope > .cols > div > .card'), { stagger: 0.05 });
    body.querySelectorAll('[data-person]').forEach((x) => x.addEventListener('click', (e) => { if (e.target.closest('button:not([data-person]), .check, .switch')) return; person(x.dataset.person); }));
  }
  function render(r, first = false) {
    view.innerHTML = pageHTML(r); const root = view.firstElementChild;
    mountHead(root, r); mountBody(root, r);
    document.title = `${Pages[r.page]?.head?.(r.sub).title ?? 'Tandem'} · Tandem`;
    if (!first) window.scrollTo({ top: 0 });
  }
  /* sub-tab change inside the same page: keep the header, swap only the body */
  function renderSub(r, dir) {
    const root = view.firstElementChild; const pg = Pages[r.page];
    const head = pg.head(r.sub);
    const h1 = root.querySelector('.phead h1');
    if (h1.dataset.text !== head.title) { h1.dataset.text = head.title; h1.textContent = head.title; M.title(h1); }
    const p = root.querySelector('.phead p'); if (p && p.innerHTML !== head.sub) { p.innerHTML = head.sub; M.slide([p], { y: 6 }); }
    const acts = root.querySelector('.phead__actions'); if (acts && head.actions && acts.innerHTML !== head.actions) { acts.innerHTML = head.actions; UI.bindAll(acts); pg?.headMount?.(root.querySelector('.phead'), r.sub); M.slide(acts.children, { y: 6 }); }
    root.querySelectorAll('.tabs a').forEach((a) => { if (a.getAttribute('href') !== `#/${r.page}/${r.sub}`) a.removeAttribute('aria-current'); else a.setAttribute('aria-current', 'page'); });
    M.indicator(root.querySelector('.tabs__line'), root.querySelector('.tabs [aria-current="page"]'), { radius: 2, line: true });
    const body = root.querySelector('.page__body');
    M.swap(body, dir, () => { body.innerHTML = pg.body(r.sub); mountBody(root, r); });
    document.title = `${head.title} · Tandem`;
  }
  function go() {
    const next = parse(); const prev = route;
    if (next.page === prev.page && next.sub === prev.sub) return;
    const dir = rank(next) >= rank(prev) ? 1 : -1;
    route = next; closeFly(); UI.closeAll('pop');
    renderSide(true);
    document.querySelector('.crumbs').innerHTML = crumbs(); M.slide(document.querySelectorAll('.crumbs > *'), { x: -6, y: 0, stagger: 0.02 });
    updateTabbar();
    if (next.page === prev.page) renderSub(next, dir);
    else M.swap(view, dir, () => render(next));
  }
  /* allow pages to re-render their own body (e.g. after a filter) */
  function refresh(opts = {}) {
    const root = view.firstElementChild; const body = root.querySelector('.page__body');
    if (opts.swap) return M.swap(body, opts.dir ?? 1, () => { body.innerHTML = Pages[route.page].body(route.sub); mountBody(root, route); });
    body.innerHTML = Pages[route.page].body(route.sub); mountBody(root, route);
  }
  function refreshCounts() {
    $$('.snav__item', snav).forEach((a) => {
      const it = ALL.find((n) => n.id === a.dataset.id); if (!it.count) return; const c = it.count() ?? 0; let el = a.querySelector('.snav__count');
      if (!el && c > 0) { el = document.createElement('span'); el.className = 'snav__count'; el.textContent = 0; a.querySelector('.snav__chev')?.remove(); a.querySelector('.snav__label').after(el); }
      if (el && +el.textContent !== c) { if (c) { el.textContent = c; M.flash(el); } else el.remove(); }
    });
    const pg = Pages[route.page]; const counts = pg?.counts?.(); if (!counts) return;
    view.querySelectorAll('.tabs a').forEach((a) => {
      const id = a.getAttribute('href').split('/').pop(); let b = a.querySelector('.badge'); const c = counts[id];
      if (!b && c > 0) { b = document.createElement('span'); b.className = 'badge'; b.textContent = 0; a.appendChild(b); }
      if (b && +b.textContent !== c) { if (c) { b.textContent = c; M.flash(b); } else b.remove(); }
    });
    const line = view.querySelector('.tabs__line'); line && M.indicator(line, view.querySelector('.tabs [aria-current="page"]'), { radius: 2, line: true });
  }

  /* ---------------- mobile tab bar ---------------- */
  const TAB = ['today', 'rota', 'people', 'hiring', 'pay'];
  function tabbarHTML() { return `<span class="tabbar__line"></span>${TAB.map((id) => { const it = ALL.find((n) => n.id === id); return `<a href="#/${id}" data-id="${id}" ${route.page === id ? 'aria-current="page"' : ''}>${icon(it.icon)}<small>${it.label}</small></a>`; }).join('')}<button type="button" data-more>${icon('menu')}<small>More</small></button>`; }
  function updateTabbar() { const tb = document.querySelector('.tabbar'); if (!tb) return; tb.querySelectorAll('a').forEach((a) => (a.dataset.id === route.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); M.indicator(tb.querySelector('.tabbar__line'), tb.querySelector('a[aria-current]'), { radius: 99 }); }

  /* ---------------- intro ---------------- */
  function intro(replay = false) {
    M.ready.v = false;
    const tl = g.timeline({ onComplete: () => (M.ready.v = true) });
    const mob = innerWidth <= 760;
    if (!mob) {
      tl.fromTo(side, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: D(0.7), ease: 'expo.out', clearProps: 'transform,opacity' });
      tl.fromTo(side.querySelectorAll('.side__head > *, .side__group, .snav__item, .snav__subs > a, .side__foot > *'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: D(0.5), ease: 'power3.out', stagger: D(0.025), clearProps: 'transform,opacity' }, D(0.1));
      tl.fromTo(pill, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: D(0.6), ease: 'back.out(2)', transformOrigin: '50% 50%', clearProps: 'transform' }, D(0.45));
    }
    tl.fromTo(document.querySelectorAll('.top__in > *'), { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.6), ease: 'expo.out', stagger: D(0.05), clearProps: 'transform,opacity' }, D(0.15));
    if (mob) tl.fromTo('.tabbar', { y: 90 }, { y: 0, duration: D(0.7), ease: 'expo.out', clearProps: 'transform' }, D(0.2));
    if (replay) { const root = view.firstElementChild; mountHead(root, route); mountBody(root, route); }
    if (RM()) M.ready.v = true;
  }

  /* ---------------- boot ---------------- */
  function boot() {
    try { const t = localStorage.getItem('tandem:theme'); if (t) document.documentElement.dataset.theme = t; } catch {}
    document.getElementById('app').innerHTML = `<aside class="side" aria-label="Sidebar">${sideHTML()}</aside><div class="main"><header class="top">${topHTML()}</header><main id="view" class="view" tabindex="-1"></main></div><nav class="tabbar" aria-label="Tabs">${tabbarHTML()}</nav>`;
    side = document.querySelector('.side'); snav = side.querySelector('.snav'); pill = snav.querySelector('.snav__pill'); view = document.getElementById('view');
    bindSide(); M.indicator(pill, activeItem(), { animate: false, radius: 14 }); M.trackIndicator(pill, activeItem, { radius: 14 });
    side.querySelector('.collapse').addEventListener('click', (e) => { M.pop(e.currentTarget); setRail(!isRail()); });
    side.querySelector('.side__me').addEventListener('click', (e) => meMenu(e.currentTarget));
    const top = document.querySelector('.top');
    addEventListener('scroll', () => top.classList.toggle('is-stuck', scrollY > 4), { passive: true });
    top.querySelector('.search').addEventListener('click', UI.palette);
    top.querySelector('.clockpill').addEventListener('click', (e) => clockPop(e.currentTarget));
    top.querySelector('.top__theme').addEventListener('click', (e) => { M.pop(e.currentTarget); M.theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', e.currentTarget); });
    top.querySelector('.top__bell').addEventListener('click', (e) => bellPop(e.currentTarget));
    top.querySelector('.top__new').addEventListener('click', (e) => newMenu(e.currentTarget));
    top.querySelector('.top__menu').addEventListener('click', () => document.documentElement.classList.toggle('is-sideopen'));
    document.querySelector('.tabbar [data-more]').addEventListener('click', (e) => UI.menu(e.currentTarget, ALL.filter((n) => !TAB.includes(n.id)).map((n) => ({ icon: n.icon, label: n.label, run: () => (location.hash = '#/' + n.id) })), { align: 'end' }));
    M.indicator(document.querySelector('.tabbar__line'), document.querySelector('.tabbar a[aria-current]'), { animate: false, radius: 99 });
    tickClock(); g.ticker.add(() => { const s = Math.floor(Date.now() / 1000); if (s !== tickClock.s) { tickClock.s = s; tickClock(); } });
    UI.initTips(); M.magnetic(document.querySelector('.top'));
    render(route, true); intro();
    addEventListener('hashchange', go);
    // keyboard
    let gAt = 0;
    addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); UI.palette(); return; }
      if (e.key === 'Escape') { if (UI.closeTop()) return; document.documentElement.classList.remove('is-sideopen'); return; }
      if (e.target.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey || UI.stack.length) return;
      const k = e.key.toLowerCase();
      if (e.key === '/') { e.preventDefault(); UI.palette(); }
      else if (e.key === '?') shortcuts();
      else if (e.key === '[') setRail(!isRail());
      else if (k === 'g') gAt = performance.now();
      else if (performance.now() - gAt < 900) { const t = { t: 'today', r: 'rota', p: 'people', h: 'hiring', y: 'pay', v: 'reviews', k: 'kit' }[k]; if (t) location.hash = '#/' + t; gAt = 0; }
      else if (k === 'n') newMenu(document.querySelector('.top__new'));
    });
    // a sick call arrives after a while → bell wiggle demo
    setTimeout(() => { DB.notices.unshift({ id: 'nx', icon: 'chat', tone: 'plain', title: 'Arthit swapped a shift', body: 'Thonglor Sat 12:00 → Jintana.', t: 'Just now', unread: true }); setBell(bellCount + 1); }, 9000);
  }

  window.Shell = { boot, person, Forms, refresh, refreshCounts, setBell, route: () => route, SUBS, setRail, isRail };
})();
