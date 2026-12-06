'use client';
/* Text motion from @gecko-ui-kit/motion as React components: TextReveal, Typewriter, Rotator, Shine, Highlighter,
   ScrollReveal, BlurIn, ScrollProgress, Odometer, CountUp.

   Pieces that rewrite their own text (letters, typed text, rolling words and digits) draw their first state on the
   server, then hand the inside of their element to the vanilla code: React never touches that inside again, and new
   props reach the piece through its own handle (retitle, set, go, odometer(el, value)…), so the two never fight.
   Pieces that split React children into words (ScrollReveal words, BlurIn) get a fresh element when the text
   changes. Classes the vanilla code adds to the element (is-typing, is-armed…) survive a className change. */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as M from '@gecko-ui-kit/motion';
import { h, cx, same, stop, changedOnly, useLatest, useIsoLayoutEffect, enhancer } from './core.js';

/* ---------------- small helpers ---------------- */

/** Options with every function swapped for a stable caller of the latest prop. */
const live = (o, latest) => {
  const out = {};
  for (const k in o) { const v = o[k]; out[k] = typeof v === 'function' ? (...a) => latest.current[k]?.(...a) : v; }
  return out;
};
/** An element from a ref, an element or a selector. */
const resolve = (x) => (x && typeof x === 'object' && 'current' in x ? x.current : x) ?? null;
/** The text of children made of strings and numbers ('Hello', ['Hi ', name]). */
const textOf = (c) => (c == null || typeof c === 'boolean' ? '' : Array.isArray(c) ? c.map(textOf).join('') : typeof c === 'object' ? textOf(c.props?.children) : String(c));
/** A fingerprint of children (tags, text and simple props), to know when split words must be drawn again. */
const keyOf = (c) => {
  if (c == null || typeof c === 'boolean') return '';
  if (typeof c === 'string' || typeof c === 'number') return String(c);
  if (Array.isArray(c)) return c.map(keyOf).join('\u0001');
  if (typeof c === 'object' && c.props) {
    const { children, ...p } = c.props;
    const attrs = Object.keys(p).filter((k) => ['string', 'number', 'boolean'].includes(typeof p[k])).map((k) => `${k}=${p[k]}`).join(' ');
    return `<${typeof c.type === 'string' ? c.type : c.type?.displayName || c.type?.name || 'C'} ${attrs}>${keyOf(children)}</>`;
  }
  return '?';
};
/** "a, b and c" (what screen readers hear for a list). The vanilla code writes its own on mount. */
const listText = (items, locale) => {
  if (items.length < 2) return items[0] ?? '';
  try { return new Intl.ListFormat(locale, { type: 'conjunction' }).format(items); } catch { return items.join(', '); }
};
/** Split props into [options, element props]; options left undefined keep the vanilla default. */
const part = (props, keys, defaults = {}) => {
  const o = { ...defaults }, d = {};
  for (const k in props) { if (keys.includes(k)) { if (props[k] !== undefined) o[k] = props[k]; } else d[k] = props[k]; }
  return [o, d];
};

/** Classes the vanilla code added to the element (not ours), so a className change in React keeps them. */
function useKept(el, own, key = '') {
  const mine = useRef({ own, key });
  useIsoLayoutEffect(() => { mine.current = { own, key }; });
  const node = el.current;
  if (!node || mine.current.key !== key) return '';
  const ours = new Set(String(mine.current.own || '').split(/\s+/));
  return [...node.classList].filter((c) => !ours.has(c)).join(' ');
}

/** ref → the vanilla handle's methods and values plus `el` (asHandle), or → the element. */
function useRefTo(ref, el, cur, asHandle) {
  const proxy = useRef(null);
  if (asHandle && !proxy.current) {
    proxy.current = new Proxy({}, {
      get(_, k) {
        if (k === 'el') return el.current;
        const x = cur.current?.handle; if (x == null || typeof x !== 'object') return undefined;
        const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
      },
      has(_, k) { return k === 'el' || (cur.current?.handle != null && k in Object(cur.current.handle)); },
    });
  }
  useImperativeHandle(ref, () => (asHandle ? proxy.current : el.current), []);
}

