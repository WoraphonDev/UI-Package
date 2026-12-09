/* Pagination: page numbers (or “Page 3 of 24”) with previous / next arrows, an optional
   “21–30 of 240” line and a page-size list.
   How it moves: the highlight on the current page stretches from number to number (the same
   motion as the sidebar pill). When the window of numbers shifts (the “…” moves), the numbers
   that stay glide to their new place, new ones slide in from the side you are heading to and the
   ones that leave slide out the other way. The info line and “Page 3 of 24” roll up or down.
   At narrow widths it turns compact on its own (fewer numbers, smaller buttons). */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { speak, takeOver, own } from './util.js';

const fmt = (n) => Number(n).toLocaleString('en-US');
const WORDS = localized('pagination', {
  label: 'Pagination', prev: 'Previous page', next: 'Next page', perPage: 'Per page', none: 'No results',
  page: (n) => `Page ${n}`,
  pageOf: (n, pages) => `Page ${n} of ${pages}`,
  info: (from, to, total) => `${from}–${to} of ${total}`,
  num: fmt,
});

/** The numbers to show: page numbers and 'gap-l' / 'gap-r' for the “…”. Always the same count once
    there are enough pages, so the bar keeps its width while you move through it. */
export const pageWindow = (pages, page, siblings = 1, boundaries = 1) => {
  const s = Math.max(0, siblings | 0), b = Math.max(0, boundaries | 0);
  const range = (a, z) => (z < a ? [] : Array.from({ length: z - a + 1 }, (_, i) => a + i));
  if (pages <= 2 * b + 2 * s + 3) return range(1, pages);
  const lo = Math.max(Math.min(page - s, pages - b - 2 * s - 1), b + 2);
  const hi = Math.min(Math.max(page + s, b + 2 * s + 2), pages - b - 1);
  return [
    ...range(1, b),
    ...(lo > b + 2 ? ['gap-l'] : [b + 1]),
    ...range(lo, hi),
    ...(hi < pages - b - 1 ? ['gap-r'] : [pages - b]),
    ...range(pages - b + 1, pages),
  ];
};

/**
 * const p = pagination(el, {
 *   total: 240,               // number of items
 *   pageSize: 10, page: 1,
 *   siblings: 1,              // numbers either side of the current one
 *   boundaries: 1,            // numbers always shown at each end
 *   sizes: [10, 20, 50],      // a page-size list (a plain <select class="gk-input">); null for none
 *   info: true,               // “21–30 of 240”
 *   look: 'numbers' | 'simple',   // simple: arrows + “Page 3 of 24”
 *   compact: 'auto',          // true | false | 'auto' (below compactAt px wide: no siblings, smaller buttons)
 *   compactAt: 480,
 *   words: { label, prev, next, perPage, none, page(n), pageOf(n, pages), info(from, to, total), num(n) },
 *   onChange(page, pageSize, p),
 * })
 * p.page · p.pageSize · p.pages · p.total · p.go(n) · p.next() · p.prev() · p.setTotal(n) · p.el · p.destroy()
 */
