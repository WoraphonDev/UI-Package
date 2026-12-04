/* ==========================================================================
   Tandem · pages/tools.js — Apps · Who has what
   ========================================================================== */
(function () {
  const { g, RM, $$ } = M;
  const { icon, esc, av, tag, chead, sitedot, empty, baht } = UI;
  const Pages = (window.Pages = window.Pages || {});

  const on = () => DB.apps.filter((a) => a.on);
  const cost = () => on().reduce((t, a) => t + a.cost, 0);
  const seats = () => on().reduce((t, a) => t + a.used, 0);
  let q = '';

  /* ---------------- apps ---------------- */
  const appCard = (a) => {
    const f = a.seats ? a.used / a.seats : 0;
    return `<section class="card app ${a.on ? '' : 'is-off'}" data-app="${a.id}" data-lift style="--c: var(--hue-${a.tone})">
      <div class="app__main" ${a.on ? '' : 'style="opacity:.45;filter:grayscale(1)"'}>
        <div class="app__top"><span class="app__ico">${icon(a.icon)}</span><div class="cell__text"><b>${esc(a.name)}</b><small>${esc(a.blurb)}</small></div></div>
        <div class="app__seats"><div class="app__seatline"><span><b data-used>${a.used}</b> of ${a.seats} seats</span><span class="muted">${Math.round(f * 100)}%</span></div>${UI.meter(f, f > 0.9 ? 'warn' : '')}</div>
      </div>
      <div class="app__foot"><span class="muted">${a.cost ? `${baht(a.cost)} / month` : 'Free plan'}</span>${a.on ? tag(`Synced ${a.sync}`, 'good') : tag('Not connected', 'plain')}</div>
      <span class="app__sw">${UI.sw(a.on, `Connect ${a.name}`, `data-sw="${a.id}"`)}</span>
    </section>`;
  };
  const appsHTML = () => `<div class="kpis kpis--3 tools-kpis">
      ${UI.kpi('Monthly cost', UI.num(cost(), '฿'), 'across connected apps', 'kpi--accent')}
      ${UI.kpi('Connected', `${UI.num(on().length)}<em> of ${DB.apps.length}</em>`, 'apps talking to Tandem')}
      ${UI.kpi('Seats in use', UI.num(seats()), 'people with at least one login')}
    </div>
    <div class="grid grid--3 apps">${DB.apps.map(appCard).join('')}</div>`;
  function mountApps(body) {
    const grid = body.querySelector('.apps'); const kb = body.querySelectorAll('.tools-kpis .kpi b [data-count]');
    grid.addEventListener('click', (e) => {
      const sw = e.target.closest('.switch[data-sw]'); if (!sw) return;
      const a = DB.apps.find((x) => x.id === sw.dataset.sw); const nowOn = sw.getAttribute('aria-checked') === 'true';
      a.on = nowOn; if (nowOn && a.sync === 'Off') a.sync = 'just now';
      const card = sw.closest('.app');
      card.classList.toggle('is-off', !nowOn);
      g.to(card.querySelector('.app__main'), { opacity: nowOn ? 1 : 0.45, filter: nowOn ? 'grayscale(0)' : 'grayscale(1)', duration: RM() ? 0 : 0.35, ease: 'power2.out', ...(nowOn ? { clearProps: 'opacity,filter' } : {}) });
      const foot = card.querySelector('.app__foot .tag'); foot.outerHTML = nowOn ? tag(`Synced ${a.sync}`, 'good') : tag('Not connected', 'plain');
      M.flash(card.querySelector('.app__foot .tag'));
      M.count(kb[0], cost(), (v) => '฿' + Math.round(v).toLocaleString('en-US'), { duration: 0.7 });
      M.count(kb[1], on().length, (v) => Math.round(v), { duration: 0.5 });
      M.count(kb[2], seats(), (v) => Math.round(v), { duration: 0.7 });
      kb.forEach((el) => M.tick(el.parentElement, nowOn));
      UI.toast(nowOn ? `${esc(a.name)} connected` : `${esc(a.name)} disconnected`, { ic: nowOn ? 'check' : 'close' });
    });
  }

  /* ---------------- access ---------------- */
  const accRows = () => {
    const ql = q.trim().toLowerCase();
    const ppl = DB.people.filter((p) => DB.access[p.id] && (!ql || (p.name + p.role).toLowerCase().includes(ql)));
    if (!ppl.length) return `<tr class="acc-empty"><td colspan="${DB.apps.length + 1}">${empty('search', 'Nobody matches', 'Try a first name or a role.')}</td></tr>`;
    return DB.sites.map((s) => {
      const rows = ppl.filter((p) => p.site === s.id); if (!rows.length) return '';
      return `<tr class="acc-grp"><td colspan="${DB.apps.length + 1}"><span>${sitedot(s.id)}${esc(s.name)} <em>${rows.length} ${rows.length === 1 ? 'person' : 'people'}</em></span></td></tr>` +
        rows.map((p) => `<tr data-pid="${p.id}"><td><button type="button" class="linkcell" data-p="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></button></td>${DB.apps.map((a, k) => `<td class="c">${UI.chk(DB.access[p.id][k], `${a.name} for ${p.name}`, `data-k="${k}"`)}</td>`).join('')}</tr>`).join('');
    }).join('');
  };
  const accessHTML = () => `<section class="card card--flush acc-card">
      ${chead('Who has what', 'Tick a square to give or take a seat.', `<div class="searchbox">${icon('search')}<input class="input" type="search" placeholder="Find a person" value="${esc(q)}" data-accq aria-label="Find a person"></div>`)}
      <div class="table-wrap"><table class="table acc-table"><thead><tr><th>Person</th>${DB.apps.map((a) => `<th class="c"><span class="acc-app" style="--c: var(--hue-${a.tone})">${icon(a.icon)}<small>${esc(a.name)}</small></span></th>`).join('')}</tr></thead>
      <tbody></tbody></table></div></section>`;
  function drawAcc(body, delay = 0) {
    const tb = body.querySelector('.acc-table tbody'); tb.innerHTML = accRows();
    UI.bindChecks(tb, (b, isOn) => {
      const pid = b.closest('tr').dataset.pid, k = +b.dataset.k, p = DB.p(pid), a = DB.apps[k];
      DB.access[pid][k] = isOn;
      UI.toast(isOn ? `Gave ${esc(a.name)} to ${esc(p.first)}` : `Removed ${esc(a.name)} for ${esc(p.first)}`, { ic: isOn ? 'check' : 'close', undo: () => { DB.access[pid][k] = !isOn; b.setAttribute('aria-checked', !isOn); M.pop(b); } });
    });
    M.slide(tb.children, { stagger: 0.01, delay });
  }
  function mountAccess(body) {
    drawAcc(body, 0.15);
    const input = body.querySelector('[data-accq]');
    input.addEventListener('input', () => { q = input.value; drawAcc(body); });
    body.querySelector('.acc-table').addEventListener('click', (e) => { const p = e.target.closest('[data-p]'); if (p) Shell.person(p.dataset.p); });
    M.slide(body.querySelectorAll('.acc-app'), { y: -6, stagger: 0.03, delay: 0.2 });
  }

  Pages.tools = {
    head: (sub) => sub === 'access'
      ? { title: 'Who has what', sub: 'Seats per person, grouped by shop.' }
      : { title: 'Tools', sub: 'The apps Saeng runs on, and what they cost.' },
    body: (sub) => (sub === 'access' ? accessHTML() : appsHTML()),
    mount: (body, sub) => (sub === 'access' ? mountAccess(body) : mountApps(body)),
  };
})();
