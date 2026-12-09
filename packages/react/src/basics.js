'use client';
/* Markup pieces from @gecko-ui-kit/components as React components: they draw the same HTML as the
   vanilla builders (btn(), tag(), card()…), so the same CSS styles them. Progress bits (Meter, Ring, Steps,
   Bars) animate with the motion helpers from @gecko-ui-kit/motion when they appear and when the value changes. */
import { forwardRef, useRef, useState, version as REACT_VERSION } from 'react';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import { iconSprite } from '@gecko-ui-kit/icons';
import { h, cx, iconNode, useMotion, useControllable, useIsoLayoutEffect } from './core.js';
import { assignRef } from './internal.js';

const has = (x) => x != null && x !== false && x !== '';

/* ---------- spinner ---------- */
const SPIN_TONES = ['accent', 'ink', 'muted', 'good', 'warn', 'bad', 'current'];
/**
 * <Spinner size={28} tone="accent" label="Loading bookings…" stack />
 * Same markup as spinner({ size, tone, speed, track, label, stack, words, decorative }): an orbit loader.
 */
export const Spinner = forwardRef(function Spinner({ size, tone = 'accent', speed = 1, track = true, label, stack = false, words, decorative = false, className, style, ...rest }, ref) {
  // reduceMotion(true) forced from code: the CSS media query covers the OS setting, this covers the rest (after mount, so the server HTML matches)
  const [still, setStill] = useState(false);
  useIsoLayoutEffect(() => { if (M.RM()) setStill(true); }, []);
  const t = SPIN_TONES.includes(tone) ? tone : 'accent';
  const st = { ...style };
  if (has(size)) st.fontSize = typeof size === 'number' ? size + 'px' : size;
  if (+speed && +speed !== 1) st['--gk-orb-speed'] = +speed + 's';
  const text = has(label) ? h('span', { className: 'gk-orb__label' }, label)
    : decorative ? null : h('span', { className: 'gk-orb__sr' }, words?.loading ?? 'Loading…');
  return h('span', {
    ref, ...(decorative ? { 'aria-hidden': true } : { role: 'status' }), ...rest, style: st,
    className: cx('gk-orb', 'gk-orb--' + t, track === false && 'gk-orb--bare', stack && has(label) && 'gk-orb--stack', still && 'gk-orb--still', className),
  }, h('span', { className: 'gk-orb__dial', 'aria-hidden': true }, h('span', { className: 'gk-orb__spin' })), text);
});

/* ---------- buttons ---------- */
/**
 * <Button variant="primary" size="sm" icon="check" onClick={save}>Save</Button>
 * Same as btn('Save', { variant, size, icon, iconRight, block, magnetic }). Any other prop goes on the <button>.
 * busy: locks the button (disabled + aria-busy), swaps the icon for a spinner and the label for busyText.
 */
export const Button = forwardRef(function Button({ variant, size, icon, iconRight, block, magnetic, busy = false, busyText, type = 'button', className, children, disabled, ...rest }, ref) {
  const mag = useMotion((el) => (magnetic ? M.magnetic(el) : undefined), [magnetic]);
  const setRef = (el) => { mag.current = el; assignRef(ref, el); };
  const label = busy && has(busyText) ? busyText : children;
  const spin = busy ? h(Spinner, { size: '1.15em', tone: 'current', decorative: true }) : null;
  return h('button', {
    ref: setRef, type, ...rest, disabled: disabled || busy || undefined, 'aria-busy': busy || undefined,
    className: cx('gk-btn', variant && 'gk-btn--' + variant, size && 'gk-btn--' + size, block && 'gk-btn--block', magnetic && 'gk-magnetic', className),
  }, busy ? (icon || !iconRight ? spin : null) : iconNode(icon),
  label != null && label !== false ? h('span', null, label) : null,
  busy && !icon && iconRight ? spin : iconNode(iconRight));
});

/**
 * <IconButton icon="bell" label="Notifications" size="sm" />
 * Same as iconBtn(icon, label, { size }). Pass pressed / defaultPressed to make it an on/off button
 * (aria-pressed, pops when pressed): onChange(pressed, event).
 */