/**
 * A component whose vanilla motion owns the inside of its element.
 *   keys      option prop names (the rest goes on the element)
 *   cls(o)    classes the element always has (so the server HTML already looks right)
 *   kids(o)   the first content, drawn on the server and kept as it is (React never redraws it)
 *   run(el, o) → handle · end(handle, el) clean up (default: stop) · update(handle, next, prev, el) → true when applied
 *   children(o, children)  read options from children (e.g. the text)
 */
function owned(displayName, spec) {
  const { tag = 'span', keys, defaults, cls, kids, run, end = stop, update, handle: asHandle = false, children: fromKids } = spec;
  const C = forwardRef(function GeckoText({ as, className, children, ...props }, ref) {
    const [opts, dom] = part(props, keys, defaults);
    fromKids?.(opts, children);
    const latest = useLatest(opts);
    const el = useRef(null), cur = useRef(null);
    const own = cx(cls?.(opts), className);
    const kept = useKept(el, own);
    const [first] = useState(() => kids(opts));
    useRefTo(ref, el, cur, asHandle);

    const start = () => { const o = latest.current, node = el.current; cur.current = { el: node, opts: o, handle: run(node, live(o, latest)) ?? null }; };
    const finish = () => { const c = cur.current; cur.current = null; if (c) end(c.handle, c.el); };
    useIsoLayoutEffect(() => { start(); return finish; }, []);
    useIsoLayoutEffect(() => {
      const c = cur.current; if (!c) return;
      const next = latest.current, prev = c.opts;
      if (same(next, prev)) return;
      if (update && update(c.handle, next, prev, c.el) === true) { c.opts = next; return; }
      finish(); start();
    });
    return h(as || tag, { ref: el, ...dom, className: cx(own, kept) || undefined, suppressHydrationWarning: true }, first);
  });
  C.displayName = displayName;
  return C;
}

/* ---------------- TextReveal ---------------- */

/**
 * <TextReveal as="h1" stagger={0.022} tilt={6}>Bikes for every trip</TextReveal>
 * Same as title(el, { delay, stagger, tilt, duration }): the letters roll up out of a mask. Children are the text
 * (a string); a new text plays again in place (retitle), new options replay it. Screen readers hear the whole text.
 */
export const TextReveal = owned('TextReveal', {
  keys: ['text', 'delay', 'stagger', 'tilt', 'duration'],
  children: (o, c) => { if (o.text === undefined) o.text = textOf(c); },
  kids: (o) => o.text,
  run: (el, o) => ({ tw: M.title(el, o) }),
  end: (x) => x?.tw?.kill(),
  update(x, next, prev, el) {
    x.tw?.kill();
    x.tw = next.text !== prev.text ? M.retitle(el, next.text, next) : M.title(el, next);
    return true;
  },
});

/* ---------------- Typewriter ---------------- */

const CARETS = ['bar', 'block', 'underscore'];
const caretOf = (c) => (c === undefined ? 'bar' : CARETS.includes(c) ? c : 'none');

/**
 * <Typewriter phrases={['scooters', 'city bikes', 'e-bikes']} caret="bar" erase="select" />   or  <Typewriter loop={false}>Booked!</Typewriter>
 * Same as typewriter(el, options). New `phrases` delete the current one and type the new list (tw.set).
 * paused stops and resumes it. ref → { phrase, play(), pause(), restart(), set(list), el }.
 */
