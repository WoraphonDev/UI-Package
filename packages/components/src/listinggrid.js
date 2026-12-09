/* Listing grid: a feed of listing cards in a grid that fits the screen (one column on a phone, more as it widens).
   - An ad card (adSlot, size 'infeed') sits after the first few cards and then every few cards, the same size as
     the cards around it, so ads never push the layout about.
   - More cards load when you get near the end (or with a "Load more" button), while skeleton cards hold their
     place; the new cards rise in one after another. When load() gives nothing back, an end message shows.
   - A failed load shows a message with "Try again".
   Screen readers hear how many listings arrived. With reduced motion the cards simply appear. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { esc } from './core.js';
import { listingCard, bindListing } from './listing.js';
import { adSlot } from './adslot.js';
import { speak, takeOver, own } from './util.js';

const WORDS = localized('listingGrid', {
  more: 'Load more', loading: 'Loading listings', end: 'You have seen everything', error: 'Could not load more listings',
  retry: 'Try again', loaded: (n) => `${n} more listings loaded`, empty: 'Nothing here yet',
});

/**
 * const feed = listingGrid(el, {
 *   items: [],                  // listings already on hand (they count as page 1); each one is listingCard() options
 *   priority: 0,                // the first n cards load their photo at once (the ones seen without scrolling)
 *   load: (page) => Promise<items[]>,   // the next page (1, 2, 3…; 2 first when items were given). [] = the end
 *   auto: true,                 // load when the end comes near (false = a "Load more" button)
 *   margin: '400px',            // how near the end before loading
 *   skeletons: 3,               // placeholder cards while loading
 *   layout: 'grid' | 'row',     // cards side by side, or one row-card per line
 *   min: 240,                   // smallest card width in px (the grid fits as many as it can)
 *   card: {},                   // options for every card (format, words, unit…)
 *   render: (item, i) => html,  // your own card markup (instead of listingCard)
 *   loadAd: (n) => creative,    // the n-th ad (0, 1, 2…); see adSlot load(). No loadAd = no ads
 *   adFirst: 3, adEvery: 6,     // the first ad after 3 cards, then one after every 6
 *   ad: {},                     // more adSlot options (fallback, label, margin, words)
 *   words: { more, loading, end, error, retry, loaded, empty },
 *   onSave(saved, id, item), onOpen(id, event, item), onLoad(items, page),
 *   onAdImpression(info), onAdClick(info),
 * })
 * feed.items · feed.page · feed.loading · feed.done · feed.more() · feed.append(items) · feed.reset(items?) · feed.setItems(items)
 * feed.update(opts) · feed.el · feed.destroy()
 */