export const IconButton = forwardRef(function IconButton({ icon, label, size, pressed, defaultPressed, onChange, onClick, type = 'button', className, children, ...rest }, ref) {
  const toggle = pressed !== undefined || defaultPressed !== undefined;
  const [on, setOn] = useControllable(pressed === undefined ? undefined : !!pressed, !!defaultPressed, onChange);
  return h('button', {
    ref, type, 'aria-label': label, ...(toggle ? { 'aria-pressed': on } : null), ...rest,
    className: cx('gk-iconbtn', size && 'gk-iconbtn--' + size, className),
    onClick: (e) => {
      onClick?.(e);
      if (!toggle || e.defaultPrevented) return;
      M.pop(e.currentTarget); setOn(!on, e);
    },
  }, iconNode(icon), children);
});

/* ---------- labels ---------- */
/** <Tag tone="good">Paid</Tag> — same as tag('Paid', 'good', dot). tone: good | warn | bad | accent | plain */
export const Tag = forwardRef(function Tag({ tone = 'plain', dot = true, icon, className, children, ...rest }, ref) {
  return h('span', { ref, ...rest, className: cx('gk-tag', 'gk-tag--' + (tone || 'plain'), className) }, dot && !icon ? h('i') : null, iconNode(icon), children);
});

/** <Badge tone="accent">3</Badge> — same as badge(3, 'accent'). */
export const Badge = forwardRef(function Badge({ tone, className, children, ...rest }, ref) {
  return h('span', { ref, ...rest, className: cx('gk-badge', tone && 'gk-badge--' + tone, className) }, children);
});

/* ---------- people ---------- */
/**
 * <Avatar name="Pim Wong" tone="teal" size="sm" online />
 * Same as av({ name, ini, tone }, size, online). No name and no ini: an empty "open slot" circle with a plus.
 */
export const Avatar = forwardRef(function Avatar({ name, ini, tone, size, online = false, className, ...rest }, ref) {
  if (!has(name) && !has(ini)) return h('span', { ref, ...rest, className: cx('gk-av', 'gk-av--open', size && 'gk-av--' + size, className) }, iconNode('plus'));
  return h('span', { ref, title: name, ...rest, className: cx('gk-av', 'gk-av--' + (tone || 'indigo'), size && 'gk-av--' + size, className) },
    ini ?? C.initials(name || ''), online ? h('i', { className: 'gk-av__on' }) : null);
});

/** <AvatarGroup people={team} max={4} /> — same as avs(people, max): small overlapping avatars, then "+N". */
export const AvatarGroup = forwardRef(function AvatarGroup({ people = [], max = 4, className, ...rest }, ref) {
  return h('span', { ref, ...rest, className: cx('gk-avs', className) },
    people.slice(0, max).map((p, i) => h(Avatar, { key: p.id ?? p.name ?? i, name: p.name, ini: p.ini, tone: p.tone, size: 'sm' })),
    people.length > max ? h('span', { className: 'gk-av gk-av--sm gk-av--more' }, '+' + (people.length - max)) : null);
});

/** <Cell name="Pim Wong" tone="teal" sub="Mechanic" online /> — same as cell(person, sub): avatar + name + small line. */
export const Cell = forwardRef(function Cell({ name, ini, tone, sub, online = false, className, ...rest }, ref) {
  return h('span', { ref, ...rest, className: cx('gk-cell', className) },
    h(Avatar, { name, ini, tone, online }),
    h('span', { className: 'gk-cell__text' }, h('b', null, name ?? ''), sub !== undefined && sub !== null ? h('small', null, sub) : null));
});

/* ---------- cards ---------- */
/** <CardHead title="Today" sub="12 bookings" right={<Button size="sm">See all</Button>} /> — same as chead(title, sub, right). */
export const CardHead = forwardRef(function CardHead({ title, sub, right, className, ...rest }, ref) {
  return h('div', { ref, ...rest, className: cx('gk-chead', className) },
    h('div', { className: 'gk-chead__text' }, h('h2', null, title), has(sub) ? h('p', null, sub) : null),
    has(right) ? h('div', { className: 'gk-chead__right' }, right) : null);
});

