/* Compare tray: pick a few listings while browsing and compare them side by side.
   - The tray rises from the bottom of the screen when the first listing goes in and sinks away when it is empty.
   - add(item, fromEl): a copy of the listing's photo lifts off the card (fromEl) and flies in an arc into the next
     free place in the tray, where it lands with a small squash. Empty places are dashed outlines with their number.
   - When the tray is full, one more shakes the tray and a short note says how many fit.
   - Each place has an × to take it out (the others slide along to close the gap); "Clear" empties it.
   - The Compare button counts ("Compare 3") and turns on from `minimum` listings (2); it calls onCompare(items).
   On a narrow screen only the photos show. Screen readers hear what went in or out and how many there are.
   With reduced motion nothing flies: places simply fill. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { imgSrc } from './img.js';
import { liveLine, takeOver, own } from './util.js';

const WORDS = localized('compareTray', {
  label: 'Compare listings',
  title: 'Compare',
  count: (n, max) => `${n} of ${max}`,
  empty: (i) => `Place ${i}`,
  remove: (t) => `Remove ${t}`,
  clear: 'Clear',
  go: (n) => `Compare ${n}`,
  full: (max) => `You can compare up to ${max}`,
  added: (t, n, max) => `${t} added to compare, ${n} of ${max}`,
  removed: (t, n, max) => `${t} removed, ${n} of ${max}`,
});

/**
 * const tray = compareTray(el, {
 *   items: [],                   // [{ id, title, image, sub }] already picked (sub: a short line, e.g. the price)
 *   max: 3,                      // places in the tray
 *   minimum: 2,                  // the Compare button turns on from this many
 *   fixed: true,                 // stick to the bottom of the screen; false = sit where el is
 *   words: { label, title, count(n, max), empty(i), remove(t), clear, go(n), full(max), added(t, n, max), removed(t, n, max) },
 *   onChange(items, tray), onCompare(items, tray), onFull(item, tray)
 * })
 * tray.items · tray.has(id) · tray.add(item, fromEl?) → true | false (full / already in) · tray.remove(id)
 * tray.toggle(item, fromEl?) → true when it is in afterwards · tray.clear() · tray.set(items) · tray.setItems(items) · tray.update(opts)
 * tray.el · tray.destroy()
 */
