/* Layout pages. Each key is a sub-page id from nav.js. See kit.js for the definition format.
   Shell-level demos embed the small "Harbor" app from ./demo/app.html in an iframe, so the real
   sidebar, topbar and tab bar run at their own size. Controls change its URL options:
   ?rail=1 ?theme=dark|light ?intro=0 ?tabs=0 ?accent=<hex> ?page=<route> */
import { M, C, icon, esc } from '../kit.js';

/* ---------------- iframe helpers ---------------- */
const DEFAULT_ACCENT = '#5b4cf0';
const PAGES = [['today', 'Today'], ['rota/week', 'Schedule · This week'], ['rota/month', 'Schedule · This month'], ['rota/leave', 'Schedule · Time off'], ['people', 'People'], ['reports/overview', 'Reports · Overview'], ['settings', 'Settings'], ['help', 'Help']];

const demoSrc = (c = {}) => {
  const q = new URLSearchParams();
  if (c.rail) q.set('rail', '1');
  if (c.theme === 'light' || c.theme === 'dark') q.set('theme', c.theme);
  if (c.intro === false) q.set('intro', '0');
  if (c.tabs === false) q.set('tabs', '0');
  if (c.accent && c.accent.toLowerCase() !== DEFAULT_ACCENT) q.set('accent', c.accent.replace('#', ''));
  if (c.page && c.page !== 'today') q.set('page', c.page);
  const s = q.toString().replace(/%2F/gi, '/');
  return './demo/app.html' + (s ? '?' + s : '');
};
const frame = (c, h = 560) => `<iframe src="${esc(demoSrc(c))}" title="Demo app" style="height:${h}px"></iframe>`;
/** the demo app exposes window.demo = { app, setAccent, ring, newShift, addRequest } (same origin) */
const demo = (stage) => { try { return stage.querySelector('iframe')?.contentWindow?.demo ?? null; } catch { return null; } };
const reload = (stage, c) => { const f = stage.querySelector('iframe'); if (f) f.src = demoSrc(c); };
/** accent changes live inside the running demo; everything else reloads it with new URL options */
const update = (stage, c, k) => {
  if (k === 'accent') { demo(stage)?.setAccent(c.accent.toLowerCase() === DEFAULT_ACCENT ? '' : c.accent); return; }
  reload(stage, c);
};
const IFRAME_STAGE = { height: 600, pad: true, center: false };

const cTheme = () => ({ type: 'seg', key: 'theme', label: 'Theme', options: [['auto', 'Match'], ['light', 'Light'], ['dark', 'Dark']], value: 'auto' });
const cAccent = () => ({ type: 'color', key: 'accent', label: 'Accent colour', value: DEFAULT_ACCENT });
const cPage = (value = 'today') => ({ type: 'select', key: 'page', label: 'Start page', options: PAGES, value });
const cOpen = () => ({ type: 'button', key: 'open', label: 'Open in a new tab', icon: 'external', run: (stage, c) => window.open(demoSrc(c), '_blank', 'noopener') });

const SHELL_IMPORT = "import { createShell } from '@gecko-ui-kit/shell'";
/** How the chosen theme looks in the page's HTML (Match = no attribute). */
const themeHTML = (c) => c.theme === 'light' || c.theme === 'dark'
  ? `<!-- always ${c.theme}: set it on <html> (or call theme('${c.theme}') from @gecko-ui-kit/motion) -->
<html data-theme="${c.theme}">`
  : `<!-- Match: no data-theme, so it uses the saved choice, else the system setting -->
<html>`;
const accentCSS = (c) => `/* brand colour comes from tokens — override it in your own :root */
:root {
  --gk-accent: ${c.accent};
}`;

