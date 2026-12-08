'use client';
/* Action buttons and status: LikeButton, BellSwitch (BellButton), PayButton, SpeedDial, Typing, CopyButton, CopyField,
   QtyButton, SwipeConfirm, ToggleGroup, FollowButton, ResendButton, BackToTop, GlowButton.

   LikeButton, BellSwitch and PayButton draw the same HTML as the vanilla builders (likeBtn(), bellBtn(),
   payBtn()) in React, so they render on the server, then the vanilla code wires that very button for the
   clicks and the little shows. The parts the vanilla code changes later (aria-pressed, the count, the
   "On / Off" line…) are drawn once from the first value and never redrawn by React, so the two never fight;
   value changes go through the handle (set(), setCount()). SpeedDial, Typing and SwipeConfirm are mounted pieces.
   QtyButton, ToggleGroup, FollowButton and ResendButton draw the vanilla builder's own HTML (see useMarkup below);
   BackToTop makes its own floating button, like a portal; GlowButton is a plain button with the glow classes. */
import { forwardRef, useEffect, useId, useImperativeHandle, useReducer, useRef } from 'react';
import * as C from '@gecko-ui-kit/components';
import * as M from '@gecko-ui-kit/motion';
import { h, cx, iconNode, Icon, mounted, changedOnly, same, useLatest, useIsoLayoutEffect } from './core.js';

/* A ref value that stays the same object and forwards to the live vanilla handle (its methods and `el`). */
function useHandleRef(ref, cur) {
  const proxy = useRef(null);
  if (!proxy.current) {
    proxy.current = new Proxy({}, {
      get(_, k) { const x = cur.current; if (!x) return undefined; const v = x[k]; return typeof v === 'function' ? v.bind(x) : v; },
      has(_, k) { const x = cur.current; return !!x && k in x; },
    });
  }
  useImperativeHandle(ref, () => proxy.current, []);
  return proxy.current;
}

const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const toColor = (t) => (!t ? '' : TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : String(t)));
const withVar = (name, c, style) => (c ? { [name]: c, ...style } : style);
const wordsKey = (w) => JSON.stringify(w || {});   // the text words (functions are read live or ignored)

/* ------------------------------------------------------------------ LikeButton */
const LK_WORDS = { like: 'Like', star: 'Star', save: 'Save', saved: 'Saved', withCount: (label, count) => `${label}, ${count}` };
const LK_KINDS = ['heart', 'star', 'bookmark'];
const lkPath = {};   // the outline of each kind, read from likeBtn() so it never drifts from the vanilla one
const lkShape = (kind) => (lkPath[kind] ??= /<path d="([^"]+)"/.exec(C.likeBtn({ kind, iconOnly: true }))?.[1] ?? '');
const lkSvg = (kind) => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false' }, h('path', { d: lkShape(kind) }));
const lkCount = (n) => Math.max(0, Math.round(+n || 0));

/**
 * <LikeButton kind="heart" pressed={liked} count={likes} onChange={(on, n) => { setLiked(on); setLikes(n); return api.react(id, on); }} />
 * Same markup as likeBtn(options), wired by likeButton(): the heart / star pops with a burst, the bookmark fills,
 * the count rolls. pressed (controlled) or defaultPressed. onChange(pressed, count, handle): return a promise and
 * the button goes back (with a shake) if it fails. A new `count` rolls to it. ref → { pressed, count, set, toggle, setCount, el }.
 */
