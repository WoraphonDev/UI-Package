/* Slot bid: an advertiser bids for a place in a ranked ad spot (the top places in search results, the first
   cards on the home page). The higher the daily bid, the higher the place.
   - A short ladder of places: #1, #2, #3… with the other bids (no names) and the views a day each place gets.
   - "You" is a highlighted row in that ladder. Change the bid (− / +, the slider, or typing) and your row slides up
     or down past the others into the place the bid would win; the place numbers re-count as it passes.
     A bid too low for any place drops below the line: "Not shown".
   - Under it in words: "You’d be #2 · ≈ 1,100 views a day", and "฿21 more for #1" with a button that bids just
     enough for the next place up.
   - The days and the total (daily bid × days) roll to their new numbers; "Place bid" waits for onSubmit.
   An equal bid goes below the one already there. With reduced motion the rows jump to their places. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, seg, bindSeg, bindRanges } from './core.js';
import { runBusy } from './busybtn.js';
import { liveLine, money, takeOver, own } from './util.js';

const WORDS = localized('slotBid', {
  title: 'Bid for a top spot',
  place: 'Place',
  bid: 'Daily bid',
  views: 'Views a day',
  rank: (n) => `#${n}`,
  you: 'You',
  other: (n) => `Bidder ${n}`,
  notShown: 'Not shown',
  approx: (n) => `≈ ${n}`,
  yours: 'Your daily bid',
  less: 'Lower', more: 'Higher',
  youdBe: (n) => `You’d be #${n}`,
  out: 'Too low to be shown',
  viewsDay: (n) => `≈ ${n} views a day`,
  toNext: (amount, n) => `${amount} more for #${n}`,
  toIn: (amount) => `${amount} more to be shown`,
  bump: (amount) => `Bid ${amount}`,
  top: 'You’re on top',
  days: 'Days',
  dayCount: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
  total: 'Total',
  submit: 'Place bid',
  sending: 'Placing bid…',
  done: 'Bid placed',
  failed: 'That did not go through. Try again.',
  moved: (n) => `Your bid is now #${n}`,
  movedOut: 'Your bid is now too low to be shown',
});

let uid = 0;

/**
 * const sb = slotBid(el, {
 *   bids: [120, 95, 80, 60, 40],       // the other daily bids (any order; no names are shown)
 *   spots: 5,                          // how many places are shown (the rest are "Not shown")
 *   views: [1800, 1100, 700, 450, 250],// views a day for #1, #2, … (or a function (rank) => n)
 *   value: 100,                        // your daily bid
 *   min: 20, max: 300, step: 5,        // the slider's range and the − / + step
 *   days: 7,                           // how many days (null = no days / total row)
 *   dayChoices: [3, 7, 14, 30],        // the days to pick from, as a segmented control (empty = fixed)
 *   label: '',                         // under the title, e.g. 'Search results · "scooter" · Chiang Mai'
 *   format: (n) => n.toLocaleString(), locale: undefined,
 *   words: { … see WORDS },
 *   onChange(bid, { rank, views, total, days }, sb), onSubmit({ bid, rank, views, days, total }, sb) → Promise | false
 * })
 * sb.value · sb.rank (1… or 0 when not shown) · sb.days · sb.set(bid) · sb.update(opts) · sb.el · sb.destroy()
 */