export const Typewriter = owned('Typewriter', {
  keys: ['phrases', 'speed', 'jitter', 'eraseSpeed', 'erase', 'hold', 'gap', 'delay', 'loop', 'caret', 'whenVisible', 'locale', 'label', 'onPhrase', 'paused'],
  handle: true,
  children: (o, c) => { if (!o.phrases) { const t = textOf(c); o.phrases = t ? [t] : []; } },
  cls: (o) => cx('gk-tw', 'gk-tw--' + caretOf(o.caret)),
  kids: (o) => [
    h('span', { key: 's', className: 'gk-tw__sr', suppressHydrationWarning: true }, o.label ?? listText(o.phrases, o.locale)),
    h('span', { key: 'v', className: 'gk-tw__vis', 'aria-hidden': true }, h('span', { className: 'gk-tw__text' }), h('i', { className: 'gk-tw__caret' })),
  ],
  run: (el, { paused, ...o }) => { const t = M.typewriter(el, o); if (paused) t?.pause(); return t; },
  update(t, next, prev) {
    if (!t || !changedOnly(next, prev, ['phrases', 'paused'])) return false;
    if (!same(next.phrases, prev.phrases)) t.set(next.phrases);
    if (!!next.paused !== !!prev.paused) (next.paused ? t.pause() : t.play());
    return true;
  },
});

/* ---------------- Rotator ---------------- */

/**
 * <h2>Rent a <Rotator words={['scooter', 'city bike', 'e-bike']} effect="roll" pill /> by the hour</h2>
 * Same as rotator(el, options): one word keeps changing while its slot glides to the new width.
 * New `words` start again from the first (r.set); `index` shows that word (r.go); paused stops it.
 * onChange(i, word). ref → { index, next(), go(i), play(), pause(), set(words), el }.
 */
export const Rotator = owned('Rotator', {
  keys: ['words', 'every', 'effect', 'duration', 'ease', 'stagger', 'auto', 'whenVisible', 'locale', 'label', 'onChange', 'index', 'paused', 'pill'],
  defaults: { words: [] },
  handle: true,
  cls: (o) => cx('gk-rot', o.pill && 'gk-rot--pill'),
  kids: (o) => {
    const w = o.words[o.index ?? 0] ?? o.words[0] ?? '';
    return [
      h('span', { key: 's', className: 'gk-rot__sr', suppressHydrationWarning: true }, o.label ?? listText(o.words, o.locale)),
      h('span', { key: 'b', className: 'gk-rot__box', 'aria-hidden': true }, h('span', { className: 'gk-rot__sizer' }, w), h('span', { className: 'gk-rot__w' }, w)),
    ];
  },
  run: (el, { index, paused, pill, ...o }) => {
    const r = M.rotator(el, o);
    if (r && index) r.go(index);
    if (r && paused) r.pause();
    return r;
  },
  update(r, next, prev) {
    if (!r || !changedOnly(next, prev, ['words', 'index', 'paused', 'pill'])) return false;
    if (!same(next.words, prev.words)) r.set(next.words);
    if (next.index != null && next.index !== r.index) r.go(next.index);
    if (!!next.paused !== !!prev.paused) (next.paused ? r.pause() : r.play());
    return true;
  },
});

/* ---------------- Shine ---------------- */

const SHINE_LOOKS = ['gradient', 'ink', 'color'];
const ShineMotion = enhancer('Shine', (el, o) => M.shine(el, o), {
  tag: 'span',
  options: ['look', 'trigger', 'duration', 'repeatDelay', 'delay', 'ease', 'angle', 'width', 'color'],
});
/**
 * <Shine as="h2" look="gradient" trigger="loop">Ride the river path</Shine>
 * Same as shine(el, options): a slanted band of light sweeps across the letters. Children are any text or nodes.
 */
export const Shine = forwardRef(function Shine({ className, ...props }, ref) {
  const look = SHINE_LOOKS.includes(props.look) ? props.look : 'gradient';
  return h(ShineMotion, { ...props, ref, className: cx('gk-shine', 'gk-shine--' + look, className) });
});
Shine.displayName = 'Shine';

/* ---------------- Highlighter ---------------- */

const HL_KEYS = ['selector', 'look', 'tone', 'color', 'trigger', 'threshold', 'once', 'duration', 'stagger', 'delay', 'ease', 'active'];
/**
 * <Highlighter as="p" tone="amber">Helmets are <mark>free with every rental</mark>.</Highlighter>
 * Same as highlighter(el, options): the <mark> words inside get a marker stroke when they scroll into view.
 * With trigger="manual", `active` draws the strokes (true) or clears them (false).
 */
