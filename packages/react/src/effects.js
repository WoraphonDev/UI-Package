'use client';
/* Interactive motion from @gecko-ui-kit/motion as React components and hooks: Indicator, PageSwap, the
   feedback hooks, Confetti, Sortable (drag & drop), ThemeToggle + useTheme, Send / Delete / Download / Hold
   buttons, ExpandSearch, LiquidTabs and Burger.
   React draws the markup (the same HTML as the vanilla builders, so it renders on the server) and owns the
   state; the vanilla code only animates it. Buttons whose label or look changes are drawn again (a new
   element), because the vanilla motion writes into them while it plays. */
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import * as M from '@gecko-ui-kit/motion';
import { localized } from '@gecko-ui-kit/motion';
import { h, cx, iconNode, Icon, useControllable, useIsoLayoutEffect, useLatest } from './core.js';
import { assignRef, plainText, openTeller } from './internal.js';
import { Button } from './basics.js';

/** Drop undefined values, so a prop left out keeps the vanilla default. */
const defined = (o) => { const out = {}; for (const k in o) if (o[k] !== undefined) out[k] = o[k]; return out; };
/** An element from an element, a React event (its currentTarget) or a ref. */
const elOf = (x, fallback) => (x && x.nodeType === 1 ? x : x && x.currentTarget && x.currentTarget.nodeType === 1 ? x.currentTarget : x && x.current && x.current.nodeType === 1 ? x.current : fallback);
/** Stop every tween on an element and everything inside it. */
const killAll = (el) => { if (el) M.g.killTweensOf([el, ...el.querySelectorAll('*')]); };
/** A wrapper that draws the inner component again (new element) whenever sig(props) changes. */
function keyed(name, Inner, sig) {
  const C = forwardRef(function GeckoKeyed(p, ref) { return h(Inner, { ...p, key: sig(p), fref: ref }); });
  C.displayName = name;
  return C;
}
/** An <svg> from one of the library's icon strings (constant markup, never app data). */
const svgOf = (html, className) => {
  const inner = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</svg>'));
  return () => h('svg', { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, dangerouslySetInnerHTML: { __html: inner } });
};
const BinSvg = svgOf(M.binIcon, 'gk-bin');
const DownloadSvg = svgOf(M.downloadIcon, 'gk-dl');
const btnSig = (p) => [p.variant, p.size, p.block, p.className, p.type, plainText(p.children), typeof p.icon === 'string' ? p.icon : ''].join('|');

/* ---------- indicator ---------- */

const ACTIVE = '[aria-current]:not([aria-current="false"]), [aria-selected="true"], [aria-pressed="true"], .gk-is-active';

/**
 * const pill = useIndicator(current, { radius: 99, line: false, lead, trail, cross, selector })
 * <nav className="gk-menu"><span ref={pill} className="gk-menu__pill" />{items with aria-current}</nav>
 * Same as indicator(pill, active) + trackIndicator(): when `current` changes, the pill stretches to the
 * element in its parent that matches `selector` (default: aria-current / aria-selected / aria-pressed / .gk-is-active).
 */
export function useIndicator(active, { selector = ACTIVE, radius, line, lead, trail, cross } = {}) {
  const pill = useRef(null), first = useRef(true);
  const opts = useRef({}); opts.current = Object.assign(opts.current, defined({ radius, line, lead, trail, cross }));
  const sel = useLatest(selector);
  const target = () => pill.current?.parentElement?.querySelector(sel.current) ?? null;
  useIsoLayoutEffect(() => {
    if (!pill.current) return;
    M.indicator(pill.current, target(), { ...opts.current, animate: !first.current });
    first.current = false;
  }, [active, radius, line, selector]);
  useEffect(() => {
    if (!pill.current) return;
    const stopTrack = M.trackIndicator(pill.current, target, opts.current);
    const p = pill.current;
    return () => { stopTrack(); M.g.killTweensOf(p); if (p.__st) M.g.killTweensOf(p.__st); };
  }, []);
  return pill;
}

/**
 * <Indicator as="nav" active={page} className="gk-menu" pillClassName="menu__pill" radius={99}>…buttons with aria-current…</Indicator>
 * A box with a stretchy pill (or underline with line) that follows the active child.
 */
export const Indicator = forwardRef(function Indicator({ as = 'div', active, selector, radius = 13, line = false, lead, trail, cross, pillClassName, pillStyle, style, children, ...rest }, ref) {
  const pill = useIndicator(active, { selector, radius, line, lead, trail, cross });
  const base = { position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0 };
  if (!pillClassName) base.background = 'var(--gk-accent)';
  // isolation + z-index -1: the pill sits on the box's background but under the items, with no CSS needed
  return h(as, { ref, ...rest, style: { position: 'relative', isolation: 'isolate', ...style } },
    h('span', { ref: pill, className: cx('gk-indicator__pill', pillClassName), 'aria-hidden': true, style: { ...base, zIndex: -1, ...pillStyle } }),
    children);
});

