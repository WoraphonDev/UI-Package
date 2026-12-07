/* Checklist: the small steps inside a task. Tick an item and a line is drawn through its words from left to
   right while they fade a little; the bar on top fills and the "3 / 5" count rolls. Drag an item by its handle
   to put it somewhere else (the others slide out of the way), or press Alt + arrow up / down. Type in the box at
   the bottom and press Enter to add an item (it rises in); double-click an item (or press Enter on it) to change
   its words; the cross deletes it (it folds away). With hideDone, ticked items move into a folded "Done (n)"
   group. When everything is ticked the bar turns green and glows once (or throws confetti if you ask).
   With reduced motion everything just changes. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
/** Options left undefined (e.g. a wrapper passing every prop) keep their defaults. */
const given = (x) => Object.fromEntries(Object.entries(x || {}).filter(([, v]) => v !== undefined));
const WORDS = {
  title: 'Checklist', add: 'Add an item', addButton: 'Add', remove: 'Delete', edit: 'Change the words', move: 'Drag to move',
  done: (n) => `Done (${n})`, allDone: 'All done', progress: (done, total) => `${done} of ${total} done`,
  hint: 'Alt and arrow up or down moves the item. Enter changes its words.',
  added: (t) => `Added: ${t}`, removed: (t) => `Deleted: ${t}`, moved: (t, pos, total) => `${t}: ${pos} of ${total}`,
  empty: 'Nothing on the list yet.',
};
const GRIP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></g></svg>';
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7 7 17"/></svg>';
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg>';
let uid = 0;

/**
 * const list = checklist(el, {
 *   items: [{ id: 'a', text: 'Write the brief', done: true }, { id: 'b', text: 'Pick the colours', done: false }],
 *   title: true,            // the heading (true = words.title, a string, or false for none)
 *   hideDone: false,        // ticked items move into a folded "Done (n)" group
 *   add: true, edit: true, remove: true, sort: true,   // what people may do
 *   readOnly: false,        // nothing can change (not even the ticks)
 *   celebrate: 'glow',      // when all are done: 'glow' | 'confetti' | false
 *   words: { title, add, addButton, remove, edit, move, done(n), allDone, progress(done, total), hint, added(t), removed(t), moved(t, pos, total), empty },
 *   onChange(items)
 * })
 * list.items · list.add(text) · list.set(items) · list.toggle(id, done) · list.remove(id) · list.update(opts) · list.el · list.destroy()
 */