export const Highlighter = enhancer('Highlighter', (el, { active, ...o }) => {
  const hl = M.highlighter(el, o);
  if (hl && active && o.trigger === 'manual') hl.play();
  return hl;
}, {
  tag: 'p', options: HL_KEYS, rerunOnChildren: true,
  update(hl, next, prev) {
    if (!hl || !changedOnly(next, prev, ['active'])) return false;
    if (next.active) hl.play(); else hl.reset();
    return true;
  },
});

/* ---------------- ScrollReveal ---------------- */

const SR_KEYS = ['effect', 'words', 'y', 'x', 'scale', 'blur', 'duration', 'stagger', 'wordStagger', 'delay', 'ease', 'once', 'threshold', 'rootMargin', 'root', 'onEnter', 'onLeave'];
/**
 * <ScrollReveal effect="rise">…one block…</ScrollReveal>
 * <ScrollReveal items=":scope > article" effect="slide" x={-40} once={false}>{steps}</ScrollReveal>
 * <ScrollReveal as="p" words effect="blur">Slow mornings and a bike at the door.</ScrollReveal>
 * Same as scrollReveal(targets, options). Without `items` the element itself is revealed (hidden until then, also
 * in the server HTML); with `items` (a selector inside) each match is, top to bottom. New items are revealed as
 * they arrive. With `words` the text is split into words, and a new text gets a fresh element.
 * root: the scrolling box (element, ref or selector; default the page).
 */
export const ScrollReveal = forwardRef(function ScrollReveal({ as, items, className, children, ...props }, ref) {
  const [opts, dom] = part(props, SR_KEYS);
  const latest = useLatest(opts);
  const key = opts.words ? keyOf(children) : '';
  const el = useRef(null), st = useRef(null);
  const kept = useKept(el, className, key);
  useImperativeHandle(ref, () => el.current, [key]);

  const arm = () => {
    const s = st.current, node = el.current; if (!s || !node) return;
    const targets = items ? [...node.querySelectorAll(items)] : [node];
    const fresh = targets.filter((t) => !s.armed.has(t)); if (!fresh.length) return;
    fresh.forEach((t) => s.armed.add(t));
    const o = live(latest.current, latest);
    s.handles.push(M.scrollReveal(fresh, { ...o, root: resolve(o.root) }));
  };
  const reset = () => { st.current?.handles.forEach((x) => x.destroy()); st.current = { handles: [], armed: new WeakSet(), opts: latest.current }; };
  useEffect(() => { reset(); arm(); return () => { st.current?.handles.forEach((x) => x.destroy()); st.current = null; }; }, [key]);
  useEffect(() => {
    const s = st.current; if (!s) return;
    if (!same(latest.current, s.opts)) { reset(); arm(); } else arm();     // new options: arm again · new items: arm them
  });
  return h(as || 'div', { key, ref: el, ...(items ? null : { 'data-reveal': '' }), ...dom, className: cx(className, kept) || undefined }, children);
});

/* ---------------- BlurIn ---------------- */

/**
 * <BlurIn as="p" blur={12} stagger={0.05}>Slow mornings, fresh coffee and a bike waiting at the door.</BlurIn>
 * Same as blurIn(el, options): the words come into focus one after another, right away. A new text (or new options)
 * plays again. Hidden in the server HTML until it plays.
 */
export const BlurIn = forwardRef(function BlurIn({ as, blur, y, duration, stagger, delay, ease, children, ...rest }, ref) {
  const opts = { blur, y, duration, stagger, delay, ease };
  const key = keyOf(children);
  const el = useRef(null), stable = useRef(opts);
  if (!same(stable.current, opts)) stable.current = opts;
  useImperativeHandle(ref, () => el.current, [key]);
  useIsoLayoutEffect(() => {
    const node = el.current;
    node.removeAttribute('data-reveal');           // it was hiding the text until now
    const o = {}; for (const k in stable.current) if (stable.current[k] !== undefined) o[k] = stable.current[k];
    const tw = M.blurIn(node, o);
    return () => { tw.kill(); M.blurIn.clear(node); };
  }, [key, stable.current]);
  return h(as || 'p', { key, ref: el, 'data-reveal': '', ...rest }, children);
});