/* ======================================================================= */
/* Sidebar                                                                 */
/* ======================================================================= */
const sidebar = {
  title: 'Sidebar',
  lead: 'The main menu of the app shell. A pill stretches from item to item, the open section unfolds its sub-pages, numbers flash when they change, and the brand and your account sit at the top and bottom. You describe it with plain data; <code>createShell()</code> builds it.',
  examples: [
    {
      title: 'Live sidebar',
      desc: 'This is a small demo app in a frame. Click the menu items: the pill stretches and Schedule unfolds its sub-pages. Press “New time-off request” to see the count flash.',
      stage: IFRAME_STAGE,
      controls: [
        cPage('rota/week'), cTheme(), cAccent(),
        { type: 'button', key: 'req', label: 'New time-off request', icon: 'bell', primary: true, run: (stage) => demo(stage)?.addRequest() },
        cOpen(),
      ],
      html: (c) => frame(c),
      update,
      code: (c) => [
        { label: 'JS', lang: 'js', code: `${SHELL_IMPORT}

let requests = loadRequests()

const app = createShell({
  mount: '#app',
  brand: { name: 'Harbor', sub: 'Team workspace', icon: 'logo' },
  nav: [
    { label: 'Workspace', items: [
      { id: 'today', label: 'Today', icon: 'today', blurb: 'Your day at a glance' },
      { id: 'rota', label: 'Schedule', icon: 'rota',
        count: () => requests.length,               // a number badge (hidden at 0)
        subs: [['week', 'This week'], ['month', 'This month'], ['leave', 'Time off']] },
    ] },
    { label: 'Team', items: [
      { id: 'people', label: 'People', icon: 'people' },
      { id: 'reports', label: 'Reports', icon: 'layers', subs: [['overview', 'Overview'], ['exports', 'Exports']] },
    ] },
  ],
  end: [                                            // pinned to the bottom
    { id: 'settings', label: 'Settings', icon: 'settings' },
    { id: 'help', label: 'Help', icon: 'help' },
  ],
  user: { name: 'Pim Wong', ini: 'PW', tone: 'indigo', role: 'Design lead',
    menu: [{ icon: 'user', label: 'Your profile', run: openProfile }] },
  home: '${c.page.split('/')[0]}',
  pages: { /* see “Full app shell” */ },
})
app.go('#/${c.page}')      // open this page

// after the data changed: the badge flashes to its new number
requests.push(newRequest)
app.refreshCounts()` },
        { label: 'CSS', lang: 'css', code: `/* brand + size come from tokens — override them in your own :root */
:root {
  --gk-accent: ${c.accent};
  --gk-side-w: 248px;   /* open sidebar */
  --gk-rail-w: 76px;    /* collapsed rail */
}` },
        { label: 'HTML', lang: 'html', code: themeHTML(c) },
      ],
    },
  ],
  api: [
    ['nav: [{ label, items }]', 'Groups of menu items. <code>label</code> is the small heading above a group (optional).'],
    ['item.id / label / icon', 'The route (<code>#/id</code>), the text and an icon name from <code>@gecko-ui-kit/icons</code>.'],
    ['item.subs: [[id, label]]', 'Sub-pages (<code>#/id/sub</code>). They unfold under the item when it is open, and appear as tabs in the page header.'],
    ['item.count', 'A number or a function. Shown as a badge; call <code>app.refreshCounts()</code> after it changes.'],
    ['item.blurb', 'A short line shown in the rail flyout and the search palette.'],
    ['item.tabs', '<code>false</code> hides the sub-page tabs for this item only.'],
    ['end: [items]', 'Items pinned to the bottom of the sidebar (settings, help).'],
    ['brand: { name, sub, icon, html, href }', 'The top of the sidebar. <code>html</code> replaces the icon with your own logo.'],
    ['user: { name, ini, tone, role, online, menu }', 'The account button at the bottom. <code>menu</code> items are added above “Keyboard shortcuts” and “Replay intro”.'],
  ],
};

/* ======================================================================= */
/* Rail & flyout                                                           */
/* ======================================================================= */
const rail = {
  title: 'Rail & flyout',
  lead: 'Collapse the sidebar to a slim rail of icons to give the page more room. The icons glide to their new places, the panel narrows and the page slides along. In the rail, hover an icon to get a flyout with its name and sub-pages.',
  examples: [
    {
      title: 'Collapse and hover',
      desc: 'Hover the rail icons for the flyout. Press <kbd>[</kbd> inside the demo, click the panel button at the top, or use “Collapse / expand” to see the change.',
      stage: IFRAME_STAGE,
      controls: [
        { type: 'switch', key: 'rail', label: 'Start as a rail', value: true },
        cPage('rota/week'), cTheme(),
        { type: 'button', key: 'toggle', label: 'Collapse / expand', icon: 'sidebar', primary: true, run: (stage) => { const a = demo(stage)?.app; a?.setRail(!a.isRail()); } },
        cOpen(),
      ],
      html: (c) => frame(c),
      update,
      code: (c) => [
        { label: 'JS', lang: 'js', code: `${SHELL_IMPORT}

const app = createShell({
  // …
  storageKey: 'my-app',     // the choice is saved as 'my-app:pinned'
  railBreakpoint: 1280,     // with nothing saved, narrower windows start as a rail
  home: '${c.page.split('/')[0]}',
})
app.go('#/${c.page}')      // open this page

app.setRail(${c.rail ? 'false' : 'true'})        // ${c.rail ? 'expand' : 'collapse'}, with the motion
app.isRail()              // → ${c.rail ? 'true' : 'false'}
// the [ key and the panel button at the top do the same` },
        { label: 'HTML', lang: 'html', code: `${themeHTML(c)}
<!-- in <head>: set the saved state before the first paint, so it never jumps -->
<script>
  try {
    const p = localStorage.getItem('my-app:pinned')
    if (p === '0' || (p === null && innerWidth < 1280)) document.documentElement.classList.add('gk-is-rail')
  } catch {}
</script>` },
      ],
    },
  ],
  api: [
    ['app.setRail(true | false)', 'Collapse or expand with the motion. Saved when the window is at least <code>railBreakpoint</code> wide.'],
    ['app.isRail()', '<code>true</code> while collapsed.'],
    ['railBreakpoint', 'Default <code>1280</code>. With nothing saved, narrower windows start as a rail.'],
    ['storageKey', 'Prefix for saved choices: <code>&lt;key&gt;:pinned</code> and <code>&lt;key&gt;:theme</code>. Default <code>"gecko"</code>.'],
    ['html.gk-is-rail', 'The class that switches the layout. Add it before first paint to avoid a jump.'],
    ['--gk-rail-w', 'Rail width token (default <code>76px</code>).'],
  ],
};

