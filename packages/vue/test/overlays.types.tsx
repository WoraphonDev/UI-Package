/* Types: never run, only type-checked (npm run check:vue). One line per overlay with its main props. */
import { ref } from 'vue';
import {
  Modal, Reader, Drawer, Popover, Menu, ContextMenu, Tooltip, CookieBanner, LoadingBar, CommandPalette, Tour, Lightbox, LightboxGallery, HoverCard, HoverCardBody, type HoverCardHandle,
  ShareButton, FilterBar, ReportButton, ReportDialog, SplitButton, type SplitButtonHandle, type ShareButtonHandle, type FilterBarHandle, type FilterValue, type ReportButtonHandle, type ReportResult,
  confirm, useConfirm, toast, useLoadingBar, BgTask, useBgTask, type BgTaskHandle,
  type PopoverHandle, type MenuHandle, type ContextMenuHandle, type CookieBannerHandle, type LoadingBarHandle, type TourHandle, type TourStep,
} from '@gecko-ui-kit/vue';

const open = ref(false), index = ref(0), btn = ref<HTMLButtonElement | null>(null);
const pop = ref<PopoverHandle>(), menu = ref<MenuHandle>(), cm = ref<ContextMenuHandle>(), cookies = ref<CookieBannerHandle>();
const barRef = ref<LoadingBarHandle>(), tourRef = ref<TourHandle>();
pop.value?.open(); menu.value?.close(); cm.value?.open(10, 20); cookies.value?.open({ settings: true });
barRef.value?.start().done(); tourRef.value?.start(1);
const bar = useLoadingBar(() => ({ color: 'var(--gk-good)', delay: 0 }));
bar.inc(0.1).set(0.5);
const ask = useConfirm();
const startTask = useBgTask();
const job: BgTaskHandle = startTask({ title: 'Exporting…', run: async (t) => { t.progress(0.5, 'Half way'); }, onFail: (msg, t) => t.close() });
job.minimize().expand().progress(null).done({ action: 'Open file', onAction: (t) => t.close() });
const bgt = ref<BgTaskHandle>(); bgt.value?.fail('Busy');
export const answers: Promise<boolean>[] = [confirm({ title: 'Delete bike?', danger: true, anchor: btn }), ask({ body: 'Sure?' })];
export const closeToast: () => void = toast('Saved', { tone: 'good', undo: () => {} });
const steps: TourStep[] = [{ title: 'Welcome' }, { target: btn, title: 'Search', slot: 'find' }, { target: '#calendar', text: 'Bookings' }];

const hcard = ref<HoverCardHandle>(); hcard.value?.open(); hcard.value?.isOpen;
const filters = ref<FilterValue>({ type: ['bike'] }), reporting = ref(false);
const shr = ref<ShareButtonHandle>(); shr.value?.open({ native: false }).close();
const fbr = ref<FilterBarHandle>(); fbr.value?.set({}).open('price').refresh();
const rpb = ref<ReportButtonHandle>(); rpb.value?.open()?.then((r: ReportResult | null) => r?.reason);