export const LikeButton = forwardRef(function LikeButton({ kind, pressed, defaultPressed = false, count, label, onLabel, iconOnly = false, size = '',
  tone, format, words, onChange, className, style, ...rest }, ref) {
  const k = LK_KINDS.includes(kind) ? kind : 'heart';
  const W = { ...LK_WORDS, ...words };
  const L = label ?? (k === 'bookmark' ? W.save : k === 'star' ? W.star : W.like);
  const OL = onLabel ?? (k === 'bookmark' ? W.saved : '');
  const hasCount = count != null && count !== '';
  const controlled = pressed !== undefined;
  const fmt = (n) => (format ? String(format(n)) : n.toLocaleString());
  const swap = !iconOnly && !!OL && OL !== L;
  const shape = JSON.stringify([k, L, OL, !!iconOnly, hasCount, wordsKey(words)]);

  const btn = useRef(null), cur = useRef(null), prevCount = useRef(count);
  const latest = useLatest({ onChange, format, controlled });
  const [, force] = useReducer((x) => x + 1, 0);
  const proxy = useHandleRef(ref, cur);

  /* what React draws for the parts likeButton() changes later: the first value, kept until the shape changes */
  const snap = useRef(null);
  if (!snap.current || snap.current.shape !== shape) {
    const x = cur.current;
    const on = controlled ? !!pressed : x ? x.pressed : !!defaultPressed;
    const n = hasCount ? (x?.count ?? lkCount(count)) : null;
    snap.current = { shape, on, n, num: n == null ? '' : fmt(n), aria: n == null ? L : W.withCount(L, fmt(n)) };
  }
  const s = snap.current;

  useIsoLayoutEffect(() => {
    const x = C.likeButton(btn.current, {
      words,
      format: (n) => { const f = latest.current.format; return f ? f(n) : n.toLocaleString(); },
      onChange: (on, n) => { const r = latest.current.onChange?.(on, n, proxy); if (latest.current.controlled) force(); return r; },
    });
    cur.current = x; prevCount.current = count;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [shape]);
  useIsoLayoutEffect(() => {   // keep the vanilla state in step with the props
    const x = cur.current; if (!x) return;
    if (controlled && x.pressed !== !!pressed) x.set(!!pressed, { silent: true });
    if (hasCount && !same(count, prevCount.current)) { prevCount.current = count; if (x.count !== lkCount(count)) x.setCount(lkCount(count)); }
  });

  return h('button', {
    key: shape, ref: btn, type: 'button', ...rest,
    className: cx('gk-lk', 'gk-lk--' + k, iconOnly && 'gk-lk--icon', size && 'gk-lk--' + size, className),
    'aria-pressed': s.on, 'data-kind': k, 'data-label': L, 'data-on-label': OL || undefined, 'data-count': hasCount ? s.n : undefined,
    style: withVar('--gk-lk-c', toColor(tone), style),
    ...(iconOnly ? { 'aria-label': s.aria } : {}),
  },
  h('span', { className: 'gk-lk__icon', 'aria-hidden': true },
    k === 'bookmark' ? null : h('span', { className: 'gk-lk__ring' }),
    h('span', { className: 'gk-lk__bits' }, Array.from({ length: k === 'bookmark' ? 4 : 8 }, (_, i) => h('i', { key: i }))),
    h('span', { className: 'gk-lk__glyph' }, h('span', { className: 'gk-lk__line' }, lkSvg(k)), h('span', { className: 'gk-lk__solid' }, lkSvg(k)))),
  iconOnly ? null : [
    swap ? h('span', { key: 'sr', className: 'gk-lk__sr' }, L) : null,
    h('span', { key: 'l', className: 'gk-lk__label', 'aria-hidden': swap ? true : undefined }, s.on && swap ? OL : L),
    hasCount ? h('span', { key: 'c', className: 'gk-lk__count' }, h('span', { className: 'gk-lk__num' }, s.num)) : null,
  ]);
});

/* ------------------------------------------------------------------ BellSwitch */
const NB_WORDS = { label: 'Notifications', on: 'On', off: 'Off' };
const nbSvg = {};   // the bell drawing from bellBtn(), on and off (library geometry, no app data)
const bellSvg = (on) => (nbSvg[on] ??= /<svg[\s\S]*<\/svg>/.exec(C.bellBtn({ on, iconOnly: true }))?.[0] ?? '');

/**
 * <BellSwitch label="Booking alerts" on={alerts} onChange={(on) => { setAlerts(on); return save(on); }} />
 * Same markup as bellBtn(options), wired by bellSwitch(): on rings the bell, off draws a slash across it.
 * on (controlled) or defaultOn. onChange(on, handle): return a promise and it switches back (with a shake) if it fails.
 * ref → { on, set, toggle, ring, el }: ring() when something new comes in. BellButton is the same component.
 */
export const BellSwitch = forwardRef(function BellSwitch({ on, defaultOn = false, label, iconOnly = false, tone, words, onChange, className, style, ...rest }, ref) {
  const W = { ...NB_WORDS, ...words };
  const id = useId();
  const controlled = on !== undefined;
  const shape = JSON.stringify([!!iconOnly, W.on, W.off]);
  const btn = useRef(null), cur = useRef(null);
  const latest = useLatest({ onChange, controlled });
  const [, force] = useReducer((x) => x + 1, 0);
  const proxy = useHandleRef(ref, cur);

  const snap = useRef(null);
  if (!snap.current || snap.current.shape !== shape) {
    const v = controlled ? !!on : cur.current ? cur.current.on : !!defaultOn;
    snap.current = { shape, on: v };
  }
  const s = snap.current;

  useIsoLayoutEffect(() => {
    const x = C.bellSwitch(btn.current, {
      words,
      onChange: (v) => { const r = latest.current.onChange?.(v, proxy); if (latest.current.controlled) force(); return r; },
    });
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [shape]);
  useIsoLayoutEffect(() => {
    const x = cur.current;
    if (x && controlled && x.on !== !!on) x.set(!!on, { silent: true });
  });

  const name = label ?? W.label;
  return h('button', {
    key: shape, ref: btn, type: 'button', role: 'switch', ...rest,
    className: cx('gk-nbell', iconOnly && 'gk-nbell--icon', className),
    'aria-checked': s.on,
    ...(iconOnly ? { 'aria-label': typeof name === 'string' ? name : W.label } : { 'aria-labelledby': id }),
    'data-on-text': W.on, 'data-off-text': W.off,
    style: withVar('--gk-nb-c', toColor(tone), style),
  },
  h('span', { className: 'gk-nbell__icon', dangerouslySetInnerHTML: { __html: bellSvg(s.on) } }),
  iconOnly ? null : h('span', { className: 'gk-nbell__text' },
    h('b', { className: 'gk-nbell__label', id }, name),
    h('small', { className: 'gk-nbell__state', 'aria-hidden': true }, h('span', null, s.on ? W.on : W.off))));
});
/** The same component as BellSwitch, under the name of the vanilla builder bellBtn(). */
export const BellButton = BellSwitch;

/* ------------------------------------------------------------------ PayButton */
const PAY_WORDS = { label: 'Pay now', busy: 'Processing', done: 'Paid', retry: 'Try again' };
const PAY_STATES = ['gk-is-busy', 'gk-is-done', 'gk-is-failed'];

/**
 * <PayButton label="Pay ฿700" block onPay={() => checkout(cart)} onDone={(receipt) => show(receipt)} onFail={(e) => …} />
 * Same markup as payBtn(options), wired by payButton(): press it and a card swipes through, "Processing", then
 * "Paid" with a tick (onPay resolved) or red "Try again" (onPay threw, rejected or returned false).
 * label can be any React node. ref → { state, pay(), reset(), el }.
 */
export const PayButton = forwardRef(function PayButton({ label, variant = 'dark', size = 'lg', block = false, icon = 'card', card = true, minBusy = 1.4, back = 3,
  words, onPay, onDone, onFail, className, ...rest }, ref) {
  const W = { ...PAY_WORDS, ...words };
  const btn = useRef(null), cur = useRef(null);
  const latest = useLatest({ onPay, onDone, onFail });
  const proxy = useHandleRef(ref, cur);
  const cls = cx('gk-btn', variant && 'gk-btn--' + variant, size && 'gk-btn--' + size, block && 'gk-btn--block', 'gk-pay', className);

  useIsoLayoutEffect(() => {
    const x = C.payButton(btn.current, {
      words, card, minBusy, back,
      onPay: () => latest.current.onPay?.(proxy),
      onDone: (r) => latest.current.onDone?.(r, proxy),
      onFail: (e) => latest.current.onFail?.(e, proxy),
    });
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [wordsKey(words)]);
  useIsoLayoutEffect(() => { const x = cur.current; if (x) Object.assign(x.opts, { card, minBusy, back }); });
  useIsoLayoutEffect(() => {   // React wrote a new class list: put the state classes back
    const x = cur.current, b = btn.current; if (!x || !b) return;
    PAY_STATES.forEach((c) => b.classList.toggle(c, c === 'gk-is-' + (x.state === 'failed' ? 'failed' : x.state)));
    b.classList.toggle('gk-is-still', x.state === 'busy' && M.RM());
  }, [cls]);

  return h('button', { ref: btn, type: 'button', ...rest, className: cls },
    h('span', { className: 'gk-pay__face gk-pay__idle' }, iconNode(icon || null), h('span', { className: 'gk-pay__label' }, label ?? W.label)),
    h('span', { className: 'gk-pay__face gk-pay__busy', 'aria-hidden': true }, h('span', null, W.busy), h('span', { className: 'gk-pay__dots' }, h('i'), h('i'), h('i'))),
    h('span', { className: 'gk-pay__face gk-pay__done', 'aria-hidden': true },
      h('svg', { className: 'gk-pay__tick', viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'm5 12.5 4.5 4.5L19 7.5', pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 })),
      h('span', null, W.done)),
    h('span', { className: 'gk-pay__face gk-pay__fail', 'aria-hidden': true }, h(Icon, { name: 'alert' }), h('span', null, W.retry)),
    h('span', { className: 'gk-pay__slot', 'aria-hidden': true }, h('i')),
    h('span', { className: 'gk-pay__card', 'aria-hidden': true }));
});

/* ------------------------------------------------------------------ SpeedDial */
/**
 * <SpeedDial actions={[{ id: 'booking', label: 'New booking', icon: 'calendar' }, …]} onSelect={(a) => go(a.id)} />
 * Same as speedDial(el, options): the + turns into an × and the actions spring out. New `actions` are swapped in
 * place (setActions). ref → { isOpen, open(), close(), toggle(), setActions(list), el }.
 */
export const SpeedDial = mounted('SpeedDial', C.speedDial, {
  update(d, next, prev) {
    if (changedOnly(next, prev, ['actions'])) { d.setActions(next.actions || []); return true; }
    return false;
  },
});

/* ------------------------------------------------------------------ Typing */
/**
 * <Typing visible={othersTyping} names={['Pim']} />
 * Same as typing(el, options): three bouncing dots in a bubble with "Pim is typing…". `visible` shows / hides it
 * (the row opens and closes), `names` changes who, both in place. ref → { visible, text, show(), hide(), set(), el }.
 */
export const Typing = mounted('Typing', C.typing, {
  update(t, next, prev) {
    if (!changedOnly(next, prev, ['visible', 'names'])) return false;
    if (!same(next.names, prev.names)) t.set(next.names ?? []);
    if (!!next.visible !== t.visible) (next.visible ? t.show() : t.hide());
    return true;
  },
});

/* ------------------------------------------------------------------ CopyButton */
const CP_WORDS = { copy: 'Copy', copied: 'Copied', failed: "Couldn't copy", announce: 'Copied to clipboard', label: 'Copy' };
const cpFace = () => h('span', { className: 'gk-copy__icon', 'aria-hidden': true },
  h('span', { className: 'gk-copy__a' }, h(Icon, { name: 'copy' })),
  h('span', { className: 'gk-copy__b' }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false' }, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5', pathLength: 1 }))));