/* ---------- page swap ---------- */

/* Put back the M.swapTiming values PageSwap changed; a value someone else set since then is left alone. */
const undoTiming = (restore) => {
  const r = restore.current; if (!r) return;
  restore.current = null;
  const T = M.swapTiming;
  for (const k in r.mine) if (T[k] === r.mine[k]) T[k] = r.before[k];
};

/**
 * <PageSwap swapKey={pathname} dir={forward ? 1 : -1}>{page}</PageSwap>
 * Same as swap(view, dir, render): when swapKey changes, the old page (still drawn) steps back and fades, then
 * the new children slide in from the side you are heading to. Blocks matching `leave` drop out, `head` lifts away.
 */
export const PageSwap = forwardRef(function PageSwap({ as = 'div', swapKey, dir = 1, leave, head, timing, onSwap, children, ...rest }, ref) {
  const view = useRef(null);
  const [shown, setShown] = useState(swapKey);
  const kept = useRef(children);
  if (shown === swapKey) kept.current = children;
  const latest = useLatest({ swapKey, onSwap });
  const inEffect = useRef(false), restore = useRef(null);
  useIsoLayoutEffect(() => {
    if (shown === swapKey || !view.current) return;
    // swap() has no timing option: it reads the shared M.swapTiming, `in` and `enter` only when the old page is
    // out, so `timing` is put in for this swap and taken back when it ends (or on unmount, if it never ends).
    if (timing) {
      const T = M.swapTiming, before = restore.current?.before ?? { ...T };
      Object.assign(T, timing);
      restore.current = { before, mine: { ...T } };
    }
    const render = () => {
      const k = latest.current.swapKey;
      if (inEffect.current) setShown(k); else flushSync(() => setShown(k));
      latest.current.onSwap?.(view.current);
    };
    inEffect.current = true;
    const p = M.swap(view.current, dir < 0 ? -1 : 1, render, defined({ leave, head }));
    inEffect.current = false;
    if (timing) p.then(() => undoTiming(restore));
  }, [swapKey]);
  useEffect(() => () => { undoTiming(restore); const v = view.current; if (v) { killAll(v); v.__swapping = null; v.__pending = null; } }, []);
  return h(as, { ref: (n) => { view.current = n; assignRef(ref, n); }, ...rest }, shown === swapKey ? children : kept.current);
});

/* ---------- feedback ---------- */

/**
 * const fb = useFeedback();  <form ref={fb.ref} onSubmit={() => bad && fb.shake()}>
 * fb.pop(), fb.shake(), fb.wiggle(), fb.flash(), fb.tick(up): run on fb.ref, or on what you pass
 * (an element, a ref or an event: onClick={fb.pop} pops the clicked button).
 */
export function useFeedback() {
  const ref = useRef(null), used = useRef(new Set());
  const api = useMemo(() => {
    const on = (fn) => (x, ...a) => { const el = elOf(x, ref.current); if (!el) return undefined; used.current.add(el); return fn(el, ...a); };
    return {
      ref,
      pop: on((el) => M.pop(el)),
      shake: on((el) => M.shake(el)),
      wiggle: on((el) => M.wiggle(el)),
      flash: on((el) => M.flash(el)),
      tick: (up, x) => { const el = elOf(x, ref.current); if (el) M.tick(el, !!up); },
    };
  }, []);
  useEffect(() => () => { for (const el of used.current) { M.g.killTweensOf([el, el.querySelector?.('svg')].filter(Boolean)); el.classList?.remove('gk-is-flash'); } used.current.clear(); }, []);
  return api;
}

/** const ref = useFlash(total);  <b ref={ref}>{total}</b> — bounces and lights up each time the value changes. */
export function useFlash(value) {
  const ref = useRef(null), first = useRef(true);
  useIsoLayoutEffect(() => { if (first.current) { first.current = false; return; } M.flash(ref.current); }, [value]);
  useEffect(() => () => { if (ref.current) M.g.killTweensOf(ref.current); }, []);
  return ref;
}

/** const ref = useTick(qty);  <b ref={ref}>{qty}</b> — tints green when the number goes up, red when it goes down. */
export function useTick(value) {
  const ref = useRef(null), prev = useRef(value);
  useIsoLayoutEffect(() => {
    const p = prev.current; prev.current = value;
    if (p === value || typeof p !== 'number' || typeof value !== 'number') return;
    M.tick(ref.current, value > p);
  }, [value]);
  return ref;
}

