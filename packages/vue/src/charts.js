/* Charts: LineChart, Donut, Gauge, Heatmap, Leaderboard, AdStats. The vanilla code draws and animates each one inside
   its own element; new data never draws them again from zero: it goes through the handle (update / set),
   so lines morph, slices change size, the needle swings and rows glide to their new places. */
import * as C from '@gecko-ui-kit/components';
import { mounted, inPlace, valueOr, changedOnly, anyProps, B, isoDay } from './core.js';

/**
 * <LineChart :labels="months" :series="[{ name: 'Walk-in', data: [...] }, { name: 'Online', data: [...] }]" :format="baht" />
 * Same as lineChart(el, options). New labels / series morph in place (update): points slide to the new values,
 * added or removed series fade. @point(index, info, chart). ref → { labels, series, update(), highlight(i), toggle(name, on?), el }.
 */
export const LineChart = mounted('LineChart', C.lineChart, {
  props: { ...anyProps('labels', 'series', 'height', 'yMin', 'yMax', 'ticks', 'format', 'axisFormat', 'dots', 'label', 'words'), area: B, smooth: B, stacked: B, grid: B, tooltip: B, legend: B, onPoint: Function },
  update(c, next, prev) {
    if (!changedOnly(next, prev, ['labels', 'series'])) return false;
    c.update({ labels: next.labels || [], series: next.series || [] });
    return true;
  },
});

/**
 * <Donut :data="[{ label: 'Scooters', value: 48 }, …]" centre="Bikes" @select="(i, item) => …" />
 * Same as donut(el, options). New data morphs the slices to their new shares (set, matched by label).
 * ref → { data, total, selected, set(data), select(index | label | -1), el }.
 */
export const Donut = mounted('Donut', C.donut, {
  props: { ...anyProps('data', 'size', 'thickness', 'gap', 'legend', 'sort', 'format', 'centre', 'label', 'words'), onSelect: Function },
  update: inPlace({ data: (d, v) => { d.set(v || []); } }),
});

/**
 * <Gauge :value="sales" :max="1200" :goal="1000" label="Today's sales" />
 * Same as gauge(el, options). A new value swings the needle from where it is now (set). ref → { value, set(v), el }.
 * `value` is a plain prop (the gauge only shows it), not a v-model.
 */
export const Gauge = mounted('Gauge', C.gauge, {
  props: { ...anyProps('value', 'min', 'max', 'goal', 'zones', 'tone', 'format', 'label', 'size', 'words'), needle: B, ends: B },
  update: inPlace({ value: (gg, v) => { gg.set(v ?? 0); } }),
});

/**
 * <Leaderboard :items="[{ id: 'malee', label: 'Malee', value: 42, sub: 'Front desk' }, …]" :max="5" />
 * Same as leaderboard(el, options). New items: rows glide to their new ranks, bars stretch, numbers count (set).
 * ref → { items, set(items), el }.
 */
export const Leaderboard = mounted('Leaderboard', C.leaderboard, {
  props: { ...anyProps('items', 'max', 'format', 'label', 'words'), bars: B, medals: B },
  update: inPlace({ items: (lb, v) => { lb.set(v || []); } }),
});

/* A Date as 'YYYY-MM-DD', so :end="new Date()" on every render does not count as new data. */
const dayOf = (v) => (v instanceof Date ? isoDay(v) : v);

/**
 * <Heatmap v-model="day" :data="[{ date: '2026-12-03', value: 14 }, …]" :weeks="26" @select="(d) => …" />
 * Same as heatmap(el, options). New data re-shades every square in a ripple (set). v-model is the picked day:
 * a new value picks it in place (select), and a click sets it to that day as 'YYYY-MM-DD' (default-value only at
 * the start). @select(day, hm) with day = { date, value, level }. ref → { value, set(data), select(date | null), el }.
 */
export const Heatmap = mounted('Heatmap', (el, o) => {
  const { value, defaultValue, ...opts } = o;
  const hm = C.heatmap(el, opts);
  const pick = value !== undefined ? value : defaultValue;
  if (hm && pick != null) hm.select(pick);
  return hm;
}, {
  props: { ...anyProps('data', 'end', 'weeks', 'weekStart', 'levels', 'tone', 'format', 'locale', 'words') },
  model: { event: 'onSelect', arg: (day) => (day?.date instanceof Date ? isoDay(day.date) : null) },
  options: (o) => {
    const x = { ...o };
    for (const k of ['end', 'value', 'defaultValue']) if (x[k] !== undefined) x[k] = dayOf(x[k]);
    return x;
  },
  update: inPlace({
    data: (hm, v) => { hm.set(v || []); },
    value: (hm, v) => { const want = v ?? null, now = hm.value instanceof Date ? isoDay(hm.value) : null; if (want !== now) hm.select(want); },
    defaultValue: null,                                                    // default-value is only read at the start
  }),
});

/**
 * <AdStats title="Honda Click · top of search" :daily="rows" :previous="lastWeek" :spend="840" start="2026-12-01" end="2026-12-14"
 *          :actions="['pause', 'extend']" :format="baht" @action="(id) => api.campaign(id)" />
 * Same as adStats(el, options): impressions, clicks, click rate, spend and cost per click that count up (once in view)
 * with ▲ / ▼ against the last period, a daily chart that draws in, campaign days and status. Every changed prop goes
 * through update(): numbers count on from where they were and the chart morphs. @action(id, ad) may return a promise
 * (the button is busy; 'pause' / 'resume' then flip the status; false = don't). Template ref → { totals, status, update, el }.
 */
export const AdStats = mounted('AdStats', (el, o) => C.adStats(el, o), {
  props: { ...anyProps('title', 'sub', 'daily', 'previous', 'compare', 'spend', 'start', 'end', 'today', 'status', 'actions', 'clicksAs', 'format', 'number', 'date', 'words'), chart: B, onAction: Function },
  update: valueOr(null, null),
});
