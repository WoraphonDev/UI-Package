/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { LineChart, Donut, Gauge, Leaderboard, Heatmap, type LineChartHandle, type HeatmapDay, AdStats, type AdStatsHandle } from '@gecko-ui-kit/vue';

const day = ref<string | Date | null>('2026-12-01');
const lc = ref<LineChartHandle>(); lc.value?.toggle('Online', false);

const adst = ref<AdStatsHandle>(); adst.value?.update({ status: 'paused' }).totals.ctr;

export const uses = [
  <LineChart labels={['Jan', 'Feb']} series={[{ name: 'Walk-in', data: [1, null], tone: 'teal' }]} height={200} dots="hover" format={(v) => `฿${v}`} onPoint={(i, info) => info?.label} />,
  <Donut data={[{ label: 'Scooters', value: 48 }]} centre="Bikes" legend="bottom" onSelect={(i, item, d) => item?.share ?? d.total} />,
  <Gauge value={864} max={1200} goal={1000} zones={[{ to: 400, tone: 'bad' }]} label="Today's sales" needle={false} />,
  <Leaderboard items={[{ id: 'malee', label: 'Malee', value: 42, avatar: { name: 'Malee' } }]} max={5} medals />,
  <Heatmap data={[{ date: '2026-12-03', value: 14 }]} modelValue={day.value} onUpdate:modelValue={(d: string | null) => (day.value = d)} weeks={26} onSelect={(d: HeatmapDay, hm) => hm.select(d.date)} />,
  // @ts-expect-error value must be a number
  <Gauge value="864" />,
  // @ts-expect-error series items need a name
  <LineChart labels={['Jan']} series={[{ data: [1] }]} />,
  <AdStats title="Top of search" sub="Honda Click" daily={[{ date: '2026-12-01', impressions: 820, clicks: 31, spend: 40 }]} previous={{ impressions: 700, clicks: 20 }} spend={840} start="2026-12-01" end={new Date()} status="running" actions={['pause', 'extend', { id: 'edit', label: 'Edit', icon: 'edit' }]} clicksAs="line" chart format={(n) => `฿${n}`} number={(n) => String(n)} date={(d) => d.toDateString()} onAction={(id, ad) => (id === 'pause' ? Promise.resolve() : ad.totals)} />,
  // @ts-expect-error clicksAs is bars or line
  <AdStats clicksAs="area" />,
];
