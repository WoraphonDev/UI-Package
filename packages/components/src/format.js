/* One set of formatters for the whole app: money, numbers, dates, ranges, "3 days ago", durations, file sizes, lists.
   They follow setLocale() from @gecko-ui-kit/motion (Thai: พ.ศ. years and Thai month names; Chinese; Russian…), so an
   app's own text matches the kit's pieces. Before setLocale they use 'en' (the same on a server and in the browser, so
   server HTML and the browser agree). Every function also takes { locale } to override it for one call.
   Runs anywhere (no window or document); Intl objects are made once per locale + options and kept.

     format comes from @gecko-ui-kit/components:
     format.money(1290)                    // "฿1,290.00" in Thai, "1,290" in English (no currency given)
     format.money(1290, { currency: 'THB', decimals: 0 })
     format.date('2026-12-09')             // "9 ธ.ค. 2569" · format.date(d, { calendar: 'gregory' }) → "9 ธ.ค. 2026"
     format.relative(Date.now() - 3 * 864e5)   // "3 วันที่ผ่านมา" · "3 days ago"
*/
import { getLocale } from '@gecko-ui-kit/motion';

const cache = new Map();
const make = (Kind, locale, opts) => {
  const key = Kind.name + '|' + locale + '|' + JSON.stringify(opts);
  let f = cache.get(key);
  if (!f) { f = new Kind(locale, opts); cache.set(key, f); }
  return f;
};
const loc = (o) => o?.locale || getLocale() || 'en';
const lang = (l) => String(l).toLowerCase().split(/[-_]/)[0];
const DAY = 864e5;
const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'];

