/* ==========================================================================
   Tandem · Today
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av, tag, btn, chead, seg, num, sitedot } = UI;
  const st = { sites: 'all' };
  const PLAN = [64, 72, 70, 76, 82, 58, 40], ACT = [61, 75, 54, 0, 0, 0, 0];

  const needs = () => {
    const leave = DB.leave.filter((l) => l.status === 'open');
    const open = DB.shifts.filter((s) => s.day === 3 && (!s.who || s.sick));
    return [
      ...(DB.payrun.step < 2 ? [{ id: 'pay', ic: 'wallet', tone: 'accent', t: `October pay run · ${UI.baht(DB.payslips.reduce((a, p) => a + p.gross, 0))}`, s: `${DB.payslips.length} payslips · review · due Thu`, act: btn('Review', { cls: 'btn--sm btn--primary', attrs: 'data-go="#/pay/run"' }) }] : []),
      ...open.map((s) => ({ id: s.id, ic: s.sick ? 'alert' : 'rota', tone: s.sick ? 'bad' : 'warn', t: `${s.sick ? DB.p(s.who).first + ' is sick' : 'Open ' + s.role.toLowerCase()} · ${DB.site(s.site).short}`, s: `${UI.hm(s.from)}–${UI.hm(s.to)} needs cover`, act: btn('Cover', { cls: 'btn--sm', attrs: 'data-go="#/rota/day"' }) })),
      ...leave.map((l) => ({ id: l.id, who: l.who, t: `${DB.p(l.who).first} · ${l.type} ${l.days}d`, s: `${l.from}${l.to ? '–' + l.to : ''} · asked ${l.when}`, act: `<span class="need__yn"><button type="button" class="iconbtn iconbtn--sm" data-no aria-label="Decline">${icon('close')}</button><button type="button" class="iconbtn iconbtn--sm is-yes" data-yes aria-label="Approve">${icon('check')}</button></span>` })),
    ];
  };
  const needRow = (n) => `<div class="need" data-id="${n.id}">${n.who ? av(DB.p(n.who), 'sm') : `<span class="need__ico tone--${n.tone}">${icon(n.ic)}</span>`}<span class="cell__text"><b>${esc(n.t)}</b><small>${esc(n.s)}</small></span>${n.act}</div>`;

  const body = () => {
    const c = DB.clock; const worked = c.worked + (c.mode === 'on' ? (Date.now() - c.since) / 3.6e6 : 0);
    const n = needs(); const bday = DB.people.filter((p, i) => i % 11 === 3).slice(0, 3);
    return `<div class="cols cols--today">
      <div class="stack">
        <section class="card card--flush floor">${chead(`On the floor · Wed 4`, `<span class="live-dot live"></span> ${new Set(DB.shifts.filter((s) => s.day === 3 && s.who && !s.sick && s.from <= 9.7 && s.to > 9.7).map((s) => s.who)).size} on now · ${DB.shifts.filter((s) => s.day === 3 && (!s.who || s.sick)).length} shifts need cover · drag a bar to move it`, seg('tsite', [['all', 'All sites'], ['ari', 'Ari'], ['tlr', 'Thonglor'], ['bkh', 'Bakehouse']], st.sites) + btn('Full rota', { cls: 'btn--sm', ic: 'arrowR', attrs: 'data-go="#/rota/day"' }))}
          <div class="gantt-wrap gantt-wrap--today">${Gantt.html({ sites: st.sites, limit: st.sites === 'all' ? 3 : 1 })}</div></section>
        <div class="grid grid--2">
          <section class="card">${chead('Labour this week', 'Hours planned vs worked', `<span class="legend"><i class="lg-plan"></i>Plan <i class="lg-act"></i>Worked</span>`)}
            <div class="bars">${PLAN.map((p, i) => `<div class="bars__col ${i === 2 ? 'is-today' : ''}"><div class="bars__stack"><i class="bars__plan" style="transform:scaleY(0)"></i><i class="bars__act" style="transform:scaleY(0)"></i></div><small>${'MTWTFSS'[i]}</small></div>`).join('')}</div>
            <div class="split" role="img" aria-label="Labour by shop">${DB.sites.map((s, i) => `<span class="split__seg site--${s.hue}" style="flex:${[22, 18, 9, 16, 12, 23][i]}"><i></i></span>`).join('')}</div>
            <div class="split__legend">${DB.sites.map((s, i) => `<span>${sitedot(s.id)}${s.short} <b>${[22, 18, 9, 16, 12, 23][i]}%</b></span>`).join('')}</div></section>
          <section class="card">${chead('Coming up', 'Birthdays, anniversaries and starters')}
            <div class="upcoming">${bday.map((p, i) => `<div class="up__row" data-person="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${['Birthday · Fri', '3 years at Saeng · Sat', 'Birthday · next Tue'][i]}</small></span><span class="up__ico">${icon(i === 1 ? 'sparkle' : 'cake')}</span></div>`).join('')}
              ${DB.onboarding.slice(0, 2).map((o) => `<div class="up__row" data-person="${o.who}">${av(DB.p(o.who), 'sm')}<span class="cell__text"><b>${esc(DB.p(o.who).name)}</b><small>${o.start} · ${esc(o.role)}</small></span>${UI.ring(o.done.filter(Boolean).length / 8, 30, 4, '')}</div>`).join('')}</div></section>
        </div>
      </div>
      <div class="stack">
        <section class="card clockcard">${chead('My time clock', `${esc(DB.me.role)} · ${DB.site(DB.me.site).name}`, tag(c.mode === 'on' ? 'On shift' : c.mode === 'break' ? 'On break' : 'Clocked out', c.mode === 'on' ? 'good' : 'warn'))}
          <div class="clockcard__big"><b data-worked>${UI.hrs(worked)}</b><small>of 7h 30m · ${UI.hrs(Math.max(0, 7.5 - worked))} to go</small></div>
          <div class="clockcard__track"><span class="meter"><i data-f="${Math.min(1, worked / 7.5)}" style="transform:scaleX(0)"></i></span><i class="clockcard__brk" style="left:${(3 / 7.5) * 100}%"></i><span class="clockcard__ticks"><small>09</small><small>12</small><small>15</small><small>17</small></span></div>
          <div class="clockcard__acts">${btn('Break', { ic: 'coffee', attrs: 'data-c="break"' })}${btn('Clock out', { cls: 'btn--dark', ic: 'pause', attrs: 'data-c="out"' })}</div>
          <div class="clockcard__week">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => `<span class="${i === 2 ? 'is-today' : ''}"><i style="--f:${[1, 0.94, Math.min(1, worked / 7.5), 0, 0][i]}"></i><small>${d}</small></span>`).join('')}</div></section>
        <section class="card needs">${chead('Needs you', `${n.length} things, most urgent first`, `<span class="badge badge--accent" data-ncount>${n.length}</span>`)}
          <div class="needs__list">${n.map(needRow).join('') || UI.empty('check', 'All clear', 'Nothing needs you right now.')}</div></section>
      </div></div>`;
  };

  function mount(b) {
    M.rise(b.querySelectorAll('.card'), { stagger: 0.06 });
    const wrap = b.querySelector('.gantt-wrap');
    const opts = () => ({ sites: st.sites, limit: st.sites === 'all' ? 3 : 1 });
    Gantt.bind(wrap, (id, r) => Gantt.mountIn(wrap, opts(), id, r)); Gantt.enter(wrap);
    UI.bindSeg(b.querySelector('.floor'), (n, v) => { st.sites = v; wrap.innerHTML = Gantt.html(opts()); Gantt.bind(wrap, (id, r) => Gantt.mountIn(wrap, opts(), id, r)); Gantt.enter(wrap); wrap.querySelectorAll('[data-person]').forEach((x) => x.addEventListener('click', () => Shell.person(x.dataset.person))); });
    // charts
    const top = Math.max(...PLAN);
    M.bars(b.querySelectorAll('.bars__plan'), PLAN, top); M.bars(b.querySelectorAll('.bars__act'), ACT, top);
    if (!RM()) g.fromTo(b.querySelectorAll('.split__seg i'), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out', stagger: 0.09, delay: 0.25, transformOrigin: '0 50%', clearProps: 'transform' });
    M.slide(b.querySelectorAll('.up__row, .need'), { y: 10, stagger: 0.04, delay: 0.2 });
    g.fromTo(b.querySelectorAll('.clockcard__week i'), { scaleY: 0 }, { scaleY: (i, el) => +el.style.getPropertyValue('--f'), duration: D(0.9), ease: 'expo.out', stagger: D(0.06), delay: D(0.3), transformOrigin: '50% 100%' });
    // live clock
    const w = b.querySelector('[data-worked]'); const tick = () => { if (!w.isConnected) return g.ticker.remove(tick); const c = DB.clock; const v = c.worked + (c.mode === 'on' ? (Date.now() - c.since) / 3.6e6 : 0); const s = UI.hrs(v); if (w.textContent !== s) w.textContent = s; }; g.ticker.add(tick);
    b.querySelector('.clockcard__acts').addEventListener('click', (e) => { const x = e.target.closest('[data-c]'); if (!x) return; M.pop(x); document.querySelector('.clockpill').click(); });
    // needs
    b.querySelector('.needs__list').addEventListener('click', (e) => {
      const row = e.target.closest('.need'); const yes = e.target.closest('[data-yes]'), no = e.target.closest('[data-no]'); if (!row || (!yes && !no)) return;
      const l = DB.leave.find((x) => x.id === row.dataset.id); M.pop(yes || no);
      const done = () => { l.status = yes ? 'approved' : 'declined'; row.remove(); const c = b.querySelector('[data-ncount]'); c.textContent = b.querySelectorAll('.need').length; M.flash(c); Shell.refreshCounts(); UI.toast(yes ? `Approved ${DB.p(l.who).first}’s ${l.type.toLowerCase()}` : 'Declined', { ic: yes ? 'check' : 'close', undo: () => { l.status = 'open'; Shell.refresh(); Shell.refreshCounts(); } }); };
      if (RM()) return done();
      g.timeline({ onComplete: done }).to(row, { x: yes ? 30 : -30, opacity: 0, duration: 0.28, ease: 'power2.in' }).to(row, { height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, duration: 0.28, ease: 'power3.inOut' });
    });
    b.querySelectorAll('[data-go]').forEach((x) => x.addEventListener('click', () => (location.hash = x.dataset.go)));
    return 'custom';
  }

  const hour = new Date().getHours();
  Pages.today = {
    head: () => ({ title: `Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, ${DB.me.first}`, sub: `<b>${new Set(DB.shifts.filter((s) => s.day === 3 && s.who && !s.sick).map((s) => s.who)).size} people</b> are on across six sites today, <b>${DB.shifts.filter((s) => s.day === 3 && (!s.who || s.sick)).length} shifts</b> still need cover, and the October pay run wants approving by Thursday.`,
      actions: btn('Kudos', { ic: 'clap', attrs: 'data-kudos' }) + btn('Add a shift', { cls: 'btn--primary magnetic', ic: 'plus', attrs: 'data-addshift' }) }),
    headMount: (h) => { h.querySelector('[data-kudos]')?.addEventListener('click', (e) => Shell.Forms.kudos(e.currentTarget)); h.querySelector('[data-addshift]')?.addEventListener('click', (e) => Shell.Forms.shift(e.currentTarget)); },
    body, mount,
  };
  window.Today = { sync: () => {} };
})();