/**
 * <CopyButton text={booking.code} />      <CopyButton text={link} iconOnly label="Copy link" size="sm" />
 * Same as copyBtn() + copyButton(): the copy icon turns into a drawn tick and "Copy" rolls to "Copied", then back.
 * text: a string or () => string. onCopy(text), onError(text). ref → { copy(), state, el }.
 */
export const CopyButton = forwardRef(function CopyButton({ text = '', label, iconOnly = false, size = '', variant = '', reset = 1600, words, onCopy, onError, className, ...rest }, ref) {
  const W = { ...CP_WORDS, ...words };
  const L = label ?? (iconOnly ? W.label : W.copy);
  const btn = useRef(null), cur = useRef(null);
  const latest = useLatest({ text, onCopy, onError });
  useHandleRef(ref, cur);
  useIsoLayoutEffect(() => {
    const x = C.copyButton(btn.current, {
      reset, words,
      text: () => { const t = latest.current.text; return typeof t === 'function' ? t() : t; },
      onCopy: (t) => latest.current.onCopy?.(t),
      onError: (t) => latest.current.onError?.(t),
    });
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [reset, wordsKey(words)]);
  return h('button', {
    ref: btn, type: 'button', ...rest,
    className: cx('gk-copy', iconOnly && 'gk-copy--icon', size && 'gk-copy--' + size, variant && 'gk-copy--' + variant, className),
    'data-copy': typeof text === 'string' ? text : undefined,
    ...(iconOnly ? { 'aria-label': L } : {}),
  }, cpFace(), iconOnly ? null : h('span', { className: 'gk-copy__label' }, h('span', null, L)));
});

/**
 * <CopyField text="123-4-56789-0" />
 * The text in a quiet box with a copy icon button at its end (copyField()). mono (true): monospaced digits.
 */
export const CopyField = forwardRef(function CopyField({ text = '', label, mono = true, words, onCopy, className, ...rest }, ref) {
  return h('div', { ...rest, className: cx('gk-copyfield', mono && 'gk-copyfield--mono', className) },
    h('span', { className: 'gk-copyfield__text' }, text),
    h(CopyButton, { ref, text, iconOnly: true, size: 'sm', label: label ?? { ...CP_WORDS, ...words }.label, words, onCopy }));
});

/* ------------------------------------------------------------------ markup pieces drawn from a builder's HTML */
/* QtyButton, ToggleGroup, FollowButton and ResendButton put the vanilla builder's own HTML (qtyBtn(), toggleGroupHtml()…)
   inside a display: contents box that React owns, so they render on the server, and the vanilla code wires that very
   markup on mount. The HTML is drawn from the props of the first render and drawn again only when `shape` changes
   (the few props the vanilla code cannot change in place); every other change goes through the handle (update(),
   set()), so React and the vanilla code never write to the same nodes. Anything the vanilla code adds next to its
   button (ResendButton's status line) stays inside the box. */
const isAttr = (k) => k === 'id' || k === 'title' || k === 'role' || k.startsWith('aria-') || k.startsWith('data-');
const attrText = (a) => Object.entries(a).filter(([, v]) => v != null && v !== false)
  .map(([k, v]) => (v === true ? k : `${k}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`)).join(' ');
/** props → [options (undefined left out), the builder's attrs text for id / title / role / aria-* / data-*]. */
const optsAndAttrs = (props) => {
  const o = {}, a = {};
  for (const k in props) { const v = props[k]; if (isAttr(k)) a[k] = v; else if (v !== undefined) o[k] = v; }
  return [o, attrText(a) || undefined];
};
/** The options that changed (functions never count; a prop that went away comes back as undefined), or null. */
const diff = (next, prev) => {
  let out = null;
  for (const k of new Set([...Object.keys(next), ...Object.keys(prev || {})])) if (!same(next[k], prev?.[k])) (out ??= {})[k] = next[k];
  return out;
};

/**
 * The shared part of the markup pieces. html(handle | null) → the builder's HTML (handle: the live one when the shape
 * changes, so the new HTML starts from the current state); bind(el, ref) → handle, run on mount and for every new
 * shape; sync(handle) after every render. Returns the element to render.
 */
function useMarkup(ref, name, shape, html, bind, sync) {
  const box = useRef(null), cur = useRef(null);
  const proxy = useHandleRef(ref, cur);
  const snap = useRef(null);
  if (!snap.current || snap.current.shape !== shape) snap.current = { shape, html: html(cur.current) };
  useIsoLayoutEffect(() => {
    const x = bind(box.current.firstElementChild, proxy);
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x?.destroy(); };
  }, [shape]);
  useIsoLayoutEffect(() => { if (cur.current) sync(cur.current); });
  return h('div', { key: shape, ref: box, style: { display: 'contents' }, 'data-gecko': name, dangerouslySetInnerHTML: { __html: snap.current.html } });
}
/** format(n) read from the latest props (default n.toLocaleString()). */
const liveFormat = (latest) => (n) => { const f = latest.current.format; return f ? String(f(n)) : n.toLocaleString(); };

