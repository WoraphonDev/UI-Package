/* Breadcrumbs: the path to the current page (Home › Files › Reports › 2026), each step a link
   back up. A long path folds its middle steps into a “…” button; pressing it opens them in
   place, each step growing in from nothing. At narrow widths more steps fold away on their own.
   How it moves: set(items) treats a new path like a route change — the steps both paths share
   stay put, the steps that are no longer there fade and slide away, and the new steps slide in
   from the right one after another. */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('breadcrumbs', { label: 'Breadcrumb', more: (n) => `Show ${n} more` });
const SEPS = { chevron: () => icon('chevR'), slash: () => '/', dot: () => '<i></i>' };

/**
 * const bc = breadcrumbs(el, {
 *   items: [{ label, href, icon, id }],   // no href → a <button>; the last one is the current page
 *   max: 4,                    // more steps than this → the middle ones fold into “…” (0: only when the row does not fit)
 *   separator: 'chevron' | 'slash' | 'dot',
 *   size: '' | 'sm' | 'lg',
 *   words: { label, more(n) },
 *   onNavigate(item, index, e),   // a click on a step (call e.preventDefault() yourself for links)
 * })
 * bc.items · bc.set(items, { animate }) · bc.setItems(items) · bc.expand() · bc.el · bc.destroy()
 */