/* ---------------- ScrollProgress ---------------- */

/**
 * <ScrollProgress />   or   <ScrollProgress root={panelRef} onChange={(p) => setRead(p)} />
 * Same as scrollProgress(bar, { root, onChange }): a thin line on .gk-scroll-progress that fills as the page (or the
 * scrolling box root) is read. onChange(progress 0…1).
 */
export const ScrollProgress = forwardRef(function ScrollProgress({ root, onChange, className, ...rest }, ref) {
  const el = useRef(null), cb = useLatest(onChange);
  useImperativeHandle(ref, () => el.current, []);
  useEffect(() => {
    const p = M.scrollProgress(el.current, { root: resolve(root), onChange: (v) => cb.current?.(v) });
    return () => p.destroy();
  }, [root]);
  return h('div', { ref: el, 'aria-hidden': true, ...rest, className: cx('gk-scroll-progress', className) });
});

/* ---------------- Odometer ---------------- */

const odoText = (v, o) => {
  if (typeof v === 'string') return v;
  if (typeof o.format === 'function') return String(o.format(v));
  try { return new Intl.NumberFormat(o.locale, o.format || undefined).format(v); } catch { return String(v); }
};
const ODO_KEYS = ['value', 'format', 'locale', 'duration', 'stagger', 'direction', 'ease', 'from'];
/**
 * <Odometer value={price} format={{ style: 'currency', currency: 'THB', maximumFractionDigits: 0 }} locale="th-TH" />
 * Same as odometer(el, value, options): when `value` changes the digits roll in place, one reel each.
 * from: roll in from this value on mount. value may also be a ready-made string.
 */
export const Odometer = owned('Odometer', {
  keys: ODO_KEYS,
  defaults: { value: 0 },
  cls: () => 'gk-odo',
  kids: (o) => odoText(o.from ?? o.value, o),
  run: (el, { value, ...o }) => { M.odometer(el, value, o); return null; },
  end: (_, el) => M.odometer.clear(el),
  update: (_, { value, ...o }, prev, el) => { M.odometer(el, value, o); return true; },
});

/* ---------------- CountUp ---------------- */

const countFormat = (o) => (typeof o.format === 'function' ? (v) => o.format(v)
  : (v) => (o.prefix ?? '') + Number(v).toLocaleString(o.locale ?? 'en-US', { minimumFractionDigits: o.decimals ?? 0, maximumFractionDigits: o.decimals ?? 0 }) + (o.suffix ?? ''));
const COUNT_KEYS = ['value', 'from', 'duration', 'delay', 'prefix', 'suffix', 'decimals', 'locale', 'format', 'tick'];
/**
 * <CountUp value={48250} prefix="฿" />   <CountUp value={4.8} decimals={1} suffix=" / 5" tick />
 * Same as num() + count(): the number counts up from `from` (0) on mount, and from the number on screen to the
 * new one when `value` changes (tick: tints it green going up, red going down).
 */
export const CountUp = owned('CountUp', {
  keys: COUNT_KEYS,
  defaults: { value: 0 },
  kids: (o) => countFormat(o)(o.from ?? 0),
  run: (el, o) => ({ tw: M.count(el, o.value, countFormat(o), { duration: o.duration, delay: o.delay, from: o.from ?? 0 }) }),
  end: (x) => x?.tw?.kill(),
  update(x, next, prev, el) {
    x.tw = M.count(el, next.value, countFormat(next), { duration: next.duration });
    if (next.tick && next.value !== prev.value) M.tick(el, next.value > prev.value);
    return true;
  },
});
