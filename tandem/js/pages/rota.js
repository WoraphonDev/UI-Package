/* ==========================================================================
   Tandem · Rota — Day (gantt), Week (drag grid), Time off, Timesheets
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;
  const { icon, esc, av, cell, tag, btn, chead, seg, kpi, num, sitedot, hm } = UI;
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DLBL = ['Sun 1', 'Mon 2', 'Tue 3', 'Wed 4', 'Thu 5', 'Fri 6', 'Sat 7'];
  const state = { day: 3, range: 'all', sites: 'all', week: 0, tsMode: 'todo', q: '', wsite: 'all', shut: {} };
  const NOW = 9 + 42 / 60;

  /* ======================= GANTT (shared with Today) ======================= */
  const RANGES = { all: [4, 22], am: [4, 14], pm: [12, 22] };
  const Gantt = {
    html(opts = {}) {
      const [H0, H1] = RANGES[opts.range || 'all']; const span = H1 - H0;
      const sites = DB.sites.filter((s) => (opts.sites || 'all') === 'all' || s.id === opts.sites).slice(0, opts.limit || 6);
      const pct = (h) => ((Math.max(H0, Math.min(H1, h)) - H0) / span) * 100;
      const ticks = Array.from({ length: span + 1 }, (_, i) => H0 + i);
      const bar = (s) => {
        const p = DB.p(s.who); const l = pct(s.from), w = Math.max(2, pct(s.to) - l);
        return `<div class="gbar ${s.who ? '' : 'is-open'} ${s.sick ? 'is-sick' : ''} site--${DB.site(s.site).hue}" data-id="${s.id}" tabindex="0" style="left:${l}%;width:${w}%" aria-label="${esc(p?.name ?? 'Open shift')} ${hm(s.from)}–${hm(s.to)}">
          <span class="gbar__bg"></span><span class="gbar__label">${s.sick ? `${icon('alert')} Sick` : `<b>${hm(s.from)}–${hm(s.to)}</b><small>${esc(s.note || s.role)}</small>`}</span>${s.who && !s.sick ? `<i class="gbar__brk" style="left:${45}%"></i>` : ''}<span class="gbar__grip" aria-hidden="true"></span></div>`;
      };
      return `<div class="gantt" data-h0="${H0}" data-h1="${H1}" style="--span:${span}">
        <div class="gantt__head"><div class="gantt__corner">Shop · person</div><div class="gantt__ticks">${ticks.map((h) => `<span class="gantt__tick ${Math.floor(NOW) === h ? 'is-now' : ''}" style="left:${pct(h)}%">${String(h).padStart(2, '0')}</span>`).join('')}</div></div>
        <div class="gantt__body">
          ${sites.map((s) => {
            const rows = DB.shifts.filter((x) => x.site === s.id && x.day === state.day);
            const ppl = [...new Set(rows.filter((r) => r.who).map((r) => r.who))];
            const shut = state.shut[s.id];
            const cov = ticks.slice(0, -1).map((h) => { const have = rows.filter((r) => r.who && !r.sick && r.from <= h && r.to > h).length; const need = h >= +s.open.slice(0, 2) && h < +s.close.slice(0, 2) ? 2 : 0; return `<i class="${need && have < need ? 'is-short' : have ? 'is-ok' : ''}" style="--h:${Math.min(1, have / 3) || 0.12}" title="${String(h).padStart(2, '0')}:00 · ${have}/${need}"></i>`; }).join('');
            return `<section class="gantt__group site--${s.hue} ${shut ? 'is-shut' : ''}" data-site="${s.id}">
              <div class="gantt__ghead"><button type="button" class="gantt__gname">${icon('down', 'gantt__chev' + (shut ? ' is-shut' : ''))}${sitedot(s.id)}<b>${s.name}</b><small>${ppl.length} on</small></button><div class="gcov">${cov}</div></div>
              <div class="gantt__rows">${ppl.map((id) => { const p = DB.p(id); return `<div class="gantt__row" data-who="${id}" data-site="${s.id}"><div class="gantt__name" data-person="${id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.first)}</b><small>${esc(p.role)}</small></span></div><div class="gantt__track">${rows.filter((r) => r.who === id).map(bar).join('')}</div></div>`; }).join('')}
                ${rows.filter((r) => !r.who).map((r) => `<div class="gantt__row is-openrow" data-who="" data-site="${s.id}"><div class="gantt__name"><span class="av av--sm av--open">${icon('plus')}</span><span class="cell__text"><b class="link">Open shift</b><small>${esc(r.role)}</small></span></div><div class="gantt__track">${bar(r)}</div></div>`).join('')}
              </div></section>`;
          }).join('')}
          <span class="gantt__now" style="left:calc(var(--gname) + (100% - var(--gname)) * ${(NOW - H0) / span})"><b>${hm(NOW)}</b></span>
        </div></div>`;
    },
    enter(root) {
      if (RM()) return;
      g.fromTo(root.querySelectorAll('.gantt__tick'), { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', stagger: 0.02, clearProps: 'transform,opacity' });
      g.fromTo(root.querySelectorAll('.gcov i'), { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: 'back.out(2)', stagger: { each: 0.008, from: 'start' }, delay: 0.1, transformOrigin: '50% 100%', clearProps: 'transform' });
      const rows = $$('.gantt__row', root);
      rows.forEach((r, i) => {
        g.fromTo(r.querySelectorAll('.gbar__bg'), { scaleX: 0 }, { scaleX: 1, duration: 0.85, ease: 'expo.out', delay: 0.18 + i * 0.035, transformOrigin: '0 50%', clearProps: 'transform' });
        g.fromTo(r.querySelectorAll('.gbar__label, .gbar__grip, .gbar__brk'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', delay: 0.38 + i * 0.035, clearProps: 'transform,opacity' });
        g.fromTo(r.querySelectorAll('.gantt__name > *'), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', delay: 0.1 + i * 0.03, clearProps: 'transform,opacity' });
      });
      g.fromTo(root.querySelectorAll('.gantt__now'), { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.7, ease: 'expo.out', delay: 0.3 + rows.length * 0.035, transformOrigin: '50% 0', clearProps: 'transform,opacity' });
    },
    bind(root, onChange) {
      const gantt = root.querySelector('.gantt'); if (!gantt) return;
      const H0 = +gantt.dataset.h0, H1 = +gantt.dataset.h1;
      root.querySelectorAll('.gantt__gname').forEach((b) => b.addEventListener('click', () => {
        const grp = b.closest('.gantt__group'), id = grp.dataset.site; state.shut[id] = !state.shut[id];
        grp.classList.toggle('is-shut', state.shut[id]); b.querySelector('.gantt__chev').classList.toggle('is-shut', state.shut[id]);
        const rows = grp.querySelector('.gantt__rows');
        if (!RM()) {
          if (state.shut[id]) g.to(rows, { height: 0, opacity: 0, duration: 0.4, ease: 'power3.inOut' });
          else { g.fromTo(rows, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'height,opacity' }); M.slide(rows.children, { y: 8, stagger: 0.03 }); }
          g.fromTo(grp.querySelectorAll('.gcov i'), { scaleY: 0.55 }, { scaleY: 1, duration: 0.5, ease: 'back.out(3)', transformOrigin: '50% 100%', stagger: 0.012, clearProps: 'transform', delay: 0.2 });
        }
      }));
      root.querySelectorAll('.gbar').forEach((el) => {
        el.addEventListener('pointerdown', (e) => {
          if (e.button > 0) return;
          const mode = e.target.closest('.gbar__grip') ? 'end' : 'move';
          const s = DB.shifts.find((x) => x.id === el.dataset.id); if (s.sick) return click(s, el);
          const track = el.parentElement, tw = track.offsetWidth, perH = tw / (H1 - H0), bw = el.offsetWidth, bg = el.querySelector('.gbar__bg'), lab = el.querySelector('.gbar__label b');
          const sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch'; let started = false, armed = !touch, dx = 0, dy = 0, over = null;
          const snap = (h) => Math.round(h * 4) / 4;
          const lp = touch ? g.delayedCall(0.32, () => { armed = true; start(); }) : null;
          const rowsAll = $$('.gantt__row:not(.is-openrow)', root).map((r) => ({ el: r, rect: r.getBoundingClientRect() }));
          const start = () => { if (started) return; started = true; el.classList.add('is-drag'); gantt.classList.add('is-dragging'); g.to(el, { scale: mode === 'move' ? 1.025 : 1, duration: 0.2, ease: 'power2.out' }); };
          const calc = () => { const from = mode === 'move' ? snap(s.from + dx / perH) : s.from; const to = mode === 'move' ? from + (s.to - s.from) : Math.max(s.from + 1, snap(s.to + dx / perH)); return [Math.max(H0, from), Math.min(H1, to)]; };
          const move = (ev) => {
            dx = ev.clientX - sx; dy = ev.clientY - sy;
            if (!started) { if (!armed) { if (Math.hypot(dx, dy) > 8) { lp?.kill(); end(); } return; } if (Math.hypot(dx, dy) < 4) return; start(); }
            ev.preventDefault();
            if (mode === 'end') { g.set(bg, { scaleX: Math.max(perH, bw + dx) / bw, transformOrigin: '0 50%' }); }
            else {
              g.set(el, { x: dx, y: dy });
              const t = rowsAll.find((r) => ev.clientY >= r.rect.top && ev.clientY < r.rect.bottom)?.el ?? null;
              if (t !== over) { over?.classList.remove('is-target'); over = t; over?.classList.add('is-target'); }
            }
            const [f, t] = calc(); if (lab) lab.textContent = `${hm(f)}–${hm(t)}`;
          };
          const end = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); el.classList.remove('is-drag'); gantt.classList.remove('is-dragging'); over?.classList.remove('is-target'); };
          const back = () => { g.to(el, { x: 0, y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.8)', clearProps: 'transform' }); g.to(bg, { scaleX: 1, duration: 0.3, clearProps: 'transform' }); if (lab) lab.textContent = `${hm(s.from)}–${hm(s.to)}`; };
          const up = () => {
            lp?.kill(); end();
            if (!started) { if (Math.hypot(dx, dy) < 6) click(s, el); return; }
            const [from, to] = calc(); const who = mode === 'move' && over ? over.dataset.who || s.who : s.who; const site = over?.dataset.site || s.site;
            const clash = who && DB.shifts.some((x) => x.id !== s.id && x.who === who && x.day === s.day && x.from < to && x.to > from);
            const off = who && DB.p(who)?.status !== 'active';
            if (clash || off) { back(); M.shake(el); UI.toast(off ? `${DB.p(who).first} is off that day` : `${DB.p(who).first} already works then`, { warn: true }); return; }
            if (from === s.from && to === s.to && who === s.who) { back(); return; }
            const rect = el.getBoundingClientRect(); const prev = { ...s };
            Object.assign(s, { from, to, who, site }); if (who && !prev.who) delete s.note;
            onChange(s.id, rect);
            UI.toast(!prev.who && who ? `${DB.p(who).first} took the open shift · ${hm(from)}–${hm(to)}` : who !== prev.who ? `Moved to ${DB.p(who).first} · ${hm(from)}–${hm(to)}` : `Shift now ${hm(from)}–${hm(to)}`, { undo: () => { Object.assign(s, prev); onChange(s.id); } });
          };
          const cancel = () => { lp?.kill(); end(); back(); };
          addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
        });
        el.addEventListener('keydown', (e) => {
          const s = DB.shifts.find((x) => x.id === el.dataset.id); const d = e.key === 'ArrowRight' ? 0.25 : e.key === 'ArrowLeft' ? -0.25 : 0;
          if (e.key === 'Enter') return click(s, el);
          if (!d) return; e.preventDefault(); if (e.shiftKey) s.to = Math.max(s.from + 1, s.to + d); else { s.from += d; s.to += d; }
          onChange(s.id); requestAnimationFrame(() => root.querySelector(`.gbar[data-id="${s.id}"]`)?.focus({ preventScroll: true }));
        });
      });
      function click(s, el) {
        const p = DB.p(s.who); const site = DB.site(s.site);
        const fits = !s.who ? DB.people.filter((x) => x.site === s.site && x.status === 'active' && !DB.shifts.some((y) => y.who === x.id && y.day === s.day && y.from < s.to && y.to > s.from)).slice(0, 4) : [];
        UI.modal({ title: p ? `${esc(p.name)}` : 'Open shift', sub: `${site.name} · ${DLBL[s.day]} · ${hm(s.from)}–${hm(s.to)} · ${esc(s.role)}`, anchor: el,
          body: `${s.sick ? `<p class="callout tone--bad">${icon('alert')} Called in sick at 05:12. Make it open so someone can take it.</p>` : ''}
            ${!s.who ? `<h4 class="mh">Best fit</h4><div class="fits">${fits.map((x) => `<button type="button" class="fit" data-fit="${x.id}">${av(x, 'sm')}<span class="cell__text"><b>${esc(x.name)}</b><small>${esc(x.role)} · ${x.doneH} h this week</small></span>${icon('arrowR')}</button>`).join('') || '<p class="muted">Nobody free at this shop — try another site.</p>'}</div>` : ''}
            <div class="grid2">${['From', 'To'].map((l, i) => `<label class="field"><span>${l}</span><input class="input" type="time" value="${hm(i ? s.to : s.from)}" data-t="${i}"></label>`).join('')}</div>`,
          foot: `${btn('Delete', { cls: 'btn--ghost', ic: 'trash', attrs: 'data-del' })}${s.who ? btn('Make open', { attrs: 'data-open' }) : ''}${btn('Done', { cls: 'btn--primary', attrs: 'data-done' })}`,
          onMount: (m, close) => {
            M.slide(m.querySelectorAll('.fit'), { x: -8, y: 0, stagger: 0.05, delay: 0.15 });
            m.addEventListener('click', (e) => {
              const fit = e.target.closest('[data-fit]');
              if (fit) { close(); g.delayedCall(0.3, () => { s.who = fit.dataset.fit; delete s.note; onChange(s.id); UI.toast(`${DB.p(s.who).first} is on it · ${hm(s.from)}–${hm(s.to)}`); }); }
              if (e.target.closest('[data-del]')) { close(); const i = DB.shifts.indexOf(s); DB.shifts.splice(i, 1); onChange(); UI.toast('Shift deleted', { undo: () => { DB.shifts.splice(i, 0, s); onChange(s.id); } }); }
              if (e.target.closest('[data-open]')) { close(); g.delayedCall(0.3, () => { s.who = null; s.sick = false; s.note = 'Released for cover'; onChange(s.id); UI.toast('Shift is open for anyone to take'); }); }
              if (e.target.closest('[data-done]')) { const [a, b] = $$('input[data-t]', m).map((i) => { const [h, mm] = i.value.split(':'); return +h + mm / 60; }); if (b <= a) { M.shake(m.querySelector('.grid2')); return; } s.from = a; s.to = b; close(); onChange(s.id); }
            });
          } });
      }
    },
    /* re-render a gantt container in place and land the moved bar */
    mountIn(container, opts, landId, rect) {
      container.innerHTML = Gantt.html(opts);
      Gantt.bind(container, (id, r) => Gantt.mountIn(container, opts, id, r));
      if (landId) { const b = container.querySelector(`.gbar[data-id="${landId}"]`); if (b && rect) M.landFrom(b, rect, { squash: true }); else if (b) M.flash(b.querySelector('.gbar__label')); }
      container.querySelectorAll('[data-person]').forEach((x) => x.addEventListener('click', () => Shell.person(x.dataset.person)));
      Shell.refreshCounts?.();
    },
  };
  window.Gantt = Gantt;

  /* ======================= DAY ======================= */
  const dayStats = () => {
    const s = DB.shifts.filter((x) => x.day === state.day && (state.sites === 'all' || x.site === state.sites));
    const ppl = new Set(s.filter((x) => x.who && !x.sick).map((x) => x.who)).size; const hrs = s.filter((x) => x.who && !x.sick).reduce((a, x) => a + x.to - x.from, 0);
    const open = s.filter((x) => !x.who || x.sick).length; const cost = s.filter((x) => x.who && !x.sick).reduce((a, x) => a + (x.to - x.from) * DB.p(x.who).rate, 0);
    return [['People on', ppl, ''], ['Paid hours', Math.round(hrs), ' h'], ['Short hours', open * 6, ' h', open ? 'bad' : ''], ['Open shifts', open, '', open ? 'warn' : ''], ['Labour cost', Math.round(cost), '', '', '฿']];
  };
  const dayBody = () => `
    <div class="toolbar">
      <div class="daystep"><button type="button" class="iconbtn" data-step="-1" aria-label="Previous day">${icon('chevL')}</button><div class="daystep__label"><b>${DLBL[state.day]}</b><small>${state.day === 3 ? 'Today' : state.day < 3 ? 'Past' : 'Planned'}</small></div><button type="button" class="iconbtn" data-step="1" aria-label="Next day">${icon('chevR')}</button></div>
      ${seg('range', [['all', 'Whole day'], ['am', 'Bake 04–14'], ['pm', 'Shops 12–22']], state.range)}
      <span class="toolbar__fill"></span>${btn('Shift', { cls: 'btn--primary magnetic', ic: 'plus', attrs: 'data-add' })}
    </div>
    <div class="chips" data-chips>${[['all', 'All sites'], ...DB.sites.map((s) => [s.id, s.short])].map(([id, l]) => `<button type="button" class="chip" data-site="${id}" aria-pressed="${state.sites === id}">${id !== 'all' ? sitedot(id) : ''}${l}</button>`).join('')}</div>
    <div class="kpis kpis--5 rstats">${dayStats().map(([l, v, suf, tone, pre]) => `<div class="kpi rstat ${tone ? 'kpi--' + tone : ''}"><small>${l}</small><b>${num(v, pre || '', suf)}</b></div>`).join('')}</div>
    <section class="card card--flush gantt-card"><div class="gantt-wrap">${Gantt.html({ range: state.range, sites: state.sites })}</div>
      <div class="gantt-foot">${icon('grip')} Drag a bar to move it or hand it to someone else · drag its right edge to stretch · click for details</div></section>`;
  function dayMount(body) {
    const wrap = body.querySelector('.gantt-wrap');
    Gantt.bind(wrap, (id, r) => { Gantt.mountIn(wrap, { range: state.range, sites: state.sites }, id, r); updStats(body, 0); });
    Gantt.enter(wrap);
    M.rise(body.querySelectorAll('.rstat, .gantt-card'), { stagger: 0.05 });
    M.slide(body.querySelectorAll('.chip'), { x: -6, y: 0, stagger: 0.02 });
    body.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => { M.pop(b); const d = +b.dataset.step; state.day = (state.day + d + 7) % 7; stepDay(body, d); }));
    body.querySelector('[data-chips]').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c) return; state.sites = c.dataset.site; body.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === c)); M.pop(c); regantt(body); updStats(body, 0); });
    UI.bindSeg(body, (n, v) => { state.range = v; regantt(body); });
    body.querySelector('[data-add]').addEventListener('click', (e) => Shell.Forms.shift(e.currentTarget, { site: state.sites !== 'all' ? state.sites : 'ari' }));
    return 'custom';
  }
  function regantt(body) { const wrap = body.querySelector('.gantt-wrap'); wrap.innerHTML = Gantt.html({ range: state.range, sites: state.sites }); Gantt.bind(wrap, (id, r) => { Gantt.mountIn(wrap, { range: state.range, sites: state.sites }, id, r); updStats(body, 0); }); Gantt.enter(wrap); wrap.querySelectorAll('[data-person]').forEach((x) => x.addEventListener('click', () => Shell.person(x.dataset.person))); }
  function updStats(body, dir) {
    const st = dayStats(); $$('.rstat b > span', body).forEach((el, i) => { const [, v, suf, , pre] = st[i]; const old = +el.dataset.count; el.dataset.count = v; if (old !== v) { M.count(el, v, (x) => (pre || '') + Math.round(x).toLocaleString('en-US') + suf, { duration: 0.8 }); M.tick(el, v > old); } });
    if (dir && !RM()) g.fromTo(body.querySelectorAll('.rstat b'), { y: dir * 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', stagger: 0.04, clearProps: 'transform,opacity' });
  }
  function stepDay(body, dir) {
    const lab = body.querySelector('.daystep__label');
    lab.innerHTML = `<b>${DLBL[state.day]}</b><small>${state.day === 3 ? 'Today' : state.day < 3 ? 'Past' : 'Planned'}</small>`;
    if (!RM()) g.fromTo(lab, { xPercent: dir * 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform,opacity' });
    // other days: generate a plausible copy from today's shifts
    if (!DB.shifts.some((x) => x.day === state.day)) DB.shifts.filter((x) => x.day === 3 && x.who).forEach((x, i) => { if ((i + state.day) % 4) DB.shifts.push({ ...x, id: x.id + '_' + state.day, day: state.day, sick: false, from: x.from + ((i + state.day) % 3) * 0.5, to: x.to + ((i + state.day) % 3) * 0.5 }); });
    regantt(body); updStats(body, dir);
  }

  /* ======================= WEEK ======================= */
  const weekBody = () => {
    const sites = DB.sites.filter((s) => state.wsite === 'all' || s.id === state.wsite);
    const q = state.q.toLowerCase();
    const wk = (d) => (state.week ? `${DAYS[d]} ${d + 10}` : `${DAYS[d]} ${d + 3}`);
    const shortFor = (d) => DB.sites.filter((s) => DB.week.filter((w) => w.site === s.id && w.day === d && w.who).length < 2).length;
    return `<div class="toolbar">${seg('week', [['0', 'This week · 3–9 Nov'], ['1', 'Next week · 10–16 Nov']], String(state.week))}
      <label class="searchbox">${icon('search')}<input class="input" placeholder="Find a person" value="${esc(state.q)}" data-q></label>
      <select class="input input--auto" data-ws><option value="all">All sites</option>${DB.sites.map((s) => `<option value="${s.id}" ${state.wsite === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
      <span class="toolbar__fill"></span>${btn('Publish to the team', { cls: 'btn--primary', ic: 'send', attrs: 'data-pub' })}</div>
    <section class="card card--flush wk-card"><div class="wk" style="--days:7">
      <div class="wk__head"><span>Person</span>${DAYS.map((d, i) => `<span class="${i === 2 && !state.week ? 'is-today' : ''}"><b>${wk(i)}</b>${shortFor(i) ? tag(`${shortFor(i)} short`, 'bad', false) : tag('covered', 'good', false)}</span>`).join('')}<span class="r">Hours</span></div>
      ${sites.map((s) => {
        const ppl = DB.people.filter((p) => p.site === s.id && (!q || p.name.toLowerCase().includes(q)));
        const open = DB.week.filter((w) => w.site === s.id && !w.who);
        if (!ppl.length && !open.length) return '';
        return `<div class="wk__site site--${s.hue}">${sitedot(s.id)}<b>${s.name}</b><small>${ppl.length} people · ${open.length} open</small></div>
          ${open.length ? `<div class="wk__row is-open" data-who=""><div class="wk__who"><span class="av av--sm av--open">${icon('plus')}</span><span class="cell__text"><b class="link">Open shifts</b><small>Drag onto a person</small></span></div>${DAYS.map((_, d) => `<div class="wk__cell" data-day="${d}" data-who="" data-site="${s.id}">${open.filter((w) => w.day === d).map(chip).join('')}</div>`).join('')}<div></div></div>` : ''}
          ${ppl.map((p) => { const mine = DB.week.filter((w) => w.who === p.id); const h = mine.reduce((a, w) => a + w.to - w.from, 0); const f = h / p.weekH;
            return `<div class="wk__row" data-who="${p.id}"><div class="wk__who" data-person="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></div>${DAYS.map((_, d) => { const l = DB.away.find(([id, a, b]) => id === p.id && d + 3 >= a && d + 3 <= b); return `<div class="wk__cell ${l ? 'is-away' : ''}" data-day="${d}" data-who="${p.id}" data-site="${s.id}">${l ? `<span class="wk__away">${l[3]}</span>` : mine.filter((w) => w.day === d).map(chip).join('')}</div>`; }).join('')}<div class="wk__tot ${f > 1.05 ? 'is-over' : f < 0.7 ? 'is-under' : ''}"><b>${h}</b><span><i style="transform:scaleX(${Math.min(1, f)})"></i></span><small>/ ${p.weekH}</small></div></div>`; }).join('')}`;
      }).join('')}
    </div></section>`;
  };
  const chip = (w) => `<span class="wchip ${w.who ? '' : 'is-open'}" data-id="${w.id}" tabindex="0">${String(w.from).padStart(2, '0')}–${String(w.to).padStart(2, '0')}</span>`;
  function weekMount(body, land) {
    const grid = body.querySelector('.wk');
    if (!RM()) {
      g.fromTo(grid.querySelectorAll('.wchip'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', stagger: { each: 0.004, from: 'start' }, delay: 0.15, clearProps: 'transform,opacity' });
      g.fromTo(grid.querySelectorAll('.wk__tot i'), { scaleX: 0 }, { scaleX: (i, el) => +el.style.transform.match(/[\d.]+/)[0], duration: 0.8, ease: 'expo.out', stagger: 0.01, delay: 0.3, transformOrigin: '0 50%' });
      M.slide(grid.querySelectorAll('.wk__who, .wk__site'), { x: -8, y: 0, stagger: 0.008 });
    }
    if (land) { const c = grid.querySelector(`.wchip[data-id="${land.id}"]`); if (c) { const n = c.getBoundingClientRect(); g.timeline().fromTo(c, { x: land.rect.left - n.left, y: land.rect.top - n.top }, { x: 0, y: 0, duration: 0.42, ease: 'power3.out' }).fromTo(c, { scaleY: 0.8, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' }); } }
    grid.querySelectorAll('.wchip').forEach((c) => c.addEventListener('pointerdown', (e) => {
      const w = DB.week.find((x) => x.id === c.dataset.id);
      M.drag(c, e, { lift: { scale: 1.06 }, targets: '.wk__cell', onClick: () => UI.toast(`${DB.p(w.who)?.first ?? 'Open'} · ${DAYS[w.day]} ${String(w.from).padStart(2, '0')}:00–${String(w.to).padStart(2, '0')}:00`, { ic: 'clock' }),
        onDrop: (cellEl, rect) => {
          const day = +cellEl.dataset.day, who = cellEl.dataset.who || null;
          if (cellEl.classList.contains('is-away') || (who && DB.week.some((x) => x.id !== w.id && x.who === who && x.day === day))) { M.shake(c); UI.toast(cellEl.classList.contains('is-away') ? `${DB.p(who).first} is away that day` : `${DB.p(who).first} already works ${DAYS[day]}`, { warn: true }); return false; }
          const prev = { day: w.day, who: w.who, site: w.site }; Object.assign(w, { day, who, site: cellEl.dataset.site });
          g.set(c, { clearProps: 'transform' }); rerender(body, { id: w.id, rect });
          UI.toast(`Moved ${DB.p(prev.who)?.first ?? 'an open'} shift → ${who ? DB.p(who).first : 'Open'} · ${DAYS[day]}`, { undo: () => { Object.assign(w, prev); rerender(body); } });
        } });
    }));
    return 'custom';
  }
  function rerender(body, land) { const card = body.querySelector('.wk-card'); const tmp = document.createElement('div'); tmp.innerHTML = weekBody(); card.replaceWith(tmp.querySelector('.wk-card')); bindWeekRows(body); weekMount(body, land); }
  function bindWeekRows(body) { body.querySelectorAll('.wk [data-person]').forEach((x) => x.addEventListener('click', () => Shell.person(x.dataset.person))); }
  function weekBind(body) {
    UI.bindSeg(body.querySelector('.toolbar'), (n, v) => { state.week = +v; rerender(body); });
    body.querySelector('[data-q]').addEventListener('input', (e) => { state.q = e.target.value; rerender(body); });
    body.querySelector('[data-ws]').addEventListener('change', (e) => { state.wsite = e.target.value; rerender(body); });
    body.querySelector('[data-pub]').addEventListener('click', (e) => { const b = e.currentTarget; UI.toast('Next week’s rota is out · everyone gets it in Huddle', { ic: 'send' }); if (!RM()) g.fromTo(b, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }); });
    M.rise(body.querySelectorAll('.wk-card'));
    return weekMount(body);
  }

  /* ======================= TIME OFF ======================= */
  const leaveBody = () => {
    const open = DB.leave.filter((l) => l.status === 'open');
    const ppl = [...new Set(DB.away.map((a) => a[0]))];
    return `<div class="cols cols--leave">
      <section class="card">${chead('Waiting for a decision', `${open.length} requests · approving frees their shifts for cover`, btn('Book', { cls: 'btn--sm', ic: 'plus', attrs: 'data-book' }))}
        <div class="lreqs">${open.length ? open.map((l) => { const p = DB.p(l.who); return `<div class="lreq" data-id="${l.id}"><div class="lreq__top">${av(p)}<span class="cell__text"><b>${esc(p.name)} ${tag(l.type, l.type === 'Training' ? 'accent' : 'warn', false)}</b><small>${l.from}${l.to ? '–' + l.to : ''} · ${l.days} day${l.days > 1 ? 's' : ''} · asked ${l.when}</small></span><span class="lreq__acts">${btn('Decline', { cls: 'btn--sm', attrs: 'data-no' })}${btn('Approve', { cls: 'btn--sm btn--primary', ic: 'check', attrs: 'data-yes' })}</span></div><p class="lreq__note">“${esc(l.note)}”</p><small class="lreq__impact ${l.impact ? 'down' : 'up'}">${icon(l.impact ? 'alert' : 'check')} ${l.impact ? `${l.impact} shift${l.impact > 1 ? 's' : ''} will need cover` : 'No shifts affected'}</small></div>`; }).join('') : UI.empty('check', 'All decided', 'Nothing waiting. Nice.')}</div></section>
      <section class="card cal-card">${chead('Who’s away · next 4 weeks', '3 Nov – 30 Nov · pending requests are striped')}
        <div class="cal" style="--n:28"><div class="cal__head"><span></span><div>${Array.from({ length: 28 }, (_, i) => `<span class="${i === 2 ? 'is-today' : ''} ${(i + 0) % 7 >= 5 ? 'is-wkd' : ''}">${i % 7 === 0 ? `<b>${3 + i}</b>` : ''}<small>${'MTWTFSS'[i % 7]}</small></span>`).join('')}</div></div>
        ${ppl.map((id) => { const p = DB.p(id); return `<div class="cal__row"><span class="cal__who">${av(p, 'sm')}<b>${esc(p.first)}</b></span><div class="cal__track">${Array.from({ length: 28 }, (_, i) => `<i class="${i % 7 >= 5 ? 'is-wkd' : ''}"></i>`).join('')}${DB.away.filter((a) => a[0] === id).map(([, a, b, t, pend]) => `<span class="cal__bar is-${t.toLowerCase()} ${pend ? 'is-pending' : ''}" style="left:calc(${a} * 100% / 28);width:calc(${b - a + 1} * 100% / 28)">${t}</span>`).join('')}</div></div>`; }).join('')}
        </div></section></div>`;
  };
  function leaveMount(body) {
    M.rise(body.querySelectorAll('.card'), { stagger: 0.07 });
    M.slide(body.querySelectorAll('.lreq'), { stagger: 0.05, delay: 0.1 });
    M.growX(body.querySelectorAll('.cal__bar'), { stagger: 0.05, delay: 0.2, duration: 0.8 });
    M.slide(body.querySelectorAll('.cal__row'), { x: -6, y: 0, stagger: 0.02, delay: 0.1 });
    body.querySelector('[data-book]')?.addEventListener('click', (e) => Shell.Forms.leave(e.currentTarget));
    body.querySelectorAll('.lreq').forEach((row) => row.addEventListener('click', (e) => {
      const yes = e.target.closest('[data-yes]'), no = e.target.closest('[data-no]'); if (!yes && !no) return;
      const l = DB.leave.find((x) => x.id === row.dataset.id); M.pop(yes || no);
      const decide = () => {
        l.status = yes ? 'approved' : 'declined';
        if (yes) { const a = { p7: [7, 9], p24: [13, 18], p20: [8, 8], p16: [20, 24] }[l.who] || [10, 12]; const ex = DB.away.find((x) => x[0] === l.who && x[4]); if (ex) ex.length = 4; else DB.away.push([l.who, a[0], a[1], l.type]); }
        Shell.refresh(); Shell.refreshCounts(); window.Today?.sync?.();
        UI.toast(yes ? `Approved · ${DB.p(l.who).first} gets a message${l.impact ? ' · shifts opened for cover' : ''}` : 'Declined · they’ll get a message', { ic: yes ? 'check' : 'close', undo: () => { l.status = 'open'; Shell.refresh(); Shell.refreshCounts(); } });
        if (yes) { const bar = [...document.querySelectorAll('.cal__bar')].pop(); bar && M.growX([bar], { delay: 0.1 }); }
      };
      if (RM()) return decide();
      g.to(row, { x: yes ? 40 : -40, opacity: 0, duration: 0.3, ease: 'power2.in' });
      g.to(row, { height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, borderWidth: 0, duration: 0.3, ease: 'power3.inOut', delay: 0.2, onComplete: decide });
    }));
    return 'custom';
  }

  /* ======================= TIMESHEETS ======================= */
  const ts = DB.people.map((p, i) => ({ who: p.id, planned: p.weekH * (i % 5 === 3 ? 0.56 : 0.8), worked: p.doneH, diff: -[29, 14, 27, 13, 4, 22, 6][i % 7] + (i % 9 === 4 ? 40 : 0), ok: i % 6 === 5 }));
  DB.timesheets = ts;
  const tsRow = (t) => { const p = DB.p(t.who); return `<tr data-who="${t.who}" class="${t.ok ? 'is-ok' : ''}"><td>${cell(p, p.role)}</td><td class="muted">${sitedot(p.site)} ${DB.site(p.site).short}</td><td class="r"><b>${t.planned.toFixed(1)} h</b></td><td class="r">${t.worked.toFixed(1)} h</td><td class="r ${t.diff < 0 ? 'up' : 'down'}">${t.diff > 0 ? '+' : '−'}${Math.abs(t.diff)} min</td><td class="ts__st">${t.ok ? tag('Approved', 'good') : tag('To approve', 'warn')}</td><td class="r">${t.ok ? `<span class="muted">${icon('check')}</span>` : btn('Approve', { cls: 'btn--sm', attrs: 'data-ok' })}</td></tr>`; };
  const tsBody = () => {
    const list = ts.filter((t) => state.tsMode === 'all' || !t.ok); const ok = ts.filter((t) => t.ok).length;
    return `<div class="kpis">${kpi('Worked so far', num(Math.round(ts.reduce((a, t) => a + t.worked, 0)), '', ' h'))}${kpi('Planned this week', num(Math.round(ts.reduce((a, t) => a + t.planned, 0)), '', ' h'))}<div class="kpi kpi--ts"><small>Approved</small><b><span class="up" data-okn>${ok}</span><em> / ${ts.length}</em></b></div>${kpi('Today so far', num(64, '', ' h'))}</div>
    <section class="card card--flush">${chead('Week of 3 November', 'Clock-ins against the rota · approve before Monday’s payroll cut-off', seg('ts', [['todo', 'To approve'], ['all', 'Everyone']], state.tsMode) + btn(`Approve ${ts.length - ok}`, { cls: 'btn--primary', ic: 'check', attrs: 'data-all' }))}
      <div class="table-wrap"><table class="table ts"><thead><tr><th>Person</th><th>Shop</th><th class="r">Planned</th><th class="r">Worked</th><th class="r">vs rota</th><th>Status</th><th></th></tr></thead><tbody>${list.map(tsRow).join('') || `<tr><td colspan="7">${UI.empty('check', 'All approved', 'Payroll has everything it needs.')}</td></tr>`}</tbody></table></div>
      <p class="ts__foot">${icon('clock')} Hours to date come from the time clock in each shop; today’s open shifts count up live.</p></section>`;
  };
  function tsMount(body) {
    M.rise(body.querySelectorAll('.kpi, .card'), { stagger: 0.05 });
    M.slide(body.querySelectorAll('tbody tr'), { stagger: 0.012, delay: 0.15 });
    const okN = body.querySelector('[data-okn]');
    const setOk = () => { const n = ts.filter((t) => t.ok).length; M.count(okN, n, (v) => Math.round(v), { duration: 0.6, from: +okN.textContent }); M.flash(okN); const all = body.querySelector('[data-all] span'); all.textContent = `Approve ${ts.length - n}`; };
    const approve = (tr, i = 0) => {
      const t = ts.find((x) => x.who === tr.dataset.who); if (t.ok) return; t.ok = true;
      g.delayedCall(D(i * 0.06), () => {
        const st = tr.querySelector('.ts__st'); st.innerHTML = tag('Approved', 'good'); M.flash(st.firstChild); tr.lastElementChild.innerHTML = `<span class="muted">${icon('check')}</span>`; M.pop(tr.lastElementChild); tr.classList.add('is-ok');
        if (state.tsMode === 'todo' && !RM()) g.to(tr, { opacity: 0, x: 24, duration: 0.3, delay: 0.5, ease: 'power2.in', onComplete: () => { g.to(tr.children, { paddingTop: 0, paddingBottom: 0, fontSize: 0, duration: 0.25, onComplete: () => tr.remove() }); } });
      });
    };
    body.querySelector('tbody').addEventListener('click', (e) => { const b = e.target.closest('[data-ok]'); if (!b) return; approve(b.closest('tr')); setOk(); UI.toast(`Approved ${DB.p(b.closest('tr').dataset.who).first}’s hours`); });
    body.querySelector('[data-all]').addEventListener('click', (e) => { const rows = $$('tbody tr[data-who]:not(.is-ok)', body); if (!rows.length) { M.shake(e.currentTarget); return; } M.pop(e.currentTarget); rows.forEach((r, i) => approve(r, i)); setTimeout(setOk, 50); UI.toast(`${rows.length} timesheets approved · sent to payroll`, { ic: 'send' }); });
    UI.bindSeg(body, (n, v) => { state.tsMode = v; Shell.refresh({ swap: true, dir: v === 'all' ? 1 : -1 }); });
    body.querySelectorAll('tbody tr[data-who] td:first-child').forEach((td) => td.addEventListener('click', () => Shell.person(td.parentElement.dataset.who)));
    return 'custom';
  }

  /* ======================= page ======================= */
  const HEADS = {
    day: { title: 'Rota', sub: 'One day across the group — move, stretch and hand over shifts.' },
    week: { title: 'Week rota', sub: 'Drag shifts between days and people; hours against contracts down the side.' },
    leave: { title: 'Time off', sub: 'Requests to decide, who’s away, and everyone’s balance.' },
    timesheets: { title: 'Timesheets', sub: 'What was worked against what was planned, ready for payroll.' },
  };
  Pages.rota = {
    head: (sub) => ({ ...HEADS[sub] ?? HEADS.day, actions: btn('Book time off', { ic: 'plane', attrs: 'data-bookoff' }) }),
    headMount: (h) => h.querySelector('[data-bookoff]')?.addEventListener('click', (e) => Shell.Forms.leave(e.currentTarget)),
    counts: () => ({ week: 5, leave: DB.leave.filter((l) => l.status === 'open').length }),
    body: (sub) => ({ day: dayBody, week: weekBody, leave: leaveBody, timesheets: tsBody }[sub] || dayBody)(),
    mount: (body, sub) => ({ day: dayMount, week: weekBind, leave: leaveMount, timesheets: tsMount }[sub] || dayMount)(body),
  };
})();