export const slotBid = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { bids: [], spots: 5, views: [], value: 0, min: 0, max: 0, step: 5, days: 7, dayChoices: [3, 7, 14, 30], label: '', format: null, locale: getLocale(), words: null,
    onChange: null, onSubmit: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let fmt = money(o);
  let value = Math.max(0, +o.value || 0), days = o.days, busy = false, dead = false, shownTotal = null, lastRank = null;
  const id = `gk-sbid-${++uid}`;

  const root = document.createElement('section');
  root.className = 'gk-sbid';
  el.innerHTML = ''; el.append(root);
  const say = liveLine(root);
  const q = (s) => root.querySelector(s);

  const others = () => (o.bids || []).map(Number).filter(Number.isFinite).sort((a, b) => b - a);
  const rankOf = (v) => { const r = others().filter((b) => b >= v).length + 1; return r <= o.spots ? r : 0; };
  const viewsAt = (r) => (r < 1 ? 0 : typeof o.views === 'function' ? o.views(r) : (o.views || [])[r - 1] ?? 0);
  const hi = () => Math.max(o.max || 0, value, ...others().map((b) => b + (o.step || 1) * 4), 1);
  const lo = () => Math.max(0, o.min || 0);

  const build = () => {
    const rows = others().map((b, i) => `<li class="gk-sbid__row" data-k="o${i}"><span class="gk-sbid__rank"></span><span class="gk-sbid__who">${esc(W.other(i + 1))}</span>`
      + `<span class="gk-sbid__amt">${esc(fmt(b))}</span><span class="gk-sbid__views"></span></li>`);
    rows.push(`<li class="gk-sbid__row gk-sbid__me" data-k="me"><span class="gk-sbid__rank"></span><span class="gk-sbid__who"><b>${esc(W.you)}</b></span>`
      + '<span class="gk-sbid__amt"></span><span class="gk-sbid__views"></span></li>');
    const dc = (o.dayChoices || []).filter((d) => d > 0);
    root.innerHTML = `<header class="gk-sbid__head"><b>${esc(W.title)}</b>${o.label ? `<small>${esc(o.label)}</small>` : ''}</header>`
      + `<div class="gk-sbid__cols" aria-hidden="true"><span>${esc(W.place)}</span><span></span><span>${esc(W.bid)}</span><span>${esc(W.views)}</span></div>`
      + `<ol class="gk-sbid__ladder" aria-label="${esc(W.title)}">${rows.join('')}<li class="gk-sbid__cut" aria-hidden="true"><span>${esc(W.notShown)}</span></li></ol>`
      + '<div class="gk-sbid__ctl">'
      + `<label class="gk-sbid__lab" for="${id}-v">${esc(W.yours)}</label>`
      + `<div class="gk-sbid__amtrow"><button type="button" class="gk-iconbtn gk-sbid__step" data-d="-1" aria-label="${esc(W.less)}">${icon('minus')}</button>`
      + `<input id="${id}-v" class="gk-sbid__num" inputmode="numeric" autocomplete="off" aria-describedby="${id}-s">`
      + `<button type="button" class="gk-iconbtn gk-sbid__step" data-d="1" aria-label="${esc(W.more)}">${icon('plus')}</button></div>`
      + `<input type="range" class="gk-range gk-sbid__slide" min="${lo()}" max="${hi()}" step="${o.step || 1}" value="${value}" aria-label="${esc(W.yours)}">`
      + `<p class="gk-sbid__say" id="${id}-s"><b class="gk-sbid__where"></b><span class="gk-sbid__vday"></span></p>`
      + '<p class="gk-sbid__next"><span></span><button type="button" class="gk-btn gk-btn--sm gk-sbid__bump"></button></p>'
      + '</div>'
      + (days != null ? `<div class="gk-sbid__sum">${dc.length > 1 ? `<div class="gk-sbid__days"><span id="${id}-d">${esc(W.days)}</span>${seg(`${id}-ds`, dc.map((d) => [String(d), W.dayCount(d)]), String(days))}</div>` : `<span class="gk-sbid__days"><span>${esc(W.days)}</span><b>${esc(W.dayCount(days))}</b></span>`}`
        + `<span class="gk-sbid__tot"><span>${esc(W.total)}</span><b></b></span></div>` : '')
      + `<button type="button" class="gk-btn gk-btn--primary gk-btn--block gk-sbid__go"><span class="gk-mkb__face"><span>${esc(W.submit)}</span></span></button>`;
    root.append(say.el);
    bindRanges(root);
    const ds = root.querySelector('.gk-sbid__days .gk-seg');
    if (ds) {
      ds.setAttribute('aria-labelledby', `${id}-d`);
      bindSeg(ds, (_, v) => { days = +v; paint(true); o.onChange?.(value, info(), api); });
    }
    shownTotal = null; lastRank = null;
    paint(false);
  };

  /** put the rows in bid order (you below an equal bid), FLIP them from where they were */
  const order = (animate) => {
    const ol = q('.gk-sbid__ladder');
    const rows = [...ol.querySelectorAll('.gk-sbid__row')];
    const before = new Map(rows.map((r) => [r, r.getBoundingClientRect()]));
    const ob = others();
    const me = rows.find((r) => r.dataset.k === 'me');
    const list = rows.filter((r) => r !== me);
    const at = ob.filter((b) => b >= value).length;
    list.splice(at, 0, me);
    const cut = ol.querySelector('.gk-sbid__cut');
    ol.append(...list);
    if (list.length <= o.spots) ol.appendChild(cut);
    else ol.insertBefore(cut, list[o.spots]);
    cut.hidden = list.length <= o.spots;
    list.forEach((r, i) => {
      const n = i + 1, shown = n <= o.spots;
      r.querySelector('.gk-sbid__rank').textContent = shown ? W.rank(n) : '–';
      r.querySelector('.gk-sbid__views').textContent = shown ? W.approx(viewsAt(n).toLocaleString(o.locale)) : '';
      r.classList.toggle('gk-is-out', !shown);
    });
    if (!animate || RM()) return;
    rows.forEach((r) => {
      const a = before.get(r), b = r.getBoundingClientRect();
      const dy = a.top - b.top;
      if (!dy) return;
      if (r === me) g.fromTo(r, { y: dy, scale: 1.03 }, { y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.4)', clearProps: 'transform' });
      else g.fromTo(r, { y: dy }, { y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' });
    });
  };

  const paint = (animate) => {
    const inp = q('.gk-sbid__num');
    if (!inp) return;
    if (document.activeElement !== inp) inp.value = fmt(value);
    const sl = q('.gk-sbid__slide');
    if (sl) { if (value > +sl.max) sl.max = String(hi()); sl.value = String(value); sl.__sync?.(); }
    q('.gk-sbid__me .gk-sbid__amt').textContent = fmt(value);
    order(animate);
    const rank = rankOf(value), ob = others();
    root.classList.toggle('gk-is-out', !rank);
    q('.gk-sbid__where').textContent = rank ? W.youdBe(rank) : W.out;
    q('.gk-sbid__vday').textContent = rank ? W.viewsDay(viewsAt(rank).toLocaleString(o.locale)) : '';
    // what it takes to move up one place (or to get in at all)
    const nextP = rank ? rank - 1 : Math.min(o.spots, ob.length + 1);
    const nextBid = nextP >= 1 ? ob[nextP - 1] : null;
    const need = nextBid != null ? nextBid + (o.step || 1) : null;
    const np = q('.gk-sbid__next');
    if (rank === 1 || need == null) { np.firstElementChild.textContent = rank === 1 ? W.top : ''; np.lastElementChild.hidden = true; }
    else {
      np.firstElementChild.textContent = rank ? W.toNext(fmt(need - value), nextP) : W.toIn(fmt(need - value));
      const b = np.lastElementChild; b.hidden = false; b.textContent = W.bump(fmt(need)); b.dataset.v = String(need);
    }
    np.classList.toggle('gk-is-top', rank === 1);
    if (days != null) {
      const tot = q('.gk-sbid__tot b'), t = value * days, text = fmt(t);
      if (animate && shownTotal != null && shownTotal !== t && !RM()) M.odometer(tot, text, { duration: 0.55, stagger: 0.03 });
      else { M.odometer.clear(tot); tot.textContent = text; }
      shownTotal = t;
    }
    q('.gk-sbid__step[data-d="-1"]').disabled = value <= lo();
    q('.gk-sbid__go').disabled = value <= 0 || value < lo();
    if (lastRank != null && rank !== lastRank) {
      say(rank ? W.moved(rank) : W.movedOut);
      if (animate && !RM()) g.fromTo(q('.gk-sbid__where'), { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'all' });
    }
    lastRank = rank;
  };
  const info = () => { const rank = rankOf(value); return { rank, views: viewsAt(rank), days, total: days != null ? value * days : value }; };
  const setValue = (v, { animate = true, silent = false } = {}) => {
    v = Math.max(lo(), Math.round(+v || 0));
    if (v === value) { paint(false); return; }
    value = v;
    paint(animate);
    if (!silent) o.onChange?.(value, info(), api);
  };

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    if (b.dataset.d) { setValue(value + (+b.dataset.d) * (o.step || 1)); M.pop(b); return; }
    if (b.classList.contains('gk-sbid__bump')) { setValue(+b.dataset.v); return; }
    if (b.classList.contains('gk-sbid__go')) {
      busy = true;
      const ok = await runBusy(b, () => (o.onSubmit ? o.onSubmit({ bid: value, ...info() }, api) : true), { busy: W.sending, done: W.done, keepDone: false, restore: 1800 });
      busy = false;
      if (!dead) say(ok ? W.done : W.failed);
    }
  });
  root.addEventListener('input', (e) => {
    if (e.target.classList.contains('gk-sbid__slide')) { setValue(+e.target.value); return; }
    if (e.target.classList.contains('gk-sbid__num')) {
      const n = parseInt(e.target.value.replace(/[^\d]/g, ''), 10);
      if (Number.isFinite(n)) setValue(n);
    }
  });
  root.addEventListener('focusout', (e) => { if (e.target.classList?.contains('gk-sbid__num')) e.target.value = fmt(value); });
  root.addEventListener('keydown', (e) => {
    if (!e.target.classList?.contains('gk-sbid__num')) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setValue(value + (e.key === 'ArrowUp' ? 1 : -1) * (o.step || 1)); e.target.value = fmt(value); }
  });

  const api = {
    get el() { return root; },
    get value() { return value; },
    get rank() { return rankOf(value); },
    get days() { return days; },
    set(v, { silent = true } = {}) { setValue(v, { silent }); return api; },
    update(next = {}) {
      const v = next.value;
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words };
      fmt = money(o);
      if ('days' in next) days = next.days;
      const looks = Object.keys(next).some((k) => k !== 'value' && !k.startsWith('on'));
      if (looks) { if (v != null) value = Math.max(0, +v || 0); build(); return api; }
      if (v != null) setValue(v, { silent: true });
      return api;
    },
    destroy() {
      dead = true;
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      el.innerHTML = '';
    },
  };
  build();
  return own(el, api);
};