/**
 * <Card title="Today" sub="12 bookings" right={…} lift flush>…body…</Card>
 * Same as card({ title, sub, right, body, flush, lift }): a <section class="gk-card">; the head shows when title is set.
 */
export const Card = forwardRef(function Card({ title, sub, right, flush = false, lift = false, className, children, ...rest }, ref) {
  const el = useMotion((n) => (lift ? M.lift(n) : undefined), [lift]);
  return h('section', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, ...(lift ? { 'data-lift': '' } : null), ...rest,
    className: cx('gk-card', flush && 'gk-card--flush', className),
  }, has(title) ? h(CardHead, { title, sub, right }) : null, children);
});

/** <Kpi label="Revenue" value="฿48,250" sub="This month" tone="good" /> — same as kpi(label, value, sub, cls). */
export const Kpi = forwardRef(function Kpi({ label, value, sub, tone, className, ...rest }, ref) {
  return h('div', { ref, ...rest, className: cx('gk-kpi', tone && 'gk-kpi--' + tone, className) },
    h('small', null, label), h('b', null, value), has(sub) ? h('span', { className: 'gk-kpi__sub' }, sub) : null);
});

/** <Empty icon="inbox" title="No bookings yet" body="New ones show up here." action={<Button>New booking</Button>} /> — same as empty(icon, title, body, action). */
export const Empty = forwardRef(function Empty({ icon = 'inbox', title, body, action, className, children, ...rest }, ref) {
  return h('div', { ref, ...rest, className: cx('gk-empty', className) },
    h('span', { className: 'gk-empty__icon' }, iconNode(icon)), h('b', null, title), has(body) ? h('p', null, body) : null, action ?? null, children);
});

/* ---------- table ---------- */
/**
 * A table styled by .gk-table, inside .gk-table-wrap (scrolls sideways on small screens).
 * Data:     <Table columns={[{ key: 'bike', title: 'Bike' }, { key: 'days', title: 'Days', align: 'right' }]} rows={bookings} rowKey="id" />
 * Your own: <Table><thead>…</thead><tbody>…</tbody></Table>
 * slideRows: rows slide in when they first appear (also rows added later).
 */
export const Table = forwardRef(function Table({ columns, rows, rowKey = 'id', foot, wrap = true, slideRows = false, className, children, ...rest }, ref) {
  const el = useRef(null), seen = useRef(null), tweens = useRef([]);
  useIsoLayoutEffect(() => {
    if (!slideRows || !el.current) return;
    seen.current ||= new WeakSet();
    const fresh = [...el.current.querySelectorAll('tbody > tr')].filter((r) => !seen.current.has(r));
    fresh.forEach((r) => seen.current.add(r));
    if (fresh.length) tweens.current = [...tweens.current.filter((t) => t.isActive()), M.slide(fresh, { y: 10, stagger: 0.04 })];
  });
  useIsoLayoutEffect(() => () => { tweens.current.forEach((t) => t.progress(1).kill()); tweens.current = []; seen.current = null; }, []);
  const key = (r, i) => (typeof rowKey === 'function' ? rowKey(r, i) : r?.[rowKey] ?? i);
  const al = (c) => (c.align === 'right' ? 'gk-r' : undefined);
  const body = columns ? [
    h('thead', { key: 'h' }, h('tr', null, columns.map((c) => h('th', { key: c.key, className: cx(al(c), c.className) || undefined }, c.title ?? c.key)))),
    h('tbody', { key: 'b' }, (rows || []).map((r, i) => h('tr', { key: key(r, i) },
      columns.map((c) => h('td', { key: c.key, className: cx(al(c), c.className) || undefined }, c.render ? c.render(r, i) : r?.[c.key]))))),
    foot ? h('tfoot', { key: 'f' }, foot) : null,
  ] : children;
  const table = h('table', { ref: (n) => { el.current = n; assignRef(ref, n); }, ...rest, className: cx('gk-table', className) }, body);
  return wrap ? h('div', { className: 'gk-table-wrap' }, table) : table;
});

/* ---------- progress ---------- */
const clamp01 = (f) => Math.max(0, Math.min(1, +f || 0));