/* ---------- confetti ---------- */

/** confetti(origin, options) from @gecko-ui-kit/motion (a promise with stop(); confetti.clear() stops all). */
export const confetti = M.confetti;

/**
 * const fire = useConfetti({ count: 150 });   <Button onClick={(e) => fire(e)}>Pay</Button>
 * fire(origin?, options?) shoots from an element, a ref, an event's button or { x, y } (default: the screen
 * centre). Bursts still flying are stopped when the component unmounts.
 */
export function useConfetti(options) {
  const opts = useLatest(options), live = useRef(new Set());
  useEffect(() => () => { for (const p of live.current) p.stop(); live.current.clear(); }, []);
  return useMemo(() => (origin, more) => {
    const o = origin && typeof origin.x === 'number' && typeof origin.y === 'number' && !origin.nodeType && !origin.currentTarget ? origin : elOf(origin, undefined);
    const p = M.confetti(o, { ...opts.current, ...more });
    live.current.add(p);
    p.then(() => live.current.delete(p));
    return p;
  }, []);
}

/**
 * <ConfettiButton variant="primary" icon="sparkle" count={150} onClick={…}>Celebrate</ConfettiButton>
 * A Button that bursts confetti from itself when clicked (call event.preventDefault() in onClick to skip it).
 */
export const ConfettiButton = forwardRef(function ConfettiButton({ count, spread, angle, velocity, colors, shapes, gravity, duration, zIndex, reduced, onDone, onClick, ...rest }, ref) {
  const fire = useConfetti(defined({ count, spread, angle, velocity, colors, shapes, gravity, duration, zIndex, reduced }));
  const done = useLatest(onDone);
  return h(Button, { ref, ...rest, onClick: (e) => {
    onClick?.(e); if (e.defaultPrevented) return;
    const b = e.currentTarget; M.pop(b.querySelector('svg') ?? b);
    fire(b).then(() => done.current?.());
  } });
});

/* ---------- sortable ---------- */

const groups = new Map();          // group name → Map(zone id → live instance)
const pendings = new Map();        // group name → { key, rects, back, seen }
const sel = (v) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, '\\$&'));
const arrayMove = (a, from, to) => { const b = a.slice(); const [x] = b.splice(from, 1); b.splice(to, 0, x); return b; };

/**
 * <Sortable items={tasks} getKey={(t) => t.id} onReorder={(next) => setTasks(next)} renderItem={(t) => <Card task={t} />} />
 * A list you can reorder by dragging (mouse at once, touch after a long press), using drag() and landFrom():
 * the card lifts and tilts in your hand, the others slide aside, and it lands with a squash.
 * React stays in charge of the order: onReorder(nextItems, { item, from, to, fromList, toList }) gives the new list.
 * Lists with the same `group` (a kanban board's lanes) can pass items to each other; children are drawn
 * before the items, inside the drop zone (a lane title).
 */
