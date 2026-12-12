import { useState, useRef } from 'react';
import {
  Accordion, Carousel, BeforeAfter, Tree, DataGrid, VirtualList, Timeline, Calendar, SwipeItem, SwipeActions,
  Kanban, Notifications, Activity, Pagination, Breadcrumbs, Navbar, Skeleton, Alert, Chat, Countdown, CompareTable,
  Checklist, Gantt, PriceSummary, ReviewSummary, ListingCard, ListingGrid, SellerBadge, AdSlot,
  Tracker, SegProgress, Completeness, GoalBar, UploadQueue, UsageBar, TimeLeft,
  BookBar, BookingRequest, CompareTray, SavedSearch, OfferBox, SlotBid,
} from '@gecko-ui-kit/react';
import type {
  BookingRequestStatus, CompareItem, CompareTrayHandle, SavedSearchValue, OfferStatus,
} from '@gecko-ui-kit/react';
import type {
  TrackerStage, TrackerHandle, SegProgressHandle, CompletenessItem, UploadQueueHandle, QueueUploadContext, UsagePart, UsageBarHandle, TimeLeftHandle,
} from '@gecko-ui-kit/react';
import type { ChecklistItem, GanttTask, PriceSummaryHandle, ListingCardOptions, ListingCardHandle } from '@gecko-ui-kit/react';
import type { ChatMessage, ChatHandle } from '@gecko-ui-kit/react';
import type { ActivityItem, AccordionHandle, CarouselHandle, Mounted, KanbanCard, PaginationHandle, VirtualListHandle } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;

/* ---------- Accordion ---------- */
const FAQ = [
  { id: 'helmet', title: 'Is a helmet included?', content: <p className="faq-a">Yes, two helmets come with every bike.</p> },
  { id: 'fuel', title: <span className="faq-t">Fuel policy</span>, sub: 'Full to full', content: <p>Bring it back with a full tank.</p> },
  { id: 'deposit', title: 'Deposit', content: <p>฿3,000, returned at drop-off.</p> },
];
function AccControlled({ log }: { log: Log }) {
  const [open, setOpen] = useState<(string | number)[]>(['helmet']);
  const ref = useRef<Mounted<AccordionHandle>>(null);
  return <>
    <Accordion ref={ref} items={FAQ} value={open} onChange={(v) => { setOpen(v); log(v); }} />
    <button type="button" className="go-deposit" onClick={() => setOpen(['deposit'])}>deposit</button>
    <button type="button" className="close-ref" onClick={() => ref.current!.closeAll()}>close</button>
    <output>{open.join(',')}</output>
  </>;
}

/* ---------- Carousel ---------- */
function CarouselDemo({ log }: { log: Log }) {
  const [i, setI] = useState(0);
  const ref = useRef<Mounted<CarouselHandle>>(null);
  return <>
    <Carousel ref={ref} value={i} onChange={(n) => { setI(n); log(n); }} label="Bikes">
      {['Honda Click', 'Yamaha NMAX', 'Vespa Sprint'].map((b) => <div key={b} className="bike-slide" style={{ height: 120 }}><b>{b}</b></div>)}
    </Carousel>
    <button type="button" className="go2" onClick={() => setI(2)}>3</button>
    <output>{i}</output>
  </>;
}

/* ---------- Pagination ---------- */
function PagerDemo({ log }: { log: Log }) {
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(240);
  const ref = useRef<Mounted<PaginationHandle>>(null);
  return <>
    <Pagination ref={ref} total={total} value={page} onChange={(p) => { setPage(p); log(p); }} />
    <button type="button" className="p5" onClick={() => setPage(5)}>5</button>
    <button type="button" className="shrink" onClick={() => setTotal(25)}>shrink</button>
    <output>{page}</output>
  </>;
}

/* ---------- Kanban ---------- */
const COLS = [{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'Doing', limit: 3 }, { id: 'done', title: 'Done' }];
const TASKS: KanbanCard[] = [
  { id: 't1', column: 'todo', title: 'Service Honda Click' },
  { id: 't2', column: 'todo', title: 'Replace NMAX tyres' },
  { id: 't3', column: 'doing', title: 'Wash Vespa' },
];
function KanbanDemo({ log }: { log: Log }) {
  const [cards, setCards] = useState(TASKS);
  return <>
    <Kanban columns={COLS} cards={cards} renderCard={(c) => <b className="task">{String(c.title)}</b>} onOpen={(c) => log('open', c.id)} />
    <button type="button" className="add" onClick={() => setCards((cs) => [...cs, { id: 't4', column: 'done', title: 'Insurance renewed' }])}>add</button>
    <button type="button" className="mv" onClick={() => setCards((cs) => cs.map((c) => (c.id === 't1' ? { ...c, column: 'done' } : c)))}>move</button>
    <button type="button" className="ren" onClick={() => setCards((cs) => cs.map((c) => (c.id === 't2' ? { ...c, title: 'Tyres done' } : c)))}>rename</button>
  </>;
}

/* ---------- Alert ---------- */
function AlertDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(true);
  const [tone, setTone] = useState<'bad' | 'good'>('bad');
  return <>
    <Alert tone={tone} title={tone === 'bad' ? 'Could not save' : 'Saved'} dismissible open={open} onClose={() => { setOpen(false); log('closed'); }}
      actions={[{ label: 'Try again', primary: true, run: () => log('retry') }]}>
      <span className="msg">The bike is <b>already booked</b> on those days.</span>
    </Alert>
    <button type="button" className="gk-tone" onClick={() => setTone('good')}>good</button>
    <button type="button" className="reopen" onClick={() => setOpen(true)}>open</button>
  </>;
}

/* ---------- Skeleton ---------- */
function SkeletonDemo() {
  const [loading, setLoading] = useState(true);
  return <>
    <Skeleton look="list" rows={3} loading={loading} label="Riders">
      <ul className="riders"><li>Pim</li><li>Somchai</li><li>Anna</li></ul>
    </Skeleton>
    <button type="button" className="done" onClick={() => setLoading((v) => !v)}>toggle</button>
  </>;
}

/* ---------- VirtualList ---------- */
const RIDERS = Array.from({ length: 2000 }, (_, i) => ({ id: i + 1, name: `Rider ${i + 1}` }));
function ListDemo({ log }: { log: Log }) {
  const [items, setItems] = useState(RIDERS);
  const [picked, setPicked] = useState<unknown>(3);
  const ref = useRef<Mounted<VirtualListHandle>>(null);
  return <>
    <VirtualList ref={ref} items={items} height={240} rowHeight={40} selectable value={picked} label="Riders"
      renderItem={(r) => <span className="rider">{r.name}</span>} onSelect={(r) => { setPicked(r.id); log(r.id); }} />
    <button type="button" className="few" onClick={() => setItems(RIDERS.slice(0, 3))}>few</button>
    <button type="button" className="pick5" onClick={() => setPicked(5)}>5</button>
  </>;
}

function KeyedListDemo() {
  const [picked, setPicked] = useState<unknown>('r3');
  return <>
    <VirtualList items={RIDERS.slice(0, 20)} itemKey={(r) => `r${r.id}`} height={240} rowHeight={40} selectable value={picked} label="Riders"
      renderItem={(r) => <span className="rider">{r.name}</span>} />
    <button type="button" className="pick-r5" onClick={() => setPicked('r5')}>r5</button>
  </>;
}

/* ---------- Calendar ---------- */
function CalendarDemo({ log }: { log: Log }) {
  const [day, setDay] = useState<Date | string>('2026-12-04');
  const [events, setEvents] = useState([{ id: 'e1', title: 'Pick-up: Click', start: '2026-12-04', tone: 'good' }]);
  return <>
    <Calendar month="2026-12-01" today="2026-12-05" value={day} events={events} onDay={(d) => { setDay(d); log(d.getDate()); }} />
    <button type="button" className="add-ev" onClick={() => setEvents((e) => [...e, { id: 'e2', title: 'Return: NMAX', start: '2026-12-10', tone: 'bad' }])}>add</button>
    <button type="button" className="d20" onClick={() => setDay('2026-12-20')}>20</button>
  </>;
}

/* ---------- Timeline ---------- */
function TimelineDemo() {
  const [items, setItems] = useState([{ id: 'b1', row: 'click', start: '2026-12-03', end: '2026-12-06', label: 'Anna' }]);
  return <>
    <Timeline title="Fleet" rows={[{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }]} items={items} from="2026-12-01" today="2026-12-02" days={10} />
    <button type="button" className="add-b" onClick={() => setItems((x) => [...x, { id: 'b2', row: 'nmax', start: '2026-12-04', end: '2026-12-05', label: 'Ben' }])}>add</button>
  </>;
}

/* ---------- Notifications / Activity / Breadcrumbs ---------- */
const NOTES = [
  { id: 'n1', title: 'New booking', body: 'Anna booked the Click for 3 days', time: Date.now() - 6e4 },
  { id: 'n2', title: 'Late return', body: 'NMAX is 2 hours late', time: Date.now() - 36e5, read: true },
];
function NotesDemo({ log }: { log: Log }) {
  const [items, setItems] = useState(NOTES);
  return <>
    <Notifications items={items} height={300} onOpen={(n) => log('open', n.id)} onChange={(n) => log('unread', n)} />
    <button type="button" className="push" onClick={() => setItems((x) => [{ id: 'n3', title: 'Paid', body: '฿1,200 received', time: Date.now() }, ...x])}>push</button>
    <button type="button" className="drop" onClick={() => setItems((x) => x.filter((n) => n.id !== 'n2'))}>drop</button>
  </>;
}
function ActivityDemo() {
  const [items, setItems] = useState<ActivityItem[]>([{ id: 'a1', who: 'Pim', what: 'checked the Click in', time: Date.now() - 6e5, icon: 'check', tone: 'good' }]);
  return <>
    <Activity items={items} intro />
    <button type="button" className="more" onClick={() => setItems((x) => [{ id: 'a2', who: 'Somchai', what: 'took the NMAX out', time: Date.now() }, ...x])}>more</button>
  </>;
}
function CrumbsDemo({ log }: { log: Log }) {
  const [deep, setDeep] = useState(false);
  const items = deep ? [{ label: 'Fleet' }, { label: 'Scooters' }, { label: 'Honda Click' }] : [{ label: 'Fleet' }, { label: 'Scooters' }];
  return <>
    <Breadcrumbs style={{ padding: 3 }} items={items} onNavigate={(it, i) => log(it.label, i)} />
    <button type="button" className="deeper" onClick={() => setDeep(true)}>deeper</button>
  </>;
}