/** <Meter value={0.7} tone="good" /> — same as meter(0.7, 'good'): fills from 0 when it appears, glides when value changes. */
export const Meter = forwardRef(function Meter({ value = 0, tone, delay = 0.15, className, ...rest }, ref) {
  const bar = useRef(null), prev = useRef(null);
  const f = clamp01(value);
  useIsoLayoutEffect(() => {
    const first = prev.current === null; prev.current = f;
    const tw = first ? M.meter(bar.current, f, delay)
      : M.g.to(bar.current, { scaleX: f, duration: M.D(0.75), ease: 'expo.out', transformOrigin: '0 50%', overwrite: 'auto' });
    return () => { tw?.progress(1); tw?.kill(); };
  }, [f]);
  useIsoLayoutEffect(() => () => { prev.current = null; }, []);
  return h('span', { ref, ...rest, className: cx('gk-meter', tone && 'gk-is-' + tone, className) },
    h('i', { ref: bar, 'data-f': f, style: { transform: 'scaleX(0)' } }));
});

/**
 * <Ring value={0.72} size={56} stroke={6} label="72%" /> — same as ring(0.72, 56, 6, label):
 * the circle sweeps on from 0, and from the last value when value changes.
 */
export const Ring = forwardRef(function Ring({ value = 0, size = 56, stroke = 6, label, className, style, ...rest }, ref) {
  const fg = useRef(null), prev = useRef(null);
  const f = clamp01(value), r = (size - stroke) / 2, len = 2 * Math.PI * r, c = size / 2;
  useIsoLayoutEffect(() => {
    const from = prev.current ?? 0, first = prev.current === null; prev.current = f;
    const tw = M.ring(fg.current, f, { from, delay: first ? 0.2 : 0 });
    return () => { tw?.progress(1); tw?.kill(); };
  }, [f, len]);
  useIsoLayoutEffect(() => () => { prev.current = null; }, []);
  return h('span', { ref, ...rest, className: cx('gk-ring', className), style: { width: size, height: size, ...style } },
    h('svg', { viewBox: `0 0 ${size} ${size}` },
      h('circle', { cx: c, cy: c, r, strokeWidth: stroke, className: 'gk-ring__bg' }),
      h('circle', { ref: fg, cx: c, cy: c, r, strokeWidth: stroke, className: 'gk-ring__fg', 'data-len': len, 'data-f': f, strokeDasharray: len, strokeDashoffset: len })),
    h('b', null, label));
});

/**
 * <Steps labels={['Bike', 'Dates', 'Pay']} now={1} /> — same as steps(labels, now): done steps get a tick,
 * the bars fill up to `now`, and the new dot pops when now changes.
 */
export const Steps = forwardRef(function Steps({ labels = [], now = 0, className, ...rest }, ref) {
  const el = useRef(null), prev = useRef(null);
  useIsoLayoutEffect(() => {
    const p = prev.current === null ? now : prev.current; prev.current = now;
    M.steps(el.current, now, p);
    const parts = el.current ? [...el.current.querySelectorAll('.gk-steps__fill, .gk-steps__dot')] : [];
    return () => { M.g.getTweensOf(parts).forEach((t) => t.progress(1).kill()); };
  }, [now, labels.length]);
  useIsoLayoutEffect(() => () => { prev.current = null; }, []);
  return h('ol', { ref: (n) => { el.current = n; assignRef(ref, n); }, ...rest, className: cx('gk-steps', className) },
    labels.map((l, i) => h('li', { key: i, className: i < now ? 'gk-is-done' : i === now ? 'gk-is-now' : undefined, 'aria-current': i === now ? 'step' : undefined },
      h('span', { className: 'gk-steps__dot' }, iconNode('check')),
      i < labels.length - 1 ? h('span', { className: 'gk-steps__bar' }, h('i', { className: 'gk-steps__fill', style: { transform: 'scaleX(0)' } })) : null,
      h('small', null, l))));
});

/* Bars has no stylesheet of its own in the library yet, so its look is written inline (same look as the
   playground's "Bars, meter & ring" chart). The class names are there for your own CSS. */