/* ------------------------------------------------------------------ QtyButton */
/**
 * <QtyButton item="Helmet" max={stock} value={qty} onChange={setQty} />
 * Same markup as qtyBtn(options), wired by qtyButton(): "Add" stretches open into − 1 + (the number rolls), at the
 * lowest amount the − is a bin that folds it back. value (controlled) or defaultValue; onChange(n, handle).
 * Every other option (min, max, step, start, label, icon, item, size, variant, block, bin, disabled, words, format)
 * changes in place. ref → { value, open, set(n), stepBy(±1), el }.
 */
export const QtyButton = forwardRef(function QtyButton({ value, defaultValue, onChange, format, className, cls, ...props }, ref) {
  const [opts, attrs] = optsAndAttrs(props);
  const controlled = value !== undefined;
  const latest = useLatest({ onChange, format, controlled });
  const [, force] = useReducer((x) => x + 1, 0);
  const applied = useRef(null);
  const fmt = liveFormat(latest), klass = cx(cls, className) || undefined;
  return useMarkup(ref, 'QtyButton', JSON.stringify([klass, attrs]),
    (x) => C.qtyBtn({ ...opts, value: controlled ? value : x ? x.value : defaultValue, format: fmt, cls: klass, attrs }),
    (el, proxy) => {
      applied.current = opts;
      return C.qtyButton(el, { ...opts, format: fmt, onChange: (n) => { latest.current.onChange?.(n, proxy); if (latest.current.controlled) force(); } });
    },
    (x) => {
      const ch = diff(opts, applied.current); applied.current = opts;
      if (ch) x.update(ch);
      if (controlled && Number.isFinite(+value) && x.value !== +value) x.set(+value, { silent: true });
    });
});

