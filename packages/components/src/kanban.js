/* Kanban board: columns of cards you drag from one column to another or up and down.
   A picked-up card lifts off the board and hangs from where you hold it, swinging a little with
   the speed you move it. A dashed gap opens where it will land and the other cards slide aside to
   make room. Let go and it flies into the gap and settles. Columns can have a limit: the count turns
   amber when full and, if strict, the column refuses more cards (it tints red, the gap stays put).
   On a phone, hold a card for a moment to pick it up; a plain swipe still scrolls the board.
   Keyboard: Space picks a focused card up, the arrow keys move it, Space drops it, Escape puts it back. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, tag } from './core.js';
import { clamp, uid, flipMove, speak, takeOver, own } from './util.js';

const WORDS = localized('kanban', {
  empty: 'Nothing here yet',
  add: 'Add card',
  hint: 'Space picks up, arrow keys move, Space drops, Escape cancels.',
  grabbed: (title, col, pos, total) => `Picked up ${title}. ${col}, ${pos} of ${total}.`,
  moving: (col, pos, total) => `${col}, ${pos} of ${total}.`,
  dropped: (title, col, pos) => `${title} dropped in ${col} at ${pos}.`,
  cancelled: (title) => `${title} put back.`,
  refused: (col) => `${col} can't take this card.`,
  full: (col) => `${col} is full`,
});

/** The card a board shows when you don't give it your own render(): tags, a title, a line of text, a footer. */
const defaultCard = (c) => `${c.tags?.length ? `<div class="gk-kb__tags">${c.tags.map((t) => (typeof t === 'string' ? tag(t, 'plain', false) : tag(t.label, t.tone || 'plain', false))).join('')}</div>` : ''}`
  + `<b class="gk-kb__title">${esc(c.title ?? '')}</b>${c.text ? `<p class="gk-kb__text">${esc(c.text)}</p>` : ''}${c.meta ? `<div class="gk-kb__meta">${c.meta}</div>` : ''}`;

/**
 * const kb = kanban(el, {
 *   columns: [{ id, title, color, limit }],                    // limit: how many cards it should hold
 *   cards:   [{ id, column, title, text, tags: ['Bug' | { label, tone }], meta: '<html>', color }],
 *   render: (card) => '<html>',      // your own card inside the frame (default: tags, title, text, meta)
 *   strictLimit: false,              // true: a full column takes no more cards
 *   canDrop: (card, columnId) => true,   // your own rules, e.g. only reviewed work goes to Done
 *   onMove(card, { from, to, index, fromIndex }, kb)   // after a drop; return false to put it back
 *   onOpen(card, el, kb),            // a click or Enter on a card
 *   onAdd(columnId, kb),             // shows an "Add card" button under each column
 *   words: { … }                     // every text, for another language
 * })
 * kb.cards() · kb.add(card, index?) · kb.update(id, patch) · kb.remove(id) · kb.move(id, column, index) · kb.setItems(cards) · kb.destroy()
 * Column width: --gk-kb-col (280px; most of the screen on phones).
 */
