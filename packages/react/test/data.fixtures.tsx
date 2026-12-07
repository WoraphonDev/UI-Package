import { useState, useRef } from 'react';
import {
  Accordion, Carousel, BeforeAfter, Tree, DataGrid, VirtualList, Timeline, Calendar, SwipeItem, SwipeActions,
  Kanban, Notifications, Activity, Pagination, Breadcrumbs, Skeleton, Alert, Chat, Countdown, CompareTable,
} from '@gecko-ui-kit/react';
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
] satisfies Fixture[];