export const checklist = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { items: [], title: true, hideDone: false, add: true, edit: true, remove: true, sort: true, readOnly: false, celebrate: 'glow', ...given(opts) };
  let W = { ...WORDS, ...o.words };
  const clean = (x) => ({ ...x, id: String(x.id ?? `cl${Date.now().toString(36)}${++uid}`), text: String(x.text ?? ''), done: !!x.done });
  let items = (o.items || []).map(clean);
  let openDone = false, drag = null, wasAll = null;
  const hid = `gk-cl-h${Math.random().toString(36).slice(2, 8)}`;
  const out = () => items.map((x) => ({ ...x }));
  const byId = (id) => items.find((x) => x.id === String(id));
  const can = (what) => !o.readOnly && !!o[what];

  let root, ul, dul, dbox, bar, sr;
  const say = (t) => { sr.textContent = t; };

  const itemHTML = (x) => `<li class="gk-cl__item${x.done ? ' gk-is-done' : ''}" data-id="${esc(x.id)}">`
    + (can('sort') ? `<span class="gk-cl__grip" title="${esc(W.move)}" aria-hidden="true">${GRIP}</span>` : '')
    + `<button type="button" class="gk-check gk-cl__check" role="checkbox" aria-checked="${x.done}" aria-label="${esc(x.text)}"${can('sort') ? ` aria-describedby="${hid}"` : ''}${o.readOnly ? ' disabled' : ''}>${icon('check')}</button>`
    + `<span class="gk-cl__text"${can('edit') ? ` tabindex="0" title="${esc(W.edit)}"` : ''}><span class="gk-cl__words" style="--gk-cl-s:${x.done ? 100 : 0}%">${esc(x.text)}</span></span>`
    + (can('remove') ? `<button type="button" class="gk-cl__del" aria-label="${esc(`${W.remove}: ${x.text}`)}">${X}</button>` : '')
    + '</li>';
  const build = () => {
    const ttl = typeof o.title === 'string' ? o.title : W.title;
    el.innerHTML = `<div class="gk-cl${o.readOnly ? ' gk-cl--ro' : ''}${can('sort') ? '' : ' gk-cl--nosort'}">`
      + `<div class="gk-cl__head">${o.title ? `<b class="gk-cl__title">${esc(ttl)}</b>` : ''}<span class="gk-cl__all" hidden>${icon('check')}<span>${esc(W.allDone)}</span></span><span class="gk-cl__count" aria-hidden="true"><span class="gk-cl__n"></span><span class="gk-cl__of">/</span><span class="gk-cl__t"></span></span></div>`
      + `<div class="gk-cl__bar" role="progressbar" aria-label="${esc(ttl)}" aria-valuemin="0"><i></i></div>`
      + `<ul class="gk-cl__list"></ul><p class="gk-cl__empty" hidden>${esc(W.empty)}</p>`
      + `<div class="gk-cl__done" hidden><button type="button" class="gk-cl__dhead" aria-expanded="false">${CHEV}<span></span></button><ul class="gk-cl__list gk-cl__list--done" hidden></ul></div>`
      + (can('add') ? `<form class="gk-cl__add" novalidate><span class="gk-cl__plus" aria-hidden="true">${icon('plus')}</span><input class="gk-cl__input" autocomplete="off" placeholder="${esc(W.add)}" aria-label="${esc(W.add)}"><button type="submit" class="gk-btn gk-btn--sm gk-cl__addbtn">${esc(W.addButton)}</button></form>` : '')
      + `<span class="gk-cl__sr" id="${hid}">${esc(W.hint)}</span><span class="gk-cl__sr" role="status"></span></div>`;
    root = el.firstElementChild; ul = root.querySelector('.gk-cl__list'); dul = root.querySelector('.gk-cl__list--done');
    dbox = root.querySelector('.gk-cl__done'); bar = root.querySelector('.gk-cl__bar'); sr = root.querySelector('[role="status"]');
    items.forEach((x) => (o.hideDone && x.done ? dul : ul).insertAdjacentHTML('beforeend', itemHTML(x)));
    dul.hidden = !openDone; dbox.querySelector('.gk-cl__dhead').setAttribute('aria-expanded', openDone);
    wasAll = null;
    progress(false);
  };
  const liOf = (id) => root.querySelector(`.gk-cl__item[data-id="${CSS.escape(String(id))}"]`);

  /* ---------- progress ---------- */
  const setCount = (node, v, animate) => {
    if (node.__v === v) return;
    if (!animate || RM() || node.__v === undefined) { M.odometer.clear?.(node); node.textContent = v; }
    else M.odometer(node, v, { duration: 0.6, stagger: 0.04 });
    node.__v = v;
  };
  const progress = (animate) => {
    const total = items.length, done = items.filter((x) => x.done).length, f = total ? done / total : 0;
    setCount(root.querySelector('.gk-cl__n'), done, animate);
    setCount(root.querySelector('.gk-cl__t'), total, animate);
    bar.setAttribute('aria-valuemax', total); bar.setAttribute('aria-valuenow', done); bar.setAttribute('aria-valuetext', W.progress(done, total));
    const fill = bar.firstElementChild;
    g.killTweensOf(fill, 'scaleX');
    if (!animate || RM()) g.set(fill, { scaleX: f }); else g.to(fill, { scaleX: f, duration: 0.6, ease: 'power3.out' });
    const all = total > 0 && done === total;
    root.classList.toggle('gk-is-complete', all);
    const tag = root.querySelector('.gk-cl__all');
    tag.hidden = !all;
    if (all && wasAll === false && animate) celebrate(tag);
    wasAll = all;
    root.querySelector('.gk-cl__empty').hidden = total > 0;
    const nd = items.filter((x) => x.done).length;
    dbox.hidden = !o.hideDone || nd === 0;
    const dh = dbox.querySelector('.gk-cl__dhead span');
    if (dh.textContent !== W.done(nd)) { dh.textContent = W.done(nd); if (animate && o.hideDone) M.pop(dh); }
  };
  const celebrate = (tag) => {
    if (RM()) return;
    g.fromTo(tag, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.4)', delay: 0.25, clearProps: 'transform,opacity' });
    if (!o.celebrate) return;
    g.fromTo(bar, { boxShadow: '0 0 0 0px color-mix(in srgb, var(--gk-good) 45%, transparent)' }, { boxShadow: '0 0 0 7px color-mix(in srgb, var(--gk-good) 0%, transparent)', duration: 0.9, delay: 0.3, ease: 'power2.out', clearProps: 'boxShadow' });
    g.fromTo(bar.firstElementChild, { filter: 'brightness(1)' }, { keyframes: { filter: ['brightness(1)', 'brightness(1.35)', 'brightness(1)'] }, duration: 0.8, delay: 0.3, ease: 'power1.inOut', clearProps: 'filter' });
    if (o.celebrate === 'confetti') M.confetti(bar, { count: 70, spread: 70, velocity: 0.7 });
  };

  /* ---------- changing items ---------- */
  const strike = (li, on, animate) => {
    const w = li.querySelector('.gk-cl__words');
    g.killTweensOf(w);
    if (!animate || RM()) { w.style.setProperty('--gk-cl-s', on ? '100%' : '0%'); return; }
    g.fromTo(w, { '--gk-cl-s': on ? '0%' : '100%' }, { '--gk-cl-s': on ? '100%' : '0%', duration: on ? 0.42 : 0.28, ease: on ? 'power2.inOut' : 'power2.in' });
  };
  /** Move li into list (in items order), folding it out of the old list and growing it into the new one. */
  const relocate = (li, list, animate, delay = 0) => {
    const place = () => {
      const id = li.dataset.id, order = items.map((x) => x.id);
      const after = [...list.children].find((c) => order.indexOf(c.dataset.id) > order.indexOf(id));
      list.insertBefore(li, after || null);
    };
    if (!animate || RM() || list.hidden && li.parentElement.hidden) { place(); return; }
    g.to(li, { height: 0, opacity: 0, duration: 0.28, delay, ease: 'power2.inOut', onComplete: () => {
      place(); g.set(li, { clearProps: 'height,opacity' });
      if (!list.hidden) g.fromTo(li, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.32, ease: 'power3.out', clearProps: 'height,opacity' });
    } });
  };
  const toggle = (id, done, animate = true) => {
    const x = byId(id); if (!x) return;
    const next = done === undefined ? !x.done : !!done;
    if (next === x.done) return;
    x.done = next;
    const li = liOf(id);
    if (li) {
      li.classList.toggle('gk-is-done', next);
      li.querySelector('.gk-cl__check').setAttribute('aria-checked', next);
      strike(li, next, animate);
      if (o.hideDone) relocate(li, next ? dul : ul, animate, next ? 0.45 : 0);
    }
    progress(animate);
    o.onChange?.(out(), api);
  };
  const add = (text) => {
    const t = String(text ?? '').trim(); if (!t) return null;
    const x = clean({ text: t, done: false });
    items.push(x);
    ul.insertAdjacentHTML('beforeend', itemHTML(x));
    const li = ul.lastElementChild;
    if (!RM()) g.fromTo(li, { height: 0, opacity: 0, y: 12 }, { height: 'auto', opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity,transform' });
    progress(true); say(W.added(t));
    o.onChange?.(out(), api);
    return { ...x };
  };
  const remove = (id, animate = true) => {
    const x = byId(id); if (!x) return;
    items = items.filter((y) => y !== x);
    const li = liOf(id);
    if (li) {
      li.removeAttribute('data-id'); li.classList.add('gk-is-leaving');
      if (!animate || RM()) li.remove();
      else g.to(li, { height: 0, opacity: 0, x: 24, duration: 0.32, ease: 'power2.in', onComplete: () => li.remove() });
    }
    progress(animate); say(W.removed(x.text));
    o.onChange?.(out(), api);
  };
  /** After the order of a list changed on screen, write that order back into items (done items keep their slots when hidden). */
  const readOrder = (list) => {
    const ids = $$('.gk-cl__item[data-id]', list).map((li) => li.dataset.id);
    const set = new Set(ids), seq = ids.map(byId);
    let k = 0;
    items = items.map((x) => (set.has(x.id) ? seq[k++] : x));
  };
  /** Glide the other items from where they were (rects) to where they are now. */
  const flip = (list, rects, skip) => {
    if (RM()) return;
    $$('.gk-cl__item', list).forEach((li) => {
      if (li === skip) return;
      const a = rects.get(li); if (!a) return;
      const dy = a - li.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) g.fromTo(li, { y: dy }, { y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform' });
    });
  };
  const tops = (list) => new Map($$('.gk-cl__item', list).map((li) => [li, li.getBoundingClientRect().top - (+g.getProperty(li, 'y') || 0)]));

  /* ---------- editing ---------- */
  const startEdit = (li) => {
    const x = byId(li.dataset.id); if (!x || !can('edit') || li.querySelector('.gk-cl__edit')) return;
    const box = li.querySelector('.gk-cl__text');
    box.hidden = true;
    const inp = document.createElement('input');
    inp.className = 'gk-cl__edit'; inp.value = x.text; inp.setAttribute('aria-label', W.edit);
    box.after(inp);
    inp.focus(); inp.select();
    let closed = false;
    const finish = (keep) => {
      if (closed) return; closed = true;
      const t = inp.value.trim();
      inp.remove(); box.hidden = false;
      if (keep && t && t !== x.text) {
        x.text = t;
        box.firstElementChild.textContent = t;
        li.querySelector('.gk-cl__check').setAttribute('aria-label', t);
        li.querySelector('.gk-cl__del')?.setAttribute('aria-label', `${W.remove}: ${t}`);
        if (!RM()) g.fromTo(box, { backgroundColor: 'color-mix(in srgb, var(--gk-accent) 18%, transparent)' }, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.8, ease: 'power2.out', clearProps: 'backgroundColor' });
        o.onChange?.(out(), api);
      }
      if (root.contains(box)) box.focus();
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
    });
    inp.addEventListener('blur', () => finish(true));
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  el.addEventListener('click', (e) => {
    const t = e.target;
    const chk = t.closest('.gk-cl__check');
    if (chk && !o.readOnly) { const li = chk.closest('.gk-cl__item'); M.pop(chk); toggle(li.dataset.id); return; }
    const del = t.closest('.gk-cl__del');
    if (del) {
      const li = del.closest('.gk-cl__item'), list = li.parentElement, sibs = $$('.gk-cl__item[data-id]', list), i = sibs.indexOf(li);
      const next = sibs[i + 1] || sibs[i - 1];
      remove(li.dataset.id);
      (next?.querySelector('.gk-cl__text[tabindex]') || next?.querySelector('.gk-cl__check') || root.querySelector('.gk-cl__input'))?.focus();
      return;
    }
    const dh = t.closest('.gk-cl__dhead');
    if (dh) {
      openDone = !openDone; dh.setAttribute('aria-expanded', openDone);
      g.killTweensOf(dul);
      if (openDone) { dul.hidden = false; if (!RM()) g.fromTo(dul, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'height,opacity' }); }
      else if (RM()) dul.hidden = true;
      else g.to(dul, { height: 0, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => { dul.hidden = true; g.set(dul, { clearProps: 'height,opacity' }); } });
    }
  }, on);
  el.addEventListener('dblclick', (e) => { const tx = e.target.closest('.gk-cl__text'); if (tx) startEdit(tx.closest('.gk-cl__item')); }, on);
  el.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = e.target.querySelector('.gk-cl__input');
    if (!inp.value.trim()) { M.shake(e.target); return; }
    add(inp.value); inp.value = ''; inp.focus();
  }, on);
  el.addEventListener('keydown', (e) => {
    if (e.target.classList?.contains('gk-cl__edit') || e.target.classList?.contains('gk-cl__input')) return;
    const li = e.target.closest?.('.gk-cl__item'); if (!li) return;
    if ((e.key === 'Enter' || e.key === 'F2') && e.target.classList.contains('gk-cl__text')) { e.preventDefault(); startEdit(li); return; }
    if (e.target.classList.contains('gk-cl__text') && e.key === ' ' && !o.readOnly) { e.preventDefault(); li.querySelector('.gk-cl__check').click(); return; }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && can('sort')) {
      e.preventDefault();
      const list = li.parentElement, sibs = $$('.gk-cl__item[data-id]', list), i = sibs.indexOf(li), j = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (j < 0 || j >= sibs.length) { M.shake(li); return; }
      const rects = tops(list), focus = document.activeElement;
      if (j < i) list.insertBefore(li, sibs[j]); else list.insertBefore(li, sibs[j].nextSibling);
      focus?.focus?.();
      flip(list, rects);
      readOrder(list);
      const x = byId(li.dataset.id);
      say(W.moved(x.text, j + 1, sibs.length));
      o.onChange?.(out(), api);
    }
  }, on);

  /* dragging by the handle */
  el.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.gk-cl__grip'); if (!grip || e.button > 0 || !can('sort')) return;
    e.preventDefault();
    const li = grip.closest('.gk-cl__item'), list = li.parentElement;
    drag = { li, list, pid: e.pointerId, y0: e.clientY, live: false };
  }, on);
  addEventListener('pointermove', (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    const { li, list } = st;
    if (!st.live) {
      if (Math.abs(e.clientY - st.y0) < 3) return;
      st.live = true; st.grab = st.y0 - li.getBoundingClientRect().top;
      li.classList.add('gk-is-drag'); root.classList.add('gk-is-sorting');
      try { li.setPointerCapture(st.pid); } catch { /* fine */ }
      if (!RM()) g.to(li, { scale: 1.02, duration: 0.18, ease: 'power2.out' });
    }
    e.preventDefault();
    const lr = list.getBoundingClientRect();
    const want = e.clientY - lr.top - st.grab;                     // where the top of the item should be, in the list
    const mid = want + li.offsetHeight / 2;
    const sibs = $$('.gk-cl__item[data-id]', list).filter((x) => x !== li);
    let k = sibs.findIndex((s) => mid < s.offsetTop + s.offsetHeight / 2);
    if (k < 0) k = sibs.length;
    const cur = $$('.gk-cl__item[data-id]', list).indexOf(li);
    if (k !== cur) {
      const rects = tops(list);
      list.insertBefore(li, sibs[k] || null);
      flip(list, rects, li);
    }
    g.set(li, { y: Math.max(-li.offsetTop - 6, Math.min(list.offsetHeight - li.offsetTop - li.offsetHeight + 6, want - li.offsetTop)) });
  }, on);
  const up = (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    drag = null;
    if (!st.live) return;
    const { li, list } = st;
    li.classList.remove('gk-is-drag'); root.classList.remove('gk-is-sorting');
    if (RM()) g.set(li, { clearProps: 'transform' });
    else g.to(li, { y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.8)', clearProps: 'transform' });
    const before = items.map((x) => x.id).join();
    readOrder(list);
    if (items.map((x) => x.id).join() !== before) {
      const sibs = $$('.gk-cl__item[data-id]', list), x = byId(li.dataset.id);
      say(W.moved(x.text, sibs.indexOf(li) + 1, sibs.length));
      o.onChange?.(out(), api);
    }
  };
  addEventListener('pointerup', up, on);
  addEventListener('pointercancel', up, on);

  const api = {
    get el() { return root; },
    get items() { return out(); },
    add,
    /** New items. When the ids are the same and in the same order, ticks and words update in place (with motion). */
    set(list) {
      const next = (list || []).map(clean);
      const same = next.length === items.length && next.every((x, i) => x.id === items[i].id);
      if (!same) { items = next; build(); return api; }
      next.forEach((x, i) => {
        const cur = items[i];
        if (cur.text !== x.text) { cur.text = x.text; const li = liOf(x.id); if (li) { li.querySelector('.gk-cl__words').textContent = x.text; li.querySelector('.gk-cl__check').setAttribute('aria-label', x.text); } }
        if (cur.done !== x.done) {
          cur.done = x.done; const li = liOf(x.id);
          if (li) { li.classList.toggle('gk-is-done', x.done); li.querySelector('.gk-cl__check').setAttribute('aria-checked', x.done); strike(li, x.done, true); if (o.hideDone) relocate(li, x.done ? dul : ul, true, x.done ? 0.45 : 0); }
        }
      });
      progress(true);
      return api;
    },
    toggle: (id, done) => { toggle(id, done); return api; },
    remove: (id) => { remove(id); return api; },
    /** Change options (title, hideDone, add, edit, remove, sort, readOnly, celebrate, words) and redraw. */
    update(next = {}) {
      o = { ...o, ...given(next) }; W = { ...WORDS, ...o.words };
      if (next.items) items = next.items.map(clean);
      build();
      return api;
    },
    destroy() { ac.abort(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  build();
  if (!RM()) g.fromTo(bar.firstElementChild, { scaleX: 0 }, { scaleX: items.length ? items.filter((x) => x.done).length / items.length : 0, duration: 0.8, ease: 'expo.out' });
  return api;
};
