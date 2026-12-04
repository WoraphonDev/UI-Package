import { useRef, useState } from 'react';
import { AppShell, Sidebar, Topbar, MobileTabbar, PageHeader, useShell, shellBootScript, Button, type ShellGroup, type ShellItem, type SidebarHandle } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;

const NAV: ShellGroup[] = [
  { label: 'Shop', items: [
    { id: 'today', label: 'Today', icon: 'today', href: '/', blurb: 'Your day at a glance' },
    { id: 'bikes', label: 'Bikes', icon: 'layers', subs: [['fleet', 'Fleet'], ['repairs', 'Repairs'], ['parts', 'Parts']] },
    { id: 'bookings', label: 'Bookings', icon: 'rota', count: 3 },
  ] },
  { label: 'People', items: [{ id: 'riders', label: 'Riders', icon: 'people' }, { id: 'reports', label: 'Reports', icon: 'table' }] },
];
const END: ShellItem[] = [{ id: 'settings', label: 'Settings', icon: 'settings' }];
const USER = { name: 'Pim Wong', ini: 'PW', tone: 'teal', role: 'Manager', menu: [{ icon: 'user', label: 'Profile' }] };

function Where() {
  const shell = useShell();
  return <output className="where">{shell ? `${shell.route.page}/${shell.route.sub}` : 'none'}</output>;
}
function TITLES(path: string) { return ({ '/': 'Good morning', '/bikes/fleet': 'Fleet', '/bikes/repairs': 'Repairs', '/bookings': 'Bookings' } as Record<string, string>)[path] ?? 'Page'; }

function ShellDemo({ log }: { log: Log }) {
  const [path, setPath] = useState('/bikes/fleet');
  const [bell, setBell] = useState(1);
  return <AppShell brand={{ name: 'MotoRent', sub: 'Chiang Mai' }} nav={NAV} end={END} user={USER} path={path} intro={false}
    onNavigate={(href) => { log('go', href); setPath(href); }} crumbsRoot="MotoRent" storageKey="fx-shell"
    top={{ search: { placeholder: 'Search bikes…' }, bell: { count: bell, onClick: () => log('bell') }, primary: { label: 'New booking', run: () => log('new') }, extra: <span className="extra" /> }}
    keys={[{ key: 'n', label: 'New booking', run: () => log('key n') }]}>
    <PageHeader eyebrow="Monday" title={TITLES(path)} sub="Who rides what." actions={<Button className="act">Export</Button>} counts={{ repairs: 2 }} />
    <section className="card body-card">Body of {path}</section>
    <Where />
    <button type="button" className="ring" onClick={() => setBell(4)}>ring</button>
  </AppShell>;
}

function SidebarDemo({ log }: { log: Log }) {
  const ref = useRef<SidebarHandle>(null);
  return <>
    <Sidebar ref={ref} brand={{ name: 'Friday', icon: 'logo' }} nav={NAV} path="/bookings" storageKey="fx-side" onNavigate={(h) => log(h)} />
    <button type="button" className="rail" onClick={() => ref.current?.setRail(!ref.current.isRail())}>rail</button>
  </>;
}

function HeaderDemo({ log }: { log: Log }) {
  const [tab, setTab] = useState('week');
  const [title, setTitle] = useState('Schedule');
  return <>
    <PageHeader title={title} sub="Who works when." tabs={[['week', 'This week'], ['month', 'This month'], ['leave', 'Time off', 3]]} value={tab}
      onTabChange={(id) => { setTab(id); log(id); }} />
    <button type="button" className="retitle" onClick={() => setTitle('จองที่นี่')}>retitle</button>
  </>;
}

