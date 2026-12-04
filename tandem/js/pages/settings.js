/* ==========================================================================
   Tandem · pages/settings.js — Company · Roles & access · Notifications · Data
   ========================================================================== */
(function () {
  const { g, RM } = M;
  const { icon, esc, btn, chead } = UI;
  const Pages = (window.Pages = window.Pages || {});
  const field = (label, input, hint = '') => `<label class="field"><span>${label}</span>${input}${hint ? `<em class="field__hint">${hint}</em>` : ''}</label>`;

  /* ---------------- theme mode (light / dark / system) ---------------- */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const getMode = () => { try { if (localStorage.getItem('tandem:themeMode') === 'system') return 'system'; } catch {} return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; };
  let fromHere = false;
  const syncThemes = (animate = true, mode = getMode()) => {
    const box = document.querySelector('.themes'); if (!box) return;
    const cur = box.querySelector(`[data-mode="${mode}"]`);
    box.querySelectorAll('.theme-opt').forEach((b) => b.setAttribute('aria-pressed', b === cur));
    M.indicator(box.querySelector('.themes__ring'), cur, { animate, radius: 16 });
  };
  addEventListener('themechange', () => {
    if (fromHere) { fromHere = false; return; }
    try { localStorage.removeItem('tandem:themeMode'); } catch {}
    syncThemes(true);
  });
  sysDark.addEventListener('change', () => { if (getMode() === 'system') M.theme(sysDark.matches ? 'dark' : 'light'); });
  function pickTheme(mode, b) {
    try { mode === 'system' ? localStorage.setItem('tandem:themeMode', 'system') : localStorage.removeItem('tandem:themeMode'); } catch {}
    const next = mode === 'system' ? (sysDark.matches ? 'dark' : 'light') : mode;
    syncThemes(true, mode);
    if (document.documentElement.dataset.theme === next || (!document.documentElement.dataset.theme && next === 'light')) { document.documentElement.dataset.theme = next; return; }
    fromHere = true; M.theme(next, b);
  }

  const preview = (mode) => `<span class="tp tp--${mode}" aria-hidden="true"><span class="tp__side"><i></i><i></i><i></i></span><span class="tp__main"><i class="tp__h"></i><span class="tp__cards"><i></i><i></i></span><i class="tp__row"></i><i class="tp__row tp__row--s"></i></span></span>`;

  /* ---------------- company ---------------- */
  const companyHTML = () => `<div class="cols set-cols">
    <section class="card" aria-label="Company">${chead('Company', 'Shown on payslips and contracts.')}
      <div class="set-form">
        ${field('Legal name', '<input class="input" value="Saeng Coffee Co., Ltd." data-name>')}
        <div class="grid2">
          ${field('Pay day', `<select class="input">${['Last working day of the month', '25th of the month', 'Every other Friday'].map((o) => `<option>${o}</option>`).join('')}</select>`)}
          <div class="field"><span>Rota week starts</span>${UI.seg('weekstart', ['Monday', 'Sunday'], seen.week)}</div>
          ${field('Unpaid break after 6 h (min)', '<input class="input" type="number" value="30" min="0" step="5">', 'The law asks for at least 60 min in a day; we split it.')}
          ${field('Overtime rate (×)', '<input class="input" type="number" value="1.5" min="1" step="0.25">', 'Paid on hours over contract in a week.')}
        </div>
      </div>
      <div class="set-foot">${btn('Save changes', { cls: 'btn--primary', ic: 'check', attrs: 'data-save' })}</div>
    </section>
    <section class="card" aria-label="Appearance">${chead('Appearance', 'Just for you, on this device.')}
      <div class="themes"><span class="themes__ring"></span>
        ${[['light', 'Light'], ['dark', 'Dark'], ['system', 'Match system']].map(([m, l]) => `<button type="button" class="theme-opt" data-mode="${m}" aria-pressed="false">${preview(m)}<small>${l}</small></button>`).join('')}
      </div>
      <p class="muted set-note">${icon('sparkle')}The switch ripples out from where you click.</p>
    </section></div>`;
  function mountCompany(body) {
    const root = body.firstElementChild;
    const box = root.querySelector('.themes'); const ring = box.querySelector('.themes__ring');
    const cur = () => box.querySelector('[aria-pressed="true"]');
    syncThemes(false); M.trackIndicator(ring, cur, { radius: 16 });
    box.addEventListener('click', (e) => { const b = e.target.closest('.theme-opt'); if (!b) return; M.pop(b.querySelector('small')); pickTheme(b.dataset.mode, b); });
    root.querySelector('[data-save]').addEventListener('click', (e) => {
      const n = root.querySelector('[data-name]'); if (!n.value.trim()) { M.shake(n.closest('.field')); n.focus(); return; }
      M.pop(e.currentTarget); UI.toast('Company settings saved', { ic: 'check' });
    });
    root.addEventListener('click', (e) => { const s = e.target.closest('[data-seg="weekstart"] button'); if (s && s.dataset.v !== seen.week) { seen.week = s.dataset.v; UI.toast(`Rota weeks now start on ${s.dataset.v}`, { ic: 'rota' }); } });
    M.slide(root.querySelectorAll('.set-form .field, .theme-opt'), { y: 10, stagger: 0.03, delay: 0.15 });
  }

  /* ---------------- roles ---------------- */
  const rolesHTML = () => `<section class="card card--flush" aria-label="Roles & access">${chead('Roles & access', 'Owners and People & Ops can always do everything.')}
    <div class="table-wrap"><table class="table perm-table"><thead><tr><th>Role</th>${DB.perms.map(([ic, l]) => `<th class="c"><span class="perm-h">${icon(ic)}<small>${l}</small></span></th>`).join('')}</tr></thead>
    <tbody>${DB.roles.map(([role, who, perms], r) => `<tr class="${r === 0 ? 'is-locked' : ''}"><td><span class="cell__text"><b>${role}${r === 0 ? ` ${icon('key', 'perm-lock')}` : ''}</b><small>${esc(who)}</small></span></td>${perms.map((v, k) => `<td class="c">${r === 0 ? `<button type="button" class="swlock" aria-disabled="true" aria-label="${DB.perms[k][1]} — always on for Owner"><i></i></button>` : UI.sw(v, `${DB.perms[k][1]} for ${role}`, `data-r="${r}" data-k="${k}"`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  function mountRoles(body) {
    const t = body.querySelector('.perm-table');
    t.addEventListener('click', (e) => {
      const lk = e.target.closest('.swlock'); if (lk) { M.shake(lk); UI.toast('The owner role always has full access', { warn: true, ic: 'key' }); return; }
      const sw = e.target.closest('.switch[data-r]'); if (!sw) return;
      const r = +sw.dataset.r, k = +sw.dataset.k, v = sw.getAttribute('aria-checked') === 'true';
      DB.roles[r][2][k] = v ? 1 : 0;
      UI.toast(`${DB.roles[r][0]}: ${DB.perms[k][1].toLowerCase()} ${v ? 'on' : 'off'}`, { ic: v ? 'check' : 'close' });
    });
    M.slide(t.querySelectorAll('tbody tr'), { stagger: 0.05, delay: 0.15 });
    M.slide(t.querySelectorAll('.perm-h'), { y: -6, stagger: 0.03, delay: 0.2 });
  }

  /* ---------------- alerts ---------------- */
  let notice = 7;
  const seen = { week: 'Monday', summary: 'Daily' };
  const alertsHTML = () => `<section class="card" aria-label="Notifications">${chead('Notifications', 'How Tandem tells you things.')}
    <div class="setlist">
      ${DB.alerts.map(([n, d, v], i) => `<div class="setrow"><div class="cell__text"><b>${n}</b><small>${d}</small></div>${UI.sw(v, n, `data-a="${i}"`)}</div>`).join('')}
      <div class="setrow"><div class="cell__text"><b>Summary</b><small>A round-up of the day’s rota, leave and hiring.</small></div>${UI.seg('summary', ['Off', 'Daily', 'Weekly'], seen.summary)}</div>
      <div class="setrow"><div class="cell__text"><b>Time-off notice</b><small>Ask people to book at least this many days ahead.</small></div>
        <div class="stepper" role="group" aria-label="Days notice"><button type="button" class="stepper__b" data-step="-1" aria-label="Fewer days">−</button><span><b class="stepper__v">${notice}</b> days</span><button type="button" class="stepper__b" data-step="1" aria-label="More days">+</button></div></div>
    </div></section>`;
  function mountAlerts(body) {
    const list = body.querySelector('.setlist');
    list.addEventListener('click', (e) => {
      const sw = e.target.closest('.switch[data-a]');
      if (sw) { const i = +sw.dataset.a, v = sw.getAttribute('aria-checked') === 'true'; DB.alerts[i][2] = v; UI.toast(`${DB.alerts[i][0]} — ${v ? 'on' : 'off'}`, { ic: 'bell' }); return; }
      const st = e.target.closest('[data-step]');
      if (st) {
        const next = Math.max(0, Math.min(30, notice + +st.dataset.step));
        const v = list.querySelector('.stepper__v');
        if (next === notice) { M.shake(v.closest('.stepper')); return; }
        notice = next; v.textContent = notice; M.flash(v); M.pop(st); return;
      }
      const s = e.target.closest('[data-seg="summary"] button'); if (s && s.dataset.v !== seen.summary) { seen.summary = s.dataset.v; UI.toast(s.dataset.v === 'Off' ? 'Summary turned off' : `${s.dataset.v} summary on`, { ic: 'mail' }); }
    });
    M.slide(list.children, { stagger: 0.04, delay: 0.12 });
  }

  /* ---------------- data ---------------- */
  const dataHTML = () => `<div class="cols cols--even set-data">
    <section class="card" aria-label="Export">${chead('Export', 'Your data, any time.')}
      <div class="exrows">
        <div class="exrow"><span class="exrow__ico">${icon('people')}</span><div class="cell__text"><b>People list</b><small>${DB.people.length} people as a CSV</small></div>${btn('Download', { ic: 'download', attrs: 'data-csv' })}</div>
        <div class="exrow"><span class="exrow__ico">${icon('rota')}</span><div class="cell__text"><b>This week’s rota</b><small>A4, for pinning in the shops</small></div>${btn('Print', { ic: 'printer', attrs: 'data-print' })}</div>
      </div></section>
    <section class="card" aria-label="Demo data">${chead('Demo data', 'Everything you change is kept in this tab.', UI.tag('Demo', 'accent', false))}
      <p class="muted set-p">Resetting brings back the seeded group: ${DB.people.length} people, two weeks of rota, the October pay run and every request.</p>
      <div class="set-foot">${btn('Reset demo data', { cls: 'btn--dark', ic: 'refresh', attrs: 'data-reset' })}</div></section></div>`;
  function downloadCSV() {
    const cols = ['name', 'role', 'shop', 'type', 'email', 'phone', 'rate'];
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...DB.people.map((p) => [p.name, p.role, DB.site(p.site).name, p.type, p.email, p.phone, p.rate].map(q).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'people.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function mountData(body) {
    const root = body.firstElementChild;
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-csv], [data-print], [data-reset]'); if (!b) return; M.pop(b);
      if (b.hasAttribute('data-csv')) { downloadCSV(); UI.toast('people.csv downloaded', { ic: 'download' }); }
      else if (b.hasAttribute('data-print')) setTimeout(() => window.print(), 250);
      else UI.modal({ title: 'Reset demo data?', sub: 'Every change you made in this tab goes away.', anchor: b, size: 'sm', body: '<p class="muted">This reloads the page with the original seeded data. It can’t be undone.</p>',
        foot: `${btn('Cancel', { attrs: 'data-close' })}${btn('Reset', { cls: 'btn--dark', ic: 'refresh', attrs: 'data-ok' })}`,
        onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => { close(); UI.toast('Resetting…', { ic: 'refresh' }); setTimeout(() => location.reload(), 450); }) });
    });
    M.slide(root.querySelectorAll('.exrow'), { stagger: 0.06, delay: 0.15 });
  }

  Pages.settings = {
    head: () => ({ title: 'Settings', sub: 'Saeng Coffee Co. · Tax ID 0105566012345' }),
    body: (sub) => (sub === 'roles' ? rolesHTML() : sub === 'alerts' ? alertsHTML() : sub === 'data' ? dataHTML() : companyHTML()),
    mount: (body, sub) => (sub === 'roles' ? mountRoles(body) : sub === 'alerts' ? mountAlerts(body) : sub === 'data' ? mountData(body) : mountCompany(body)),
  };
})();