/** Date | ms | 'YYYY-MM-DD' (a day, read as UTC so it never shifts a day) | an ISO string → [Date, isDayOnly]. */
const toDate = (d) => {
  if (d instanceof Date) return [d, false];
  if (typeof d === 'number') return [new Date(d), false];
  const s = String(d ?? '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return [new Date(s + 'T00:00:00Z'), true];
  return [new Date(s), false];
};
const dateOpts = (style, time, dayOnly, o) => {
  const out = {};
  if (style === 'short' || style === 'medium' || style === 'long' || style === 'full') out.dateStyle = style;
  if (time && !dayOnly) out.timeStyle = time === true ? 'short' : time;
  if (dayOnly) out.timeZone = 'UTC';
  else if (o.timeZone) out.timeZone = o.timeZone;
  if (o.calendar) out.calendar = o.calendar;
  return out;
};

/** Units for duration(): [key, ms]. */
const UNITS = [['day', DAY], ['hour', 36e5], ['minute', 6e4], ['second', 1e3]];
/** relative(): the largest unit that fits, with thresholds that read naturally ("45 minutes ago", then "1 hour ago"). */
const REL = [['year', 365 * DAY, 330 * DAY], ['month', 30 * DAY, 26 * DAY], ['week', 7 * DAY, 7 * DAY], ['day', DAY, 22 * 36e5], ['hour', 36e5, 45 * 6e4], ['minute', 6e4, 45e3], ['second', 1e3, 0]];

export const format = {
  /** Money. currency: 'THB', 'USD'… (default THB when the locale is Thai; otherwise a plain number unless you give one).
      decimals: fixed number of decimals (default: the currency's own, 0 for whole amounts when you pass 0). compact: "1.2K". */
  money(n, o = {}) {
    const l = loc(o), currency = o.currency ?? (lang(l) === 'th' ? 'THB' : null);
    const opts = { ...(currency ? { style: 'currency', currency, currencyDisplay: o.display || 'symbol' } : {}), ...(o.decimals != null ? { minimumFractionDigits: o.decimals, maximumFractionDigits: o.decimals } : {}), ...(o.compact ? { notation: 'compact' } : {}) };
    return make(Intl.NumberFormat, l, opts).format(+n || 0);
  },
  /** 1234.5 → "1,234.5". decimals: fixed; compact: "1.2K" / "1.2 พัน". */
  number(n, o = {}) {
    const opts = { ...(o.decimals != null ? { minimumFractionDigits: o.decimals, maximumFractionDigits: o.decimals } : {}), ...(o.compact ? { notation: 'compact' } : {}) };
    return make(Intl.NumberFormat, loc(o), opts).format(+n || 0);
  },
  /** A fraction as a percent: 0.256 → "26%" (decimals: 1 → "25.6%"). */
  percent(n, o = {}) {
    return make(Intl.NumberFormat, loc(o), { style: 'percent', maximumFractionDigits: o.decimals ?? 0, minimumFractionDigits: o.decimals ?? 0 }).format(+n || 0);
  },
  /** A date: style 'short' | 'medium' (default) | 'long' | 'full'; time: true or 'short' | 'medium' to add the time.
      'YYYY-MM-DD' is a day (never shifts with time zones). calendar: 'gregory' turns off the Buddhist year in Thai. */
  date(d, o = {}) {
    const [date, dayOnly] = toDate(d);
    if (isNaN(date)) return '';
    return make(Intl.DateTimeFormat, loc(o), dateOpts(o.style || 'medium', o.time, dayOnly, o)).format(date);
  },
  /** The time of day: "14:30" / "2:30 PM". seconds: true adds them. */
  time(d, o = {}) {
    const [date] = toDate(d);
    if (isNaN(date)) return '';
    return make(Intl.DateTimeFormat, loc(o), { timeStyle: o.seconds ? 'medium' : 'short', ...(o.timeZone ? { timeZone: o.timeZone } : {}) }).format(date);
  },
  /** Two dates as one range, shared parts written once: "9–12 ธ.ค. 2569", "Dec 30, 2026 – Jan 2, 2027". */
  range(start, end, o = {}) {
    const [a, dayA] = toDate(start), [b, dayB] = toDate(end ?? start);
    if (isNaN(a)) return '';
    if (isNaN(b)) return format.date(start, o);
    const f = make(Intl.DateTimeFormat, loc(o), dateOpts(o.style || 'medium', o.time, dayA && dayB, o));
    return f.formatRange ? f.formatRange(a, b) : `${f.format(a)} – ${f.format(b)}`;
  },
  /** How long ago or from now: "3 days ago", "in 2 hours", "yesterday", "now". now: the moment to count from. */
  relative(d, o = {}) {
    const [date] = toDate(d);
    if (isNaN(date)) return '';
    const diff = date - (o.now != null ? +toDate(o.now)[0] : Date.now()), abs = Math.abs(diff);
    const f = make(Intl.RelativeTimeFormat, loc(o), { numeric: o.numeric || 'auto', style: o.style || 'long' });
    for (const [unit, ms, from] of REL) if (abs >= from) return f.format(Math.round(diff / ms), unit);
    return f.format(0, 'second');
  },
  /** A length of time: ms or { days, hours, minutes, seconds } → "2 hours, 30 minutes" / "2 ชม. 30 นาที" (style: 'long' | 'short' | 'narrow').
      largest: how many units to show (default 2). */
  duration(v, o = {}) {
    const l = loc(o), style = o.style || 'long';
    let ms = typeof v === 'number' ? v : UNITS.reduce((t, [k, m]) => t + (+v?.[k + 's'] || +v?.[k] || 0) * m, 0);
    ms = Math.max(0, Math.round(ms));
    const parts = [];
    for (const [unit, m] of UNITS) {
      const n = Math.floor(ms / m); ms -= n * m;
      if (n && parts.length < (o.largest ?? 2)) parts.push(make(Intl.NumberFormat, l, { style: 'unit', unit, unitDisplay: style }).format(n));
    }
    if (!parts.length) return make(Intl.NumberFormat, l, { style: 'unit', unit: o.zero || 'minute', unitDisplay: style }).format(0);
    return make(Intl.ListFormat, l, { type: 'unit', style: style === 'long' ? 'long' : 'narrow' }).format(parts);
  },
  /** A file size, 1024 to a kilobyte: 1536 → "1.5 kB" / "1,5 КБ". */
  bytes(n, o = {}) {
    let v = Math.max(0, +n || 0), i = 0;
    while (v >= 1024 && i < BYTE_UNITS.length - 1) { v /= 1024; i++; }
    return make(Intl.NumberFormat, loc(o), { style: 'unit', unit: BYTE_UNITS[i], unitDisplay: !i && !o.style ? 'long' : o.style || 'short', maximumFractionDigits: v >= 10 || !i ? 0 : 1 }).format(v);
  },
  /** ['a', 'b', 'c'] → "a, b and c" / "a b และc". type: 'conjunction' (and, default) | 'disjunction' (or). */
  list(items, o = {}) {
    return make(Intl.ListFormat, loc(o), { type: o.type || 'conjunction', style: o.style || 'long' }).format((items || []).map(String));
  },
};