export default [
  {
    name: 'AppShell',
    render: ({ log }) => <ShellDemo log={log} />,
    check: async (root, t) => {
      const side = t.$('aside.side')!, view = t.$('main.view')!;
      if (!t.$('.t-app > aside.side') || !t.$('.t-app > .t-main > header.top') || !view || !t.$('.t-app > nav.tabbar')) return 'frame markup wrong';
      if (!view.querySelector('.phead') || !view.querySelector('.body-card')) return 'page not inside main.view';
      const cur = () => t.$('.snav__item[aria-current="page"]')?.dataset.id;
      if (cur() !== 'bikes') return 'current item wrong: ' + cur();
      const subs = t.$('.snav__subs');
      if (!subs || subs.querySelector('[aria-current="page"]')?.textContent !== 'Fleet') return 'sub-pages not open';
      if (t.$('.snav__item[data-id="bookings"] .snav__count')?.textContent !== '3') return 'count missing';
      if (t.$('.crumbs')?.textContent !== 'MotoRentBikesFleet') return 'crumbs wrong: ' + t.$('.crumbs')?.textContent;
      const tabs = t.$$<HTMLAnchorElement>('nav.tabs > a');
      if (tabs.map((a) => a.getAttribute('href')).join() !== '/bikes/fleet,/bikes/repairs,/bikes/parts') return 'auto tabs wrong';
      if (tabs[1].querySelector('.badge')?.textContent !== '2') return 'tab count missing';
      if (t.$('.where')?.textContent !== 'bikes/fleet') return 'useShell wrong';
      if (!t.$('.top__in > .extra')) return 'top.extra missing';
      if (t.$('.side__me b')?.textContent !== 'Pim Wong' || t.$('.side__me .av')?.textContent !== 'PW') return 'user wrong';
      // a tab click navigates; the sidebar stays the same element
      await t.click(tabs[1]); await t.sleep(200);
      if (JSON.stringify(t.logged) !== '[["go","/bikes/repairs"]]') return 'tab did not navigate: ' + JSON.stringify(t.logged);
      if (t.$('aside.side') !== side) return 'sidebar remounted';
      if (t.$('.snav__subs [aria-current="page"]')?.textContent !== 'Repairs') return 'sub highlight did not move';
      if (t.$('.phead h1')?.getAttribute('aria-label') !== 'Repairs') return 'title did not change';
      // the open section's item folds its sub-pages instead of navigating
      await t.click('.snav__item[data-id="bikes"]'); await t.sleep(500);
      if (t.logged.length !== 1) return 'open item navigated';
      if (t.$('.snav__item[data-id="bikes"]')?.getAttribute('aria-expanded') !== 'false' || !t.$<HTMLElement>('.snav__subs')?.hidden) return 'did not fold';
      await t.click('.snav__item[data-id="bikes"]'); await t.sleep(500);
      if (t.$<HTMLElement>('.snav__subs')?.hidden) return 'did not unfold';
      // another item
      await t.click('.snav__item[data-id="bookings"]'); await t.sleep(200);
      if (cur() !== 'bookings' || t.$('.snav__subs')) return 'did not move to Bookings';
      if (t.$('nav.tabs')) return 'tabs shown for an item without subs';
      if (t.$('.where')?.textContent !== 'bookings/') return 'route not updated';
      // brand goes home
      await t.click('.side__head .brand'); await t.sleep(100);
      if (cur() !== 'today') return 'brand did not go home';
      // topbar
      await t.click('.top__new'); await t.click('.top__bell');
      if (JSON.stringify(t.logged.slice(-2)) !== '[["new"],["bell"]]') return 'primary / bell wrong';
      await t.click('.ring'); await t.sleep(50);
      if (t.$('.bell__n')?.textContent !== '4') return 'bell count did not change';
      // search → palette with the pages; picking one navigates
      await t.click('.top__in .search'); await t.sleep(500);
      const pal = document.querySelector('.palette');
      if (!pal || (pal.querySelector('input') as HTMLInputElement).placeholder !== 'Search bikes…') return 'palette did not open';
      await t.type(pal.querySelector('input'), 'parts'); await t.sleep(100);
      await t.key(pal.querySelector('input'), 'Enter'); await t.sleep(600);
      if (JSON.stringify(t.logged.slice(-1)) !== '[["go","/bikes/parts"]]') return 'palette did not navigate: ' + JSON.stringify(t.logged);
      // keys
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));
      if (JSON.stringify(t.logged.slice(-1)) !== '[["key n"]]') return 'own key not run';
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true })); await t.sleep(500);
      if (!document.querySelector('.modal dl.keys')) return '? did not list the keys';
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await t.sleep(600);
      if (document.querySelector('.modal')) return 'Esc did not close the list';
      // phone drawer: the menu button opens it, a move closes it
      (t.$('.top__menu') as HTMLElement).click(); await t.sleep(50);
      if (!document.documentElement.classList.contains('is-sideopen')) return 'menu button did not open the drawer';
      await t.click('.snav__item[data-id="riders"]'); await t.sleep(100);
      if (document.documentElement.classList.contains('is-sideopen')) return 'moving did not close the drawer';
      // account menu
      await t.click('.side__me'); await t.sleep(400);
      const menu = document.querySelector('.pop--menu');
      if (!menu || !/Profile/.test(menu.textContent || '') || !/Keyboard shortcuts/.test(menu.textContent || '')) return 'account menu wrong';
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await t.sleep(400);
    },
  },
  {
    name: 'Sidebar · rail',
    render: ({ log }) => <SidebarDemo log={log} />,
    check: async (root, t) => {
      const html = document.documentElement;
      if (t.$('.snav__item[aria-current="page"]')?.dataset.id !== 'bookings') return 'current item wrong';
      if (t.$('.side__head .brand')?.getAttribute('href') !== '/') return 'brand link wrong';
      if (t.$('.snav__item[data-id="bikes"]')?.getAttribute('href') !== '/bikes') return 'item href wrong';
      const isRail = () => t.$('.collapse')?.getAttribute('aria-label') === 'Expand sidebar';
      const start = isRail();
      await t.click('.rail'); await t.sleep(1100);
      if (isRail() === start || html.classList.contains('is-rail') !== !start) return 'setRail did not switch';
      await t.click('.collapse'); await t.sleep(1100);
      if (isRail() !== start || html.classList.contains('is-rail') !== start) return 'collapse button did not switch back';
      await t.click('.snav__item[data-id="riders"]');
      if (JSON.stringify(t.logged) !== '[["/riders"]]') return 'onNavigate wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Topbar',
    render: ({ log }) => <Topbar nav={NAV} path="/bikes/repairs/42" theme={false} search={{ onOpen: () => log('search') }} bell={{ count: 0 }} primary={{ icon: 'plus' }}><span className="mine">!</span></Topbar>,
    check: async (root, t) => {
      if (t.$('.crumbs')?.textContent !== 'BikesRepairs') return 'crumbs wrong: ' + t.$('.crumbs')?.textContent;
      if (t.$('.top__theme')) return 'theme={false} ignored';
      if (!t.$<HTMLElement>('.bell__n')?.hidden) return 'empty badge shown';
      if (t.$('.top__new span')?.textContent !== 'New') return 'primary default label wrong';
      if (!t.$('.top__in > .mine')) return 'children missing';
      await t.click('.search');
      if (JSON.stringify(t.logged) !== '[["search"]]') return 'search.onOpen not called';
    },
  },
  {
    name: 'MobileTabbar',
    render: ({ log }) => <MobileTabbar nav={NAV} end={END} path="/riders" tabbar={['today', 'bikes', 'riders']} onNavigate={(h) => log(h)} words={{ more: 'อื่นๆ' }} />,
    check: async (root, t) => {
      const links = t.$$<HTMLAnchorElement>('nav.tabbar > a');
      if (links.map((a) => a.dataset.id).join() !== 'today,bikes,riders') return 'tabs wrong';
      if (t.$('a[aria-current="page"]')?.dataset.id !== 'riders') return 'current tab wrong';
      if (t.$('[data-more] small')?.textContent !== 'อื่นๆ') return 'words not applied';
      await t.click(links[1]);
      if (JSON.stringify(t.logged) !== '[["/bikes"]]') return 'tab did not navigate';
      await t.click('[data-more]'); await t.sleep(400);
      const rows = [...document.querySelectorAll<HTMLElement>('.pop--menu .menu__item')];
      if (rows.map((r) => r.textContent).join() !== 'Bookings,Reports,Settings') return 'More menu wrong: ' + rows.map((r) => r.textContent).join();
      rows[2].click(); await t.sleep(400);
      if (JSON.stringify(t.logged[1]) !== '["/settings"]') return 'More item did not navigate';
    },
  },
  {
    name: 'PageHeader · tabs',
    render: ({ log }) => <HeaderDemo log={log} />,
    check: async (root, t) => {
      const h1 = t.$('.phead h1')!;
      if (h1.getAttribute('aria-label') !== 'Schedule' || h1.querySelectorAll('.word .ch').length !== 8) return 'title not split like title()';
      const tabs = t.$('div.tabs[role="tablist"]');
      if (!tabs || tabs.querySelectorAll('button[role="tab"]').length !== 3 || tabs.querySelector('[aria-selected="true"]')?.textContent !== 'This week') return 'tabs wrong';
      if (tabs.querySelector('[data-v="leave"] .badge')?.textContent !== '3') return 'count missing';
      await t.click('[data-v="month"]'); await t.sleep(100);
      if (JSON.stringify(t.logged) !== '[["month"]]' || tabs.querySelector('[aria-selected="true"]')?.textContent !== 'This month') return 'tab change wrong';
      await t.click('.retitle'); await t.sleep(100);
      if (t.$('.phead h1') !== h1) return 'h1 remounted';
      if (h1.getAttribute('aria-label') !== 'จองที่นี่' || h1.querySelectorAll('.ch').length !== 5) return 'Thai title not split by letters: ' + h1.querySelectorAll('.ch').length;
    },
  },
  {
    name: 'shellBootScript',
    render: () => <output className="boot">{shellBootScript({ storageKey: 'a</script>' }).length > 50 ? 'ok' : 'short'}</output>,
    check: (root, t) => {
      const s = shellBootScript({ storageKey: 'a</script>', railBreakpoint: 1000 });
      if (s.includes('</script>') || !s.includes('innerWidth<1000')) return 'script not safe / options ignored';
      try { new Function(s); } catch (e) { return 'not valid JS: ' + (e as Error).message; }
      if (t.$('.boot')?.textContent !== 'ok') return 'render wrong';
    },
  },
] satisfies Fixture[];