/* ======================================================================= */
/* Navbar / Topbar                                                         */
/* ======================================================================= */
const topbar = {
  title: 'Navbar / Topbar',
  lead: 'The bar above the page: breadcrumbs, a search button that opens the command palette, a theme switch that spreads from the button, a bell with a count, and one main action. It sticks to the top and frosts over the page as you scroll.',
  examples: [
    {
      title: 'Live topbar',
      desc: 'Try the buttons inside the demo, or drive it from here. Scroll the demo page to see the bar frost.',
      stage: IFRAME_STAGE,
      controls: [
        cTheme(), cAccent(),
        { type: 'button', key: 'bell', label: 'Ring the bell', icon: 'bell', primary: true, run: (stage) => demo(stage)?.ring() },
        { type: 'button', key: 'search', label: 'Open search', icon: 'search', run: (stage) => demo(stage)?.app.palette() },
        { type: 'button', key: 'new', label: 'Open “New”', icon: 'plus', run: (stage) => { try { stage.querySelector('iframe').contentDocument.querySelector('.gk-top__new')?.click(); } catch {} } },
        cOpen(),
      ],
      html: (c) => frame(c),
      update,
      code: (c) => [
        { label: 'JS', lang: 'js', code: `${SHELL_IMPORT}
import * as O from '@gecko-ui-kit/overlays'

let unread = 2

const app = createShell({
  // …
  crumbsRoot: 'Harbor',                       // first breadcrumb
  top: {
    search: { placeholder: 'Search Harbor…' },  // false hides it; onOpen() replaces the palette
    theme: true,                                // false hides the theme switch
    bell: {
      count: unread,
      onClick: (button, app) => {
        O.popover(button, notificationsHTML(), { align: 'end', className: 'pop--wide' })
        app.setBell(unread = 0)
      },
    },
    primary: {
      label: 'New', icon: 'plus',
      run: (button, app) => O.menu(button, [
        { label: 'Create' },
        { icon: 'rota', label: 'Shift', kbd: 'N', run: newShift },
        { icon: 'mail', label: 'Invite a teammate', run: invite },
      ], { align: 'end' }),
    },
    html: '',                                   // extra HTML before the theme button
  },
  // extra groups in the ⌘K palette
  search: (q) => [{ label: 'People', items: people.filter((p) => p.name.toLowerCase().includes(q)) }],
})

app.setBell(3)     // a higher number wiggles the bell and pops the badge
app.palette()      // open search from code` },
        { label: 'HTML', lang: 'html', code: themeHTML(c) },
        { label: 'CSS', lang: 'css', code: accentCSS(c) },
      ],
    },
  ],
  api: [
    ['top.search', '<code>{ placeholder, onOpen }</code> or <code>false</code>. Opens with a click, <kbd>⌘K</kbd> or <kbd>/</kbd>.'],
    ['top.theme', '<code>false</code> hides the theme switch. The choice is saved as <code>&lt;storageKey&gt;:theme</code>.'],
    ['top.bell: { count, onClick(btn, app) }', 'A bell with a number badge.'],
    ['top.primary: { label, icon, tip, run(btn, app) }', 'The main button on the right. On phones it shrinks to its icon.'],
    ['top.html', 'Any extra HTML (the playground puts its speed switch here).'],
    ['crumbsRoot', 'Text for the first breadcrumb. The rest come from the route.'],
    ['search(q) → groups', 'Extra groups for the palette, above “Go to”.'],
    ['app.setBell(n) / app.palette()', 'Change the badge; open the palette.'],
  ],
};

/* ======================================================================= */
/* Page header                                                             */
/* ======================================================================= */
const PH_TABS = [['week', 'This week'], ['month', 'This month'], ['leave', 'Time off', 3]];
const phBody = (v) => ({
  week: `<div class="ly-minis">${[['Shifts', 42], ['Hours', 318], ['Open', 3]].map(([l, n]) => `<div class="gk-card ly-mini"><small>${l}</small><b>${C.num(n)}</b></div>`).join('')}</div>`,
  month: `<div class="gk-card ly-mini ly-mini--wide"><small>December</small><div class="ly-dots">${Array.from({ length: 28 }, (_, i) => `<i class="${i % 7 > 4 ? 'gk-is-off' : ''}"></i>`).join('')}</div></div>`,
  leave: `<div class="gk-card ly-mini ly-mini--wide">${['Mali · 14 – 16 Jan', 'Kanya · 20 Jan', 'Tawan · 3 – 7 Feb'].map((t) => `<div class="ly-req"><span>${t}</span>${C.tag('Waiting', 'warn')}</div>`).join('')}</div>`,
}[v]);

