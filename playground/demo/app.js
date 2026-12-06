/* Harbor — a small made-up team app built with @gecko-ui-kit/shell.
   The playground's Layout pages show it in an iframe so the shell motions can be seen for real:
   sidebar pill, sub-menu accordion, rail + flyout, page swaps, tabs, counts, bell, palette.
   URL options are read in app.html before first paint; see the comment there. */
import { createShell } from '@gecko-ui-kit/shell';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import * as O from '@gecko-ui-kit/overlays';
import { icon } from '@gecko-ui-kit/icons';

const { esc } = M;
const q = new URLSearchParams(location.search);

/* ---------------- made-up data ---------------- */
const TEAM = [
  { name: 'Pim Wong', ini: 'PW', tone: 'indigo', role: 'Design lead', team: 'Studio', hours: 38, status: 'good' },
  { name: 'Arthit Boon', ini: 'AB', tone: 'teal', role: 'Engineer', team: 'Platform', hours: 41, status: 'good' },
  { name: 'Mali Chan', ini: 'MC', tone: 'rose', role: 'Product', team: 'Product', hours: 35, status: 'warn' },
  { name: 'Niran Sae', ini: 'NS', tone: 'amber', role: 'Support', team: 'Support', hours: 32, status: 'good' },
  { name: 'Kanya Ploy', ini: 'KP', tone: 'violet', role: 'Marketing', team: 'Growth', hours: 29, status: 'bad' },
  { name: 'Tawan Lee', ini: 'TL', tone: 'green', role: 'Sales', team: 'Sales', hours: 40, status: 'good' },
];
const STATUS = { good: ['Working', 'good'], warn: ['On a break', 'warn'], bad: ['Off today', 'bad'] };
const ME = TEAM[0];
const UP_NEXT = [[1, '09:00 – 17:00', 'Front desk'], [3, '10:00 – 18:00', 'Live chat'], [5, '12:00 – 20:00', 'Demos'], [2, '13:00 – 21:00', 'Planning']];
const LOAD = [['Studio', 0.82], ['Platform', 0.64], ['Support', 0.91], ['Sales', 0.47]];
let pending = [
  { who: 2, when: '14 – 16 Jan', why: 'Family trip' },
  { who: 4, when: '20 Jan', why: 'Doctor visit' },
  { who: 5, when: '3 – 7 Feb', why: 'Holiday' },
];
let bell = 2;

const monday = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
const dayName = (i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return [d.toLocaleDateString('en-GB', { weekday: 'short' }), d.getDate()]; };
const WEEK = [[0, 1, 3], [1, 2, 5], [0, 3, 4], [1, 5], [0, 2, 3, 4], [5], [3]];
const SLOTS = ['Early', 'Day', 'Late'];

/* ---------------- small builders ---------------- */
const row = (p, sub, right) => `<div class="da-row">${C.cell(p, sub)}<span class="da-row__right">${right}</span></div>`;
const sayShift = (who) => O.toast(`Shift added for ${esc(who)}`, { tone: 'good', icon: 'rota' });

function newShift(anchor) {
  O.modal({
    title: 'New shift', sub: 'Pick a person and a time.', anchor,
    body: `<label class="gk-field"><span>Person</span>${C.select(TEAM.map((p) => [p.ini, p.name]), 'AB')}</label>
      <div class="gk-grid2"><label class="gk-field"><span>Day</span>${C.select([0, 1, 2, 3, 4, 5, 6].map((i) => { const [d, n] = dayName(i); return [String(i), `${d} ${n}`]; }), '2')}</label>
      <label class="gk-field"><span>Time</span>${C.select(['09:00 – 17:00', '12:00 – 20:00', '14:00 – 22:00'])}</label></div>
      <div class="gk-field"><span>Slot</span>${C.seg('slot', SLOTS.map((s) => [s, s]), 'Day')}</div>`,
    foot: `<button type="button" class="gk-btn" data-close>Cancel</button><button type="button" class="gk-btn gk-btn--primary" data-ok>Add shift</button>`,
    onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
      const s = el.querySelector('select'); close(); sayShift(s.options[s.selectedIndex].text);
    }),
  });
}

