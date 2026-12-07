'use client';
/* Charts: LineChart, Donut, Gauge, Heatmap, Leaderboard, AdStats. The vanilla code draws and animates each one inside
   its own element; new data never draws them again from zero: it goes through the handle (update / set),
   so lines morph, slices change size, the needle swings and rows glide to their new places. */
import { forwardRef } from 'react';
import * as C from '@gecko-ui-kit/components';
import { h, mounted, changedOnly, same } from './core.js';

/**
 * <LineChart labels={months} series={[{ name: 'Walk-in', data: [...] }, { name: 'Online', data: [...] }]} format={baht} />
 * Same as lineChart(el, options). New labels / series morph in place (update): points slide to the new values,
 * added or removed series fade. ref → { labels, series, update(), highlight(i), toggle(name, on?), el }.
 */
export const LineChart = mounted('LineChart', C.lineChart, {
  update(c, next, prev) {
    if (!changedOnly(next, prev, ['labels', 'series'])) return false;
    c.update({ labels: next.labels || [], series: next.series || [] });
    return true;
  },
});

/**
 * <Donut data={[{ label: 'Scooters', value: 48 }, …]} centre="Bikes" onSelect={(i, item) => …} />
 * Same as donut(el, options). New data morphs the slices to their new shares (set, matched by label).
 * ref → { data, total, selected, set(data), select(index | label | -1), el }.
 */
export const Donut = mounted('Donut', C.donut, {
  update(d, next, prev) {
    if (changedOnly(next, prev, ['data'])) { d.set(next.data || []); return true; }
    return false;
  },
});

/**
 * <Gauge value={sales} max={1200} goal={1000} label="Today's sales" />
 * Same as gauge(el, options). A new value swings the needle from where it is now (set). ref → { value, set(v), el }.
 */
export const Gauge = mounted('Gauge', C.gauge, {
  update(gg, next, prev) {
    if (changedOnly(next, prev, ['value'])) { gg.set(next.value ?? 0); return true; }
    return false;
  },
});

/**
 * <Leaderboard items={[{ id: 'malee', label: 'Malee', value: 42, sub: 'Front desk' }, …]} max={5} />
 * Same as leaderboard(el, options). New items: rows glide to their new ranks, bars stretch, numbers count (set).
 * ref → { items, set(items), el }.
 */
export const Leaderboard = mounted('Leaderboard', C.leaderboard, {
  update(lb, next, prev) {
    if (changedOnly(next, prev, ['items'])) { lb.set(next.items || []); return true; }
    return false;
  },
});

/* 'YYYY-MM-DD' of a local Date, so end={new Date()} on every render does not count as new data. */
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayOf = (v) => (v instanceof Date ? ymd(v) : v);

/**
 * <Heatmap data={[{ date: '2026-12-03', value: 14 }, …]} weeks={26} value={day} onSelect={(d) => setDay(d.date)} />
 * Same as heatmap(el, options). New data re-shades every square in a ripple (set). `value` picks a day in place
 * (select; defaultValue only at the start). ref → { value, set(data), select(date | null), el }.
 */
export const Heatmap = mounted('Heatmap', (el, o) => {
  const { value, defaultValue, ...opts } = o;
  const hm = C.heatmap(el, opts);
  const pick = value !== undefined ? value : defaultValue;
  if (hm && pick != null) hm.select(pick);
  return hm;
}, {
  options: (o) => ({ ...o, end: dayOf(o.end), value: dayOf(o.value), defaultValue: dayOf(o.defaultValue) }),
  update(hm, next, prev) {
    if (!changedOnly(next, prev, ['data', 'value', 'defaultValue'])) return false;
    if (!same(next.data, prev.data)) hm.set(next.data || []);
    if (!same(next.value, prev.value)) hm.select(next.value ?? null);   // defaultValue is only read at the start
    return true;
  },
});

/* `title` is a host prop in core (it would land on the element as a tooltip): AdStats takes its own title through
   another name and gives it back before the vanilla code sees it. */
const TITLE = '__geckoTitle';
const takeTitle = (o) => { const { [TITLE]: t, ...r } = o; if (t !== undefined) r.title = t; return r; };
const adDays = (o) => { const r = takeTitle(o); ['start', 'end', 'today'].forEach((k) => { if (r[k] instanceof Date) r[k] = ymd(r[k]); }); return r; };

const AdStatsInner = mounted('AdStats', (el, o) => C.adStats(el, o), {
  options: adDays,   // a Date made on every render (today={new Date()}) is the same day, not new data
  update(ad, next, prev) {
    const ch = {};
    for (const k of new Set([...Object.keys(next), ...Object.keys(prev)])) {
      if (same(next[k], prev[k])) continue;
      if (!(k in next)) return false;
      ch[k] = next[k];
    }
    ad.update(ch);
    return true;
  },
});
/**
 * <AdStats title="Honda Click · boost" daily={days} previous={lastWeek} spend={420} start="2026-12-01" end="2026-12-14"
 *   actions={['pause', 'extend']} format={baht} onAction={(id) => api.campaign(id)} />
 * Same as adStats(el, options): impressions, clicks, click rate, spend and cost per click count up with ▲ / ▼ against
 * the previous period, a daily chart draws in, and the campaign's days and status sit at the bottom. New props go
 * through update(): numbers count from where they were and the chart morphs. onAction(id, ad) may return a promise.
 * ref → { totals, status, el }.
 */
export const AdStats = forwardRef(function AdStats({ title, ...rest }, ref) { return h(AdStatsInner, { ...rest, [TITLE]: title, ref }); });
AdStats.displayName = 'AdStats';