const BAR_S = {
  root: { display: 'flex', gap: 8, width: '100%' },
  col: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 },
  track: { position: 'relative', flex: 1, width: '100%' },
  bar: { position: 'absolute', inset: 0, borderRadius: '7px 7px 3px 3px', transform: 'scaleY(0)', transformOrigin: '50% 100%', transition: 'background .4s' },
  v: { position: 'absolute', left: 0, right: 0, paddingBottom: 4, textAlign: 'center', fontSize: 11, fontWeight: 'var(--gk-w-bold)', color: 'var(--gk-ink-2)', fontVariantNumeric: 'tabular-nums', transition: 'bottom .75s var(--gk-ease-in-out, ease)' },
  label: { color: 'var(--gk-muted)', fontSize: 11, fontWeight: 'var(--gk-w-semibold)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
};
/**
 * <Bars values={[12, 30, 22]} labels={['Mon', 'Tue', 'Wed']} max={40} showValues />
 * A small column chart on bars(els, values, max): the bars grow up from the baseline, then morph when values change.
 */
export const Bars = forwardRef(function Bars({ values = [], max, labels, showValues = false, format = (v) => v, highlightTop = true, height = 210, label, className, style, ...rest }, ref) {
  const el = useRef(null), first = useRef(true);
  const top = Math.max(0, ...values.map((v) => +v || 0));
  const m = max ?? (top || 1);
  const key = values.join(',') + '|' + m;
  useIsoLayoutEffect(() => {
    const bars = el.current ? [...el.current.querySelectorAll('.gk-bars__bar')] : [];
    M.bars(bars, values, m, { first: first.current }); first.current = false;
    return () => { M.g.getTweensOf(bars).forEach((t) => t.progress(1).kill()); };
  }, [key]);
  useIsoLayoutEffect(() => () => { first.current = true; }, []);
  return h('div', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, role: 'img', 'aria-label': label ?? values.map((v, i) => (labels?.[i] != null ? `${labels[i]}: ${v}` : v)).join(', '), ...rest,
    className: cx('gk-bars', className), style: { ...BAR_S.root, height, ...style },
  }, values.map((v, i) => {
    const isTop = highlightTop && +v === top && top > 0;
    return h('div', { key: i, className: cx('gk-bars__col', isTop && 'gk-is-top'), style: BAR_S.col },
      h('span', { className: 'gk-bars__track', style: BAR_S.track },
        h('i', { className: 'gk-bars__bar', style: { ...BAR_S.bar, background: isTop || !highlightTop ? 'var(--gk-accent)' : 'color-mix(in oklab, var(--gk-accent) 35%, var(--gk-card))' } }),
        showValues ? h('b', { className: 'gk-bars__v', 'aria-hidden': true, style: { ...BAR_S.v, bottom: Math.min(100, ((+v || 0) / m) * 100) + '%' } }, format(v, i)) : null),
      labels?.[i] != null ? h('small', { className: 'gk-bars__label', style: BAR_S.label }, labels[i]) : null);
  }));
});

/* ---------- form fields ---------- */
/** <Field label="Email" hint="We only use it for reminders."><Input type="email" /></Field> — same as field(label, control, hint). invalid: red border + red hint. */
export const Field = forwardRef(function Field({ label, hint, invalid = false, className, children, ...rest }, ref) {
  return h('label', { ref, ...rest, className: cx('gk-field', invalid && 'gk-is-bad', className) },
    h('span', null, label), children, has(hint) ? h('small', { className: 'gk-field__hint' }, hint) : null);
});

/** <Input type="email" placeholder="you@shop.com" size="sm" /> — same as input({ type, value, placeholder }): an <input class="gk-input">. Every <input> prop works. */
export const Input = forwardRef(function Input({ size, type = 'text', className, ...rest }, ref) {
  return h('input', { ref, type, ...rest, className: cx('gk-input', size && 'gk-input--' + size, className) });
});

/**
 * <Textarea rows={3} autoGrow={6} /> — a <textarea class="gk-input">. autoGrow: the box gets taller with each line,
 * up to that many lines (true = 6), then scrolls.
 */
