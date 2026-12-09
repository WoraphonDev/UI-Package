/* Book bar: the bar that sticks to the bottom of a phone screen on a listing page, so "Book" is always one tap away.
   - Left: the price ("฿250 / day", an old price struck through when there is a deal) and the dates picked
     ("12–15 Dec · 4 days"), or "Add dates" as a button (onDates) when none are picked yet.
   - Right: the main button ("Book · ฿1,000"). onBook may return a promise: the button spins, then shows a tick,
     or shakes when it failed.
   - Give it `watch` (the booking box higher up the page): the bar rises from the bottom with a soft spring as soon
     as that box scrolls out of sight, and sinks away when it comes back, so the two never show at once.
   - `below: 768`: it only appears on screens narrower than that (0 = on every screen).
   - Changing the price or total rolls the digits; new dates slide in.
   While it shows (and is fixed), the page gets --gk-bookbar-h on <html> with its height, so the app can pad the
   bottom of the page by that much. With reduced motion it appears and goes without moving. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { formatRange } from './daterange.js';
import { face, runBusy } from './busybtn.js';
import { liveLine, money, takeOver, own } from './util.js';

const WORDS = localized('bookBar', {
  label: 'Booking',
  per: (unit) => `/ ${unit}`,
  units: { day: 'day', night: 'night', hour: 'hour', week: 'week', month: 'month' },
  was: (p) => `Was ${p}`,
  addDates: 'Add dates',
  changeDates: (text) => `Change dates, ${text}`,
  book: 'Book',
  bookTotal: (t) => `Book · ${t}`,
  busy: 'Booking…',
  done: 'Booked',
  failed: 'That did not go through. Try again.',
});

/**
 * const bar = bookBar(el, {
 *   price: 250, unit: 'day',        // the price per unit · 'day' | 'night' | 'hour' | 'week' | 'month' | any word
 *   was: null,                      // an old price, shown struck through
 *   dates: null,                    // the picked dates: a ready label ('12–15 Dec · 4 days') or { start, end }
 *                                   //   (written by formatRange from dateRange); null = "Add dates"
 *   count: 'days',                  // for { start, end }: 'days' (12–15 = 4) | 'nights' (12–15 = 3)
 *   total: null,                    // the total, shown in the button ("Book · ฿1,000"); null = just "Book"
 *   note: '',                       // a small line under the price ('Free cancellation')
 *   cta: '',                        // your own button text (instead of words.book / bookTotal)
 *   watch: null,                    // an element or selector: show the bar only while it is out of sight
 *   root: null,                     // the scrolling box that `watch` is in (default: the page)
 *   below: 768,                     // only on screens narrower than this (px); 0 = always
 *   fixed: true,                    // stick to the bottom of the screen; false = sit at the bottom of el's
 *                                   //   positioned parent (handy inside a phone mock-up)
 *   open: undefined,                // without `watch`: true / false shows or hides it; with `watch` it is automatic
 *   format: (n) => n.toLocaleString(), locale: undefined,
 *   words: { label, per(unit), units, was(p), addDates, changeDates(text), book, bookTotal(t), busy, done, failed },
 *   onBook(bar) → anything | Promise (false / reject = failed), onDates(bar), onShow(bar), onHide(bar)
 * })
 * bar.shown · bar.show() · bar.hide() · bar.update({ price, dates, total, … }) · bar.el · bar.destroy()
 */