const phead = {
  title: 'Page header',
  lead: 'The top of every page: a small eyebrow, a big title whose letters roll up, a line of text, buttons on the right, and tabs with an underline that stretches to the chosen tab. The shell builds it from <code>head()</code>; you can also use the pieces on their own.',
  examples: [
    {
      title: 'Title and tabs',
      desc: 'Click the tabs: the underline stretches and the content swaps in the direction you moved. Edit the title to replay the letters.',
      stage: { height: 380, center: false },
      controls: [
        { type: 'text', key: 'title', label: 'Title', value: 'Schedule' },
        { type: 'switch', key: 'eyebrow', label: 'Eyebrow', value: true },
        { type: 'switch', key: 'actions', label: 'Buttons', value: true },
        { type: 'switch', key: 'tabs', label: 'Tabs', value: true },
      ],
      html: (c) => `<div class="ly-page">
        <header class="gk-phead"><div class="gk-phead__text">${c.eyebrow ? '<span class="gk-phead__eyebrow">Workspace</span>' : ''}<h1 data-text="${esc(c.title)}">${esc(c.title)}</h1><p>Who works when, day by day.</p></div>
          ${c.actions ? `<div class="gk-phead__actions">${C.btn('Share', { icon: 'send' })}${C.btn('Add shift', { variant: 'primary', icon: 'plus' })}</div>` : ''}</header>
        ${c.tabs ? C.tabs(PH_TABS, 'week', { name: 'ly-phead' }) : ''}
        <div class="ly-page__body">${phBody('week')}</div>
      </div>`,
      mount: (stage) => {
        const h1 = stage.querySelector('.gk-phead h1'), body = stage.querySelector('.ly-page__body');
        M.title(h1);
        M.slide(stage.querySelectorAll('.gk-phead__eyebrow, .gk-phead p, .gk-phead__actions > *'), { y: 10, stagger: 0.05, delay: 0.12 });
        M.rise(body.querySelectorAll('.gk-card'), { stagger: 0.05, delay: 0.15 }); C.animateBits(body);
        const tabs = stage.querySelector('.gk-tabs'); if (!tabs) return;
        // the kit already ran C.bindAll(stage), so bindTabs moves the line; we only swap the content
        let cur = 'week';
        tabs.addEventListener('click', (e) => {
          const b = e.target.closest('[data-v]'); if (!b || b.dataset.v === cur) return;
          const ids = PH_TABS.map(([id]) => id), dir = ids.indexOf(b.dataset.v) > ids.indexOf(cur) ? 1 : -1;
          cur = b.dataset.v;
          M.swap(body, dir, () => { body.innerHTML = phBody(cur); C.animateBits(body); M.rise(body.querySelectorAll('.gk-card'), { stagger: 0.05 }); });
        });
      },
      code: (c) => [
        { label: 'In the shell', lang: 'js', code: `${SHELL_IMPORT}

createShell({
  // …
  tabs: ${c.tabs ? 'true' : 'false'},               // sub-pages as tabs under the header
  pages: {
    // one entry per sub-page ('rota/week'), or one for the whole section ('rota')
    'rota/week': {
      head: (sub, app) => ({${c.eyebrow ? `
        eyebrow: 'Workspace',` : ''}
        title: '${c.title}',
        sub: 'Who works when, day by day.',${c.actions ? `
        actions: '<button class="gk-btn" data-share>Share</button>',` : ''}
      }),
      headMount: (header, sub, app) => { /* wire the buttons */ },
      counts: () => ({ leave: 3 }),     // badges on the tabs
      body: (sub, app) => '<div class="gk-card">…</div>',
      mount: (el, sub, app) => {},
    },
  },
})` },
        { label: 'On its own', lang: 'js', code: `import { title, slide, swap } from '@gecko-ui-kit/motion'
import { tabs, bindTabs } from '@gecko-ui-kit/components'

el.innerHTML = \`
  <header class="gk-phead">
    <div class="gk-phead__text">${c.eyebrow ? `
      <span class="gk-phead__eyebrow">Workspace</span>` : ''}
      <h1>${c.title}</h1>
      <p>Who works when, day by day.</p>
    </div>
  </header>
  \${tabs([['week', 'This week'], ['month', 'This month'], ['leave', 'Time off', 3]], 'week')}
  <div class="body">…</div>\`

title(el.querySelector('h1'))                       // letters roll up
slide(el.querySelectorAll('.gk-phead p, .gk-phead__eyebrow'))

const body = el.querySelector('.body')
let current = 'week'
bindTabs(el, (name, value) => {                     // the line stretches by itself
  const dir = order(value) > order(current) ? 1 : -1
  current = value
  swap(body, dir, () => { body.innerHTML = render(value) })
})` },
      ],
    },
  ],
  api: [
    ['head(sub, app) → { title, sub, eyebrow, actions }', 'The header for a page. <code>sub</code> and <code>eyebrow</code> may hold simple HTML; <code>actions</code> is HTML for the buttons.'],
    ['headMount(header, sub, app)', 'Wire the header buttons. Also runs when only the sub-page changes, so bind once.'],
    ['counts() → { subId: n }', 'Number badges on the tabs. <code>app.refreshCounts()</code> updates them.'],
    ['tabs (shell option)', '<code>true</code> by default. <code>false</code> hides sub-page tabs everywhere; <code>item.tabs</code> sets it per item.'],
    ['title(h1) / retitle(h1, text)', 'From <code>@gecko-ui-kit/motion</code>: roll the letters up; change the text and roll again.'],
    ['tabs(items, value) + bindTabs(root, onChange)', 'From <code>@gecko-ui-kit/components</code>: tab buttons with a stretchy underline.'],
  ],
};

