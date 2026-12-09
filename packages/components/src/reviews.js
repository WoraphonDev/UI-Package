/* Review summary: the big average score (4.7) with five stars filled to the exact fraction, how many reviews there
   are, and five bars from 5★ to 1★ that show each score's share. When the summary scrolls into view the number
   counts up, the stars fill one after another and the bars grow in a quick stagger. Each bar is a button: tap it to
   show only those reviews (onFilter(4)); the bar lights up and the others dim; tap it again to show all. Optional
   sub-scores (cleanliness, accuracy…) sit under it as small meters. update() glides everything to new numbers.
   With reduced motion it all just shows. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, speak, takeOver, own } from './util.js';

const WORDS = localized('reviewSummary', {
  label: 'Review summary',
  reviews: (n, text) => `${text} ${n === 1 ? 'review' : 'reviews'}`,
  outOf: (avg) => `${avg} out of 5 stars`,
  filterBy: 'Show reviews by stars',
  bar: (stars, text, pct) => `${stars} star${stars === 1 ? '' : 's'}: ${text} (${pct}%)`,
  showing: (stars) => `Showing ${stars}-star reviews`,
  all: 'Showing all reviews',
  aspects: 'Scores',
  aspect: (label, score) => `${label}: ${score} out of 5`,
});
const STARS = [5, 4, 3, 2, 1];

/** { 5: 80, 4: 30, … } or [{ stars: 4 }, …] → { 1..5: n } */
const tally = (o) => {
  const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (Array.isArray(o.reviews)) o.reviews.forEach((r) => { const s = Math.round(+(r?.stars ?? r?.rating ?? r) || 0); if (s >= 1 && s <= 5) c[s]++; });
  else if (o.counts) STARS.forEach((s) => { c[s] = Math.max(0, +o.counts[s] || 0); });
  return c;
};

/**
 * const rs = reviewSummary(el, {
 *   counts: { 5: 96, 4: 22, 3: 6, 2: 2, 1: 2 },   // or reviews: [{ stars: 5 }, …]
 *   average: null,             // your own average (default: worked out from the counts)
 *   aspects: [{ label: 'Cleanliness', score: 4.8 }, …],   // small meters, scores out of aspectMax
 *   aspectMax: 5,
 *   filter: null,              // a star bar picked to start with (1–5)
 *   filterable: true,          // bars are buttons that filter
 *   barText: 'count' | 'percent',
 *   locale: undefined,         // number formatting (Intl)
 *   words: { … },              // every text (see WORDS)
 *   onFilter(stars | null, rs),
 * })
 * rs.filter · rs.value (the same) · rs.setFilter(n | null) · rs.update(opts) · rs.average · rs.total · rs.el · rs.destroy()
 */