export const pagination = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { total: 0, pageSize: 10, page: 1, siblings: 1, boundaries: 1, sizes: [10, 20, 50], info: true, look: 'numbers', compact: 'auto', compactAt: 480, words: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const numbers = o.look !== 'simple';
  const sizes = Array.isArray(o.sizes) && o.sizes.length ? [...new Set([...o.sizes, +o.pageSize].map(Number).filter((n) => n > 0))].sort((a, b) => a - b) : null;
  let total = Math.max(0, +o.total || 0), size = Math.max(1, +o.pageSize || 10), page = 1, compact = false;
  const count = () => Math.max(1, Math.ceil(total / size));
  page = Math.min(count(), Math.max(1, Math.round(+o.page || 1)));

  el.innerHTML = `<nav class="gk-pgn gk-pgn--${numbers ? 'numbers' : 'simple'}${!o.info && !sizes ? ' gk-pgn--bare' : ''}" aria-label="${esc(W.label)}">`
    + `${o.info ? '<p class="gk-pgn__info"><span class="gk-pgn__roll"></span></p>' : ''}`
    + `${sizes ? `<div class="gk-pgn__size"><span class="gk-pgn__size-lb" aria-hidden="true">${esc(W.perPage)}</span><span class="gk-pgn__sel"><select class="gk-input gk-input--sm" aria-label="${esc(W.perPage)}">${sizes.map((n) => `<option value="${n}"${n === size ? ' selected' : ''}>${esc(W.num(n))}</option>`).join('')}</select></span></div>` : ''}`
    + '<div class="gk-pgn__bar">'
    + `<button type="button" class="gk-pgn__arrow gk-pgn__prev" aria-label="${esc(W.prev)}">${icon('chevL')}</button>`
    + (numbers ? '<div class="gk-pgn__nums"><span class="gk-pgn__pill" aria-hidden="true"></span><ul class="gk-pgn__list"></ul><span class="gk-pgn__ghosts" aria-hidden="true"></span></div>'
      : '<span class="gk-pgn__of"><span class="gk-pgn__roll"></span></span>')
    + `<button type="button" class="gk-pgn__arrow gk-pgn__next" aria-label="${esc(W.next)}">${icon('chevR')}</button>`
    + '</div><span class="gk-pgn__sr" role="status"></span></nav>';
  const root = el.firstElementChild;
  const $ = (s) => root.querySelector(s);
  const prevB = $('.gk-pgn__prev'), nextB = $('.gk-pgn__next'), nums = $('.gk-pgn__nums'), list = $('.gk-pgn__list'), pill = $('.gk-pgn__pill'), ghosts = $('.gk-pgn__ghosts');
  const infoBox = $('.gk-pgn__info .gk-pgn__roll'), ofBox = $('.gk-pgn__of .gk-pgn__roll'), sel = $('.gk-pgn__size select'), sr = $('.gk-pgn__sr');
  const say = (t) => speak(sr, t);

  /* ---------- text that rolls up (forward) or down (back) ---------- */
  const roll = (box, text, dir, animate) => {
    if (!box) return;
    const old = box.querySelector(':scope > span:not(.gk-is-out)');
    if (old && old.textContent === text) return;
    const nu = document.createElement('span'); nu.textContent = text;
    if (!animate || RM() || !old || !dir) { g.killTweensOf(box.children); box.replaceChildren(nu); return; }
    old.classList.add('gk-is-out'); old.setAttribute('aria-hidden', 'true');
    box.append(nu);
    g.to(old, { yPercent: -80 * dir, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => old.remove() });
    g.fromTo(nu, { yPercent: 80 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, delay: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
  };

  /* ---------- the numbers ---------- */
  const lis = new Map();   // key ('p4', 'gap-l', 'gap-r') → <li>
  const keyOf = (x) => (typeof x === 'number' ? `p${x}` : x);
  const makeLi = (x) => {
    const li = document.createElement('li');
    if (typeof x === 'number') {
      li.className = 'gk-pgn__item';
      li.innerHTML = `<button type="button" class="gk-pgn__num" data-p="${x}" aria-label="${esc(W.page(x))}">${esc(W.num(x))}</button>`;
    } else { li.className = 'gk-pgn__item gk-pgn__gap'; li.setAttribute('aria-hidden', 'true'); li.textContent = '…'; }
    return li;
  };
  const curBtn = () => list?.querySelector('[aria-current="page"]') ?? null;
  const place = (animate) => { if (pill) M.indicator(pill, curBtn(), { animate, radius: 10 }); };

  const renderNums = (animate, dir) => {
    const want = pageWindow(count(), page, compact ? 0 : o.siblings, o.boundaries);
    const keys = want.map(keyOf);
    const anim = animate && !RM() && lis.size > 0;
    const hadFocus = list.contains(document.activeElement);
    const box = list.getBoundingClientRect();
    const before = new Map();
    if (anim) lis.forEach((li, k) => before.set(k, li.getBoundingClientRect().left));
    // the ones leaving: lift them out of the row and let them slide away
    lis.forEach((li, k) => {
      if (keys.includes(k)) return;
      const r = li.getBoundingClientRect();     // where it is on screen now, mid-glide included
      lis.delete(k); g.killTweensOf(li);
      if (!anim) { li.remove(); return; }
      g.set(li, { x: 0, opacity: 1 });
      li.classList.add('gk-is-out'); li.querySelector('button')?.setAttribute('tabindex', '-1');
      li.style.left = `${r.left - box.left + list.offsetLeft}px`; li.style.top = `${r.top - box.top + list.offsetTop}px`;
      ghosts.append(li);
      g.to(li, { x: -dir * 16, opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: () => li.remove() });
    });
    // put the row in order; the ones that stay keep their relative order, so only new ones are inserted
    const fresh = [];
    keys.forEach((k, i) => {
      let li = lis.get(k);
      if (!li) { li = makeLi(want[i]); lis.set(k, li); fresh.push(li); }
      if (list.children[i] !== li) list.insertBefore(li, list.children[i] ?? null);
    });
    lis.forEach((li) => {
      const b = li.querySelector('button'); if (!b) return;
      if (+b.dataset.p === page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (anim) {
      lis.forEach((li, k) => {
        if (!before.has(k)) return;
        g.killTweensOf(li); g.set(li, { x: 0 });
        const dx = before.get(k) - li.getBoundingClientRect().left;
        if (Math.abs(dx) > 0.5) g.fromTo(li, { x: dx }, { x: 0, duration: 0.46, ease: 'power3.out', clearProps: 'transform' });
      });
      if (fresh.length) g.fromTo(fresh, { x: dir * 16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, delay: 0.06, stagger: { each: 0.03, from: dir < 0 ? 'end' : 'start' }, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
    if (hadFocus && !list.contains(document.activeElement)) curBtn()?.focus({ preventScroll: true });
    place(animate);
  };

  /* ---------- paint everything for the current page ---------- */
  const paint = (animate, dir) => {
    const pages = count();
    prevB.setAttribute('aria-disabled', String(page <= 1));
    nextB.setAttribute('aria-disabled', String(page >= pages));
    if (numbers) renderNums(animate, dir);
    else roll(ofBox, W.pageOf(W.num(page), W.num(pages)), dir, animate);
    if (infoBox) {
      const from = total ? (page - 1) * size + 1 : 0, to = Math.min(page * size, total);
      roll(infoBox, total ? W.info(W.num(from), W.num(to), W.num(total)) : W.none, dir, animate);
    }
  };

  const change = (n, { tell = true, focus = false } = {}) => {
    const pages = count(), was = page;
    n = Math.min(pages, Math.max(1, Math.round(+n) || 1));
    if (n === was) return false;
    page = n;
    paint(true, Math.sign(n - was));
    if (focus) curBtn()?.focus({ preventScroll: true });
    say(W.pageOf(W.num(page), W.num(pages)));
    if (tell) o.onChange?.(page, size, api);
    return true;
  };

  /* ---------- events ---------- */
  on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b === prevB || b === nextB) {
      if (b.getAttribute('aria-disabled') === 'true') return;
      change(page + (b === nextB ? 1 : -1));
      if (!RM()) g.fromTo(b.querySelector('svg'), { x: b === nextB ? 3 : -3 }, { x: 0, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' });
    } else if (b.classList.contains('gk-pgn__num')) change(+b.dataset.p);
  });
  on(root, 'keydown', (e) => {
    if (!e.target.closest?.('.gk-pgn__num, .gk-pgn__arrow') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Home') { e.preventDefault(); change(1, { focus: numbers }); }
    else if (e.key === 'End') { e.preventDefault(); change(count(), { focus: numbers }); }
  });
  if (sel) on(sel, 'change', () => {
    const n = Math.max(1, +sel.value || size);
    if (n === size) return;
    const first = (page - 1) * size, was = page;
    size = n; page = Math.min(count(), Math.floor(first / size) + 1);
    paint(true, Math.sign(page - was) || 1);
    say(W.pageOf(W.num(page), W.num(count())));
    o.onChange?.(page, size, api);
  });

  /* compact at narrow widths; keep the highlight glued to its number when the layout moves */
  let raf = 0;
  const fit = () => {
    const c = o.compact === 'auto' ? el.clientWidth > 0 && el.clientWidth < o.compactAt : !!o.compact;
    if (c !== compact) { compact = c; root.classList.toggle('gk-is-compact', c); if (numbers) renderNums(false, 0); }
    else place(false);
  };
  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
  ro.observe(el);
  if (numbers) ro.observe(list);

  compact = o.compact === 'auto' ? el.clientWidth > 0 && el.clientWidth < o.compactAt : !!o.compact;
  root.classList.toggle('gk-is-compact', compact);
  paint(false, 0);
  document.fonts?.ready.then(() => { if (!ac.signal.aborted) place(false); });

  const api = {
    root, el: root,
    get page() { return page; },
    get pageSize() { return size; },
    get pages() { return count(); },
    get total() { return total; },
    go: (n) => change(n),
    next: () => change(page + 1),
    prev: () => change(page - 1),
    setTotal(n) {
      total = Math.max(0, +n || 0);
      const was = page;
      page = Math.min(count(), page);
      paint(true, page < was ? -1 : 0);
      if (page !== was) { say(W.pageOf(W.num(page), W.num(count()))); o.onChange?.(page, size, api); }
      return count();
    },
    destroy() {
      ac.abort(); ro.disconnect(); cancelAnimationFrame(raf);
      g.killTweensOf(root.querySelectorAll('*')); if (pill) g.killTweensOf(pill.__st ?? {});
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
