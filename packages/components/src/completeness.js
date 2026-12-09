/* Completeness card: "Your profile is 60% complete". A ring fills to the share that is done and its
   number counts along; under it a short list of the things that make up the whole, each worth a
   weight. Things already done are ticked and softly struck through; things still missing are buttons
   that call onPick(item), so your app can open the right form. A hint on top points to the next best
   thing to do (the missing one worth the most: "Add a photo: +20%").
   When a thing gets done the tick pops in, a line draws through its name, the ring fills up and the
   hint moves on to the next one. At 100% the ring turns green with a soft glow and a little burst of
   confetti, then the card folds down to a compact "Complete" badge (you can open it again).
   The ring is a role="progressbar"; changes are announced politely. Reduced motion: no confetti or
   springing, the ring and number just show the new value. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, ring } from './core.js';
import { fill, takeOver, own } from './util.js';

const WORDS = localized('completeness', {
  title: 'Your profile', pct: '{p}% complete', next: '{label}: +{p}%', gain: '+{p}%',
  done: 'Done', todo: 'To do', complete: 'Profile complete', allDone: 'Everything is filled in',
  show: 'Show details', hide: 'Hide details',
});
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5.5 12.5 4 4 9-9.5"/></svg>';

/**
 * const cp = completeness(el, {
 *   items: [                                     // the value
 *     { id: 'phone', label: 'Verify your phone', weight: 20, done: true },
 *     { id: 'photo', label: 'Add a photo', weight: 30, sub: 'A clear face helps owners trust you' },
 *     { id: 'id', label: 'Upload your ID', weight: 50 },
 *   ],                                           // weights are shares of the total (they need not add up to 100)
 *   title: '',                 // the heading (default words.title)
 *   size: 64,                  // ring size in px
 *   hint: true,                // the "next best thing" line
 *   celebrate: true,           // glow + confetti at 100%
 *   fold: true,                // at 100% fold to a compact "Complete" badge (it can be opened again)
 *   foldDelay: 1.4,            // seconds after reaching 100% before it folds
 *   words: { title, pct, next, gain, done, todo, complete, allDone, show, hide },  // {p} {label}, or functions
 *   onPick(item, cp),          // a missing thing (or the hint) was pressed: open the right form
 *   onChange(items),           // after complete(id)
 *   onComplete(cp),            // reached 100%
 * })
 * cp.value (items) · cp.percent · cp.set(items, { animate }) · cp.setItems(items) · cp.complete(id) · cp.fold(on?) · cp.update(opts)
 * cp.el · cp.destroy()
 */
