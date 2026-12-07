/* Types: never run, only type-checked (npm run check:vue). One line per overlay with its main props. */
import { ref } from 'vue';
import {
  Modal, Drawer, Popover, Menu, ContextMenu, Tooltip, CookieBanner, LoadingBar, CommandPalette, Tour, Lightbox, LightboxGallery, HoverCard, HoverCardBody, type HoverCardHandle,
  confirm, useConfirm, toast, useLoadingBar,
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
export const answers: Promise<boolean>[] = [confirm({ title: 'Delete bike?', danger: true, anchor: btn }), ask({ body: 'Sure?' })];
export const closeToast: () => void = toast('Saved', { tone: 'good', undo: () => {} });
const steps: TourStep[] = [{ title: 'Welcome' }, { target: btn, title: 'Search', slot: 'find' }, { target: '#calendar', text: 'Bookings' }];

const hcard = ref<HoverCardHandle>(); hcard.value?.open(); hcard.value?.isOpen;
export const uses = [
  <Modal open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} title="Edit" size="lg" anchor={btn} onClose={() => {}}>Body</Modal>,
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
  // @ts-expect-error items must be a list of rows
  <Menu items="edit" />,
  // @ts-expect-error search must be a function
  <CommandPalette search="bikes" />,
  <HoverCard as="a" delay={300} hideDelay={150} align="center" width={280} touch cardClass="x" onOpen={() => {}} onClose={() => {}} />,
  <HoverCardBody title="Pim" sub="Design" tone="rose" image="/p.jpg" body="Hi" meta={[['Rides', 12]]} cover="/c.jpg" />,
  // @ts-expect-error align is start, center or end
  <HoverCard align="left" />,
];