export const kanban = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const W = { ...WORDS, ...opts.words };
  const o = { strictLimit: false, render: defaultCard, ...opts };
  const hintId = uid('gk-kb-hint-');
  let columns = (o.columns || []).map((c) => ({ ...c }));
  const data = new Map((o.cards || []).map((c) => [String(c.id), { ...c }]));

  const root = document.createElement('div');
  root.className = 'gk-kb';
  el.innerHTML = ''; el.append(root);

  const cardHTML = (c) => `<div class="gk-kb__card${c.color ? ' gk-has-c' : ''}" role="listitem" tabindex="0" data-id="${esc(c.id)}" aria-describedby="${hintId}"${c.color ? `${styleAttr(`--gk-kb-c:${esc(c.color)}`)}` : ''}>${o.render(c)}</div>`;
  const colHTML = (col) => `<section class="gk-kb__col" data-col="${esc(col.id)}"${col.color ? `${styleAttr(`--gk-kb-c:${esc(col.color)}`)}` : ''}>`
    + `<header class="gk-kb__head"><i class="gk-kb__dot" aria-hidden="true"></i><h3>${esc(col.title)}</h3><span class="gk-kb__count"></span></header>`
    + `<div class="gk-kb__list" role="list" aria-label="${esc(col.title)}" data-empty="${esc(W.empty)}">${[...data.values()].filter((c) => String(c.column) === String(col.id)).map(cardHTML).join('')}</div>`
    + `${o.onAdd ? `<button type="button" class="gk-kb__add">${icon('plus')}<span>${esc(W.add)}</span></button>` : ''}</section>`;

  const render = () => {
    root.innerHTML = columns.map(colHTML).join('') + `<p class="gk-kb__sr" id="${hintId}">${esc(W.hint)}</p><p class="gk-kb__sr" role="status"></p>`;
    counts(true);
  };

  const colEl = (id) => root.querySelector(`.gk-kb__col[data-col="${CSS.escape(String(id))}"]`);
  const listOf = (id) => colEl(id)?.querySelector('.gk-kb__list');
  const colOf = (cardEl) => cardEl.closest('.gk-kb__col')?.dataset.col;
  const colData = (id) => columns.find((c) => String(c.id) === String(id));
  const cardsIn = (list) => [...list.children].filter((x) => x.classList.contains('gk-kb__card') && !x.classList.contains('gk-is-src'));
  const elOf = (id) => root.querySelector(`.gk-kb__card[data-id="${CSS.escape(String(id))}"]`);
  const pub = (id) => ({ ...data.get(String(id)) });
  const say = (t) => speak(root.querySelector('.gk-kb__sr[role="status"]'), t);
  const titleOf = (id) => data.get(String(id))?.title ?? String(id);

  /** Update the count beside each column title (and its full / over-the-limit look). */
  const counts = (quiet) => columns.forEach((col) => {
    const c = colEl(col.id); if (!c) return;
    const n = cardsIn(c.querySelector('.gk-kb__list')).length + (c.querySelector('.gk-kb__ph') ? 1 : 0);   // the gap counts where the card will land
    const span = c.querySelector('.gk-kb__count'), text = col.limit ? `${n}/${col.limit}` : String(n);
    if (span.textContent !== text) { span.textContent = text; if (!quiet) M.pop(span); }
    c.classList.toggle('gk-is-full', !!col.limit && n >= col.limit); c.classList.toggle('gk-is-over', !!col.limit && n > col.limit);
    span.title = col.limit && n >= col.limit ? W.full(col.title) : '';
  });

  /** Move things in the DOM, then slide every card from where it was to where it is now. */
  const flip = (mutate, skip) => flipMove(root.querySelectorAll('.gk-kb__card:not(.gk-is-src), .gk-kb__ph'), mutate, { skip });

  const allowed = (id, to, from) => {
    if (o.canDrop && o.canDrop(pub(id), to) === false) return false;
    const col = colData(to);
    if (o.strictLimit && col?.limit && String(to) !== String(from) && cardsIn(listOf(to)).length >= col.limit) return false;
    return true;
  };

  /* ---------- pointer dragging ---------- */
  let drag = null, eatClick = false, raf = 0, flying = null;   // flying: the ghost on its way into the gap
  const lift = (d) => {
    d.live = true; eatClick = true;
    const { card } = d, r = card.getBoundingClientRect();
    d.ox = d.x - r.left; d.oy = d.y - r.top; d.w = r.width; d.h = r.height;
    d.from = colOf(card); d.fromIndex = cardsIn(card.parentElement).indexOf(card);
    d.ph = document.createElement('div'); d.ph.className = 'gk-kb__ph'; d.ph.style.height = `${r.height}px`;
    card.before(d.ph);
    d.ghost = card.cloneNode(true); d.ghost.classList.add('gk-is-ghost'); d.ghost.removeAttribute('tabindex'); d.ghost.setAttribute('aria-hidden', 'true');
    Object.assign(d.ghost.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });
    document.body.append(d.ghost);
    card.classList.add('gk-is-src');                   // stays in the page (hidden), so the touch keeps reaching it
    root.classList.add('gk-is-dragging'); colEl(d.from)?.classList.add('gk-is-from');
    d.rot = RM() ? null : g.quickTo(d.ghost, 'rotation', { duration: 0.35, ease: 'power3.out' });
    if (!RM()) g.fromTo(d.ghost, { scale: 1 }, { scale: 1.04, duration: 0.2, ease: 'back.out(3)', transformOrigin: `${d.ox}px ${d.oy}px` });
    if (d.touch) navigator.vibrate?.(8);
    d.lastX = d.x; d.lastT = performance.now(); d.moved = d.lastT;
    say(W.grabbed(titleOf(card.dataset.id), colData(d.from)?.title ?? '', d.fromIndex + 1, cardsIn(card.parentElement).length + 1));
    loop();
  };
  /** Where the card would land under the pointer: { list, index } (null over nothing). */
  const target = (d) => {
    const hit = document.elementFromPoint(d.x, d.y)?.closest('.gk-kb__col');
    if (!hit || !root.contains(hit)) return null;
    const list = hit.querySelector('.gk-kb__list');
    const items = cardsIn(list);
    let index = items.length;
    for (let i = 0; i < items.length; i++) { const r = items[i].getBoundingClientRect(); if (d.y < r.top + r.height / 2) { index = i; break; } }
    return { list, col: hit.dataset.col, index };
  };
  const follow = (d) => {
    d.ghost.style.left = `${d.x - d.ox}px`; d.ghost.style.top = `${d.y - d.oy}px`;
    const t = target(d);
    root.querySelectorAll('.gk-kb__col.gk-is-no, .gk-kb__col.gk-is-over-t').forEach((c) => c.classList.remove('gk-is-no', 'gk-is-over-t'));
    if (!t) return;
    if (!allowed(d.card.dataset.id, t.col, d.from)) { colEl(t.col)?.classList.add('gk-is-no'); return; }
    colEl(t.col)?.classList.add('gk-is-over-t');
    const items = cardsIn(t.list), ref = items[t.index] || null;
    if (d.ph.parentElement === t.list && (d.ph.nextElementSibling === ref || (ref == null && !d.ph.nextElementSibling))) return;
    flip(() => { t.list.insertBefore(d.ph, ref); }, d.ph);
    counts();
  };
  /** Each frame while dragging: swing back to upright when still, scroll near the edges. */
  const loop = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function step() {
      const d = drag; if (!d?.live) return;
      const now = performance.now();
      if (d.rot && now - d.moved > 70) d.rot(0);
      let scrolled = false;
      const br = root.getBoundingClientRect(), E = 56;
      if (d.x > br.right - E) { root.scrollLeft += Math.ceil((d.x - (br.right - E)) / 4); scrolled = true; } else if (d.x < br.left + E) { root.scrollLeft -= Math.ceil((br.left + E - d.x) / 4); scrolled = true; }
      const list = document.elementFromPoint(d.x, d.y)?.closest('.gk-kb__list');
      if (list && root.contains(list)) { const lr = list.getBoundingClientRect(); if (d.y > lr.bottom - 40) { list.scrollTop += 6; scrolled = true; } else if (d.y < lr.top + 40) { list.scrollTop -= 6; scrolled = true; } }
      if (scrolled) follow(d);
      raf = requestAnimationFrame(step);
    });
  };
  const end = (d, cancel) => {
    cancelAnimationFrame(raf);
    root.querySelectorAll('.gk-kb__col.gk-is-no, .gk-kb__col.gk-is-over-t, .gk-kb__col.gk-is-from').forEach((c) => c.classList.remove('gk-is-no', 'gk-is-over-t', 'gk-is-from'));
    const { card, ghost, ph } = d;
    if (cancel) flip(() => { const list = listOf(d.from); list.insertBefore(ph, cardsIn(list)[d.fromIndex] || null); }, ph);
    const finish = () => {
      flying = null;
      ph.replaceWith(card); card.classList.remove('gk-is-src'); ghost.remove(); root.classList.remove('gk-is-dragging');
      counts();
      if (!RM()) g.fromTo(card, { scaleY: 0.94, scaleX: 1.02 }, { scaleY: 1, scaleX: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' });
      if (cancel) { say(W.cancelled(titleOf(card.dataset.id))); return; }
      commit(card, d.from, d.fromIndex);
    };
    if (RM()) { finish(); return; }
    const r = ph.getBoundingClientRect();
    g.killTweensOf(ghost);
    flying = ghost;
    g.to(ghost, { left: r.left, top: r.top, rotation: 0, scale: 1, duration: 0.32, ease: 'power3.out', onComplete: finish });
  };
  /** After a card has landed: tell the app, or put it back if the app says no. */
  const commit = (card, from, fromIndex) => {
    const id = card.dataset.id, to = colOf(card), index = cardsIn(card.parentElement).indexOf(card);
    if (String(to) === String(from) && index === fromIndex) return;
    const it = data.get(String(id)); const before = it.column; it.column = to;
    say(W.dropped(titleOf(id), colData(to)?.title ?? '', index + 1));
    if (o.onMove?.(pub(id), { from, to, index, fromIndex }, api) === false) {
      it.column = before;
      flip(() => { const list = listOf(from); list.insertBefore(card, cardsIn(list).filter((x) => x !== card)[fromIndex] || null); });
      counts();
    }
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  root.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || keyGrab) return;
    const card = e.target.closest('.gk-kb__card'); if (!card || !root.contains(card)) return;
    if (e.target.closest('a, button, input, select, textarea, [data-no-drag]')) return;
    drag = { card, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pid: e.pointerId, touch: e.pointerType === 'touch', live: false };
    eatClick = false;
    if (drag.touch) { const st = drag; st.timer = setTimeout(() => { if (drag === st) lift(st); }, 320); }
  }, on);
  addEventListener('pointermove', (e) => {
    const d = drag; if (!d || e.pointerId !== d.pid) return;
    d.x = e.clientX; d.y = e.clientY;
    if (!d.live) {
      const far = Math.hypot(d.x - d.x0, d.y - d.y0);
      if (d.touch) { if (far > 8) { clearTimeout(d.timer); drag = null; } return; }   // a swipe: let the board scroll
      if (far < 5) return;
      lift(d);
    }
    const now = performance.now(), dt = Math.max(1, now - d.lastT), vx = (d.x - d.lastX) / dt;
    d.lastX = d.x; d.lastT = now; d.moved = now;
    d.rot?.(clamp(vx * 14, -9, 9));                 // it swings with the speed you move it
    follow(d);
  }, on);
  const up = (cancel) => (e) => {
    const d = drag; if (!d || e.pointerId !== d.pid) return;
    clearTimeout(d.timer); drag = null;
    if (d.live) { end(d, cancel); setTimeout(() => { eatClick = false; }, 0); }
  };
  addEventListener('pointerup', up(false), on);
  addEventListener('pointercancel', up(true), on);
  document.addEventListener('touchmove', (e) => { if (drag?.live) e.preventDefault(); }, { passive: false, signal: ac.signal });
  root.addEventListener('contextmenu', (e) => { if (e.target.closest('.gk-kb__card')) e.preventDefault(); }, on);
  root.addEventListener('click', (e) => {
    if (eatClick) { eatClick = false; e.stopPropagation(); return; }
    const add = e.target.closest('.gk-kb__add'); if (add) { o.onAdd?.(colOf(add), api); return; }
    const card = e.target.closest('.gk-kb__card');
    if (card && !keyGrab && !e.target.closest('a, button, input, select, textarea')) o.onOpen?.(pub(card.dataset.id), card, api);
  }, on);

  /* ---------- keyboard: pick up, move, drop ---------- */
  let keyGrab = null;
  const place = (card, col, index) => flip(() => { const list = listOf(col); list.insertBefore(card, cardsIn(list).filter((x) => x !== card)[index] || null); });
  const where = (card) => { const col = colOf(card), list = card.parentElement; return { col, index: cardsIn(list).indexOf(card), total: cardsIn(list).length }; };
  root.addEventListener('keydown', (e) => {
    const card = e.target.closest('.gk-kb__card'); if (!card || !root.contains(card)) return;
    const id = card.dataset.id;
    if (!keyGrab) {
      if (e.key === ' ') { e.preventDefault(); const w = where(card); keyGrab = { card, from: w.col, fromIndex: w.index }; card.classList.add('gk-is-grabbed'); root.classList.add('gk-is-dragging'); say(W.grabbed(titleOf(id), colData(w.col)?.title ?? '', w.index + 1, w.total)); if (!RM()) g.fromTo(card, { scale: 1 }, { scale: 1.03, duration: 0.2, ease: 'back.out(3)' }); }
      else if (e.key === 'Enter') { e.preventDefault(); o.onOpen?.(pub(id), card, api); }
      return;
    }
    if (keyGrab.card !== card) return;
    const w = where(card), ci = columns.findIndex((c) => String(c.id) === String(w.col));
    const done = (cancel) => {
      e.preventDefault(); const k = keyGrab; keyGrab = null;
      card.classList.remove('gk-is-grabbed'); root.classList.remove('gk-is-dragging');
      if (!RM()) g.to(card, { scale: 1, duration: 0.2, clearProps: 'transform' });
      if (cancel) { place(card, k.from, k.fromIndex); counts(); say(W.cancelled(titleOf(id))); }
      else commit(card, k.from, k.fromIndex);
      card.focus();
    };
    if (e.key === ' ' || e.key === 'Enter') return done(false);
    if (e.key === 'Escape') return done(true);
    let to = null;
    if (e.key === 'ArrowUp' && w.index > 0) to = [w.col, w.index - 1];
    else if (e.key === 'ArrowDown' && w.index < w.total - 1) to = [w.col, w.index + 1];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const step = e.key === 'ArrowLeft' ? -1 : 1;
      for (let k = ci + step; k >= 0 && k < columns.length; k += step) {
        if (allowed(id, columns[k].id, keyGrab.from)) { to = [columns[k].id, Math.min(w.index, cardsIn(listOf(columns[k].id)).length)]; break; }
        say(W.refused(columns[k].title));
      }
    }
    if (!to) { if (e.key.startsWith('Arrow')) e.preventDefault(); return; }
    e.preventDefault();
    place(card, to[0], to[1]); counts(); card.focus({ preventScroll: false });
    card.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    const nw = where(card); say(W.moving(colData(nw.col)?.title ?? '', nw.index + 1, nw.total));
  }, on);

  const api = {
    el: root, opts: o,
    /** Every card with the column it is in, in board order. */
    cards: () => columns.flatMap((col) => cardsIn(listOf(col.id)).map((x) => ({ ...pub(x.dataset.id), column: col.id }))),
    /** Add a card (it grows into its column). index: where in the column (default: the end). */
    add(card, index) {
      const c = { ...card }; data.set(String(c.id), c);
      const list = listOf(c.column); if (!list) return null;
      const t = document.createElement('template'); t.innerHTML = cardHTML(c).trim(); const x = t.content.firstElementChild;
      flip(() => list.insertBefore(x, index != null ? cardsIn(list)[index] || null : null), x);
      counts();
      if (!RM()) g.fromTo(x, { opacity: 0, scale: 0.9, y: -6 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(2)', clearProps: 'all' });
      return pub(c.id);
    },
    /** Change a card's fields; it is drawn again in place (a new column moves it there). */
    update(id, patch) {
      const it = data.get(String(id)); if (!it) return null;
      const col = patch.column ?? it.column; Object.assign(it, patch, { column: it.column });
      const x = elOf(id); if (x) { const t = document.createElement('template'); t.innerHTML = cardHTML(it).trim(); x.innerHTML = t.content.firstElementChild.innerHTML; x.style.cssText = t.content.firstElementChild.style.cssText; x.classList.toggle('gk-has-c', !!it.color); }
      if (String(col) !== String(it.column)) api.move(id, col);
      return pub(id);
    },
    remove(id) {
      const x = elOf(id); data.delete(String(id));
      if (!x) return api;
      if (RM()) { x.remove(); counts(); return api; }
      g.to(x, { opacity: 0, scale: 0.92, duration: 0.2, ease: 'power2.in', onComplete: () => { flip(() => x.remove()); counts(); } });
      return api;
    },
    /** Move a card from code (it slides there). */
    move(id, column, index) {
      const x = elOf(id), it = data.get(String(id)); if (!x || !it || !listOf(column)) return api;
      it.column = column; place(x, column, index ?? cardsIn(listOf(column)).filter((y) => y !== x).length); counts();
      return api;
    },
    setCards(list) { data.clear(); (list || []).forEach((c) => data.set(String(c.id), { ...c })); render(); return api; },
    setItems(list) { return api.setCards(list); },
    destroy() {
      ac.abort(); cancelAnimationFrame(raf);
      if (drag) clearTimeout(drag.timer);
      [drag?.ghost, flying].forEach((x) => { if (x) { g.killTweensOf(x); x.remove(); } });   // no landing (or onMove) after destroy
      drag = null; flying = null;
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  render();
  return own(el, api);
};
