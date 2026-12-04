/* ==========================================================================
   Tandem · pages/reviews.js — Check-ins · Goals · Kudos
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av } = UI;
  const Pages = (window.Pages = window.Pages || {});

  // four stages: 0 not started · 1 self review · 2 with manager · 3 signed off
  Object.keys(DB.reviews).forEach((k) => (DB.reviews[k] = Math.min(3, DB.reviews[k])));
  const STAGE = ['Not started', 'Self review', 'With manager', 'Signed off'];
  const ACTION = ['Nudge', 'Send to manager', 'Sign off'];
  const LEAD = { ari: 'p1', tlr: 'p6', slm: 'p11', rvs: 'p14', nmn: 'p19', bkh: 'p23' };
  const manager = (p) => (p.id === 'p0' ? null : LEAD[p.site] === p.id ? 'p0' : LEAD[p.site]);
  const counts = () => [0, 1, 2, 3].map((s) => DB.people.filter((p) => DB.reviews[p.id] === s).length);
  let shop = 'all', goalKind = 'All', kudoTag = 'All';

  /* ---------------- check-ins ---------------- */
  const stageCell = (st) => `<span class="rvstage rvstage--${st}"><span class="dashes">${[0, 1, 2, 3].map((i) => `<i class="${i <= st ? 'is-on' : ''}"></i>`).join('')}</span><em>${STAGE[st]}</em></span>`;
  const actCell = (id, st) => (st >= 3 ? UI.tag('Done', 'good') : UI.btn(ACTION[st], { cls: `btn--sm ${st === 2 ? 'btn--primary' : ''}`, attrs: `data-adv="${id}"` }));
  const row = (p) => {
    const st = DB.reviews[p.id], m = manager(p);
    return `<tr data-id="${p.id}"><td><span class="cell linkcell" data-person="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></span></td>
      <td class="muted">${UI.sitedot(p.site)} ${DB.site(p.site).short}</td>
      <td>${m ? `<span class="cell">${av(DB.p(m), 'sm')}<span class="cell__text"><b>${esc(DB.p(m).name)}</b></span></span>` : '<span class="muted">Owner · no check-in</span>'}</td>
      <td data-stage>${stageCell(st)}</td><td class="r" data-act>${actCell(p.id, st)}</td></tr>`;
  };
  const rowsHTML = () => DB.people.filter((p) => shop === 'all' || p.site === shop).map(row).join('');

  function cycleBody() {
    const c = counts(), n = DB.people.length, f = c[3] / n;
    return `<section class="card rvcycle">
        <div class="rvcycle__ring">${UI.ring(f, 128, 11, UI.num(Math.round(f * 100), '', '%'))}<small>signed off</small></div>
        <div class="rvcycle__main">
          <div class="rvcycle__text"><h2>Mid-year check-ins 2026</h2><p>A 30-minute chat for everyone: what went well, what’s next, one thing we can do better. Due Friday 28 November.</p></div>
          <div class="rvstats">${STAGE.map((l, i) => `<div class="rvstat rvstat--${i}"><span class="rvtrack"><i class="rvtrack__fill" data-f="${c[i] / n}"></i></span><b data-stat="${i}">${UI.num(c[i])}</b><small>${l}</small></div>`).join('')}</div>
        </div>
      </section>
      <section class="card card--flush">
        ${UI.chead('Everyone', `${n} people`, `<select class="input input--sm" data-shop aria-label="Shop"><option value="all">All shops</option>${DB.sites.map((s) => `<option value="${s.id}" ${s.id === shop ? 'selected' : ''}>${s.name}</option>`).join('')}</select>`)}
        <div class="table-wrap"><table class="table rvtable"><thead><tr><th>Person</th><th>Shop</th><th>With</th><th>Stage</th><th></th></tr></thead><tbody>${rowsHTML()}</tbody></table></div>
      </section>`;
  }

  function syncStats(body) {
    const c = counts(), n = DB.people.length, f = c[3] / n;
    c.forEach((v, i) => {
      const el = body.querySelector(`[data-stat="${i}"] [data-count]`); if (el && +el.dataset.count !== v) { el.dataset.count = v; M.count(el, v); M.flash(el.parentElement); }
      const fill = body.querySelectorAll('.rvtrack__fill')[i]; fill && g.to(fill, { scaleX: v / n, duration: D(0.6), ease: 'power3.out' });
    });
    const ring = body.querySelector('.ring__fg');
    if (ring) {
      const len = +ring.dataset.len, st = { v: ring.__f ?? +ring.dataset.f };
      ring.__f = f; ring.dataset.f = f;
      RM() ? ring.setAttribute('stroke-dashoffset', len * (1 - f)) : g.to(st, { v: f, duration: 0.8, ease: 'expo.out', onUpdate: () => ring.setAttribute('stroke-dashoffset', String(len * (1 - st.v))) });
      const pct = body.querySelector('.ring b [data-count]'); pct && M.count(pct, Math.round(f * 100), (v) => Math.round(v) + '%', { duration: 0.8 });
    }
    Shell.refreshCounts();
  }
  function updateRow(id, popBtn = true) {
    const tr = document.querySelector(`.rvtable tr[data-id="${id}"]`); if (!tr) return;
    const st = DB.reviews[id];
    tr.querySelector('[data-stage]').innerHTML = stageCell(st);
    tr.querySelector('[data-act]').innerHTML = actCell(id, st);
    M.flash(tr.querySelector('.rvstage em'));
    if (!RM()) g.fromTo(tr.querySelectorAll('.dashes i.is-on'), { scaleX: 0.3 }, { scaleX: 1, duration: 0.45, ease: 'back.out(2.5)', stagger: 0.04, transformOrigin: '0 50%', clearProps: 'transform' });
    popBtn && M.pop(tr.querySelector('[data-act] > *'));
  }
  function mountCycle(body) {
    M.rise(body.querySelectorAll('.card'), { stagger: 0.06 });
    const fills = body.querySelectorAll('.rvtrack__fill');
    if (!RM()) g.fromTo(fills, { scaleX: 0 }, { scaleX: (i, el) => +el.dataset.f, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.25, transformOrigin: '0 50%' });
    else fills.forEach((f) => g.set(f, { scaleX: +f.dataset.f }));
    M.slide(body.querySelectorAll('.rvstat'), { y: 10, stagger: 0.06, delay: 0.15 });
    M.slide(body.querySelectorAll('tbody tr'), { stagger: 0.015, delay: 0.3 });
    const ring = body.querySelector('.ring__fg'); if (ring) ring.__f = +ring.dataset.f;

    body.querySelector('[data-shop]').addEventListener('change', (e) => {
      shop = e.target.value; const tb = body.querySelector('tbody');
      tb.innerHTML = rowsHTML(); M.slide(tb.children, { stagger: 0.015 });
    });
    body.querySelector('tbody').addEventListener('click', (e) => {
      const b = e.target.closest('[data-adv]'); if (!b) return;
      const id = b.dataset.adv, p = DB.p(id), before = DB.reviews[id];
      DB.reviews[id] = Math.min(3, before + 1);
      updateRow(id); syncStats(body);
      const msg = before === 0 ? `Nudged ${esc(p.first)} to start the self review` : before === 1 ? `${esc(p.first)}’s review sent to ${esc(DB.p(manager(p))?.first ?? 'their manager')}` : `${esc(p.first)}’s check-in signed off`;
      UI.toast(msg, { ic: before === 2 ? 'check' : 'send', undo: () => { DB.reviews[id] = before; updateRow(id, false); syncStats(body); } });
    });
    return 'custom';
  }

  /* ---------------- goals ---------------- */
  const KINDS = ['All', 'Group', 'Shop', 'Bakehouse', 'Personal'];
  const KTONE = { Group: 'accent', Shop: 'plain', Bakehouse: 'warn', Personal: 'good' };
  const goalCard = (x) => {
    const o = DB.p(x.owner), pct = Math.round(x.f * 100);
    return `<section class="card goal ${x.behind ? 'is-behind' : ''}" data-lift data-goal="${x.id}">
      <div class="goal__top">${x.behind ? UI.tag('Behind', 'bad') : ''}${UI.tag(x.kind, KTONE[x.kind] || 'plain', false)}</div>
      <h3>${esc(x.title)}</h3>
      <div class="goal__nums"><b data-pct>${pct}%</b><small>due ${x.due}</small></div>
      <div class="gbar2" role="slider" tabindex="0" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i data-f="${x.f}" style="transform:scaleX(0)"></i><span class="gbar2__knob"></span></div>
      <div class="goal__owner" data-person="${o.id}">${av(o, 'sm')}<small>${esc(o.name)} · ${DB.site(o.site).short}</small></div>
    </section>`;
  };
  function goalsBody() {
    const list = DB.goals.filter((x) => goalKind === 'All' || x.kind === goalKind);
    return `<div class="toolbar"><div class="chips">${KINDS.map((k) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="${k === goalKind}">${k}${k === 'All' ? `<span class="badge">${DB.goals.length}</span>` : ''}</button>`).join('')}</div></div>
      <div class="goals">${list.map(goalCard).join('') || UI.empty('flag', 'No goals here yet', 'Pick another kind.')}</div>
      <p class="goals__hint">${icon('sparkle')} Drag a bar, or focus it and use the arrow keys, to update progress.</p>`;
  }
  function mountGoals(body) {
    M.rise(body.querySelectorAll('.goal'), { stagger: 0.05 });
    const bars = body.querySelectorAll('.gbar2 > i');
    if (!RM()) g.fromTo(bars, { scaleX: 0 }, { scaleX: (i, el) => +el.dataset.f, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.3, transformOrigin: '0 50%' });
    else bars.forEach((b) => g.set(b, { scaleX: +b.dataset.f }));
    body.querySelector('.chips').addEventListener('click', (e) => {
      const c = e.target.closest('[data-kind]'); if (!c || c.dataset.kind === goalKind) return;
      const dir = KINDS.indexOf(c.dataset.kind) > KINDS.indexOf(goalKind) ? 1 : -1;
      M.pop(c); goalKind = c.dataset.kind;
      Shell.refresh({ swap: true, dir });
    });
    body.querySelectorAll('.gbar2').forEach((bar) => {
      const card = bar.closest('.goal'), goal = DB.goals.find((x) => x.id === card.dataset.goal);
      const fill = bar.querySelector('i'), pctEl = card.querySelector('[data-pct]');
      const set = (f, dur = 0.25) => {
        f = Math.round(Math.max(0, Math.min(1, f)) * 100) / 100;
        g.to(fill, { scaleX: f, duration: D(dur), ease: 'power3.out', overwrite: true });
        pctEl.textContent = Math.round(f * 100) + '%'; bar.setAttribute('aria-valuenow', Math.round(f * 100));
        return f;
      };
      const fromX = (x) => { const r = bar.getBoundingClientRect(); return (x - r.left) / r.width; };
      const save = (f) => { const was = goal.f; goal.f = f; if (f >= 0.6 && goal.behind) { goal.behind = false; card.classList.remove('is-behind'); card.querySelector('.tag--bad')?.remove(); } M.flash(pctEl); return was; };
      bar.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return; e.preventDefault(); bar.setPointerCapture(e.pointerId); bar.classList.add('is-sliding');
        let f = set(fromX(e.clientX));
        const mv = (ev) => (f = set(fromX(ev.clientX)));
        const up = () => {
          bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up);
          bar.classList.remove('is-sliding');
          const was = save(f);
          UI.toast(`Progress saved · ${Math.round(f * 100)}%`, { ic: 'flag', undo: () => { goal.f = was; set(was, 0.5); } });
        };
        bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
      });
      bar.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.05 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.05 : 0;
        if (!d) return; e.preventDefault(); save(set(goal.f + d));
      });
    });
    return 'custom';
  }

  /* ---------------- kudos ---------------- */
  const kudoCard = (k) => {
    const to = DB.p(k.to), from = DB.p(k.from);
    return `<section class="card kudo kudo--${k.tone}" data-lift data-kudo="${k.id}">
      <div class="kudo__to" data-person="${to.id}">${av(to)}<span class="cell__text"><b>${esc(to.name)}</b><small>${esc(to.role)} · ${DB.site(to.site).short}</small></span></div>
      ${UI.tag(k.tag, 'plain', false)}
      <blockquote>“${esc(k.text)}”</blockquote>
      <div class="kudo__foot"><span class="cell">${av(from, 'sm')}<small>${esc(from.first)} · ${k.when}</small></span>
        <button type="button" class="clap ${k.mine ? 'is-clapped' : ''}" aria-label="Clap for ${esc(to.first)}">${icon('clap')}<b>${k.claps}</b></button></div>
    </section>`;
  };
  function kudosBody() {
    const tags = ['All', ...new Set(DB.kudos.map((k) => k.tag))];
    const list = DB.kudos.filter((k) => kudoTag === 'All' || k.tag === kudoTag);
    return `<div class="toolbar kudos__bar"><div class="chips">${tags.map((t) => `<button type="button" class="chip" data-tag="${esc(t)}" aria-pressed="${t === kudoTag}">${esc(t)}</button>`).join('')}</div>
      ${UI.btn('Send kudos', { cls: 'btn--primary magnetic', ic: 'clap', attrs: 'data-send' })}</div>
      <div class="kudos">${list.map(kudoCard).join('') || UI.empty('clap', 'No kudos with this tag yet', 'Be the first to send one.')}</div>`;
  }
  function mountKudos(body) {
    M.deal(body.querySelectorAll('.kudo'));
    const tags = ['All', ...new Set(DB.kudos.map((k) => k.tag))];
    body.querySelector('.chips').addEventListener('click', (e) => {
      const c = e.target.closest('[data-tag]'); if (!c || c.dataset.tag === kudoTag) return;
      const dir = tags.indexOf(c.dataset.tag) > tags.indexOf(kudoTag) ? 1 : -1;
      M.pop(c); kudoTag = c.dataset.tag; Shell.refresh({ swap: true, dir });
    });
    body.querySelector('[data-send]').addEventListener('click', (e) => Shell.Forms.kudos(e.currentTarget));
    body.querySelector('.kudos').addEventListener('click', (e) => {
      const b = e.target.closest('.clap'); if (!b) return;
      const k = DB.kudos.find((x) => x.id === b.closest('.kudo').dataset.kudo);
      k.claps++; k.mine = true; b.classList.add('is-clapped');
      const n = b.querySelector('b'); n.textContent = k.claps; M.flash(n);
      if (!RM()) g.fromTo(b.querySelector('svg'), { rotation: -18, scale: 1.3 }, { rotation: 0, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)', overwrite: true });
    });
    return 'custom';
  }

  Pages.reviews = {
    head: (sub) => ({
      cycle: { title: 'Reviews', sub: 'The mid-year check-in: who’s had theirs, and what’s next.', actions: UI.btn('Nudge everyone', { ic: 'send', attrs: 'data-nudge' }) },
      goals: { title: 'Goals', sub: 'What the group, each shop and each person is working towards.', actions: UI.btn('New goal', { cls: 'btn--primary magnetic', ic: 'plus', attrs: 'data-goal' }) },
      kudos: { title: 'Kudos', sub: 'Thank-yous, said out loud. Clap for the ones you like.', actions: '' },
    }[sub]),
    counts: () => ({ cycle: DB.people.filter((p) => DB.reviews[p.id] < 3).length }),
    body: (sub) => (sub === 'goals' ? goalsBody() : sub === 'kudos' ? kudosBody() : cycleBody()),
    mount: (body, sub) => (sub === 'goals' ? mountGoals(body) : sub === 'kudos' ? mountKudos(body) : mountCycle(body)),
    headMount: (ph) => {
      ph.querySelector('[data-nudge]')?.addEventListener('click', (e) => {
        const n = DB.people.filter((p) => DB.reviews[p.id] === 0).length; M.pop(e.currentTarget);
        n ? UI.toast(`Nudged ${n} people who haven’t started`, { ic: 'send' }) : UI.toast('Everyone has started', { ic: 'check' });
      });
      ph.querySelector('[data-goal]')?.addEventListener('click', (e) => UI.modal({ title: 'New goal', anchor: e.currentTarget,
        body: `<label class="field"><span>Goal</span><input class="input" placeholder="e.g. Open on time every day in December" data-autofocus></label>${UI.seg('kind', ['Group', 'Shop', 'Bakehouse', 'Personal'], 'Shop')}<label class="field"><span>Due</span><input class="input" type="date" value="2026-12-31"></label>`,
        foot: `${UI.btn('Cancel', { attrs: 'data-close' })}${UI.btn('Add goal', { cls: 'btn--primary', ic: 'flag', attrs: 'data-ok' })}`,
        onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
          const t = el.querySelector('input'); if (!t.value.trim()) { M.shake(t.closest('.field')); t.focus(); return; }
          const kind = el.querySelector('.seg [aria-pressed="true"]')?.dataset.v || 'Shop';
          DB.goals.unshift({ id: 'g' + Date.now(), kind, title: t.value.trim(), f: 0, due: '31 Dec', owner: DB.me.id });
          close(); UI.toast('Goal added', { ic: 'flag' }); if (Shell.route().sub === 'goals') Shell.refresh({ swap: true });
        }) }));
    },
  };
})();
