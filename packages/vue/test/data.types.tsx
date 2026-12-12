/* Types: never run, only type-checked (npm run check:vue). One line per data component with its main props. */
import { ref } from 'vue';
import {
  Accordion, Carousel, BeforeAfter, Tree, DataGrid, VirtualList, Timeline, Calendar, SwipeItem, SwipeActions,
  Kanban, Notifications, Activity, Pagination, Breadcrumbs, Navbar, Skeleton, Alert, Chat, Countdown, CompareTable,
  Checklist, Gantt, PriceSummary, ReviewSummary, ListingCard, ListingGrid, SellerBadge, AdSlot,
  Tracker, SegProgress, Completeness, GoalBar, UploadQueue, UsageBar, TimeLeft,
  BookBar, BookingRequest, CompareTray, SavedSearch, OfferBox, SlotBid,
  type BookBarHandle, type BookingRequestHandle, type BookingRequestStatus, type CompareTrayHandle, type CompareItem, type SavedSearchHandle, type SavedSearchValue,
  type OfferBoxHandle, type SlotBidHandle,
  type TrackerHandle, type SegProgressHandle, type CompletenessHandle, type CompletenessItem, type GoalBarHandle, type UploadQueueHandle, type QueueItem, type UsageBarHandle, type TimeLeftHandle,
  type ChecklistItem, type ChecklistHandle, type GanttTask, type GanttHandle, type PriceSummaryHandle, type ReviewSummaryHandle, type ListingCardHandle, type ListingGridHandle, type ListingItem, type SellerBadgeHandle, type AdSlotHandle,
  type ChatHandle, type CountdownHandle, type CompareTableHandle, type ChatMessage,
  type AccordionHandle, type CarouselHandle, type KanbanHandle, type PaginationHandle, type VirtualListHandle, type SwipeHandle,
  type DataGridHandle, type CalendarHandle,
} from '@gecko-ui-kit/vue';

const open = ref<(string | number)[]>(['pay']), slide = ref(0), pos = ref(50), picked = ref<unknown>(3), page = ref(1), day = ref<Date | string>('2026-12-04');
const acc = ref<AccordionHandle>(); acc.value?.closeAll();
const cr = ref<CarouselHandle>(); cr.value?.go(2);
const kb = ref<KanbanHandle>(); kb.value?.move('t1', 'done', 0);
const pg = ref<PaginationHandle>(); pg.value?.setTotal(30);
const vl = ref<VirtualListHandle>(); vl.value?.scrollTo(100, { align: 'center' });
const sw = ref<SwipeHandle>(); sw.value?.open('b1', 'end');
// the names every piece shares: el, setItems(list) next to the older setRows / setCards / setEvents
const dg = ref<DataGridHandle>(); dg.value?.setItems([{ id: 1 }]); dg.value?.setRows([]); dg.value?.el.focus();
const cal = ref<CalendarHandle>(); cal.value?.setItems([{ id: 'e1', title: 'Pick-up', start: '2026-12-04' }]).setEvents([]).el;
kb.value?.setItems([{ id: 't1', column: 'todo', title: 'Service' }]).setCards([]).el; vl.value?.setItems(100).update(50).el;
const svsOpen = ref(false);