/* ======================================================================= */
/* Mobile tabbar                                                           */
/* ======================================================================= */
const tabbar = {
  title: 'Mobile tabbar',
  lead: 'On phones the sidebar hides and a tab bar sits at the bottom with your main sections. A soft highlight stretches to the tab you tap, “More” lists the rest, and the menu button opens the full sidebar as a drawer. Modals and drawers become bottom sheets.',
  examples: [
    {
      title: 'Phone size',
      desc: 'The demo app at 390px wide. Tap the tabs, “More”, the menu button and “New”.',
      stage: { height: 640, pad: true, center: true },
      controls: [
        cPage('today'), cTheme(), cAccent(),
        { type: 'button', key: 'shift', label: 'Open a modal', icon: 'window', primary: true, run: (stage) => demo(stage)?.newShift() },
        cOpen(),
      ],
      html: (c) => `<div class="ly-phone"><iframe src="${esc(demoSrc(c))}" title="Demo app at phone size"></iframe></div>`,
      update,
      code: (c) => [
        { label: 'JS', lang: 'js', code: `${SHELL_IMPORT}

const app = createShell({
  // …
  tabbar: ['today', 'rota', 'people', 'reports'],   // default: the first four items
  mobile: 760,                                      // phone layout at this width and below
  home: '${c.page.split('/')[0]}',
})
app.go('#/${c.page}')                               // open this page
// items not in the tab bar go under “More”` },
        { label: 'HTML', lang: 'html', code: `<!-- needed for the phone layout -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${themeHTML(c)}` },
        { label: 'CSS', lang: 'css', code: accentCSS(c) },
      ],
    },
  ],
  api: [
    ['tabbar: [ids]', 'Which items get a tab (default: the first four). The rest are listed under “More”.'],
    ['mobile', 'Width in px at and below which the phone layout is used (default <code>760</code>). Also sets <code>O.config.mobile</code>.'],
    ['html.gk-is-sideopen', 'Set while the sidebar is open as a drawer on phones.'],
    ['--gk-safe-*', '<code>--gk-safe-t</code>, <code>-r</code>, <code>-b</code>, <code>-l</code>: room for a phone’s notch, rounded corners and home bar (from <code>viewport-fit=cover</code>; 0 on desktop). The topbar, sidebar, tab bar and page keep clear of it. Set them yourself if your app already pads for the notch.'],
  ],
};

/* ======================================================================= */
/* Full app shell                                                          */
/* ======================================================================= */
const shellCode = (c) => `${SHELL_IMPORT}
import * as C from '@gecko-ui-kit/components'
import * as O from '@gecko-ui-kit/overlays'

const app = createShell({
  mount: '#app',
  storageKey: 'harbor',            // saved rail + theme: 'harbor:pinned', 'harbor:theme'
  home: 'today',
  intro: ${c.intro ? 'true' : 'false'},                     // sidebar + topbar play in on load
  tabs: ${c.tabs ? 'true' : 'false'},                      // sub-pages as tabs in the page header
  crumbsRoot: 'Harbor',
  titleSuffix: ' · Harbor',        // document.title = page title + this

  brand: { name: 'Harbor', sub: 'Team workspace', icon: 'logo' },
  nav: [
    { label: 'Workspace', items: [
      { id: 'today', label: 'Today', icon: 'today' },
      { id: 'rota', label: 'Schedule', icon: 'rota', count: () => requests.length,
        subs: [['week', 'This week'], ['month', 'This month'], ['leave', 'Time off']] },
    ] },
    { label: 'Team', items: [
      { id: 'people', label: 'People', icon: 'people' },
      { id: 'reports', label: 'Reports', icon: 'layers', subs: [['overview', 'Overview'], ['exports', 'Exports']] },
    ] },
  ],
  end: [{ id: 'settings', label: 'Settings', icon: 'settings' }, { id: 'help', label: 'Help', icon: 'help' }],
  user: { name: 'Pim Wong', ini: 'PW', tone: 'indigo', role: 'Design lead' },

  top: {
    search: { placeholder: 'Search Harbor…' },
    bell: { count: 2, onClick: (btn, app) => { O.popover(btn, notes(), { align: 'end' }); app.setBell(0) } },
    primary: { label: 'New', icon: 'plus', run: (btn) => O.menu(btn, newItems, { align: 'end' }) },
  },
  tabbar: ['today', 'rota', 'people', 'reports'],
  keys: [{ key: 'n', label: 'New shift', run: newShift }],   // listed in the ? shortcuts
  search: (q) => [{ label: 'People', items: findPeople(q) }],

  pages: {
    today: {
      head: () => ({ eyebrow: 'Monday 7 December', title: 'Good to see you, Pim', sub: 'Here is how the week is shaping up.' }),
      body: () => \`<div class="gk-kpis">
          \${C.kpi('Shifts this week', C.num(42))}
          \${C.kpi('Hours planned', C.num(318, '', 'h'))}
        </div>
        <section class="gk-card">…</section>\`,
      // cards and KPIs rise in by themselves; return 'custom' to animate them yourself
      mount: (el, sub, app) => {},
    },
    'rota/week': { head: () => ({ title: 'This week' }), body: () => '…', counts: () => ({ leave: requests.length }) },
    'rota/month': { head: () => ({ title: 'This month' }), body: () => '…', counts: () => ({ leave: requests.length }) },
    'rota/leave': { head: () => ({ title: 'Time off' }), body: () => '…', counts: () => ({ leave: requests.length }) },
    people: { head: () => ({ title: 'People' }), body: () => '…' },
    reports: { head: (sub) => ({ title: sub === 'overview' ? 'Overview' : 'Exports' }), body: (sub) => '…' },
    settings: { head: () => ({ title: 'Settings' }), body: () => '…' },
    help: { head: () => ({ title: 'Help' }), body: () => '…' },
  },
})

app.on('route', (route, prev) => console.log(route.page, route.sub))
app.go('#/${c.page}')${c.rail ? `
app.setRail(true)                // start as a slim rail` : ''}`;

