import { ref, computed } from 'vue';
import type { Fixture } from './fixture';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const TEAM = [{ id: 'malee', label: 'Malee', value: 42, sub: 'Front desk' }, { id: 'tom', label: 'Tom', value: 38 }, { id: 'nok', label: 'Nok', value: 30 }];
const END = '2026-12-05';
const days = (k: number) => Array.from({ length: 60 }, (_, i) => ({ date: new Date(Date.UTC(2026, 11, 5 - i)).toISOString().slice(0, 10), value: (i * k) % 9 }));
const n = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) / 864e5;

export default [
  {
    name: 'LineChart',
    template: `<LineChart ref="r" :labels="months" :series="series" :height="200" label="Rental income" :format="(v) => '฿' + v" class="mine" />`,
    setup: () => {
      const big = ref(false);
      const series = computed(() => [
        { name: 'Walk-in', data: big.value ? [90, 120, 80, 150, 170, 200] : [12, 18, 15, 22, 30, 28] },
        { name: 'Online', data: [8, 10, 14, 20, 24, 31], tone: 'teal' },
      ]);
      return { big, series, months: MONTHS, r: ref<any>(null) };
    },
    async check(root, t) {
      const lc = t.$('[data-gecko="LineChart"] > .mine .gk-lc') || t.$('[data-gecko="LineChart"] > .mine.gk-lc');
      if (!lc || !t.$('.gk-lc__legend') || !t.$('.gk-lc__plot[role="group"]') || t.$$('.gk-lc__s .gk-lc__line').length !== 2) return 'markup differs from lineChart() / class not on the element';
      await t.sleep(1200);
      const line = t.$('.gk-lc__s .gk-lc__line')!, before = line.getAttribute('d');
      t.state.big.value = true; await t.sleep(1200);
      if (!lc.isConnected || t.$('.gk-lc__s .gk-lc__line') !== line) return 'remounted instead of morphing';
      if (line.getAttribute('d') === before) return 'the line did not move to the new data';
      t.state.r.value.toggle('Online', false); await t.sleep(100);
      if (t.$('[data-name="Online"]')?.getAttribute('aria-pressed') !== 'false') return 'ref.toggle did not hide the series';
    },
  },
  {
    name: 'Donut',
    template: `<Donut ref="r" :data="[{ label: 'Scooters', value: 48 }, { label: 'E-bikes', value: more ? 60 : 20 }, { label: 'City bikes', value: 12 }]"
      :size="180" centre="Bikes" label="Fleet" @select="(i, item) => log(i, item && item.label)" />`,
    setup: () => ({ more: ref(false), r: ref<any>(null) }),
    async check(root, t) {
      const d = t.$('[data-gecko="Donut"] .gk-dnt')!;
      if (!d || t.$$('.gk-dnt__slice[role="option"]').length !== 3 || !t.$('.gk-dnt__legend')) return 'markup differs from donut()';
      await t.sleep(1200);
      const slice = t.$$('.gk-dnt__slice')[1], before = slice.getAttribute('d');
      t.state.more.value = true; await t.sleep(1200);
      if (t.$('.gk-dnt') !== d || t.$$('.gk-dnt__slice')[1] !== slice) return 'remounted instead of morphing';
      if (slice.getAttribute('d') === before) return 'the slice did not change size';
      t.state.r.value.select('City bikes'); await t.sleep(50);
      if (t.$$('.gk-dnt__slice')[2].getAttribute('aria-selected') !== 'true') return 'ref.select did not pick';
      if (t.logged.length) return 'ref.select called @select';
    },
  },
  {
    name: 'Gauge',
    template: `<Gauge :value="sales" :max="1200" :goal="1000" label="Today's sales" :zones="[{ to: 400, tone: 'bad' }, { to: 800, tone: 'warn' }, { to: 1200, tone: 'good' }]" />`,
    setup: () => ({ sales: ref(400) }),
    async check(root, t) {
      const dial = t.$('[data-gecko="Gauge"] .gk-gge [role="meter"]')!;
      if (!dial || !t.$('.gk-gge__needle') || !t.$('.gk-gge__goal') || t.$$('.gk-gge__zone').length !== 3) return 'markup differs from gauge()';
      if (dial.getAttribute('aria-valuenow') !== '400') return 'value not shown';
      t.state.sales.value = 1100; await t.sleep(1500);
      if (t.$('[role="meter"]') !== dial) return 'remounted';
      if (dial.getAttribute('aria-valuenow') !== '1100' || !t.$('.gk-gge.gk-is-reached')) return 'set() did not reach the new value';
      if (t.$('.gk-gge__num')!.textContent !== '1,100') return 'number: ' + t.$('.gk-gge__num')!.textContent;
    },
  },
  {
    name: 'Leaderboard',
    template: `<Leaderboard :items="items" label="Bookings this week" />`,
    setup: () => ({ items: ref(TEAM.map((x) => ({ ...x }))) }),
    async check(root, t) {
      const list = t.$('[data-gecko="Leaderboard"] .gk-lbd ol.gk-lbd__list')!;
      if (!list || t.$$('.gk-lbd__row').length !== 3) return 'markup differs from leaderboard()';
      await t.sleep(800);
      const nok = t.$('.gk-lbd__row[data-id="nok"]');
      t.state.items.value[2].value = 60; await t.sleep(1200);   // a change inside the array (not a new array)
      if (t.$('ol.gk-lbd__list') !== list || t.$('.gk-lbd__row[data-id="nok"]') !== nok) return 'remounted instead of gliding';
      const order = t.$$<HTMLElement>('.gk-lbd__row').sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((r) => r.dataset.id).join();
      if (!order.startsWith('nok')) return 'Nok did not climb to the top: ' + order;
    },
  },
  {
    name: 'Heatmap · v-model',
    template: `<Heatmap v-model="day" style="padding: 4px" :data="data" end="${END}" :weeks="12" @select="(d) => log(d.date.getDate())" /><output class="fx">{{ String(day) }}</output>`,
    setup: () => {
      const k = ref(1);
      return { k, day: ref<string | null>('2026-12-01'), data: computed(() => days(k.value)) };
    },
    async check(root, t) {
      const grid = t.$('[data-gecko="Heatmap"] .gk-hmap')!;
      const cell = (d: string) => t.$(`.gk-hmap__cell[data-n="${n(d)}"]`);
      if (!grid || !t.$('[role="grid"]') || t.$$('.gk-hmap__cell[role="gridcell"]').length < 70) return 'markup differs from heatmap()';
      if (cell('2026-12-01')?.getAttribute('aria-selected') !== 'true') return 'v-model not picked at the start';
      const c = cell('2026-12-04')!, before = c.getAttribute('aria-label');
      t.state.k.value = 4; await t.sleep(900);
      if (t.$('.gk-hmap') !== grid || cell('2026-12-04') !== c) return 'remounted instead of re-shading';
      if (c.getAttribute('aria-label') === before) return 'data did not change in place';
      t.state.day.value = '2026-12-03'; await t.sleep(100);
      if (cell('2026-12-03')?.getAttribute('aria-selected') !== 'true') return 'a new v-model value did not pick the day';
      if (t.logged.length) return 'a v-model change called @select';
      await t.click(cell('2026-11-30')); await t.tick();
      if (t.logged[0]?.[0] !== 30) return '@select got ' + JSON.stringify(t.logged);
      if (t.$('output.fx')!.textContent !== '2026-11-30') return 'v-model after a click: ' + t.$('output.fx')!.textContent;
      if (t.$('.gk-hmap') !== grid) return 'remounted after a click';
    },
  },
  {
    name: 'Heatmap · default-value',
    template: `<div style="padding: 4px"><Heatmap :data="[{ date: '2026-12-02', value: 3 }]" end="2026-12-05" :weeks="4" default-value="2026-12-02" tone="teal" /></div>`,
    check(root, t) {
      if (t.$(`.gk-hmap__cell[data-n="${n('2026-12-02')}"]`)?.getAttribute('aria-selected') !== 'true') return 'default-value not picked';
    },
  },
  {
    name: 'AdStats · numbers, update and actions',
    template: `<AdStats ref="r" title="Honda Click · boost" sub="Top of search" :daily="days" :previous="{ impressions: 3200, clicks: 120, spend: 240 }"
      start="2027-01-04" end="2027-01-10" today="2027-01-07" :actions="['pause', 'extend']" :format="(n) => '฿' + n" @action="(id) => log('action', id)" />
      <button type="button" class="more" @click="days = [...days, { date: '2027-01-08', impressions: 1200, clicks: 60, spend: 60 }]">more</button>`,
    setup: () => ({
      days: ref<any[]>([
        { date: '2027-01-04', impressions: 820, clicks: 31, spend: 60 }, { date: '2027-01-05', impressions: 940, clicks: 38, spend: 60 },
        { date: '2027-01-06', impressions: 1100, clicks: 52, spend: 60 }, { date: '2027-01-07', impressions: 1010, clicks: 44, spend: 60 },
      ]),
      r: ref<any>(null),
    }),
    async check(root, t) {
      const box = t.$('[data-gecko="AdStats"] > *');
      if (!box || t.$$('.gk-ads__m').length !== 5) return 'metrics: ' + t.$$('.gk-ads__m').length;
      if (t.$('.gk-ads__title')!.textContent !== 'Honda Click · boost') return 'title not used';
      if (root.querySelector('[data-gecko="AdStats"] [title]')) return 'title landed on the element as a tooltip';
      await t.sleep(1500);
      if (t.$('.gk-ads__m[data-k="impressions"] .gk-ads__v')!.textContent !== '3,870') return 'impressions: ' + t.$('.gk-ads__m[data-k="impressions"] .gk-ads__v')!.textContent;
      if (!t.$('.gk-ads__delta.gk-is-good')) return 'no ▲ against the previous period';
      await t.click('.more'); await t.tick(); await t.sleep(200);
      const tot = (t.state.r as any).value.totals;
      if (tot.impressions !== 5070 || tot.clicks !== 225) return 'new daily not applied: ' + JSON.stringify(tot);
      if (t.$('[data-gecko="AdStats"] > *') !== box) return 'remounted on new data';
      await t.click('.gk-ads__actions [data-act="pause"]'); await t.sleep(300);
      if (!t.logged.some((x) => x[0] === 'action' && x[1] === 'pause')) return '@action: ' + JSON.stringify(t.logged);
      if (!t.$('.gk-ads__actions [data-act="resume"]')) return 'Pause did not turn into Resume';
    },
  },
] satisfies Fixture[];