function openPerson(p) {
  O.drawer({
    title: p.name, sub: `${p.role} · ${p.team}`, head: C.av(p, 'lg', p.status === 'good'),
    body: `<div class="gk-kpis gk-kpis--3 da-dkpis">${C.kpi('Hours', C.num(p.hours, '', 'h'))}${C.kpi('Shifts', C.num(Math.round(p.hours / 7.5)))}${C.kpi('On time', C.num(90 + (p.hours % 10), '', '%'))}</div>
      <div class="gk-dsec"><h4>Details</h4><dl class="gk-dl"><dt>Email</dt><dd>${p.ini.toLowerCase()}@example.com</dd><dt>Team</dt><dd>${C.tag(p.team, 'accent')}</dd><dt>Today</dt><dd>${C.tag(...STATUS[p.status])}</dd></dl></div>
      <div class="gk-dsec"><h4>Week so far</h4>${C.meter(p.hours / 45, p.hours > 40 ? 'warn' : 'good')}</div>`,
    foot: `<button type="button" class="gk-btn" data-close>Close</button><button type="button" class="gk-btn gk-btn--primary" data-close>${icon('send')}<span>Message</span></button>`,
  });
}

/* ---------------- pages ---------------- */
/* page bodies can be mounted again on the same element (sub-page swaps, refresh), so bind clicks once */
const once = (el, key, fn) => { if (el['__' + key]) return; el['__' + key] = true; fn(); };
const actionsHead = (el, map) => {
  if (el.__acts) return; el.__acts = true;            // headMount runs again on sub-page changes
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) map[b.dataset.act]?.(b); });
};

const rotaHead = (sub) => ({
  eyebrow: 'Schedule',
  title: { week: 'This week', month: 'This month', leave: 'Time off' }[sub],
  sub: { week: 'Who works when, day by day.', month: 'A calm view of the whole month.', leave: 'Requests waiting for you.' }[sub],
  actions: C.btn('Add shift', { variant: 'primary', icon: 'plus', attrs: 'data-act="add"' }),
});
const rotaPage = (sub, body, mount) => ({
  head: () => rotaHead(sub), body, mount,
  headMount: (el) => actionsHead(el, { add: newShift }),
  counts: () => ({ leave: pending.length }),
});

const leaveBody = () => pending.length
  ? `<section class="gk-card gk-card--flush">${C.chead('Waiting for you', `${pending.length} request${pending.length > 1 ? 's' : ''}`)}<div class="da-list">${pending.map((r, i) => row(TEAM[r.who], `${r.when} · ${r.why}`, `<button type="button" class="gk-btn gk-btn--sm gk-btn--ghost" data-no="${i}">Decline</button><button type="button" class="gk-btn gk-btn--sm gk-btn--primary" data-yes="${i}">${icon('check')}<span>Approve</span></button>`)).join('')}</div></section>`
  : `<section class="gk-card">${C.empty('check', 'All done', 'No requests are waiting. Nice.')}</section>`;

