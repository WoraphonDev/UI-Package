/* Types: never run, only type-checked (npm run check:vue). One line per data component with its main props. */
import { ref } from 'vue';
import {
  Accordion, Carousel, BeforeAfter, Tree, DataGrid, VirtualList, Timeline, Calendar, SwipeItem, SwipeActions,
  Kanban, Notifications, Activity, Pagination, Breadcrumbs, Skeleton, Alert, Chat, Countdown, CompareTable,
  type ChatHandle, type CountdownHandle, type CompareTableHandle, type ChatMessage,
  type AccordionHandle, type CarouselHandle, type KanbanHandle, type PaginationHandle, type VirtualListHandle, type SwipeHandle,
} from '@gecko-ui-kit/vue';

const open = ref<(string | number)[]>(['pay']), slide = ref(0), pos = ref(50), picked = ref<unknown>(3), page = ref(1), day = ref<Date | string>('2026-12-04');
const acc = ref<AccordionHandle>(); acc.value?.closeAll();
const cr = ref<CarouselHandle>(); cr.value?.go(2);
const kb = ref<KanbanHandle>(); kb.value?.move('t1', 'done', 0);
const pg = ref<PaginationHandle>(); pg.value?.setTotal(30);
const vl = ref<VirtualListHandle>(); vl.value?.scrollTo(100, { align: 'center' });
const sw = ref<SwipeHandle>(); sw.value?.open('b1', 'end');