export const breadcrumbs = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], max: 4, separator: 'chevron', size: '', words: null, onNavigate: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const sepKind = SEPS[o.separator] ? o.separator : 'chevron';
  const sepHtml = `<span class="gk-bc__sep" aria-hidden="true">${SEPS[sepKind]()}</span>`;
  const maxOf = () => (+o.max > 0 ? Math.max(2, +o.max) : Infinity);

  el.innerHTML = `<nav class="gk-bc gk-bc--${sepKind}${o.size ? ` gk-bc--${esc(o.size)}` : ''}" aria-label="${esc(W.label)}"><ol class="gk-bc__list"></ol></nav>`;
  const root = el.firstElementChild, list = root.firstElementChild;

  const dots = document.createElement('li');
  dots.className = 'gk-bc__item gk-bc__more'; dots.hidden = true;
  dots.innerHTML = `${sepHtml}<button type="button" class="gk-bc__crumb gk-bc__dots" aria-expanded="false">${icon('dots')}</button>`;
  const dotsBtn = dots.lastElementChild;
  let dotsVis = false;

  /* ---------- one step ---------- */
  let crumbs = [];          // { item, key, li, last, vis, sig }
  let open = false, lim = maxOf();
  const keyOf = (it) => (it.id != null ? `#${it.id}` : `${it.href ?? ''}|${it.label ?? ''}`);
  const inner = (it, last) => {
    const body = `${it.icon ? icon(it.icon) : ''}<span class="gk-bc__lb">${esc(it.label ?? '')}</span>`;
    if (last) return `<span class="gk-bc__crumb gk-bc__cur" aria-current="page" tabindex="-1">${body}</span>`;
    return it.href != null ? `<a class="gk-bc__crumb" href="${esc(it.href)}">${body}</a>` : `<button type="button" class="gk-bc__crumb">${body}</button>`;
  };
  const paintCrumb = (c) => {
    const sig = `${c.last}|${c.item.href ?? ''}|${c.item.label ?? ''}|${c.item.icon ?? ''}`;
    if (sig === c.sig) return;
    c.sig = sig;
    c.li.classList.toggle('gk-is-last', c.last);
    c.li.innerHTML = sepHtml + inner(c.item, c.last);
  };
  const make = (it, last) => {
    const li = document.createElement('li');
    li.className = 'gk-bc__item';
    const c = { item: it, key: keyOf(it), li, last, vis: true, sig: '', fresh: true };
    paintCrumb(c);
    return c;
  };

  /* ---------- fold / unfold ---------- */
  const grow = (li, delay = 0) => {
    g.killTweensOf(li); li.hidden = false;
    g.set(li, { clearProps: 'width,opacity,overflow' });
    if (RM()) return;
    const w = li.getBoundingClientRect().width;
    g.set(li, { overflow: 'hidden' });
    g.fromTo(li, { width: 0, opacity: 0 }, { width: w, opacity: 1, duration: 0.42, delay, ease: 'power3.out', clearProps: 'width,opacity,overflow', onComplete: titles });
  };
  const shrink = (li) => {
    g.killTweensOf(li);
    if (RM()) { li.hidden = true; g.set(li, { clearProps: 'width,opacity,overflow' }); return; }
    g.set(li, { overflow: 'hidden' });
    g.to(li, { width: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => { li.hidden = true; g.set(li, { clearProps: 'width,opacity,overflow' }); } });
  };
  const show = (li, vis, animate, delay) => {
    if (!animate) { g.killTweensOf(li); li.hidden = !vis; g.set(li, { clearProps: 'width,opacity,overflow' }); return; }
    if (vis) grow(li, delay); else shrink(li);
  };
  /** Which steps show for the current limit: the first, “…”, then the last ones. */
  const wanted = () => {
    const n = crumbs.length;
    if (open || n <= lim) return crumbs.map(() => true);
    const keep = lim >= 3 ? lim - 2 : 1;
    return crumbs.map((_, i) => (lim >= 3 && i === 0) || i >= n - keep);
  };
  const layout = (animate) => {
    const want = wanted();
    if (crumbs[0] && dots.previousElementSibling !== crumbs[0].li) crumbs[0].li.after(dots);
    let k = 0;
    crumbs.forEach((c, i) => { if (c.vis !== want[i]) { c.vis = want[i]; show(c.li, c.vis, animate, want[i] ? 0.05 * k++ : 0); } });
    const folded = want.filter((v) => !v).length, dv = folded > 0;
    if (dv) dotsBtn.setAttribute('aria-label', W.more(folded));
    dotsBtn.setAttribute('aria-expanded', String(open));
    if (dv !== dotsVis) { dotsVis = dv; show(dots, dv, animate, 0); }
    root.classList.toggle('gk-is-open', open);
  };
  const over = () => list.scrollWidth > list.clientWidth + 1;
  /** Pick the limit: the one asked for, or fewer steps while the row does not fit. */
  const fit = (animate) => {
    const prev = crumbs.map((c) => (c.fresh ? null : c.vis)), prevDots = dotsVis;
    lim = open ? Infinity : maxOf();
    layout(false);
    if (!open && list.clientWidth > 0) {
      for (let guard = 0; guard < 50 && over() && Math.min(lim, crumbs.length) > 2; guard++) { lim = Math.min(lim, crumbs.length) - 1; layout(false); }
    }
    if (animate && !RM()) {
      // put back what was on screen, then animate to the new state
      crumbs.forEach((c, i) => { if (prev[i] !== null && c.vis !== prev[i]) { c.vis = prev[i]; c.li.hidden = !prev[i]; } });
      if (dotsVis !== prevDots) { dotsVis = prevDots; dots.hidden = !prevDots; }
      layout(true);
    }
    crumbs.forEach((c) => { c.fresh = false; });
    titles();
  };
  /** A cut-off label shows the whole text on hover. */
  const titles = () => crumbs.forEach((c) => {
    const lb = c.li.querySelector('.gk-bc__lb'), cr = c.li.querySelector('.gk-bc__crumb'); if (!lb || !cr) return;
    if (c.vis && lb.scrollWidth > lb.clientWidth + 1) cr.title = c.item.label ?? ''; else cr.removeAttribute('title');
  });

  /* ---------- a new path ---------- */
  const set = (items, { animate = true } = {}) => {
    const next = (items || []).filter(Boolean);
    const anim = animate && !RM() && crumbs.length > 0;
    const hadFocus = list.contains(document.activeElement);
    let k = 0;
    while (k < crumbs.length && k < next.length && crumbs[k].key === keyOf(next[k])) k++;
    const gone = crumbs.slice(k), box = list.getBoundingClientRect();
    // steps that leave: measured first, then lifted out of the row so the rest can move
    const at = gone.map((c) => { const r = c.li.getBoundingClientRect(); return [c, r.left - box.left, r.top - box.top]; });
    at.forEach(([c, x, y]) => {
      g.killTweensOf(c.li);
      if (!anim || c.li.hidden) { c.li.remove(); return; }
      g.set(c.li, { x: 0, clearProps: 'width,overflow' });
      c.li.classList.add('gk-is-out'); c.li.setAttribute('aria-hidden', 'true');
      c.li.querySelector('.gk-bc__crumb')?.setAttribute('tabindex', '-1');
      Object.assign(c.li.style, { left: `${x}px`, top: `${y}px` });
      g.to(c.li, { x: 14, opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: () => c.li.remove() });
    });
    const kept = crumbs.slice(0, k);
    kept.forEach((c, i) => { c.item = next[i]; c.last = i === next.length - 1; paintCrumb(c); });
    const fresh = next.slice(k).map((it, i) => make(it, k + i === next.length - 1));
    fresh.forEach((c) => list.append(c.li));
    crumbs = [...kept, ...fresh];
    open = false;
    fit(anim);
    if (anim) {
      const enter = fresh.filter((c) => c.vis).map((c) => c.li);
      if (enter.length) g.fromTo(enter, { x: 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.44, delay: gone.length ? 0.1 : 0, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
    const lost = !list.contains(document.activeElement) || document.activeElement.closest('.gk-is-out');
    if (hadFocus && lost) crumbs[crumbs.length - 1]?.li.querySelector('.gk-bc__crumb')?.focus({ preventScroll: true });
    return true;
  };

  const expand = () => {
    if (open || !dotsVis) return false;
    const was = crumbs.map((c) => c.vis);
    open = true; lim = Infinity;
    layout(true);
    const first = crumbs.find((c, i) => !was[i]);
    first?.li.querySelector('.gk-bc__crumb')?.focus({ preventScroll: true });
    return true;
  };

  /* ---------- events ---------- */
  on(list, 'click', (e) => {
    if (e.target.closest('.gk-bc__dots')) { expand(); return; }
    const cr = e.target.closest('.gk-bc__crumb'); if (!cr || cr.classList.contains('gk-bc__cur')) return;
    const i = crumbs.findIndex((c) => c.li.contains(cr)); if (i < 0) return;
    o.onNavigate?.(crumbs[i].item, i, e);
  });

  let raf = 0, lastW = -1;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { const w = el.clientWidth; if (w === lastW) return; lastW = w; fit(false); });
  });
  ro.observe(el);

  set(o.items, { animate: false });
  document.fonts?.ready.then(() => { if (!ac.signal.aborted) fit(false); });

  const api = {
    root,
    el: root,
    get items() { return crumbs.map((c) => c.item); },
    set, expand,
    setItems: set,
    destroy() {
      ac.abort(); ro.disconnect(); cancelAnimationFrame(raf);
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