const shellHTML = (c) => `<!doctype html>
<html lang="en"${c.theme === 'light' || c.theme === 'dark' ? ` data-theme="${c.theme}"` : ''}${c.rail ? ' class="gk-is-rail"' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <!-- order matters: tokens, motion, components, overlays, shell, then your own -->
  <link rel="stylesheet" href="node_modules/@gecko-ui-kit/tokens/style.css">
  <link rel="stylesheet" href="node_modules/@gecko-ui-kit/motion/motion.css">
  <link rel="stylesheet" href="node_modules/@gecko-ui-kit/components/style.css">
  <link rel="stylesheet" href="node_modules/@gecko-ui-kit/overlays/style.css">
  <link rel="stylesheet" href="node_modules/@gecko-ui-kit/shell/style.css">
  <link rel="stylesheet" href="app.css">${c.accent.toLowerCase() !== DEFAULT_ACCENT ? `
  <style>:root { --gk-accent: ${c.accent}; }</style>` : ''}
  <script>
    // saved theme + rail before first paint (no flash)${c.theme === 'light' || c.theme === 'dark' ? `
    // (data-theme is fixed to ${c.theme} above, so the saved theme is ignored)` : ''}
    try {
      const t = localStorage.getItem('harbor:theme'); if (t) document.documentElement.dataset.theme = t;
      const p = localStorage.getItem('harbor:pinned');
      if (p === '0' || (p === null && innerWidth < 1280)) document.documentElement.classList.add('gk-is-rail');
    } catch {}
  </script>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="app.js"></script>
