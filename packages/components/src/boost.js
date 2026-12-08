/* Boost picker: a seller buys a promotion for one of their listings.
   - Package cards side by side (stacked when the space is narrow): how many days, the price, the price per day,
     a note and an optional tag ("Popular", "Best value"). They are radio buttons (arrow keys move the choice).
   - The chosen card wears a coloured rim that stretches across to the next choice and snaps into place
     (the stretchy indicator from @gecko-ui-kit/motion).
   - When it starts and the day it ends, the total, and a button ("Boost for ฿99") that shows busy, then done.
   - Beside it (below it on a phone) a live preview of the listing card: picking a package gives it the
     "Promoted" tag with a little shine, and two bars show the extra views to expect ("≈ 3× more views").
   With reduced motion the rim jumps, the bars and the tag simply appear. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';
import { listingCard, bindListing } from './listing.js';

const { g, RM, $$ } = M;
const WORDS = {
  plans: 'Promotion packages', days: (n) => (n === 1 ? '1 day' : `${n} days`), perDay: (p) => `${p} / day`,
  starts: 'Starts', ends: 'Ends', total: 'Total',
  buy: (p) => `Boost for ${p}`, pick: 'Pick a package', busy: 'Processing…', done: 'Boosted', failed: 'That did not go through. Try again.',
  preview: 'Preview', reach: (n) => `≈ ${n}× more views`, now: 'Now', boosted: 'Boosted',
};
const DAY = 864e5;
const toDate = (v) => { const d = v instanceof Date ? new Date(v) : v != null && v !== '' ? new Date(typeof v === 'string' && v.length === 10 ? `${v}T00:00` : v) : new Date(); return Number.isNaN(+d) ? new Date() : d; };
const TICK = '<svg class="gk-bo__done-tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

/**
 * const boost = boostPicker(el, {
 *   plans: [{ id: '7d', days: 7, price: 99, note: 'Top of search', tag: 'Popular', reach: 3 }],
 *   value: null,                 // the chosen plan id (null = none yet)
 *   listing: {},                 // listingCard() options for the preview (none = no preview)
 *   start: new Date(),           // when the promotion starts (a Date, '2026-12-08' or ms)
 *   format: (n) => n.toLocaleString(),        // money
 *   locale: undefined, formatDate: (d) => d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }),
 *   words: { plans, days, perDay, starts, ends, total, buy, pick, busy, done, failed, preview, reach, now, boosted },
 *   onChange(id, plan, boost),
 *   onBuy(plan, boost),          // may return a promise: the button is busy until it settles; reject / false = failed
 * })
 * boost.value · boost.plan · boost.set(id, { silent, animate }) · boost.setStart(date) · boost.update(opts)
 * boost.card (the preview's bindListing handle) · boost.el · boost.destroy()
 */