function NavDemo({ log }: { log: Log }) {
  const [page, setPage] = useState<string | number>('home');
  const [n, setN] = useState(2);
  return <>
    <Navbar variant="row" brand={{ name: 'Rent Easy' }} links={[{ id: 'home', label: 'Home' }, { id: 'find', label: 'Find a bike' }]} current={page}
      quick={[{ id: 'bookings', label: 'My bookings', icon: 'calendar', count: n }]}
      user={{ name: 'Pim W.', sub: 'Member', menu: [{ divider: true }, { id: 'out', label: 'Sign out', tone: 'bad' }] }}
      onNavigate={(it) => log(it.id)} />
    <button type="button" className="go" onClick={() => setPage('find')}>go</button>
    <button type="button" className="bump" onClick={() => setN(5)}>bump</button>
  </>;
}

/* ---------- Swipe ---------- */
function SwipeDemo({ log }: { log: Log }) {
  const [rows, setRows] = useState(['b1', 'b2']);
  return <SwipeActions className="gk-card gk-card--flush" onAction={(a, ctx) => log(a, ctx.id)}>
    {rows.map((id) => <SwipeItem key={id} id={id} start={[{ id: 'read', label: 'Read', icon: 'mail', tone: 'accent' }]}
      end={[{ id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true }, { id: 'flag', label: 'Flag', icon: 'flag', tone: 'warn' }]}>
      <div style={{ padding: 14 }} className="row-body">Booking {id}<button type="button" className="drop-row" onClick={() => setRows((r) => r.filter((x) => x !== id))}>x</button></div>
    </SwipeItem>)}
  </SwipeActions>;
}

const exp = (el: Element | null) => el?.getAttribute('aria-expanded');

const setField = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => { el.value = v; el.setSelectionRange(v.length, v.length); el.dispatchEvent(new Event('input', { bubbles: true })); };
const PEOPLE = { pim: { name: 'Pim Wong', tone: 'rose' } };
const PLANS = [{ id: 'basic', name: 'Basic', price: '฿250', period: '/ day' }, { id: 'plus', name: 'Plus', price: '฿390', period: '/ day' }, { id: 'pro', name: 'Pro', price: '฿520', period: '/ day' }];
const FEATS = [{ group: 'Ride' }, { label: 'Helmet', values: { basic: true, plus: true, pro: true } }, { label: 'Insurance', values: [false, 'Basic', 'Full'] }];
function LiveChat({ log }: { log: (...a: unknown[]) => void }) {
  const [msgs, setMsgs] = useState<ChatMessage[]>([
    { id: 1, from: 'pim', text: 'Hi! Is the bike ready?', time: '2026-01-05T09:00:00' },
    { id: 2, from: 'me', text: 'Yes, all set.', time: '2026-01-05T09:01:00', status: 'read' },
  ]);
  const [typing, setTyping] = useState<string[] | false>(false);
  const r = useRef<Mounted<ChatHandle>>(null);
  return <>
    <Chat ref={r} messages={msgs} people={PEOPLE} typing={typing} onSend={(text) => { log(text); return Promise.resolve(); }} />
    <button type="button" className="reply" onClick={() => setMsgs((m) => [...m, { id: 3, from: 'pim', text: 'Great, see you soon' }])}>reply</button>
    <button type="button" className="typing" onClick={() => setTyping((x) => (x ? false : ['pim']))}>typing</button>
  </>;
}
function SoonCountdown({ log }: { log: (...a: unknown[]) => void }) {
  const [to] = useState(() => Date.now() + 1500);
  return <Countdown to={to} labels="short" onEnd={() => log('end')} className="mine" />;
}
function ControlledCompare({ log }: { log: (...a: unknown[]) => void }) {
  const [plan, setPlan] = useState<string | number | null>(null);
  return <>
    <CompareTable plans={PLANS} features={FEATS} highlight="plus" value={plan} onSelect={(p) => { setPlan(p.id); log(p.id); }} />
    <button type="button" className="server" onClick={() => setPlan('basic')}>server</button>
    <output>{String(plan)}</output>
  </>;
}

