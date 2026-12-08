/* Status tracker: where something is on its way through a few stages, like a parcel tracker
   (Booked → Picked up → In use → Returned, Ordered → Packed → Shipped → Delivered…).
   Stages that are behind it are ticked, the current one has a softly breathing dot, and a line fills
   up to it. When it moves on, the line fills along and the dot travels down it to the next stage,
   ticking off each stage it passes. A stage can carry a time, a second line, an "expected by" time
   and a warning (late) or a problem with a short note, drawn in the warn / bad colour.
   It lies in a row on wide boxes and stands up as a list on narrow ones (it measures itself, so it
   works inside cards and side panels too), or you fix the direction. For screen readers it is an
   ordered list: the current stage has aria-current="step", every stage says whether it is done,
   and a move to a new stage is announced. With reduced motion the stages just change. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  label: 'Progress', done: 'Done', now: 'Current', todo: 'Not yet', warn: 'Late', bad: 'Problem',
  expected: 'Expected by {time}', moved: 'Now: {label}',
};
const say = (w, v = {}) => (typeof w === 'function' ? w(v) : String(w ?? '').replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m)));
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5.5 12.5 4 4 9-9.5"/></svg>';
const BANG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 6.5v7M12 17.5h.01"/></svg>';

/**
 * const tr = tracker(el, {
 *   stages: [                                   // in order
 *     { id: 'booked', label: 'Booked', time: 'Mon 10:00', sub: 'Order #1042' },
 *     { id: 'out', label: 'Picked up', time: 'Tue 09:12', flag: 'warn', note: '12 min late' },
 *     { id: 'use', label: 'In use', expected: 'Fri 18:00' },   // expected: shown until the stage is done
 *     { id: 'back', label: 'Returned' },
 *   ],
 *   value: 'out',          // the current stage id (default: the first)
 *   finish: true,          // the last stage, once reached, is drawn as done (ticked), not as "in progress"
 *   direction: 'auto',     // 'auto' (row when there is room, list when narrow) | 'horizontal' | 'vertical'
 *   minStage: 120,         // auto: px each stage needs to stay in a row
 *   size: '',              // '' | 'sm'
 *   words: { label, done, now, todo, warn, bad, expected, moved },   // strings with {time} / {label}, or functions
 *   onChange(id, stage),   // after next() / prev() (set() is quiet unless you pass { silent: false })
 * })
 * tr.value · tr.index · tr.stage · tr.set(id, { animate, silent }) · tr.next() · tr.prev()
 * tr.update({ stages, value, … }) · tr.el · tr.destroy()
 * flag on a stage: 'warn' (late, amber) | 'bad' (problem, red); note: the short line that explains it.
 */
