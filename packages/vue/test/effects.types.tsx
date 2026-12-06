/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import {
  Indicator, PageSwap, ConfettiButton, Sortable, ThemeToggle, SendButton, DeleteButton, DownloadButton, HoldButton,
  ExpandSearch, LiquidTabs, Burger, useIndicator, useFeedback, useFlash, useTick, useConfetti, useTheme, confetti,
  type ReorderInfo, type Theme,
} from '@gecko-ui-kit/vue';

type Task = { id: string; title: string };
const page = ref('home'), tasks = ref<Task[]>([]), q = ref(''), open = ref(false), tab = ref(0);

const pill = useIndicator(page, { radius: 99, line: true });
const pillEl: HTMLSpanElement | null = pill.value;
const fb = useFeedback<HTMLFormElement>();
fb.shake(); fb.pop(new MouseEvent('click')); fb.tick(true, pill);
const form: HTMLFormElement | null = fb.ref.value;
const flashEl = useFlash(() => tasks.value.length);
const tickEl = useTick(() => tasks.value.length);
const fire = useConfetti(() => ({ count: 80 }));
fire({ x: 10, y: 20 }).stop();
confetti('#pay', { shapes: ['star'] }); confetti.clear();
const [theme, setTheme] = useTheme({ storageKey: '' });
const now: Theme = theme.value;
setTheme((t) => (t === 'dark' ? 'light' : 'dark'), flashEl).then(() => {});

export const uses = [
  <Indicator as="nav" active={page.value} radius={99} pillClass="menu__pill" pillStyle={{ opacity: 0.5 }} lead={0.3}>…</Indicator>,
  <PageSwap swapKey={page.value} dir={-1} leave=".gk-card" timing={{ out: 0.1 }} onSwap={(view: HTMLElement) => view.focus()}>…</PageSwap>,
  <ConfettiButton variant="primary" icon="sparkle" count={150} colors={['#f00']} onClick={(e: MouseEvent) => e.preventDefault()} onDone={() => {}}>Pay</ConfettiButton>,
  <Sortable modelValue={tasks.value} onUpdate:modelValue={(v: Task[]) => (tasks.value = v)} getKey={(t: Task) => t.id} group="board" itemClass="kcard"
    onReorder={(next: Task[], info: ReorderInfo<Task>) => info.from + next.length} lift={{ scale: 1.05 }} rotate={2} squash={false} handle=".grip" />,
  <ThemeToggle storageKey="" duration={300} size="sm" onChange={(t: Theme) => t.toUpperCase()} />,
  <SendButton variant="primary" sent={open.value} path="loop" back={0} onDone={(b: HTMLButtonElement) => b.focus()}>Send</SendButton>,
  <DeleteButton variant="danger" order="last" chew={false} onDone={(b) => b.blur()}>Delete</DeleteButton>,
  <DownloadButton progress={null} state="loading" label={(p: number) => `${p}`} wait="…" width={3}>Download</DownloadButton>,
  <HoldButton look="ring" tone="good" duration={1} haptic={false} confirmed={open.value} onConfirm={(b) => b.blur()} onCancel={(b, h, p) => p.toFixed()}>Delete</HoldButton>,
  <ExpandSearch modelValue={q.value} onUpdate:modelValue={(v: string) => (q.value = v)} open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} width="100%" shortcut="/" onSearch={(v: string) => v.trim()} />,
  <LiquidTabs modelValue={tab.value} onUpdate:modelValue={(i: number) => (tab.value = i)} items={[{ label: 'Home', icon: 'home' }, { label: 'Trips', href: '/trips' }]} mode="glide" onChange={(i, el) => el.focus()} />,
  <Burger open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} onToggle={(v, b) => b?.focus()} controls="menu" words={{ open: 'Menu' }} iconClass="big" />,
  // @ts-expect-error progress must be a number (or null)
  <DownloadButton progress="half" />,
  // @ts-expect-error look is fill or ring
  <HoldButton look="square" />,
  // @ts-expect-error items must be a list of { label }
  <LiquidTabs items="home" />,
];
export const els = [pillEl, form, tickEl, now];