export const Sortable = forwardRef(function Sortable({
  items, defaultItems, getKey = (x) => x?.id ?? x, renderItem, onReorder, onItemClick, group, as = 'div', itemAs, itemClassName,
  lift, squash = true, rotate = 3, handle, children, ...rest }, ref) {
  const [list, setList] = useControllable(items, defaultItems ?? [], onReorder);
  const zid = useId();
  const g = group ?? zid;
  const zone = useRef(null);
  const live = useLatest({ list, setList, getKey, onItemClick, lift, squash, rotate, handle });
  useIsoLayoutEffect(() => {
    if (!groups.has(g)) groups.set(g, new Map());
    const m = groups.get(g); m.set(zid, { zone: () => zone.current, live });
    return () => { m.delete(zid); if (!m.size) groups.delete(g); };
  }, [g, zid]);

  // after React has drawn the new order: land the dropped card, slide the others to their new places
  useIsoLayoutEffect(() => {
    const p = pendings.get(g); if (!p || !zone.current) return;
    for (const el of zone.current.querySelectorAll(':scope > [data-sort-item]')) {
      const k = el.getAttribute('data-sort-item'), r = p.rects.get(k);
      if (!r) continue;
      p.rects.delete(k);
      if (k === p.key) { p.seen = true; M.g.set(el, { clearProps: 'transform' }); M.landFrom(el, r, { squash: live.current.squash, rotate: live.current.rotate }); continue; }
      const n = el.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if (!M.RM() && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) M.g.fromTo(el, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.35, ease: 'power3.out', clearProps: 'transform' });
    }
  });
  useEffect(() => () => { if (zone.current) killAll(zone.current); }, []);

  const onPointerDown = (e) => {
    rest.onPointerDown?.(e);
    const L = live.current;
    if (e.defaultPrevented) return;
    const el = e.target.closest('[data-sort-item]');
    if (!el || el.parentElement !== zone.current || e.target.closest('button, input, textarea, select, a, [data-no-drag]')) return;
    if (L.handle && !e.target.closest(L.handle)) return;
    const key = el.getAttribute('data-sort-item');
    const scope = `[data-sort-group="${sel(g)}"]`;
    const drag = M.drag(el, e.nativeEvent, {
      ...(L.lift ? { lift: L.lift } : {}),
      targets: `${scope} > [data-sort-item], ${scope}`,
      onClick: () => { const it = L.list.find((x) => String(L.getKey(x)) === key); if (it !== undefined) L.onItemClick?.(it); },
      onDrop: (t) => {
        const srcList = live.current.list, gk = live.current.getKey;
        const from = srcList.findIndex((x) => String(gk(x)) === key); if (from < 0) return false;
        const zoneEl = t.matches('[data-sort-zone]') ? t : t.parentElement;
        const dst = groups.get(g)?.get(zoneEl?.getAttribute('data-sort-zone'));
        if (!dst) return false;
        const onItem = t !== zoneEl, tk = onItem ? t.getAttribute('data-sort-item') : null;
        if (tk === key) return false;
        // remember where every card in the group is now, so each can glide from there after React re-draws
        const rects = new Map();
        for (const it of document.querySelectorAll(`${scope} > [data-sort-item]`)) rects.set(it.getAttribute('data-sort-item'), it.getBoundingClientRect());
        const item = srcList[from];
        if (dst.live === live) {
          if (!onItem) return false;                       // dropped on its own list's empty space: snap back
          const to = srcList.findIndex((x) => String(gk(x)) === tk);
          pendings.set(g, { key, rects, back: () => drag?.back(), seen: false });
          live.current.setList(arrayMove(srcList, from, to), { item, from, to, fromList: srcList, toList: srcList });
        } else {
          const D = dst.live.current, dl = D.list;
          const to = onItem ? Math.max(0, dl.findIndex((x) => String(D.getKey(x)) === tk)) : dl.length;
          const nextSrc = srcList.filter((_, i) => i !== from), nextDst = dl.slice(); nextDst.splice(to, 0, item);
          pendings.set(g, { key, rects, back: () => drag?.back(), seen: false });
          live.current.setList(nextSrc, { item, from, to: -1, fromList: srcList, toList: nextDst });
          D.setList(nextDst, { item, from: -1, to, fromList: srcList, toList: nextDst });
        }
        // nobody took the new order (a controlled list that did not change): fly home
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const p = pendings.get(g); if (!p || p.key !== key) return;
          pendings.delete(g);
          if (!p.seen && el.isConnected) p.back();
        }));
        return true;
      },
    });
  };

  const tag = itemAs ?? (as === 'ul' || as === 'ol' ? 'li' : 'div');
  return h(as, {
    ...rest, ref: (n) => { zone.current = n; assignRef(ref, n); }, 'data-sort-zone': zid, 'data-sort-group': g, onPointerDown,
  }, children, list.map((it, i) => {
    const k = String(getKey(it));
    return h(tag, { key: k, 'data-sort-item': k, 'data-drag': '', className: itemClassName }, renderItem ? renderItem(it, i) : String(k));
  }));
});

/* ---------- theme ---------- */

const readTheme = () => M.getTheme();

/**
 * const [theme, setTheme] = useTheme({ storageKey: 'gecko:theme', duration: 450 })
 * The page theme ('light' | 'dark', the <html data-theme> attribute). setTheme('dark', fromElementOrEvent)
 * switches with the circular reveal growing from that element and saves the choice. It renders 'light' on
 * the server and reads the real theme (and the saved one) in the browser, so nothing mismatches.
 */
export function useTheme({ storageKey = 'gecko:theme', duration, easing } = {}) {
  const [t, setT] = useState('light');
  const o = useLatest({ storageKey, duration, easing });
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.theme && o.current.storageKey) M.restoreTheme(o.current.storageKey);
    setT(readTheme());
    const sync = () => setT(readTheme());
    addEventListener('gk:themechange', sync);
    const mo = new MutationObserver(sync); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { removeEventListener('gk:themechange', sync); mo.disconnect(); };
  }, []);
  const set = useMemo(() => (next, from) => {
    const cur = readTheme();
    const v = typeof next === 'function' ? next(cur) : next;
    return M.theme(v === 'dark' ? 'dark' : 'light', elOf(from, undefined), defined(o.current));
  }, []);
  return [t, set];
}

/**
 * <ThemeToggle onChange={(t) => save(t)} />  — a round button (moon / sun) that switches light ↔ dark with the
 * circular reveal from the button. Same as toggleTheme(button, { storageKey, duration, easing }).
 */
