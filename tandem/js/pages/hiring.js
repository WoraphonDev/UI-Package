/* ==========================================================================
   Tandem · pages/hiring.js — Pipeline · Openings · Interviews
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av, avs, tag, btn, steps } = UI;

  const st = { role: 'all', day: 0 };
  const STAGES = DB.stages; // [id, label]
  const stageIdx = (id) => STAGES.findIndex(([s]) => s === id);
  const stars = (n) => `<span class="stars" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
  const roles = () => [...new Set(DB.candidates.map((c) => c.role))];

  /* ---------------- pipeline ---------------- */
  const ccard = (c) => `<article class="ccard" data-cid="${c.id}" tabindex="0" aria-label="${esc(c.name)}, ${esc(c.role)}">
      <div class="ccard__top">${av(c, 'sm')}<span class="cell__text"><b>${esc(c.name)}</b><small>${esc(c.role)} · ${esc(DB.site(c.site).short)}</small></span></div>
      ${stars(c.stars)}
      <div class="ccard__foot"><span class="tag tag--plain">${icon(c.stage === 'trial' ? 'coffee' : c.stage === 'screen' ? 'phone' : 'tag')}${esc(c.source)} · ${esc(c.when)}</span>${c.stage !== 'hired' ? `<button type="button" class="ccard__go" aria-label="Move to next stage" data-go>${icon('arrowR')}</button>` : ''}</div>
    </article>`;
  const board = () => STAGES.map(([id, label]) => {
    const list = DB.candidates.filter((c) => c.stage === id && (st.role === 'all' || c.role === st.role));
    return `<section class="kcol kcol--${id}" data-stage="${id}" aria-label="${label}">
      <header class="kcol__head"><b>${label}</b><span class="kcol__n">${list.length}</span></header>
      <div class="kcol__list">${list.map(ccard).join('') || `<div class="kcol__drop">${icon(id === 'hired' ? 'sparkle' : 'plus')}Drop here</div>`}</div>
    </section>`;
  }).join('');
  const roleChips = () => `<div class="chips">${[['all', 'All roles', DB.candidates.length], ...roles().map((r) => [r, r, DB.candidates.filter((c) => c.role === r).length])]
    .map(([id, l, n]) => `<button type="button" class="chip" data-role="${esc(id)}" aria-pressed="${st.role === id}">${esc(l)}<span class="badge">${n}</span></button>`).join('')}</div>`;
  const pipeline = () => `<div class="toolbar">${roleChips()}<span class="toolbar__grow"></span>${btn('Candidate', { cls: 'btn--primary', ic: 'plus', attrs: 'data-addcand' })}</div>
    <div class="kboard" data-board>${board()}</div>
    <p class="hint">${icon('grip')}Drag a card to another column, or press its arrow to move it on.</p>`;

  function mountPipeline(body) {
    const boardEl = body.querySelector('[data-board]');
    const enter = (delay = 0.15) => { if (!RM()) g.fromTo(boardEl.querySelectorAll('.ccard'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: { each: 0.03, from: 'start' }, delay, clearProps: 'transform,opacity' }); };
    const draw = () => { boardEl.innerHTML = board(); };
    const popCount = (stage) => { const n = boardEl.querySelector(`.kcol[data-stage="${stage}"] .kcol__n`); n && !RM() && g.fromTo(n, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }); };
    const land = (id, rect) => {
      const el = boardEl.querySelector(`.ccard[data-cid="${id}"]`); if (!el || !rect || RM()) return;
      el.classList.add('is-landing'); const n = el.getBoundingClientRect();
      g.set(el, { position: 'relative', zIndex: 5 });
      g.timeline({ onComplete: () => { g.set(el, { clearProps: 'position,zIndex' }); el.classList.remove('is-landing'); } })
        .fromTo(el, { x: rect.left - n.left, y: rect.top - n.top, rotation: 3 }, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'power3.out' })
        .fromTo(el, { scale: 1.04 }, { scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }, 0);
    };
    const move = (c, to, rect) => {
      const from = c.stage; if (from === to) return false;
      c.stage = to; draw(); land(c.id, rect); popCount(to); popCount(from); Shell.refreshCounts();
      const label = STAGES[stageIdx(to)][1];
      UI.toast(to === 'hired' ? `${esc(c.name)} hired 🎉 · onboarding checklist ready` : `${esc(c.name.split(' ')[0])} moved to ${label}`, { ic: to === 'hired' ? 'sparkle' : 'arrowR', undo: () => { c.stage = from; const r = boardEl.querySelector(`.ccard[data-cid="${c.id}"]`)?.getBoundingClientRect(); draw(); land(c.id, r); popCount(from); Shell.refreshCounts(); } });
      return true;
    };
    boardEl.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.ccard'); if (!el || e.target.closest('[data-go]')) return;
      const c = DB.candidates.find((x) => x.id === el.dataset.cid);
      M.drag(el, e, { lift: { rotation: 2.5, scale: 1.03 }, targets: '.kcol', onDrop: (over, rect) => move(c, over.dataset.stage, rect), onClick: () => candidate(c, move) });
    });
    boardEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      const el = b.closest('.ccard'); const c = DB.candidates.find((x) => x.id === el.dataset.cid);
      M.pop(b); move(c, STAGES[Math.min(STAGES.length - 1, stageIdx(c.stage) + 1)][0], el.getBoundingClientRect());
    });
    boardEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.ccard')) candidate(DB.candidates.find((x) => x.id === e.target.dataset.cid), move); });
    body.querySelectorAll('.chip[data-role]').forEach((ch) => ch.addEventListener('click', () => {
      if (st.role === ch.dataset.role) return; st.role = ch.dataset.role;
      body.querySelectorAll('.chip[data-role]').forEach((x) => x.setAttribute('aria-pressed', x === ch)); M.pop(ch);
      draw(); enter(0);
    }));
    body.querySelector('[data-addcand]').addEventListener('click', (e) => addCandidate(e.currentTarget, () => { draw(); const el = boardEl.querySelector('.kcol[data-stage="applied"] .ccard:last-child'); el && !RM() && g.fromTo(el, { opacity: 0, scale: 0.8, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(2)', clearProps: 'transform,opacity' }); popCount('applied'); Shell.refreshCounts(); }));
    M.slide(body.querySelectorAll('.toolbar > *, .toolbar .chip'), { y: 8, stagger: 0.02 });
    M.rise(boardEl.querySelectorAll('.kcol'), { stagger: 0.05, y: 18 });
    enter();
  }
  function addCandidate(anchor, done) {
    const f = (l, i) => `<label class="field"><span>${l}</span>${i}</label>`;
    UI.modal({ title: 'Add a candidate', sub: 'They start in Applied.', anchor,
      body: `${f('Name', '<input class="input" data-n placeholder="e.g. Fah Siri" data-autofocus>')}<div class="grid2">${f('Role', `<select class="input" data-r>${roles().map((r) => `<option>${esc(r)}</option>`).join('')}</select>`)}${f('Shop', `<select class="input" data-s>${DB.sites.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>`)}</div>${f('Source', '<select class="input" data-src><option>Website</option><option>Referral</option><option>Instagram</option><option>Walk-in</option></select>')}`,
      foot: `${btn('Cancel', { attrs: 'data-close' })}${btn('Add', { cls: 'btn--primary', ic: 'plus', attrs: 'data-ok' })}`,
      onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
        const n = el.querySelector('[data-n]'); if (!n.value.trim()) { M.shake(n.closest('.field')); n.focus(); return; }
        const name = n.value.trim(); const id = 'c' + Date.now();
        DB.candidates.push({ id, name, ini: name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), tone: 'sky', role: el.querySelector('[data-r]').value, site: el.querySelector('[data-s]').value, stage: 'applied', stars: 3, source: el.querySelector('[data-src]').value, when: 'Just now' });
        close(); setTimeout(done, 220); UI.toast(`${esc(name)} added to Applied`, { ic: 'user' });
      }) });
  }
  function candidate(c, move) {
    const i = stageIdx(c.stage); const next = STAGES[i + 1];
    UI.drawer({ title: esc(c.name), sub: `${esc(c.role)} · ${esc(DB.site(c.site).name)}`, head: av(c, 'lg'),
      body: `<div class="dsec">${stars(c.stars)}<div class="tags">${tag(STAGES[i][1], 'accent')}${tag(c.source, 'plain', false)}</div></div>
        <div class="dsec"><h4>Stage</h4>${steps(STAGES.map(([, l]) => l), i, true)}</div>
        <div class="dsec"><h4>Details</h4><dl class="dl"><dt>Applied</dt><dd>${esc(c.when)}</dd><dt>Role</dt><dd>${esc(c.role)}</dd><dt>Shop</dt><dd>${UI.sitedot(c.site)} ${esc(DB.site(c.site).name)}</dd><dt>Source</dt><dd>${esc(c.source)}</dd></dl></div>
        <div class="dsec"><h4>Notes</h4><textarea class="input" rows="4" placeholder="How did it go?">${c.stage === 'trial' ? 'Fast on the bar, calm with the queue. Check weekend availability.' : ''}</textarea></div>`,
      foot: `${btn('Reject', { cls: 'btn--ghost', ic: 'close', attrs: 'data-a="reject"' })}${next ? btn(`Move to ${next[1]}`, { cls: 'btn--primary', ic: 'arrowR', attrs: 'data-a="next"' }) : btn('Hired', { cls: 'btn--primary', ic: 'check', attrs: 'data-close' })}`,
      onMount: (el, close) => el.querySelector('.drawer__foot').addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'next') { close(); setTimeout(() => move(c, next[0], document.querySelector(`.ccard[data-cid="${c.id}"]`)?.getBoundingClientRect()), 250); }
        if (b.dataset.a === 'reject') { close(); UI.toast(`Sent a kind no to ${esc(c.name.split(' ')[0])}`, { ic: 'mail' }); }
      }) });
  }

  /* ---------------- openings ---------------- */
  const FUN = ['Applied', 'Screen', 'Trial', 'Offer', 'Hired'];
  const statusTone = { Open: 'good', Paused: 'warn', Filled: 'plain' };
  const openingInner = (o) => {
    const max = Math.max(1, o.funnel[0]); const owner = DB.p(o.owner); const total = o.funnel.reduce((a, b) => a + b, 0);
    return `<div class="opening__head"><div class="cell__text"><b>${esc(o.role)}</b><small>${esc(DB.site(o.site).name)} · ${esc(o.type)}</small></div>${tag(o.status, statusTone[o.status])}</div>
      <p class="opening__desc">${esc(o.desc)}</p>
      <div class="opening__pay">${icon('wallet')}<b>${esc(o.pay)}</b><span class="muted">· posted ${esc(o.posted)}</span></div>
      <div class="ofunnel">${o.funnel.map((n, k) => `<div class="ofunnel__seg"><span class="ofunnel__track"><i style="width:${Math.max(n ? 8 : 0, (n / max) * 100)}%"></i></span><b>${n}</b><small>${FUN[k]}</small></div>`).join('')}</div>
      <div class="opening__foot">${UI.cell(owner, `hiring · ${total} candidates`)}<span class="opening__acts">${o.status === 'Filled' ? btn('Re-open', { cls: 'btn--sm', ic: 'refresh', attrs: 'data-a="reopen"' }) : `${btn(o.status === 'Paused' ? 'Re-open' : 'Pause', { cls: 'btn--sm', ic: o.status === 'Paused' ? 'play' : 'pause', attrs: `data-a="${o.status === 'Paused' ? 'reopen' : 'pause'}"` })}${btn('Filled', { cls: 'btn--sm btn--dark', ic: 'check', attrs: 'data-a="filled"' })}`}</span></div>`;
  };
  const openings = () => `<div class="grid grid--3 openings">${DB.openings.map((o) => `<section class="card opening ${o.status === 'Filled' ? 'is-filled' : ''}" data-lift data-oid="${o.id}">${openingInner(o)}</section>`).join('')}</div>`;
  function mountOpenings(body) {
    M.rise(body.querySelectorAll('.opening'), { stagger: 0.05 });
    M.growX(body.querySelectorAll('.ofunnel i'), { stagger: 0.03, delay: 0.25, duration: 0.8 });
    const update = (card, o) => {
      card.innerHTML = openingInner(o); card.classList.toggle('is-filled', o.status === 'Filled');
      M.flash(card.querySelector('.opening__head .tag')); M.pop(card.querySelector('.opening__head .tag'));
      M.growX(card.querySelectorAll('.ofunnel i'), { stagger: 0.03, delay: 0.05, duration: 0.6 });
      Shell.refreshCounts();
    };
    body.querySelector('.openings').addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const card = b.closest('.opening'); const o = DB.openings.find((x) => x.id === card.dataset.oid); const prev = o.status;
      if (b.dataset.a === 'pause') { o.status = 'Paused'; update(card, o); UI.toast(`${esc(o.role)} paused · hidden from the careers page`, { ic: 'pause', undo: () => { o.status = prev; update(card, o); } }); }
      if (b.dataset.a === 'reopen') { o.status = 'Open'; update(card, o); UI.toast(`${esc(o.role)} is open again`, { ic: 'play' }); }
      if (b.dataset.a === 'filled') UI.modal({ title: 'Mark as filled?', sub: `${esc(o.role)} · ${esc(DB.site(o.site).name)}`, anchor: b, size: 'sm',
        body: `<p class="muted">The role comes off the careers page and the ${o.funnel.slice(0, 3).reduce((a, n) => a + n, 0)} candidates still in play get a kind message.</p>`,
        foot: `${btn('Cancel', { attrs: 'data-close' })}${btn('Mark filled', { cls: 'btn--primary', ic: 'check', attrs: 'data-ok' })}`,
        onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { close(); setTimeout(() => { o.status = 'Filled'; o.funnel[4] = Math.max(1, o.funnel[4]); update(card, o); UI.toast(`${esc(o.role)} filled 🎉`, { ic: 'sparkle', undo: () => { o.status = prev; update(card, o); } }); }, 200); }) });
    });
  }

  /* ---------------- interviews ---------------- */
  const dayDate = (i) => new Date(2026, 10, 4 + i);
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayName = (i) => { const d = dayDate(i); return i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`; };
  const kindIcon = { Phone: 'phone', Trial: 'coffee', 'In person': 'user' };
  const open = (d) => DB.interviews.filter((x) => x.day === d && !x.done).length;
  const strip = () => `<div class="istrip" role="tablist" aria-label="Next two weeks"><span class="istrip__thumb"></span>${Array.from({ length: 14 }, (_, i) => { const d = dayDate(i); const n = open(i); return `<button type="button" role="tab" data-day="${i}" aria-selected="${i === st.day}" class="${d.getDay() % 6 === 0 ? 'is-weekend' : ''}"><small>${WD[d.getDay()]}</small><b>${d.getDate()}</b><i class="istrip__dots">${'<em></em>'.repeat(Math.min(3, n))}</i></button>`; }).join('')}</div>`;
  const irow = (iv) => {
    const c = DB.candidates.find((x) => x.id === iv.cand);
    return `<div class="irow ${iv.done ? 'is-done' : ''}" data-iid="${iv.id}">
      <div class="irow__time"><b>${iv.time}</b><small>${iv.dur}</small></div>
      <span class="irow__ico kind--${iv.kind.replace(' ', '').toLowerCase()}">${icon(kindIcon[iv.kind])}</span>
      <div class="cell__text irow__what"><b>${esc(c.name)} · ${esc(iv.what)}</b><small>${esc(c.role)} · ${esc(DB.site(c.site).short)}</small></div>
      ${avs(iv.with)}
      <span class="irow__acts">${btn('Notes', { cls: 'btn--sm', ic: 'edit', attrs: 'data-a="notes"' })}${iv.done ? tag('Passed', 'good') : btn('Pass', { cls: 'btn--sm btn--primary', ic: 'arrowR', attrs: 'data-a="pass"' })}</span>
    </div>`;
  };
  const interviews = () => {
    const days = [...new Set(DB.interviews.map((x) => x.day))].sort((a, b) => a - b);
    return `${strip()}<div class="igroups">${days.map((d) => { const list = DB.interviews.filter((x) => x.day === d).sort((a, b) => a.time.localeCompare(b.time)); return `<section class="card igroup" data-group="${d}">${UI.chead(dayName(d), `${list.length} booked`)}<div class="ilist">${list.map(irow).join('')}</div></section>`; }).join('')}</div>`;
  };
  function mountInterviews(body) {
    const stripEl = body.querySelector('.istrip'); const thumb = stripEl.querySelector('.istrip__thumb');
    const cur = () => stripEl.querySelector(`[data-day="${st.day}"]`);
    M.indicator(thumb, cur(), { animate: false, radius: 14 }); M.trackIndicator(thumb, cur, { radius: 14 });
    M.slide(stripEl.querySelectorAll('button'), { y: 10, stagger: 0.02 });
    M.rise(body.querySelectorAll('.igroup'), { stagger: 0.06, delay: 0.1 });
    M.slide(body.querySelectorAll('.irow'), { x: -10, y: 0, stagger: 0.04, delay: 0.25 });
    const refreshDots = () => stripEl.querySelectorAll('[data-day]').forEach((b) => { b.querySelector('.istrip__dots').innerHTML = '<em></em>'.repeat(Math.min(3, open(+b.dataset.day))); });
    stripEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]'); if (!b) return;
      st.day = +b.dataset.day; stripEl.querySelectorAll('[data-day]').forEach((x) => x.setAttribute('aria-selected', x === b));
      M.indicator(thumb, b, { radius: 14 }); M.pop(b);
      body.querySelectorAll('.igroup').forEach((gr) => gr.classList.toggle('is-picked', +gr.dataset.group === st.day));
      const gr = body.querySelector(`.igroup[data-group="${st.day}"]`);
      if (gr) { gr.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' }); M.slide(gr.querySelectorAll('.irow'), { x: -10, y: 0, stagger: 0.05, delay: 0.15 }); }
      else UI.toast(`Nothing booked on ${dayName(st.day)}`, { ic: 'clock' });
    });
    body.querySelector('.igroups').addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const row = b.closest('.irow'); const iv = DB.interviews.find((x) => x.id === row.dataset.iid); const c = DB.candidates.find((x) => x.id === iv.cand);
      if (b.dataset.a === 'notes') UI.popover(b, `<div class="inote"><b>${esc(c.name)}</b><small class="muted">${esc(iv.what)} · ${iv.time}</small><textarea class="input" rows="4" placeholder="Strengths, worries, next step">${esc(iv.note || '')}</textarea><div class="inote__foot">${btn('Save', { cls: 'btn--sm btn--primary', ic: 'check', attrs: 'data-save' })}</div></div>`,
        { align: 'end', label: 'Notes', onMount: (el, close) => el.querySelector('[data-save]').addEventListener('click', () => { iv.note = el.querySelector('textarea').value; close(); UI.toast('Notes saved', { ic: 'edit' }); }) });
      if (b.dataset.a === 'pass') {
        const prevStage = c.stage; iv.done = true; row.classList.add('is-done'); M.pop(b);
        const i = stageIdx(c.stage); if (i < STAGES.length - 1) c.stage = STAGES[i + 1][0];
        const acts = row.querySelector('.irow__acts'); b.outerHTML = tag('Passed', 'good'); M.pop(acts.lastElementChild); M.flash(acts.lastElementChild);
        refreshDots(); Shell.refreshCounts();
        UI.toast(`${esc(c.name.split(' ')[0])} passed · now in ${STAGES[stageIdx(c.stage)][1]}`, { ic: 'arrowR', undo: () => { iv.done = false; c.stage = prevStage; row.outerHTML = irow(iv); refreshDots(); Shell.refreshCounts(); } });
      }
    });
  }

  /* ---------------- page ---------------- */
  Pages.hiring = {
    head: (sub) => ({
      title: { pipeline: 'Hiring', openings: 'Openings', interviews: 'Interviews' }[sub],
      sub: {
        pipeline: `${DB.openings.filter((o) => o.status === 'Open').length} open roles · drag a candidate to move them on.`,
        openings: 'Every role we’re hiring for, and how far each one has got.',
        interviews: 'Phone screens, trial shifts and sit-downs for the next two weeks.',
      }[sub],
      actions: btn('Open a role', { cls: 'btn--primary magnetic', ic: 'plus', attrs: 'data-openrole' }),
    }),
    counts: () => ({ pipeline: DB.candidates.filter((c) => c.stage === 'applied').length, openings: DB.openings.filter((o) => o.status === 'Open').length, interviews: DB.interviews.filter((x) => !x.done).length }),
    headMount: (ph) => { const b = ph.querySelector('[data-openrole]'); if (b && !b.__b) { b.__b = true; b.addEventListener('click', () => Shell.Forms.role(b)); } },
    body: (sub) => (sub === 'openings' ? openings() : sub === 'interviews' ? interviews() : pipeline()),
    mount: (body, sub) => { (sub === 'openings' ? mountOpenings : sub === 'interviews' ? mountInterviews : mountPipeline)(body); return 'custom'; },
  };
})();
