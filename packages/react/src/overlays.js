'use client';
/* Overlays from @gecko-ui-kit/overlays as React components. The vanilla code still opens, places, animates,
   stacks and closes them; React content is drawn into them through portals.

   How React content gets in: each overlay keeps a few empty "holder" elements (display: contents) that React
   renders your content into while they are still off the page. When the overlay opens, the holders are moved
   inside it, so the vanilla code can already measure and focus the real content. React never shares an
   element with the vanilla code, so neither one can break the other.

   Esc: the first overlay that opens calls bindEscape() from @gecko-ui-kit/overlays. It installs one listener
   for the whole page (calling it again does nothing), and a single Esc press closes only the newest layer,
   even next to AppShell's or createShell()'s own keys. */
import { Fragment, forwardRef, useCallback, useEffect, useId, useImperativeHandle, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as O from '@gecko-ui-kit/overlays';
import { g, RM, D, localized } from '@gecko-ui-kit/motion';
import { esc, raw } from '@gecko-ui-kit/components';
import { h, cx, same, useLatest, useControllable, useIsoLayoutEffect, enhancer, mounted } from './core.js';
import { deref, liveOptions, useHandleRef, useMarkup, splitAttrs, openTeller, openChangeMount } from './internal.js';
import { withDefault, viaUpdate } from './update.js';


/* ---------- shared helpers ---------- */
/** false on the server and in the first browser render (hydration), true after mount. */
function useClient() { const [c, set] = useState(false); useEffect(() => set(true), []); return c; }
const useForce = () => useReducer((n) => n + 1, 0)[1];
/** An empty element React renders into while it is off the page; display: contents keeps it out of the layout. */
const holder = (tag = 'div') => { const d = document.createElement(tag); d.style.display = 'contents'; return d; };
const FOCUSABLE = '[data-autofocus], input, button, [href], select, textarea';
const portal = (node, el) => (el && node != null && node !== false ? createPortal(node, el) : null);
/** Bump a number whenever `spec` changes by content (functions do not count): use it as an effect dependency. */
function useVersion(spec) {
  const r = useRef({ spec, v: 0 });
  if (!same(r.current.spec, spec)) r.current = { spec, v: r.current.v + 1 };
  return r.current.v;
}
const isText = (x) => typeof x === 'string' || typeof x === 'number';

/* ---------- modal and drawer ---------- */
/* The shared part of Modal and Drawer (kind 'modal' | 'drawer'): the holders React draws into, the layer that opens
   when `open` turns true and closes (animated) when it turns false, onClose + onOpenChange(false) when it closes from inside, the aria name,
   the ✕ label, and the sub / footer rows that may change while it is open.
     create(options) → the layer (O.modal / O.drawer with the kind's own options)
     onMount(el, holders) after the common parts are in · sync(el) after every render while it is open
   Returns the holders while there is something to draw (open or closing), else null. */
function useLayer(kind, { open, onClose, onOpenChange, title, sub, footer, words }, { head = false, create, onMount, sync }) {
  const client = useClient();
  const box = useRef(null);
  if (client && !box.current) box.current = { ...(head ? { head: holder('span') } : null), title: holder('span'), sub: holder('span'), body: holder(), foot: holder() };
  const layer = useRef(null), alive = useRef(false), force = useForce();
  const cb = useLatest({ onClose, onOpenChange });
  const titleId = useId();

  useIsoLayoutEffect(() => {
    if (!open || !client) return;
    const b = box.current;
    O.bindEscape();
    alive.current = true;
    const l = create({
      title: '', body: '', foot: ' ', words: words ?? {},
      onMount: (el) => {
        const h3 = el.querySelector(`.gk-${kind}__head h3`); h3.id = titleId; h3.append(b.title);
        const p = document.createElement('p'); p.append(b.sub); h3.after(p);
        el.querySelector(`.gk-${kind}__body`).append(b.body);
        const foot = el.querySelector(`.gk-${kind}__foot`); foot.textContent = ''; foot.append(b.foot);
        onMount?.(el, b);
      },
      onClose: () => {
        if (layer.current === l) { layer.current = null; cb.current.onClose?.(); cb.current.onOpenChange?.(false); }
        if (!layer.current) { alive.current = false; force(); }
      },
    });
    layer.current = l;
    return () => { if (layer.current === l) { layer.current = null; l.close(); } };
  }, [open, client]);

  // things that may change while it is open
  useIsoLayoutEffect(() => {
    const el = layer.current?.el; if (!el) return;
    sync?.(el);
    el.querySelector(`.gk-${kind}__head [data-close]`)?.setAttribute('aria-label', words?.close ?? 'Close');
    if (isText(title)) { el.setAttribute('aria-label', String(title)); el.removeAttribute('aria-labelledby'); }
    else { el.removeAttribute('aria-label'); el.setAttribute('aria-labelledby', titleId); }
    const p = box.current.sub.parentElement; if (p) p.hidden = sub == null || sub === '' || sub === false;
    const foot = box.current.foot.parentElement; if (foot) foot.style.display = footer ? '' : 'none';
  });

  return client && (open || alive.current) ? box.current : null;
}

/**
 * <Modal open={open} onClose={() => setOpen(false)} title="Edit bike" sub="Honda Click" size="sm"
 *        footer={<Button variant="primary" onClick={save}>Save</Button>}>
 *   …any React content…
 * </Modal>
 * Opens when `open` turns true (zooms out of `anchor` if given; bottom sheet on phones) and closes, animated,
 * when it turns false. Closing from inside (✕, scrim, Esc) calls onClose, then onOpenChange(false): set open to false
 * in either (open + onOpenChange works like Popover and ReportDialog).
 * title, sub and footer may change while it is open; title and sub may be text or React nodes.
 * words: { close } — the ✕ button's label (default 'Close'), e.g. words={{ close: 'ปิด' }}.
 */
export function Modal({ open, onClose, onOpenChange, title = '', sub = '', size = '', anchor, footer, words, children }) {
  const b = useLayer('modal', { open, onClose, onOpenChange, title, sub, footer, words }, {
    create: (o) => O.modal({ ...o, size, anchor: deref(anchor) }),
    onMount: (el, x) => { x.body.querySelector(FOCUSABLE)?.focus({ preventScroll: true }); },
    sync: (el) => { el.className = `gk-modal ${size ? 'gk-modal--' + size : ''}`; },
  });
  if (!b) return null;
  return h(Fragment, null, portal(title, b.title), portal(sub, b.sub), portal(children, b.body), portal(footer, b.foot));
}

/**
 * <Reader open={open} onClose={() => setOpen(false)} title="Privacy policy" sub="Updated 1 December 2026" progress
 *         footer={<><a href="/privacy">Open as a full page</a><Button onClick={() => setOpen(false)}>Close</Button></>}>
 *   <div className="gk-prose">…the document…</div>
 * </Reader>
 * A long document to read (reader() from @gecko-ui-kit/overlays): 800px wide, the head and footer stay put while the
 * text scrolls with room under its last line; a sheet up to 92% of the screen on phones. progress: a bar under the
 * head that fills as you read. Links to #id inside scroll the text. Opens with focus on its title. open / onClose /
 * onOpenChange / words work as in Modal.
 */
export function Reader({ open, onClose, onOpenChange, title = '', sub = '', progress = false, anchor, footer, words, children }) {
  const b = useLayer('modal', { open, onClose, onOpenChange, title, sub, footer, words }, {
    create: (o) => O.reader({ ...o, progress, anchor: deref(anchor), onMount: (body) => o.onMount(body.closest('.gk-modal')) }),
  });
  if (!b) return null;
  return h(Fragment, null, portal(title, b.title), portal(sub, b.sub), portal(children, b.body), portal(footer, b.foot));
}

/**
 * <Drawer open={open} onClose={() => setOpen(false)} title="Somchai K." sub="Customer since 2023"
 *         head={<Avatar …/>} side="right" footer={<Button>Message</Button>}>…</Drawer>
 * Slides in from the side (a bottom sheet on phones); its content drifts up as it lands. Opening a drawer
 * closes any other drawer. Closing from inside (✕, scrim, Esc) calls onClose, then onOpenChange(false).
 * words: { close } — the ✕ button's label.
 */
export function Drawer({ open, onClose, onOpenChange, title = '', sub = '', head, side = 'right', footer, words, children }) {
  const b = useLayer('drawer', { open, onClose, onOpenChange, title, sub, footer, words }, {
    head: true,
    create: (o) => O.drawer({ ...o, side }),
    onMount: (el, x) => {
      el.querySelector('.gk-drawer__title').prepend(x.head);
      if (!RM() && x.body.children.length) g.fromTo(x.body.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.12, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
    },
  });
  if (!b) return null;
  return h(Fragment, null, portal(head, b.head), portal(title, b.title), portal(sub, b.sub), portal(children, b.body), portal(footer, b.foot));
}

/* ---------- confirm ---------- */
function openConfirm({ title = 'Are you sure?', body = '', ok = 'Confirm', cancel = 'Cancel', danger = false, anchor } = {}) {
  let answered = false, layer = null;
  O.bindEscape();
  const promise = new Promise((res) => {
    layer = O.modal({
      title: raw(esc(title)), size: 'sm', anchor: deref(anchor), body: body ? raw(`<p class="gk-muted">${esc(body)}</p>`) : '',
      foot: raw(`<button type="button" class="gk-btn" data-close>${esc(cancel)}</button><button type="button" class="gk-btn ${danger ? 'gk-btn--danger' : 'gk-btn--primary'}" data-ok>${esc(ok)}</button>`),
      onMount: (el, close) => {
        el.setAttribute('aria-label', String(title));
        el.querySelector('[data-ok]').addEventListener('click', () => { answered = true; res(true); close(); });
      },
      onClose: () => { if (!answered) res(false); },
    });
  });
  return { promise, close: () => layer?.close() };
}
/**
 * const ok = await confirm({ title: 'Cancel this booking?', body: 'The rider gets a refund.', ok: 'Cancel booking', danger: true })
 * The same dialog as confirm() from @gecko-ui-kit/overlays, but title and body are always shown as plain text
 * (safe for your data). Resolves true for OK, false for Cancel / ✕ / scrim / Esc. Call it from an event handler.
 */
export const confirm = (opts) => openConfirm(opts).promise;

/**
 * const confirm = useConfirm();   …   if (await confirm({ title: 'Delete project?', danger: true })) remove()
 * Same as confirm(), and a dialog that is still open when the component unmounts is closed (answer: false).
 */
export function useConfirm() {
  const open = useRef(null); if (!open.current) open.current = new Set();
  useEffect(() => () => { [...open.current].forEach((c) => c()); open.current.clear(); }, []);
  return useCallback((opts) => {
    const c = openConfirm(opts);
    open.current.add(c.close);
    c.promise.finally(() => open.current.delete(c.close));
    return c.promise;
  }, []);
}

/* ---------- popover ---------- */
const Trigger = (props) => h('span', { ...props, style: { display: 'contents' }, suppressHydrationWarning: true });

/**
 * <Popover content={(close) => <ShareForm onDone={close} />} align="end" label="Share" className="gk-pop--wide">
 *   <Button icon="send">Share</Button>
 * </Popover>
 * A panel that pops out of its trigger (the one child). Clicking the trigger toggles it; a click outside,
 * Esc or a resize closes it. Controlled with open + onOpenChange, or uncontrolled (defaultOpen).
 * ref → { open(), close(), isOpen, el }.
 */
export const Popover = forwardRef(function Popover({ content, open, defaultOpen = false, onOpenChange, align = 'start', className = '', label = '', children }, ref) {
  const client = useClient();
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const wrap = useRef(null), layer = useRef(null), box = useRef(null), alive = useRef(false), force = useForce();
  if (client && !box.current) box.current = holder();
  const close = useCallback(() => layer.current?.close(), []);
  const state = useLatest({ isOpen, setOpen });
  useImperativeHandle(ref, () => ({
    open: () => state.current.setOpen(true), close: () => state.current.setOpen(false),
    get isOpen() { return !!layer.current && !layer.current.closing; }, get el() { return layer.current?.el ?? null; },
  }), []);

  useIsoLayoutEffect(() => {
    if (!isOpen || !client) return;
    const anchor = wrap.current?.firstElementChild; if (!anchor) return;
    O.bindEscape();
    alive.current = true;
    const l = O.popover(anchor, box.current, {
      align, className, label, bind: false,
      onClose: () => {
        if (layer.current === l) { layer.current = null; state.current.setOpen(false); }
        if (!layer.current) { alive.current = false; force(); }
      },
    });
    layer.current = l;
    return () => { if (layer.current === l) { layer.current = null; l.close(); } };
  }, [isOpen, client]);

  const body = client && (isOpen || alive.current) ? (typeof content === 'function' ? content(close) : content) : null;
  return h(Fragment, null,
    h(Trigger, { ref: wrap, 'data-gecko': 'Popover', onClick: (e) => { if (!e.defaultPrevented) setOpen(!(layer.current && !layer.current.closing)); } }, children),
    portal(body, box.current));
});

/* ---------- menu ---------- */
const menuItems = (items, onPick) => (items || []).filter((it) => it != null && it !== false).map((it, i) => {
  if (it === '-' || it.sep) return '-';
  if (it.section != null) return { label: String(it.section) };
  return { icon: it.icon, label: String(it.label ?? ''), kbd: it.kbd ? esc(it.kbd) : '', danger: !!it.danger, run: (anchor) => onPick(it, i, anchor) };
});

/**
 * <Menu items={[{ section: 'Booking' }, { icon: 'edit', label: 'Edit', kbd: 'E', run: edit }, '-',
 *               { icon: 'trash', label: 'Cancel booking', danger: true, run: cancel }]}
 *       onSelect={(item) => …} align="end">
 *   <IconButton icon="more" label="More" />
 * </Menu>
 * A popover with a list of actions that slide in; ↑ ↓ move between them. Picking one closes the menu, then
 * calls item.run(trigger) and onSelect(item, index). { section } is a heading, '-' a line.
 * onOpenChange(open) when it opens and when it closes. ref → { open(), close(), isOpen }.
 */
export const Menu = forwardRef(function Menu({ items = [], onSelect, onOpenChange, align = 'start', className = '', label = '', children }, ref) {
  const wrap = useRef(null), layer = useRef(null);
  const latest = useLatest({ items, onSelect, onOpenChange, align, className, label });
  const tell = useRef(null); if (!tell.current) tell.current = openTeller(() => latest.current.onOpenChange);
  const show = () => {
    const anchor = wrap.current?.firstElementChild; if (!anchor) return;
    const p = latest.current;
    O.bindEscape();
    const l = O.menu(anchor, menuItems(p.items, (it, i, a) => { it.run?.(a); latest.current.onSelect?.(it, i); }), {
      align: p.align, className: p.className, label: p.label, onClose: () => { if (layer.current === l) { layer.current = null; tell.current(false); } },
    });
    layer.current = l;
    if (l) tell.current(true);
  };
  /** quiet: unmounting, so the app is not told. */
  const hide = (quiet) => { const l = layer.current; layer.current = null; l?.close(); if (l && quiet !== true) tell.current(false); };
  const isOpen = () => !!layer.current && !layer.current.closing;
  useImperativeHandle(ref, () => ({ open: () => { if (!isOpen()) show(); }, close: () => hide(), get isOpen() { return isOpen(); } }), []);
  useEffect(() => () => hide(true), []);
  return h(Trigger, { ref: wrap, 'data-gecko': 'Menu', onClick: (e) => { if (e.defaultPrevented) return; isOpen() ? hide() : show(); } }, children);
});

/* ---------- context menu ---------- */
/* Copies of the items on every open, so checked items flip on the copy (never on your data), and run()
   is always the latest one. */
const ctxCopy = (list, onPick) => (list || []).map((it) => {
  if (it == null || it === false || it === '-' || it.sep || it.section != null) return it;
  const c = { ...it };
  if (Array.isArray(it.items)) c.items = ctxCopy(it.items, onPick);
  else c.run = (el, item) => onPick(it, item, el);
  return c;
});

/**
 * <ContextMenu items={(event, el) => [{ icon: 'edit', label: 'Rename', kbd: 'F2', run: rename }, '-', …]}
 *              selector="[data-row]" onSelect={(item, el) => …}>
 *   <table>…rows…</table>
 * </ContextMenu>
 * Right-click, long-press (touch) or Shift+F10 inside it opens a menu that grows from the pointer, with
 * submenus ({ items }), ticks ({ checked }), sections ({ section }) and lines ('-'). items may be a list or
 * (event, el) => list (return [] for the browser's own menu). Picking calls item.run(el, item) and
 * onSelect(item, el); for a checked item, item.checked is already flipped.
 * onOpen(el) / onClose(el), and onOpenChange(open) after each. as="tbody" changes the wrapper element.
 * ref → { open(x, y, el?), close(), isOpen, menu, el }.
 */
export const ContextMenu = forwardRef(function ContextMenu({ items, onSelect, onOpen, onClose, onOpenChange, selector, longPress, nativeOnShift, icons, shortcuts, words, as = 'div', children, ...rest }, ref) {
  const el = useRef(null), cur = useRef(null);
  const latest = useLatest({ items, onSelect, onOpen, onClose, onOpenChange });
  const tell = useRef(null); if (!tell.current) tell.current = openTeller(() => latest.current.onOpenChange);
  const v = useVersion({ selector, longPress, nativeOnShift, icons, shortcuts, words });
  useImperativeHandle(ref, () => ({
    open: (x, y, target) => cur.current?.open(x, y, target),
    close: () => cur.current?.close(),
    get isOpen() { return !!cur.current?.isOpen; },
    get menu() { return cur.current?.el ?? null; },
    get el() { return el.current; },
  }), []);
  useIsoLayoutEffect(() => {
    const pick = (orig, copy, target) => { orig.run?.(target, copy); latest.current.onSelect?.(copy, target); };
    const source = (event, target) => {
      const it = latest.current.items;
      return ctxCopy(typeof it === 'function' ? it(event, target) : it, pick);
    };
    const opts = { onOpen: (x) => { latest.current.onOpen?.(x); tell.current(true); }, onClose: (x) => { latest.current.onClose?.(x); tell.current(false); } };
    const o = { selector, longPress, nativeOnShift, icons, shortcuts, words };
    for (const k in o) if (o[k] !== undefined) opts[k] = o[k];
    const cm = O.contextMenu(el.current, source, opts);
    cur.current = cm;
    return () => { cur.current = null; cm?.destroy(); };
  }, [v]);
  return h(as, { ref: el, ...rest }, children);
});

/* ---------- tooltip ---------- */
/**
 * <Tooltip text="Edit booking"><IconButton icon="edit" label="Edit" /></Tooltip>
 * <Tooltip text={<>Somchai K.<br/>Mechanic</>} side="right">…</Tooltip>
 * The same small label as data-tip + initTips(): it fades in under its child (side="right": beside it) on
 * hover or keyboard focus, and stays hidden on touch screens (narrower than config.mobile).
 * text may be a string or React nodes. Inside an element with data-tips-right it opens to the right.
 */
export function Tooltip({ text, side = 'below', disabled = false, children }) {
  const wrap = useRef(null), tipEl = useRef(null);
  const [tip, setTip] = useState(null);
  const id = useId();
  const latest = useLatest({ text, side, disabled });
  useEffect(() => {
    const t = wrap.current?.firstElementChild; if (!t) return;
    const show = () => {
      const p = latest.current;
      if (p.disabled || p.text == null || p.text === '' || p.text === false || innerWidth <= O.config.mobile) return;
      const r = t.getBoundingClientRect(), right = p.side === 'right' || !!t.closest('[data-tips-right]');
      t.setAttribute('aria-describedby', id);
      setTip(right ? { right, left: r.right + 12, top: r.top + r.height / 2 } : { right, left: r.left + r.width / 2, top: r.bottom + 10 });
    };
    const hide = () => { t.removeAttribute('aria-describedby'); setTip(null); };
    const out = (e) => { if (!t.contains(e.relatedTarget)) hide(); };
    t.addEventListener('pointerenter', show); t.addEventListener('focusin', show);
    t.addEventListener('pointerleave', out); t.addEventListener('focusout', out); t.addEventListener('pointerdown', hide);
    return () => {
      t.removeEventListener('pointerenter', show); t.removeEventListener('focusin', show);
      t.removeEventListener('pointerleave', out); t.removeEventListener('focusout', out); t.removeEventListener('pointerdown', hide);
      t.removeAttribute('aria-describedby'); setTip(null);
    };
  }, []);
  useIsoLayoutEffect(() => {
    const el = tipEl.current; if (!el) return;
    // centred on its element with xPercent / yPercent (GSAP owns the transform)
    const at = tip.right ? { xPercent: 0, yPercent: -50 } : { xPercent: -50, yPercent: 0 };
    const tw = g.fromTo(el, { ...at, opacity: 0, x: tip.right ? -4 : 0, y: tip.right ? 0 : -4 }, { ...at, opacity: 1, x: 0, y: 0, duration: D(0.25), ease: 'power3.out', overwrite: true });
    return () => tw.kill();
  }, [tip]);
  useEffect(() => { if (disabled && tip) setTip(null); }, [disabled]);
  return h(Fragment, null,
    h(Trigger, { ref: wrap, 'data-gecko': 'Tooltip' }, children),
    tip ? createPortal(h('div', {
      ref: tipEl, id, role: 'tooltip', className: cx('gk-tip', tip.right && 'gk-is-side'),
      style: { display: 'block', left: tip.left, top: tip.top },
    }, text), document.body) : null);
}

/* ---------- toast ---------- */
/**
 * toast('Booking saved', { tone: 'good', icon: 'check', undo: () => restore(), duration: 4200 }) → close()
 * The vanilla toast, callable from anywhere in the browser (event handlers, effects, after a fetch); no
 * provider needed. The text is shown as plain text (safe for your data). tone: '' | 'good' | 'warn' | 'bad'.
 */
export const toast = (text, opts = {}) => O.toast(raw(esc(text == null ? '' : String(text))), { ...opts, ...(opts.undoneText != null ? { undoneText: raw(esc(String(opts.undoneText))) } : null) });

/* ---------- cookie banner ---------- */
/**
 * <CookieBanner policy="/privacy" onChange={(choices) => choices.analytics && loadAnalytics()} ref={cookies} />
 * Slides up from the bottom (position="start" | "end": a card in a corner) with Reject all / Accept all /
 * Settings, remembers the answer in localStorage, and stays away on later visits until `version` goes up.
 * Draws nothing where it is placed. ref → { choices, allowed(id), open({ settings }), close(), reset(), visible, el }
 * (open() from a "Cookie settings" link brings it back).
 */
export const CookieBanner = forwardRef(function CookieBanner({ onChange, mount, ...opts }, ref) {
  const cur = useRef(null);
  const latest = useLatest({ onChange });
  const v = useVersion(opts);
  const optsRef = useLatest(opts), mountRef = useLatest(mount);
  useImperativeHandle(ref, () => ({
    get choices() { return cur.current?.choices ?? null; },
    get visible() { return !!cur.current?.visible; },
    get el() { return cur.current?.el ?? null; },
    allowed: (id) => !!cur.current?.allowed(id),
    open: (o) => { cur.current?.open(o); },
    close: () => { cur.current?.close(); },
    reset: () => { cur.current?.reset(); },
  }), []);
  useIsoLayoutEffect(() => {
    const b = O.cookieBanner({ ...optsRef.current, mount: deref(mountRef.current), onChange: (c, info) => latest.current.onChange?.(c, info) });
    cur.current = b;
    return () => { if (cur.current === b) cur.current = null; b.destroy(); };
  }, [v]);
  return null;
});

/* ---------- loading bar ---------- */
/**
 * const bar = useLoadingBar({ color: 'var(--gk-good)' });   …   bar.start(); await save(); bar.done()
 * The thin loading line along the top of the page (or along the top of `mount`). Returns a handle that stays
 * the same for the component's life: start() · done() · done(true) · fail() · set(0..1) · inc(n) · value ·
 * loads · active · el. Every start() needs its done(); quick loads never show it. Removed on unmount.
 */
export function useLoadingBar(options = {}) {
  const cur = useRef(null), api = useRef(null), live = useRef(false);
  const v = useVersion(options);
  const opts = useLatest(options);
  if (!api.current) {
    // the bar is made on the first start() / set() / inc(), so nothing is added to the page until it is needed
    const make = () => { if (!cur.current && live.current) cur.current = O.loadingBar({ ...opts.current, mount: deref(opts.current.mount) }); return cur.current; };
    const call = (k, create) => (...a) => { (create ? make() : cur.current)?.[k](...a); return api.current; };
    api.current = {
      start: call('start', true), done: call('done'), fail: call('fail', true), set: call('set', true), inc: call('inc', true),
      get value() { return cur.current?.value ?? 0; }, get loads() { return cur.current?.loads ?? 0; },
      get active() { return !!cur.current?.active; }, get el() { return cur.current?.el ?? null; },
    };
  }
  useIsoLayoutEffect(() => {
    live.current = true;
    return () => { live.current = false; const b = cur.current; cur.current = null; b?.destroy(); };
  }, [v]);
  return api.current;
}

/**
 * <LoadingBar active={isPending} />   (or a ref: bar.current.start() / done())
 * The same bar as a component: it starts when `active` turns true and finishes when it turns false.
 * Every option of loadingBar() is a prop (mount, height, color, trickle, delay, label, words).
 */
export const LoadingBar = forwardRef(function LoadingBar({ active, ...options }, ref) {
  const bar = useLoadingBar(options);
  useImperativeHandle(ref, () => bar, [bar]);
  const was = useRef(false);
  useIsoLayoutEffect(() => {
    if (active === undefined) return;
    if (active && !was.current) bar.start();
    else if (!active && was.current) bar.done();
    was.current = !!active;
  }, [active]);
  return null;
});

/* ---------- command palette ---------- */
/**
 * <CommandPalette open={open} onClose={() => setOpen(false)} placeholder="Search bikes, riders…"
 *   search={(q) => [{ label: 'Bikes', items: bikes.filter(…).map((b) => ({ title: b.name, sub: b.plate, icon: 'bike', run: () => openBike(b) })) }]}
 *   onSelect={(item) => …} />
 * The ⌘K search window: arrow keys move a stretchy highlight, Enter picks, Esc closes. search(q) gets the
 * lowercased text and returns groups; picking an item closes the palette, then calls item.run() and onSelect(item).
 * Closing by itself calls onClose, then onOpenChange(false).
 */
export function CommandPalette({ open, onClose, onOpenChange, onSelect, search, placeholder = 'Search…', emptyTitle, emptyBody }) {
  const layer = useRef(null);
  const latest = useLatest({ onClose, onOpenChange, onSelect, search });
  useIsoLayoutEffect(() => {
    if (!open) return;
    O.bindEscape();
    const opts = {
      placeholder,
      search: (q) => (latest.current.search?.(q) || []).map((gr) => ({
        label: gr.label ?? '',
        items: (gr.items || []).map((it) => { const { html, ...safe } = it; return { ...safe, run: () => { it.run?.(); latest.current.onSelect?.(it); } }; }),
      })),
    };
    if (emptyTitle != null) opts.emptyTitle = emptyTitle;
    if (emptyBody != null) opts.emptyBody = emptyBody;
    const l = O.palette(opts);
    if (!l) return;     // another palette is open
    l.onClose = () => { if (layer.current === l) { layer.current = null; latest.current.onClose?.(); latest.current.onOpenChange?.(false); } };
    layer.current = l;
    return () => { if (layer.current === l) { layer.current = null; l.close(); } };
  }, [open]);
  return null;
}

/* ---------- tour ---------- */
const TOUR_OPTS = ['placement', 'padding', 'radius', 'backdrop', 'scroll', 'words'];
/**
 * <Tour open={touring} onEnd={() => setTouring(false)} steps={[
 *   { title: 'Welcome', text: 'A quick look around.' },                    // no target: in the middle
 *   { target: searchRef, title: 'Find a bike', text: 'Search by name or plate.' },
 *   { target: '#calendar', title: 'Bookings', content: <p>Drag a booking to <b>move</b> it.</p> },
 * ]} />
 * Dims the page except a spotlight around each stop; a bubble explains it. ← → move, Esc ends.
 * target: a ref, an element or a selector (not on the page → skipped). content: React nodes instead of text.
 * onStep(index, step) · onEnd(finished) (finished = Done on the last step), then onOpenChange(false). Setting open to
 * false ends it (quietly).
 * ref → { start(i), next(), prev(), go(i), stop(), index, active }.
 */
export const Tour = forwardRef(function Tour({ steps = [], open = false, start = 0, onStep, onEnd, onOpenChange, ...rest }, ref) {
  const client = useClient();
  const holders = useRef([]);
  if (client) steps.forEach((s, i) => { if (s?.content != null && !holders.current[i]) holders.current[i] = holder(); });
  const cur = useRef(null), quiet = useRef(false);
  const latest = useLatest({ steps, onStep, onEnd, onOpenChange });
  const o = {}; TOUR_OPTS.forEach((k) => { if (rest[k] !== undefined) o[k] = rest[k]; });
  const v = useVersion({ steps: steps.map((s) => { if (!s) return s; const { content, ...x } = s; return { ...x, content: content != null }; }), o });
  const optsRef = useLatest(o);
  useImperativeHandle(ref, () => ({
    start: (i) => cur.current?.start(i) ?? false, next: () => cur.current?.next(), prev: () => cur.current?.prev(),
    go: (i) => cur.current?.go(i), stop: () => cur.current?.stop(),
    get index() { return cur.current?.index ?? -1; }, get active() { return !!cur.current?.active; },
  }), []);

  useIsoLayoutEffect(() => {
    if (!client) return;
    const list = latest.current.steps.map((s, i) => {
      if (!s) return s;
      const { content, target, ...x } = s;
      const step = { ...x };
      Object.defineProperty(step, 'target', { enumerable: true, get: () => { const t = deref(target); return t !== target ? t ?? false : t; } });
      if (content != null && holders.current[i]) step.html = holders.current[i];
      return step;
    });
    const t = O.tour(list, {
      ...optsRef.current, start: false,
      onStep: (i) => latest.current.onStep?.(i, latest.current.steps[i]),
      onEnd: (finished) => { if (!quiet.current) { latest.current.onEnd?.(finished); latest.current.onOpenChange?.(false); } },
    });
    cur.current = t;
    return () => { if (cur.current === t) cur.current = null; t.destroy(); };
  }, [client, v]);

  useIsoLayoutEffect(() => {
    const t = cur.current; if (!t) return;
    if (open && !t.active) t.start(start);
    else if (!open && t.active) { quiet.current = true; t.stop(); quiet.current = false; }
  }, [open, client, v]);

  if (!client) return null;
  return h(Fragment, null, steps.map((s, i) => (s?.content != null && holders.current[i] ? h(Fragment, { key: i }, createPortal(s.content, holders.current[i])) : null)));
});

/* ---------- lightbox ---------- */
const lbItems = (items) => (items || []).map((it) => {
  if (typeof it === 'string') return it;
  const { from, ...x } = it;
  return from === undefined ? x : { ...x, from: deref(from) };
});

/**
 * <Lightbox open={i >= 0} index={i} onClose={() => setI(-1)} onChange={setI}
 *   items={photos.map((p, k) => ({ src: p.big, alt: p.alt, caption: p.caption, from: thumbs.current[k] }))} />
 * Full-screen images that grow out of their thumbnail (`from`: an element, a ref or a selector) and shrink back
 * on close. Swipe or ← → between them; double-tap, pinch or Ctrl + wheel zooms; drag down closes.
 * onChange(index) · onClose(index) (✕, Esc, drag down), then onOpenChange(false): set open to false there.
 * Changing index moves it.
 */
export function Lightbox({ items = [], open = false, index = 0, onClose, onOpenChange, onChange, zoom, maxZoom, words }) {
  const cur = useRef(null);
  const latest = useLatest({ items, onClose, onOpenChange, onChange, index });
  useIsoLayoutEffect(() => {
    if (!open) return;
    O.bindEscape();
    const o = { start: latest.current.index, onChange: (i) => latest.current.onChange?.(i), onClose: (i) => { if (cur.current === lb) { cur.current = null; latest.current.onClose?.(i); latest.current.onOpenChange?.(false); } } };
    if (zoom !== undefined) o.zoom = zoom;
    if (maxZoom !== undefined) o.maxZoom = maxZoom;
    if (words !== undefined) o.words = words;
    const lb = O.lightbox(lbItems(latest.current.items), o);
    cur.current = lb;
    return () => { if (cur.current === lb) { cur.current = null; lb?.close(); } };
  }, [open]);
  useIsoLayoutEffect(() => { const lb = cur.current; if (lb && lb.index !== index) lb.go(index); }, [index]);
  return null;
}

/**
 * <LightboxGallery className="photos">
 *   <a href="/bikes/click-big.jpg" data-lightbox="bike" data-caption="Honda Click"><img src="/bikes/click.jpg" alt="Honda Click" /></a>
 *   …
 * </LightboxGallery>
 * Same as lightboxAll(el): clicking an element with data-lightbox opens every element with the same value as
 * one gallery (image: href, data-src or the inner <img>; caption: data-caption or title).
 * onChange(index), onClose(index), onOpenChange(open) (true on the click that opens it, false once it closed).
 */
export const LightboxGallery = enhancer('LightboxGallery', (el, o) => {
  if (!('onOpenChange' in o)) return O.lightboxAll(el, o);
  const { onOpenChange, onClose, ...x } = o;
  const tell = openTeller(() => onOpenChange), sel = x.selector || '[data-lightbox]';
  const click = (e) => { const t = e.target.closest?.(sel); if (t && el.contains(t)) tell(true); };
  el.addEventListener('click', click);
  const off = O.lightboxAll(el, { ...x, onClose: (i) => { onClose?.(i); tell(false); } });
  return () => { el.removeEventListener('click', click); off(); };
}, {
  options: ['selector', 'zoom', 'maxZoom', 'words', 'onChange', 'onClose', 'onOpenChange'],
});

/* ---------- hover card ---------- */

/**
 * <HoverCard content={<ProfileCard person={p} />}><a href={`/people/${p.id}`}>{p.name}</a></HoverCard>
 * Same as hoverCard(): rest the pointer (or keyboard focus) on the children and a small card grows out of them
 * with `content`; between two HoverCards the open card glides across. delay (450 ms), hideDelay (220 ms),
 * align ('start' | 'center' | 'end'), width (300), touch (false), className, onOpen(), onClose(), onOpenChange(open).
 * Use HoverCardBody for the ready-made avatar / name / rows layout. ref → { open(), close(), isOpen, el }.
 */
export const HoverCard = forwardRef(function HoverCard({ content, as = 'span', delay, hideDelay, align, width, touch, className: cardClass, onOpen, onClose, onOpenChange, children, ...rest }, ref) {
  const client = useClient();
  const wrap = useRef(null), box = useRef(null), cur = useRef(null);
  if (client && !box.current) box.current = holder();
  const latest = useLatest({ onOpen, onClose, onOpenChange });
  const tell = useRef(null); if (!tell.current) tell.current = openTeller(() => latest.current.onOpenChange);
  useImperativeHandle(ref, () => ({
    open: () => cur.current?.open(wrap.current), close: () => cur.current?.close(),
    get isOpen() { return !!cur.current?.isOpen && cur.current.trigger === wrap.current; }, get el() { return wrap.current; },
  }), []);
  useIsoLayoutEffect(() => {
    if (!client) return;
    O.bindEscape();
    const o = { content: () => box.current, onOpen: () => { latest.current.onOpen?.(); tell.current(true); }, onClose: () => { latest.current.onClose?.(); tell.current(false); } };
    if (delay != null) o.delay = delay;
    if (hideDelay != null) o.hideDelay = hideDelay;
    if (align) o.align = align;
    if (width) o.width = width;
    if (touch != null) o.touch = touch;
    if (cardClass) o.className = cardClass;
    const x = O.hoverCard(wrap.current, o);
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [client, delay, hideDelay, align, width, touch, cardClass]);
  return h(Fragment, null,
    h(as, { ref: wrap, ...rest, 'data-gecko': 'HoverCard' }, children),
    portal(content, box.current));
});

/**
 * <HoverCardBody title="Pim Wong" sub="Design lead" tone="rose" body="Usually replies within an hour." meta={[['Bookings', '128']]} />
 * The ready-made card layout of hoverCardHTML(): an avatar (image or initials), a name and a line under it, text
 * and label / value rows.
 */
export function HoverCardBody({ title = '', sub = '', image = '', initials = '', tone = 'indigo', body = '', meta = [], cover = '', children }) {
  const ini = initials || String(title).split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  return h(Fragment, null,
    cover ? h('div', { className: 'gk-hcard__cover', style: { backgroundImage: `url('${cover}')` } }) : null,
    h('div', { className: 'gk-hcard__head' },
      image ? h('img', { className: 'gk-hcard__img', src: image, alt: '' }) : h('span', { className: `gk-av gk-av--lg gk-av--${tone}` }, ini),
      h('span', { className: 'gk-hcard__who' }, h('b', null, title), sub ? h('small', null, sub) : null)),
    body ? h('p', { className: 'gk-hcard__body' }, body) : null,
    meta.length ? h('dl', { className: 'gk-hcard__meta' }, meta.map(([k, v], i) => h('div', { key: i }, h('dt', null, k), h('dd', null, v)))) : null,
    children);
}

/* ---------- share button ---------- */
const SHARE_WORDS = localized('shareButton', { share: 'Share' });
const shareInner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(O.SHARE_GLYPHS.share)?.[1] ?? '';
const shareGlyph = () => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', dangerouslySetInnerHTML: { __html: shareInner } });

/**
 * <ShareButton url={`https://motorent.example/bikes/${id}`} title={bike.name} onShare={(target) => track('share', target)} />
 * The same button as shareBtn(), wired by shareButton(): on a phone the phone's own share sheet opens; elsewhere a panel
 * pops out with LINE, Facebook, X, email and "Copy link" (its icon turns into a tick). url / title / text: a string or
 * () => string (default: the page). targets, native ('mobile' | true | false), align, reset, words.
 * label, iconOnly, variant ('' | 'primary' | 'ghost'), size, or your own children instead of the label.
 * onShare(target, sh), onOpen(panel), onClose(), onOpenChange(open). ref → { open(), close(), isOpen, el }.
 */
export const ShareButton = forwardRef(function ShareButton({ url, title, text, targets, native, align, reset, words, onShare, onOpen, onClose, onOpenChange,
  label, iconOnly = false, variant = '', size = '', className, children, ...rest }, ref) {
  const btn = useRef(null), cur = useRef(null);
  const latest = useLatest({ url, title, text, onShare, onOpen, onClose, onOpenChange });
  const tell = useRef(null); if (!tell.current) tell.current = openTeller(() => latest.current.onOpenChange);
  const W = { ...SHARE_WORDS, ...words };
  const L = label || W.share;
  const api = useRef(null);
  if (!api.current) api.current = { open: (x) => { cur.current?.open(x); }, close: () => { cur.current?.close(); }, get isOpen() { return !!cur.current?.isOpen; }, get el() { return btn.current; } };
  useImperativeHandle(ref, () => api.current, []);
  const v = useVersion({ targets, native, align, reset, words });
  useIsoLayoutEffect(() => {
    O.bindEscape();
    const read = (k) => () => { const x = latest.current[k]; return typeof x === 'function' ? x() : x ?? undefined; };
    const o = {
      url: read('url'), title: read('title'), text: read('text'),
      onShare: (t) => latest.current.onShare?.(t, api.current), onOpen: (p) => { latest.current.onOpen?.(p); tell.current(true); },
      onClose: () => { latest.current.onClose?.(); tell.current(false); },
    };
    if (targets !== undefined) o.targets = targets;
    if (native !== undefined) o.native = native;
    if (align !== undefined) o.align = align;
    if (reset !== undefined) o.reset = reset;
    if (words !== undefined) o.words = words;
    const x = O.shareButton(btn.current, o);
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [v]);
  const cls = iconOnly
    ? cx('gk-iconbtn', size && 'gk-iconbtn--' + size, 'gk-share-btn', className)
    : cx('gk-btn', variant && 'gk-btn--' + variant, size && 'gk-btn--' + size, 'gk-share-btn', className);
  return h('button', { ref: btn, type: 'button', ...rest, className: cls, 'aria-haspopup': 'dialog', 'aria-expanded': false, ...(iconOnly ? { 'aria-label': L } : null), suppressHydrationWarning: true },
    shareGlyph(), iconOnly ? null : children ?? h('span', null, L));
});

/* ---------- filter bar ---------- */
/**
 * <FilterBar filters={filters} value={filters} onChange={setFilters} count={(f) => api.count(f)} onApply={search} />
 * Same as filterBar(el, options): filter buttons with panels (tick lists, a price range, a place search, dates, on/off),
 * removable chips under the bar and a result count that rolls; one bottom sheet on phones.
 * value: { [filterId]: value } (inactive filters are left out). A new `value` is applied in place (no onChange);
 * new filters / words redraw it and keep the values that still fit. onChange(value, fb), onApply(value, fb).
 * ref → { value, count, set, clear(), open(id), close(), refresh(), el }.
 */
export const FilterBar = mounted('FilterBar', withDefault((el, o) => { O.bindEscape(); return O.filterBar(el, o); }), {
  // other props: update() redraws and keeps the values
  update: viaUpdate((fb, v) => { if (!same(v || {}, fb.value)) fb.set(v || {}); }),
});

/* ---------- report ---------- */
/**
 * <ReportButton subject={`${bike.name} · ${bike.place}`} onSubmit={(data) => api.report(bike.id, data)} once onResult={log} />
 * Same as reportButton(): a quiet "Report listing" link (look="button" for a small button) that opens the report dialog.
 * once: after a sent report it turns into a disabled "Reported". onResult(result | null). Every reportDialog() option
 * is a prop (reasons, requireDetails, minLength, allowFiles, askEmail, onSubmit, autoClose, words…).
 * onOpenChange(open): true when its dialog opens, false once it is closed (after onResult). ref → { reported, open(), el }.
 */
export const ReportButton = mounted('ReportButton', (el, o) => {
  O.bindEscape();
  if (!o || !('onOpenChange' in o)) return O.reportButton(el, o);
  const { onOpenChange, ...x } = o;
  const rb = O.reportButton(el, x); if (!rb) return rb;
  const tell = openTeller(() => onOpenChange), open = rb.open, destroy = rb.destroy;
  let dead = false;
  // its own click calls rb.open() on this same object, so the wrapper hears every opening
  rb.open = () => { const p = open.call(rb); if (p && !dead) { tell(true); p.then(() => { if (!dead) tell(false); }); } return p; };
  rb.destroy = () => { dead = true; destroy.call(rb); };
  return rb;
}, { tag: 'span' });

/**
 * <ReportDialog open={open} onOpenChange={setOpen} subject={bike.name} onSubmit={(data) => api.report(bike.id, data)} onResult={log} />
 * The report dialog of reportDialog(), opened by state: two steps (reason cards → details, screenshots, email), a busy
 * Send while onSubmit runs, then a thank-you that closes by itself. Opens when `open` turns true; turning it false
 * closes it (a sent report's thank-you is left to finish). onResult(data | null) when it is sent or closed without
 * sending, then onOpenChange(false). Every reportDialog() option is a prop; anchor: an element or ref it grows out of.
 */
export function ReportDialog({ open = false, onOpenChange, onResult, anchor, ...opts }) {
  const cur = useRef(null);
  const latest = useLatest({ onOpenChange, onResult, anchor }), liveOpts = useLatest(opts);
  useIsoLayoutEffect(() => () => { const c = cur.current; cur.current = null; c?.p.close(); }, []);   // unmounted: close it
  useIsoLayoutEffect(() => {
    if (!open) return;
    O.bindEscape();
    const p = O.reportDialog({ ...liveOptions(liveOpts.current, liveOpts), anchor: deref(latest.current.anchor) });
    const c = { p, settled: false };
    cur.current = c;
    p.then((res) => {
      c.settled = true;
      if (cur.current !== c) return;
      latest.current.onResult?.(res);
      latest.current.onOpenChange?.(false);
    });
    return () => { if (cur.current === c) { cur.current = null; if (!c.settled) p.close(); } };
  }, [open]);
  return null;
}

/* ---------- split button ---------- */
/* Props that go in splitBtn()'s `attrs` text: id, title, aria-*, data-*. */
const SPLIT_ATTRS = ['id', 'title'];
/** What the main half does for this value: the remembered item, or the main action. */
const splitDoing = (o, v) => {
  const it = o.remember && v != null ? (o.items || []).find((x) => x && typeof x === 'object' && !x.section && x.id === v) : null;
  return it ? { label: it.label, icon: it.icon || '' } : { label: o.label ?? '', icon: o.icon || '' };
};

/**
 * <SplitButton label="Save" variant="primary" items={[{ id: 'draft', label: 'Save as draft', icon: 'edit' }, '-', { id: 'send', label: 'Save and send' }]}
 *   onClick={(action) => save(action.id)} onSelect={(item) => save(item.id)} />
 * Same markup as splitBtn(options), wired by splitButton(): the main action joined to a ▾ that opens the kit's menu
 * (items: { id, label, icon, danger, kbd } | '-' | { label, section: true }). onClick(action, handle): the main half;
 * onSelect(item, handle): an action from the menu. remember: the main half takes the last action picked; its id is
 * the value: value (controlled) or defaultValue, onChange(id | null, item, handle). actionId names the main action
 * (default 'main'). label, icon, items, variant, size, words change in place. onOpen(menuEl, handle), onClose(handle),
 * onOpenChange(open).
 * ref → { value, isOpen, set(id), open(), close(), main, toggle, el }.
 */
export const SplitButton = forwardRef(function SplitButton({ value, defaultValue, onChange, onClick, onSelect, onOpen, onClose, onOpenChange, actionId, block, className, cls, ...props }, ref) {
  const [opts, attrs] = splitAttrs(props, SPLIT_ATTRS);
  if (actionId !== undefined) opts.id = actionId;
  const klass = cx(cls, className) || undefined;
  const controlled = value !== undefined;
  const latest = useLatest({ onChange, onClick, onSelect, onOpen, onClose, onOpenChange, controlled });
  const tell = useRef(null); if (!tell.current) tell.current = openTeller(() => latest.current.onOpenChange);
  const force = useForce();
  const applied = useRef(null), carry = useRef(undefined);
  return useMarkup(ref, 'SplitButton', JSON.stringify([klass, attrs, !!block]),
    (x) => {
      const d = splitDoing(opts, controlled ? value : x ? x.value : defaultValue);
      return O.splitBtn({ ...opts, label: d.label, icon: d.icon, block, cls: klass, attrs });
    },
    (el, p) => {
      O.bindEscape();
      const left = carry.current; carry.current = undefined;   // drawn again: keep the remembered action
      const v = controlled ? value : left !== undefined ? left : defaultValue;
      const x = O.splitButton(el, {
        ...opts, value: v ?? null,
        onClick: (a) => latest.current.onClick?.(a, p),
        onSelect: (it) => latest.current.onSelect?.(it, p),
        onChange: (id, it) => { latest.current.onChange?.(id, it, p); if (latest.current.controlled) force(); },
        onOpen: (m) => { latest.current.onOpen?.(m, p); tell.current(true); },
        onClose: () => { latest.current.onClose?.(p); tell.current(false); },
      });
      applied.current = opts;
      const destroy = x.destroy;
      x.destroy = () => { carry.current = x.value; destroy(); };
      return x;
    },
    (x) => {
      const prev = applied.current; applied.current = opts;
      const ch = {};
      let any = false;
      for (const k of new Set([...Object.keys(opts), ...Object.keys(prev)])) {
        if (same(opts[k], prev[k])) continue;
        ch[k] = opts[k] ?? (k === 'variant' || k === 'size' ? '' : k === 'id' ? 'main' : k === 'label' ? '' : opts[k]); any = true;
      }
      if (any) x.update(ch);
      if (controlled && (value ?? null) !== x.value) x.set(value ?? null);
    });
});

/* ---------- background task ---------- */
/* Open a task card. onMin(minimized, task) hears every minimise / expand: its own button, the pill, or another
   card making room (maxCards); `quiet()` true mutes it (a prop change is not a user change). */
function openBgTask(opts, onMin, quiet) {
  const t = O.bgTask(opts);
  ['minimize', 'expand'].forEach((k) => {
    const f = t[k];
    t[k] = (...a) => { const was = t.minimized; f(...a); if (t.minimized !== was && !quiet?.()) onMin?.(t.minimized, t); return t; };
  });
  return t;
}

/**
 * const startTask = useBgTask();   …   startTask({ title: 'Exporting report…', run: async (task) => { …task.progress(0.4) } })
 * Same as bgTask() from @gecko-ui-kit/overlays: a card in the corner for a long job, returned as its handle
 * (progress(n, sub), done(), fail(msg), minimize(), expand(), close()). Cards this component started that are
 * still open when it unmounts are closed (their job's signal aborts), so call the hook in a layout that stays
 * when tasks should outlive a page.
 */
export function useBgTask() {
  const open = useRef(null); if (!open.current) open.current = new Set();
  useEffect(() => () => { [...open.current].forEach((t) => t.close()); open.current.clear(); }, []);
  return useCallback((opts = {}) => {
    let t = null;
    t = O.bgTask({ ...opts, onClose: (x) => { open.current.delete(t); opts.onClose?.(x); } });
    if (t.status !== 'closed') open.current.add(t);
    return t;
  }, []);
}

/**
 * {exporting && <BgTask title="Exporting report…" progress={pct} sub={`${done} of ${total} pages`} status={state}
 *   action="Open file" onAction={openFile} onClose={() => setExporting(false)} />}
 * The background task card as a component: it opens in the corner when it mounts and goes away (at once) when it
 * unmounts; it draws nothing in place. progress (0…1, or null for "can't tell") and sub are applied in place;
 * status 'running' | 'done' | 'error' (with `error`, the message) finishes it; going back to 'running' starts a new
 * card. minimized (controlled, with onMinimizedChange) or defaultMinimized. The other bgTask() options (icon, place,
 * maxCards, short, eta, cancel, action, doneTitle, doneSub, autoHide, run, words, onCancel, onAction, onRetry,
 * onDone, onFail, onClose) are read when it opens (callbacks are always the latest); give it a new `key` for a new task.
 * ref → the task: { status, value, minimized, signal, progress(n, sub), done(), fail(msg), minimize(), expand(), close(), el }.
 */
export const BgTask = forwardRef(function BgTask({ status = 'running', error, progress, sub, minimized, defaultMinimized = false, onMinimizedChange, ...opts }, ref) {
  const cur = useRef(null), quiet = useRef(false);
  const latest = useLatest({ onMinimizedChange, minimized, progress, sub, status, error }), liveOpts = useLatest(opts);
  const [run, setRun] = useState(0);
  useHandleRef(ref, () => cur.current?.t);
  const finish = (c, s, err) => {
    c.status = s;
    if (s === 'done') c.t.done();
    else if (s === 'error') c.t.fail(err == null ? '' : String(err));
  };
  useIsoLayoutEffect(() => {
    const L = latest.current;
    const t = openBgTask({ ...liveOptions(liveOpts.current, liveOpts), progress: L.progress ?? null, sub: L.sub ?? '', minimized: L.minimized ?? defaultMinimized },
      (m, x) => latest.current.onMinimizedChange?.(m, x), () => quiet.current);
    const c = { t, status: 'running', progress: L.progress, sub: L.sub };
    cur.current = c;
    if (L.status !== 'running') finish(c, L.status, L.error);
    return () => { if (cur.current === c) cur.current = null; t.destroy(); };
  }, [run]);
  useIsoLayoutEffect(() => {
    const c = cur.current; if (!c || c.t.status === 'closed') return;
    const t = c.t;
    if (status === 'running' && c.status !== 'running') { setRun((n) => n + 1); return; }
    if (progress !== c.progress || sub !== c.sub) {
      if (t.status === 'running') t.progress(progress !== c.progress ? progress ?? null : t.value, sub !== c.sub ? sub ?? '' : undefined);
      c.progress = progress; c.sub = sub;
    }
    if (status !== c.status) finish(c, status, error);
    if (minimized !== undefined && !!minimized !== t.minimized) {
      quiet.current = true;
      try { if (minimized) t.minimize(); else t.expand(); } finally { quiet.current = false; }
    }
  });
  return null;
});
