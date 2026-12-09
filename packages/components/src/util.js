/* Small helpers the components share, so each one is written once. Internal: import them from './util.js' inside
   src/; they are not part of the package's public exports (formatBytes is, through usagebar.js). */
import { g, RM } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';


/* ---------- numbers ---------- */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Round to 2 decimals (for SVG coordinates and the like). */
export const r2 = (v) => Math.round(v * 100) / 100;
/** How many decimals a number was given with, at most 2 (1.5 → 1, 2 → 0). */
export const decimals = (v) => { const s = String(v), i = s.indexOf('.'); return i < 0 || /e/i.test(s) ? 0 : Math.min(2, s.length - i - 1); };
/** A money / number formatter from options: o.format(n) when given, else n.toLocaleString(o.locale). */
export const money = (o) => (n) => (typeof o.format === 'function' ? String(o.format(n)) : Number(n).toLocaleString(o.locale));

const KB = 1024, MB = KB * 1024, GB = MB * 1024, TB = GB * 1024;
/** 1536 → "1.5 KB", 52428800 → "50 MB". */
export const formatBytes = (b) => {
  b = Math.max(0, +b || 0);
  const one = (v, u) => `${v >= 10 ? Math.round(v) : Math.round(v * 10) / 10} ${u}`;
  return b < KB ? `${Math.round(b)} B` : b < MB ? one(b / KB, 'KB') : b < GB ? one(b / MB, 'MB') : b < TB ? one(b / GB, 'GB') : one(b / TB, 'TB');
};
export { MB };

/* ---------- text ---------- */
/** Lower case without accents, for searching ("Café" → "cafe"). */
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** A WORDS entry: a function called with v, or a string with {name} gaps filled from v. */
export const fill = (w, v = {}) => (typeof w === 'function' ? w(v) : String(w ?? '').replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m)));
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- objects and ids ---------- */
/** Only the keys that were given (undefined ones dropped), so they can be spread over defaults. */
export const given = (x) => Object.fromEntries(Object.entries(x || {}).filter(([, v]) => v !== undefined));
/** Same contents, functions compared by their source (for "did these options really change?"). */
export const sig = (x) => JSON.stringify(x, (k, v) => (typeof v === 'function' ? String(v) : v));
let seq = 0;
/** A short id that is unique on the page: uid('pu') → "pu…". */
export const uid = (prefix = 'gk') => `${prefix}${Date.now().toString(36)}${(seq++).toString(36)}`;