const pages = {
  today: {
    head: () => ({
      eyebrow: new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
      title: `Good to see you, ${ME.name.split(' ')[0]}`,
      sub: 'Here is how the week is shaping up.',
      actions: C.btn('Share', { icon: 'send', attrs: 'data-act="share"' }) + C.btn('Add shift', { variant: 'primary', icon: 'plus', attrs: 'data-act="add"' }),
    }),
    headMount: (el) => actionsHead(el, { add: newShift, share: () => O.toast('Link copied', { icon: 'copy' }) }),
    body: () => `
      <div class="gk-kpis">
        ${C.kpi('Shifts this week', C.num(42), '6 more than last week')}
        ${C.kpi('Hours planned', C.num(318, '', 'h'))}
        ${C.kpi('Open shifts', C.num(3), 'Need someone', 'gk-kpi--accent')}
        ${C.kpi('On time', C.num(96, '', '%'), 'Up 2% this week', 'gk-kpi--good')}
      </div>
      <div class="gk-grid gk-grid--2">
        <section class="gk-card gk-card--flush">${C.chead('Up next', 'Today', '<a class="gk-link" href="#/rota/week">See the week</a>')}<div class="da-list">${UP_NEXT.map(([i, t, w]) => row(TEAM[i], t, C.tag(w, 'plain', false))).join('')}</div></section>
        <section class="gk-card">${C.chead('Team load', 'Share of planned hours filled')}<div class="da-load">${LOAD.map(([t, f]) => `<div class="da-load__row"><span>${t}</span>${C.meter(f, f > 0.85 ? 'warn' : '')}<b>${Math.round(f * 100)}%</b></div>`).join('')}</div></section>
      </div>`,
    mount: (el) => { M.slide(el.querySelectorAll('.da-list > .da-row'), { y: 8, delay: 0.2 }); },
  },
  'rota/week': rotaPage('week',
    () => `<section class="gk-card gk-card--flush"><div class="da-week">${WEEK.map((ids, i) => { const [d, n] = dayName(i); return `<div class="da-day"><div class="da-day__head"><small>${d}</small><b>${n}</b></div>${ids.map((id, k) => `<div class="da-shift da-shift--${TEAM[id].tone}" data-tip="${esc(TEAM[id].name)}">${C.av(TEAM[id], 'sm')}<span>${SLOTS[k % 3]}</span></div>`).join('')}</div>`; }).join('')}</div></section>`,
    (el) => { M.deal(el.querySelectorAll('.da-shift'), { stagger: 0.025, delay: 0.15, tilt: 2 }); }),
  'rota/month': rotaPage('month',
    () => `<section class="gk-card"><div class="da-month">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<small>${d}</small>`).join('')}${Array.from({ length: 35 }, (_, i) => `<span class="${i % 7 > 4 ? 'gk-is-off' : ''} ${i === 9 ? 'gk-is-today' : ''}"><b>${(i % 31) + 1}</b><i style="--gk-n:${(i * 7) % 5}"></i></span>`).join('')}</div></section>`,
    (el) => { M.slide(el.querySelectorAll('.da-month > span'), { y: 6, stagger: 0.008, delay: 0.1 }); }),
  'rota/leave': rotaPage('leave', leaveBody, (el, sub, app) => once(el, 'leave', () => {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-yes], [data-no]'); if (!b) return;
      const yes = b.hasAttribute('data-yes'), i = +(b.dataset.yes ?? b.dataset.no), r = pending[i];
      pending = pending.filter((_, k) => k !== i);
      app.refreshCounts();
      O.toast(`${yes ? 'Approved' : 'Declined'}: ${esc(TEAM[r.who].name.split(' ')[0])}, ${r.when}`, { tone: yes ? 'good' : '', icon: yes ? 'check' : 'close' });
      app.refresh({ swap: true });
    });
  })),
  people: {
    head: () => ({ title: 'People', sub: `${TEAM.length} people in 6 teams.`, actions: C.btn('Invite', { variant: 'primary', icon: 'mail', attrs: 'data-act="invite"' }) }),
    headMount: (el) => actionsHead(el, { invite: () => O.toast('Invite sent', { icon: 'mail' }) }),
    body: () => `<section class="gk-card gk-card--flush"><div class="gk-table-wrap"><table class="gk-table"><thead><tr><th>Name</th><th>Team</th><th>Today</th><th class="gk-r">Hours</th></tr></thead><tbody>${TEAM.map((p, i) => `<tr data-p="${i}" class="da-click"><td>${C.cell(p, p.role)}</td><td>${esc(p.team)}</td><td>${C.tag(...STATUS[p.status])}</td><td class="gk-r">${C.num(p.hours, '', 'h')}</td></tr>`).join('')}</tbody></table></div></section>`,
    mount: (el) => {
      M.slide(el.querySelectorAll('tbody tr'), { y: 8, delay: 0.15, stagger: 0.03 });
      once(el, 'people', () => el.addEventListener('click', (e) => { const tr = e.target.closest('[data-p]'); if (tr) openPerson(TEAM[+tr.dataset.p]); }));
    },
  },
  'reports/overview': {
    head: () => ({ eyebrow: 'Reports', title: 'Overview', sub: 'The last twelve weeks at a glance.' }),
    body: () => {
      const vals = [52, 61, 48, 70, 66, 74, 58, 81, 77, 69, 88, 92];
      return `<div class="gk-kpis gk-kpis--3">${C.kpi('Hours worked', C.num(3840))}${C.kpi('Average week', C.num(320, '', 'h'))}${C.kpi('Cover rate', C.num(97.4, '', '%', 1), '', 'gk-kpi--good')}</div>
        <div class="gk-grid gk-grid--2">
          <section class="gk-card">${C.chead('Hours by week', 'Weeks 1 – 12')}<div class="da-bars">${vals.map((v, i) => `<i style="height:${v}%" data-tip="Week ${i + 1}: ${v * 4}h"></i>`).join('')}</div></section>
          <section class="gk-card">${C.chead('Goal for the quarter', 'Shifts covered without overtime')}<div class="da-ring">${C.ring(0.72, 120, 12, '72%')}<p class="gk-muted">On track. 28% to go with five weeks left.</p></div></section>
        </div>`;
    },
    mount: (el) => { M.growY(el.querySelectorAll('.da-bars i'), { stagger: 0.03, delay: 0.25 }); },
  },
  'reports/exports': {
    head: () => ({ eyebrow: 'Reports', title: 'Exports', sub: 'Files made for payroll and planning.' }),
    body: () => `<section class="gk-card gk-card--flush">${C.chead('Ready to download')}<div class="da-list">${[['Hours — December', 'CSV · 24 KB'], ['Hours — November', 'CSV · 22 KB'], ['Time off — this year', 'PDF · 180 KB'], ['Team list', 'CSV · 4 KB']].map(([t, s]) => `<div class="da-row"><span class="da-file">${icon('table')}</span><span class="gk-cell__text"><b>${t}</b><small>${s}</small></span><span class="da-row__right">${C.btn('Download', { size: 'sm', icon: 'download', attrs: 'data-dl' })}</span></div>`).join('')}</div></section>`,
    mount: (el) => {
      M.slide(el.querySelectorAll('.da-row'), { y: 8, delay: 0.15 });
      once(el, 'dl', () => el.addEventListener('click', (e) => { const b = e.target.closest('[data-dl]'); if (b) { M.pop(b); O.toast('Download started', { icon: 'download' }); } }));
    },
  },
  settings: {
    head: () => ({ title: 'Settings', sub: 'Choices for you and your team.' }),
    body: () => `<section class="gk-card gk-card--flush">${C.chead('Notifications')}<div class="da-list">
        ${[['A short summary every morning', true], ['When someone asks for time off', true], ['When a shift is left open', false]].map(([t, on]) => `<div class="da-row"><span>${t}</span><span class="da-row__right">${C.sw(on, t)}</span></div>`).join('')}
      </div></section>
      <section class="gk-card">${C.chead('Week starts on')}${C.seg('start', [['mon', 'Monday'], ['sun', 'Sunday']], 'mon')}</section>`,
    // the shell already wired the switches (C.bindAll), so just listen for the click after it
    mount: (el) => once(el, 'sw', () => el.addEventListener('click', (e) => { const b = e.target.closest('.gk-switch'); if (b) { const on = b.getAttribute('aria-checked') === 'true'; O.toast(on ? 'Turned on' : 'Turned off', { icon: on ? 'check' : 'minus' }); } })),
  },
  help: {
    head: () => ({ title: 'Help', sub: 'Short answers and the keyboard shortcuts.' }),
    body: () => `<section class="gk-card">${C.empty('help', 'Need a hand?', 'Press <kbd>?</kbd> to see every keyboard shortcut, or <kbd>/</kbd> to search.', C.btn('Show shortcuts', { icon: 'zap', attrs: 'data-keys' }))}</section>`,
    mount: (el, sub, app) => { el.querySelector('[data-keys]').addEventListener('click', () => app.shortcuts()); },
  },
};

/* ---------------- shell ---------------- */
const notes = () => `<div class="da-notes"><div class="gk-menu__label">Notifications</div>${[[2, 'asked for time off', '5 min ago'], [1, 'swapped Friday with Niran', '1 hour ago'], [5, 'closed a big deal', 'Yesterday']].map(([i, t, w]) => `<div class="da-note">${C.av(TEAM[i], 'sm')}<span class="gk-cell__text"><b>${esc(TEAM[i].name.split(' ')[0])} ${t}</b><small>${w}</small></span></div>`).join('')}</div>`;

const app = createShell({
  mount: '#app',
  storageKey: 'tandem-demo',
  railBreakpoint: 0,                 // shown in narrow iframes: only ?rail=1 starts it collapsed
  intro: q.get('intro') !== '0',
  tabs: q.get('tabs') !== '0',
  brand: { name: 'Harbor', sub: 'Team workspace', icon: 'logo' },
  nav: [
    { label: 'Workspace', items: [
      { id: 'today', label: 'Today', icon: 'today', blurb: 'Your day at a glance' },
      { id: 'rota', label: 'Schedule', icon: 'rota', blurb: 'Shifts and time off', count: () => pending.length,
        subs: [['week', 'This week'], ['month', 'This month'], ['leave', 'Time off']] },
    ] },
    { label: 'Team', items: [
      { id: 'people', label: 'People', icon: 'people', blurb: 'Everyone on the team' },
      { id: 'reports', label: 'Reports', icon: 'layers', blurb: 'Hours and exports',
        subs: [['overview', 'Overview'], ['exports', 'Exports']] },
    ] },
  ],
  end: [
    { id: 'settings', label: 'Settings', icon: 'settings', blurb: 'Your choices' },
    { id: 'help', label: 'Help', icon: 'help', blurb: 'Shortcuts and answers' },
  ],
  user: { ...ME, menu: [
    { icon: 'user', label: 'Your profile', run: () => openPerson(ME) },
    { icon: 'settings', label: 'Settings', run: () => app.go('#/settings') },
  ] },
  top: {
    search: { placeholder: 'Search Harbor…' },
    bell: { count: bell, onClick: (btn, a) => { O.popover(btn, notes(), { align: 'end', className: 'gk-pop--wide', label: 'Notifications' }); a.setBell((bell = 0)); } },
    primary: { label: 'New', icon: 'plus', run: (btn, a) => O.menu(btn, [
      { label: 'Create' },
      { icon: 'rota', label: 'Shift', kbd: 'N', run: () => newShift(btn) },
      { icon: 'mail', label: 'Invite a teammate', run: () => O.toast('Invite sent', { icon: 'mail' }) },
      { icon: 'calendar', label: 'Time off request', run: () => a.go('#/rota/leave') },
      '-',
      { icon: 'edit', label: 'Note', run: () => O.toast('Note added', { icon: 'edit' }) },
    ], { align: 'end' }) },
  },
  pages,
  home: 'today',
  tabbar: ['today', 'rota', 'people', 'reports'],
  crumbsRoot: 'Harbor',
  titleSuffix: ' · Harbor',
  keys: [{ key: 'n', label: 'New shift', run: () => newShift() }],
  search: (s) => [{ label: 'People', items: TEAM.filter((p) => !s || `${p.name} ${p.role}`.toLowerCase().includes(s)).map((p) => ({ title: p.name, sub: p.role, html: C.av(p, 'sm'), run: () => openPerson(p) })) }],
});

/* small hooks for the playground (same-origin iframe) */
function setAccent(hex) {
  const r = document.documentElement.style;
  if (!hex) { ['--gk-accent', '--gk-accent-2', '--gk-accent-soft', '--gk-accent-line', '--gk-accent-grad'].forEach((k) => r.removeProperty(k)); return; }
  r.setProperty('--gk-accent', hex);
  r.setProperty('--gk-accent-2', `color-mix(in oklab, ${hex} 82%, black)`);
  r.setProperty('--gk-accent-soft', `color-mix(in oklab, ${hex} 14%, var(--gk-card))`);
  r.setProperty('--gk-accent-line', `color-mix(in oklab, ${hex} 40%, var(--gk-card))`);
  r.setProperty('--gk-accent-grad', `linear-gradient(140deg, ${hex}, color-mix(in oklab, ${hex} 70%, white))`);
}
window.app = app;
const EXTRA = [{ who: 3, when: '9 Feb', why: 'Moving house' }, { who: 1, when: '12 – 13 Feb', why: 'Conference' }, { who: 0, when: '20 Feb', why: 'Day off' }];
function addRequest() {
  pending = [...pending, EXTRA[pending.length % EXTRA.length]];
  app.refreshCounts();                                // nav count + tab badge flash
  if (app.route().page === 'rota' && app.route().sub === 'leave') app.refresh({ swap: true });
  O.toast('New time-off request', { icon: 'calendar' });
}
window.demo = { app, setAccent, ring: () => app.setBell(++bell), newShift, addRequest };
