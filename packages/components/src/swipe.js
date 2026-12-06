/* Swipe actions: slide a list row sideways to show the buttons behind it (archive, delete, pin…).
   The buttons fan out from under each other as the row moves and each icon grows as it is
   uncovered. Let go past half way and the row stays open; a quick flick opens or shuts it.
   Pull further (a "long swipe") and the edge button stretches over the whole row, its icon
   riding with your finger; let go there and it runs straight away. An action can remove the row
   (it slides off and the gap closes), and ctx.undo() brings it back. Rows scroll up and down as
   usual: only a sideways move picks one up. Arrow keys open a focused row, Escape shuts it. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const TONES = new Set(['good', 'bad', 'warn', 'accent', 'neutral']);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const svg = (ic) => (!ic ? '' : String(ic).trim().startsWith('<') ? ic : icon(ic));

const actBtn = (a) => `<button type="button" class="gk-swp__act gk-swp__act--${TONES.has(a.tone) ? a.tone : 'neutral'}" data-act="${esc(a.id)}"${a.remove ? ' data-remove' : ''} tabindex="-1"><span class="gk-swp__in">${svg(a.icon)}<span class="gk-swp__lb">${esc(a.label ?? a.id)}</span></span></button>`;

/**
 * swipeItem({ body, start, end, id, look: 'both'|'icons'|'labels', label }) → HTML for one row.
 * body:  the row's own HTML (what people see before they swipe).
 * start: actions shown when the row is pulled right; end: when it is pulled left.
 *        Each: { id, label, icon: 'trash' | '<svg…>', tone: 'good'|'bad'|'warn'|'accent'|'neutral', remove: false }.
 *        List them from the screen edge inward: the first one sits at the edge and is the one a long swipe runs.
 * look:  'icons' keeps labels for screen readers only, 'labels' hides the icons.
 * label: an accessible name for the row (otherwise its text is read).
 */
export const swipeItem = ({ body = '', start = [], end = [], id = '', look = 'both', label = '' } = {}) =>
  `<div class="gk-swp${look === 'icons' || look === 'labels' ? ` gk-swp--${look}` : ''}"${id !== '' ? ` data-id="${esc(id)}"` : ''}>`
  + `<div class="gk-swp__main" tabindex="0"${label ? ` aria-label="${esc(label)}"` : ''} aria-keyshortcuts="ArrowLeft ArrowRight">${body}</div>`
  + `<div class="gk-swp__acts gk-swp__acts--start">${start.map(actBtn).join('')}</div>`
  + `<div class="gk-swp__acts gk-swp__acts--end">${[...end].reverse().map(actBtn).join('')}</div></div>`;

/**
 * const sw = swipeActions(list, {
 *   full: true,        // a long swipe runs the edge action
 *   fullAt: 0.55,      // how far (share of the row's width) a long swipe must go
 *   single: true,      // opening one row shuts the others
 *   haptic: true,      // a tiny buzz on phones when a long swipe is ready
 *   keepRows: false,   // true: a removed row is hidden instead of taken out of the page (for React / Vue,
 *                      // which own the rows: drop it from your list when you are done); undo() shows it again
 *   onAction(id, ctx, sw)   // ctx: { row, id (the row's data-id), action, undo() }. Return false to keep the row.
 *   onOpen(row, side), onClose(row)
 * })
 * list: any box holding .gk-swp rows from swipeItem() (rows added later work too).
 * sw.open(row, 'start'|'end') · sw.close(row?) · sw.peek(row?, side) (a nudge that hints at the gesture)
 * sw.openRow · sw.destroy(). A row can be an element, its data-id or a selector.
 * Button width: --gk-swp-w (default 76px) on the list or any parent.
 */
