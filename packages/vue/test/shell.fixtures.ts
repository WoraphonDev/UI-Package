import { ref, h, defineComponent } from 'vue';
import { useShell, shellBootScript, type ShellGroup, type ShellItem } from '@gecko-ui-kit/vue';
import type { Fixture } from './fixture';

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
const TITLES: Record<string, string> = { '/': 'Good morning', '/bikes/fleet': 'Fleet', '/bikes/repairs': 'Repairs', '/bookings': 'Bookings' };

/** A child component that reads the shell (like a page would). */
const Where = defineComponent({
  name: 'Where',
  setup() {
    const shell = useShell();
    return () => h('output', { class: 'where' }, shell ? `${shell.route.page}/${shell.route.sub}` : 'none');
  },
});

/** A stand-in for RouterLink / NuxtLink: renders <a :href="to"> and navigates by itself unless the click was handled. */
const makeLink = (log: (...a: unknown[]) => void) => defineComponent({
  name: 'FakeLink',
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('a', { href: props.to, onClick: (e: MouseEvent) => { if (e.defaultPrevented) return; e.preventDefault(); log('link', props.to); } }, slots.default?.());
  },
});

const json = (x: unknown) => JSON.stringify(x);

export default [
  {
    name: 'AppShell',
    template: `<AppShell :brand="{ name: 'MotoRent', sub: 'Chiang Mai' }" :nav="NAV" :end="END" :user="USER" :path="path" :intro="false"
        @navigate="(href) => { log('go', href); path = href }" crumbs-root="MotoRent" storage-key="fx-shell"
        :top="{ search: { placeholder: 'Search bikes…' }, bell: { count: bell, onClick: () => log('bell') }, primary: { label: 'New booking', run: () => log('new') } }"
        :keys="[{ key: 'n', label: 'New booking', run: () => log('key n') }]">
      <template #extra><span class="extra"></span></template>
      <PageHeader eyebrow="Monday" :title="TITLES[path] ?? 'Page'" sub="Who rides what." :counts="{ repairs: 2 }">
        <template #actions><Button class="act">Export</Button></template>
      </PageHeader>
      <section class="card body-card">Body of {{ path }}</section>
      <component :is="Where" />
      <button type="button" class="ring" @click="bell = 4">ring</button>
    </AppShell>`,
    setup: () => ({ NAV, END, USER, TITLES, Where, path: ref('/bikes/fleet'), bell: ref(1) }),
    async check(root, t) {
      const side = t.$('aside.side')!, view = t.$('main.view')!;
      if (!t.$('.t-app > aside.side') || !t.$('.t-app > .t-main > header.top') || !view || !t.$('.t-app > nav.tabbar')) return 'frame markup wrong';
      if (!view.querySelector('.phead') || !view.querySelector('.body-card')) return 'page not inside main.view';
      if (!view.querySelector('.phead__actions > .btn.act')) return '#actions slot missing';
      const cur = () => t.$('.snav__item[aria-current="page"]')?.dataset.id;
      if (cur() !== 'bikes') return 'current item wrong: ' + cur();
      const subs = t.$('.snav__subs');
      if (!subs || subs.querySelector('[aria-current="page"]')?.textContent !== 'Fleet') return 'sub-pages not open';
      if (t.$('.snav__item[data-id="bookings"] .snav__count')?.textContent !== '3') return 'count missing';
      if (t.$('.crumbs')?.textContent !== 'MotoRentBikesFleet') return 'crumbs wrong: ' + t.$('.crumbs')?.textContent;
      const tabs = t.$$<HTMLAnchorElement>('nav.tabs > a');
      if (tabs.map((a) => a.getAttribute('href')).join() !== '/bikes/fleet,/bikes/repairs,/bikes/parts') return 'auto tabs wrong';
      if (tabs[1].querySelector('.badge')?.textContent !== '2') return 'tab count missing';
      if (t.$('.where')?.textContent !== 'bikes/fleet') return 'useShell wrong: ' + t.$('.where')?.textContent;
      if (!t.$('.top__in > .extra')) return '#extra slot missing';
      if (t.$('.side__me b')?.textContent !== 'Pim Wong' || t.$('.side__me .av')?.textContent !== 'PW') return 'user wrong';
      // a tab click navigates; the sidebar stays the same element
      const h1 = t.$('.phead h1');
      await t.click(tabs[1]); await t.sleep(200);
      if (json(t.logged) !== '[["go","/bikes/repairs"]]') return 'tab did not navigate: ' + json(t.logged);
      if (t.$('aside.side') !== side) return 'sidebar remounted';
      if (t.$('.snav__subs [aria-current="page"]')?.textContent !== 'Repairs') return 'sub highlight did not move';
      if (t.$('.phead h1')?.getAttribute('aria-label') !== 'Repairs') return 'title did not change';
      if (t.$('.phead h1') !== h1) return 'h1 remounted';
      if (t.$('.where')?.textContent !== 'bikes/repairs') return 'useShell did not follow the path';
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
      if (json(t.logged.slice(-2)) !== '[["new"],["bell"]]') return 'primary / bell wrong';
      await t.click('.ring'); await t.tick();
      if (t.$('.bell__n')?.textContent !== '4') return 'bell count did not change';
      // search → palette with the pages; picking one navigates
      await t.click('.top__in .search'); await t.sleep(500);
      const pal = document.querySelector('.palette');
      if (!pal || (pal.querySelector('input') as HTMLInputElement).placeholder !== 'Search bikes…') return 'palette did not open';
      await t.type(pal.querySelector('input'), 'parts'); await t.sleep(100);
      await t.key(pal.querySelector('input'), 'Enter'); await t.sleep(600);
      if (json(t.logged.slice(-1)) !== '[["go","/bikes/parts"]]') return 'palette did not navigate: ' + json(t.logged);
      // keys
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));
      if (json(t.logged.slice(-1)) !== '[["key n"]]') return 'own key not run';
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
    name: 'AppShell · link component',
    template: `<AppShell :nav="NAV" :path="path" :intro="false" :shortcuts="false" :link="Link" @navigate="(href) => { log('go', href); path = href }" :top="{ search: false, theme: false }">
      <PageHeader title="Bikes" />
    </AppShell>`,
    setup: ({ log }) => ({ NAV, Link: makeLink(log), path: ref('/bikes/fleet') }),
    async check(root, t) {
      if (t.$('.snav__item[data-id="riders"]')?.getAttribute('href') !== '/riders') return 'link did not get `to`';
      if (t.$$('nav.tabs > a').map((a) => a.getAttribute('href')).join() !== '/bikes/fleet,/bikes/repairs,/bikes/parts') return 'tabs not drawn with the link';
      if (t.$('.top__in .search') || t.$('.top__theme')) return 'top.search / top.theme false ignored';
      await t.click('.snav__item[data-id="riders"]'); await t.sleep(100);
      if (json(t.logged) !== '[["go","/riders"]]') return 'with @navigate the link must not navigate too: ' + json(t.logged);
      await t.click('.snav__item[data-id="bikes"]'); await t.sleep(100);
      if (json(t.logged.slice(-1)) !== '[["go","/bikes"]]') return 'item did not navigate: ' + json(t.logged);
    },
  },
  {
    name: 'Sidebar · rail',
    template: `<Sidebar ref="r" :brand="{ name: 'Friday', icon: 'logo' }" :nav="NAV" path="/bookings" storage-key="fx-side" class="mine" @navigate="(href) => log(href)" />
      <button type="button" class="rail" @click="r.setRail(!r.isRail())">rail</button>`,
    setup: () => ({ NAV, r: ref(null) }),
    async check(root, t) {
      const html = document.documentElement;
      if (!t.$('aside.side.mine')) return 'class not on the <aside>';
      if (t.state.r.value.el !== t.$('aside.side')) return 'ref.el is not the <aside>';
      if (t.$('.snav__item[aria-current="page"]')?.dataset.id !== 'bookings') return 'current item wrong';
      if (t.$('.side__head .brand')?.getAttribute('href') !== '/') return 'brand link wrong';
      if (t.$('.snav__item[data-id="bikes"]')?.getAttribute('href') !== '/bikes') return 'item href wrong';
      const isRail = () => t.$('.collapse')?.getAttribute('aria-label') === 'Expand sidebar';
      const start = isRail();
      if (t.state.r.value.isRail() !== start) return 'isRail() wrong';
      await t.click('.rail'); await t.sleep(1100);
      if (isRail() === start || html.classList.contains('is-rail') !== !start) return 'setRail did not switch';
      const stuck = t.$$<HTMLElement>('.snav__item, .collapse, .brand, .snav__pill').filter((e) => e.style.transform && e.style.transform !== 'none');
      if (stuck.length) return 'the rail motion left transforms behind: ' + stuck.map((e) => e.className).join();
      await t.click('.collapse'); await t.sleep(1100);
      if (isRail() !== start || html.classList.contains('is-rail') !== start) return 'collapse button did not switch back';
      await t.click('.snav__item[data-id="riders"]');
      if (json(t.logged) !== '[["/riders"]]') return 'onNavigate wrong: ' + json(t.logged);
    },
  },
  {
    name: 'Topbar',
    template: `<Topbar :nav="NAV" path="/bikes/repairs/42" :theme="false" :search="{ onOpen: () => log('search') }" :bell="{ count: 0 }" :primary="{ icon: 'plus' }"><span class="mine">!</span></Topbar>`,
    setup: () => ({ NAV }),
    async check(root, t) {
      if (t.$('.crumbs')?.textContent !== 'BikesRepairs') return 'crumbs wrong: ' + t.$('.crumbs')?.textContent;
      if (t.$('.top__theme')) return 'theme false ignored';
      if (!t.$<HTMLElement>('.bell__n')?.hidden) return 'empty badge shown';
      if (t.$('.top__new span')?.textContent !== 'New') return 'primary default label wrong';
      if (!t.$('.top__in > .mine')) return 'slot missing';
      await t.click('.search');
      if (json(t.logged) !== '[["search"]]') return 'search.onOpen not called';
    },
  },
  {
    name: 'MobileTabbar',
    template: `<MobileTabbar :nav="NAV" :end="END" path="/riders" :tabbar="['today', 'bikes', 'riders']" @navigate="(href) => log(href)" :words="{ more: 'อื่นๆ' }" />`,
    setup: () => ({ NAV, END }),
    async check(root, t) {
      const links = t.$$<HTMLAnchorElement>('nav.tabbar > a');
      if (links.map((a) => a.dataset.id).join() !== 'today,bikes,riders') return 'tabs wrong';
      if (t.$('a[aria-current="page"]')?.dataset.id !== 'riders') return 'current tab wrong';
      if (t.$('[data-more] small')?.textContent !== 'อื่นๆ') return 'words not applied';
      await t.click(links[1]);
      if (json(t.logged) !== '[["/bikes"]]') return 'tab did not navigate';
      await t.click('[data-more]'); await t.sleep(400);
      const rows = [...document.querySelectorAll<HTMLElement>('.pop--menu .menu__item')];
      if (rows.map((r) => r.textContent).join() !== 'Bookings,Reports,Settings') return 'More menu wrong: ' + rows.map((r) => r.textContent).join();
      rows[2].click(); await t.sleep(400);
      if (json(t.logged[1]) !== '["/settings"]') return 'More item did not navigate';
    },
  },
  {
    name: 'PageHeader · tabs, v-model',
    template: `<PageHeader ref="r" :title="title" sub="Who works when." :tabs="[['week', 'This week'], ['month', 'This month'], ['leave', 'Time off', 3]]"
        v-model="tab" @tab-change="(id) => log(id)" class="mine">
        <template #eyebrow>Rota</template>
      </PageHeader>
      <button type="button" class="retitle" @click="title = 'จองที่นี่'">retitle</button>`,
    setup: () => ({ tab: ref('week'), title: ref('Schedule'), r: ref(null) }),
    async check(root, t) {
      const h1 = t.$('.phead h1')!;
      if (!t.$('header.phead.mine') || t.state.r.value.el !== t.$('header.phead')) return 'class / ref.el not on the <header>';
      if (t.$('.phead__eyebrow')?.textContent !== 'Rota') return '#eyebrow slot missing';
      if (h1.getAttribute('aria-label') !== 'Schedule' || h1.querySelectorAll('.word .ch').length !== 8) return 'title not split like title()';
      const tabs = t.$('div.tabs[role="tablist"]');
      if (!tabs || tabs.querySelectorAll('button[role="tab"]').length !== 3 || tabs.querySelector('[aria-selected="true"]')?.textContent !== 'This week') return 'tabs wrong';
      if (tabs.querySelector('[data-v="leave"] .badge')?.textContent !== '3') return 'count missing';
      await t.click('[data-v="month"]'); await t.tick();
      if (json(t.logged) !== '[["month"]]' || t.state.tab.value !== 'month' || tabs.querySelector('[aria-selected="true"]')?.textContent !== 'This month') return 'tab change wrong';
      // v-model from the app → in place
      t.state.tab.value = 'leave'; await t.tick();
      if (t.$('div.tabs') !== tabs || tabs.querySelector('[aria-selected="true"]')?.getAttribute('data-v') !== 'leave') return 'v-model change not shown in place';
      if (t.logged.length !== 1) return 'tab-change fired for an app change';
      await t.click('.retitle'); await t.tick();
      if (t.$('.phead h1') !== h1) return 'h1 remounted';
      if (h1.getAttribute('aria-label') !== 'จองที่นี่' || h1.querySelectorAll('.ch').length !== 5) return 'Thai title not split by letters: ' + h1.querySelectorAll('.ch').length;
    },
  },
  {
    name: 'PageHeader · default-value',
    template: `<PageHeader title="Apollo" :tabs="[{ id: 'board', label: 'Board' }, { id: 'list', label: 'List' }]" default-value="list" @tab-change="(id) => log(id)" />`,
    async check(root, t) {
      if (t.$('[aria-selected="true"]')?.getAttribute('data-v') !== 'list') return 'default-value not chosen';
      await t.click('[data-v="board"]'); await t.tick();
      if (t.$('[aria-selected="true"]')?.getAttribute('data-v') !== 'board') return 'did not keep its own value';
      if (json(t.logged) !== '[["board"]]') return 'tab-change: ' + json(t.logged);
      if (t.$('.phead p') || t.$('.phead__eyebrow') || t.$('.phead__actions')) return 'empty parts drawn';
    },
  },
  {
    name: 'shellBootScript',
    template: `<output class="boot">{{ ok }}</output>`,
    setup: () => ({ ok: shellBootScript({ storageKey: 'a</script>' }).length > 50 ? 'ok' : 'short' }),
    check(root, t) {
      const s = shellBootScript({ storageKey: 'a</script>', railBreakpoint: 1000 });
      if (s.includes('</script>') || !s.includes('innerWidth<1000')) return 'script not safe / options ignored';
      try { new Function(s); } catch (e) { return 'not valid JS: ' + (e as Error).message; }
      if (t.$('.boot')?.textContent !== 'ok') return 'render wrong';
    },
  },
] satisfies Fixture[];