export const ThemeToggle = forwardRef(function ThemeToggle({ storageKey, duration, easing, label = 'Switch theme', size, onChange, onClick, className, ...rest }, ref) {
  const [t, setTheme] = useTheme(defined({ storageKey, duration, easing }));
  const dark = t === 'dark';
  return h('button', {
    ref, type: 'button', 'aria-label': label, ...rest, className: cx('gk-iconbtn', size && 'gk-iconbtn--' + size, className),
    onClick: (e) => {
      onClick?.(e); if (e.defaultPrevented) return;
      const next = dark ? 'light' : 'dark', b = e.currentTarget;
      M.pop(b); setTheme(next, b); onChange?.(next);
    },
  }, h(Icon, { name: dark ? 'sun' : 'moon', className: dark ? 'gk-i-sun' : 'gk-i-moon' }));
});

/* ---------- send / delete ---------- */

/* Shared life of a one-shot button motion (send, delete): play on click (uncontrolled) or follow a boolean
   prop (controlled); come back after `back` seconds when uncontrolled; stop everything on unmount. */
function useOneShot(el, on, { controlled, back, play, reset }) {
  const tl = useRef(null), timer = useRef(0), prev = useRef(false), life = useLatest({ back, controlled, play, reset });
  const go = () => {
    clearTimeout(timer.current);
    tl.current = life.current.play(() => { if (!life.current.controlled && life.current.back > 0) timer.current = setTimeout(undo, life.current.back * 1000); });
  };
  const undo = () => { clearTimeout(timer.current); tl.current?.kill(); tl.current = life.current.reset(); };
  useIsoLayoutEffect(() => {
    if (!controlled) return;
    if (on && !prev.current) go(); else if (!on && prev.current) undo();
    prev.current = !!on;
  }, [on, controlled]);
  useEffect(() => () => { clearTimeout(timer.current); tl.current?.kill(); killAll(el.current); }, []);
  return go;
}

function SendInner({ fref, sent, done = 'Sent', path = 'up', trail = true, back = 2.4, duration, onDone, icon = 'send', children = 'Send', onClick, ...rest }) {
  const el = useRef(null), cb = useLatest({ done, path, trail, duration, onDone });
  const controlled = sent !== undefined;
  const go = useOneShot(el, sent, {
    controlled, back,
    play: (after) => { const b = el.current; if (!b || b.__flying) return null; const c = cb.current; return M.sendOff(b, defined({ done: c.done, path: c.path, trail: c.trail, duration: c.duration, back: 0, onDone: (x) => { c.onDone?.(x); after(); } })); },
    reset: () => (el.current?.__flying ? M.sendOff.reset(el.current) : null),
  });
  return h(Button, { ref: (n) => { el.current = n; assignRef(fref, n); }, icon, ...rest, onClick: (e) => { onClick?.(e); if (!e.defaultPrevented && !controlled) go(); } }, children);
}
/**
 * <SendButton variant="primary" onClick={send}>Send</SendButton>   or   <SendButton sent={status === 'sent'} type="submit" />
 * Same as sendOff(button, options): the plane winds back and flies off, "Sent" rolls in with a tick. Click plays it
 * (unless onClick calls preventDefault) and it comes back after `back` seconds; with `sent` it follows the prop instead.
 */
export const SendButton = keyed('SendButton', SendInner, btnSig);

function DeleteInner({ fref, deleted, done = 'Deleted', order = 'first', chew = true, back = 2.4, onDone, children = 'Delete', onClick, ...rest }) {
  const el = useRef(null), cb = useLatest({ done, order, chew, onDone });
  const controlled = deleted !== undefined;
  const go = useOneShot(el, deleted, {
    controlled, back,
    play: (after) => { const b = el.current; if (!b || b.__eating) return null; const c = cb.current; return M.binEat(b, { done: c.done, order: c.order, chew: c.chew, back: 0, onDone: (x) => { c.onDone?.(x); after(); } }); },
    reset: () => (el.current?.__binText ? M.binEat.reset(el.current) : null),
  });
  return h(Button, { ref: (n) => { el.current = n; assignRef(fref, n); }, ...rest, icon: h(BinSvg), onClick: (e) => { onClick?.(e); if (!e.defaultPrevented && !controlled) go(); } }, plainText(children));
}
/**
 * <DeleteButton variant="danger" onDone={() => removeRow(id)}>Delete</DeleteButton>
 * Same as binEat(button, options): the bin opens and eats its own label letter by letter, chews, and "Deleted" rises in.
 * Click plays it (unless onClick calls preventDefault); with `deleted` it follows the prop instead.
 */
export const DeleteButton = keyed('DeleteButton', DeleteInner, btnSig);