export const boostPicker = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { plans: [], value: null, listing: null, start: null, format: null, locale: undefined, formatDate: null, words: null, onChange: null, onBuy: null, ...opts };
  let W = { ...WORDS, ...o.words };
  const ac = new AbortController();
  const fmt = (n) => (o.format ? String(o.format(n)) : Number(n).toLocaleString());
  const fdate = (d) => (o.formatDate ? String(o.formatDate(d)) : d.toLocaleDateString(o.locale, { day: 'numeric', month: 'short', year: 'numeric' }));
  let value = null, buying = 'idle', card = null, stopTrack = null, root, plansEl, hl, sideEl;
  const planOf = (id) => o.plans.find((p) => String(p.id) === String(id)) || null;
  const perDay = (p) => Math.round((+p.price / Math.max(1, +p.days || 1)) * 100) / 100;
  const maxReach = () => Math.max(1, ...o.plans.map((p) => +p.reach || 1));

  const draw = () => {
    const uid = `gk-bo-${Math.random().toString(36).slice(2, 8)}`;
    el.innerHTML = `<div class="gk-bo${o.listing ? '' : ' gk-bo--solo'}"><div class="gk-bo__in"><div class="gk-bo__main">`
      + `<div class="gk-bo__plans" role="radiogroup" aria-label="${esc(W.plans)}"><span class="gk-bo__hl" aria-hidden="true"></span>`
      + o.plans.map((p) => `<button type="button" role="radio" class="gk-bo__plan" data-id="${esc(p.id)}" aria-checked="false" tabindex="-1" aria-describedby="${uid}-${esc(p.id)}">`
        + '<span class="gk-bo__face">'
        + `${p.tag ? `<span class="gk-bo__tag">${esc(p.tag)}</span>` : ''}`
        + `<span class="gk-bo__days">${esc(W.days(+p.days))}</span>`
        + `<span class="gk-bo__price">${esc(fmt(+p.price))}</span>`
        + `<span class="gk-bo__per" id="${uid}-${esc(p.id)}">${esc(W.perDay(fmt(perDay(p))))}${p.note ? `<span class="gk-bo__note"> · ${esc(p.note)}</span>` : ''}</span>`
        + `<span class="gk-bo__tick" aria-hidden="true">${icon('check')}</span>`
        + '</span></button>').join('')
      + '</div>'
      + `<dl class="gk-bo__when"><div><dt>${esc(W.starts)}</dt><dd class="gk-bo__start"></dd></div><div><dt>${esc(W.ends)}</dt><dd class="gk-bo__end">–</dd></div><div><dt>${esc(W.total)}</dt><dd class="gk-bo__total">–</dd></div></dl>`
      + '<div class="gk-bo__foot"><p class="gk-bo__sum" aria-live="polite"></p>'
      + '<button type="button" class="gk-btn gk-btn--primary gk-bo__buy"><span class="gk-bo__buy-face"></span></button></div>'
      + '<p class="gk-bo__say" role="status"></p>'
      + '</div>'
      + (o.listing ? `<div class="gk-bo__side"><small class="gk-bo__cap">${esc(W.preview)}</small><div class="gk-bo__card"></div>`
        + `<div class="gk-bo__reach" hidden><p class="gk-bo__reach-t"></p>`
        + `<div class="gk-bo__bars" aria-hidden="true"><span class="gk-bo__bar"><small>${esc(W.now)}</small><span><i></i></span></span>`
        + `<span class="gk-bo__bar gk-bo__bar--up"><small>${esc(W.boosted)}</small><span><i></i></span></span></div></div></div>` : '')
      + '</div></div>';
    root = el.firstElementChild;
    plansEl = root.querySelector('.gk-bo__plans');
    hl = root.querySelector('.gk-bo__hl');
    sideEl = root.querySelector('.gk-bo__side');
    if (o.listing) card = bindListing(root.querySelector('.gk-bo__card'), { ...o.listing, promoted: false, format: o.listing.format || o.format, layout: 'grid' });
    stopTrack = M.trackIndicator(hl, () => plansEl.querySelector('[aria-checked="true"]'), { radius: 'auto' });
  };
  const $ = (s) => root.querySelector(s);
  const buttons = () => [...plansEl.querySelectorAll('.gk-bo__plan')];

  const say = (t, error = false) => { const n = $('.gk-bo__say'); n.textContent = t; n.classList.toggle('gk-is-error', error && !!t); };

  /* ---------- the button ---------- */
  const face = (html, animate, up = true) => {
    const f = $('.gk-bo__buy-face');
    if (f.innerHTML === html) return;
    f.innerHTML = html;
    if (animate && !RM()) g.fromTo(f, { y: up ? 10 : -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' });
  };
  const paintBuy = (animate) => {
    const b = $('.gk-bo__buy'), p = planOf(value);
    b.classList.toggle('gk-is-busy', buying === 'busy');
    b.classList.toggle('gk-is-done', buying === 'done');
    b.setAttribute('aria-busy', String(buying === 'busy'));
    b.setAttribute('aria-disabled', String(!p || buying !== 'idle'));
    if (buying === 'busy') face(`<span class="gk-bo__spin" aria-hidden="true"></span><span>${esc(W.busy)}</span>`, animate);
    else if (buying === 'done') face(`${TICK}<span>${esc(W.done)}</span>`, animate);
    else face(`<span>${esc(p ? W.buy(fmt(+p.price)) : W.pick)}</span>`, animate);
  };

  /* ---------- the summary ---------- */
  const paintWhen = (animate) => {
    const p = planOf(value), s = toDate(o.start);
    $('.gk-bo__start').textContent = fdate(s);
    const endEl = $('.gk-bo__end'), totEl = $('.gk-bo__total'), sum = $('.gk-bo__sum');
    const e = p ? new Date(s.getTime() + (+p.days || 0) * DAY) : null;
    const set = (node, t) => {
      if (node.textContent === t) return;
      node.textContent = t;
      if (animate && !RM()) g.fromTo(node, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    };
    set(endEl, e ? fdate(e) : '–');
    set(totEl, p ? fmt(+p.price) : '–');
    set(sum, p ? `${W.days(+p.days)} · ${W.perDay(fmt(perDay(p)))}` : '');
  };

  /* ---------- the preview ---------- */
  const paintReach = (animate) => {
    if (!sideEl) return;
    const p = planOf(value), box = $('.gk-bo__reach');
    card?.setPromoted(!!p, { animate });
    const r = p ? +p.reach || 0 : 0;
    if (!r) { box.hidden = true; return; }
    const was = box.hidden;
    box.hidden = false;
    const t = $('.gk-bo__reach-t'), txt = W.reach(r);
    if (t.textContent !== txt) {
      t.textContent = txt;
      if (animate && !RM()) g.fromTo(t, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
    const [base, up] = root.querySelectorAll('.gk-bo__bar i'), m = maxReach();
    const to = [1 / m, r / m];
    g.killTweensOf([base, up]);
    if (!animate || RM()) { g.set(base, { scaleX: to[0] }); g.set(up, { scaleX: to[1] }); return; }
    if (was) g.set([base, up], { scaleX: 0 });
    g.to(base, { scaleX: to[0], duration: 0.5, ease: 'power3.out' });
    g.to(up, { scaleX: to[1], duration: 0.7, ease: 'power3.out', delay: 0.08 });
  };

  /* ---------- choosing ---------- */
  const paintPlans = (animate) => {
    const bs = buttons(), cur = bs.find((b) => b.dataset.id === String(value));
    bs.forEach((b) => { const on = b === cur; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!cur && b === bs[0]) ? 0 : -1; });
    M.indicator(hl, cur || null, { animate, radius: 'auto' });
    if (cur && animate && !RM()) g.fromTo(cur.querySelector('.gk-bo__tick'), { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.6)', clearProps: 'transform,opacity' });
  };
  const choose = (id, { silent = true, animate = true } = {}) => {
    const p = planOf(id);
    const next = p ? String(p.id) : null;
    if (next === value) return api;
    value = next;
    if (buying !== 'busy') buying = 'idle';
    say('');
    paintPlans(animate); paintWhen(animate); paintReach(animate); paintBuy(animate);
    if (!silent) o.onChange?.(value == null ? null : p.id, p, api);
    return api;
  };

  const wire = () => {
    plansEl.addEventListener('click', (e) => {
      const b = e.target.closest('.gk-bo__plan');
      if (!b) return;
      if (b.dataset.id === value) return;
      choose(b.dataset.id, { silent: false });
      if (!RM()) M.pop(b);
    }, { signal: ac.signal });
    plansEl.addEventListener('keydown', (e) => {
      const bs = buttons(), i = bs.indexOf(e.target.closest('.gk-bo__plan'));
      if (i < 0) return;
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      let j = -1;
      if (k) j = (i + k + bs.length) % bs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = bs.length - 1;
      if (j < 0) return;
      e.preventDefault();
      bs[j].focus();
      choose(bs[j].dataset.id, { silent: false });
    }, { signal: ac.signal });
    $('.gk-bo__buy').addEventListener('click', () => {
      const p = planOf(value), b = $('.gk-bo__buy');
      if (!p) { M.shake(plansEl); return; }
      if (buying !== 'idle') return;
      let r;
      try { r = o.onBuy?.(p, api); } catch { r = false; }
      const ok = () => {
        buying = 'done'; paintBuy(true);
        say(W.done);
        if (!RM()) g.fromTo(b, { scale: 0.96 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' });
      };
      const fail = () => {
        buying = 'idle'; paintBuy(true);
        say(W.failed, true);
        M.shake(b);
      };
      if (r && typeof r.then === 'function') {
        buying = 'busy'; paintBuy(true);
        say(W.busy);
        const mine = value;
        // ignore an answer that comes after destroy() or after another plan was picked
        const live = () => !ac.signal.aborted && root && mine === value;
        r.then((x) => { if (live()) (x === false ? fail() : ok()); }, () => { if (live()) fail(); });
      } else if (r === false) fail();
      else ok();
    }, { signal: ac.signal });
  };

  const paintAll = (animate) => { paintPlans(animate); paintWhen(animate); paintReach(animate); paintBuy(animate); };
  const build = () => { draw(); wire(); paintAll(false); };

  const api = {
    get el() { return root; },
    get value() { return value; },
    get plan() { return planOf(value); },
    get card() { return card; },
    /** Choose a plan (null = none). silent: true (default) skips onChange. */
    set: (id, x) => choose(id, x),
    /** Move the start date; the end date follows. */
    setStart(d) { o.start = d; paintWhen(true); return api; },
    /** New plans, listing, words or format redraw it (the same ones again change nothing, so a wrapper may pass
        fresh objects every render); the value is kept when that plan still exists. */
    update(next = {}) {
      const keep = 'value' in next ? next.value : value;
      const sig = (x) => JSON.stringify(x, (k, v) => (typeof v === 'function' ? String(v) : v));
      const rebuild = ['plans', 'listing', 'words', 'locale', 'format', 'formatDate'].some((k) => k in next && sig(next[k]) !== sig(o[k]));
      Object.assign(o, next);
      W = { ...WORDS, ...o.words };
      if (rebuild) {
        teardown(); value = planOf(keep) ? String(planOf(keep).id) : null; buying = 'idle'; build();
      } else {
        if ('value' in next) choose(next.value, { silent: true });
        if ('start' in next) paintWhen(true);
      }
      return api;
    },
    destroy() { teardown(); ac.abort(); el.innerHTML = ''; root = null; },
  };
  const teardown = () => {
    stopTrack?.(); stopTrack = null;
    card?.destroy(); card = null;
    if (root) g.killTweensOf([root, ...root.querySelectorAll('*')]);
  };
  value = planOf(o.value) ? String(planOf(o.value).id) : null;
  build();
  return api;
};
