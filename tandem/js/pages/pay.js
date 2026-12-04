/* ==========================================================================
   Tandem · pages/pay.js — Pay run · Pay bands · Benefits
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av, baht } = UI;
  const Pages = (window.Pages = window.Pages || {});

  const STEPS = ['Hours locked', 'Review', 'Approved', 'Sent to bank', 'Paid'];
  const NEXT = { 1: 'Approve the run', 2: 'Send to the bank', 3: 'Mark as paid' };
  const DONE_MSG = { 2: 'Run approved · Finance can send it now', 3: 'Sent to the bank · lands Friday 31 Oct', 4: 'Marked as paid · 32 payslips sent' };
  const now = () => (DB.payrun.step >= 4 ? 5 : DB.payrun.step); // all dots ticked once paid
  let openBen = 'b1';

  const sum = (k) => DB.payslips.reduce((a, s) => a + (s[k] || 0), 0);

  /* ---------------- pay run ---------------- */
  const advBtn = () => DB.payrun.step >= 4
    ? `<button type="button" class="btn btn--sm paidbtn" disabled>${icon('check')}<span>Paid</span></button>`
    : UI.btn(NEXT[DB.payrun.step], { cls: 'btn--primary magnetic', ic: DB.payrun.step === 2 ? 'send' : 'check', attrs: 'data-adv' });

  const slipRow = (s) => {
    const p = DB.p(s.who), site = DB.site(p.site);
    return `<tr data-slip="${p.id}" data-name="${esc(p.name.toLowerCase())}">
      <td><span class="cell linkcell" data-person="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${s.salaried ? 'Salaried' : 'Hourly · ฿' + p.rate + '/h'}</small></span></span></td>
      <td class="muted">${UI.sitedot(p.site)} ${site.short}</td>
      <td class="r muted">${s.hours ?? '—'}</td><td class="r">${baht(s.gross)}</td><td class="r muted">${baht(s.tax)}</td>
      <td class="r muted">${baht(s.sso)}</td><td class="r muted">${baht(s.pvd)}</td><td class="r"><b>${baht(s.net)}</b></td></tr>`;
  };

  function runBody() {
    const gross = sum('gross'), tax = sum('tax'), sso = sum('sso'), pvd = sum('pvd'), net = sum('net');
    const hours = DB.payslips.reduce((a, s) => a + (s.hours || 0), 0);
    return `<section class="card payrun">
        <div class="chead"><div class="chead__text"><h2>${DB.payrun.month}</h2><p>Hourly staff paid on hours worked, salaried staff for the month. Lands Friday 31 October.</p></div>
          <div class="chead__right" data-advwrap>${advBtn()}</div></div>
        <div class="payrun__steps">${UI.steps(STEPS, now())}</div>
        <div class="stamp" ${DB.payrun.step >= 4 ? '' : 'hidden'}><span>Paid</span><small>31 Oct 2026</small></div>
      </section>
      <div class="kpis kpis--6">
        ${UI.kpi('Gross', UI.num(gross, '฿'), '32 people', 'kpi--accent')}
        ${UI.kpi('Take-home', UI.num(net, '฿'))}
        ${UI.kpi('Tax withheld', UI.num(tax, '฿'))}
        ${UI.kpi('Social security', UI.num(sso, '฿'))}
        ${UI.kpi('Employer cost', UI.num(gross + sso + pvd, '฿'), 'incl. SSO & PVD match')}
        ${UI.kpi('Hours paid', UI.num(hours, '', ' h'))}
      </div>
      <section class="card card--flush slips">
        ${UI.chead('Payslips', `${DB.payslips.length} people · click a row for the breakdown`, `<label class="searchbox">${icon('search')}<input class="input" placeholder="Find a payslip" aria-label="Find a payslip" data-q></label>`)}
        <div class="table-wrap"><table class="table"><thead><tr><th>Person</th><th>Shop</th><th class="r">Hours</th><th class="r">Gross</th><th class="r">Tax</th><th class="r">SSO</th><th class="r">PVD</th><th class="r">Net</th></tr></thead>
        <tbody>${DB.payslips.map(slipRow).join('')}</tbody></table>
        <div class="slips__none" hidden>${UI.empty('search', 'No payslip matches', 'Try another name.')}</div></div>
      </section>`;
  }

  function slipDrawer(id) {
    const s = DB.payslips.find((x) => x.who === id), p = DB.p(id);
    const segs = [['Take-home', s.net, 'net'], ['Tax', s.tax, 'tax'], ['Social security', s.sso, 'sso'], ['Provident fund', s.pvd, 'pvd']];
    UI.drawer({
      title: `Payslip · ${esc(p.first)}`, sub: `${DB.payrun.month} · ${esc(p.role)} · ${DB.site(p.site).short}`, head: av(p, 'lg'),
      body: `<div class="kpis kpis--3">${UI.kpi('Gross', UI.num(s.gross, '฿'))}${UI.kpi('Deductions', UI.num(s.gross - s.net, '฿'))}${UI.kpi('Take-home', UI.num(s.net, '฿'), '', 'kpi--accent')}</div>
        <div class="dsec"><h4>Where it goes</h4>
          <div class="split" role="img" aria-label="Payslip split">${segs.map(([l, v, k]) => `<span class="split__seg split--${k}" style="flex:${Math.max(v, 1)}" title="${l} ${baht(v)}"><i></i></span>`).join('')}</div>
          <div class="split__legend">${segs.map(([l, v, k]) => `<span><i class="split--${k}"></i>${l}<b>${baht(v)}</b></span>`).join('')}</div></div>
        <div class="dsec"><h4>Line items</h4><dl class="lines">
          ${s.salaried ? `<dt>Monthly salary</dt><dd>${baht(s.gross)}</dd>` : `<dt>${s.hours} h × ฿${p.rate}</dt><dd>${baht(s.gross)}</dd>`}
          <dt>Income tax (PND1)</dt><dd class="down">−${baht(s.tax)}</dd>
          <dt>Social security 5%</dt><dd class="down">−${baht(s.sso)}</dd>
          <dt>Provident fund 3%</dt><dd class="down">−${baht(s.pvd)}</dd>
          <dt class="lines__tot">Take-home</dt><dd class="lines__tot">${baht(s.net)}</dd></dl></div>
        <div class="dsec"><h4>Paid into</h4><div class="krow">${icon('card')}<span class="cell__text"><b>Kasikorn ••• 4${(id.length * 731) % 1000}</b><small>Last working day of the month</small></span>${UI.tag(DB.payrun.step >= 4 ? 'Paid' : 'Scheduled', DB.payrun.step >= 4 ? 'good' : 'plain')}</div></div>`,
      foot: `${UI.btn('Download PDF', { ic: 'download', attrs: 'data-pdf' })}${UI.btn('Done', { cls: 'btn--primary', attrs: 'data-close' })}`,
      onMount: (el) => {
        const fills = el.querySelectorAll('.split__seg i');
        if (!RM()) g.fromTo(fills, { scaleX: 0 }, { scaleX: 1, duration: D(0.8), ease: 'expo.out', stagger: D(0.09), delay: D(0.25), transformOrigin: '0 50%', clearProps: 'transform' });
        el.querySelector('[data-pdf]').addEventListener('click', (e) => { M.pop(e.currentTarget); UI.toast(`Payslip for ${esc(p.first)} downloaded`, { ic: 'download' }); });
      },
    });
  }

  function mountRun(body) {
    M.rise(body.querySelectorAll('.card, .kpi'), { stagger: 0.05 });
    const rows = () => $$('tbody tr', body);
    M.slide(rows(), { stagger: 0.012, delay: 0.3 });
    const card = body.querySelector('.payrun');

    card.addEventListener('click', (e) => {
      const b = e.target.closest('[data-adv]'); if (!b) return;
      const old = now(); DB.payrun.step = Math.min(4, DB.payrun.step + 1); const nw = now();
      const wrap = card.querySelector('.payrun__steps');
      wrap.innerHTML = UI.steps(STEPS, nw);
      // bars already full stay full; only the new one grows
      $$('.steps__fill', wrap).forEach((f, i) => i < old && g.set(f, { scaleX: 1 }));
      M.steps(wrap, nw, old);
      const aw = card.querySelector('[data-advwrap]'); aw.innerHTML = advBtn();
      M.pop(aw.firstElementChild); M.magnetic(aw);
      UI.toast(DONE_MSG[DB.payrun.step], { ic: DB.payrun.step === 3 ? 'send' : 'check' });
      if (DB.payrun.step >= 4) {
        const st = card.querySelector('.stamp'); st.hidden = false;
        if (!RM()) g.fromTo(st, { scale: 2.2, opacity: 0, rotation: -18 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.55, ease: 'back.out(2.2)' });
        Shell.refreshCounts();
      }
    });

    const q = body.querySelector('[data-q]'), none = body.querySelector('.slips__none');
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase(); const shown = [];
      rows().forEach((r) => { const on = !v || r.dataset.name.includes(v); if (on && r.hidden) shown.push(r); r.hidden = !on; });
      none.hidden = rows().some((r) => !r.hidden);
      M.slide(shown, { y: 6, stagger: 0.012 });
    });
    body.querySelector('tbody').addEventListener('click', (e) => {
      if (e.target.closest('[data-person]')) return;
      const r = e.target.closest('tr[data-slip]'); if (r) slipDrawer(r.dataset.slip);
    });
    return 'custom';
  }

  /* ---------------- pay bands ---------------- */
  const LO = 70, HI = 190, pos = (v) => ((Math.max(LO, Math.min(HI, v)) - LO) / (HI - LO)) * 100;
  function bandsBody() {
    const ticks = []; for (let v = LO; v <= HI; v += 20) ticks.push(v);
    const who = (role) => DB.people.filter((p) => p.role === role);
    return `<section class="card bands">
      ${UI.chead('Pay bands by role', 'Baht per hour. Each dot is a person; the line is the Bangkok market rate.', `<span class="bands__legend"><span><i class="lg lg--band"></i>Band</span><span><i class="lg lg--dot"></i>Person</span><span><i class="lg lg--mkt"></i>Market</span></span>`)}
      <div class="bands__axis"><span></span><div class="bands__ticks">${ticks.map((v) => `<span style="left:${pos(v)}%">฿${v}</span>`).join('')}</div></div>
      ${DB.bands.map((b) => `<div class="band">
        <div class="band__label"><b>${b.role}</b><small>฿${b.min}–${b.max} · ${b.rates.length} ${b.rates.length === 1 ? 'person' : 'people'}</small></div>
        <div class="band__track">${ticks.map((v) => `<i class="band__grid" style="left:${pos(v)}%"></i>`).join('')}
          <span class="band__range" style="left:${pos(b.min)}%;width:${pos(b.max) - pos(b.min)}%"></span>
          <span class="band__mkt" style="left:${pos(b.market)}%" title="Market ฿${b.market}/h"></span>
          ${who(b.role).map((p, i) => `<span class="band__dot ${p.rate < b.min || p.rate > b.max ? 'is-out' : ''}" style="left:${pos(p.rate)}%;top:${50 + ((i % 3) - 1) * 22}%" title="${esc(p.name)} · ฿${p.rate}/h"></span>`).join('')}
        </div></div>`).join('')}
      <p class="bands__note">${icon('alert')} Dots outside a band are flagged for the next pay review.</p>
    </section>`;
  }
  function mountBands(body) {
    M.rise(body.querySelectorAll('.card'));
    M.slide(body.querySelectorAll('.band__label'), { x: -8, y: 0, stagger: 0.04, delay: 0.15 });
    M.growX(body.querySelectorAll('.band__range'), { stagger: 0.05, duration: 0.9, delay: 0.2 });
    if (!RM()) {
      g.fromTo(body.querySelectorAll('.band__mkt'), { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.04, delay: 0.45, clearProps: 'transform' });
      g.fromTo(body.querySelectorAll('.band__dot'), { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', stagger: 0.015, delay: 0.5, clearProps: 'transform' });
    }
    body.querySelectorAll('.band__dot').forEach((d) => d.addEventListener('pointerenter', () => !RM() && g.fromTo(d, { scale: 1 }, { scale: 1.5, duration: 0.3, ease: 'back.out(3)', yoyo: true, repeat: 1 })));
    return 'custom';
  }

  /* ---------------- benefits ---------------- */
  const total = DB.people.length;
  function benefitsBody() {
    return `<div class="bens">${DB.benefits.map((b) => `<section class="card ben ${b.id === openBen ? 'is-open' : ''}" data-ben="${b.id}">
      <button type="button" class="ben__head" aria-expanded="${b.id === openBen}">
        <span class="ben__ico">${icon(b.icon)}</span>
        <span class="cell__text"><b>${b.name}</b><small>${b.blurb}</small></span>
        <span class="ben__n"><b>${b.taken}</b><small>of ${total}</small></span>
        ${icon('down', 'ben__chev')}
      </button>
      <div class="ben__body" ${b.id === openBen ? '' : 'hidden'}>
        <ul>${b.points.map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul>
        <div class="ben__uptake"><small>${Math.round((b.taken / total) * 100)}% of the team · ${b.taken} people</small>${UI.meter(b.meter ?? b.taken / total, b.taken / total > 0.7 ? 'good' : '')}</div>
      </div></section>`).join('')}</div>`;
  }
  function mountBenefits(body) {
    M.rise(body.querySelectorAll('.ben'), { stagger: 0.05 });
    body.querySelector('.bens').addEventListener('click', (e) => {
      const h = e.target.closest('.ben__head'); if (!h) return;
      const card = h.closest('.ben'), id = card.dataset.ben;
      const prev = body.querySelector('.ben.is-open');
      if (prev) { prev.classList.remove('is-open'); prev.querySelector('.ben__head').setAttribute('aria-expanded', 'false'); prev.querySelector('.ben__body').hidden = true; }
      if (prev === card) { openBen = ''; return; }
      openBen = id; card.classList.add('is-open'); h.setAttribute('aria-expanded', 'true');
      const b = card.querySelector('.ben__body'); b.hidden = false;
      M.reveal(b, -6); M.pop(h.querySelector('.ben__ico'));
      M.slide(b.querySelectorAll('li'), { x: -6, y: 0, stagger: 0.04, delay: 0.05 });
      const m = b.querySelector('.meter > i'); m && M.meter(m, +m.dataset.f, 0.1);
    });
    return 'custom';
  }

  Pages.pay = {
    head: (sub) => ({
      run: { title: 'Pay', sub: 'October’s pay run. Check it, approve it, send it.', actions: UI.btn('Export CSV', { ic: 'download', attrs: 'data-export' }) },
      bands: { title: 'Pay bands', sub: 'Where everyone sits in their role’s range, against the market.', actions: UI.btn('Edit bands', { ic: 'edit', attrs: 'data-edit' }) },
      benefits: { title: 'Benefits', sub: 'What working at Saeng comes with, and who’s using it.', actions: UI.btn('Add a benefit', { cls: 'btn--primary magnetic', ic: 'plus', attrs: 'data-addben' }) },
    }[sub]),
    counts: () => ({ run: DB.payrun.step < 4 ? 1 : 0 }),
    body: (sub) => (sub === 'bands' ? bandsBody() : sub === 'benefits' ? benefitsBody() : runBody()),
    mount: (body, sub) => (sub === 'bands' ? mountBands(body) : sub === 'benefits' ? mountBenefits(body) : mountRun(body)),
    headMount: (ph) => {
      ph.querySelector('[data-export]')?.addEventListener('click', (e) => { M.pop(e.currentTarget); UI.toast('pay-run-oct-2026.csv downloaded', { ic: 'download' }); });
      ph.querySelector('[data-edit]')?.addEventListener('click', (e) => { M.shake(e.currentTarget); UI.toast('Only Owners can edit bands', { warn: true }); });
      ph.querySelector('[data-addben]')?.addEventListener('click', (e) => UI.modal({ title: 'Add a benefit', anchor: e.currentTarget,
        body: `<label class="field"><span>Name</span><input class="input" placeholder="e.g. Gym membership" data-autofocus></label><label class="field"><span>What people get</span><textarea class="input" rows="3"></textarea></label>`,
        foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Add', { cls: 'btn--primary', ic: 'plus', attrs: 'data-ok' })}`,
        onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { const n = el.querySelector('input'); if (!n.value.trim()) { M.shake(n.closest('.field')); n.focus(); return; } close(); UI.toast(`${esc(n.value)} added to benefits`, { ic: 'heart' }); }) }));
    },
  };
})();