/* ---------- download ---------- */

function DownloadInner({ fref, progress, state, label, wait, done, fail, back, width, children = 'Download', ...rest }) {
  const el = useRef(null), api = useRef(null);
  const opts = defined({ wait, done, fail, back, width });
  const lab = useLatest(label);
  const fullOpts = () => ({ ...opts, ...(label ? { label: (p) => lab.current(p) } : {}) });
  useIsoLayoutEffect(() => {
    api.current = M.edgeProgress(el.current, fullOpts());
    return () => { api.current?.destroy?.(); api.current = null; };
  }, []);
  useIsoLayoutEffect(() => { if (api.current) Object.assign(api.current.opts, opts); }, [wait, done, fail, back, width]);
  useIsoLayoutEffect(() => {
    const a = api.current; if (!a) return;
    const want = state ?? (progress === undefined ? 'idle' : 'loading');
    if (want === 'idle') { if (a.state !== 'idle') a.reset(); }
    else if (want === 'loading') { if (a.state === 'done') a.reset(true); a.set(progress ?? null); }
    else if (want === 'done') a.done();
    else if (want === 'failed') { if (a.state === 'idle' || a.state === 'done') { a.reset(true); a.set(progress ?? 0); } a.fail(); }
  }, [state, progress]);
  return h(Button, { ref: (n) => { el.current = n; assignRef(fref, n); }, ...rest, icon: h(DownloadSvg) }, plainText(children));
}
/**
 * <DownloadButton progress={p} state={failed ? 'failed' : p === 1 ? 'done' : undefined} onClick={start}>Download</DownloadButton>
 * Same as edgeProgress(button, options): the button's own outline fills as `progress` (0–1) grows; null = size unknown
 * (a segment chases round). state 'done' glows, fills and ticks; 'failed' turns red and shakes; 'idle' puts it back.
 */
export const DownloadButton = keyed('DownloadButton', DownloadInner, btnSig);

/* ---------- hold to confirm ---------- */

function HoldInner({ fref, confirmed, duration, look = 'fill', tone = 'bad', hint, done, back, haptic, onConfirm, onCancel, icon = 'trash', children, variant, size, block, className, ...rest }) {
  const el = useRef(null), api = useRef(null);
  const cb = useLatest({ onConfirm, onCancel });
  const opts = defined({ duration, hint, done, back, haptic });
  useIsoLayoutEffect(() => {
    api.current = M.holdConfirm(el.current, { ...opts, look, tone, onConfirm: (b, x) => cb.current.onConfirm?.(b, x), onCancel: (b, x, p) => cb.current.onCancel?.(b, x, p) });
    return () => {
      const a = api.current; api.current = null; if (!a) return;
      if (a.state === 'done') a.reset();      // put the icon and label back (StrictMode mounts it again)
      killAll(a.el); M.g.set(a.el, { clearProps: 'width,transform' }); a.destroy();
    };
  }, []);
  useIsoLayoutEffect(() => { if (api.current) Object.assign(api.current.opts, opts); }, [duration, hint, done, back, haptic]);
  const prev = useRef(false);
  useIsoLayoutEffect(() => {
    if (confirmed === undefined || !api.current) return;
    if (confirmed && api.current.state !== 'done') api.current.confirm();
    else if (!confirmed && prev.current && api.current.state === 'done') api.current.reset();
    prev.current = !!confirmed;
  }, [confirmed]);
  const setRef = (n) => { el.current = n; assignRef(fref, n); };
  if (look === 'ring') {
    return h('button', { ref: setRef, type: 'button', 'aria-label': plainText(children), ...rest, className: cx('gk-iconbtn', size && 'gk-iconbtn--' + size, className) }, iconNode(icon));
  }
  return h(Button, { ref: setRef, variant, size, block, className, icon, ...rest }, plainText(children));
}
/**
 * <HoldButton tone="bad" hint="Hold to delete" done="Deleted" onConfirm={() => deleteBike(id)}>Delete bike</HoldButton>
 * Same as holdConfirm(button, options): press and hold, colour floods the button (look="ring": a circle fills round a
 * round icon button) and only a full hold calls onConfirm. Letting go early drains it and shows the hint.
 */
export const HoldButton = keyed('HoldButton', HoldInner, (p) => [btnSig(p), p.look, p.tone].join('|'));

/* ---------- expanding search ---------- */