/* ---------- colours ---------- */
export const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const TONE_VARS = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)', ink: 'var(--gk-ink-2)', muted: 'var(--gk-muted)' };
/** Colours given in turn to series that name none. */
export const AUTO = ['var(--gk-accent)', 'var(--gk-hue-teal)', 'var(--gk-hue-amber)', 'var(--gk-hue-rose)', 'var(--gk-hue-sky)', 'var(--gk-hue-green)', 'var(--gk-hue-violet)', 'var(--gk-hue-slate)'];
/** A tone ('good'), a hue ('teal') or any CSS colour → a CSS colour; fallback when none is given or it looks unsafe. */
export const toColor = (t, fallback = '') => {
  if (!t) return fallback;
  if (TONE_VARS[t]) return TONE_VARS[t];
  if (HUES.includes(t)) return `var(--gk-hue-${t})`;
  return /^[#\w\s(),.%-]+$/.test(String(t)) ? String(t) : fallback;
};
/** The colour of series k: its own tone / colour, or the next AUTO colour. */
export const autoColor = (t, k) => toColor(t, AUTO[k % AUTO.length]);

/* ---------- dates (whole days, counted from 1970-01-01 in UTC) ---------- */
export const DAY = 864e5;
/** 'YYYY-MM-DD', a Date or a day number → a day number; anything else → null. */
export const toN = (v) => {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? Math.floor(v) : null;
  if (v instanceof Date) return Number.isNaN(+v) ? null : Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) / DAY;
  const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
  return y && m && d ? Date.UTC(y, m - 1, d) / DAY : null;
};
/** Day number → 'YYYY-MM-DD' (null stays null). */
export const toS = (n) => (n == null ? null : new Date(n * DAY).toISOString().slice(0, 10));
/** Day number → { y, m (0–11), d, w (0 = Sunday) }. */
export const dayParts = (n) => { const d = new Date(n * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
export const monthOf = (n) => { const p = dayParts(n); return Date.UTC(p.y, p.m, 1) / DAY; };
/** "December 2026" in the given locale, first letter up only (CSS capitalize would also turn Russian "г." into "Г."). */
export const monthTitle = (n, locale) => {
  const t = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(n * DAY));
  return t.charAt(0).toLocaleUpperCase(locale) + t.slice(1);
};
export const addMonths = (first, k) => { const p = dayParts(first); return Date.UTC(p.y, p.m + k, 1) / DAY; };
export const daysIn = (first) => { const p = dayParts(first); return new Date(Date.UTC(p.y, p.m + 1, 0)).getUTCDate(); };

/* ---------- screen readers ---------- */
/**
 * Say t through a live region node. New words are put in at once; the same words again are emptied first and put
 * back a moment later, so screen readers read them again. speak(node, '') clears it.
 */
export const speak = (node, t = '') => {
  if (!node) return;
  clearTimeout(node.__gkSay);
  t = t == null ? '' : String(t);
  if (!t || node.textContent !== t) { node.textContent = t; return; }
  node.textContent = '';
  node.__gkSay = setTimeout(() => { if (node.isConnected) node.textContent = t; }, 60);
};
/** A hidden polite live line added to root: const say = liveLine(root); say('Saved'). say.el is the node. */
export const liveLine = (root, cls) => {
  const live = document.createElement('span');
  live.className = `gk-mk-sr${cls ? ` ${cls}` : ''}`;
  live.setAttribute('aria-live', 'polite');
  root.append(live);
  const say = (t) => speak(live, t);
  say.el = live;   // put it back with root.append(say.el) after redrawing root
  return say;
};

/* ---------- motion ---------- */
/**
 * FLIP: measure els, run change() (which moves them in the DOM), then slide each from where it was to where it is
 * now. skip: one element left alone (the one being dragged). Nothing slides with reduced motion.
 */
export const flipMove = (els, change, { skip = null, duration = 0.3 } = {}) => {
  const before = new Map([...els].map((x) => [x, x.getBoundingClientRect()]));
  change();
  if (RM()) return;
  before.forEach((r, x) => {
    if (x === skip || !x.isConnected) return;
    const n = x.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) g.fromTo(x, { x: dx, y: dy }, { x: 0, y: 0, duration, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
  });
};

/* ---------- one piece per element ---------- */
/**
 * Building a piece on an element that already holds one replaces the old one: call takeOver(el) before drawing,
 * and own(el, api) once the handle is made. destroy() of the old piece runs once; calling destroy() yourself
 * first is fine too.
 */
export const takeOver = (el) => {
  const old = el?.__gkPiece;
  if (el) el.__gkPiece = null;
  if (!old || typeof old.destroy !== 'function') return;
  // the app already put new content in el (the old piece's element is gone): stop the old piece but keep that content
  const keep = old.el && !el.contains(old.el) ? [...el.childNodes] : null;
  old.destroy();
  if (keep) el.replaceChildren(...keep);
};
export const own = (el, api) => {
  const d = api.destroy;
  if (typeof d === 'function') {
    api.destroy = function destroy(...a) { if (el.__gkPiece === api) el.__gkPiece = null; return d.apply(this, a); };
  }
  el.__gkPiece = api;
  return api;
};

/* ---------- icons ---------- */
/** An icon name → its SVG; a string that starts with '<' is used as it is (trusted SVG markup); '' for nothing. Speed dial and swipe actions. */
export const ico = (v) => (!v ? '' : String(v).trim().startsWith('<') ? v : icon(v));