export const completeness = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], title: '', size: 64, hint: true, celebrate: true, fold: true, foldDelay: 1.4, words: null, onPick: null, onChange: null, onComplete: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let items = [], pct = 0, folded = false, root, ringEl, fg, numEl, pctEl, titleEl, hintEl, list, body, toggle, live;
  let st = { p: 0 }, foldTimer = 0, party = null, dead = false;
  let ac = new AbortController();

  const copy = (arr) => (arr || []).map((it) => ({ ...it, done: !!it.done }));
  const sum = (arr) => arr.reduce((s, it) => s + Math.max(0, +it.weight || 0), 0);
  const share = (it) => { const t = sum(items); return t ? Math.round(((Math.max(0, +it.weight || 0)) / t) * 100) : 0; };
  const percentOf = (arr) => {
    const t = sum(arr); if (!arr.length) return 0;
    if (arr.every((it) => it.done)) return 100;
    return t ? Math.min(99, Math.round((sum(arr.filter((it) => it.done)) / t) * 100)) : 0;
  };
  const best = () => items.filter((it) => !it.done).reduce((b, it) => (!b || (+it.weight || 0) > (+b.weight || 0) ? it : b), null);
  const len = () => +fg.getAttribute('data-len');

  /* ---------- markup ---------- */
  const rowInner = (it) => {
    const tag = it.done ? 'div' : 'button';
    return `<${tag}${it.done ? '' : ' type="button"'} class="gk-cpl__go" data-id="${esc(it.id)}">`
      + `<span class="gk-cpl__check" aria-hidden="true">${TICK}</span>`
      + `<span class="gk-cpl__text"><span class="gk-cpl__lab"><span class="gk-cpl__sr">${esc(it.done ? W.done : W.todo)}: </span>${esc(it.label ?? it.id)}</span>`
      + (it.sub && !it.done ? `<small class="gk-cpl__sub">${esc(it.sub)}</small>` : '') + '</span>'
      + `<span class="gk-cpl__w">${esc(fill(W.gain, { p: share(it) }))}</span>`
      + (it.done ? '' : `<span class="gk-cpl__arrow" aria-hidden="true">${icon('chevR')}</span>`)
      + `</${tag}>`;
  };
  const build = () => {
    const size = Math.max(36, +o.size || 64), stroke = Math.max(4, Math.round(size / 11));
    el.innerHTML = `<section class="gk-cpl"${styleAttr(`--gk-cpl-ring:${size}px`)}>`
      + '<div class="gk-cpl__head">'
      + `<span class="gk-cpl__ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="">`
      + `<span class="gk-cpl__glow" aria-hidden="true"></span>${ring(0, size, stroke, `<span class="gk-cpl__num">0</span><small>%</small><span class="gk-cpl__done">${TICK}</span>`)}</span>`
      + `<span class="gk-cpl__intro"><b class="gk-cpl__title"></b><small class="gk-cpl__pct"></small></span>`
      + `<button type="button" class="gk-cpl__toggle" aria-expanded="true" hidden>${icon('down')}<span class="gk-cpl__sr"></span></button>`
      + '</div>'
      + '<div class="gk-cpl__body">'
      + (o.hint ? `<button type="button" class="gk-cpl__hint">${icon('sparkle')}<span class="gk-cpl__hinttext"></span>${icon('arrowR')}</button>` : '')
      + `<ul class="gk-cpl__list">${items.map((it) => `<li class="gk-cpl__row${it.done ? ' gk-is-done' : ''}" data-id="${esc(it.id)}">${rowInner(it)}</li>`).join('')}</ul>`
      + '</div><span class="gk-cpl__sr" aria-live="polite"></span></section>';
    root = el.firstElementChild;
    ringEl = root.querySelector('.gk-cpl__ring'); fg = root.querySelector('.gk-ring__fg');
    numEl = root.querySelector('.gk-cpl__num'); pctEl = root.querySelector('.gk-cpl__pct'); titleEl = root.querySelector('.gk-cpl__title');
    hintEl = root.querySelector('.gk-cpl__hint'); list = root.querySelector('.gk-cpl__list'); body = root.querySelector('.gk-cpl__body');
    toggle = root.querySelector('.gk-cpl__toggle'); live = root.lastElementChild;
    folded = false;
  };
  const wire = () => {
    const sig = { signal: ac.signal };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button.gk-cpl__go'); if (!b) return;
      const it = items.find((x) => String(x.id) === b.dataset.id); if (it && !it.done) o.onPick?.({ ...it }, api);
    }, sig);
    hintEl?.addEventListener('click', () => { const it = best(); if (it) o.onPick?.({ ...it }, api); }, sig);
    toggle.addEventListener('click', () => api.fold(!folded), sig);
  };

  /* ---------- drawing ---------- */
  const drawRing = (p) => {
    fg.setAttribute('stroke-dashoffset', String(len() * (1 - p / 100)));
    numEl.textContent = String(Math.round(p));
  };
  const words = () => {
    const full = pct >= 100;
    titleEl.textContent = full ? W.complete : (o.title || W.title);
    pctEl.textContent = full ? W.allDone : fill(W.pct, { p: pct });
    ringEl.setAttribute('aria-valuenow', String(pct));
    ringEl.setAttribute('aria-label', o.title || W.title);
    ringEl.setAttribute('aria-valuetext', fill(W.pct, { p: pct }));
    toggle.querySelector('.gk-cpl__sr').textContent = folded ? W.show : W.hide;
  };
  const hintText = (animate) => {
    if (!hintEl) return;
    const it = best(), t = hintEl.querySelector('.gk-cpl__hinttext');
    const text = it ? fill(W.next, { label: it.label ?? it.id, p: share(it) }) : '';
    hintEl.hidden = !it;
    if (t.textContent === text) return;
    g.killTweensOf(t);
    if (!animate || RM() || !t.textContent) { t.textContent = text; return; }
    g.timeline().to(t, { y: -8, opacity: 0, duration: 0.16, ease: 'power2.in' })
      .add(() => { t.textContent = text; })
      .fromTo(t, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'all' });
  };
  /* one row changes state */
  const flip = (it, animate) => {
    const li = list.querySelector(`li[data-id="${CSS.escape(String(it.id))}"]`); if (!li) return;
    const hadFocus = li.contains(document.activeElement);
    li.classList.toggle('gk-is-done', it.done);
    li.innerHTML = rowInner(it);
    if (hadFocus) {
      const nextBtn = list.querySelector('button.gk-cpl__go') || (hintEl && !hintEl.hidden ? hintEl : null);
      (nextBtn || ringEl).focus?.({ preventScroll: true });
    }
    if (!animate || RM()) return;
    const check = li.querySelector('.gk-cpl__check');
    if (it.done) {
      // the strike-through fades in (a CSS animation, so it follows the words onto a second line)
      li.classList.remove('gk-is-new'); void li.offsetWidth; li.classList.add('gk-is-new');
      g.fromTo(check, { scale: 0.4 }, { scale: 1, duration: 0.45, ease: 'back.out(2.8)', clearProps: 'transform' });
      g.fromTo(li, { backgroundColor: 'var(--gk-good-soft)' }, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.8, ease: 'power1.out', clearProps: 'backgroundColor' });
    } else g.fromTo(li.firstElementChild, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out', clearProps: 'all' });
  };
  const toPct = (p, animate) => {
    g.killTweensOf(st);
    if (!animate || RM() || Math.round(st.p) === p) { st.p = p; drawRing(p); return; }
    g.to(st, { p, duration: 0.6, ease: 'power3.out', onUpdate: () => drawRing(st.p), onComplete: () => drawRing(p) });
  };
  const cheer = () => {
    if (RM()) return;
    g.fromTo(root.querySelector('.gk-cpl__done'), { scale: 0.3, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.6)', clearProps: 'transform' });
    if (!o.celebrate) return;
    const glow = root.querySelector('.gk-cpl__glow');
    g.fromTo(glow, { scale: 0.85, opacity: 0.8 }, { scale: 1.45, opacity: 0, duration: 0.9, ease: 'power2.out' });
    g.fromTo(root.querySelector('.gk-ring'), { scale: 1 }, { keyframes: { scale: [1, 1.08, 1] }, duration: 0.5, ease: 'power1.inOut', clearProps: 'transform' });
    party = M.confetti?.(ringEl, { count: 70, spread: 80, velocity: 0.7, duration: 2.2 });
  };
  /* fold to (or open from) the compact badge */
  const doFold = (on, animate = true) => {
    if (on === folded) return;
    folded = on;
    root.classList.toggle('gk-is-folded', on);
    toggle.setAttribute('aria-expanded', String(!on));
    words();
    g.killTweensOf([body, root]);
    const ringBox = root.querySelector('.gk-ring');
    const size = Math.max(36, +o.size || 64), small = Math.round(size * 0.6);
    if (!animate || RM()) {
      body.hidden = on; g.set(body, { clearProps: 'height,opacity' });
      g.set(ringBox, { width: on ? small : size, height: on ? small : size });
      return;
    }
    if (on) {
      g.to(body, { height: 0, opacity: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { body.hidden = true; g.set(body, { clearProps: 'height,opacity' }); } });
      g.to(ringBox, { width: small, height: small, duration: 0.4, ease: 'power3.inOut' });
    } else {
      body.hidden = false;
      g.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity' });
      g.to(ringBox, { width: size, height: size, duration: 0.4, ease: 'power3.out' });
    }
  };
  /* draw a new set of items; `from` is the old set (to see what changed) */
  const apply = (next, animate) => {
    const before = new Map(items.map((it) => [String(it.id), it]));
    const sameIds = next.length === items.length && next.every((it) => before.has(String(it.id)));
    const was = pct;
    items = next;
    pct = percentOf(items);
    if (!sameIds) { stopTimers(); ac.abort(); ac = new AbortController(); build(); wire(); st.p = 0; drawRing(0); animate = animate && !RM(); }
    else items.forEach((it) => { const b = before.get(String(it.id)); if (b.done !== it.done || b.label !== it.label || b.weight !== it.weight || b.sub !== it.sub) flip(it, animate && b.done !== it.done); });
    root.classList.toggle('gk-is-complete', pct >= 100);
    words(); hintText(animate); toPct(pct, animate);
    if (pct !== was) live.textContent = pct >= 100 ? W.complete : fill(W.pct, { p: pct });
    if (pct < 100) { clearTimeout(foldTimer); if (folded) doFold(false, animate); toggle.hidden = true; }
    else {
      toggle.hidden = !o.fold;
      if (was < 100 && sameIds) {
        if (animate && !RM()) { g.set(root.querySelector('.gk-cpl__done'), { scale: 0 }); setTimeout(() => { if (!dead) cheer(); }, 450); }
        o.onComplete?.(api);
        if (o.fold) { clearTimeout(foldTimer); foldTimer = setTimeout(() => { if (!dead && pct >= 100) doFold(true, true); }, animate ? o.foldDelay * 1000 + 450 : 0); }
      } else if (o.fold && !folded) doFold(true, false);
    }
  };
  const stopTimers = () => { clearTimeout(foldTimer); party?.stop?.(); party = null; };

  const api = {
    get el() { return root; },
    get value() { return copy(items); },
    get percent() { return pct; },
    get folded() { return folded; },
    /** New items (done flags, labels, weights). Rows that changed animate. */
    set(next, { animate = true } = {}) { apply(copy(next), animate); return api; },
    setItems(next, x) { return api.set(next, x); },
    /** Mark one thing done (animates, calls onChange). */
    complete(id) {
      const it = items.find((x) => String(x.id) === String(id));
      if (!it || it.done) return api;
      apply(items.map((x) => (x === it ? { ...x, done: true } : { ...x })), true);
      o.onChange?.(copy(items));
      return api;
    },
    /** Fold to the badge (true) or open it (false); only when complete. */
    fold(on = true) { if (pct >= 100 || !on) doFold(!!on, true); return api; },
    update(next = {}) {
      Object.assign(o, next);
      W = { ...WORDS, ...o.words };
      if (['size', 'hint', 'words', 'title'].some((k) => k in next)) {
        stopTimers(); ac.abort(); ac = new AbortController();
        build(); wire(); st.p = pct; drawRing(pct);
        root.classList.toggle('gk-is-complete', pct >= 100);
        words(); hintText(false); toggle.hidden = !(pct >= 100 && o.fold);
        if (pct >= 100 && o.fold) doFold(true, false);
      }
      if ('items' in next) api.set(next.items);
      else if ('fold' in next && pct >= 100) { toggle.hidden = !o.fold; doFold(!!o.fold, true); }
      return api;
    },
    destroy() {
      dead = true; stopTimers(); ac.abort();
      g.killTweensOf([st, body, root, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };

  items = copy(o.items);
  pct = percentOf(items);
  build(); wire();
  root.classList.toggle('gk-is-complete', pct >= 100);
  words(); hintText(false);
  toggle.hidden = !(pct >= 100 && o.fold);
  if (pct >= 100 && o.fold) doFold(true, false);
  if (RM()) { st.p = pct; drawRing(pct); }
  else { drawRing(0); toPct(pct, true); g.from(list.children, { opacity: 0, y: 6, duration: 0.35, stagger: 0.04, delay: 0.1, ease: 'power2.out', clearProps: 'all' }); }
  return own(el, api);
};