const GLASS_IN = '<g class="gk-xs__glass"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/></g>';
const CROSS_IN = '<path class="gk-xs__x" d="M7 7l10 10" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path class="gk-xs__x" d="M17 7 7 17" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>';
const svg2 = (className, html) => h('svg', { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', 'aria-hidden': true, dangerouslySetInnerHTML: { __html: html } });

function SearchInner({ fref, placeholder = 'Search…', label = 'Search', closeLabel = 'Close search', name = 'q', look = 'outline', size = 'md', width, typing, autoClose, shortcut,
  value, defaultValue, onChange, onSearch, open, defaultOpen = false, onOpen, onClose, onOpenChange, className, ...rest }) {
  const box = useRef(null), api = useRef(null), id = useId();
  const cb = useLatest({ onChange, onSearch, onOpen, onClose, onOpenChange, value });
  const tell = useRef(null); if (!tell.current) tell.current = openTeller(() => cb.current.onOpenChange);
  const opts = defined({ width, typing, autoClose, placeholder, key: shortcut });
  useIsoLayoutEffect(() => {
    api.current = M.expandSearch(box.current, {
      ...opts,
      onInput: (v) => { if (v !== cb.current.value) cb.current.onChange?.(v); },
      onSearch: (v) => cb.current.onSearch?.(v),
      onOpen: () => { cb.current.onOpen?.(); tell.current(true); },
      onClose: () => { cb.current.onClose?.(); tell.current(false); },
    });
    if (open ?? defaultOpen) api.current.open();
    return () => {
      const a = api.current; api.current = null; if (!a) return;
      killAll(a.el); a.destroy();
      // leave the markup closed, as React drew it (StrictMode mounts it again on the same element)
      a.el.classList.remove('gk-is-open', 'gk-is-closing'); M.g.set([a.el, a.input], { clearProps: 'width,transform,opacity' });
      a.el.querySelector('.gk-xs__btn')?.setAttribute('aria-expanded', 'false');
      a.input.tabIndex = -1; a.input.placeholder = ''; const c = a.el.querySelector('.gk-xs__close'); if (c) c.tabIndex = -1;
      a.el.querySelectorAll('.gk-xs__x').forEach((x) => x.setAttribute('stroke-dashoffset', '1'));
    };
  }, []);
  useIsoLayoutEffect(() => { if (api.current) Object.assign(api.current.opts, { key: '', ...opts }); }, [width, typing, autoClose, placeholder, shortcut]);
  useIsoLayoutEffect(() => { const a = api.current; if (a && value !== undefined && a.input.value !== value) a.input.value = value; }, [value]);
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const a = api.current; if (!a || open === undefined || a.isOpen === open) return;
    open ? a.open() : a.close();
  }, [open]);
  return h('form', {
    ref: (n) => { box.current = n; assignRef(fref, n); }, role: 'search', 'data-placeholder': placeholder, ...rest,
    className: cx('gk-xs', look === 'quiet' && 'gk-xs--quiet', size === 'sm' && 'gk-xs--sm', className),
  },
  h('button', { type: 'button', className: 'gk-xs__btn', 'aria-label': label, 'aria-expanded': 'false', 'aria-controls': id }, svg2('gk-xs__ic', GLASS_IN)),
  h('input', { className: 'gk-xs__input', id, type: 'search', name, 'aria-label': label, autoComplete: 'off', spellCheck: false, enterKeyHint: 'search', tabIndex: -1, defaultValue: value ?? defaultValue }),
  h('button', { type: 'button', className: 'gk-xs__close', 'aria-label': closeLabel, tabIndex: -1 }, svg2(undefined, CROSS_IN)));
}
/**
 * <ExpandSearch placeholder="Search bikes…" width={280} shortcut="/" onChange={setQuery} onSearch={go} />
 * Same as expandSearch(searchField(…)): a round magnifier that stretches into a field, types its hint in and draws a ×.
 * Escape clears, then closes. value/defaultValue + onChange(text) for the text; open/defaultOpen + onOpen/onClose,
 * and onOpenChange(open) after each (the same name as Popover, Modal, Burger…).
 */
export const ExpandSearch = keyed('ExpandSearch', SearchInner, (p) => [p.look, p.size, p.name, p.label, p.closeLabel, p.className].join('|'));

/* ---------- liquid tab bar ---------- */

