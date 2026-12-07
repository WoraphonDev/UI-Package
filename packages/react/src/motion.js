'use client';
/* Motions from @gecko-ui-kit/motion that wrap elements you already have: Rise (rise / slide / deal / reveal
   entrances), Magnetic, Lift, Tilt, Spotlight, Marquee, CardExpand, Ripple, StackCards and PullRefresh. Any other helper (flash, pop, shake, swap…) runs on
   your own element with useMotion(fn, options) from the core. */
import { Children, Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import * as M from '@gecko-ui-kit/motion';
import { h, cx, same, changedOnly, useLatest, useControllable, useIsoLayoutEffect, enhancer } from './core.js';

/* ---------------- Rise ---------------- */

const KINDS = ['rise', 'slide', 'deal', 'reveal'];
/**
 * <Rise className="gk-grid">{bikes.map((b) => <BikeCard key={b.id} bike={b} />)}</Rise>
 * <Rise kind="slide" x={-24} stagger={0.04}>{rows}</Rise>     <Rise kind="deal" tilt={4}>{cards}</Rise>
 * Same as rise / slide / deal(els, options): the children arrive one after another when it mounts, and children
 * added later arrive the same way (animateNew). kind="reveal" is the small fade-down of reveal(el, y) on the
 * element itself (an accordion body). items: a selector inside instead of the direct children.
 */
export const Rise = forwardRef(function Rise({ as, kind = 'rise', items, y, x, stagger, delay, duration, tilt, animateNew = true, children, ...rest }, ref) {
  const el = useRef(null), seen = useRef(null);
  const o = useLatest({ kind: KINDS.includes(kind) ? kind : 'rise', items, y, x, stagger, delay, duration, tilt });
  useImperativeHandle(ref, () => el.current, []);
  const targets = (node) => {
    const { kind: k, items: sel } = o.current;
    if (!node) return [];
    if (sel) return [...node.querySelectorAll(sel)];
    return k === 'reveal' ? [node] : [...node.children];
  };
  const play = (els, first) => {
    const { kind: k, y, x, stagger, delay, duration, tilt } = o.current;
    const d = first ? delay : 0;
    if (k === 'slide') M.slide(els, { x, y, stagger, delay: d, duration });
    else if (k === 'deal') M.deal(els, { stagger, delay: d, tilt });
    else if (k === 'reveal') els.forEach((e) => M.reveal(e, y));
    else M.rise(els, { y, stagger, delay: d, duration });
  };
  useIsoLayoutEffect(() => {
    const node = el.current, all = targets(node);
    seen.current = new WeakSet(all);
    play(all, true);
    return () => {
      seen.current = null;
      const now = [...new Set([...all, ...targets(node)])];
      M.g.killTweensOf(now); M.g.set(now, { clearProps: 'transform,opacity' });
    };
  }, []);
  useIsoLayoutEffect(() => {
    const s = seen.current; if (!s || !animateNew) return;
    const fresh = targets(el.current).filter((t) => !s.has(t));
    fresh.forEach((t) => s.add(t));
    if (fresh.length) play(fresh, false);
  });
  return h(as || 'div', { ref: el, ...rest }, children);
});

/* ---------------- Magnetic & Lift ---------------- */

const MagneticMotion = enhancer('Magnetic', (el, o) => M.magnetic(el, o), { tag: 'span', options: ['strength', 'strengthY'] });
/**
 * <Magnetic><Button variant="primary" iconRight="arrowR">Book a bike</Button></Magnetic>
 * Same as magnetic(el, { strength, strengthY }): the element leans toward the pointer and springs back
 * (mouse / trackpad only). magnet multiplies the pull (data-magnet). as="a" makes the element itself magnetic.
 */
export const Magnetic = forwardRef(function Magnetic({ magnet, className, style, ...props }, ref) {
  return h(MagneticMotion, {
    ...props, ref, 'data-magnet': magnet, className: cx('gk-magnetic', className),
    style: props.as ? style : { display: 'inline-block', ...style },
  });
});
Magnetic.displayName = 'Magnetic';

const LiftMotion = enhancer('Lift', (el, o) => M.lift(el, o.y), { options: ['y'] });
/**
 * <Lift as="article" y={-6} className="gk-card">…</Lift>
 * Same as lift(el, y): the element rises a few pixels while the pointer is over it (mouse / trackpad only).
 */
export const Lift = forwardRef(function Lift(props, ref) {
  return h(LiftMotion, { ...props, ref, 'data-lift': props.y != null ? String(props.y) : '' });
});
Lift.displayName = 'Lift';

/* ---------------- Tilt ---------------- */

const TiltMotion = enhancer('Tilt', (el, o) => M.tilt(el, o), {
  options: ['max', 'scale', 'perspective', 'glare', 'parallax', 'follow', 'spring'], rerunOnChildren: true,
});
/**
 * <Tilt max={12} glare className="gk-card"><img data-depth="40" src="lamp.png" alt="" /><h3 data-depth="20">Lamp</h3></Tilt>
 * Same as tilt(el, options). Children with data-depth float above the card. as="article" changes the element.
 */
export const Tilt = forwardRef(function Tilt({ className, ...props }, ref) {
  return h(TiltMotion, { ...props, ref, className: cx('gk-tilt', className) });
});
Tilt.displayName = 'Tilt';

/* ---------------- Spotlight ---------------- */

const SpotlightMotion = enhancer('Spotlight', (el, o) => M.spotlight(el, o), {
  options: ['items', 'size', 'follow', 'border', 'fill', 'focus'], rerunOnChildren: true,
});
/**
 * <Spotlight className="plans" size={300}>{plans.map((p) => <div className="gk-card" key={p.id}>…</div>)}</Spotlight>
 * Same as spotlight(group, options): a soft light follows the pointer across the cards (its children, or `items`)
 * and lights up their edges; a card with keyboard focus pulls the light onto itself.
 */
export const Spotlight = forwardRef(function Spotlight({ className, ...props }, ref) {
  return h(SpotlightMotion, {
    ...props, ref,
    className: cx('gk-spotlight', props.border === false && 'gk-spotlight--no-ring', props.fill === false && 'gk-spotlight--no-fill', className),
  });
});
Spotlight.displayName = 'Spotlight';

/* ---------------- Marquee ---------------- */

const MQ_SET = ['speed', 'direction', 'gap', 'fade'];
const MQ_KEYS = [...MQ_SET, 'pauseOnHover', 'button', 'words', 'paused'];
const resolve = (x) => (x && typeof x === 'object' && 'current' in x ? x.current : x) ?? null;
const live = (o, latest) => {
  const out = {};
  for (const k in o) { const v = o[k]; out[k] = typeof v === 'function' ? (...a) => latest.current[k]?.(...a) : v; }
  return out;
};
/* A fingerprint of the items, so the copies are measured again when they change. */
const keyOf = (c) => (c == null || typeof c === 'boolean' ? '' : typeof c !== 'object' ? String(c) : Array.isArray(c) ? c.map(keyOf).join('\u0001')
  : c.props ? `<${c.key ?? ''}>${keyOf(c.props.children)}` : '?');

/**
 * <Marquee aria-label="Our partners" speed={50} gap={48}>{logos.map((l) => <img key={l.id} src={l.src} alt={l.name} />)}</Marquee>
 * Same as marquee(el, options): an endless strip; each child becomes one item (an <li>). Hover or focus slows it
 * to a stop; `paused` stops it; button (element, ref or selector) gets play/pause wiring. speed, direction, gap
 * and fade change in place; new items are measured again. ref → { play(), pause(), toggle(), paused, refresh(), el }.
 */
export const Marquee = forwardRef(function Marquee({ as, listAs = 'ul', className, style, children, ...props }, ref) {
  const o = {}, dom = {};
  for (const k in props) { if (MQ_KEYS.includes(k)) { if (props[k] !== undefined) o[k] = props[k]; } else dom[k] = props[k]; }
  const latest = useLatest(o);
  const el = useRef(null), cur = useRef(null), mine = useRef('');
  const items = keyOf(children);
  const own = cx('gk-marquee', o.fade !== false && 'gk-marquee--fade', className);
  const node = el.current, ours = new Set(mine.current.split(/\s+/));
  const kept = node ? [...node.classList].filter((c) => !ours.has(c)).join(' ') : '';
  const proxy = useRef(null);
  if (!proxy.current) {
    proxy.current = new Proxy({}, {
      get(_, k) { if (k === 'el') return el.current; const m = cur.current?.m; if (!m) return undefined; const v = m[k]; return typeof v === 'function' ? v.bind(m) : v; },
      has(_, k) { return k === 'el' || (!!cur.current?.m && k in cur.current.m); },
    });
  }
  useImperativeHandle(ref, () => proxy.current, []);

  const start = () => {
    const { paused, button, ...rest } = live(latest.current, latest);
    const m = M.marquee(el.current, { ...rest, button: resolve(button) });
    if (paused) m.pause();
    cur.current = { m, o: latest.current, items };
  };
  const end = () => { const c = cur.current; cur.current = null; c?.m.destroy(); };
  useIsoLayoutEffect(() => { mine.current = own; });
  useEffect(() => { start(); return end; }, []);          // after paint: a button ref of a sibling is set by then
  useEffect(() => {
    const c = cur.current; if (!c) return;
    const next = latest.current, prev = c.o;
    if (!same(next, prev)) {
      if (!changedOnly(next, prev, [...MQ_SET, 'paused'])) { end(); start(); return; }
      if (MQ_SET.some((k) => !same(next[k], prev[k]))) c.m.set({ speed: 50, direction: 'left', fade: true, ...Object.fromEntries(MQ_SET.filter((k) => next[k] !== undefined).map((k) => [k, next[k]])) });
      if (!!next.paused !== !!prev.paused) (next.paused ? c.m.pause() : c.m.play());
      c.o = next;
    }
    if (c.items !== items) { c.items = items; c.m.refresh(); }
  });
  const gap = o.gap != null ? { '--gk-marquee-gap': typeof o.gap === 'number' ? `${o.gap}px` : o.gap } : null;
  const item = listAs === 'ul' || listAs === 'ol' ? 'li' : 'div';
  return h(as || 'div', { ref: el, ...dom, className: cx(own, kept), style: gap ? { ...gap, ...style } : style },
    h(listAs, { className: 'gk-marquee__list' }, Children.map(children, (c) => (c == null || typeof c === 'boolean' ? null : h(item, null, c)))));
});

/* ---------------- CardExpand ---------------- */

const XP_KEYS = ['duration', 'ease', 'shared', 'content', 'backdrop', 'lock'];
/**
 * <CardExpand value={openId} onChange={setOpenId} panel={(id) => <BikeDetail bike={byId[id]} />} panelLabel="Bike details"
 *             className="gk-grid">
 *   {bikes.map((b) => <button key={b.id} data-value={b.id} className="gk-card">…<b data-expand="name">{b.name}</b></button>)}
 * </CardExpand>
 * Same as expand(cards, panel, options): a click on a card (an element with data-value, or `items`) grows it into a
 * detail panel; parts with the same data-expand="…" in the card and the panel fly across. The panel is drawn by
 * panel(value) into an element at the end of <body> (a dialog). value: the open card's data-value (a string), or
 * null when closed; defaultValue for uncontrolled use. Esc, the backdrop or any [data-close] closes it.
 * ref → { open(value), close(), isOpen, el, panel }.
 */
export const CardExpand = forwardRef(function CardExpand({ as, value, defaultValue = null, onChange, panel, panelClassName, panelLabel,
  items, onOpen, onClose, onOpened, onClosed, children, ...props }, ref) {
  const o = {}, dom = {};
  for (const k in props) { if (XP_KEYS.includes(k)) { if (props[k] !== undefined) o[k] = props[k]; } else dom[k] = props[k]; }
  const [cur, set] = useControllable(value === undefined ? undefined : value == null ? null : String(value), defaultValue == null ? null : String(defaultValue), onChange);
  const [shown, setShown] = useState(cur);                   // what the panel draws (kept while it closes)
  const [box, setBox] = useState(null);                      // the panel element, made in the browser
  const el = useRef(null), ex = useRef(null), drawn = useRef(null), lastCls = useRef('');
  const cb = useLatest({ set, cur, onOpen, onClose, onOpened, onClosed, items });
  const display = cur ?? shown;
  drawn.current = display;
  const cardOf = (v) => (v == null ? null : cards().find((c) => c.dataset.value === String(v)) ?? null);
  const cards = () => { const root = el.current; if (!root) return []; const sel = cb.current.items; return sel ? [...root.querySelectorAll(sel)] : [...root.querySelectorAll(':scope > [data-value]')]; };

  useImperativeHandle(ref, () => ({
    open: (v) => { const c = cardOf(v); if (c) ex.current?.open(c); },
    close: () => ex.current?.close(),
    get isOpen() { return !!ex.current?.isOpen; },
    get el() { return el.current; },
    get panel() { return box; },
  }), [box]);

  useIsoLayoutEffect(() => {
    const p = document.createElement('div');
    document.body.append(p);
    setBox(p);
    const v = (card) => card.dataset.value ?? null;
    ex.current = M.expand(cards, p, {
      ...o,
      fill: (_, card) => { const x = v(card); if (drawn.current !== x) flushSync(() => setShown(x)); },
      onOpen: (card) => { const x = v(card); setShown(x); if (cb.current.cur !== x) cb.current.set(x); cb.current.onOpen?.(x); },
      onClose: (card) => { if (cb.current.cur != null) cb.current.set(null); cb.current.onClose?.(v(card)); },
      onOpened: (card) => cb.current.onOpened?.(v(card)),
      onClosed: (card) => { setShown(null); cb.current.onClosed?.(v(card)); },
    });
    return () => { ex.current?.destroy(); ex.current = null; p.remove(); setBox(null); lastCls.current = ''; };
  }, []);

  // options, new cards and the panel's class / label, after every render
  useIsoLayoutEffect(() => {
    const x = ex.current; if (!x || !box) return;
    x.set(o);
    const was = (lastCls.current || '').split(/\s+/).filter(Boolean), now = (panelClassName || '').split(/\s+/).filter(Boolean);
    box.classList.remove(...was.filter((c) => !now.includes(c))); if (now.length) box.classList.add(...now);
    lastCls.current = panelClassName;
    if (panelLabel) box.setAttribute('aria-label', panelLabel); else box.removeAttribute('aria-label');
  });
  // value from outside: open that card, or close
  useIsoLayoutEffect(() => {
    const x = ex.current; if (!x || !box) return;
    if (cur == null) { if (x.isOpen) x.close(); return; }
    if (x.isOpen && x.card?.dataset.value === cur) return;
    const c = cardOf(cur); if (c) x.open(c);
  }, [cur, box]);

  return h(Fragment, null,
    h(as || 'div', { ref: el, ...dom }, children),
    box && display != null && panel ? createPortal(typeof panel === 'function' ? panel(display) : panel, box) : null);
});
CardExpand.displayName = 'CardExpand';

/* ---------------- Ripple ---------------- */

/**
 * <Ripple as="button" className="gk-btn gk-btn--primary" onClick={book}>Book</Ripple>
 * <Ripple as="ul" items=".row" color="var(--gk-accent)">{rows}</Ripple>
 * Same as ripple(el, options): pressing the element (or an `items` match inside it, rows added later too) spreads
 * a ring of colour from the pointer that fades as you let go. color, opacity, duration, center, keys.
 */
export const Ripple = enhancer('Ripple', (el, o) => M.ripple(el, o), { options: ['items', 'color', 'opacity', 'duration', 'center', 'keys'] });

/* ---------------- StackCards ---------------- */

/**
 * <StackCards className="steps" top={72}>{steps.map((s) => <article key={s.id} className="gk-card">…</article>)}</StackCards>
 * Same as stackCards(list, options): as you scroll, each card settles on top of the one before it; the covered
 * cards shrink back and dim. items, top, peek, shrink, dim. Cards added or removed are picked up.
 */
export const StackCards = enhancer('StackCards', (el, o) => M.stackCards(el, o), {
  options: ['items', 'top', 'peek', 'shrink', 'dim'], rerunOnChildren: true,
});

/* ---------------- PullRefresh ---------------- */

const PULL_KEYS = ['onRefresh', 'distance', 'max', 'rest', 'mouse', 'words'];
/**
 * <PullRefresh as="ul" className="bookings" onRefresh={() => reload()}>{rows}</PullRefresh>
 * Same as pullRefresh(list, options): at the top of its scrolling box, drag the list down and let go past the
 * line; a badge spins until the promise onRefresh() returns settles. distance, max, rest, mouse, words.
 * ref → { refresh(), busy, el }: refresh() runs it from a button.
 */
export const PullRefresh = forwardRef(function PullRefresh({ as, children, ...props }, ref) {
  const o = {}, dom = {};
  for (const k in props) { if (PULL_KEYS.includes(k)) { if (props[k] !== undefined) o[k] = props[k]; } else dom[k] = props[k]; }
  const latest = useLatest(o);
  const el = useRef(null), cur = useRef(null);
  useImperativeHandle(ref, () => ({
    refresh: () => cur.current?.refresh(),
    get busy() { return !!cur.current?.busy; },
    get el() { return el.current; },
  }), []);
  const { onRefresh, ...rest } = o;
  const key = JSON.stringify(rest);
  useIsoLayoutEffect(() => {
    const p = M.pullRefresh(el.current, { ...latest.current, onRefresh: () => latest.current.onRefresh?.() });
    cur.current = p;
    return () => { cur.current = null; p.destroy(); };
  }, [key]);
  return h(as || 'div', { ref: el, ...dom }, children);
});
PullRefresh.displayName = 'PullRefresh';