const split = ref<SplitButtonHandle>(), picked = ref<string | null>(null);
split.value?.set('draft').open(); split.value?.close();
export const uses = [
  <Modal open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} title="Edit" size="lg" anchor={btn} onClose={() => {}}>Body</Modal>,
  <Reader open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} title="Privacy policy" sub="Updated" progress anchor={btn} words={{ close: 'ปิด' }} onClose={() => {}}>Body</Reader>,
  <Drawer open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} title="Somchai" sub="Rider" head="SK" side="left" onClose={() => {}}>Body</Drawer>,
  <Popover open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} align="end" className="gk-pop--wide" label="Share" onOpenChange={(o) => o.valueOf()}><button>Share</button></Popover>,
  <Menu items={[{ section: 'Booking' }, { label: 'Edit', icon: 'edit', kbd: 'E', run: (t) => t.focus() }, '-']} align="end" onSelect={(it, i) => it.label.toUpperCase() + i}><button>More</button></Menu>,
  <ContextMenu items={(e, el) => [{ label: el.id, checked: true, items: [{ label: 'Sub' }] }, '-', { section: 'x' }]} selector="[data-row]" longPress={400} as="ul" onSelect={(it, el) => el.focus()} />,
  <Tooltip text="Edit booking" side="right" disabled={false}><button>Edit</button></Tooltip>,
  <CookieBanner show={false} storageKey="" version={2} position="end" policy="/privacy" words={{ title: 'Cookies' }} onChange={(c, info) => c.analytics && info.action === 'save'} />,
  <LoadingBar active={open.value} delay={0} color="var(--gk-good)" trickle={0.5} label="Saving" />,
  <CommandPalette open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} placeholder="Search…" search={(q) => [{ label: 'Bikes', items: [{ title: q, run: () => {} }] }]} onSelect={(it) => it.title} />,
  <Tour steps={steps} open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} start={0} padding={8} backdrop onStep={(i, s) => (s.title ?? '') + i} onEnd={(finished) => finished} />,
  <Lightbox items={['a.jpg', { src: 'b.jpg', caption: 'B', from: btn }]} open={open.value} index={index.value} onUpdate:index={(i: number) => (index.value = i)} onClose={(i) => i + 1} zoom={2} />,
  <LightboxGallery selector="a[data-lightbox]" maxZoom={4} onChange={(i) => i + 1} as="section" class="photos"><a href="x.jpg" data-lightbox="g">x</a></LightboxGallery>,
  // @ts-expect-error size must be '', 'sm' or 'lg'
  <Modal size="xl" />,
  // @ts-expect-error a reader has no size
  <Reader size="lg" />,
  // @ts-expect-error items must be a list of rows
  <Menu items="edit" />,
  // @ts-expect-error search must be a function
  <CommandPalette search="bikes" />,
  <HoverCard as="a" delay={300} hideDelay={150} align="center" width={280} touch cardClass="x" onOpen={() => {}} onClose={() => {}} />,
  <HoverCardBody title="Pim" sub="Design" tone="rose" image="/p.jpg" body="Hi" meta={[['Rides', 12]]} cover="/c.jpg" />,
  // @ts-expect-error align is start, center or end
  <HoverCard align="left" />,
  <ShareButton url={() => location.href} title="Honda Click" text="For rent" label="Share" iconOnly={false} variant="primary" size="sm" targets={['line', 'copy', { id: 'wa', label: 'WhatsApp', href: (d) => `https://wa.me/?text=${d.url}` }]} native="mobile" align="end" reset={1200} words={{ copy: 'คัดลอก' }} onShare={(t, sh) => sh.isOpen && t} onOpen={(p) => p.focus()} onClose={() => {}} />,
  <FilterBar modelValue={filters.value} onUpdate:modelValue={(v: FilterValue) => (filters.value = v)} filters={[{ id: 'type', type: 'options', label: 'Category', options: [{ value: 'bike', label: 'Bikes', count: 84 }] }, { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000, step: 50, format: (n) => `฿${n}` }, { id: 'city', type: 'search', label: 'Place', options: ['Chiang Mai'] }, { id: 'when', type: 'dates', label: 'Dates', min: '2026-12-08' }, { id: 'deliver', type: 'toggle', label: 'Delivery' }]} inline={3} count={(v) => Promise.resolve(Object.keys(v).length)} delay={200} chips locale="en-GB" onApply={(v, fb) => fb.close()} />,
  <ReportButton look="button" once subject="Honda Click" reasons={['scam', { id: 'noshow', label: 'Owner did not show up' }]} requireDetails={false} minLength={10} allowFiles maxFiles={2} askEmail onSubmit={(r) => fetch('/report?' + r.reason)} autoClose={0} words={{ button: 'Report', reasons: { scam: { label: 'Fraud' } } }} onResult={(r) => r?.details} />,
  <ReportDialog open={reporting.value} onUpdate:open={(v: boolean) => (reporting.value = v)} anchor={btn} subject="Review by Pim" reason="spam" details="Same text again" askEmail email="me@example.com" onSubmit={() => Promise.reject('Try later')} onResult={(r) => r?.email} />,
  // @ts-expect-error a filter needs a known type
  <FilterBar filters={[{ id: 'x', type: 'slider', label: 'X' }]} />,
  // @ts-expect-error look is link or button
  <ReportButton look="chip" />,
  <SplitButton label="Save" mainId="save" icon="check" variant="primary" size="sm" block remember align="start" modelValue={picked.value} onUpdate:modelValue={(v) => (picked.value = v)}
    items={[{ id: 'draft', label: 'Save as draft', icon: 'edit' }, '-', { label: 'More', section: true }, { id: 'delete', label: 'Delete', icon: 'trash', danger: true, kbd: '⌫' }]}
    words={{ more: 'More save options' }} onClick={(a, s) => s.value ?? a.id} onSelect={(it) => it.label} onChange={(id, it) => id ?? it.id} onOpen={(m) => m.focus()} onClose={(s) => s.isOpen} />,
  // @ts-expect-error variant is '', primary, dark or ghost
  <SplitButton label="Save" variant="loud" />,
  <BgTask title="Exporting report…" sub="12 of 40 pages" progress={0.3} icon="download" place="start" maxCards={2} short="PDF" eta={false} cancel action="Open file" doneTitle="Ready" doneSub="report.pdf" autoHide={0}
    status="error" error="Server busy" minimized={false} onUpdate:minimized={(m: boolean) => m} open onUpdate:open={(o: boolean) => o} run={(t) => Promise.resolve(t.value)}
    words={{ cancel: 'ยกเลิก', left: (t: string) => `อีก ${t}` }} onCancel={(t) => t.status} onAction={(t) => t.close()} onRetry={(t) => t.progress(0)} onDone={(t) => t.el} onFail={(msg) => msg} onClose={(t) => t.minimized} />,
  // @ts-expect-error status is running, done or error
  <BgTask title="X" status="paused" />,
  // v-model:open on everything that opens and closes
  <Menu items={[{ label: 'Edit' }]} open={open.value} onUpdate:open={(v: boolean) => (open.value = v)}><button>More</button></Menu>,
  <ContextMenu items={[{ label: 'Rename' }]} open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} onOpen={(el) => el.focus()} />,
  <HoverCard open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} onClose={() => {}} />,
  <ShareButton url="https://rent.example/bikes/7" open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} />,
  <SplitButton label="Save" items={[{ id: 'draft', label: 'Draft' }]} open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} />,
  // @ts-expect-error open is a boolean
  <Menu items={[]} open="yes" />,
];
menu.value?.el?.focus();