const thread = ref<ChatMessage[]>([{ id: 1, from: 'pim', text: 'Hi' }]), tier = ref<string | number | null>('plus');
const ch = ref<ChatHandle>(); ch.value?.add({ from: 'me', text: 'Yo', status: 'sending' }).typing(['pim']).scrollToEnd();
const cdn = ref<CountdownHandle>(); cdn.value?.set(Date.now() + 1000).stop().start();
const ct = ref<CompareTableHandle>(); ct.value?.select('pro');
export const uses = [
  <Accordion modelValue={open.value} onUpdate:modelValue={(v: (string | number)[]) => (open.value = v)} items={[{ id: 'pay', title: 'Payment', sub: 'Cash or card' }]} multiple look="cards"
    onChange={(ids, a) => a.isOpen(ids[0])} onToggle={(id, isOpen) => id.length + Number(isOpen)} v-slots={{ content: ({ item }: { item: { id?: string | number } }) => String(item.id) }} />,
  <Carousel modelValue={slide.value} onUpdate:modelValue={(v: number) => (slide.value = v)} perView={{ 0: 1, 640: 2 }} peek={40} label="Bikes" onChange={(i, c) => c.go(i + 1)}><div>1</div></Carousel>,
  <BeforeAfter modelValue={pos.value} onUpdate:modelValue={(v: number) => (pos.value = v)} before="Old" after="New" hint ratio="4/3" onChange={(v, ba) => ba.set(v)} />,
  <Tree items={[{ id: 'a', label: 'Scooters', children: [{ id: 'b', label: 'Click' }] }]} modelValue={['b']} checkable checked={['a']} onUpdate:checked={(ids: string[]) => ids.join()}
    onSelect={(ids, item) => item?.label ?? ids[0]} onActivate={(item, t) => t.reveal(item.id)} />,
  <DataGrid columns={[{ key: 'plate', label: 'Plate' }, { key: 'rate', label: 'Rate', type: 'number', edit: true }]} rows={[{ id: 1, plate: 'A 1', rate: 250 }]} rowKey="plate" pageSize={0}
    search={false} onChange={(row, key, value, old) => [row.id, key, value, old]} />,
  <VirtualList items={2000} rowHeight={40} height={240} selectable modelValue={picked.value} onUpdate:modelValue={(v: unknown) => (picked.value = v)} itemKey={(it, i) => i}
    onSelect={(item, index, list) => list.select(index)} />,
  <Timeline title="Fleet" rows={[{ id: 'click', label: 'Honda Click' }]} items={[{ id: 'b1', row: 'click', start: '2026-12-03', end: '2026-12-06' }]} from="2026-12-01" days={14}
    onChange={(item, before) => item.id === before.id} onAdd={({ row, start }) => row + start} />,
  <Calendar modelValue={day.value} onUpdate:modelValue={(d: Date) => (day.value = d)} month="2026-12-01" onUpdate:month={(m: Date) => m.getMonth()} events={[{ id: 'e1', title: 'Pick-up', start: '2026-12-04', tone: 'good' }]}
    draggable onMove={(ev, start, end) => ev.id !== undefined && start !== end} onDay={(d, evs, cal) => cal.select(d)} />,
  <SwipeActions as="ul" full fullAt={0.6} onAction={(action, ctx) => (action === 'delete' ? ctx.undo() : undefined)} onOpen={(row, side) => row.dataset.id + side}>
    <SwipeItem id="b1" look="icons" end={[{ id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true }]}>Row</SwipeItem>
  </SwipeActions>,
  <Kanban columns={[{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done', limit: 5 }]} cards={[{ id: 't1', column: 'todo', title: 'Service' }]} strictLimit
    onMove={(card, { to, index }) => card.id !== to && index >= 0} onAdd={(col, k) => k.add({ id: 'x', column: col })} />,
  <Notifications items={[{ id: 'n1', title: 'New booking', person: { name: 'Anna' }, read: false }]} height={420} filter="unread"
    onAction={async (n, id) => (id === 'accept' ? 'Accepted' : false)} onChange={(unread) => unread + 1} />,
  <Activity items={[{ id: 'a1', who: { name: 'Pim' }, what: 'checked the Click in', icon: 'check', tone: 'good' }]} marks="auto" intro="view" max={20} />,
  <Pagination total={240} modelValue={page.value} onUpdate:modelValue={(p: number) => (page.value = p)} pageSize={20} onUpdate:pageSize={(s: number) => s} sizes={[10, 20]} onChange={(p, size, h) => h.go(p + size)} />,
  <Breadcrumbs items={[{ label: 'Fleet', href: '/fleet' }, { label: 'Honda Click' }]} separator="slash" onNavigate={(it, i, e) => { e.preventDefault(); return it.label + i; }} />,
  <Skeleton look="list" rows={4} loading={false} label="Riders"><ul /></Skeleton>,
  <Alert tone="bad" title="Could not save" dismissible open onUpdate:open={(v: boolean) => v} onClose={(a) => a.shake()} actions={[{ label: 'Try again', primary: true, run: (a) => a.update({ tone: 'good' }) }]}>Message</Alert>,
  // @ts-expect-error total must be a number
  <Pagination total="240" />,
  // @ts-expect-error look is 'lines' | 'cards'
  <Accordion items={[]} look="boxes" />,
  // @ts-expect-error items are required
  <Kanban columns={[]} />,
  // @ts-expect-error tone must be one of the alert tones
  <Alert tone="pink" />,
  <Chat me="me" people={{ pim: { name: 'Pim' } }} messages={thread.value} onSend={(text) => fetch('/api/chat?' + text)} composer avatars={false} typing={['pim']} time={(d) => d.toISOString()} words={{ send: 'ส่ง' }} />,
  <Countdown to="2026-12-31T00:00:00" units={['h', 'm', 's']} hideZero={false} labels="short" look="plain" size="lg" urgent={0} onEnd={() => {}} onTick={(ms) => ms} />,
  <CompareTable modelValue={tier.value} onUpdate:modelValue={(v: string | number | null) => (tier.value = v)} plans={[{ id: 'basic', name: 'Basic', price: 250 }]} features={[{ group: 'Ride' }, { label: 'Helmet', values: [true] }]} highlight="basic" narrow={500} onSelect={(p) => p.name} />,
  // @ts-expect-error look is cards or plain
  <Countdown to={0} look="tiles" />,
];