export const tracker = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { stages: [], value: null, finish: true, direction: 'auto', minStage: 120, size: '', words: null, onChange: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let idx = 0, root, list, rail, fill, mover, live, items = [], vertical = false, tl = null, ro = null, raf = 0, dead = false;

  const find = (id) => o.stages.findIndex((s) => String(s.id) === String(id));
  const isEnd = (i) => o.finish && i === o.stages.length - 1;
  const stateOf = (i) => (i < idx || (i === idx && isEnd(i)) ? 'done' : i === idx ? 'now' : 'todo');

  const stageHTML = (s, i) => {
    const flag = s.flag === 'warn' || s.flag === 'bad' ? s.flag : '';
    return `<li class="gk-trk__stage${flag ? ` gk-is-${flag}` : ''}" data-i="${i}">`
      + `<span class="gk-trk__dot" aria-hidden="true"><span class="gk-trk__tick">${flag ? BANG : CHECK}</span></span>`
      + '<span class="gk-trk__text">'
      + `<span class="gk-trk__sr"></span><b class="gk-trk__label">${esc(s.label ?? s.id)}</b>`
      + (s.time ? `<small class="gk-trk__time">${esc(s.time)}</small>` : '')
      + (s.sub ? `<small class="gk-trk__sub">${esc(s.sub)}</small>` : '')
      + (s.expected ? `<small class="gk-trk__exp">${esc(say(W.expected, { time: s.expected }))}</small>` : '')
      + (s.note ? `<small class="gk-trk__note">${flag ? `<span class="gk-trk__sr">${esc(W[flag])}: </span>` : ''}${esc(s.note)}</small>` : '')
      + '</span></li>';
  };

  const build = () => {
    el.innerHTML = `<div class="gk-trk${o.size ? ` gk-trk--${esc(o.size)}` : ''}">`
      + '<div class="gk-trk__rail" aria-hidden="true"><i class="gk-trk__fill"></i></div>'
      + '<span class="gk-trk__mover" aria-hidden="true"></span>'
      + `<ol class="gk-trk__list" aria-label="${esc(W.label)}">${o.stages.map(stageHTML).join('')}</ol>`
      + '<span class="gk-trk__sr" aria-live="polite"></span></div>';
    root = el.firstElementChild;
    list = root.querySelector('.gk-trk__list');
    rail = root.querySelector('.gk-trk__rail'); fill = rail.firstElementChild;
    mover = root.querySelector('.gk-trk__mover'); live = root.lastElementChild;
    items = [...list.children];
  };

  /* classes + screen-reader words for every stage */
  const mark = (i, state) => {
    const li = items[i]; if (!li) return;
    li.classList.toggle('gk-is-done', state === 'done');
    li.classList.toggle('gk-is-now', state === 'now');
    if (state === 'now' || (state === 'done' && i === idx)) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    li.querySelector('.gk-trk__sr').textContent = `${W[state]}: `;
    const exp = li.querySelector('.gk-trk__exp'); if (exp) exp.hidden = state === 'done';
  };
  const markAll = () => items.forEach((_, i) => mark(i, stateOf(i)));
  const tone = () => {
    const f = o.stages[idx]?.flag;
    root.classList.toggle('gk-is-warn', f === 'warn'); root.classList.toggle('gk-is-bad', f === 'bad');
    root.classList.toggle('gk-is-finished', isEnd(idx));
  };

  /* geometry: the centre of each dot, relative to the root */
  const centres = () => {
    const r = root.getBoundingClientRect();
    return items.map((li) => { const d = li.firstElementChild.getBoundingClientRect(); return { x: d.left - r.left + d.width / 2, y: d.top - r.top + d.height / 2 }; });
  };
  let C = [];
  const fracAt = (i) => {
    if (C.length < 2) return 0;
    const a = C[0], z = C[C.length - 1], p = C[Math.max(0, Math.min(C.length - 1, i))];
    return vertical ? (z.y - a.y ? (p.y - a.y) / (z.y - a.y) : 0) : (z.x - a.x ? (p.x - a.x) / (z.x - a.x) : 0);
  };
  const place = () => {
    if (!root || !items.length) return;
    C = centres();
    const a = C[0], z = C[C.length - 1];
    if (vertical) g.set(rail, { left: a.x - 1.5, top: a.y, width: 3, height: Math.max(0, z.y - a.y) });
    else g.set(rail, { left: a.x, top: a.y - 1.5, height: 3, width: Math.max(0, z.x - a.x) });
    rail.hidden = C.length < 2;
    g.set(fill, vertical ? { scaleX: 1, scaleY: fracAt(idx) } : { scaleY: 1, scaleX: fracAt(idx) });
    g.set(mover, { x: C[idx].x, y: C[idx].y, xPercent: -50, yPercent: -50 });
  };
  const orient = () => {
    const want = o.direction === 'vertical' || (o.direction !== 'horizontal' && (el.clientWidth || 9999) < o.stages.length * o.minStage);
    if (want !== vertical || !root.classList.contains(want ? 'gk-trk--v' : 'gk-trk--h')) {
      vertical = want;
      root.classList.toggle('gk-trk--v', vertical); root.classList.toggle('gk-trk--h', !vertical);
    }
  };
  const settle = () => { if (dead || !root) return; tl?.progress(1); orient(); place(); };

  /* move to stage n: the fill grows (or shrinks) along the line and the dot travels with it,
     ticking (or unticking) each stage on the way */
  const go = (n, animate = true) => {
    const from = idx;
    tl?.progress(1); tl?.kill(); tl = null;
    idx = n;
    tone();
    if (!animate || RM() || from === n || !C.length) { markAll(); place(); return; }
    C = centres();
    const steps = Math.abs(n - from), dur = Math.min(0.9, 0.38 + steps * 0.12), dir = n > from ? 1 : -1;
    // the stage it leaves stops being "now" at once; stages on the way change as the dot passes them
    if (dir > 0) mark(from, 'done'); else mark(from, 'todo');
    tl = g.timeline({ onComplete: () => { tl = null; } });
    tl.to(fill, vertical ? { scaleY: fracAt(n), duration: dur, ease: 'power2.inOut' } : { scaleX: fracAt(n), duration: dur, ease: 'power2.inOut' }, 0)
      .to(mover, { x: C[n].x, y: C[n].y, duration: dur, ease: 'power2.inOut' }, 0)
      .fromTo(mover, { scale: 1 }, { keyframes: { scale: [1, 0.7, 1] }, duration: dur, ease: 'none' }, 0);
    for (let k = from + dir; dir > 0 ? k < n : k > n; k += dir) {
      const at = (dur * Math.abs(k - from)) / steps;
      tl.call(() => mark(k, dir > 0 ? 'done' : 'todo'), null, at);
      if (dir > 0) tl.fromTo(items[k].querySelector('.gk-trk__tick'), { scale: 0.3 }, { scale: 1, duration: 0.35, ease: 'back.out(2.6)', clearProps: 'transform' }, at);
    }
    tl.call(() => mark(n, stateOf(n)), null, dur * 0.9)
      .fromTo(items[n].firstElementChild, { scale: 0.6 }, { scale: 1, duration: 0.45, ease: 'back.out(2.4)', clearProps: 'transform' }, dur * 0.9);
    if (isEnd(n)) tl.fromTo(items[n].querySelector('.gk-trk__tick'), { scale: 0.2 }, { scale: 1, duration: 0.4, ease: 'back.out(2.8)', clearProps: 'transform' }, dur * 0.95);
  };
  const announce = () => { live.textContent = say(W.moved, { label: o.stages[idx]?.label ?? '' }); };

  const api = {
    get el() { return root; },
    get value() { return o.stages[idx]?.id ?? null; },
    get index() { return idx; },
    get stage() { return o.stages[idx] ?? null; },
    /** Move to the stage with this id (animated). Quiet unless { silent: false }. */
    set(id, { animate = true, silent = true } = {}) {
      const n = find(id);
      if (n < 0 || n === idx) return api;
      go(n, animate); announce();
      if (!silent) o.onChange?.(api.value, api.stage);
      return api;
    },
    next() { return idx < o.stages.length - 1 ? api.set(o.stages[idx + 1].id, { silent: false }) : api; },
    prev() { return idx > 0 ? api.set(o.stages[idx - 1].id, { silent: false }) : api; },
    /** New options in place (new stages, times, flags, words…). A new value moves there with the animation. */
    update(next = {}) {
      const wasId = api.value;
      Object.assign(o, next);
      W = { ...WORDS, ...o.words };
      const rebuild = 'stages' in next || 'words' in next || 'size' in next;
      if (rebuild) {
        tl?.kill(); tl = null;
        const keep = find(wasId);
        idx = keep >= 0 ? keep : 0;
        build(); orient(); tone(); markAll(); place();
      } else if ('direction' in next || 'minStage' in next || 'finish' in next) { tone(); markAll(); orient(); place(); }
      if ('value' in next && next.value != null && find(next.value) !== idx) api.set(next.value);
      return api;
    },
    destroy() {
      dead = true;
      tl?.kill(); ro?.disconnect(); cancelAnimationFrame(raf);
      g.killTweensOf([fill, mover, ...items.map((li) => li.firstElementChild), ...items.map((li) => li.querySelector('.gk-trk__tick'))]);
      el.innerHTML = '';
    },
  };

  build();
  idx = Math.max(0, o.value != null ? find(o.value) : 0);
  orient(); tone(); markAll(); place();
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(settle); });
    ro.observe(el);
  }
  // fonts arriving late change the text height (vertical spacing): measure once more when they are in
  document.fonts?.ready?.then(() => { if (!dead) settle(); });
  return api;
};