</body>
</html>`;

const shell = {
  title: 'Full app shell',
  lead: 'Everything together: sidebar, rail, topbar, page header, router, page swaps, tab bar, shortcuts and the opening animation — from one <code>createShell()</code> call. You write the pages as small functions that return HTML.',
  examples: [
    {
      title: 'The whole app',
      desc: 'A complete small app. Change the options to load it again with them. Press <kbd>?</kbd> inside it for the shortcuts.',
      stage: { height: 680, pad: true, center: false },
      controls: [
        { type: 'switch', key: 'rail', label: 'Start as a rail', value: false },
        { type: 'switch', key: 'tabs', label: 'Sub-page tabs', value: true },
        { type: 'switch', key: 'intro', label: 'Intro animation', value: true },
        cPage('today'), cTheme(), cAccent(), cOpen(),
      ],
      html: (c) => frame(c, 640),
      update,
      code: (c) => [
        { label: 'JS', lang: 'js', code: shellCode(c) },
        { label: 'HTML', lang: 'html', code: shellHTML(c) },
      ],
    },
    {
      title: 'Demo app options',
      body: `<p>The demo lives at <code>playground/demo/app.html</code>. Open it on its own and add options to the address:</p>
        <ul>
          <li><code>?rail=1</code> — start as a rail</li>
          <li><code>?theme=dark</code> or <code>?theme=light</code> — inside the playground it follows the playground theme by default</li>
          <li><code>?intro=0</code> — skip the opening animation</li>
          <li><code>?tabs=0</code> — no sub-page tabs</li>
          <li><code>?accent=e25577</code> — any hex colour, without the <code>#</code></li>
          <li><code>?page=rota/week</code> — the page to start on</li>
        </ul>
        <p>For example <a href="./demo/app.html?rail=1&amp;theme=dark&amp;page=rota/leave" target="_blank" rel="noopener">${icon('external')} rail, dark, on Time off</a>.</p>`,
    },
  ],
  api: [
    ['createShell(config) → app', 'Builds the frame inside <code>mount</code> and starts the router.'],
    ['pages[id | \'id/sub\']', '<code>{ head, body, mount, headMount, counts }</code>. An entry for <code>\'rota/week\'</code> wins over one for <code>\'rota\'</code>.'],
    ['home / fallback(route)', 'The start page (default: the first item) and an optional page for routes without an entry.'],
    ['intro / shortcuts', '<code>false</code> turns off the opening animation / the built-in keys (<kbd>⌘K</kbd> <kbd>/</kbd> <kbd>[</kbd> <kbd>?</kbd> <kbd>Esc</kbd>).'],
    ['keys: [{ key, label, run(app) }]', 'Your own single-key shortcuts, also listed in the <kbd>?</kbd> window.'],
    ['router: \'history\', base', 'Real addresses (<code>/app/rota/week</code>) instead of <code>#/rota/week</code>. Links inside the app change the page without a reload, and back / forward land where you were scrolled. The server must send the same page for every address under <code>base</code>. Default: <code>\'hash\'</code>.'],
    ['pages[\'rent/:id\'] · pages[\'docs/*\']', 'One entry for many addresses. <code>head</code>, <code>body</code> and <code>mount</code> get the route as their last argument: <code>params.id</code>, <code>params[\'*\']</code> (the rest of the path), <code>query</code> (URLSearchParams).'],
    ['pages[\'404\'] · pages.error', 'A page for an unknown address (without it, as before, the start page opens), and <code>error.body(error, app)</code> when a page\'s <code>body</code> or <code>mount</code> throws.'],
    ['meta · pages[id].meta', 'Site defaults for <code>&lt;head&gt;</code> (<code>{ description, image, jsonld }</code>) and a page\'s own <code>meta</code>: an object or <code>(route, app) =&gt; object</code>. On every page change the shell writes the title, description, sharing tags and JSON-LD (<code>setMeta</code> from components). Without them only the title changes, as before.'],
    ['redirects · beforeEach(to, from)', '<code>{ \'old/:id\': \'rent/:id\' }</code>. The guard returns <code>false</code> to stay, or a path to go there instead (e.g. <code>\'login\'</code>). It may return a Promise.'],
    ['app.route() / app.go(path) / app.href(path)', 'Current <code>{ page, sub, params, query, path }</code>; go to <code>\'rota/week\'</code> (or <code>\'#/rota/week\'</code>); the link for a path in either mode. Moving down the menu slides forward, up slides back.'],
    ['app.refresh({ swap }) / app.refreshCounts()', 'Re-render the page body (animated with <code>swap: true</code>); update counts and tab badges.'],
    ['app.setPage(id, page)', 'Hot reload: put a new version of a page in; the page on screen draws again in place, same scroll. Vite: <code>import.meta.hot.accept(\'./pages/rent.js\', (m) =&gt; app.setPage(\'rent\', m.default))</code>.'],
    ['renderShell(config, url)', 'The same frame drawn on a server (Node, Astro), no <code>window</code> needed: <code>{ html, head, status, redirect, route }</code>. <code>createShell</code> finds that HTML in <code>mount</code> and takes it over: no redraw, no intro.'],
    ['app.on(\'route\' | \'error\', fn) → off()', 'Run something after every page change, or when a page throws.'],
    ['app.intro(true) / app.shortcuts() / app.palette()', 'Replay the opening animation; open the shortcuts list; open search.'],
    ['app.el.root / side / view / top', 'The main elements, if you need them.'],
  ],
};

/* ---------------- Faster pages: the Trips demo (./demo/fast.html) ---------------- */
const fastSrc = (c) => {
  const q = new URLSearchParams();
  if (c.prefetch !== 'hover') q.set('prefetch', c.prefetch);
  if (c.delay !== 900) q.set('delay', c.delay);
  if (!c.grow) q.set('vt', '0');
  if (c.fail) q.set('fail', '1');
  const s = q.toString();
  return './demo/fast.html' + (s ? '?' + s : '');
};
/** the demo reports what it fetched; each line goes under it, newest first, with the time since the demo opened */
const fastLog = (stage) => {
  const list = stage.querySelector('.ly-log'), f = stage.querySelector('iframe');
  if (!list || !f) return;
  list.innerHTML = '';
  const t0 = performance.now();
  const hook = () => { try { f.contentWindow.demo = f.contentWindow.demo || {}; f.contentWindow.demo.onLog = (text) => {
    const li = document.createElement('li');
    li.innerHTML = `<time>${((performance.now() - t0) / 1000).toFixed(1)} s</time><span>${esc(text)}</span>`;
    list.prepend(li); while (list.children.length > 30) list.lastChild.remove();
  }; } catch {} };
  f.addEventListener('load', hook); hook();
};
const fastCode = (c) => {
  const grow = (id) => (c.grow ? ` data-gk-transition="place-${id}"` : '');
  return `${SHELL_IMPORT};