/* ------------------------------------------------------------------ SwipeConfirm */
/**
 * <SwipeConfirm label="Slide to return the bike" tone="good" onConfirm={() => api.returnBike(id)} resetAfter={2000} />
 * Same as swipeConfirm(el, options): drag the handle to the end (or hold Space); onConfirm(handle) may return a promise
 * (a spinner turns; throw / reject / false = it shakes and springs back). onCancel(progress, handle) when let go early.
 * Every prop changes in place. ref → { state, progress, confirm(), reset(), el }.
 */
export const SwipeConfirm = mounted('SwipeConfirm', C.swipeConfirm, {
  update(s, next, prev) {
    const ch = diff(next, prev);
    if (!ch || Object.keys(ch).some((k) => !(k in next))) return false;   // a prop went away: back to the defaults
    s.update(ch);
    return true;
  },
});

/* ------------------------------------------------------------------ ToggleGroup */
const tgList = (v, multiple) => {
  if (multiple) return (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(String).sort();
  const one = Array.isArray(v) ? v[0] : v;
  return one == null || one === '' ? [] : [String(one)];
};
/**
 * <ToggleGroup items={[{ id: 'mon', label: 'Mon' }, …]} multiple value={days} onChange={setDays} />
 * Same markup as toggleGroupHtml(options), wired by toggleGroup(): joined buttons that stay pressed; one at a time
 * (a highlight slides) or, with multiple, each on its own (pressed neighbours join into one band).
 * value: an id or null, or an array of ids with multiple (controlled), or defaultValue. onChange(value, handle, id).
 * New items / multiple / iconOnly rebuild the buttons in place; the rest changes in place. ref → { value, set, toggle(id), el }.
 */
export const ToggleGroup = forwardRef(function ToggleGroup({ value, defaultValue, onChange, className, cls, ...props }, ref) {
  const [opts, attrs] = optsAndAttrs(props);
  const controlled = value !== undefined;
  const latest = useLatest({ onChange, controlled });
  const [, force] = useReducer((x) => x + 1, 0);
  const applied = useRef(null);
  const klass = cx(cls, className) || undefined;
  return useMarkup(ref, 'ToggleGroup', JSON.stringify([klass, attrs]),
    (x) => C.toggleGroupHtml({ ...opts, value: controlled ? value : x ? x.value : defaultValue, cls: klass, attrs }),
    (el, proxy) => {
      applied.current = opts;
      return C.toggleGroup(el, { ...opts, cls: klass, onChange: (v, _t, id) => { latest.current.onChange?.(v, proxy, id); if (latest.current.controlled) force(); } });
    },
    (x) => {
      const ch = diff(opts, applied.current); applied.current = opts;
      if (ch) x.update(ch);
      if (controlled && !same(tgList(x.value, x.opts.multiple), tgList(value, x.opts.multiple))) x.set(value);
    });
});

/* ------------------------------------------------------------------ FollowButton */
/**
 * <FollowButton name={shop.name} count={shop.followers} following={on} onChange={(on, n) => { setOn(on); return api.follow(shop.id, on); }} />
 * Same markup as followBtn(options), wired by followButton(): "Follow" → "Following" with a drawn tick, "Unfollow" on
 * hover, a rolling count. following (controlled) or defaultFollowing. onChange(following, count, handle): return a
 * promise and it goes back (with a shake) if it fails. A new `count` rolls to it. ref → { following, count, set, toggle, setCount, el }.
 */
export const FollowButton = forwardRef(function FollowButton({ following, defaultFollowing = false, count, onChange, format, className, cls, ...props }, ref) {
  const [opts, attrs] = optsAndAttrs(props);
  const controlled = following !== undefined;
  const hasCount = count != null && count !== '';
  const latest = useLatest({ onChange, format, controlled });
  const [, force] = useReducer((x) => x + 1, 0);
  const applied = useRef(null), prevCount = useRef(count);
  const fmt = liveFormat(latest), klass = cx(cls, className) || undefined;
  return useMarkup(ref, 'FollowButton', JSON.stringify([klass, attrs, hasCount]),
    (x) => C.followBtn({ ...opts, following: controlled ? !!following : x ? x.following : !!defaultFollowing,
      count: hasCount ? (x?.count ?? lkCount(count)) : undefined, format: fmt, cls: klass, attrs }),
    (el, proxy) => {
      applied.current = opts; prevCount.current = count;
      return C.followButton(el, { ...opts, format: fmt, onChange: (on, n) => { const r = latest.current.onChange?.(on, n, proxy); if (latest.current.controlled) force(); return r; } });
    },
    (x) => {
      const ch = diff(opts, applied.current); applied.current = opts;
      if (ch) x.update(ch);
      if (controlled && x.following !== !!following) x.set(!!following, { silent: true });
      if (hasCount && !same(count, prevCount.current)) { prevCount.current = count; if (x.count !== lkCount(count)) x.setCount(lkCount(count)); }
    });
});

/* ------------------------------------------------------------------ ResendButton */
/**
 * <ResendButton seconds={30} startCounting onResend={() => api.sendOtp(phone)} />
 * Same markup as resendBtn(options), wired by resendButton(): after a press it rests ("Resend in 0:30", the digits
 * roll, a line drains), then pops back. onResend(handle) may return a promise (a spinner; reject / false = it shakes
 * and is ready again). onReady(handle), onTick(seconds, handle). startCounting: it starts resting on mount.
 * seconds, label and words change in place (from the next wait); variant, size, icon, block draw it again.
 * ref → { state, remaining, start(seconds?), reset(), resend(), el }.
 */
export const ResendButton = forwardRef(function ResendButton({ startCounting = false, onResend, onReady, onTick, className, cls, ...props }, ref) {
  const [opts, attrs] = optsAndAttrs(props);
  const { variant, size, icon, block } = opts;
  const latest = useLatest({ onResend, onReady, onTick });
  const applied = useRef(null), carry = useRef(null);
  const klass = cx(cls, className) || undefined;
  return useMarkup(ref, 'ResendButton', JSON.stringify([klass, attrs, variant, size, icon, block]),
    () => C.resendBtn({ ...opts, cls: klass, attrs }),
    (el, proxy) => {
      applied.current = opts;
      const left = carry.current; carry.current = null;   // drawn again while it waited: keep waiting
      const x = C.resendButton(el, {
        ...opts, startCounting: left == null && !!startCounting,
        onResend: () => latest.current.onResend?.(proxy),
        onReady: () => latest.current.onReady?.(proxy),
        onTick: (s) => latest.current.onTick?.(s, proxy),
      });
      if (left > 0) x.start(left);
      const destroy = x.destroy;
      x.destroy = () => { carry.current = x.state === 'counting' ? x.remaining : 0; destroy(); };
      return x;
    },
    (x) => {
      const ch = diff(opts, applied.current); applied.current = opts;
      if (ch) { const { variant: _v, size: _s, icon: _i, block: _b, ...rest } = ch; if (Object.keys(rest).length) x.update(rest); }
    });
});

/* ------------------------------------------------------------------ BackToTop */
/** A ref object → its element; anything else (an element, a selector, window) as it is. */
const deref = (x) => (x && typeof x === 'object' && !(typeof Node !== 'undefined' && x instanceof Node) && x !== globalThis && 'current' in x ? x.current : x);
/**
 * <BackToTop />                         the page: fixed in the corner of the window
 * <BackToTop target={listRef} />        a scrolling box (its parent should be position: relative)
 * Same as backToTop(options): a round button that springs up after `offset` px of scrolling, a ring that fills as
 * you read, a smooth trip back up. It makes its own button (on <body>, or right after the box) and renders nothing
 * here. target / container: an element, a ref or a selector (a new one makes the button again); every other prop
 * changes in place. onTop(handle). ref → { visible, progress, show(), hide(), toTop(), el }.
 */
export const BackToTop = forwardRef(function BackToTop({ target, container, focusTo, onTop, ...opts }, ref) {
  const cur = useRef(null), hd = useRef(null);
  const latest = useLatest({ onTop });
  const proxy = useHandleRef(ref, hd);
  useEffect(() => {   // after every render, when every ref is set: make it, or apply what changed
    const t = deref(target) ?? null, c = deref(container) ?? null;
    const o = { ...opts, focusTo: deref(focusTo) ?? null };
    const x = cur.current;
    if (x && x.t === t && x.c === c) {
      const ch = diff(o, x.o); x.o = o;
      if (ch) x.h.update(ch);
      return;
    }
    x?.h.destroy();
    const made = C.backToTop({ ...o, target: t || undefined, container: c || undefined, onTop: () => latest.current.onTop?.(proxy) });
    cur.current = { h: made, t, c, o }; hd.current = made;
  });
  useEffect(() => () => { cur.current?.h.destroy(); cur.current = null; hd.current = null; }, []);
  return null;
});

/* ------------------------------------------------------------------ GlowButton */
/**
 * <GlowButton variant="primary" icon="sparkle">Book now</GlowButton>     <GlowButton soft follow>Upgrade</GlowButton>
 * The same button as glowBtn(label, options): a streak of light laps the edge and a halo shows on hover / focus
 * (plain CSS). soft: the calm band of colours. still: lit but not moving. follow: the streak turns to face a nearby
 * pointer (reach px, default 120); pulse: the halo flashes on each press (both run glow(el)).
 * Children are the label. ref → { el, pulse() }.
 */
export const GlowButton = forwardRef(function GlowButton({ variant, size, icon, iconRight, block, soft = false, still = false, follow = false, reach, pulse = false,
  type = 'button', className, children, ...rest }, ref) {
  const btn = useRef(null), cur = useRef(null);
  const api = useRef(null);
  if (!api.current) api.current = { get el() { return btn.current; }, pulse: () => { cur.current?.pulse(); } };
  useImperativeHandle(ref, () => api.current, []);
  useIsoLayoutEffect(() => {
    if (!follow && !pulse) return;
    const x = C.glow(btn.current, { follow: !!follow, pulse: !!pulse, ...(reach != null ? { reach } : null) });
    cur.current = x;
    return () => { if (cur.current === x) cur.current = null; x.destroy(); };
  }, [!!follow, !!pulse, reach]);
  return h('button', {
    ref: btn, type, ...rest,
    className: cx('gk-btn', variant && 'gk-btn--' + variant, size && 'gk-btn--' + size, block && 'gk-btn--block', soft ? 'gk-btn--glow-soft' : 'gk-btn--glow', still && 'gk-is-still', className),
  }, iconNode(icon), children != null && children !== false ? h('span', null, children) : null, iconNode(iconRight));
});
