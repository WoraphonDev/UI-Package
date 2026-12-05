/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref, defineComponent } from 'vue';
import { AppShell, Sidebar, Topbar, MobileTabbar, PageHeader, useShell, shellBootScript, type ShellGroup, type ShellItem, type SidebarHandle, type PageHeaderHandle, type ShellApi } from '@gecko-ui-kit/vue';

const nav: ShellGroup[] = [{ label: 'Shop', items: [{ id: 'bikes', label: 'Bikes', icon: 'layers', count: () => 2, subs: [['fleet', 'Fleet'], { id: 'parts', label: 'Parts', href: '/parts' }] }] }];
const end: ShellItem[] = [{ id: 'settings', label: 'Settings', icon: 'settings' }];
const Link = defineComponent({ props: { to: String } });
const tab = ref('week'), path = ref('/bikes/fleet');
const side = ref<SidebarHandle>();
side.value?.setRail(!side.value.isRail());
const head = ref<PageHeaderHandle>();
head.value?.el?.focus();
const shell: ShellApi | null = useShell();
shell?.navigate(shell.route.page ?? '/');
const script: string = shellBootScript({ storageKey: 'motorent', railBreakpoint: 1200 });

export const uses = [
  <AppShell brand={{ name: 'MotoRent', sub: 'Chiang Mai', icon: 'logo' }} nav={nav} end={end} user={{ name: 'Pim Wong', role: 'Manager', menu: ['-', { section: 'You' }, { label: 'Profile', icon: 'user', run: (b) => b.focus() }] }}
    path={path.value} onNavigate={(href: string) => (path.value = href)} link={Link} storageKey="motorent" intro={false}
    top={{ search: { placeholder: 'Search…' }, bell: { count: 2, onClick: (b) => b.blur() }, primary: { label: 'New', run: () => {} } }}
    keys={[{ key: 'n', label: 'New booking', run: (s) => s.palette() }]} search={(q) => [{ label: 'Bikes', items: [{ title: q, run: () => {} }] }]}>page</AppShell>,
  <Sidebar brand={{ name: 'Friday' }} nav={nav} path="/bikes" onNavigate={(href) => href.length} railBreakpoint={1200} mobile={700} class="x" />,
  <Topbar nav={nav} path="/bikes" crumbsRoot="Friday" search={false} theme={false} bell={{ count: 3 }} primary={{ icon: 'plus', tip: 'New' }} onSearch={() => {}}>extra</Topbar>,
  <MobileTabbar nav={nav} end={end} path="/bikes" tabbar={['bikes', 'settings']} words={{ more: 'อื่นๆ' }} />,
  <PageHeader title="Schedule" eyebrow="Rota" sub="Who works when." tabs={[['week', 'This week'], { id: 'month', label: 'Month', count: 2 }]}
    modelValue={tab.value} onUpdate:modelValue={(v: string) => (tab.value = v)} onTabChange={(id) => id.toUpperCase()} counts={{ week: 1 }} />,
  // @ts-expect-error nav must be groups, not items
  <Sidebar nav={end} />,
  // @ts-expect-error railBreakpoint must be a number
  <Sidebar nav={nav} railBreakpoint="1200" />,
  // @ts-expect-error title must be text
  <PageHeader title={42} />,
];
export { script };