export const reviewSummary = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { counts: null, reviews: null, average: null, aspects: [], aspectMax: 5, filter: null, filterable: true, barText: 'count', locale: getLocale(), words: null, onFilter: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let counts = tally(o), filter = null, shown = false;
  const nf = (n, d = 0) => new Intl.NumberFormat(o.locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const total = () => STARS.reduce((t, s) => t + counts[s], 0);
  const average = () => {
    if (o.average != null && Number.isFinite(+o.average)) return clamp(+o.average, 0, 5);
    const t = total();
    return t ? STARS.reduce((a, s) => a + s * counts[s], 0) / t : 0;
  };
  const avg1 = () => Math.round(average() * 10) / 10;
  const pct = (s) => (total() ? Math.round((counts[s] / total()) * 100) : 0);
  const star = `<span class="gk-rvs__s">${icon('star')}<span class="gk-rvs__sf">${icon('star')}</span></span>`;

  const root = document.createElement('div');
  root.className = 'gk-rvs';
  root.setAttribute('role', 'group');
  el.innerHTML = ''; el.append(root);

  const build = () => {
    root.setAttribute('aria-label', W.label);
    const Tag = o.filterable ? 'button' : 'div';
    root.innerHTML = '<div class="gk-rvs__in">'
      + '<div class="gk-rvs__score"><b class="gk-rvs__avg" aria-hidden="true"></b>'
      + `<span class="gk-rvs__right"><span class="gk-rvs__stars" role="img">${star.repeat(5)}</span><small class="gk-rvs__total"></small></span></div>`
      + `<div class="gk-rvs__bars"${o.filterable ? ` role="group" aria-label="${esc(W.filterBy)}"` : ''}>`
      + STARS.map((s) => `<${Tag}${o.filterable ? ' type="button" aria-pressed="false"' : ''} class="gk-rvs__bar" data-s="${s}">`
        + `<span class="gk-rvs__k">${s}${icon('star')}</span><span class="gk-rvs__track"><i></i></span><span class="gk-rvs__n"></span></${Tag}>`).join('')
      + '</div>'
      + (o.aspects?.length ? `<div class="gk-rvs__aspects" role="list" aria-label="${esc(W.aspects)}">${o.aspects.map((a, i) => `<div class="gk-rvs__asp" role="listitem" data-i="${i}"><span class="gk-rvs__al">${esc(a.label)}</span><b class="gk-rvs__as"></b><span class="gk-rvs__meter"><i></i></span></div>`).join('')}</div>` : '')
      + '</div><span class="gk-rvs__sr" role="status"></span>';
    paint(false);
    if (shown || RM()) { shown = true; reveal(false); } else hide();
  };
  const q = (s) => root.querySelector(s);
  const bars = () => [...root.querySelectorAll('.gk-rvs__bar')];
  const say = (t) => speak(q('.gk-rvs__sr'), t);

  /** Words, names and states (not the motion). */
  const paint = () => {
    const a = avg1();
    q('.gk-rvs__stars').setAttribute('aria-label', W.outOf(nf(a, 1)));
    q('.gk-rvs__total').textContent = W.reviews(total(), nf(total()));
    bars().forEach((b) => {
      const s = +b.dataset.s, n = counts[s], p = pct(s);
      b.querySelector('.gk-rvs__n').textContent = o.barText === 'percent' ? `${nf(p)}%` : nf(n);
      if (o.filterable) {
        b.setAttribute('aria-label', W.bar(s, nf(n), nf(p)));
        b.setAttribute('aria-pressed', String(filter === s));
        b.disabled = !n && filter !== s;
      }
      b.classList.toggle('gk-is-on', filter === s);
      b.classList.toggle('gk-is-empty', !n);
    });
    root.classList.toggle('gk-has-filter', filter != null);
    root.querySelectorAll('.gk-rvs__asp').forEach((x) => {
      const a = o.aspects[+x.dataset.i]; if (!a) return;
      x.setAttribute('aria-label', W.aspect(a.label, nf(+a.score || 0, 1)));
    });
  };

  /* ---------- motion ---------- */
  const fills = (v) => [0, 1, 2, 3, 4].map((i) => clamp(v - i, 0, 1));
  const hide = () => {
    g.set(root.querySelectorAll('.gk-rvs__s'), { '--gk-f': 0 });
    g.set(root.querySelectorAll('.gk-rvs__track > i, .gk-rvs__meter > i'), { scaleX: 0 });
    q('.gk-rvs__avg').textContent = nf(0, 1);
    root.querySelectorAll('.gk-rvs__as').forEach((b) => { b.textContent = nf(0, 1); });
  };
  /** Everything to its numbers: from zero the first time, from where it is after that. */
  const reveal = (animate = true) => {
    const a = avg1(), t = total(), still = !animate || RM();
    const avgEl = q('.gk-rvs__avg');
    M.count(avgEl, a, (v) => nf(v, 1), { duration: still ? 0 : 1 });
    root.querySelectorAll('.gk-rvs__s').forEach((s, i) => {
      g.killTweensOf(s);
      const f = fills(a)[i];
      if (still) g.set(s, { '--gk-f': f }); else g.to(s, { '--gk-f': f, duration: 0.35, delay: 0.1 + i * 0.08, ease: 'power2.out' });
    });
    bars().forEach((b, i) => {
      const fillEl = b.querySelector('.gk-rvs__track > i'), f = t ? counts[+b.dataset.s] / t : 0;
      g.killTweensOf(fillEl);
      if (still) g.set(fillEl, { scaleX: f }); else g.to(fillEl, { scaleX: f, duration: 0.6, delay: 0.08 + i * 0.07, ease: 'power3.out' });
    });
    root.querySelectorAll('.gk-rvs__asp').forEach((x, i) => {
      const asp = o.aspects[+x.dataset.i]; if (!asp) return;
      const sc = Math.max(0, +asp.score || 0), f = Math.min(1, sc / (+o.aspectMax || 5));
      const m = x.querySelector('.gk-rvs__meter > i');
      g.killTweensOf(m);
      if (still) g.set(m, { scaleX: f }); else g.to(m, { scaleX: f, duration: 0.6, delay: 0.3 + i * 0.06, ease: 'power3.out' });
      M.count(x.querySelector('.gk-rvs__as'), sc, (v) => nf(v, 1), { duration: still ? 0 : 0.8, delay: 0.3 + i * 0.06 });
    });
  };

  // grow when it comes into view (once)
  let io = null;
  const watch = () => {
    if (shown) return;
    if (RM() || typeof IntersectionObserver !== 'function') { shown = true; reveal(false); return; }
    io = new IntersectionObserver((ents) => {
      if (!ents.some((x) => x.isIntersecting)) return;
      io.disconnect(); io = null; shown = true; reveal(true);
    }, { threshold: 0.2 });
    io.observe(root);
  };

  /* ---------- filter ---------- */
  const setFilter = (n, { quiet = false } = {}) => {
    const next = n == null || n === '' || !STARS.includes(+n) ? null : +n;
    if (next === filter) return;
    const prev = filter; filter = next;
    paint();
    if (!RM()) {
      const b = bars().find((x) => +x.dataset.s === next);
      if (b) g.fromTo(b, { scale: 0.98 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' });
      if (prev != null && next == null) g.fromTo(bars(), { opacity: 0.6 }, { opacity: 1, duration: 0.3, stagger: 0.03, clearProps: 'opacity' });
    }
    say(next == null ? W.all : W.showing(next));
    if (!quiet) o.onFilter?.(next, api);
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  root.addEventListener('click', (e) => {
    if (!o.filterable) return;
    const b = e.target.closest('.gk-rvs__bar'); if (!b || b.disabled) return;
    const s = +b.dataset.s;
    setFilter(filter === s ? null : s);
  }, on);
  root.addEventListener('keydown', (e) => {
    const b = e.target.closest('.gk-rvs__bar'); if (!b || !/^Arrow(Up|Down)$/.test(e.key)) return;
    const list = bars().filter((x) => !x.disabled), i = list.indexOf(b);
    e.preventDefault(); list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus();
  }, on);

  filter = o.filter != null && STARS.includes(+o.filter) ? +o.filter : null;
  build();
  watch();

  const api = {
    el: root,
    get filter() { return filter; },
    get value() { return filter; },
    get average() { return avg1(); },
    get total() { return total(); },
    /** Pick a star bar (1–5) or null for all, from code (no onFilter). */
    setFilter(n) { setFilter(n, { quiet: true }); return api; },
    set(n) { setFilter(n, { quiet: true }); return api; },
    /** New numbers (counts / reviews / average / aspects) or options: the bars glide to them. */
    update(next = {}) {
      const rebuild = ['aspects', 'filterable', 'words', 'locale', 'barText'].some((k) => k in next && next[k] !== o[k]);
      if ('counts' in next && !('reviews' in next)) next = { ...next, reviews: null };
      if ('reviews' in next && !('counts' in next)) next = { ...next, counts: null };
      o = { ...o, ...next }; W = { ...WORDS, ...o.words };
      counts = tally(o);
      if ('filter' in next) filter = next.filter != null && STARS.includes(+next.filter) ? +next.filter : null;
      if (rebuild) build(); else { paint(); if (shown) reveal(true); }
      return api;
    },
    destroy() {
      ac.abort(); io?.disconnect();
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
