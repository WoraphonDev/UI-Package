import { useRef, useState } from 'react';
import { LineChart, Donut, Gauge, Leaderboard, Heatmap } from '@gecko-ui-kit/react';
import type { Mounted, LineChartHandle, DonutHandle, HeatmapDay } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

function Income() {
  const [big, setBig] = useState(false);
  const r = useRef<Mounted<LineChartHandle>>(null);
  const series = [
    { name: 'Walk-in', data: big ? [90, 120, 80, 150, 170, 200] : [12, 18, 15, 22, 30, 28] },
    { name: 'Online', data: [8, 10, 14, 20, 24, 31], tone: 'teal' },
  ];
  return <>
    <LineChart ref={r} labels={MONTHS} series={series} height={200} label="Rental income" format={(v) => `฿${v}`} />
    <button type="button" className="big" onClick={() => setBig(true)}>big</button>
    <button type="button" className="hide" onClick={() => r.current?.toggle('Online', false)}>hide</button>
  </>;
}
function Fleet({ log }: { log: Log }) {
  const [more, setMore] = useState(false);
  const r = useRef<Mounted<DonutHandle>>(null);
  const data = [{ label: 'Scooters', value: 48 }, { label: 'E-bikes', value: more ? 60 : 20 }, { label: 'City bikes', value: 12 }];
  return <>
    <Donut ref={r} data={data} size={180} centre="Bikes" label="Fleet" onSelect={(i, item) => log(i, item?.label)} />
    <button type="button" className="more" onClick={() => setMore(true)}>more</button>
    <button type="button" className="pick" onClick={() => r.current?.select('City bikes')}>pick</button>
  </>;
}
function Sales() {
  const [v, setV] = useState(400);
  return <>
    <Gauge value={v} max={1200} goal={1000} label="Today's sales" zones={[{ to: 400, tone: 'bad' }, { to: 800, tone: 'warn' }, { to: 1200, tone: 'good' }]} />
    <button type="button" className="up" onClick={() => setV(1100)}>up</button>
  </>;
}
const TEAM = [{ id: 'malee', label: 'Malee', value: 42, sub: 'Front desk' }, { id: 'tom', label: 'Tom', value: 38 }, { id: 'nok', label: 'Nok', value: 30 }];
function Team() {
  const [items, setItems] = useState(TEAM);
  return <>
    <Leaderboard items={items} label="Bookings this week" />
    <button type="button" className="climb" onClick={() => setItems([TEAM[0], TEAM[1], { ...TEAM[2], value: 60 }])}>climb</button>
  </>;
}
const END = '2026-12-05';
const days = (k: number) => Array.from({ length: 60 }, (_, i) => ({ date: new Date(Date.UTC(2026, 11, 5 - i)).toISOString().slice(0, 10), value: (i * k) % 9 }));
function Busy({ log }: { log: Log }) {
  const [k, setK] = useState(1);
  const [day, setDay] = useState<string | null>('2026-12-01');
  return <>
    <Heatmap style={{ padding: 4 }} data={days(k)} end={END} weeks={12} value={day} onSelect={(d: HeatmapDay) => { log(d.date.getDate()); setDay(null); }} />
    <button type="button" className="redo" onClick={() => setK(4)}>redo</button>
    <button type="button" className="pick" onClick={() => setDay('2026-12-03')}>pick</button>
  </>;
}

