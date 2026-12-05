/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { LineChart, Donut, Gauge, Leaderboard, Heatmap, type LineChartHandle, type HeatmapDay } from '@gecko-ui-kit/vue';

const day = ref<string | Date | null>('2026-12-01');
const lc = ref<LineChartHandle>(); lc.value?.toggle('Online', false);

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
];