export const listingGrid = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = {
    items: null, load: null, auto: true, margin: '400px', skeletons: 3, layout: 'grid', min: 240, card: {}, render: null,
    loadAd: null, adFirst: 3, adEvery: 6, ad: {}, words: null,
    onSave: null, onOpen: null, onLoad: null, onAdImpression: null, onAdClick: null, ...opts,
  };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController();
  let row = o.layout === 'row';
  el.innerHTML = `<div class="gk-lgrid${row ? ' gk-lgrid--row' : ''}"${styleAttr(`--gk-lgrid-min:${Math.max(160, +o.min || 240)}px`)}>`
    + '<div class="gk-lgrid__list" role="list"></div>'
    + '<div class="gk-lgrid__foot"><span class="gk-lgrid__sr" role="status" aria-live="polite"></span>'
    + `<p class="gk-lgrid__msg" hidden></p><button type="button" class="gk-btn gk-lgrid__more" hidden>${esc(W.more)}</button></div>`
    + '<span class="gk-lgrid__end" aria-hidden="true"></span></div>';
  const root = el.firstElementChild;
  const list = root.querySelector('.gk-lgrid__list'), msg = root.querySelector('.gk-lgrid__msg');
  const moreB = root.querySelector('.gk-lgrid__more'), sr = root.querySelector('.gk-lgrid__sr'), end = root.querySelector('.gk-lgrid__end');
  let items = [], cards = [], ads = [], page = 0, adCount = 0, loading = false, done = !o.load, failed = false, io = null, ticket = 0;

  const say = (t) => speak(sr, t);
  const cardHTML = (it, i) => (o.render ? o.render(it, i) : listingCard({ layout: row ? 'row' : 'grid', ...o.card, ...(i < (+o.priority || 0) ? { priority: true } : null), ...it }));
  /** Is there an ad after the n-th card (1-based)? */
  const adAfter = (n) => {
    const first = Math.max(1, Math.round(+o.adFirst) || 1), every = Math.max(0, Math.round(+o.adEvery) || 0);
    return !!o.loadAd && n >= first && (n === first || (every > 0 && (n - first) % every === 0));
  };

  const skeleton = () => `<div class="gk-lgrid__sk" role="listitem" aria-hidden="true"><span class="gk-lgrid__sk-media"></span><span class="gk-lgrid__sk-body"><span></span><span></span><span></span></span></div>`;
  const showSkeletons = (on) => {
    list.querySelectorAll('.gk-lgrid__sk').forEach((s) => s.remove());
    root.setAttribute('aria-busy', String(on));
    if (on) list.insertAdjacentHTML('beforeend', skeleton().repeat(Math.max(0, +o.skeletons || 0)));
  };

  const append = (more, { animate = true } = {}) => {
    more = (more || []).filter(Boolean);
    if (!more.length) return api;
    const fresh = [];
    more.forEach((it) => {
      const i = items.length;
      items.push(it);
      const cell = document.createElement('div');
      cell.className = 'gk-lgrid__cell';
      cell.setAttribute('role', 'listitem');
      cell.innerHTML = cardHTML(it, i);
      list.append(cell);
      fresh.push(cell);
      const c = cell.querySelector('.gk-lst');
      if (c) cards.push(bindListing(c, {
        onSave: (s, id) => o.onSave?.(s, id, it),
        onOpen: (id, e) => o.onOpen?.(id, e, it),
      }));
      if (adAfter(items.length)) {
        const n = adCount++;
        const box = document.createElement('div');
        box.className = 'gk-lgrid__cell gk-lgrid__cell--ad';
        box.setAttribute('role', 'listitem');
        list.append(box);
        fresh.push(box);
        ads.push(adSlot(box, {
          ...o.ad, size: 'infeed', index: n,
          load: () => o.loadAd(n),
          onImpression: (info) => { o.ad?.onImpression?.(info); o.onAdImpression?.(info); },
          onClick: (info) => { o.ad?.onClick?.(info); o.onAdClick?.(info); },
        }));
      }
    });
    // skeletons stay last while a page is still coming
    list.querySelectorAll('.gk-lgrid__sk').forEach((s) => list.append(s));
    if (animate && !RM()) g.fromTo(fresh, { opacity: 0, y: 22, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', stagger: 0.06, clearProps: 'transform,opacity' });
    return api;
  };

  const foot = () => {
    msg.hidden = !(failed || (done && (o.load || !items.length)));
    msg.classList.toggle('gk-is-error', failed);
    if (failed) msg.innerHTML = `${esc(W.error)} <button type="button" class="gk-btn gk-btn--sm gk-lgrid__retry">${esc(W.retry)}</button>`;
    else if (done) msg.textContent = items.length ? W.end : W.empty;
    moreB.hidden = done || failed || loading || o.auto;
  };

  const more = () => {
    if (loading || done || !o.load) return Promise.resolve([]);
    loading = true; failed = false;
    const mine = ++ticket, next = page + 1;
    moreB.hidden = true; msg.hidden = true;
    showSkeletons(true);
    let r;
    try { r = o.load(next); } catch (err) { r = Promise.reject(err); }
    return Promise.resolve(r).then((got) => {
      if (mine !== ticket) return [];
      loading = false;
      showSkeletons(false);
      got = Array.isArray(got) ? got : [];
      if (!got.length) { done = true; foot(); say(items.length ? W.end : W.empty); io?.disconnect(); return got; }
      page = next;
      append(got);
      o.onLoad?.(got, next);
      say(W.loaded(got.length));
      foot();
      // still in view (a tall screen)? keep going
      if (o.auto) requestAnimationFrame(() => { if (!loading && !done && near()) more(); });
      return got;
    }, () => {
      if (mine !== ticket) return [];
      loading = false; failed = true;
      showSkeletons(false);
      foot();
      say(W.error);
      return [];
    });
  };
  const near = () => {
    const r = end.getBoundingClientRect(), m = parseFloat(o.margin) || 0;
    return r.top < (innerHeight || 0) + m;
  };

  moreB.addEventListener('click', () => { M.pop(moreB); more(); }, { signal: ac.signal });
  msg.addEventListener('click', (e) => { if (e.target.closest('.gk-lgrid__retry')) { failed = false; more(); } }, { signal: ac.signal });
  if (o.auto && o.load && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: `0px 0px ${o.margin} 0px` });
    io.observe(end);
  } else if (o.auto && o.load) {
    o.auto = false;   // no observer: fall back to the button
  }
  // a fast fling (or the End key) can jump right past the end marker without the observer noticing: check on scroll too
  let sraf = 0;
  if (o.auto && o.load) {
    addEventListener('scroll', () => {
      if (sraf || loading || done || failed) return;
      sraf = requestAnimationFrame(() => { sraf = 0; if (!loading && !done && !failed && root.isConnected && near()) more(); });
    }, { passive: true, capture: true, signal: ac.signal });
  }

  const clear = () => {
    ticket++;
    cards.forEach((c) => c?.destroy()); ads.forEach((a) => a?.destroy());
    g.killTweensOf(list.children);
    cards = []; ads = []; items = []; page = 0; adCount = 0; loading = false; failed = false;
    list.innerHTML = '';
  };
  const start = (initial) => {
    done = !o.load;
    if (initial && initial.length) { page = 1; append(initial); }
    foot();
    if (o.load && !(initial && initial.length)) more();
    if (io && !done) { io.disconnect(); io.observe(end); }
  };

  const api = {
    el: root,
    get items() { return items.slice(); },
    get page() { return page; },
    get loading() { return loading; },
    get done() { return done; },
    get cards() { return cards.slice(); },
    get ads() { return ads.slice(); },
    /** Load the next page now. */
    more,
    /** Add listings at the end (they rise in). */
    append: (list2, x) => { append(list2, x); foot(); return api; },
    /** Change options in place: callbacks, load, loadAd and card / render (used for cards added from now on);
        layout and min apply at once. Nothing reloads (call reset() for that). */
    update(next = {}) {
      Object.assign(o, next);
      if ('words' in next) { Object.assign(W, WORDS, o.words); moreB.textContent = W.more; foot(); }
      if ('layout' in next) { row = o.layout === 'row'; root.classList.toggle('gk-lgrid--row', row); }
      if ('min' in next) root.style.setProperty('--gk-lgrid-min', `${Math.max(160, +o.min || 240)}px`);
      return api;
    },
    /** Start again: with these items as page 1, or empty and load page 1. */
    reset(next) { clear(); start(next); return api; },
    setItems(list) { return api.reset(list); },
    destroy() { clear(); io?.disconnect(); cancelAnimationFrame(sraf); ac.abort(); el.innerHTML = ''; },
  };
  start(o.items);
  return own(el, api);
};