const thread = ref<ChatMessage[]>([{ id: 1, from: 'pim', text: 'Hi' }]), tier = ref<string | number | null>('plus');
const ch = ref<ChatHandle>(); ch.value?.add({ from: 'me', text: 'Yo', status: 'sending' }).typing(['pim']).scrollToEnd();
const cdn = ref<CountdownHandle>(); cdn.value?.set(Date.now() + 1000).stop().start();
const ct = ref<CompareTableHandle>(); ct.value?.select('pro');
ch.value?.el.focus(); cdn.value?.el; ct.value?.el;
const subtasks = ref<ChecklistItem[]>([{ text: 'Check tyres' }]), plan2 = ref<GanttTask[]>([{ id: 'a', name: 'Service', start: '2026-12-08', end: '2026-12-10' }]);
const stars = ref<number | null>(null), saved = ref(false), follows = ref(false), results = ref<ListingItem[]>([{ id: 1, title: 'Honda Click', price: 350, owner: 'pim' }]);
const cl = ref<ChecklistHandle>(); cl.value?.toggle('a').remove('b').add('Wash');
const gtt = ref<GanttHandle>(); gtt.value?.scrollTo('2026-12-08', true);
const psm = ref<PriceSummaryHandle>(); psm.value?.toggle('helmet', true).update({ units: 4 });
const rsm = ref<ReviewSummaryHandle>(); rsm.value?.setFilter(5).update({ counts: { 5: 10 } });
const lcd = ref<ListingCardHandle>(); lcd.value?.setSaved(true, { silent: true }).setPromoted(false).next();
const lgr = ref<ListingGridHandle>(); lgr.value?.reset([]).append(results.value);
const slb = ref<SellerBadgeHandle>(); slb.value?.setFollowing(true);
const ads = ref<AdSlotHandle>(); ads.value?.reload().update({ size: 'infeed' });
const stage = ref<string | number>('out'), step = ref(0), profile = ref<CompletenessItem[]>([{ id: 'phone', label: 'Verify phone', weight: 20, done: true }]), uploads = ref<QueueItem[]>([]);
const trk = ref<TrackerHandle>(); trk.value?.next().prev().set('back', { silent: false });
const sgp = ref<SegProgressHandle>(); sgp.value?.set({ index: 1, fraction: 0.5 }).play().pause();
const cpl = ref<CompletenessHandle>(); cpl.value?.complete('photo').fold(false);
const gbr = ref<GoalBarHandle>(); gbr.value?.set(42000, { silent: false }).update({ target: 70000 });
const upq = ref<UploadQueueHandle>(); upq.value?.add([{ name: 'contract.pdf', size: 2.4e6, type: 'application/pdf' }]); upq.value?.pauseAll().collapse(true);
const usg = ref<UsageBarHandle>(); usg.value?.set([{ id: 'photos', value: 1e9 }]).update({ total: 2e9 });
const tlf = ref<TimeLeftHandle>(); tlf.value?.stop().start().update({ end: Date.now() + 3600e3 });
const bkb = ref<BookBarHandle>(); bkb.value?.show().hide().update({ total: 1250 });
const brq = ref<BookingRequestHandle>(); brq.value?.set('accepted').update({ reasons: [] }); const brqS = ref<BookingRequestStatus>('pending');
const cmt = ref<CompareTrayHandle>(); cmt.value?.add({ id: 1, title: 'Scooter' }, document.body); const picked2 = ref<CompareItem[]>([]);
const svs = ref<SavedSearchHandle>(); svs.value?.show().set({ frequency: 'daily', name: 'Scooters' }); const alert2 = ref<SavedSearchValue | null>(null);
const ofb = ref<OfferBoxHandle>(); ofb.value?.set(230).setStatus('countered', { amount: 240 });
const sbd = ref<SlotBidHandle>(); sbd.value?.set(120).update({ bids: [100] });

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
  <Navbar variant="icons" links={[{ id: 'home', label: 'Home' }]} current="home" quick={[{ id: 'b', label: 'Bookings', short: 'Trips', icon: 'calendar', count: 2 }]} bell={{ count: 1 }} onNavigate={(it, e) => { e.preventDefault(); return it.id; }} />,
  // @ts-expect-error variant is one of row / tabs / icons
  <Navbar variant="double" />,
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
  <Checklist modelValue={subtasks.value} onUpdate:modelValue={(v: ChecklistItem[]) => (subtasks.value = v)} title="Before handover" hideDone add edit={false} remove sort readOnly={false} celebrate="confetti" words={{ progress: (d: number, t: number) => `${d}/${t}` }} onChange={(items, h) => h.items.length + items.length} />,
  <Gantt modelValue={plan2.value} onUpdate:modelValue={(v: GanttTask[]) => (plan2.value = v)} from="2026-12-01" to="2027-01-15" dayWidth={30} labelWidth={160} onConflict="push" groups links today={false} scrollToToday={false} locale="th-TH" sub={(t, d) => `${t.who ?? ''} ${d}`} onOpen={(t, bar) => bar.focus()} />,
  <PriceSummary rate={350} units={3} extras={[{ id: 'helmet', label: 'Helmet', price: 40, per: 'unit', on: false }]} toggleExtras discount={{ type: 'percent', value: 10, label: 'Weekly' }} fee={{ value: 5, type: 'percent' }} deposit={3000} depositMode="separate" coupon={(code) => (code === 'GECKO' ? { type: 'amount', value: 100 } : null)} format={(n) => `฿${n}`} title="Your trip" saving onChange={(s) => s.total} />,
  <ReviewSummary modelValue={stars.value} onUpdate:modelValue={(v: number | null) => (stars.value = v)} counts={{ 5: 120, 4: 31, 3: 6 }} aspects={[{ label: 'Cleanliness', score: 4.9 }]} aspectMax={5} filterable barText="percent" locale="en-GB" onFilter={(s, rs) => rs.average + (s ?? 0)} />,
  <ListingCard id={1} title="Honda Click 125" href="/bikes/1" photos={['/a.jpg', { src: '/b.jpg', alt: 'Back' }]} price={350} unit="day" rating={4.86} reviews={128} location="Nimman" distance={2.4} badges={['instant', { text: 'Helmet', icon: 'shield', tone: 'good' }]} promoted saved={saved.value} onUpdate:saved={(v: boolean) => (saved.value = v)} layout="row" heading={2} ratio="1/1" format={(n) => `฿${n}`} onSave={(on, id) => fetch(`/save/${id}?${on}`)} onOpen={(id, e) => e.preventDefault()} onPhoto={(i, c) => c.index + i} />,
  <ListingGrid items={results.value} load={(page) => Promise.resolve(page > 3 ? [] : results.value)} auto={false} margin="600px" skeletons={4} layout="grid" min={220} card={{ format: (n) => `฿${n}` }} loadAd={(n) => ({ image: '/ad.jpg', href: '/go', title: `Ad ${n}` })} adFirst={2} adEvery={0} ad={{ label: 'Sponsored' }} onSave={(on, id, item) => item.owner} onLoad={(items, page) => items.length + page} onAdImpression={(info) => info.index} />,
  <SellerBadge name="Somchai P." photo="/s.jpg" tone="teal" href="/u/somchai" verified level="top" location="Chiang Mai" rating={4.9} reviews={128} rentals={312} reply={45} since={2021} layout="card" actions={['contact', 'follow', { id: 'call', label: 'Call', icon: 'phone' }]} following={follows.value} onUpdate:following={(v: boolean) => (follows.value = v)} onContact={(b) => b.following} onFollow={(on) => Promise.resolve(on)} onAction={(id) => id} />,
  <AdSlot size={{ w: 300, h: 250 }} load={(info) => (info.index ? { html: '<b>Hi</b>' } : null)} fallback={{ href: '/advertise', text: 'Advertise here' }} lazy={false} margin="100px" label="Sponsored" target="_blank" index={2} onImpression={(info) => info.fit} onClick={(info) => info.event?.preventDefault()} onError={(e) => e} />,
  // @ts-expect-error layout is grid or row
  <ListingCard title="X" layout="tile" />,
  // @ts-expect-error a seller needs a name
  <SellerBadge verified />,
  <Tracker modelValue={stage.value} onUpdate:modelValue={(v: string | number) => (stage.value = v)} stages={[{ id: 'booked', label: 'Booked', time: 'Mon 10:00' }, { id: 'out', label: 'Picked up', flag: 'warn', note: '12 min late' }, { id: 'back', label: 'Returned', expected: 'Fri 18:00' }]}
    finish direction="auto" minStage={110} size="sm" words={{ expected: 'Due {time}', moved: (v: { label: string }) => `Now ${v.label}` }} onChange={(id, s) => String(id) + s.label} />,
  <SegProgress modelValue={step.value} onUpdate:modelValue={(v: number) => (step.value = v)} steps={['Bike', 'Dates', 'Pay']} fraction={0.4} duration={5} autoplay playing={false} loop jump label toggle look="media" size="lg"
    words={{ step: 'ขั้น {n} / {total}' }} onStep={(i, sp) => sp.index + i} onEnd={(sp) => sp.play()} onChange={(v) => v.index + v.fraction} />,
  <Completeness modelValue={profile.value} onUpdate:modelValue={(v: CompletenessItem[]) => (profile.value = v)} title="Your profile" size={72} hint celebrate={false} fold foldDelay={2}
    words={{ pct: '{p}% เสร็จ' }} onPick={(item, cp) => cp.complete(item.id)} onComplete={(cp) => cp.percent} onChange={(items) => items.length} />,
  <GoalBar value={42500} target={60000} mode="budget" warnAt={0.9} milestones={[{ at: 20000, label: 'Bronze' }]} expected={30000} format={(n) => `฿${n}`} title="December" showTarget={false} celebrate
    onReach={(v, gb) => gb.value + v} onOver={(v) => v} onMilestone={(m) => m.at} onChange={(v) => v} />,
  <UploadQueue upload={(file, { progress, signal }) => { progress(0.5); return Promise.resolve(signal.aborted ? null : file); }} items={[{ name: 'a.jpg', size: 1000 }]} parallel={3} fold={false} foldDelay={800} collapsed
    format={(b) => `${b} B`} words={{ label: 'อัปโหลด' }} onChange={(items) => (uploads.value = items)} onProgress={(items, totals) => totals.pct} onDone={(items, q) => q.clearDone()} onError={(item, err) => item.name + String(err)} />,
  <UsageBar parts={[{ id: 'photos', label: 'Photos', value: 4.2e9, color: 'var(--gk-hue-teal)' }]} total={15e9} warnAt={0.9} format={(n) => `${n}`} title="Storage" size="lg" legend summary={false} percent
    words={{ free: 'ว่าง' }} onSelect={(part, u) => u.highlight(part.id)} />,
  <TimeLeft start="2026-12-08T09:00" end={new Date()} now={() => Date.now()} warnAt={30 * 60e3} overtime={false} size="lg" label={false} locale="th-TH" timeFormat={(d) => d.toISOString()}
    words={{ left: 'เหลือ', units: { d: 'ว' } }} onWarn={(tl) => tl.state} onEnd={(tl) => tl.left} onOvertime={(ms, tl) => ms + tl.fraction} onTick={(ms) => ms} />,
  <BookBar price={250} unit="day" was={320} dates={{ start: '2026-12-11', end: '2026-12-14' }} count="nights" total={1000} note="Free cancellation" watch="#box" root={null} below={0} fixed={false} open
    format={(n) => `฿${n}`} words={{ book: 'จอง', units: { day: 'วัน' } }} onBook={(b) => b.shown} onDates={(b) => b.hide()} />,
  <BookingRequest modelValue={brqS.value} onUpdate:modelValue={(v: BookingRequestStatus) => (brqS.value = v)} renter={{ name: 'Anna', tone: 'rose', rating: 4.9, trips: 3, verified: true }}
    listing={{ title: 'Scooter', image: '/a.jpg' }} dates="12–15 Dec" total={1000} earn={900} sentAt={new Date()} expiresAt="2026-12-09T10:00" now={() => Date.now()} reasons={[]}
    onAccept={(r) => r.status} onDecline={(why, r) => why + r.reason} onChange={(s) => s === 'accepted'} onExpire={(r) => r.el} />,
  <CompareTray modelValue={picked2.value} onUpdate:modelValue={(v: CompareItem[]) => (picked2.value = v)} max={3} minimum={2} fixed={false} onCompare={(items, t) => items.length + t.items.length} onFull={(item) => item.id} />,
  <SavedSearch modelValue={alert2.value} onUpdate:modelValue={(v: SavedSearchValue | null) => (alert2.value = v)} filters={['Scooter']} frequencies={['daily', 'weekly']} newCount={3}
    onSave={(v) => v.frequency} onRemove={(ss) => ss.value} />,
  <SavedSearch filters={['Scooter']} open={svsOpen.value} onUpdate:open={(v: boolean) => (svsOpen.value = v)} onClose={(ss) => ss.open} />,
  <OfferBox modelValue={230} asking={250} units={7} min={200} strict={false} chips={[5, 10]} message={false} status="sent" counter={240} onSend={(o) => o.amount + o.total} onAccept={(a) => a} onChange={(a, i) => a + i.total} />,
  <SlotBid modelValue={100} bids={[140, 115]} spots={3} views={(r) => 1000 / r} days={null} dayChoices={[]} onChange={(b, i) => b + i.rank} onSubmit={(x) => x.bid * (x.days ?? 1)} />,
  // @ts-expect-error a book bar needs its price
  <BookBar dates="12–15 Dec" />,
  // @ts-expect-error a status is one of pending / accepted / declined / expired
  <BookingRequest renter={{ name: 'Anna' }} modelValue="maybe" />,
  // @ts-expect-error a tracker needs its stages
  <Tracker modelValue="out" />,
  // @ts-expect-error mode is goal or budget
  <GoalBar value={1} mode="savings" />,
  // @ts-expect-error a time-left ring needs its end
  <TimeLeft start={0} />,
];