function LiquidInner({ fref, items = [], value, defaultValue = 0, onChange, mode, splash, label = 'Main', labels = true, goo = true, linkAs, className, style, ...rest }) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const [first] = useState(v);              // React draws the starting tab only; the vanilla code moves it after that
  const nav = useRef(null), api = useRef(null);
  const fid = 'lq-goo-' + useId().replace(/[^\w-]/g, '_');
  const opts = defined({ mode, splash });
  const live = useLatest({ setV });
  useIsoLayoutEffect(() => {
    api.current = M.liquidTabs(nav.current, { ...opts, onChange: (i, tab) => live.current.setV(i, tab) });
    return () => { const a = api.current; api.current = null; if (a) { killAll(a.el); a.destroy(); } };
  }, []);
  useIsoLayoutEffect(() => { if (api.current) Object.assign(api.current.opts, opts); }, [mode, splash]);
  useIsoLayoutEffect(() => { const a = api.current; if (a && typeof v === 'number' && a.index !== v) a.select(v); }, [v]);
  return h('nav', {
    ref: (n) => { nav.current = n; assignRef(fref, n); }, 'aria-label': label, ...rest,
    className: cx('gk-lq', !labels && 'gk-lq--icons', !goo && 'gk-lq--plain', className), style: { '--gk-lq-goo': `url(#${fid})`, ...style },
  },
  h('svg', { className: 'gk-lq__defs', width: 0, height: 0, 'aria-hidden': true, focusable: 'false' },
    h('filter', { id: fid, x: '-10%', y: '-90%', width: '120%', height: '280%', colorInterpolationFilters: 'sRGB' },
      h('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 7 }),
      h('feColorMatrix', { values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11' }))),
  h('span', { className: 'gk-lq__goo', 'aria-hidden': true }, h('span', { className: 'gk-lq__body' }), h('span', { className: 'gk-lq__drop' }), h('span', { className: 'gk-lq__drop' }), h('span', { className: 'gk-lq__bub' })),
  h('span', { className: 'gk-lq__dot', 'aria-hidden': true }),
  items.map((it, i) => h(it.href ? (linkAs || 'a') : 'button', {
    key: i, className: cx('gk-lq__tab', i === first && 'gk-is-on'), ...(it.href ? { href: it.href } : { type: 'button' }), 'aria-current': i === first ? 'page' : undefined,
  }, h('span', { className: 'gk-lq__ic', 'aria-hidden': true }, iconNode(it.icon)), h('span', { className: 'gk-lq__lb' }, it.label))));
}
/**
 * <LiquidTabs items={[{ label: 'Home', icon: 'home' }, { label: 'Bikes', icon: 'box' }]} value={tab} onChange={setTab} mode="dip" />
 * Same as liquidTabs(liquidBar(items, …)): the bar and a bubble over the active tab move like one liquid.
 * value is the active index; onChange(index, tabElement). Items with href are links (linkAs={Link} for Next.js).
 */
export const LiquidTabs = keyed('LiquidTabs', LiquidInner, (p) => [p.labels !== false, p.goo !== false, (p.items || []).map((it) => [plainText(it.label), typeof it.icon === 'string' ? it.icon : '', it.href ?? ''].join('~')).join('/')].join('|'));

/* ---------- burger ---------- */

const BURGER_WORDS = localized('burger', { open: 'Open menu', close: 'Close menu' });
/**
 * <Burger open={menuOpen} onToggle={setMenuOpen} controls="main-menu" />
 * Same as burger(button, open): three lines that turn into an ✕ and back. React owns `open` (or defaultOpen);
 * a click or Escape calls onToggle(next, button), then onOpenChange(next) (open + onOpenChange works too).
 * words: { open, close } labels the button. iconClassName styles the lines.
 */
export const Burger = forwardRef(function Burger({ open, defaultOpen = false, onToggle, onOpenChange, words, duration = 0.45, controls, escape = true, size, iconClassName, className, onClick, ...rest }, ref) {
  const [on, set] = useControllable(open, defaultOpen, (next, btn) => { onToggle?.(next, btn); onOpenChange?.(next); });
  const el = useRef(null), first = useRef(true);
  const w = { ...BURGER_WORDS, ...words };
  useIsoLayoutEffect(() => {
    M.burger(el.current, !!on, { duration: first.current ? 0 : duration });
    first.current = false;
  }, [on]);
  useEffect(() => () => { const b = el.current; if (!b) return; b.__burger?.tl?.kill(); M.g.set(b.querySelectorAll('.gk-burger > i'), { clearProps: 'all' }); delete b.__burger; }, []);
  const latest = useLatest({ on, set, escape });
  useEffect(() => {
    if (!escape) return;
    const key = (e) => {
      const L = latest.current;
      if (e.key !== 'Escape' || !L.on || e.defaultPrevented) return;
      L.set(false, el.current); el.current?.focus();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [escape]);
  return h('button', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, type: 'button', 'aria-expanded': !!on, 'aria-label': on ? w.close : w.open, 'aria-controls': controls || undefined, ...rest,
    className: cx('gk-iconbtn', size && 'gk-iconbtn--' + size, on && 'gk-is-open', className),
    onClick: (e) => { onClick?.(e); if (!e.defaultPrevented) set(!on, e.currentTarget); },
  }, h('span', { className: cx('gk-burger', iconClassName), 'aria-hidden': true }, h('i'), h('i'), h('i')));
});
