/* ==========================================================================
   Tandem · pages/people.js — Directory · Shops & teams · Onboarding
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av, avs, tag, btn, chead, sitedot, seg, ring, num } = UI;
  const NOW = 9.7; // demo clock: 09:42

  const st = { q: '', site: 'all', sort: 'name', view: 'cards' };

  /* ---------------- directory ---------------- */
  const statusTag = (p) => (p.status === 'active' ? tag('Active', 'good') : p.status === 'off' ? tag('Off today', 'warn') : tag('On leave', 'accent'));
  const visible = (p) => (st.site === 'all' || p.site === st.site) && (!st.q || (p.name + ' ' + p.role + ' ' + DB.site(p.site).name).toLowerCase().includes(st.q.toLowerCase()));
  const sorted = () => {
    const list = [...DB.people];
    if (st.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (st.sort === 'shop') list.sort((a, b) => DB.sites.findIndex((s) => s.id === a.site) - DB.sites.findIndex((s) => s.id === b.site) || a.name.localeCompare(b.name));
    if (st.sort === 'hours') list.sort((a, b) => b.doneH - a.doneH);
    return list;
  };
  const pcard = (p) => {
    const s = DB.site(p.site);
    return `<article class="card pcard" data-lift data-pid="${p.id}" data-flip-id="${p.id}" tabindex="0" ${visible(p) ? '' : 'style="display:none"'}>
      <div class="pcard__top">${av(p, 'lg', p.status === 'active')}${statusTag(p)}</div>
      <div class="pcard__who"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></div>
      <div class="pcard__row">${sitedot(p.site)}<span>${esc(s.short)}</span><em>${p.years} yr${p.years > 1 ? 's' : ''}</em></div>
      <div class="pcard__foot"><span>${p.type}</span><span><b>${p.doneH}</b> / ${p.weekH} h this week</span></div>
      <span class="meter pcard__meter"><i data-f="${(p.doneH / p.weekH).toFixed(3)}" style="transform:scaleX(0)"></i></span>
    </article>`;
  };
  const ptable = () => {
    const rows = sorted().filter(visible);
    if (!rows.length) return UI.empty('search', 'No one matches', 'Clear the search or pick another shop.');
    return `<div class="table-wrap"><table class="table"><thead><tr><th>Person</th><th>Shop</th><th>Type</th><th>Status</th><th class="r">Years</th><th class="r">This week</th><th class="r">Rate</th></tr></thead><tbody>
      ${rows.map((p) => `<tr data-pid="${p.id}"><td>${UI.cell(p, p.role)}</td><td><span class="cell">${sitedot(p.site)}${esc(DB.site(p.site).short)}</span></td><td class="muted">${p.type}</td><td>${statusTag(p)}</td><td class="r">${p.years}</td><td class="r"><b>${p.doneH}</b> <span class="muted">/ ${p.weekH} h</span></td><td class="r">฿${p.rate}/h</td></tr>`).join('')}
      </tbody></table></div>`;
  };
  const chipsHTML = () => `<div class="chips">${[['all', 'Everyone', DB.people.length], ...DB.sites.map((s) => [s.id, s.short, DB.people.filter((p) => p.site === s.id).length])]
    .map(([id, l, n]) => `<button type="button" class="chip" data-site="${id}" aria-pressed="${st.site === id}">${id !== 'all' ? sitedot(id) : ''}${esc(l)}<span class="badge">${n}</span></button>`).join('')}</div>`;
  const directory = () => `
    <div class="toolbar">
      <label class="searchbox">${icon('search')}<input class="input" type="search" placeholder="Search name, role or shop" value="${esc(st.q)}" data-q aria-label="Search people"></label>
      ${chipsHTML()}
    </div>
    <div class="toolbar toolbar--sub">
      <select class="input input--auto" data-sort aria-label="Sort">${[['name', 'Name A–Z'], ['shop', 'Shop'], ['hours', 'Hours this week']].map(([v, l]) => `<option value="${v}" ${st.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      ${seg('view', [['cards', 'Cards', 'cards'], ['table', 'Table', 'table']], st.view)}
      <span class="muted dir__n" data-n>${DB.people.filter(visible).length} people</span>
    </div>
    <div class="dir" data-dir>${st.view === 'cards' ? `<div class="pgrid">${sorted().map(pcard).join('')}</div><div class="pgrid__empty" ${DB.people.some(visible) ? 'hidden' : ''}>${UI.empty('search', 'No one matches', 'Clear the search or pick another shop.')}</div>` : `<section class="card card--flush">${ptable()}</section>`}</div>`;

  function mountDirectory(body) {
    const dir = body.querySelector('[data-dir]');
    const count = body.querySelector('[data-n]');
    const updateCount = () => { const n = DB.people.filter(visible).length; if (count.textContent !== `${n} people`) { count.textContent = `${n} people`; M.flash(count); } };
    const enterCards = () => M.deal(dir.querySelectorAll('.pcard:not([style*="display: none"])'), { stagger: 0.025 });
    const enterTable = () => M.slide(dir.querySelectorAll('tbody tr'), { y: 10, stagger: 0.012 });
    const bindCards = () => { M.lift(dir); };

    // Flip filter: cards stay in the DOM; we toggle display + reorder, then Flip from the old state
    const apply = () => {
      updateCount();
      if (st.view === 'table') { dir.querySelector('.card').innerHTML = ptable(); enterTable(); return; }
      const grid = dir.querySelector('.pgrid'); const cards = $$('.pcard', grid);
      const state = window.Flip && !RM() ? Flip.getState(cards) : null;
      const byId = Object.fromEntries(cards.map((c) => [c.dataset.pid, c]));
      sorted().forEach((p) => { const c = byId[p.id]; c.style.display = visible(p) ? '' : 'none'; grid.appendChild(c); });
      dir.querySelector('.pgrid__empty').hidden = DB.people.some(visible);
      if (state) Flip.from(state, {
        duration: 0.55, ease: 'power3.inOut', absolute: false, stagger: 0.008, nested: true,
        onEnter: (els) => g.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }),
        onLeave: (els) => g.to(els, { opacity: 0, scale: 0.92, duration: 0.25 }),
      });
    };

    body.querySelector('[data-q]').addEventListener('input', (e) => { st.q = e.target.value; apply(); });
    body.querySelector('[data-sort]').addEventListener('change', (e) => { st.sort = e.target.value; apply(); });
    body.querySelectorAll('.chip[data-site]').forEach((c) => c.addEventListener('click', () => {
      if (st.site === c.dataset.site) return;
      st.site = c.dataset.site; body.querySelectorAll('.chip[data-site]').forEach((x) => x.setAttribute('aria-pressed', x === c)); M.pop(c); apply();
    }));
    const segEl = body.querySelector('.seg[data-seg="view"]');
    segEl.addEventListener('click', () => {
      const v = segEl.querySelector('[aria-pressed="true"]')?.dataset.v; if (!v || v === st.view) return;
      st.view = v;
      const render = () => {
        dir.innerHTML = v === 'cards' ? `<div class="pgrid">${sorted().map(pcard).join('')}</div><div class="pgrid__empty" ${DB.people.some(visible) ? 'hidden' : ''}>${UI.empty('search', 'No one matches', 'Clear the search or pick another shop.')}</div>` : `<section class="card card--flush">${ptable()}</section>`;
        if (v === 'cards') { bindCards(); enterCards(); dir.querySelectorAll('.meter > i').forEach((i, k) => M.meter(i, +i.dataset.f, 0.3 + k * 0.01)); } else { M.rise(dir.querySelectorAll('.card'), { y: 14 }); enterTable(); }
      };
      M.swap(dir, v === 'table' ? 1 : -1, render);
    });
    // open profile (delegated, survives re-render)
    dir.addEventListener('click', (e) => { const el = e.target.closest('[data-pid]'); if (el) Shell.person(el.dataset.pid); });
    dir.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const el = e.target.closest('[data-pid]'); if (el) Shell.person(el.dataset.pid); } });
    bindCards();
    M.slide(body.querySelectorAll('.toolbar .chip, .toolbar .searchbox, .toolbar--sub > *'), { y: 8, stagger: 0.02 });
    st.view === 'cards' ? enterCards() : (M.rise(dir.querySelectorAll('.card'), { y: 14 }), enterTable());
  }

  /* ---------------- shops & teams ---------------- */
  const lead = (s) => DB.people.find((p) => p.site === s.id && /lead|Head/.test(p.role)) ?? DB.people.find((p) => p.site === s.id);
  const shopIcon = { ari: 'coffeeBean', tlr: 'coffee', slm: 'store', rvs: 'coffee', nmn: 'pin', bkh: 'cake' };
  const coverage = (s) => {
    const o = +s.open.slice(0, 2), c = +s.close.slice(0, 2); const out = [];
    for (let h = o; h < c; h++) out.push({ h, n: DB.shifts.filter((x) => x.site === s.id && x.who && !x.sick && x.from <= h + 0.5 && x.to > h + 0.5).length });
    return out;
  };
  const shopCard = (s) => {
    const team = DB.people.filter((p) => p.site === s.id); const L = lead(s);
    const onNow = DB.shifts.filter((x) => x.site === s.id && x.who && !x.sick && x.from <= NOW && x.to > NOW).length;
    const weekH = team.reduce((a, p) => a + p.weekH, 0);
    const cov = coverage(s); const max = Math.max(3, ...cov.map((c) => c.n));
    return `<section class="card shop site--${s.hue}" data-lift aria-label="${esc(s.name)}">
      <div class="shop__head"><span class="shop__ico">${icon(shopIcon[s.id])}</span><span class="cell__text"><b>${esc(s.name)}</b><small>${esc(s.kind)}</small></span></div>
      <div class="shop__stats"><div><small>People</small><b>${num(team.length)}</b></div><div><small>On now</small><b>${num(onNow)}</b></div><div><small>This week</small><b>${num(weekH, '', ' h')}</b></div></div>
      <div class="scov" aria-label="Coverage by hour">${cov.map((c) => `<i class="${c.n === 0 ? 'is-none' : c.n < 2 ? 'is-low' : ''}" style="height:${Math.max(10, (c.n / max) * 100)}%" title="${String(c.h).padStart(2, '0')}:00 · ${c.n} on"></i>`).join('')}</div>
      <div class="scov__axis"><span>${s.open}</span><span>${s.close}</span></div>
      <div class="shop__foot"><button type="button" class="cell shop__lead" data-person="${L.id}">${av(L, 'sm')}<span class="cell__text"><b>${esc(L.name)}</b><small>${esc(L.role)}</small></span></button>${avs(team.filter((p) => p !== L).map((p) => p.id), 4)}</div>
    </section>`;
  };
  const node = (p, cls = '') => `<button type="button" class="org__node ${cls}" data-person="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></button>`;
  const orgChart = () => {
    const root = DB.p('p0');
    const leads = [DB.p('p1'), DB.p('p2'), ...DB.sites.map(lead)];
    const kids = (L) => (['p1', 'p2'].includes(L.id) ? [] : DB.people.filter((p) => p.site === L.site && p !== L && !['p0', 'p1', 'p2'].includes(p.id)));
    return `<section class="card org">${chead('Who reports to whom', 'Click anyone to open their profile')}
      <div class="org__tree"><div class="org__root">${node(root, 'is-root')}</div>
        <div class="org__branches">${leads.map((L) => `<div class="org__branch ${L.site ? 'site--' + DB.site(L.site).hue : ''}">${node(L, 'is-lead')}<div class="org__kids">${kids(L).map((k) => node(k)).join('')}</div></div>`).join('')}</div>
      </div></section>`;
  };
  const shops = () => `<div class="grid grid--3 shops">${DB.sites.map(shopCard).join('')}</div>${orgChart()}`;
  function mountShops(body) {
    M.rise(body.querySelectorAll('.shop'), { stagger: 0.05 });
    M.growY(body.querySelectorAll('.scov i'), { stagger: 0.006, delay: 0.3, ease: 'back.out(2)' });
    M.rise(body.querySelectorAll('.org'), { delay: 0.25 });
    M.slide(body.querySelectorAll('.org__node'), { y: 10, stagger: 0.03, delay: 0.35 });
  }

  /* ---------------- onboarding ---------------- */
  const pctOf = (o) => Math.round((o.done.filter(Boolean).length / o.done.length) * 100);
  const obCard = (o, i) => {
    const p = DB.p(o.who), s = DB.site(o.site), b = DB.p(o.buddy); const next = o.done.indexOf(0); const pct = pctOf(o);
    return `<section class="card ob" data-ob="${i}">
      <div class="ob__head">${ring(pct / 100, 64, 7, `<span data-pct>${pct}%</span>`)}<div class="cell__text"><b>${esc(p.name)}</b><small>${esc(o.role)} · ${esc(s.short)}</small><small>${esc(o.start)} · buddy <a data-person="${b.id}" class="ob__buddy">${esc(b.first)}</a></small></div>${pct === 100 ? tag('Done', 'good') : ''}</div>
      <div class="ob__list">${DB.obSteps.map((label, k) => `<div class="ob__step ${o.done[k] ? 'is-done' : ''} ${k === next ? 'is-next' : ''}" data-k="${k}">${UI.chk(o.done[k], label, `data-k="${k}"`)}<span>${esc(label)}</span><em class="ob__next">Next</em></div>`).join('')}</div>
      <div class="ob__foot">${btn('Profile', { cls: 'btn--sm', ic: 'user', attrs: `data-a="profile"` })}${btn('Buddy shift', { cls: 'btn--sm', ic: 'rota', attrs: `data-a="shift"` })}${btn('Welcome', { cls: 'btn--sm btn--ghost', ic: 'sparkle', attrs: `data-a="welcome"` })}</div>
    </section>`;
  };
  const onboarding = () => `<div class="grid grid--2 obs">${DB.onboarding.map(obCard).join('')}</div>`;
  function setRing(card, from, to) {
    const c = card.querySelector('.ring__fg'); const len = +c.dataset.len; const s = { v: from };
    const label = card.querySelector('[data-pct]');
    if (RM()) { c.setAttribute('stroke-dashoffset', len * (1 - to)); label.textContent = Math.round(to * 100) + '%'; return; }
    g.to(s, { v: to, duration: 0.9, ease: 'expo.out', onUpdate: () => { c.setAttribute('stroke-dashoffset', len * (1 - s.v)); label.textContent = Math.round(s.v * 100) + '%'; } });
    M.flash(label);
  }
  function mountOnboarding(body) {
    M.rise(body.querySelectorAll('.ob'), { stagger: 0.06 });
    body.querySelectorAll('.ob').forEach((card) => M.slide(card.querySelectorAll('.ob__step'), { y: 8, stagger: 0.03, delay: 0.25 }));
    body.querySelectorAll('.ob').forEach((card) => {
      const o = DB.onboarding[+card.dataset.ob]; const p = DB.p(o.who);
      card.querySelectorAll('.check').forEach((ck) => ck.addEventListener('click', () => {
        const k = +ck.dataset.k; const before = pctOf(o) / 100;
        o.done[k] = ck.getAttribute('aria-checked') === 'true' ? 1 : 0;
        const next = o.done.indexOf(0);
        card.querySelectorAll('.ob__step').forEach((row, j) => { row.classList.toggle('is-done', !!o.done[j]); row.classList.toggle('is-next', j === next); });
        setRing(card, before, pctOf(o) / 100);
        const head = card.querySelector('.ob__head');
        const doneTag = head.querySelector('.tag');
        if (pctOf(o) === 100 && !doneTag) { head.insertAdjacentHTML('beforeend', tag('Done', 'good')); M.pop(head.querySelector('.tag')); UI.toast(`${esc(p.first)} is fully onboarded 🎉`, { ic: 'sparkle' }); Shell.refreshCounts(); }
        else if (pctOf(o) < 100 && doneTag) { doneTag.remove(); Shell.refreshCounts(); }
        else if (o.done[k]) UI.toast(`${esc(DB.obSteps[k])} · ticked for ${esc(p.first)}`, { undo: () => { ck.click(); } });
      }));
      card.querySelector('.ob__foot').addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return; M.pop(b);
        if (b.dataset.a === 'profile') Shell.person(o.who);
        if (b.dataset.a === 'shift') Shell.Forms.shift(b, { site: o.site });
        if (b.dataset.a === 'welcome') UI.toast(`Welcome message sent to ${esc(p.first)} in Huddle`, { ic: 'chat' });
      });
    });
  }

  /* ---------------- page ---------------- */
  Pages.people = {
    head: (sub) => ({
      title: { directory: 'People', shops: 'Shops & teams', onboarding: 'Onboarding' }[sub],
      sub: {
        directory: `${DB.people.length} people across six sites — roasters, bakers, baristas and the office.`,
        shops: 'Every site, who runs it, who’s on right now and how the day is covered.',
        onboarding: `${DB.onboarding.filter((o) => pctOf(o) < 100).length} new starters settling in. Tick steps off as they’re done.`,
      }[sub],
      actions: btn('New starter', { cls: 'btn--primary magnetic', ic: 'hiring', attrs: 'data-newstarter' }),
    }),
    counts: () => ({ onboarding: DB.onboarding.filter((o) => pctOf(o) < 100).length }),
    headMount: (ph) => { const b = ph.querySelector('[data-newstarter]'); if (b && !b.__b) { b.__b = true; b.addEventListener('click', () => Shell.Forms.starter(b)); } },
    body: (sub) => (sub === 'shops' ? shops() : sub === 'onboarding' ? onboarding() : directory()),
    mount: (body, sub) => { (sub === 'shops' ? mountShops : sub === 'onboarding' ? mountOnboarding : mountDirectory)(body); return 'custom'; },
  };
})();
