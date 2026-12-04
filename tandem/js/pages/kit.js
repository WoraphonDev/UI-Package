/* ==========================================================================
   Tandem · pages/kit.js — Issued · By shop · Requests
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av, tag, btn, chead, sitedot, empty, baht } = UI;
  const Pages = (window.Pages = window.Pages || {});

  const state = { kind: 'all', q: '' };
  const condTone = (c) => (c === 'Good' ? 'good' : c === 'Worn' ? 'warn' : 'bad');
  const openReq = () => DB.kitReq.filter((r) => r.status === 'open');
  const field = (label, input) => `<label class="field"><span>${label}</span>${input}</label>`;
  const flashBg = (el) => {
    if (!el || RM()) return;
    const c = getComputedStyle(document.documentElement).getPropertyValue('--accent-soft').trim();
    g.fromTo(el, { backgroundColor: c }, { backgroundColor: 'rgba(0,0,0,0)', duration: 1.4, ease: 'power2.out', clearProps: 'backgroundColor' });
  };

  /* ---------------- issued ---------------- */
  const filtered = () => {
    const q = state.q.trim().toLowerCase();
    return DB.kit.filter((k) => (state.kind === 'all' || k.kind === state.kind) &&
      (!q || [k.name, k.id, k.serial, k.kind, DB.p(k.who)?.name ?? 'in stock'].some((s) => s.toLowerCase().includes(q))));
  };
  const kitRow = (k) => {
    const p = DB.p(k.who); const s = DB.site(k.site);
    return `<tr data-id="${k.id}">
      <td><span class="cell"><span class="kit__ico">${icon(UI.kindIcon[k.kind])}</span><span class="cell__text"><b>${esc(k.name)}</b><small>${k.kind} · ${k.id}</small></span></span></td>
      <td class="muted mono">${k.serial}</td>
      <td class="kit__who">${p ? `<button type="button" class="linkcell" data-p="${p.id}">${av(p, 'sm')}<span>${esc(p.name)}</span></button>` : '<span class="muted kit__stock">In stock</span>'}</td>
      <td class="muted"><span class="kit__site">${sitedot(k.site)}${s.short}</span></td>
      <td class="muted">${k.since}</td>
      <td>${tag(k.cond, condTone(k.cond))}</td>
      <td class="r"><b>${baht(k.value)}</b></td>
      <td class="r">${btn(p ? 'Hand over' : 'Issue', { cls: 'btn--sm', ic: p ? 'arrowR' : 'plus', attrs: 'data-act' })}</td></tr>`;
  };
  const rowsHTML = () => filtered().map(kitRow).join('');
  const issuedHTML = () => {
    const list = filtered();
    return `<div class="toolbar kit-toolbar">
      <div class="searchbox">${icon('search')}<input class="input" type="search" placeholder="Search kit, serial or person" value="${esc(state.q)}" data-kitq aria-label="Search kit"></div>
      <div class="chips" role="group" aria-label="Kind">
        <button type="button" class="chip" data-kind="all" aria-pressed="${state.kind === 'all'}">All <span class="badge">${DB.kit.length}</span></button>
        ${DB.kinds.map((k) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="${state.kind === k}">${icon(UI.kindIcon[k])}${k}</button>`).join('')}
      </div></div>
    <section class="card card--flush kit-card">
      <div class="table-wrap"><table class="table kit-table"><thead><tr><th>Item</th><th>Serial</th><th>Who has it</th><th>Shop</th><th>Since</th><th>Condition</th><th class="r">Value</th><th></th></tr></thead>
      <tbody>${rowsHTML()}</tbody></table></div>
      <div class="kit-empty" ${list.length ? 'hidden' : ''}>${empty('box', 'No kit matches', 'Clear the search or pick another kind.')}</div>
    </section>`;
  };
  function drawRows(body, slide = true) {
    const tb = body.querySelector('.kit-table tbody'); const list = filtered();
    tb.innerHTML = rowsHTML();
    body.querySelector('.kit-empty').hidden = !!list.length;
    body.querySelector('.kit-table thead').style.visibility = list.length ? '' : 'hidden';
    if (slide) M.slide(tb.children, { stagger: 0.012 });
    if (!list.length) M.rise(body.querySelectorAll('.kit-empty .empty'), { y: 12 });
  }
  function handOver(k, anchor, body) {
    const holder = DB.p(k.who);
    const opts = DB.people.filter((p) => p.id !== k.who).map((p) => `<option value="${p.id}">${esc(p.name)} · ${DB.site(p.site).short}</option>`).join('');
    UI.modal({ title: holder ? `Hand over ${esc(k.name)}` : `Issue ${esc(k.name)}`, sub: holder ? `Currently with ${esc(holder.name)}` : `${k.id} · in stock at ${DB.site(k.site).name}`, anchor, size: 'sm',
      body: `${field('To', `<select class="input" data-to>${holder ? '<option value="">Back to stock</option>' : ''}${opts}</select>`)}${field('Condition', UI.seg('cond', ['Good', 'Worn', 'Repair'], k.cond))}`,
      foot: `${btn('Cancel', { attrs: 'data-close' })}${btn(holder ? 'Hand over' : 'Issue', { cls: 'btn--primary', ic: 'check', attrs: 'data-ok' })}`,
      onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
        const to = el.querySelector('[data-to]').value || null;
        const cond = el.querySelector('[data-seg="cond"] [aria-pressed="true"]')?.dataset.v ?? k.cond;
        const prev = { who: k.who, since: k.since, cond: k.cond };
        k.who = to; k.since = 'Today'; k.cond = cond; close();
        const redraw = () => {
          drawRows(body, false);
          const row = body.querySelector(`tr[data-id="${k.id}"]`);
          if (row) { flashBg(row); M.flash(row.querySelector('.kit__who > *')); }
        };
        redraw();
        UI.toast(to ? `${esc(k.name)} handed to ${esc(DB.p(to).first)}` : `${esc(k.name)} back in stock`, { ic: 'box', undo: () => { Object.assign(k, prev); redraw(); } });
      }) });
  }
  function mountIssued(body) {
    M.rise(body.querySelectorAll('.kit-toolbar, .kit-card'), { stagger: 0.06, y: 18 });
    M.slide(body.querySelectorAll('.kit-table tbody tr'), { stagger: 0.012, delay: 0.12 });
    if (!filtered().length) body.querySelector('.kit-table thead').style.visibility = 'hidden';
    const input = body.querySelector('[data-kitq]');
    input.addEventListener('input', () => { state.q = input.value; drawRows(body); });
    body.querySelector('.chips').addEventListener('click', (e) => {
      const c = e.target.closest('.chip'); if (!c || c.getAttribute('aria-pressed') === 'true') return;
      body.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === c)); M.pop(c);
      state.kind = c.dataset.kind; drawRows(body);
    });
    body.querySelector('.kit-table').addEventListener('click', (e) => {
      const p = e.target.closest('[data-p]'); if (p) { Shell.person(p.dataset.p); return; }
      const a = e.target.closest('[data-act]'); if (!a) return;
      const k = DB.kit.find((x) => x.id === a.closest('tr').dataset.id); M.pop(a); handOver(k, a, body);
    });
    return 'custom';
  }

  /* ---------------- by shop ---------------- */
  const shopCard = (s) => {
    const items = DB.kit.filter((k) => k.site === s.id); const bad = items.filter((k) => k.cond !== 'Good');
    return `<section class="card kshop site--${s.hue}" data-site="${s.id}" data-lift aria-label="${esc(s.name)}">
      <div class="kshop__head"><span class="kshop__mark">${icon('store')}</span><div class="cell__text"><b>${esc(s.name)}</b><small>${items.length} items · ${baht(items.reduce((t, k) => t + k.value, 0))}</small></div>${bad.length ? tag(`${bad.length} to check`, 'warn') : tag('All good', 'good')}</div>
      <div class="kshop__kinds">${DB.kinds.filter((kd) => items.some((k) => k.kind === kd)).map((kd) => `<span>${icon(UI.kindIcon[kd])}<b>${items.filter((k) => k.kind === kd).length}</b><small>${kd}</small></span>`).join('')}</div>
      ${bad.length ? `<div class="kshop__fixes">${bad.map((k) => `<button type="button" class="kshop__fix" data-k="${k.id}">${icon('wrench')}<span>${esc(k.name)}</span>${tag(k.cond, condTone(k.cond))}</button>`).join('')}</div>` : ''}
    </section>`;
  };
  const stockHTML = () => `<div class="grid grid--3 kshops">${DB.sites.map(shopCard).join('')}</div>`;
  function itemModal(k, anchor, body) {
    const p = DB.p(k.who);
    UI.modal({ title: esc(k.name), sub: `${k.kind} · ${k.id} · ${k.serial}`, anchor, size: 'sm',
      body: `<dl class="dl kit-dl"><dt>Condition</dt><dd>${tag(k.cond, condTone(k.cond))}</dd><dt>With</dt><dd>${p ? av(p, 'sm') + esc(p.name) : 'In stock'}</dd><dt>Shop</dt><dd>${sitedot(k.site)}${DB.site(k.site).name}</dd><dt>Since</dt><dd>${k.since}</dd><dt>Value</dt><dd>${baht(k.value)}</dd></dl>`,
      foot: `${k.cond !== 'Repair' ? btn('Send for repair', { ic: 'wrench', attrs: 'data-c="Repair"' }) : ''}${btn('Mark as good', { cls: 'btn--primary', ic: 'check', attrs: 'data-c="Good"' })}`,
      onMount: (el, close) => el.querySelector('.modal__foot').addEventListener('click', (e) => {
        const b = e.target.closest('[data-c]'); if (!b) return;
        const prev = k.cond; k.cond = b.dataset.c; close();
        const redraw = () => {
          const card = body.querySelector(`.kshop[data-site="${k.site}"]`); if (!card) return;
          const tmp = document.createElement('div'); tmp.innerHTML = shopCard(DB.site(k.site));
          const fresh = tmp.firstElementChild; card.replaceWith(fresh); M.lift(fresh);
          M.flash(fresh.querySelector('.kshop__head .tag')); M.slide(fresh.querySelectorAll('.kshop__fix'), { x: -6, y: 0, stagger: 0.04 });
        };
        redraw();
        UI.toast(k.cond === 'Good' ? `${esc(k.name)} marked as good` : `${esc(k.name)} sent for repair`, { ic: 'wrench', undo: () => { k.cond = prev; redraw(); } });
      }) });
  }
  function mountStock(body) {
    body.querySelector('.kshops').addEventListener('click', (e) => {
      const f = e.target.closest('.kshop__fix'); if (!f) return;
      M.pop(f); itemModal(DB.kit.find((k) => k.id === f.dataset.k), f, body);
    });
    M.slide(body.querySelectorAll('.kshop__kinds > span'), { y: 8, stagger: 0.01, delay: 0.25 });
  }

  /* ---------------- requests ---------------- */
  const reqRow = (r) => {
    const p = DB.p(r.who);
    return `<div class="kreq" data-id="${r.id}">${av(p)}<div class="cell__text kreq__text"><b>${esc(r.what)}</b><small>${esc(p.name)} · ${DB.site(p.site).short} · ${r.t}</small><p>${esc(r.why)}</p></div>
      <span class="row-actions">${btn('Decline', { cls: 'btn--sm', attrs: 'data-r="decline"' })}${btn('Done', { cls: 'btn--sm btn--primary', ic: 'check', attrs: 'data-r="done"' })}</span></div>`;
  };
  const feedRow = (r) => `<div class="feed__row" data-id="${r.id}"><span class="feed__ico tone--${r.status === 'done' ? 'good' : 'plain'}">${icon(r.status === 'done' ? 'check' : 'close')}</span><span class="feed__text"><b>${esc(r.what)}</b><small>${esc(DB.p(r.who).name)} · ${r.t}</small></span>${tag(r.status, r.status === 'done' ? 'good' : 'plain', false)}</div>`;
  const requestsHTML = () => {
    const open = openReq(), closed = DB.kitReq.filter((r) => r.status !== 'open');
    return `<div class="cols kreqs">
      <section class="card kreqs__open" aria-label="Open requests">${chead('Open', `<span data-waiting>${open.length} waiting</span>`, btn('Request', { cls: 'btn--sm btn--primary', ic: 'plus', attrs: 'data-ask' }))}
        <div class="kreqs__list">${open.length ? open.map(reqRow).join('') : empty('check', 'Nothing waiting', 'Every kit request is sorted.')}</div></section>
      <section class="card" aria-label="Closed requests">${chead('Closed', 'The last few')}<div class="feed">${closed.map(feedRow).join('')}</div></section></div>`;
  };
  function resolve(body, r, ok, row) {
    const prev = r.status; r.status = ok ? 'done' : 'declined';
    const first = DB.p(r.who).first;
    Shell.refreshCounts();
    const finish = () => {
      row.remove();
      const feed = body.querySelector('.feed'); const tmp = document.createElement('div'); tmp.innerHTML = feedRow(r);
      const fr = tmp.firstElementChild; feed.prepend(fr);
      if (!RM()) g.fromTo(fr, { opacity: 0, x: -14, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
      const w = body.querySelector('[data-waiting]'); if (w) { w.textContent = `${openReq().length} waiting`; M.flash(w); }
      if (!openReq().length) { const list = body.querySelector('.kreqs__list'); list.innerHTML = empty('check', 'Nothing waiting', 'Every kit request is sorted.'); M.rise(list.children, { y: 14 }); }
    };
    if (RM()) finish();
    else {
      g.set(row, { height: row.offsetHeight, overflow: 'hidden' });
      g.to(row, { height: 0, opacity: 0, x: ok ? 24 : -24, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, borderWidth: 0, duration: 0.38, ease: 'power3.inOut', onComplete: finish });
    }
    UI.toast(ok ? `Marked done · ${esc(first)} gets a message` : 'Request declined', { ic: ok ? 'check' : 'close', undo: () => { r.status = prev; Shell.refreshCounts(); if (Shell.route().sub === 'requests' && Shell.route().page === 'kit') Shell.refresh(); } });
  }
  function askModal(anchor) {
    UI.modal({ title: 'Ask for kit', sub: 'Goes to People & Ops. You’ll hear back the same day.', anchor, size: 'sm',
      body: `${field('What do you need?', `<select class="input" data-what>${DB.kinds.map((k) => `<option>${k}</option>`).join('')}<option>Something else</option></select>`)}${field('Why?', '<textarea class="input" rows="3" data-why placeholder="e.g. old one broke, new starter, extra for the weekend"></textarea>')}`,
      foot: `${btn('Cancel', { attrs: 'data-close' })}${btn('Send request', { cls: 'btn--primary', ic: 'send', attrs: 'data-ok' })}`,
      onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
        const why = el.querySelector('[data-why]'); if (!why.value.trim()) { M.shake(why.closest('.field')); why.focus(); return; }
        DB.kitReq.unshift({ id: 'r' + Date.now(), who: DB.me.id, what: el.querySelector('[data-what]').value, why: why.value.trim(), t: 'Just now', status: 'open' });
        close(); UI.toast('Request sent to People & Ops', { ic: 'box' }); Shell.refreshCounts();
        const r = Shell.route(); if (r.page === 'kit' && r.sub === 'requests') Shell.refresh({ swap: true });
      }) });
  }
  function mountRequests(body) {
    M.slide(body.querySelectorAll('.kreq'), { stagger: 0.05, delay: 0.15 });
    M.slide(body.querySelectorAll('.feed__row'), { x: -8, y: 0, stagger: 0.05, delay: 0.25 });
    body.querySelector('.kreqs').addEventListener('click', (e) => {
      const a = e.target.closest('[data-ask]'); if (a) { askModal(a); return; }
      const b = e.target.closest('[data-r]'); if (!b) return;
      const row = b.closest('.kreq'); if (row.__done) return; row.__done = true; M.pop(b);
      resolve(body, DB.kitReq.find((r) => r.id === row.dataset.id), b.dataset.r === 'done', row);
    });
  }

  Pages.kit = {
    head: (sub) => {
      const H = { issued: ['Kit', 'Every device, key, knife roll and uniform — and who has it.'], stock: ['Kit by shop', 'What each site holds, what it’s worth and what needs a look.'], requests: ['Kit requests', 'What the team has asked for.'] };
      const [title, s] = H[sub] ?? H.issued;
      return { title, sub: s, actions: btn('Ask for kit', { ic: 'box', attrs: 'data-askhead' }) };
    },
    counts: () => ({ requests: openReq().length }),
    body: (sub) => (sub === 'stock' ? stockHTML() : sub === 'requests' ? requestsHTML() : issuedHTML()),
    headMount: (ph) => { const b = ph.querySelector('[data-askhead]'); if (b && !b.__b) { b.__b = true; b.addEventListener('click', () => { M.pop(b); askModal(b); }); } },
    mount: (body, sub) => (sub === 'stock' ? mountStock(body) : sub === 'requests' ? mountRequests(body) : mountIssued(body)),
  };
})();
