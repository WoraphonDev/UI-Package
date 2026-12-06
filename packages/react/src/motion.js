'use client';
/* Motions from @gecko-ui-kit/motion that wrap elements you already have: Rise (rise / slide / deal / reveal
   entrances), Magnetic, Lift, Tilt, Spotlight and Marquee. Any other helper (flash, pop, shake, swap…) runs on
   your own element with useMotion(fn, options) from the core. */
import { Children, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as M from '@gecko-ui-kit/motion';
import { h, cx, same, changedOnly, useLatest, useIsoLayoutEffect, enhancer } from './core.js';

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