export const swipeActions = (list, opts = {}) => {
  list = $$(list)[0];
  if (!list) return null;
  if (list.__swp) { Object.assign(list.__swp.opts, opts); return list.__swp; }
  const o = { full: true, fullAt: 0.55, single: true, haptic: true, keepRows: false, onAction: null, onOpen: null, onClose: null, ...opts };

  const rowOf = (r) => {
    if (!r) return null;
    if (r instanceof Element) return r.closest('.gk-swp');
    return list.querySelector(`.gk-swp[data-id="${CSS.escape(String(r))}"]`) || list.querySelector(r);
  };
  const actsOf = (row, side) => { const b = [...row.querySelectorAll(`:scope > .gk-swp__acts--${side} > .gk-swp__act`)]; return side === 'end' ? b.reverse() : b; };
  const bw = (row) => parseFloat(getComputedStyle(row).getPropertyValue('--gk-swp-w')) || 76;

  /** Each row's state lives on the element: x (how far it is pulled), grow (0–1, the long-swipe stretch). */
  const stOf = (row) => {
    if (!row.__swpSt) row.__swpSt = { row, main: row.querySelector(':scope > .gk-swp__main'), x: 0, grow: 0, armed: false, open: null, tw: null, gw: null };
    const st = row.__swpSt;
    st.aw = bw(row); st.acts = { start: actsOf(row, 'start'), end: actsOf(row, 'end') };
    return st;
  };
  const sideOf = (x) => (x > 0 ? 'start' : x < 0 ? 'end' : null);
  const widthOf = (st, side) => (side ? st.acts[side].length * st.aw : 0);

  /** Draw a row pulled x px (right = positive): the content moves, the buttons fan out behind it. */
  const paint = (st, x) => {
    st.x = x;
    const side = sideOf(x);
    st.main.style.transform = x ? `translate3d(${x}px,0,0)` : '';
    st.row.classList.toggle('gk-is-start', side === 'start'); st.row.classList.toggle('gk-is-end', side === 'end');
    if (!side) return;
    const acts = st.acts[side], n = acts.length, X = Math.abs(x), dir = side === 'start' ? 1 : -1, aw = st.aw;
    acts.forEach((b, i) => {
      const pos = (X * i) / n;
      let w = Math.max(aw, X / n);
      if (i === 0) w += (X - w) * st.grow;                       // a long swipe: the edge button covers it all
      const p = clamp((X - pos) / Math.min(w, aw), 0, 1);           // how much of this button shows
      const fade = i === 0 ? 1 : 1 - st.grow;
      b.style.transform = `translate3d(${dir * pos}px,0,0)`; b.style.width = `${w}px`;
      b.style.zIndex = i === 0 && st.grow > 0 ? n + 1 : i + 1;
      const shift = (w - aw) * (i === 0 ? 0.5 + 0.5 * st.grow : 0.5);  // centred; rides to the content edge on a long swipe
      const inner = b.firstChild;
      inner.style.transform = `translate3d(${dir * shift}px,0,0) scale(${0.55 + 0.45 * p})`;
      inner.style.opacity = String(p * fade);
    });
  };

  const tabbable = (st, side) => ['start', 'end'].forEach((s) => st.acts[s].forEach((b) => { b.tabIndex = s === side ? 0 : -1; }));

  /** Glide a row to x (0 = shut). */
  const settle = (st, x, { ease = 'power3.out', duration = 0.42, done } = {}) => {
    st.tw?.kill();
    const wasOpen = st.open, side = sideOf(x);
    st.open = side; tabbable(st, side);
    st.row.classList.toggle('gk-is-open', !!side);
    if (side) { st.row.classList.toggle('gk-is-start', side === 'start'); st.row.classList.toggle('gk-is-end', side === 'end'); }   // buttons can take focus straight away
    if (side && side !== wasOpen) o.onOpen?.(st.row, side, api);
    if (!side && wasOpen) o.onClose?.(st.row, api);
    if (RM()) { paint(st, x); done?.(); return null; }
    const p = { x: st.x };
    st.tw = g.to(p, { x, duration, ease, onUpdate: () => paint(st, p.x), onComplete: () => { st.tw = null; done?.(); } });
    return st.tw;
  };
  const setGrow = (st, v) => {
    st.gw?.kill();
    if (RM()) { st.grow = v; paint(st, st.x); return; }
    const p = { v: st.grow };
    st.gw = g.to(p, { v, duration: v ? 0.26 : 0.2, ease: v ? 'back.out(1.6)' : 'power2.out', onUpdate: () => { st.grow = p.v; paint(st, st.x); } });
  };
  const arm = (st, on, touch) => {
    if (st.armed === on) return;
    st.armed = on; setGrow(st, on ? 1 : 0);
    const edge = st.acts[sideOf(st.x)]?.[0];
    edge?.classList.toggle('gk-is-armed', on);
    if (on && touch && o.haptic) navigator.vibrate?.(8);
    if (on && edge && !RM()) g.fromTo(edge.querySelector('svg'), { scale: 1 }, { keyframes: { scale: [1, 1.3, 1] }, duration: 0.32, ease: 'power2.out', clearProps: 'transform' });
  };

  const close = (st, opt) => { if (st.armed) arm(st, false); return settle(st, 0, opt); };
  const closeOthers = (keep) => list.querySelectorAll('.gk-swp.gk-is-open').forEach((r) => { if (r !== keep) close(stOf(r)); });

  /** Run an action button of a row. */
  const run = (st, btn) => {
    const row = st.row, side = st.acts.start.includes(btn) ? 'start' : 'end', dir = side === 'start' ? 1 : -1;
    const remove = btn.hasAttribute('data-remove');
    const parent = row.parentNode; let next = row.nextSibling, h = 0;
    const ctx = {
      row, id: row.dataset.id, action: btn.dataset.act,
      /** Put a removed row back where it was. */
      undo: () => {
        if (!remove || (row.isConnected && !row.hidden)) return false;
        if (row.hidden) row.hidden = false;
        else parent.insertBefore(row, next && next.parentNode === parent ? next : null);
        const s = stOf(row); s.grow = 1; s.armed = false; btn.classList.remove('gk-is-armed');
        if (RM()) { s.grow = 0; paint(s, 0); row.style.height = ''; return true; }
        paint(s, dir * row.offsetWidth);
        const p = { x: s.x, grow: 1 };
        g.timeline()
          .fromTo(row, { height: 0 }, { height: h, duration: 0.3, ease: 'power2.out', clearProps: 'height' })
          .to(p, { x: 0, grow: 0, duration: 0.5, ease: 'back.out(1.2)', onUpdate: () => { s.grow = p.grow; paint(s, p.x); } }, 0.12);
        return true;
      },
    };
    if (o.onAction?.(ctx.action, ctx, api) === false || !remove) { close(st); return; }
    // slide it off, then close the gap
    next = row.nextSibling; h = row.offsetHeight; st.open = null; row.classList.remove('gk-is-open');
    const gone = () => { if (o.keepRows) row.hidden = true; else row.remove(); row.style.height = ''; };
    if (RM()) { gone(); return; }
    const out = dir * row.offsetWidth;
    if (st.grow < 1) setGrow(st, 1);
    const p = { x: st.x };
    st.tw?.kill();
    st.tw = g.timeline()
      .to(p, { x: out, duration: Math.abs(out - st.x) > 40 ? 0.24 : 0.01, ease: 'power2.in', onUpdate: () => paint(st, p.x) })
      .to(row, { height: 0, duration: 0.3, ease: 'power2.inOut', onComplete: gone }, '+=0.04');
  };

  /* ---------- dragging ---------- */
  let drag = null, eat = false;
  /** Finger travel → how far the row moves: a side with no buttons barely gives, past the buttons it gets stiff. */
  const shape = (st, raw) => {
    const side = sideOf(raw); if (!side) return 0;
    const n = st.acts[side].length, X = Math.abs(raw), R = st.row.offsetWidth;
    if (!n) return Math.sign(raw) * Math.min(24, X * 0.18);
    const W = n * st.aw;
    const y = o.full ? X : X <= W ? X : W + (X - W) * 0.3;
    return Math.sign(raw) * Math.min(y, R);
  };
  const armAt = (st, side) => Math.max(widthOf(st, side) + st.aw * 0.6, st.row.offsetWidth * o.fullAt);

  const ac = new AbortController(), on = { signal: ac.signal };
  list.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const main = e.target.closest('.gk-swp__main'); if (!main || !list.contains(main)) return;
    const row = main.parentElement, st = stOf(row);
    if (o.single) closeOthers(row);
    drag = { st, x0: e.clientX, y0: e.clientY, base: st.x, pid: e.pointerId, live: false, touch: e.pointerType !== 'mouse', hist: [] };
  }, on);
  addEventListener('pointermove', (e) => {
    const d = drag; if (!d || e.pointerId !== d.pid) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.live) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // scrolling the list
      if (Math.abs(dx) < 6) return;
      d.live = true; eat = true;
      d.st.tw?.kill(); d.st.row.classList.add('gk-is-swiping');
      try { d.st.main.setPointerCapture(d.pid); } catch { /* fine */ }
    }
    const st = d.st, x = shape(st, d.base + dx), side = sideOf(x);
    if (side !== sideOf(st.x) && st.armed) arm(st, false);
    paint(st, x);
    const canFull = o.full && side && st.acts[side].length;
    arm(st, !!(canFull && Math.abs(x) >= armAt(st, side)), d.touch);
    d.hist.push([e.timeStamp, e.clientX]); if (d.hist.length > 5) d.hist.shift();
  }, on);
  const release = (cancel) => (e) => {
    const d = drag; if (!d || e.pointerId !== d.pid) return;
    drag = null;
    if (!d.live) return;
    const st = d.st; st.row.classList.remove('gk-is-swiping');
    setTimeout(() => { eat = false; }, 0);
    const side = sideOf(st.x);
    if (!side) { close(st); return; }
    if (st.armed && !cancel) { run(st, st.acts[side][0]); return; }
    const [t0, x0] = d.hist[0] || [0, 0], [t1, x1] = d.hist[d.hist.length - 1] || [0, 0];
    const v = t1 > t0 ? (x1 - x0) / (t1 - t0) : 0;                  // px per ms, + = rightward
    const W = widthOf(st, side), X = Math.abs(st.x);
    const keep = W > 0 && (Math.abs(v) > 0.45 && !cancel ? Math.sign(v) === Math.sign(st.x) : X > W / 2);
    if (st.armed) arm(st, false);
    if (keep) { if (o.single) closeOthers(st.row); settle(st, Math.sign(st.x) * W, { ease: 'back.out(1.3)', duration: 0.45 }); }
    else close(st);
  };
  addEventListener('pointerup', release(false), on);
  addEventListener('pointercancel', release(true), on);

  list.addEventListener('click', (e) => {
    const main = e.target.closest('.gk-swp__main');
    if (main && (eat || main.parentElement.classList.contains('gk-is-open'))) {
      // the click that ends a swipe, or a tap on an open row (which shuts it), does nothing else
      e.preventDefault(); e.stopPropagation();
      if (!eat) close(stOf(main.parentElement));
      eat = false; return;
    }
    const btn = e.target.closest('.gk-swp__act');
    if (btn && list.contains(btn)) run(stOf(btn.closest('.gk-swp')), btn);
  }, { capture: true, signal: ac.signal });

  list.addEventListener('keydown', (e) => {
    const row = e.target.closest('.gk-swp'); if (!row || !list.contains(row)) return;
    const st = stOf(row), onMain = e.target.classList.contains('gk-swp__main');
    if (e.key === 'Escape' && st.open) { e.preventDefault(); close(st); st.main.focus(); return; }
    if (!onMain || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const side = e.key === 'ArrowLeft' ? 'end' : 'start';               // pulling left shows the end buttons
    e.preventDefault();
    if (st.open && st.open !== side) { close(st); return; }
    if (!st.acts[side].length) return;
    api.open(row, side);
    st.acts[side][st.acts[side].length - 1].focus({ preventScroll: true });   // the one nearest the content
  }, on);
  list.addEventListener('focusout', (e) => {
    const row = e.target.closest?.('.gk-swp'); if (!row || row.contains(e.relatedTarget)) return;
    if (row.classList.contains('gk-is-open')) close(stOf(row));
  }, on);
  document.addEventListener('pointerdown', (e) => { if (!list.contains(e.target)) closeOthers(null); }, on);

  const api = {
    el: list, opts: o,
    get openRow() { return list.querySelector('.gk-swp.gk-is-open'); },
    /** Open a row on one side ('end' = pulled left, the usual one). */
    open(r, side = 'end') {
      const row = rowOf(r); if (!row) return api;
      const st = stOf(row); if (!st.acts[side].length) return api;
      if (o.single) closeOthers(row);
      settle(st, (side === 'start' ? 1 : -1) * widthOf(st, side), { ease: 'back.out(1.3)', duration: 0.45 });
      return api;
    },
    /** Shut one row, or every open row. */
    close(r) { if (r) { const row = rowOf(r); if (row) close(stOf(row)); } else closeOthers(null); return api; },
    /** A short nudge that shows the row can be swiped (good the first time someone sees the list). */
    peek(r, side = 'end') {
      const row = rowOf(r) || list.querySelector('.gk-swp'); if (!row || RM()) return api;
      const st = stOf(row); if (!st.acts[side].length || st.open) return api;
      const p = { x: 0 }, to = (side === 'start' ? 1 : -1) * Math.min(widthOf(st, side), st.aw * 0.9);
      st.tw?.kill();
      st.tw = g.timeline({ onComplete: () => { st.tw = null; } })
        .to(p, { x: to, duration: 0.35, ease: 'power2.out', onUpdate: () => paint(st, p.x) })
        .to(p, { x: 0, duration: 0.55, ease: 'back.out(1.8)', onUpdate: () => paint(st, p.x) }, '+=0.25');
      return api;
    },
    destroy() { ac.abort(); list.querySelectorAll('.gk-swp').forEach((r) => { r.__swpSt?.tw?.kill(); delete r.__swpSt; }); delete list.__swp; },
  };
  list.__swp = api;
  return api;
};