export default [
  {
    name: 'LineChart',
    render: () => <Income />,
    check: async (root, t) => {
      const lc = t.$('[data-gecko="LineChart"] .gk-lc')!;
      if (!lc || !t.$('.gk-lc__legend') || !t.$('.gk-lc__plot[role="group"]') || t.$$('.gk-lc__s .gk-lc__line').length !== 2) return 'markup differs from lineChart()';
      await t.sleep(1200);
      const line = t.$('.gk-lc__s .gk-lc__line')!, before = line.getAttribute('d');
      await t.click('.big'); await t.sleep(1200);
      if (t.$('.gk-lc') !== lc || t.$('.gk-lc__s .gk-lc__line') !== line) return 'remounted instead of morphing';
      if (line.getAttribute('d') === before) return 'the line did not move to the new data';
      await t.click('.hide'); await t.sleep(100);
      if (t.$('[data-name="Online"]')?.getAttribute('aria-pressed') !== 'false') return 'ref.toggle did not hide the series';
    },
  },
  {
    name: 'Donut',
    render: ({ log }) => <Fleet log={log} />,
    check: async (root, t) => {
      const d = t.$('[data-gecko="Donut"] .gk-dnt')!;
      if (!d || t.$$('.gk-dnt__slice[role="option"]').length !== 3 || !t.$('.gk-dnt__legend')) return 'markup differs from donut()';
      await t.sleep(1200);
      const slice = t.$$('.gk-dnt__slice')[1], before = slice.getAttribute('d');
      await t.click('.more'); await t.sleep(1200);
      if (t.$('.gk-dnt') !== d || t.$$('.gk-dnt__slice')[1] !== slice) return 'remounted instead of morphing';
      if (slice.getAttribute('d') === before) return 'the slice did not change size';
      await t.click('.pick'); await t.sleep(50);
      if (t.$$('.gk-dnt__slice')[2].getAttribute('aria-selected') !== 'true') return 'ref.select did not pick';
    },
  },
  {
    name: 'Gauge',
    render: () => <Sales />,
    check: async (root, t) => {
      const dial = t.$('[data-gecko="Gauge"] .gk-gge [role="meter"]')!;
      if (!dial || !t.$('.gk-gge__needle') || !t.$('.gk-gge__goal') || t.$$('.gk-gge__zone').length !== 3) return 'markup differs from gauge()';
      if (dial.getAttribute('aria-valuenow') !== '400') return 'value not shown';
      await t.click('.up'); await t.sleep(1500);
      if (t.$('[role="meter"]') !== dial) return 'remounted';
      if (dial.getAttribute('aria-valuenow') !== '1100' || !t.$('.gk-gge.gk-is-reached')) return 'set() did not reach the new value';
      if (t.$('.gk-gge__num')!.textContent !== '1,100') return 'number: ' + t.$('.gk-gge__num')!.textContent;
    },
  },
  {
    name: 'Leaderboard',
    render: () => <Team />,
    check: async (root, t) => {
      const list = t.$('[data-gecko="Leaderboard"] .gk-lbd ol.gk-lbd__list')!;
      if (!list || t.$$('.gk-lbd__row').length !== 3) return 'markup differs from leaderboard()';
      await t.sleep(800);
      const nok = t.$('.gk-lbd__row[data-id="nok"]');
      await t.click('.climb'); await t.sleep(1200);
      if (t.$('ol.gk-lbd__list') !== list || t.$('.gk-lbd__row[data-id="nok"]') !== nok) return 'remounted instead of gliding';
      const order = t.$$<HTMLElement>('.gk-lbd__row').sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((r) => r.dataset.id).join();
      if (!order.startsWith('nok')) return 'Nok did not climb to the top: ' + order;
    },
  },
  {
    name: 'Heatmap',
    render: ({ log }) => <Busy log={log} />,
    check: async (root, t) => {
      const grid = t.$('[data-gecko="Heatmap"] .gk-hmap')!;
      const cell = (d: string) => t.$(`.gk-hmap__cell[data-n="${Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) / 864e5}"]`);
      if (!grid || !t.$('[role="grid"]') || t.$$('.gk-hmap__cell[role="gridcell"]').length < 70) return 'markup differs from heatmap()';
      if (cell('2026-12-01')?.getAttribute('aria-selected') !== 'true') return 'value not picked at the start';
      const c = cell('2026-12-04')!, before = c.getAttribute('aria-label');
      await t.click('.redo'); await t.sleep(900);
      if (t.$('.gk-hmap') !== grid || cell('2026-12-04') !== c) return 'remounted instead of re-shading';
      if (c.getAttribute('aria-label') === before) return 'data did not change in place';
      await t.click('.pick'); await t.sleep(100);
      if (cell('2026-12-03')?.getAttribute('aria-selected') !== 'true') return 'a new value did not pick the day';
      await t.click(cell('2026-11-30')); await t.sleep(100);
      if (t.logged[0]?.[0] !== 30) return 'onSelect got ' + JSON.stringify(t.logged);
    },
  },
] satisfies Fixture[];