const app = createShell({
  prefetch: ${c.prefetch === 'off' ? 'false' : `'${c.prefetch}'`},${c.prefetch === 'hover' ? '                 // point at a link: its page is fetched before the click' : c.prefetch === 'visible' ? '               // links fetch their page as they come into view' : '                    // nothing is fetched ahead'}
  pages: {
    places: {
      head: () => ({ title: 'Places' }),
      body: () => places.map((p) => \`<a href="#/place/\${p.id}">
        <img${grow('${p.id}')} src="\${p.photo}" alt="">\${p.name}</a>\`).join(''),
    },
    'place/:id': {
      // runs first; the page on screen stays (thin loading bar) until the data is here.
      // The demo's server answers in ${c.delay} ms.
      load: async (route, { signal }) =>
        (await fetch(\`/api/places/\${route.params.id}\`, { signal })).json(),
      head: (sub, app, r) => ({ title: r.data.name, sub: r.data.where }),
      body: (sub, app, r) => \`<img${grow('${r.params.id}')} src="\${r.data.photo}" alt="">
        <p>\${r.data.about}</p>\`,
    },
    saved: () => import('./pages/saved.js'),   // its own small file, fetched the first time it is needed
  },
});${c.fail ? `

// a load that fails shows "This page could not load" with a Try again button; hear about it here
app.on('error', (err, route) => report(err, route.path));` : ''}
app.on('after-enter', (route) => analytics.page(route.path));`;
};
const fast = {
  title: 'Faster pages',
  lead: 'A big app does not need to send every page at the start, and a page that needs data should get it before it shows. The shell fetches a page\'s code the first time it is needed, runs its <code>load()</code> first, fetches both ahead when you point at a link, and lets a photo grow from a card into the next page.',
  examples: [
    {
      title: 'Point, click, grow',
      desc: 'Point at a card and wait a moment, then click it: the data was fetched while you pointed, so the page opens at once. The log under the demo shows each step. Open <b>Saved</b> to see a page whose code arrives on its own.',
      stage: { height: 640, pad: true, center: false },
      controls: [
        { type: 'seg', key: 'prefetch', label: 'Prefetch', options: [['hover', 'On hover'], ['visible', 'In view'], ['off', 'Off']], value: 'hover' },
        { type: 'range', key: 'delay', label: 'Server answers in', min: 0, max: 3000, step: 100, value: 900, unit: ' ms' },
        { type: 'switch', key: 'grow', label: 'Photo grows into the page', value: true },
        { type: 'switch', key: 'fail', label: 'Server fails', value: false },
        { type: 'button', key: 'open', label: 'Open in a new tab', icon: 'external', run: (stage, c) => window.open(fastSrc(c), '_blank', 'noopener') },
      ],
      html: (c) => `<iframe src="${esc(fastSrc(c))}" title="Faster pages demo" style="height:450px"></iframe><ol class="ly-log" aria-label="What the demo fetched" aria-live="polite"></ol>`,
      mount: (stage) => fastLog(stage),
      // the slider moves in small steps: load the demo again once it rests
      update: (stage, c) => { clearTimeout(stage.__fastT); stage.__fastT = setTimeout(() => { const f = stage.querySelector('iframe'); if (f) { f.src = fastSrc(c); fastLog(stage); } }, 250); },
      code: (c) => [{ label: 'JS', lang: 'js', code: fastCode(c) }],
    },
  ],
  api: [
    ['pages.x = () => import(\'./x.js\')', 'The page\'s code is fetched the first time it is needed (its default export is the page). Bundlers make it its own small file.'],
    ['load(route, { signal, app, prefetch })', 'Runs before the page shows; its answer is <code>route.data</code> for <code>head</code>, <code>body</code>, <code>mount</code> and <code>meta</code>. The page on screen stays, with a thin loading bar. Leaving first aborts <code>signal</code>. A throw shows "This page could not load" with <b>Try again</b>.'],
    ['skeleton(sub, app, route) · config.skeleton(route)', 'What shows while the page the app <em>opens</em> on is loading (default: grey blocks).'],
    ['prefetch: \'hover\' | \'visible\' | \'load\' | false', 'Fetch a page\'s code and data before the click: when a link is pointed at, focused or touched (default), when it comes into view, or every nav page\'s code once the app is idle. Kept 30 s (<code>prefetchTime</code>). Off when the browser asks to save data.'],
    ['app.prefetch(path, { data })', 'Fetch a page ahead yourself.'],
    ['data-gk-transition="name"', 'The same name on two pages (a card\'s photo and the detail photo): it grows from one to the other with View Transitions, where the browser has them and motion is on. Use one name per item (<code>place-7</code>). <code>viewTransitions: true</code> uses them for every page change.'],
    ['data-gk-persist="name"', 'An element (a video, a chat) that lives on to the next page, into the spot with the same name.'],
    ['app.on(\'before-leave\' | \'after-enter\', fn)', 'Just before the swap <code>(next, current)</code>, and once the new page is in <code>(route)</code>. Also DOM events <code>gk:before-leave</code> / <code>gk:after-enter</code> on the mount element.'],
    ['renderShellAsync(config, url)', 'On a server: waits for the code and <code>load()</code>, draws the page with its data and puts the data in the HTML, so the browser does not fetch it again.'],
  ],
};

export default { sidebar, rail, topbar, phead, tabbar, shell, fast };