export const compareTray = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { items: [], max: 3, minimum: 2, fixed: true, words: null, onChange: null, onCompare: null, onFull: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let items = (o.items || []).slice(0, Math.max(1, o.max));
  let shown = false, dead = false, noteT = 0;
  const fliers = new Set();

  el.innerHTML = `<div class="gk-cmpt" role="region" hidden><div class="gk-cmpt__in">`
    + '<div class="gk-cmpt__head"><b class="gk-cmpt__title"></b><small class="gk-cmpt__count"></small></div>'
    + '<ol class="gk-cmpt__slots"></ol>'
    + '<div class="gk-cmpt__acts"><button type="button" class="gk-btn gk-btn--ghost gk-btn--sm gk-cmpt__clear"></button>'
    + '<button type="button" class="gk-btn gk-btn--primary gk-cmpt__go"></button></div>'
    + '<p class="gk-cmpt__note" role="status" hidden></p>'
    + '</div></div>';
  const root = el.firstElementChild;
  const q = (s) => root.querySelector(s);
  const slotsEl = q('.gk-cmpt__slots');
  const say = liveLine(root);
  const idOf = (x) => String(x?.id ?? x);
  const find = (id) => items.findIndex((x) => idOf(x) === String(id));

  const slotHTML = (it, i) => it
    ? `<li class="gk-cmpt__slot gk-is-full" data-id="${esc(idOf(it))}"><span class="gk-cmpt__pic">${it.image ? `<img ${imgSrc(it.image, { widths: [64, 128], sizes: '64px' })} alt="">` : icon('image')}</span>`
      + `<span class="gk-cmpt__txt"><b>${esc(it.title || '')}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>`
      + `<button type="button" class="gk-cmpt__x" aria-label="${esc(W.remove(it.title || ''))}">${icon('close')}</button></li>`
    : `<li class="gk-cmpt__slot gk-is-empty"><span class="gk-cmpt__pic" aria-hidden="true"><span>${i + 1}</span></span><span class="gk-cmpt__txt gk-cmpt__ph">${esc(W.empty(i + 1))}</span></li>`;
  const paintSlots = () => {
    const html = [];
    for (let i = 0; i < o.max; i++) html.push(slotHTML(items[i], i));
    slotsEl.innerHTML = html.join('');
  };
  const paintBar = () => {
    root.setAttribute('aria-label', W.label);
    q('.gk-cmpt__title').textContent = W.title;
    q('.gk-cmpt__count').textContent = W.count(items.length, o.max);
    q('.gk-cmpt__clear').textContent = W.clear;
    const go = q('.gk-cmpt__go');
    go.textContent = W.go(items.length);
    go.disabled = items.length < Math.max(1, o.minimum);
    root.classList.toggle('gk-cmpt--inline', !o.fixed);
  };
  const showTray = (w, animate = true) => {
    if (w === shown) return;
    shown = w;
    g.killTweensOf(root);
    if (w) {
      root.hidden = false;
      if (animate && !RM()) g.fromTo(root, { yPercent: 120 }, { yPercent: 0, duration: 0.55, ease: 'back.out(1.3)', clearProps: 'transform' });
    } else if (animate && !RM()) {
      g.to(root, { yPercent: 120, duration: 0.32, ease: 'power2.in', onComplete: () => { if (!shown) root.hidden = true; g.set(root, { clearProps: 'transform' }); } });
    } else root.hidden = true;
  };
  const note = (text) => {
    const n = q('.gk-cmpt__note');
    clearTimeout(noteT);
    n.textContent = text; n.hidden = false;
    if (!RM()) g.fromTo(n, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', clearProps: 'all' });
    noteT = setTimeout(() => { n.hidden = true; }, 2600);
  };
  const changed = () => o.onChange?.(items.slice(), api);

  /* the photo flies from the card to its place */
  const fly = (fromEl, slot) => {
    const src = $$(fromEl)[0];
    const pic = slot?.querySelector('.gk-cmpt__pic');
    if (!src || !pic || RM()) return;
    const img = src.matches?.('img') ? src : src.querySelector?.('img');
    const a = (img || src).getBoundingClientRect(), b = pic.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const ghost = document.createElement('div');
    ghost.className = 'gk-cmpt__ghost';
    ghost.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    if (img?.currentSrc || img?.src) ghost.style.backgroundImage = `url("${(img.currentSrc || img.src).replace(/"/g, '\\"')}")`;
    document.body.appendChild(ghost);
    fliers.add(ghost);
    g.set(pic, { opacity: 0 });
    const dx = b.left - a.left, dy = b.top - a.top, sx = b.width / a.width, sy = b.height / a.height;
    const st = { t: 0 };
    const lift = Math.min(160, Math.max(60, Math.abs(dx) * 0.25));
    g.to(st, {
      t: 1, duration: 0.75, ease: 'power2.inOut',
      onUpdate: () => {
        const t = st.t, arc = -4 * lift * t * (1 - t);
        const s = 1 + (Math.min(sx, sy) - 1) * t;
        ghost.style.transform = `translate(${dx * t}px, ${dy * t + arc}px) scale(${1 + (sx - 1) * t}, ${1 + (sy - 1) * t})`;
        ghost.style.borderRadius = `${12 / Math.max(0.2, s)}px`;
        ghost.style.opacity = String(t > 0.9 ? (1 - t) * 10 : 1);
      },
      onComplete: () => {
        ghost.remove(); fliers.delete(ghost);
        g.set(pic, { opacity: 1 });
        g.fromTo(pic, { scaleX: 1.18, scaleY: 0.82 }, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
      },
    });
  };
  /** FLIP the filled places after one leaves */
  const flipSlots = (before) => {
    if (RM()) return;
    slotsEl.querySelectorAll('.gk-cmpt__slot.gk-is-full').forEach((s) => {
      const r0 = before.get(s.dataset.id); if (!r0) return;
      const r1 = s.getBoundingClientRect();
      const dx = r0.left - r1.left, dy = r0.top - r1.top;
      if (dx || dy) g.fromTo(s, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' });
    });
  };
  const rects = () => new Map([...slotsEl.querySelectorAll('.gk-cmpt__slot.gk-is-full')].map((s) => [s.dataset.id, s.getBoundingClientRect()]));

  const add = (item, fromEl) => {
    if (!item || find(idOf(item)) >= 0) return false;
    if (items.length >= o.max) {
      showTray(true);
      M.shake(q('.gk-cmpt__in'));
      note(W.full(o.max)); say(W.full(o.max));
      o.onFull?.(item, api);
      return false;
    }
    items.push(item);
    const wasShown = shown;
    paintSlots(); paintBar();
    showTray(true);
    const slot = slotsEl.children[items.length - 1];
    if (fromEl) {
      // wait for the tray to be in place when it is just rising
      if (!wasShown && !RM()) { g.set(slot.querySelector('.gk-cmpt__pic'), { opacity: 0 }); g.delayedCall(0.3, () => { if (!dead && slot.isConnected) fly(fromEl, slot); }); } else fly(fromEl, slot);
    } else if (!RM()) g.from(slot, { scale: 0.8, opacity: 0, duration: 0.4, ease: 'back.out(2)', clearProps: 'all' });
    M.pop(q('.gk-cmpt__count'));
    say(W.added(item.title || '', items.length, o.max));
    changed();
    return true;
  };
  const remove = (id, { silent = false } = {}) => {
    const i = find(id);
    if (i < 0) return false;
    const [it] = items.splice(i, 1);
    const slot = slotsEl.querySelector(`.gk-cmpt__slot[data-id="${CSS.escape(String(id))}"]`);
    const finish = () => {
      const before = rects();
      paintSlots(); paintBar(); flipSlots(before);
      if (!items.length) showTray(false);
    };
    if (slot && !RM()) g.to(slot.querySelector('.gk-cmpt__pic'), { scale: 0.6, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: finish });
    else finish();
    if (!silent) { say(W.removed(it.title || '', items.length, o.max)); changed(); }
    return true;
  };

  root.addEventListener('click', (e) => {
    const x = e.target.closest('.gk-cmpt__x');
    if (x) {
      const slot = x.closest('.gk-cmpt__slot');
      const next = slot.nextElementSibling?.querySelector('.gk-cmpt__x') || slot.previousElementSibling?.querySelector('.gk-cmpt__x');
      remove(slot.dataset.id);
      (next || q('.gk-cmpt__go'))?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('.gk-cmpt__clear')) { api.clear(); return; }
    if (e.target.closest('.gk-cmpt__go')) o.onCompare?.(items.slice(), api);
  });

  const api = {
    get el() { return root; },
    get items() { return items.slice(); },
    has: (id) => find(id) >= 0,
    add,
    remove: (id) => remove(id),
    toggle(item, fromEl) {
      if (find(idOf(item)) >= 0) { remove(idOf(item)); return false; }
      return add(item, fromEl);
    },
    clear() {
      if (!items.length) return api;
      items = [];
      showTray(false);
      paintBar();
      setTimeout(() => { if (!dead && !items.length) paintSlots(); }, 320);
      changed();
      return api;
    },
    set(list = []) {
      items = (list || []).slice(0, o.max);
      paintSlots(); paintBar(); showTray(items.length > 0);
      return api;
    },
    setItems(list) { return api.set(list); },
    update(next = {}) {
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words };
      if ('items' in next) items = (next.items || []).slice(0, o.max);
      else if (items.length > o.max) items = items.slice(0, o.max);
      paintSlots(); paintBar(); showTray(items.length > 0);
      return api;
    },
    destroy() {
      dead = true; clearTimeout(noteT);
      fliers.forEach((f) => { g.killTweensOf(f); f.remove(); });
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      el.innerHTML = '';
    },
  };
  paintSlots(); paintBar(); showTray(items.length > 0, false);
  return own(el, api);
};