/* ---------- marketplace and planning ---------- */
const PIC = (fill: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${fill}"/></svg>`)}`;
const baht = (n: number) => '฿' + Math.round(n).toLocaleString('en-US');

function ChecklistControlled({ log }: { log: Log }) {
  const [steps, setSteps] = useState<ChecklistItem[]>([
    { id: 'photos', text: 'Take photos of both sides', done: true },
    { id: 'fuel', text: 'Check the fuel level', done: false },
    { id: 'helmet', text: 'Hand over two helmets', done: false },
  ]);
  return <>
    <Checklist title="Before handover" value={steps} onChange={(v) => { setSteps(v); log(v.filter((x) => x.done).length, v.length); }} />
    <button type="button" className="server" onClick={() => setSteps((s) => s.map((x) => ({ ...x, done: x.id === 'helmet' ? true : x.done })))}>server</button>
    <output>{steps.map((x) => (x.done ? 'x' : 'o')).join('')}</output>
  </>;
}

const PLAN: GanttTask[] = [
  { id: 'brief', name: 'Write the brief', start: '2027-03-01', end: '2027-03-03', progress: 100, group: 'Plan', who: 'Ploy' },
  { id: 'design', name: 'Design the page', start: '2027-03-04', end: '2027-03-08', progress: 40, deps: ['brief'], group: 'Build', who: 'Mali' },
  { id: 'launch', name: 'Launch', start: '2027-03-10', milestone: true, deps: ['design'], group: 'Build' },
];
function GanttControlled({ log }: { log: Log }) {
  const [tasks, setTasks] = useState<GanttTask[]>(PLAN);
  return <>
    <Gantt value={tasks} from="2027-02-26" to="2027-03-20" today="2027-03-05" onChange={(v, changed) => { setTasks(v); log(changed.id, changed.start, changed.end); }} />
    <button type="button" className="server" onClick={() => setTasks((ts) => ts.map((x) => (x.id === 'brief' ? { ...x, start: '2027-02-27', end: '2027-03-01' } : x)))}>server</button>
    <output>{tasks.map((x) => `${x.id}:${x.start}`).join(' ')}</output>
  </>;
}

function PriceDemo({ log }: { log: Log }) {
  const [days, setDays] = useState(2);
  const ref = useRef<Mounted<PriceSummaryHandle>>(null);
  return <>
    <PriceSummary ref={ref} title="Your trip" rate={320} units={days} format={baht} toggleExtras deposit={2000}
      extras={[{ id: 'helmet', label: 'Extra helmet', price: 40 }, { id: 'ins', label: 'Insurance', price: 150, per: 'once', on: false }]}
      onChange={(s) => log('change', s.total)} />
    <button type="button" className="more-days" onClick={() => setDays((d) => d + 1)}>more days</button>
    <button type="button" className="read-total" onClick={() => log('total', ref.current!.total)}>read</button>
  </>;
}

function ReviewsControlled({ log }: { log: Log }) {
  const [stars, setStars] = useState<number | null>(null);
  return <>
    <ReviewSummary counts={{ 5: 96, 4: 22, 3: 6, 2: 2, 1: 0 }} aspects={[{ label: 'Cleanliness', score: 4.8 }, { label: 'Value', score: 4.6 }]}
      value={stars} onFilter={(s) => { setStars(s); log(s); }} />
    <button type="button" className="server" onClick={() => setStars(5)}>server</button>
    <output>{String(stars)}</output>
  </>;
}

const CLICK: ListingCardOptions = {
  id: 'click-125', title: 'Honda Click 125', photos: [PIC('#5b4cf0'), PIC('#0f9f9a'), PIC('#e39a14')], price: 320, unit: 'day',
  rating: 4.86, reviews: 128, location: 'Nimman, Chiang Mai', distance: 2.4, badges: ['instant'], format: baht,
};
function ListingDemo({ log }: { log: Log }) {
  const [saved, setSaved] = useState(false);
  const [promoted, setPromoted] = useState(false);
  const ref = useRef<ListingCardHandle>(null);
  return <>
    <div style={{ maxWidth: 300 }}>
      <ListingCard ref={ref} {...CLICK} saved={saved} promoted={promoted} className="mine"
        onSave={(on, id) => { setSaved(on); log('save', on, id); }} onOpen={(id, e) => { e.preventDefault(); log('open', id); }} onPhoto={(i) => log('photo', i)} />
    </div>
    <button type="button" className="promote" onClick={() => setPromoted(true)}>promote</button>
    <button type="button" className="unsave" onClick={() => setSaved(false)}>unsave</button>
    <button type="button" className="next" onClick={() => ref.current!.next()}>next</button>
    <output>{String(saved)}</output>
  </>;
}

const FEED: ListingCardOptions[] = [
  { id: 'a', title: 'Honda Click 125', price: 320, photos: [PIC('#5b4cf0')], rating: 4.9, reviews: 40 },
  { id: 'b', title: 'Yamaha NMAX', price: 450, photos: [PIC('#0f9f9a')], rating: 4.7, reviews: 12 },
  { id: 'c', title: 'Honda PCX 160', price: 480, photos: [PIC('#e39a14')] },
];
function GridDemo({ log }: { log: Log }) {
  const [items, setItems] = useState(FEED);
  return <>
    <ListingGrid items={items} auto={false} min={200} card={{ format: baht }}
      load={(page) => Promise.resolve(page === 2 ? [{ id: 'd', title: 'Vespa Primavera', price: 690, photos: [PIC('#c03')] }] : [])}
      onLoad={(list, page) => log('load', page, list.length)} onOpen={(id, e) => { e.preventDefault(); log('open', id); }} />
    <button type="button" className="search" onClick={() => setItems([FEED[1]])}>search</button>
  </>;
}

function SellerDemo({ log }: { log: Log }) {
  const [following, setFollowing] = useState(false);
  return <>
    <SellerBadge name="Somchai P." initials="SP" tone="teal" verified level="top" location="Chiang Mai" rating={4.9} reviews={128} rentals={312}
      reply={45} since={2021} layout="card" following={following} className="mine"
      onFollow={(on) => { setFollowing(on); log('follow', on); }} onContact={() => log('contact')} />
    <button type="button" className="server" onClick={() => setFollowing(false)}>server</button>
    <output>{String(following)}</output>
  </>;
}

function AdSlotDemo({ log }: { log: Log }) {
  const [size, setSize] = useState<'rectangle' | 'mobile-banner'>('rectangle');
  return <>
    <AdSlot size={size} lazy={false} load={() => ({ title: 'Helmets 20% off', text: 'At Nimman Moto, this week', href: '#helmets' })}
      onLoad={(info) => log('load', info.size)} onImpression={() => log('seen')} onClick={(info) => log('click', info.href)} />
    <button type="button" className="smaller" onClick={() => setSize('mobile-banner')}>smaller</button>
  </>;
}

/* ---------- progress: Tracker ---------- */
const STAGES: TrackerStage[] = [
  { id: 'booked', label: 'Booked', time: 'Mon 10:00', sub: 'Order #1042' },
  { id: 'out', label: 'Picked up', time: 'Tue 09:12', flag: 'warn', note: '12 min late' },
  { id: 'use', label: 'In use', expected: 'Fri 18:00' },
  { id: 'back', label: 'Returned' },
];
function TrackerDemo({ log }: { log: Log }) {
  const [stage, setStage] = useState<string | number>('out');
  const ref = useRef<Mounted<TrackerHandle>>(null);
  return <>
    <Tracker ref={ref} stages={STAGES} value={stage} onChange={(id) => { setStage(id); log('change', id); }} className="trk-host" />
    <button type="button" className="next" onClick={() => ref.current!.next()}>next</button>
    <button type="button" className="returned" onClick={() => setStage('back')}>returned</button>
    <output>{String(stage)}</output>
  </>;
}

/* ---------- progress: SegProgress ---------- */
function SegDemo({ log }: { log: Log }) {
  const [step, setStep] = useState(1);
  return <>
    <SegProgress steps={['Bike', 'Dates', 'Extras', 'Pay']} value={step} onChange={(i) => { setStep(i); log('change', i); }} jump />
    <button type="button" className="first" onClick={() => setStep(0)}>first</button>
    <output>{step}</output>
  </>;
}
function StoryDemo({ log }: { log: Log }) {
  const [playing, setPlaying] = useState(false);
  return <>
    <SegProgress count={3} duration={0.25} playing={playing} onStep={(i) => log('step', i)} onEnd={() => { log('end'); setPlaying(false); }} look="media" label={false} />
    <button type="button" className="play" onClick={() => setPlaying(true)}>play</button>
  </>;
}

/* ---------- progress: Completeness ---------- */
const PROFILE: CompletenessItem[] = [
  { id: 'phone', label: 'Verify your phone', weight: 20, done: true },
  { id: 'photo', label: 'Add a photo', weight: 30, sub: 'A clear face helps owners trust you' },
  { id: 'id', label: 'Upload your ID', weight: 50 },
];
function CompletenessDemo({ log }: { log: Log }) {
  const [items, setItems] = useState(PROFILE);
  return <Completeness title="Rider profile" value={items} foldDelay={0.2}
    onPick={(it) => { log('pick', it.id); setItems((all) => all.map((x) => (x.id === it.id ? { ...x, done: true } : x))); }}
    onComplete={(cp) => log('complete', cp.percent)} />;
}

/* ---------- progress: GoalBar ---------- */
function GoalDemo({ log }: { log: Log }) {
  const [sales, setSales] = useState(42000);
  const [cur, setCur] = useState('฿');
  const [, force] = useState(0);
  return <>
    <GoalBar title="December rentals" value={sales} target={60000} expected={45000}
      milestones={[{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }, { at: 50000, label: 'Gold' }]}
      format={(n) => cur + Math.round(n).toLocaleString('en-US')}
      onMilestone={(m) => log('milestone', m.label)} onReach={(v) => log('reach', v)} />
    <button type="button" className="sell" onClick={() => setSales(61000)}>sell</button>
    <button type="button" className="again" onClick={() => force((n) => n + 1)}>render again</button>
    <button type="button" className="usd" onClick={() => setCur('$')}>usd</button>
  </>;
}

/* ---------- progress: UploadQueue ---------- */
const fakeUpload = (file: unknown, { progress, signal }: QueueUploadContext) => new Promise((resolve, reject) => {
  let p = 0;
  const tick = () => {
    if (signal.aborted) { reject(new Error('stopped')); return; }
    p = Math.min(1, p + 0.34); progress(p);
    if (p >= 1) resolve({ url: '/files/' + (file as { name: string }).name }); else setTimeout(tick, 40);
  };
  setTimeout(tick, 40);
});
function UploadDemo({ log }: { log: Log }) {
  const ref = useRef<Mounted<UploadQueueHandle>>(null);
  const [folded, setFolded] = useState(false);
  return <>
    <UploadQueue ref={ref} upload={fakeUpload} parallel={2} foldDelay={200} collapsed={folded}
      onChange={(items) => log('change', items.map((x) => x.status).join(','))} onDone={(items) => log('done', items.length)} />
    <button type="button" className="add" onClick={() => ref.current!.add([
      { name: 'bike-front.jpg', size: 2.4e6, type: 'image/jpeg' }, { name: 'contract.pdf', size: 8e5, type: 'application/pdf' },
      { name: 'damage.mp4', size: 1.2e7, type: 'video/mp4' }])}>add</button>
    <button type="button" className="fold" onClick={() => setFolded(true)}>fold</button>
  </>;
}

/* ---------- progress: UsageBar ---------- */
const STORAGE: UsagePart[] = [
  { id: 'photos', label: 'Bike photos', value: 1.2e9 },
  { id: 'docs', label: 'Contracts', value: 4e8 },
  { id: 'video', label: 'Videos', value: 2.2e9 },
];
function UsageDemo({ log }: { log: Log }) {
  const [parts, setParts] = useState(STORAGE);
  const ref = useRef<Mounted<UsageBarHandle>>(null);
  return <>
    <UsageBar ref={ref} title="Storage" parts={parts} total={5e9} onSelect={(p) => log('select', p.id)} />
    <button type="button" className="grow" onClick={() => setParts((ps) => ps.map((p) => (p.id === 'video' ? { ...p, value: 4.5e9 } : p)))}>more video</button>
    <button type="button" className="state" onClick={() => log('state', ref.current!.state)}>state</button>
  </>;
}

/* ---------- progress: TimeLeft ---------- */
const PICKUP = Date.UTC(2026, 11, 8, 3, 0, 0);
const RETURN = PICKUP + 10 * 60e3;
function TimeLeftDemo({ log }: { log: Log }) {
  const [end, setEnd] = useState(RETURN);
  const ref = useRef<Mounted<TimeLeftHandle>>(null);
  return <>
    <TimeLeft ref={ref} start={PICKUP} end={end} now={RETURN - 1500} size="sm" timeFormat={() => '18:00'}
      onEnd={() => log('end')} onWarn={() => log('warn')} />
    <button type="button" className="extend" onClick={() => setEnd(RETURN + 60 * 60e3)}>extend</button>
  </>;
}

/* ---------- marketplace, part 2 ---------- */
const thb = (n: number) => '฿' + n.toLocaleString('en-US');
function BookBarDemo({ log }: { log: Log }) {
  const [total, setTotal] = useState(1000);
  return <div style={{ position: 'relative', height: 130 }}>
    <button type="button" className="more" onClick={() => setTotal(1250)}>more</button>
    <BookBar price={250} dates="12–15 Dec · 4 days" total={total} below={0} fixed={false} format={thb}
      onBook={() => { log('book'); return Promise.resolve(true); }} onDates={() => log('dates')} />
  </div>;
}
const REQ_NOW = Date.UTC(2026, 11, 8, 3);
function RequestDemo({ log }: { log: Log }) {
  const [status, setStatus] = useState<BookingRequestStatus>('pending');
  return <>
    <button type="button" className="reset" onClick={() => setStatus('pending')}>reset</button>
    <BookingRequest renter={{ name: 'Anna K.', rating: 4.9, trips: 12, verified: true }} listing={{ title: 'Scooter 125cc' }}
      dates="12–15 Dec · 4 days" total={1000} earn={900} message="Could I pick it up at 9?" format={thb}
      sentAt={REQ_NOW - 3600e3} expiresAt={REQ_NOW + 3600e3} now={REQ_NOW} status={status} reasons={['Not free', 'Too short']}
      onAccept={() => { log('accept'); return true; }} onDecline={(r) => { log('decline', r); return true; }}
      onChange={(s) => { log('change', s); setStatus(s); }} />
  </>;
}
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
function TrayDemo({ log }: { log: Log }) {
  const [items, setItems] = useState<CompareItem[]>([{ id: 'a', title: 'Scooter', sub: '฿250 / day' }]);
  const tray = useRef<Mounted<CompareTrayHandle>>(null);
  return <div style={{ position: 'relative', height: 150 }}>
    <img className="pic" alt="" width={40} height={30} src={PIXEL} />
    <button type="button" className="add" onClick={() => tray.current?.add({ id: 'b', title: 'Bike', image: PIXEL }, document.querySelector('.pic'))}>add</button>
    <CompareTray ref={tray} value={items} max={2} fixed={false}
      onChange={(v) => { log('change', v.length); setItems(v); }} onCompare={(v) => log('compare', v.length)} onFull={() => log('full')} />
  </div>;
}
function SavedDemo({ log }: { log: Log }) {
  const [v, setV] = useState<SavedSearchValue | null>(null);
  const [n, setN] = useState(0);
  return <>
    <button type="button" className="news" onClick={() => setN(3)}>news</button>
    <SavedSearch filters={['Scooter', 'Chiang Mai']} value={v} newCount={n}
      onSave={(x) => { log('save', x.frequency); return Promise.resolve(); }} onChange={(x) => { log('change', x?.frequency ?? null); setV(x); }} />
  </>;
}
function OfferDemo({ log }: { log: Log }) {
  const [v, setV] = useState(225);
  const [st, setSt] = useState<OfferStatus>('draft');
  return <>
    <button type="button" className="low" onClick={() => setV(150)}>low</button>
    <button type="button" className="counter" onClick={() => setSt('countered')}>counter</button>
    <OfferBox asking={250} units={7} min={200} value={v} status={st} counter={240} format={thb}
      onChange={(a, i) => { log('change', a, i.zone); setV(a); }} onSend={(o) => { log('send', o.amount, o.total); return true; }} />
  </>;
}
function BidDemo({ log }: { log: Log }) {
  const [bid, setBid] = useState(100);
  return <>
    <button type="button" className="top" onClick={() => setBid(150)}>top</button>
    <SlotBid bids={[140, 115, 95, 80]} spots={3} views={[900, 500, 200]} value={bid} min={20} max={200} step={5} days={7} dayChoices={[3, 7]} format={thb}
      onChange={(b, i) => { log('change', b, i.rank, i.days); setBid(b); }} onSubmit={(x) => { log('submit', x.bid, x.days, x.total); return true; }} />
  </>;
}

export default [
  {
    name: 'Accordion · controlled, React content',
    render: ({ log }) => <AccControlled log={log} />,
    check: async (root, t) => {
      const btns = t.$$('.gk-acc .gk-acc__item .gk-acc__btn');
      if (btns.length !== 3 || !t.$('.gk-acc.gk-acc--lines.gk-acc--chevron')) return 'markup differs from accordion()';
      if (!t.$('.gk-acc__item[data-id="helmet"] .gk-acc__body .faq-a')) return 'content not inside the panel';
      if (!t.$('.gk-acc__item[data-id="fuel"] .gk-acc__title .faq-t')) return 'React title not inside the heading';
      if (exp(btns[0]) !== 'true' || exp(btns[1]) !== 'false') return 'value not applied';
      const acc = t.$('.gk-acc');
      await t.click(btns[1]); await t.sleep(80);
      if (t.$('output')!.textContent !== 'fuel' || JSON.stringify(t.logged.at(-1)?.[0]) !== '["fuel"]') return `click: onChange gave ${JSON.stringify(t.logged)}`;
      await t.click('.go-deposit'); await t.sleep(80);
      if (exp(btns[2]) !== 'true' || exp(btns[1]) !== 'false') return 'value change not applied';
      if (t.$('.gk-acc') !== acc) return 'remounted';
      if (t.logged.length !== 1) return 'a value change from props called onChange';
      await t.click('.close-ref'); await t.sleep(80);
      if (exp(btns[2]) !== 'false') return 'ref.closeAll() did nothing';
    },
  },
  {
    name: 'Accordion · uncontrolled cards',
    render: () => <Accordion look="cards" marker="plus" multiple defaultValue={['fuel']} items={FAQ} />,
    check: async (root, t) => {
      if (!t.$('.gk-acc.gk-acc--cards.gk-acc--plus')) return 'look / marker not applied';
      const b = t.$$('.gk-acc__btn');
      if (exp(b[1]) !== 'true') return 'defaultValue ignored';
      await t.click(b[0]); await t.sleep(60);
      if (exp(b[0]) !== 'true' || exp(b[1]) !== 'true') return 'multiple: both should be open';
    },
  },
  {
    name: 'Carousel · slides as children',
    render: ({ log }) => <CarouselDemo log={log} />,
    check: async (root, t) => {
      const slides = t.$$('.gk-cr .gk-cr__track > .gk-cr__slide');
      if (slides.length !== 3 || !slides[1].querySelector('.bike-slide')) return 'children are not the slides';
      if (t.$$('.gk-cr__dot').length !== 3) return 'no dots';
      const track = t.$('.gk-cr__track');
      await t.click('.gk-cr__arrow--next'); await t.sleep(60);
      if (t.$('output')!.textContent !== '1' || t.logged[0]?.[0] !== 1) return 'next did not call onChange(1)';
      await t.click('.go2'); await t.sleep(60);
      if (!t.$$('.gk-cr__dot')[2].classList.contains('gk-is-on')) return 'value change not applied';
      if (t.$('.gk-cr__track') !== track) return 'remounted';
      if (t.logged.length !== 1) return 'prop change echoed onChange';
    },
  },
  {
    name: 'BeforeAfter',
    render: ({ log }) => <BeforeAfter defaultValue={30} ratio="16/9" onChange={(v) => log(v)}
      before={<div className="old" style={{ background: '#999', height: '100%' }}>old</div>} after={<div className="new" style={{ background: '#5b4cf0', height: '100%' }}>new</div>} />,
    check: async (root, t) => {
      if (!t.$('.gk-ba .gk-ba__before .old') || !t.$('.gk-ba .gk-ba__after .new')) return 'sides not drawn by React';
      const hd = t.$('.gk-ba__handle[role="slider"]')!;
      if (hd.getAttribute('aria-valuenow') !== '30') return 'defaultValue ignored';
      await t.key(hd, 'End'); await t.sleep(450);
      if (hd.getAttribute('aria-valuenow') !== '100' || t.logged.at(-1)?.[0] !== 100) return 'End key did not move it';
    },
  },
  {
    name: 'Tree',
    render: ({ log }) => <Tree label="Fleet" defaultValue="click" onSelect={(ids) => log(ids)}
      items={[{ id: 'scooters', label: 'Scooters', open: true, children: [{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }] }, { id: 'cars', label: 'Cars', children: [] }]} />,
    check: async (root, t) => {
      if (!t.$('.gk-tv ul.gk-tv__list[role="tree"]')) return 'markup differs from tree()';
      const rows = t.$$('.gk-tv [role="treeitem"]');
      if (rows.length < 3) return `expected items, got ${rows.length}`;
      const item = (txt: string) => t.$$('.gk-tv__lb').find((l) => l.textContent === txt)!.closest('[role="treeitem"]')!;
      const nmax = item('Yamaha NMAX');
      if (item('Honda Click').getAttribute('aria-selected') !== 'true') return 'defaultValue not selected';
      await t.click(nmax.querySelector('.gk-tv__row') as HTMLElement); await t.sleep(60);
      if (JSON.stringify(t.logged.at(-1)?.[0]) !== '["nmax"]') return `onSelect gave ${JSON.stringify(t.logged)}`;
    },
  },
  {
    name: 'DataGrid',
    render: ({ log }) => <DataGrid pageSize={0} search={false} onChange={(r, k, v) => log(r.id, k, v)}
      columns={[{ key: 'plate', label: 'Plate' }, { key: 'rate', label: 'Rate / day', type: 'number', align: 'right' }, { key: 'ok', label: 'Ready', type: 'bool', edit: true }]}
      rows={[{ id: 'a', plate: 'กข 1234', rate: 250, ok: false }, { id: 'b', plate: 'ขค 5678', rate: 300, ok: true }]} />,
    check: async (root, t) => {
      if (!t.$('.gk-gd table.gk-gd__table tbody tr[data-id="a"]')) return 'markup differs from grid()';
      if (t.$$('tbody tr[data-id]').length !== 2) return 'rows missing';
      await t.click('tr[data-id="a"] .gk-check[data-bool]'); await t.sleep(60);
      if (JSON.stringify(t.logged[0]) !== '["a","ok",true]') return `onChange gave ${JSON.stringify(t.logged)}`;
      await t.click('th[data-key="rate"] .gk-gd__sort'); await t.sleep(60);
      if (t.$('th[data-key="rate"]')!.getAttribute('aria-sort') !== 'ascending') return 'sort did not work';
    },
  },
  {
    name: 'DataGrid · rows update in place',
    render: () => {
      function D() {
        const [rows, setRows] = useState([{ id: 'a', plate: 'A 1' }]);
        return <><DataGrid search={false} columns={[{ key: 'plate', label: 'Plate' }]} rows={rows} />
          <button type="button" className="more" onClick={() => setRows((r) => [...r, { id: 'b', plate: 'B 2' }])}>more</button></>;
      }
      return <D />;
    },
    check: async (root, t) => {
      const table = t.$('table');
      await t.click('.more'); await t.sleep(80);
      if (t.$$('tbody tr[data-id]').length !== 2) return 'new rows not shown';
      if (t.$('table') !== table) return 'remounted';
    },
  },
  {
    name: 'VirtualList · React rows',
    render: ({ log }) => <ListDemo log={log} />,
    check: async (root, t) => {
      const vp = t.$('.gk-vl .gk-vl__vp[role="listbox"]');
      if (!vp) return 'markup differs from virtualList()';
      const n = t.$$('.gk-vl__row').length;
      if (n < 5 || n > 30) return `expected only visible rows, got ${n}`;
      if (!t.$('.gk-vl__row .rider')) return 'renderItem not drawn';
      if (t.$('.gk-vl__row[data-i="2"]')!.getAttribute('aria-selected') !== 'true') return 'value not picked';
      await t.click('.gk-vl__row[data-i="0"]'); await t.sleep(60);
      if (t.logged.at(-1)?.[0] !== 1) return `onSelect gave ${JSON.stringify(t.logged)}`;
      await t.click('.pick5'); await t.sleep(60);
      if (t.$('.gk-vl__row[data-i="4"]')!.getAttribute('aria-selected') !== 'true') return 'value change not applied';
      vp.scrollTop = 4000; vp.dispatchEvent(new Event('scroll')); await t.sleep(120);
      const first = t.$('.gk-vl__row:not([style*="opacity: 0"]) .rider');
      if (!t.$$('.gk-vl__row .rider').some((x) => /Rider 1\d\d/.test(x.textContent || ''))) return `scrolled rows not drawn (${first?.textContent})`;
      await t.click('.few'); await t.sleep(80);
      if (t.$$('.gk-vl__row').length !== 3 || t.$('.gk-vl') !== vp.parentElement) return 'items update not in place';
    },
  },
  {
    name: 'VirtualList · itemKey',
    render: () => <KeyedListDemo />,
    check: async (root, t) => {
      if (t.$('.gk-vl__row[data-i="2"]')?.getAttribute('aria-selected') !== 'true') return 'itemKey not used for value';
      await t.click('.pick-r5'); await t.sleep(60);
      if (t.$('.gk-vl__row[data-i="4"]')?.getAttribute('aria-selected') !== 'true') return 'itemKey not used when value changes';
    },
  },
  {
    name: 'VirtualList · auto height, string render',
    render: () => <VirtualList items={50} rowHeight="auto" height={200} render={(i: number) => `Row ${i + 1}`} />,
    check: (root, t) => (t.$('.gk-vl.gk-vl--auto .gk-vl__row')?.textContent === 'Row 1' ? '' : 'string render not drawn'),
  },
  {
    name: 'Timeline',
    render: () => <TimelineDemo />,
    check: async (root, t) => {
      if (!t.$('.gk-tl')) return 'markup differs from timeline()';
      if (!t.$('.gk-tl')!.textContent!.includes('Fleet') || t.$('[title="Fleet"]')) return 'title should be the timeline heading, not a tooltip';
      const bars = () => t.$$('.gk-tl__bar');
      if (bars().length !== 1) return `expected 1 bar, got ${bars().length}`;
      const tl = t.$('.gk-tl');
      await t.click('.add-b'); await t.sleep(80);
      if (bars().length !== 2) return 'added booking not drawn';
      if (t.$('.gk-tl') !== tl) return 'remounted';
    },
  },
  {
    name: 'Calendar',
    render: ({ log }) => <CalendarDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.gk-cal [role="grid"]')) return 'markup differs from calendar()';
      if (!t.$('.gk-cal')!.textContent!.includes('Pick-up: Click')) return 'event not shown';
      const cal = t.$('.gk-cal');
      await t.click('.add-ev'); await t.sleep(80);
      if (!t.$('.gk-cal')!.textContent!.includes('Return: NMAX')) return 'new event not shown';
      if (t.$('.gk-cal') !== cal) return 'remounted';
      await t.click('.d20'); await t.sleep(80);
      if (t.$('.gk-cal') !== cal) return 'remounted on value';
      const sel = t.$('.gk-cal [aria-selected="true"]');
      if (!sel || !/20/.test(sel.textContent || '')) return 'value change not selected';
    },
  },
  {
    name: 'Swipe actions',
    render: ({ log }) => <SwipeDemo log={log} />,
    check: async (root, t) => {
      const rows = t.$$('.gk-swp');
      if (rows.length !== 2 || !t.$('.gk-swp[data-id="b1"] > .gk-swp__main[tabindex="0"] .row-body')) return 'markup differs from swipeItem()';
      if (t.$$('.gk-swp[data-id="b1"] .gk-swp__acts--end .gk-swp__act').map((b) => b.dataset.act).join() !== 'flag,delete') return 'end actions not reversed like swipeItem()';
      const main = t.$('.gk-swp[data-id="b1"] .gk-swp__main')!;
      await t.key(main, 'ArrowLeft'); await t.sleep(500);
      if (!rows[0].classList.contains('gk-is-open')) return 'ArrowLeft did not open the row';
      await t.click(t.$('.gk-swp[data-id="b1"] [data-act="delete"]')); await t.sleep(900);
      if (JSON.stringify(t.logged[0]) !== '["delete","b1"]') return `onAction gave ${JSON.stringify(t.logged)}`;
      if (!rows[0].hidden) return 'removed row should be hidden';
      await t.click('.gk-swp[data-id="b2"] .drop-row'); await t.sleep(60);
      if (t.$$('.gk-swp').length !== 1) return 'React could not drop a row';
    },
  },
  {
    name: 'Kanban · React cards, in-place updates',
    render: ({ log }) => <KanbanDemo log={log} />,
    check: async (root, t) => {
      if (t.$$('.gk-kb .gk-kb__col').length !== 3) return 'markup differs from kanban()';
      if (t.$$('.gk-kb__card .task').length !== 3) return 'renderCard not drawn in the cards';
      const board = t.$('.gk-kb');
      const t1 = t.$('.gk-kb__card[data-id="t1"]');
      await t.click(t1); await t.sleep(60);
      if (JSON.stringify(t.logged[0]) !== '["open","t1"]') return `onOpen gave ${JSON.stringify(t.logged)}`;
      await t.click('.add'); await t.sleep(500);
      if (!t.$('.gk-kb__col[data-col="done"] .gk-kb__card[data-id="t4"] .task')) return 'added card not drawn';
      await t.click('.mv'); await t.sleep(500);
      if (!t.$('.gk-kb__col[data-col="done"] .gk-kb__card[data-id="t1"] .task')) return 'moved card not in its new column';
      if (t.$('.gk-kb__card[data-id="t1"]') !== t1) return 'moved card was drawn again instead of moved';
      await t.click('.ren'); await t.sleep(100);
      if (t.$('.gk-kb__card[data-id="t2"] .task')?.textContent !== 'Tyres done') return 'card content not updated';
      if (t.$('.gk-kb') !== board) return 'remounted';
    },
  },
  {
    name: 'Kanban · built-in card',
    render: () => <Kanban columns={COLS} cards={[{ id: 'x', column: 'doing', title: 'Oil change', text: 'Click #12', tags: ['Service'] }]} />,
    check: (root, t) => (t.$('.gk-kb__card .gk-kb__title')?.textContent === 'Oil change' ? '' : 'built-in card not drawn'),
  },
  {
    name: 'Notifications',
    render: ({ log }) => <NotesDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.gk-nf .gk-nf__groups')) return 'markup differs from notifications()';
      const nf = t.$('.gk-nf');
      if (!nf!.textContent!.includes('New booking')) return 'items not shown';
      await t.click('.push'); await t.sleep(600);
      if (!t.$('.gk-nf')!.textContent!.includes('฿1,200 received')) return 'new item not added';
      await t.click('.drop'); await t.sleep(700);
      if (t.$('.gk-nf')!.textContent!.includes('NMAX is 2 hours late')) return 'removed item still there';
      if (t.$('.gk-nf') !== nf) return 'remounted';
    },
  },
  {
    name: 'Activity',
    render: () => <ActivityDemo />,
    check: async (root, t) => {
      if (!t.$('.gk-act ol.gk-act__list')) return 'markup differs from activity()';
      const ol = t.$('.gk-act__list');
      await t.click('.more'); await t.sleep(600);
      if (!t.$('.gk-act')!.textContent!.includes('took the NMAX out')) return 'new event not added';
      if (t.$('.gk-act__list') !== ol) return 'remounted';
    },
  },
  {
    name: 'Pagination · controlled',
    render: ({ log }) => <PagerDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('nav.gk-pgn .gk-pgn__nums .gk-pgn__list')) return 'markup differs from pagination()';
      const nav = t.$('nav.gk-pgn');
      await t.click('.gk-pgn__next'); await t.sleep(60);
      if (t.$('output')!.textContent !== '2' || t.logged[0]?.[0] !== 2) return 'next did not call onChange(2)';
      await t.click('.p5'); await t.sleep(60);
      if (t.$('.gk-pgn__num[aria-current="page"]')?.textContent !== '5') return 'value change not applied';
      if (t.logged.length !== 1) return 'prop change echoed onChange';
      await t.click('.shrink'); await t.sleep(60);
      if (t.$('output')!.textContent !== '3') return 'shrinking total did not report the clamped page';
      if (t.$('nav.gk-pgn') !== nav) return 'remounted';
    },
  },
  {
    name: 'Breadcrumbs',
    render: ({ log }) => <CrumbsDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('nav.gk-bc ol.gk-bc__list')) return 'markup differs from breadcrumbs()';
      const nav = t.$('nav.gk-bc');
      await t.click('.deeper'); await t.sleep(80);
      if (t.$('.gk-bc__cur')?.textContent !== 'Honda Click') return 'items change not applied';
      if (t.$('nav.gk-bc') !== nav) return 'remounted';
      await t.click('button.gk-bc__crumb'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'Fleet') return `onNavigate gave ${JSON.stringify(t.logged)}`;
    },
  },
  {
    name: 'Navbar',
    render: ({ log }) => <NavDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('header > .gk-nbar.gk-nbar--row')) return 'markup differs from navbar()';
      const bar = t.$('.gk-nbar');
      await t.click('.go'); await t.sleep(80);
      if (t.$('.gk-nbar__links [aria-current]')?.getAttribute('data-id') !== 'find') return 'current change not applied';
      if (t.$('.gk-nbar') !== bar) return 'current change redrew the bar';
      await t.click('.bump'); await t.sleep(80);
      if (t.$('[data-count="bookings"]')?.textContent !== '5') return 'count change not applied';
      if (t.$('.gk-nbar') !== bar) return 'count change redrew the bar';
      await t.click('.gk-nbar__me'); await t.sleep(60);
      if (t.$('.gk-nbar__menu')?.hidden !== false) return 'account menu did not open';
      await t.click('.gk-nbar__menu [data-id="out"]'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'out') return `onNavigate gave ${JSON.stringify(t.logged)}`;
    },
  },
  {
    name: 'Skeleton',
    render: () => <SkeletonDemo />,
    check: async (root, t) => {
      if (!t.$('.gk-sk.gk-sk--list .gk-sk__ph .gk-sk__item')) return 'placeholders missing';
      if (!t.$('.gk-sk__real .riders')) return 'children not inside the content box';
      if (t.$('.gk-sk__real')!.hidden !== true) return 'content should wait while loading';
      await t.click('.done'); await t.sleep(900);
      if (t.$('.gk-sk__real')!.hidden || !t.$('.gk-sk__ph')!.hidden) return 'loading=false did not reveal';
      await t.click('.done'); await t.sleep(600);
      if (t.$('.gk-sk__ph')!.hidden) return 'loading=true did not bring placeholders back';
    },
  },
  {
    name: 'Alert',
    render: ({ log }) => <AlertDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.gk-al.gk-al--soft.gk-al--bad .gk-al__body .msg b')) return 'message not inside the alert';
      const al = t.$('.gk-al');
      await t.click('.gk-al__act'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'retry') return 'action did not run';
      await t.click('.gk-tone'); await t.sleep(700);
      if (!t.$('.gk-al.gk-al--good') || t.$('.gk-al__title')!.textContent !== 'Saved') return 'tone / title not updated';
      if (t.$('.gk-al') !== al || !t.$('.gk-al__body .msg')) return 'remounted or lost the message';
      await t.click('.gk-al__x'); await t.sleep(700);
      if (t.$('.gk-al') || t.logged.at(-1)?.[0] !== 'closed') return 'did not close';
      await t.click('.reopen'); await t.sleep(700);
      if (!t.$('.gk-al .gk-al__body .msg')) return 'open=true did not bring it back with its message';
    },
  },
  {
    name: 'Chat · messages, send and typing',
    render: ({ log }) => <LiveChat log={log} />,
    check: async (root, t) => {
      if (t.$$('.gk-chat__row').length !== 2) return 'rows: ' + t.$$('.gk-chat__row').length;
      if (!t.$('.gk-chat__row.gk-is-me') || !t.$('.gk-chat__log')) return 'markup wrong';
      const inp = t.$<HTMLTextAreaElement>('.gk-chat__input')!;
      inp.focus(); setField(inp, 'On my way'); await t.click('.gk-chat__send'); await t.sleep(500);
      if (t.logged[0]?.[0] !== 'On my way') return 'onSend: ' + JSON.stringify(t.logged);
      if (t.$$('.gk-chat__row').length !== 3 || inp.value !== '') return 'sent message not added / box not cleared';
      await t.click('.reply'); await t.sleep(400);
      if (!/Great, see you soon/.test(t.$('.gk-chat__log')!.textContent || '')) return 'new prop message not shown';
      await t.click('.typing'); await t.sleep(500);
      const ty = t.$('.gk-chat__typing > div');
      if (!ty || ty.hidden) return 'typing did not show';
    },
  },
  {
    name: 'Countdown · ends',
    render: ({ log }) => <SoonCountdown log={log} />,
    check: async (root, t) => {
      const cd = t.$('.mine > .gk-cd')!;
      if (!cd || cd.getAttribute('role') !== 'timer') return 'no timer';
      if (!t.$('.gk-cd__unit')) return 'no units';
      await t.sleep(2600);
      if (!cd.classList.contains('gk-is-ended')) return 'not ended';
      if (t.logged.filter((x) => x[0] === 'end').length !== 1) return 'onEnd: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'CompareTable · controlled',
    render: ({ log }) => <ControlledCompare log={log} />,
    check: async (root, t) => {
      if (!t.$('table.gk-cmp__table') || t.$$('th.gk-cmp__plan').length !== 3) return 'table markup wrong';
      if (!t.$('th.gk-cmp__plan.gk-is-featured[data-plan="plus"]')) return 'highlight missing';
      if (t.$$('.gk-cmp__tick').length !== 3) return 'ticks: ' + t.$$('.gk-cmp__tick').length;
      await t.click('.gk-cmp__cta[data-plan="pro"]'); await t.sleep(400);
      if (t.$('.gk-cmp__cta[data-plan="pro"]')!.getAttribute('aria-pressed') !== 'true' || t.$('output')!.textContent !== 'pro') return 'choosing did not reach state';
      await t.click('.server'); await t.sleep(300);
      if (t.$('.gk-cmp__cta[data-plan="basic"]')!.getAttribute('aria-pressed') !== 'true') return 'value prop did not choose';
      if (t.logged.length !== 1) return 'onSelect fired for a prop change';
    },
  },
  {
    name: 'Checklist · controlled',
    render: ({ log }) => <ChecklistControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="Checklist"] > *');
      if (!box || t.$$('.gk-cl__item').length !== 3) return 'markup differs from checklist()';
      if (t.$('.gk-cl__title')?.textContent !== 'Before handover') return 'title not used: ' + t.$('.gk-cl__title')?.textContent;
      if (root.querySelector('[data-gecko="Checklist"] [title="Before handover"]')) return 'title landed on the element as a tooltip';
      await t.click('.gk-cl__item[data-id="fuel"] .gk-cl__check'); await t.sleep(400);
      if (t.$('output')!.textContent !== 'xxo' || t.logged[0]?.[0] !== 2) return 'tick did not reach state: ' + JSON.stringify(t.logged);
      const n = t.logged.length;
      await t.click('.server'); await t.sleep(500);
      if (t.$('.gk-cl__item[data-id="helmet"] .gk-cl__check')!.getAttribute('aria-checked') !== 'true') return 'a new value was not applied';
      if (t.$('[data-gecko="Checklist"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onChange';
      const inp = t.$<HTMLInputElement>('.gk-cl__input')!;
      setField(inp, 'Show the fuel gauge'); inp.form!.requestSubmit(); await t.sleep(500);
      if (t.$$('.gk-cl__item').length !== 4 || t.logged.at(-1)?.[1] !== 4) return 'adding an item did not reach state: ' + JSON.stringify(t.logged.at(-1));
    },
  },
  {
    name: 'Gantt · controlled',
    render: ({ log }) => <GanttControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="Gantt"] > *');
      if (!box || t.$$('.gk-gt__bar').length !== 3 || !t.$('.gk-gt__bar--ms')) return 'markup differs from gantt()';
      const bar = t.$<HTMLElement>('.gk-gt__bar[data-id="design"]')!;
      bar.focus(); await t.key(bar, 'ArrowRight'); await t.sleep(500);
      if (t.logged[0]?.[0] !== 'design' || t.logged[0]?.[1] !== '2027-03-05') return 'arrow key did not move the bar: ' + JSON.stringify(t.logged);
      if (!/design:2027-03-05/.test(t.$('output')!.textContent || '')) return 'move did not reach state';
      const n = t.logged.length, left = t.$<HTMLElement>('.gk-gt__bar[data-id="brief"]')!.offsetLeft;
      await t.click('.server'); await t.sleep(700);
      if (t.$<HTMLElement>('.gk-gt__bar[data-id="brief"]')!.offsetLeft >= left) return 'a new value did not move the bar';
      if (t.$('[data-gecko="Gantt"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onChange';
    },
  },
  {
    name: 'PriceSummary · units and extras',
    render: ({ log }) => <PriceDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="PriceSummary"] > *');
      if (!box || !t.$('.gk-ps .gk-ps__total')) return 'markup differs from priceSummary()';
      if (t.$('.gk-ps__head b')?.textContent !== 'Your trip') return 'title not used';
      await t.click('.read-total'); await t.sleep(30);
      if (t.logged[0]?.[1] !== 720) return 'total for 2 days + helmet: ' + JSON.stringify(t.logged[0]);
      await t.click('.more-days'); await t.sleep(300);
      await t.click('.read-total'); await t.sleep(30);
      if (t.logged.at(-1)?.[1] !== 1080) return 'units change not applied: ' + JSON.stringify(t.logged.at(-1));
      if (t.$('[data-gecko="PriceSummary"] > *') !== box) return 'remounted on a units change';
      await t.click('.gk-ps__tick[data-extra="ins"]'); await t.sleep(300);
      const ch = t.logged.find((x) => x[0] === 'change');
      if (!ch || ch[1] !== 1230) return 'ticking an extra: ' + JSON.stringify(t.logged);
      await t.sleep(900);
      if (!/1,230/.test(t.$('.gk-ps__tamt')!.textContent || '')) return 'total text: ' + t.$('.gk-ps__tamt')!.textContent;
    },
  },
  {
    name: 'ReviewSummary · filter',
    render: ({ log }) => <ReviewsControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="ReviewSummary"] > *');
      if (!box || t.$$('.gk-rvs__bar').length !== 5) return 'markup differs from reviewSummary()';
      if (!t.$<HTMLButtonElement>('.gk-rvs__bar[data-s="1"]')!.disabled) return 'an empty bar should be disabled';
      await t.click('.gk-rvs__bar[data-s="4"]'); await t.sleep(300);
      if (t.logged[0]?.[0] !== 4 || t.$('output')!.textContent !== '4') return 'tapping a bar did not reach state: ' + JSON.stringify(t.logged);
      if (t.$('.gk-rvs__bar[data-s="4"]')!.getAttribute('aria-pressed') !== 'true') return 'bar not lit';
      const n = t.logged.length;
      await t.click('.server'); await t.sleep(300);
      if (t.$('.gk-rvs__bar[data-s="5"]')!.getAttribute('aria-pressed') !== 'true') return 'a new value was not applied';
      if (t.$('[data-gecko="ReviewSummary"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onFilter';
    },
  },
  {
    name: 'ListingCard · save, promote, photos',
    render: ({ log }) => <ListingDemo log={log} />,
    check: async (root, t) => {
      const card = t.$('article.gk-lst.gk-lst--grid.mine[data-id="click-125"]');
      if (!card || !t.$('.gk-lst__save') || t.$$('.gk-lst__slide').length !== 3) return 'markup differs from listingCard()';
      if (!/฿320/.test(t.$('.gk-lst__price')!.textContent || '')) return 'price not formatted';
      await t.click('.gk-lst__save'); await t.sleep(300);
      if (t.logged[0]?.[0] !== 'save' || t.logged[0]?.[1] !== true || t.logged[0]?.[2] !== 'click-125') return 'onSave: ' + JSON.stringify(t.logged);
      if (t.$('output')!.textContent !== 'true' || t.$('.gk-lst__save')!.getAttribute('aria-pressed') !== 'true') return 'saved did not reach state';
      await t.click('.unsave'); await t.sleep(300);
      if (t.$('.gk-lst__save')!.getAttribute('aria-pressed') !== 'false') return 'saved={false} did not empty the heart';
      await t.click('.promote'); await t.sleep(300);
      if (!t.$('.gk-lst__promo') || !card.classList.contains('gk-lst--promoted')) return 'promoted did not add the tag';
      await t.click('.next'); await t.sleep(600);
      if (!t.logged.some((x) => x[0] === 'photo' && x[1] === 1)) return 'next() did not report the photo: ' + JSON.stringify(t.logged);
      await t.click('.gk-lst__link'); await t.sleep(50);
      if (!t.logged.some((x) => x[0] === 'open' && x[1] === 'click-125')) return 'onOpen: ' + JSON.stringify(t.logged);
      if (t.$('article.gk-lst') !== card) return 'the card was drawn again';
      if (t.logged.filter((x) => x[0] === 'save').length !== 1) return 'a prop change called onSave';
    },
  },
  {
    name: 'ListingGrid · load more and new items',
    render: ({ log }) => <GridDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="ListingGrid"] > *');
      if (!box || t.$$('.gk-lgrid .gk-lst').length !== 3) return 'cards: ' + t.$$('.gk-lst').length;
      const more = t.$<HTMLButtonElement>('.gk-lgrid__more')!;
      if (!more || more.hidden) return 'no Load more button with auto={false}';
      await t.click(more); await t.sleep(700);
      if (t.$$('.gk-lgrid .gk-lst').length !== 4 || !t.logged.some((x) => x[0] === 'load' && x[1] === 2)) return 'Load more: ' + JSON.stringify(t.logged);
      await t.click('.gk-lst[data-id="b"] .gk-lst__link'); await t.sleep(50);
      if (!t.logged.some((x) => x[0] === 'open' && x[1] === 'b')) return 'onOpen: ' + JSON.stringify(t.logged);
      await t.click('.search'); await t.sleep(700);
      if (t.$$('.gk-lgrid .gk-lst').length !== 1 || !t.$('.gk-lst[data-id="b"]')) return 'new items did not start it again: ' + t.$$('.gk-lst').length;
      if (t.$('[data-gecko="ListingGrid"] > *') !== box) return 'remounted on new items';
    },
  },
  {
    name: 'SellerBadge · card, follow and contact',
    render: ({ log }) => <SellerDemo log={log} />,
    check: async (root, t) => {
      const b = t.$('.gk-slr.gk-slr--card.mine');
      if (!b || !t.$('.gk-slr__ok') || !t.$('.gk-slr__lvl--top') || !t.$('.gk-slr__follow')) return 'markup differs from sellerBadge()';
      await t.sleep(1400);
      if (t.$$('.gk-slr__n')[0]?.textContent !== '4.9') return 'numbers did not settle: ' + t.$$('.gk-slr__n')[0]?.textContent;
      await t.click('.gk-slr__follow'); await t.sleep(300);
      if (t.logged[0]?.[0] !== 'follow' || t.logged[0]?.[1] !== true || t.$('output')!.textContent !== 'true') return 'onFollow: ' + JSON.stringify(t.logged);
      await t.click('.server'); await t.sleep(300);
      if (t.$('.gk-slr__follow')!.getAttribute('aria-pressed') !== 'false') return 'following={false} did not empty the heart';
      await t.click('.gk-slr__act[data-act="contact"]'); await t.sleep(50);
      if (t.logged.at(-1)?.[0] !== 'contact') return 'onContact: ' + JSON.stringify(t.logged);
      if (t.$('.gk-slr') !== b) return 'the badge was drawn again';
      if (t.logged.filter((x) => x[0] === 'follow').length !== 1) return 'a prop change called onFollow';
    },
  },
  {
    name: 'AdSlot · load, impression and click',
    render: ({ log }) => <AdSlotDemo log={log} />,
    check: async (root, t) => {
      await t.sleep(400);
      const ad = t.$('.gk-ad.gk-ad--rectangle');
      if (!ad || !ad.classList.contains('gk-is-shown') || !t.$('.gk-ad__link b')) return 'ad not shown';
      if (t.logged[0]?.[0] !== 'load' || t.logged[0]?.[1] !== 'rectangle') return 'onLoad: ' + JSON.stringify(t.logged);
      await t.sleep(1300);
      if (!t.logged.some((x) => x[0] === 'seen')) return 'no impression after a second in view';
      const stop = (e: Event) => e.preventDefault();
      document.addEventListener('click', stop, true);
      try { await t.click('.gk-ad__link'); } finally { document.removeEventListener('click', stop, true); }
      if (!t.logged.some((x) => x[0] === 'click' && x[1] === '#helmets')) return 'onClick: ' + JSON.stringify(t.logged);
      const box = t.$('[data-gecko="AdSlot"] > *');
      await t.click('.smaller'); await t.sleep(600);
      if (!t.$('.gk-ad.gk-ad--mobile-banner')) return 'a new size did not redraw the slot';
      if (t.$('[data-gecko="AdSlot"] > *') !== box) return 'remounted on a size change';
    },
  },
  {
    name: 'Tracker · controlled stages',
    render: ({ log }) => <TrackerDemo log={log} />,
    check: async (root, t) => {
      const trk = t.$('.trk-host > .gk-trk');
      if (!trk || t.$$('.gk-trk__stage').length !== 4) return 'tracker not drawn: ' + t.$$('.gk-trk__stage').length;
      const st = () => t.$$('.gk-trk__stage');
      if (!st()[1].classList.contains('gk-is-now') || st()[1].getAttribute('aria-current') !== 'step') return 'value="out" is not the current stage';
      if (!st()[0].classList.contains('gk-is-done') || !st()[1].classList.contains('gk-is-warn')) return 'done / warn stages wrong';
      await t.click('.next'); await t.sleep(900);
      if (t.logged[0]?.[0] !== 'change' || t.logged[0]?.[1] !== 'use' || t.$('output')!.textContent !== 'use') return 'next() → onChange: ' + JSON.stringify(t.logged);
      if (!st()[2].classList.contains('gk-is-now')) return 'did not move to "In use"';
      await t.click('.returned'); await t.sleep(1000);
      if (!st()[3].classList.contains('gk-is-done') || st()[3].getAttribute('aria-current') !== 'step' || !trk.classList.contains('gk-is-finished')) return 'value="back" did not finish it';
      if (t.logged.length !== 1) return 'a prop change called onChange: ' + JSON.stringify(t.logged);
      if (t.$('.gk-trk') !== trk) return 'the tracker was drawn again';
    },
  },
  {
    name: 'SegProgress · jump, keys and controlled step',
    render: ({ log }) => <SegDemo log={log} />,
    check: async (root, t) => {
      const track = t.$('.gk-sgp__track');
      if (!track || t.$$('.gk-sgp__seg').length !== 4 || t.$$('.gk-sgp__hit').length !== 4) return 'bars not drawn';
      if (track.getAttribute('aria-valuetext') !== 'Step 2 of 4: Dates') return 'value={1}: ' + track.getAttribute('aria-valuetext');
      await t.click(t.$$('.gk-sgp__hit')[2]); await t.sleep(100);
      if (t.logged[0]?.[1] !== 2 || t.$('output')!.textContent !== '2') return 'tap → onChange: ' + JSON.stringify(t.logged);
      if (track.getAttribute('aria-valuetext') !== 'Step 3 of 4: Extras') return 'tap did not move: ' + track.getAttribute('aria-valuetext');
      await t.key('.gk-sgp__hits', 'ArrowRight'); await t.sleep(100);
      if (t.logged[1]?.[1] !== 3 || t.$('output')!.textContent !== '3') return 'ArrowRight → onChange: ' + JSON.stringify(t.logged);
      await t.click('.first'); await t.sleep(400);
      if (track.getAttribute('aria-valuetext') !== 'Step 1 of 4: Bike' || !t.$$('.gk-sgp__seg')[0].classList.contains('gk-is-now')) return 'value={0} did not go back';
      if (t.logged.length !== 2) return 'a prop change called onChange: ' + JSON.stringify(t.logged);
      if (t.$('.gk-sgp__track') !== track) return 'the bars were drawn again';
    },
  },
  {
    name: 'SegProgress · timed story with playing',
    render: ({ log }) => <StoryDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.gk-sgp.gk-sgp--media.gk-sgp--inline .gk-sgp__toggle')) return 'no media look / pause button';
      await t.sleep(400);
      if (t.logged.length || t.$('.gk-sgp__track')!.getAttribute('aria-valuenow') !== '0') return 'playing={false} still played: ' + JSON.stringify(t.logged);
      await t.click('.play'); await t.sleep(1200);
      const steps = t.logged.filter((x) => x[0] === 'step').map((x) => x[1]).join(',');
      if (steps !== '1,2' || !t.logged.some((x) => x[0] === 'end')) return 'playing={true}: ' + JSON.stringify(t.logged);
      if (t.$('.gk-sgp__track')!.getAttribute('aria-valuenow') !== '100') return 'not full at the end';
    },
  },
  {
    name: 'Completeness · pick, fill and fold',
    render: ({ log }) => <CompletenessDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('.gk-cpl');
      if (!box || t.$$('.gk-cpl__row').length !== 3 || t.$('.gk-cpl__title')!.textContent !== 'Rider profile') return 'card not drawn';
      await t.sleep(700);
      if (t.$('.gk-cpl__ring')!.getAttribute('aria-valuenow') !== '20') return 'start percent: ' + t.$('.gk-cpl__ring')!.getAttribute('aria-valuenow');
      await t.click('button.gk-cpl__go[data-id="photo"]'); await t.sleep(700);
      if (t.logged[0]?.[0] !== 'pick' || t.logged[0]?.[1] !== 'photo') return 'onPick: ' + JSON.stringify(t.logged);
      if (!t.$('.gk-cpl__row[data-id="photo"]')!.classList.contains('gk-is-done') || t.$('.gk-cpl__ring')!.getAttribute('aria-valuenow') !== '50') return 'value did not tick the row: ' + t.$('.gk-cpl__ring')!.getAttribute('aria-valuenow');
      await t.click('.gk-cpl__hint'); await t.sleep(300);
      if (t.logged[1]?.[1] !== 'id' || !t.logged.some((x) => x[0] === 'complete' && x[1] === 100)) return 'hint → last item → onComplete: ' + JSON.stringify(t.logged);
      await t.sleep(1300);
      if (!box.classList.contains('gk-is-folded') || !box.classList.contains('gk-is-complete')) return 'did not fold at 100%';
      if (t.$('.gk-cpl') !== box) return 'the card was drawn again';
    },
  },
  {
    name: 'GoalBar · count, milestones and format',
    render: ({ log }) => <GoalDemo log={log} />,
    check: async (root, t) => {
      await t.sleep(1100);
      const amt = () => t.$('.gk-goal__amt')!.textContent;
      if (!t.$('.gk-goal.gk-goal--goal') || amt() !== '฿42,000' || t.$$('.gk-goal__pin').length !== 3) return 'goal bar: ' + amt();
      if (!/Silver/.test(t.$('.gk-goal__labels')!.textContent || '') || t.$$('.gk-goal__pin.gk-is-lit').length !== 2) return 'milestones not lit';
      if (t.logged.length) return 'callbacks on the first count-up: ' + JSON.stringify(t.logged);
      const goal = t.$('.gk-goal');
      await t.click('.again'); await t.sleep(100);
      if (t.$('.gk-goal') !== goal) return 'a new format function with the same text drew it again';
      await t.click('.sell'); await t.sleep(1100);
      if (amt() !== '฿61,000' || !goal!.classList.contains('gk-is-good')) return 'value={61000}: ' + amt();
      if (!t.logged.some((x) => x[0] === 'milestone' && x[1] === 'Gold') || !t.logged.some((x) => x[0] === 'reach' && x[1] === 61000)) return 'onMilestone / onReach: ' + JSON.stringify(t.logged);
      const host = t.$('[data-gecko="GoalBar"] > div');
      await t.click('.usd'); await t.sleep(100);
      if (amt() !== '$61,000') return 'a format that writes other text did not redraw: ' + amt();
      if (t.$('[data-gecko="GoalBar"] > div') !== host) return 'remounted on a new format';
    },
  },
  {
    name: 'UploadQueue · add, upload and fold',
    render: ({ log }) => <UploadDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('.gk-upq');
      if (!box || t.$$('.gk-upq__list > *').length) return 'queue not drawn empty';
      await t.click('.add'); await t.sleep(50);
      if (t.logged[0]?.[0] !== 'change' || String(t.logged[0]?.[1]).split(',').length !== 3) return 'add → onChange: ' + JSON.stringify(t.logged);
      await t.sleep(1000);
      if (!t.logged.some((x) => x[0] === 'done' && x[1] === 3)) return 'onDone: ' + JSON.stringify(t.logged);
      if (!t.logged.some((x) => x[0] === 'change' && x[1] === 'done,done,done')) return 'statuses: ' + JSON.stringify(t.logged);
      await t.click('.fold'); await t.sleep(500);
      if (!box.classList.contains('gk-is-collapsed')) return 'collapsed={true} did not fold the list';
      if (t.$('.gk-upq') !== box) return 'the queue was drawn again';
    },
  },
  {
    name: 'UsageBar · legend and new parts',
    render: ({ log }) => <UsageDemo log={log} />,
    check: async (root, t) => {
      await t.sleep(300);
      const bar = t.$('.gk-usage');
      if (!bar || t.$$('.gk-usage__seg').length !== 3 || t.$('.gk-usage__title')?.textContent !== 'Storage') return 'usage bar not drawn';
      if (!/of 4\.7 GB used/.test(t.$('.gk-usage__sum')!.textContent || '')) return 'summary: ' + t.$('.gk-usage__sum')!.textContent;
      await t.click('button.gk-usage__item[data-id="docs"]');
      if (t.logged[0]?.[0] !== 'select' || t.logged[0]?.[1] !== 'docs') return 'onSelect: ' + JSON.stringify(t.logged);
      await t.click('.grow'); await t.sleep(700);
      await t.click('.state');
      if (t.logged.at(-1)?.[1] !== 'over' || !bar.classList.contains('gk-is-over')) return 'new parts did not go over the limit: ' + JSON.stringify(t.logged);
      if (t.$('.gk-usage') !== bar) return 'the bar was drawn again';
    },
  },
  {
    name: 'TimeLeft · ends, overtime and extend',
    render: ({ log }) => <TimeLeftDemo log={log} />,
    check: async (root, t) => {
      const tl = t.$('.gk-tleft.gk-tleft--sm');
      if (!tl || !tl.classList.contains('gk-is-warn') || !/^0:0[12]$/.test(t.$('.gk-tleft__time')!.textContent || '')) return 'start: ' + t.$('.gk-tleft__time')?.textContent;
      if (t.$('.gk-tleft__label')!.textContent !== 'Until 18:00') return 'label: ' + t.$('.gk-tleft__label')!.textContent;
      await t.sleep(2200);
      if (!tl.classList.contains('gk-is-over') || !t.logged.some((x) => x[0] === 'end')) return 'did not end: ' + JSON.stringify(t.logged);
      if (!/^\+/.test(t.$('.gk-tleft__time')!.textContent || '')) return 'no overtime: ' + t.$('.gk-tleft__time')!.textContent;
      await t.click('.extend'); await t.sleep(200);
      if (tl.classList.contains('gk-is-over') || tl.classList.contains('gk-is-warn') || !/^59:5\d$/.test(t.$('.gk-tleft__time')!.textContent || '')) return 'extend: ' + tl.className + ' ' + t.$('.gk-tleft__time')!.textContent;
      if (t.$('.gk-tleft') !== tl) return 'the ring was drawn again';
    },
  },
  {
    name: 'BookBar · inline, total rolls, dates and book',
    render: ({ log }) => <BookBarDemo log={log} />,
    check: async (root, t) => {
      const bar = t.$('.gk-bkbar');
      if (!bar || bar.hidden || !bar.classList.contains('gk-bkbar--inline')) return 'the bar is not showing inline';
      if (!/฿250/.test(t.$('.gk-bkbar__price')!.textContent || '') || t.$('.gk-bkbar__go')!.textContent !== 'Book · ฿1,000') return 'price / button: ' + t.$('.gk-bkbar__go')!.textContent;
      await t.click('.gk-bkbar__dates');
      if (!t.logged.some((x) => x[0] === 'dates')) return 'onDates did not fire';
      await t.click('.more'); await t.sleep(500);
      if (t.$('.gk-bkbar') !== bar || t.$('.gk-bkbar__go')!.textContent !== 'Book · ฿1,250') return 'a new total: ' + t.$('.gk-bkbar__go')!.textContent;
      await t.click('.gk-bkbar__go'); await t.sleep(400);
      if (!t.logged.some((x) => x[0] === 'book') || !t.$('.gk-bkbar__go.gk-is-done')) return 'onBook did not end in a tick';
    },
  },
  {
    name: 'BookingRequest · decline with a reason, status from props',
    render: ({ log }) => <RequestDemo log={log} />,
    check: async (root, t) => {
      const card = t.$('.gk-breq');
      if (!card || !/Anna K\./.test(card.textContent || '') || !/Answer within 1 h 0 min/.test(t.$('.gk-breq__due')!.textContent || '')) return 'card: ' + t.$('.gk-breq__due')?.textContent;
      if (!/scaleX\(0\.5/.test(t.$<HTMLElement>('.gk-breq__bar i')!.style.transform)) return 'the bar is not half full: ' + t.$<HTMLElement>('.gk-breq__bar i')!.style.transform;
      await t.click('.gk-breq__no'); await t.sleep(500);
      const chips = t.$$('.gk-breq__reasons .gk-chip');
      if (chips.length !== 2 || chips[0].getAttribute('aria-checked') !== 'true') return 'reasons: ' + chips.length;
      await t.click(chips[1]); await t.click('.gk-breq__sure'); await t.sleep(500);
      if (!card.classList.contains('gk-is-declined') || !t.logged.some((x) => x[0] === 'decline' && x[1] === 'Too short')) return 'decline: ' + JSON.stringify(t.logged);
      if (!/Too short/.test(t.$('.gk-breq__result')!.textContent || '')) return 'no reason shown';
      await t.click('.reset'); await t.sleep(200);
      if (t.$('.gk-breq') !== card || card.classList.contains('gk-is-declined') || !t.$('.gk-breq__yes')) return 'status="pending" did not bring it back in place';
      await t.click('.gk-breq__yes'); await t.sleep(500);
      if (!card.classList.contains('gk-is-accepted') || !t.logged.some((x) => x[0] === 'change' && x[1] === 'accepted')) return 'accept: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'CompareTray · value, add from an element, full, remove',
    render: ({ log }) => <TrayDemo log={log} />,
    check: async (root, t) => {
      const tray = t.$('.gk-cmpt');
      if (!tray || tray.hidden || t.$$('.gk-cmpt__slot.gk-is-full').length !== 1 || t.$$('.gk-cmpt__slot.gk-is-empty').length !== 1) return 'first paint';
      if (!t.$<HTMLButtonElement>('.gk-cmpt__go')!.disabled) return 'Compare should wait for 2';
      await t.click('.add'); await t.sleep(1000);
      if (t.$$('.gk-cmpt__slot.gk-is-full').length !== 2 || t.$<HTMLButtonElement>('.gk-cmpt__go')!.disabled) return 'add: ' + JSON.stringify(t.logged);
      if (document.querySelector('.gk-cmpt__ghost')) return 'the flying photo was left behind';
      await t.click('.add'); await t.sleep(100);
      if (t.logged.filter((x) => x[0] === 'change').length !== 1) return 'adding the same id twice: ' + JSON.stringify(t.logged);
      await t.click('.gk-cmpt__go');
      if (!t.logged.some((x) => x[0] === 'compare' && x[1] === 2)) return 'onCompare';
      await t.click('.gk-cmpt__x'); await t.sleep(600);
      if (t.$$('.gk-cmpt__slot.gk-is-full').length !== 1 || t.$('.gk-cmpt') !== tray) return 'remove: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'SavedSearch · save weekly, value round trip, new count',
    render: ({ log }) => <SavedDemo log={log} />,
    check: async (root, t) => {
      if (t.$('.gk-svs__pill')?.textContent !== 'Save search') return 'pill: ' + t.$('.gk-svs__pill')?.textContent;
      await t.click('.gk-svs__pill'); await t.sleep(600);
      if (!t.$('.gk-svs__panel') || t.$$('.gk-svs__chips li').length !== 2 || t.$$('.gk-svs__panel .gk-seg button').length !== 3) return 'panel did not open';
      await t.click('.gk-svs__panel .gk-seg [data-v="weekly"]');
      await t.click('.gk-svs__ok'); await t.sleep(1400);
      const pill = t.$('.gk-svs__pill.gk-is-on');
      if (!pill || !/Alert on · Weekly/.test(pill.textContent || '')) return 'saved pill: ' + t.$('.gk-svs')?.textContent;
      if (JSON.stringify(t.logged) !== '[["save","weekly"],["change","weekly"]]') return 'callbacks: ' + JSON.stringify(t.logged);
      await t.click('.news'); await t.sleep(300);
      if (t.$('.gk-svs__new')?.textContent !== '3 new') return 'newCount';
    },
  },
  {
    name: 'OfferBox · zones, chips, send, status from props',
    render: ({ log }) => <OfferDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('.gk-ofr');
      const zone = () => box?.dataset.zone as string;
      if (!box || zone() !== 'good' || t.$<HTMLInputElement>('.gk-ofr__num')!.value !== '฿225') return 'first paint: ' + zone();
      await t.click('.low'); await t.sleep(200);
      if (zone() !== 'tooLow' || !t.$<HTMLButtonElement>('.gk-ofr__send')!.disabled || t.logged.length) return 'value={150} should be too low, quietly';
      await t.click('.gk-ofr__chips [data-pct="0"]'); await t.sleep(200);
      if (zone() !== 'great' || !t.logged.some((x) => x[0] === 'change' && x[1] === 250 && x[2] === 'great')) return 'asking chip: ' + JSON.stringify(t.logged);
      await t.click('.gk-ofr__send'); await t.sleep(500);
      if (!box.classList.contains('gk-is-sent') || !t.logged.some((x) => x[0] === 'send' && x[1] === 250 && x[2] === 1750)) return 'send: ' + JSON.stringify(t.logged);
      await t.click('.counter'); await t.sleep(500);
      if (!box.classList.contains('gk-is-countered') || !/฿240/.test(t.$('.gk-ofr__status')!.textContent || '') || t.$('.gk-ofr') !== box) return 'status="countered"';
    },
  },
  {
    name: 'SlotBid · rank, bump, value from props, days, submit',
    render: ({ log }) => <BidDemo log={log} />,
    check: async (root, t) => {
      const rows = () => t.$$('.gk-sbid__ladder > li').map((r) => (r.classList.contains('gk-sbid__cut') ? '|' : r.classList.contains('gk-sbid__me') ? 'me' : r.querySelector('.gk-sbid__amt')!.textContent));
      if (rows().join() !== '฿140,฿115,me,|,฿95,฿80' || t.$('.gk-sbid__me .gk-sbid__rank')!.textContent !== '#3') return 'ladder: ' + rows().join();
      await t.click('.gk-sbid__bump'); await t.sleep(300);
      if (!t.logged.some((x) => x[0] === 'change' && x[1] === 120 && x[2] === 2) || t.$('.gk-sbid__me .gk-sbid__rank')!.textContent !== '#2') return 'bump: ' + JSON.stringify(t.logged);
      await t.click('.top'); await t.sleep(300);
      if (rows()[0] !== 'me' || !/top/.test(t.$('.gk-sbid__next')!.textContent || '')) return 'value={150}: ' + rows().join();
      await t.click('.gk-sbid__days [data-v="3"]'); await t.sleep(100);
      await t.click('.gk-sbid__go'); await t.sleep(300);
      if (!t.logged.some((x) => x[0] === 'submit' && x[1] === 150 && x[2] === 3 && x[3] === 450)) return 'submit: ' + JSON.stringify(t.logged);
    },
  },
] satisfies Fixture[];