export const Textarea = forwardRef(function Textarea({ autoGrow = false, size, className, style, onInput, ...rest }, ref) {
  const el = useRef(null);
  const maxLines = autoGrow === true ? 6 : +autoGrow || 0;
  const fit = () => {
    const ta = el.current; if (!ta || !maxLines) return;
    const s = getComputedStyle(ta), line = parseFloat(s.lineHeight) || 20;
    const border = ta.offsetHeight - ta.clientHeight;
    const max = line * maxLines + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + border;
    ta.style.height = 'auto';
    const full = ta.scrollHeight + border;
    ta.style.height = Math.min(full, max) + 'px';
    ta.style.overflowY = full > max ? 'auto' : 'hidden';
  };
  useIsoLayoutEffect(() => {
    fit();
    const ta = el.current;
    return () => { if (ta && maxLines) { ta.style.height = ''; ta.style.overflowY = ''; } };
  }, [maxLines, rest.value]);
  return h('textarea', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, ...rest,
    style: maxLines ? { resize: 'none', ...style } : style,
    onInput: (e) => { onInput?.(e); fit(); },
    className: cx('gk-input', size && 'gk-input--' + size, className),
  });
});

/* ---------- image ---------- */
// React 19 knows fetchPriority; React 18 only passes the lowercase attribute through without a warning
const FETCH_PRIORITY = /^18\./.test(REACT_VERSION || '') ? 'fetchpriority' : 'fetchPriority';
/**
 * <Img src="/bikes/cb500x.jpg" alt="Honda CB500X" width={800} height={600} sizes="(max-width: 640px) 100vw, 400px" priority />
 * Same markup as img({ src, alt, width, height, ratio, sizes, widths, priority, placeholder, fit, quality, loader }):
 * keeps its space, loads lazily, and with setImageLoader(loaders.cloudflare()) gets a srcset.
 */
export const Img = forwardRef(function Img({ src, alt = '', width, height, ratio, sizes, widths, priority = false, placeholder, fit, quality, loader, className, style, ...rest }, ref) {
  const w = +width || 0, hh = +height || 0;
  const offer = widths || (w ? [w, w * 2, ...C.IMG_WIDTHS.filter((x) => x > w && x < w * 2)].sort((a, b) => a - b) : undefined);
  const v = C.imgSet(src, { widths: offer, sizes: sizes || (w ? `(max-width: ${w}px) 100vw, ${w}px` : ''), quality, ...(loader !== undefined ? { loader } : null) });
  const st = { ...style };
  if (has(ratio)) st.aspectRatio = String(ratio);
  if (has(fit)) st.objectFit = fit;
  if (has(placeholder)) st.background = /^(data:|https?:|\/)/.test(placeholder) ? `center/cover no-repeat url("${String(placeholder).replace(/["\\]/g, '')}")` : placeholder;
  return h('img', {
    ref, ...rest, className: cx('gk-img', className), src: v.src, ...(v.srcset ? { srcSet: v.srcset, sizes: v.sizes || undefined } : null),
    alt, width: w || undefined, height: hh || undefined, style: Object.keys(st).length ? st : undefined,
    ...(priority ? { loading: 'eager', [FETCH_PRIORITY]: 'high' } : { loading: 'lazy', decoding: 'async' }),
  });
});

/* ---------- icon sprite ---------- */
const SPRITE_STYLE = { position: 'absolute', width: 0, height: 0, overflow: 'hidden' };
/** The <symbol>s of iconSprite(names), without the outer <svg>. */
const spriteSymbols = (names) => { const s = iconSprite(names); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); };
/**
 * <IconSprite names={['search', 'pin']} /> once near the top of the page: each icon once, as a hidden <symbol>.
 * With setIconMode('sprite') from @gecko-ui-kit/icons, the icons the vanilla pieces draw point at it (<use href="#gk-i-pin"/>).
 * Leave names out for every icon.
 */
export function IconSprite({ names }) {
  return h('svg', {
    xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': 'true', focusable: 'false', style: SPRITE_STYLE,
    dangerouslySetInnerHTML: { __html: spriteSymbols(names) },
  });
}