export const bookBar = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { price: 0, unit: 'day', was: null, dates: null, count: 'days', total: null, note: '', cta: '', watch: null, root: null, below: 768,
    fixed: true, open: undefined, format: null, locale: getLocale(), words: null, onBook: null, onDates: null, onShow: null, onHide: null, ...opts };
  let W = { ...WORDS, ...o.words, units: { ...WORDS.units, ...o.words?.units } };
  let fmt = money(o);
  let shown = false, dead = false, watchOut = false, narrow = true, io = null, mq = null, busy = false, shownTotal = null, shownPrice = null;

  el.innerHTML = `<div class="gk-bkbar" role="region" hidden>`
    + '<div class="gk-bkbar__in">'
    + '<div class="gk-bkbar__info"><div class="gk-bkbar__price"><b class="gk-bkbar__amt"></b><span class="gk-bkbar__per"></span><s class="gk-bkbar__was"></s></div>'
    + '<div class="gk-bkbar__sub"><button type="button" class="gk-bkbar__dates"></button><small class="gk-bkbar__note"></small></div></div>'
    + '<button type="button" class="gk-btn gk-btn--primary gk-bkbar__go"></button>'
    + '</div></div>';
  const root = el.firstElementChild;
  const q = (s) => root.querySelector(s);
  const T = { amt: q('.gk-bkbar__amt'), per: q('.gk-bkbar__per'), was: q('.gk-bkbar__was'), dates: q('.gk-bkbar__dates'), note: q('.gk-bkbar__note'), go: q('.gk-bkbar__go') };
  const say = liveLine(root);

  const datesText = () => {
    if (o.dates == null || o.dates === '') return '';
    if (typeof o.dates === 'string') return o.dates;
    return formatRange(o.dates, { locale: o.locale || getLocale() || 'en-GB', count: o.count });
  };
  const roll = (node, value, prev, animate) => {
    const text = fmt(value);
    if (animate && prev != null && prev !== value && !RM()) M.odometer(node, text, { duration: 0.6, stagger: 0.04 });
    else { M.odometer.clear(node); node.textContent = text; }
  };
  const goFace = () => {
    const t = o.total != null ? fmt(o.total) : null;
    const text = o.cta || (t != null ? W.bookTotal(t) : W.book);
    return `<span>${esc(text)}</span>`;
  };
  const paint = (animate) => {
    root.setAttribute('aria-label', W.label);
    roll(T.amt, o.price, shownPrice, animate); shownPrice = o.price;
    T.per.textContent = W.per(W.units[o.unit] ?? o.unit);
    T.was.hidden = o.was == null; T.was.textContent = o.was == null ? '' : fmt(o.was);
    if (o.was != null) T.was.setAttribute('aria-label', W.was(fmt(o.was))); else T.was.removeAttribute('aria-label');
    const dt = datesText();
    const had = T.dates.textContent;
    T.dates.classList.toggle('gk-is-empty', !dt);
    T.dates.innerHTML = dt ? `${icon('calendar')}<span>${esc(dt)}</span>` : `${icon('plus')}<span>${esc(W.addDates)}</span>`;
    T.dates.setAttribute('aria-label', dt ? W.changeDates(dt) : W.addDates);
    if (animate && had && had !== T.dates.textContent && !RM()) g.fromTo(T.dates.lastElementChild, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out', clearProps: 'all' });
    T.note.hidden = !o.note; T.note.textContent = o.note || '';
    if (!busy) {
      T.go.classList.remove('gk-is-done');
      const changedTotal = shownTotal !== o.total;
      face(T.go, goFace(), animate && changedTotal && shownTotal != null);
      shownTotal = o.total;
    }
  };

  const setVar = () => {
    if (!o.fixed) return;
    const h = shown ? Math.round(root.getBoundingClientRect().height) : 0;
    if (h) document.documentElement.style.setProperty('--gk-bookbar-h', `${h}px`);
    else document.documentElement.style.removeProperty('--gk-bookbar-h');
  };
  const want = () => narrow && (o.watch ? watchOut : o.open !== false);
  const apply = (animate = true) => {
    const w = want();
    if (w === shown) return;
    shown = w;
    g.killTweensOf(root);
    if (w) {
      root.hidden = false;
      setVar();
      if (animate && !RM()) g.fromTo(root, { yPercent: 115, opacity: 0.4 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.25)', clearProps: 'transform,opacity' });
      o.onShow?.(api);
    } else {
      const done = () => { if (!shown) { root.hidden = true; setVar(); } };
      if (animate && !RM()) g.to(root, { yPercent: 115, opacity: 0.4, duration: 0.3, ease: 'power2.in', onComplete: () => { g.set(root, { clearProps: 'transform,opacity' }); done(); } });
      else done();
      o.onHide?.(api);
    }
  };
  const watchSetup = () => {
    io?.disconnect(); io = null; watchOut = false;
    const target = o.watch ? $$(o.watch)[0] : null;
    if (!target || typeof IntersectionObserver === 'undefined') { watchOut = !!o.watch && !target; return; }
    const rootEl = o.root ? $$(o.root)[0] : null;
    // out of sight = no part of it on screen; a box that has scrolled away below (not reached yet) counts too
    io = new IntersectionObserver(([e]) => { watchOut = !e.isIntersecting; apply(); }, { root: rootEl || null, threshold: 0 });
    io.observe(target);
  };
  const mqSetup = () => {
    mq?.removeEventListener?.('change', onMq); mq = null; narrow = true;
    if (o.below > 0 && typeof matchMedia !== 'undefined') {
      mq = matchMedia(`(max-width: ${o.below - 0.02}px)`);
      narrow = mq.matches;
      mq.addEventListener?.('change', onMq);
    }
  };
  function onMq(e) { narrow = e.matches; apply(); }

  root.classList.toggle('gk-bkbar--inline', !o.fixed);
  T.dates.addEventListener('click', () => o.onDates?.(api));
  T.go.addEventListener('click', async () => {
    if (busy || !o.onBook) return;
    busy = true;
    say(W.busy);
    const ok = await runBusy(T.go, () => o.onBook(api), { busy: W.busy, done: W.done });
    busy = false;
    if (dead) return;
    say(ok ? W.done : W.failed);
    if (!ok) { T.go.classList.remove('gk-is-done'); face(T.go, goFace(), false); }
  });
  const onResize = () => { if (shown) setVar(); };
  window.addEventListener('resize', onResize);

  const api = {
    get el() { return root; },
    get shown() { return shown; },
    show() { o.open = true; if (!o.watch) apply(); return api; },
    hide() { o.open = false; if (!o.watch) apply(); return api; },
    update(next = {}) {
      const rewatch = ('watch' in next && next.watch !== o.watch) || ('root' in next && next.root !== o.root);
      const remq = 'below' in next && next.below !== o.below;
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words, units: { ...WORDS.units, ...o.words?.units } };
      fmt = money(o);
      if ('fixed' in next) root.classList.toggle('gk-bkbar--inline', !o.fixed);
      if (rewatch) watchSetup();
      if (remq) mqSetup();
      paint(true);
      apply();
      setVar();
      return api;
    },
    destroy() {
      dead = true;
      io?.disconnect(); mq?.removeEventListener?.('change', onMq);
      window.removeEventListener('resize', onResize);
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      if (shown && o.fixed) document.documentElement.style.removeProperty('--gk-bookbar-h');
      el.innerHTML = '';
    },
  };
  paint(false);
  mqSetup();
  watchSetup();
  apply(false);
  return own(el, api);
};
