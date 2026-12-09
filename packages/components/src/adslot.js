/* Ad slot: a place on a page where an ad shows (a banner at the top, a box in a sidebar, a card in a feed).
   - It keeps its space from the very start (standard sizes, or your own), so the page never jumps when the ad arrives.
   - It waits until you scroll near it before asking for the ad (load()), with a calm shimmer in the meantime.
   - The ad fades and rises in when it is ready. No ad? A house ad ("Advertise here") takes its place, or the
     slot folds away smoothly.
   - A small "Ad" / "Sponsored" tag says what it is. Links get rel="sponsored noopener".
   - onImpression fires once when at least half of the ad has been on screen for one second (the usual
     "viewable" rule; time in a hidden tab does not count). onClick fires when a link in the ad is used.
   Sizes: leaderboard 728×90 (a 320×100 mobile banner when the space is narrow), rectangle 300×250, skyscraper
   300×600, billboard 970×250 (fluid when narrow), infeed (a card the size of the listing cards beside it), or
   { w, h }. With reduced motion there is no shimmer sweep and the ad simply appears. */
import { g, RM, D, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { imgSrc } from './img.js';
import { sig, takeOver, own } from './util.js';

const WORDS = localized('adSlot', { ad: 'Ad', sponsored: 'Sponsored', loading: 'Loading ad', advertise: 'Advertise here', advertiseSub: 'Your brand in front of people ready to rent' });
const SIZES = {
  leaderboard: [728, 90], 'mobile-banner': [320, 100], rectangle: [300, 250], skyscraper: [300, 600], billboard: [970, 250],
};
const sizeOf = (s) => (s && typeof s === 'object' ? 'custom' : (SIZES[s] || s === 'infeed') ? s : 'rectangle');
const SEL_LINK = 'a[href]';

/**
 * const slot = adSlot(el, {
 *   size: 'rectangle',          // 'leaderboard' | 'mobile-banner' | 'rectangle' | 'skyscraper' | 'billboard' | 'infeed' | { w, h }
 *   load: (info) => creative,   // sync or a Promise. creative: { html } | { image, href, title, text, alt, cta, brand } | null (no ad)
 *   fallback: null,             // null = fold away when there is no ad; a creative; { href, text, sub } = house "Advertise here";
 *                               //   or a function returning one of those
 *   lazy: true, margin: '200px',// ask when it comes within this distance of the screen (false = ask now)
 *   label: true,                // the "Ad" tag ("Sponsored" for infeed); a string = your own text; false = none
 *   target: '',                 // e.g. '_blank' for creative links
 *   index: 0,                   // passed back in info (handy in feeds)
 *   words: { ad, sponsored, loading, advertise, advertiseSub },
 *   onImpression(info), onClick(info), onLoad(info), onError(err),
 * })
 * slot.loaded · slot.state ('waiting' | 'loading' | 'shown' | 'fallback' | 'empty') · slot.creative
 * slot.reload() · slot.update(opts) · slot.el · slot.destroy()
 * info = { size, fit, index, creative, house, slot, href, event }   // fit: the size shown now ('mobile-banner' for a narrow leaderboard)
 */
export const adSlot = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { size: 'rectangle', load: null, fallback: null, lazy: true, margin: '200px', label: true, target: '', index: 0, words: null, onImpression: null, onClick: null, onLoad: null, onError: null, ...opts };
  let W = { ...WORDS, ...o.words };
  const ac = new AbortController();
  let state = 'waiting', creative = null, house = false, seen = false, timer = 0, ticket = 0, near = false;
  let io = null, vio = null, ratio = 0;

  /* ---------- the frame (keeps its space from the start) ---------- */
  const draw = () => {
    const kind = sizeOf(o.size);
    const [w, h] = kind === 'custom' ? [+o.size.w || 300, +o.size.h || 250] : SIZES[kind] || [0, 0];
    const tag = o.label === false ? '' : typeof o.label === 'string' ? o.label : kind === 'infeed' ? W.sponsored : W.ad;
    const style = kind === 'custom' ? `${styleAttr(`--gk-ad-w:${w}px;--gk-ad-cr:${w}/${h}`)}` : '';
    el.innerHTML = `<div class="gk-ad gk-ad--${kind}" data-size="${esc(kind)}"${style}>`
      + '<div class="gk-ad__box">'
      + `<div class="gk-ad__ph" aria-hidden="true">${kind === 'infeed' ? '<span class="gk-ad__ph-media"></span><span class="gk-ad__ph-line"></span><span class="gk-ad__ph-line gk-ad__ph-line--s"></span>' : ''}</div>`
      + `<span class="gk-ad__sr" role="status">${esc(W.loading)}</span>`
      + '<div class="gk-ad__cr"></div>'
      + (tag ? `<span class="gk-ad__tag">${esc(tag)}</span>` : '')
      + '</div></div>';
  };
  draw();
  let root = el.firstElementChild;
  const $ = (s) => root.querySelector(s);

  /* what fits right now: a leaderboard turns into a mobile banner, a billboard goes fluid, when the space is narrow */
  const fitOf = () => {
    const kind = sizeOf(o.size), w = root.clientWidth || el.clientWidth || 0;
    if (kind === 'leaderboard' && w && w < 728) return 'mobile-banner';
    if (kind === 'billboard' && w && w < 600) return 'fluid';
    return kind;
  };
  const infoOf = (extra) => ({ size: sizeOf(o.size), fit: fitOf(), index: o.index, creative, house, slot: api, ...extra });

  /* ---------- what a creative looks like ---------- */
  const rel = 'sponsored noopener';
  const linkAttrs = (href) => `href="${esc(href)}" rel="${rel}"${o.target ? ` target="${esc(o.target)}"` : ''}`;
  const markup = (c, isHouse) => {
    if (!c) return '';
    if (c.html != null) return `<div class="gk-ad__html">${c.html}</div>`;
    const kind = sizeOf(o.size);
    if (isHouse && !c.image) {
      // the house ad: a calm dashed panel that invites advertisers
      const inner = `<span class="gk-ad__house-ic">${icon('sparkle')}</span><b>${esc(c.text || W.advertise)}</b>${(c.sub ?? W.advertiseSub) ? `<small>${esc(c.sub ?? W.advertiseSub)}</small>` : ''}`;
      return c.href ? `<a class="gk-ad__house" ${linkAttrs(c.href)}>${inner}</a>` : `<div class="gk-ad__house">${inner}</div>`;
    }
    const img = c.image ? `<img ${imgSrc(c.image, { sizes: c.sizes || '(max-width: 760px) 100vw, 760px' })} alt="${esc(c.alt ?? c.title ?? '')}" decoding="async">` : '';
    const body = kind === 'infeed'
      ? `<span class="gk-ad__media">${img}</span><span class="gk-ad__body">${c.brand ? `<small>${esc(c.brand)}</small>` : ''}${c.title ? `<b>${esc(c.title)}</b>` : ''}${c.text ? `<span>${esc(c.text)}</span>` : ''}${c.cta ? `<span class="gk-ad__cta">${esc(c.cta)}${icon('arrowR')}</span>` : ''}</span>`
      : img || `<span class="gk-ad__text">${c.title ? `<b>${esc(c.title)}</b>` : ''}${c.text ? `<span>${esc(c.text)}</span>` : ''}</span>`;
    const name = !img && !c.title && c.alt ? ` aria-label="${esc(c.alt)}"` : '';
    return c.href ? `<a class="gk-ad__link" ${linkAttrs(c.href)}${name}>${body}</a>` : `<div class="gk-ad__link">${body}</div>`;
  };

  /* ---------- viewability: ≥ 50% on screen for 1 s, counted once per creative ---------- */
  const stopClock = () => { clearTimeout(timer); timer = 0; };
  const checkClock = () => {
    if (seen || (state !== 'shown' && state !== 'fallback')) return stopClock();
    const visible = ratio >= 0.5 && (typeof document === 'undefined' || document.visibilityState !== 'hidden');
    if (!visible) return stopClock();
    if (timer) return;
    timer = setTimeout(() => {
      timer = 0;
      if (seen || ratio < 0.5) return;
      seen = true;
      vio?.disconnect();
      o.onImpression?.(infoOf());
    }, 1000);
  };
  const watchViews = () => {
    vio?.disconnect();
    if (typeof IntersectionObserver === 'undefined') { ratio = 1; checkClock(); return; }
    vio = new IntersectionObserver((es) => { es.forEach((e) => { ratio = e.isIntersecting ? e.intersectionRatio : 0; }); checkClock(); }, { threshold: [0, 0.5, 1] });
    vio.observe($('.gk-ad__box'));
  };
  document.addEventListener('visibilitychange', checkClock, { signal: ac.signal });

  /* ---------- showing it ---------- */
  const show = (c, isHouse) => {
    const cr = $('.gk-ad__cr'), ph = $('.gk-ad__ph');
    creative = c; house = isHouse;
    state = isHouse ? 'fallback' : 'shown';
    cr.innerHTML = markup(c, isHouse);
    cr.querySelectorAll(SEL_LINK).forEach((a) => {   // ads in your own html get the same rel
      const r = new Set((a.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
      r.add('sponsored'); r.add('noopener');
      a.setAttribute('rel', [...r].join(' '));
    });
    root.classList.add('gk-is-shown');
    root.classList.toggle('gk-is-house', isHouse);
    $('.gk-ad__sr').textContent = '';
    g.killTweensOf([cr, ph]);
    if (RM()) { g.set(ph, { opacity: 0 }); g.set(cr, { clearProps: 'all' }); }
    else {
      g.to(ph, { opacity: 0, duration: 0.3, ease: 'power1.out' });
      g.fromTo(cr, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', delay: 0.05, clearProps: 'transform,opacity' });
    }
    o.onLoad?.(infoOf());
    watchViews();
  };
  const collapse = () => {
    state = 'empty'; creative = null; house = false;
    root.classList.add('gk-is-empty');
    $('.gk-ad__sr').textContent = '';
    const done = () => { root.hidden = true; g.set(root, { clearProps: 'height,opacity,overflow' }); };
    if (RM()) return done();
    g.to(root, { height: 0, opacity: 0, overflow: 'hidden', duration: D(0.35), ease: 'power2.inOut', onComplete: done });
  };
  const noAd = () => {
    const fb = typeof o.fallback === 'function' ? o.fallback(infoOf()) : o.fallback;
    if (fb) show(fb, true); else collapse();
  };
  const fetchAd = () => {
    const mine = ++ticket;
    state = 'loading';
    let r;
    try { r = o.load ? o.load(infoOf()) : null; } catch (err) { o.onError?.(err); r = null; }
    Promise.resolve(r).then((c) => {
      if (mine !== ticket) return;
      if (c && (c.html != null || c.image || c.title || c.text)) show(c, false); else noAd();
    }, (err) => {
      if (mine !== ticket) return;
      o.onError?.(err);
      noAd();
    });
  };
  const watchNear = () => {
    io?.disconnect();
    if (!o.lazy || typeof IntersectionObserver === 'undefined') { near = true; fetchAd(); return; }
    io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect(); io = null; near = true;
      fetchAd();
    }, { rootMargin: o.margin });
    io.observe(root);
  };

  /* ---------- clicks ---------- */
  const onClick = (e) => {
    const a = e.target.closest(SEL_LINK);
    if (!a || !root.contains(a)) return;
    o.onClick?.(infoOf({ href: a.getAttribute('href'), event: e }));
  };
  el.addEventListener('click', onClick, { signal: ac.signal });

  const reset = () => {
    ticket++; stopClock(); vio?.disconnect(); vio = null;
    g.killTweensOf([root, ...root.querySelectorAll('*')]);
    creative = null; house = false; seen = false; ratio = 0; state = 'waiting';
  };

  const api = {
    get el() { return root; },
    get loaded() { return state === 'shown' || state === 'fallback'; },
    get state() { return state; },
    get creative() { return creative; },
    /** Ask for a new ad (the old one fades out first); its impression can be counted again. */
    reload() {
      const wasNear = near;
      reset();
      const cr = $('.gk-ad__cr');
      const restart = () => {
        root.hidden = false; root.classList.remove('gk-is-shown', 'gk-is-house', 'gk-is-empty');
        g.set(root, { clearProps: 'height,opacity,overflow' });
        cr.innerHTML = '';
        g.set($('.gk-ad__ph'), { clearProps: 'opacity' });
        $('.gk-ad__sr').textContent = W.loading;
        if (wasNear) fetchAd(); else watchNear();
      };
      if (cr.firstChild && !RM()) g.to(cr, { opacity: 0, duration: 0.2, ease: 'power1.in', onComplete: restart });
      else restart();
      return api;
    },
    /** Change options. A new size, label or words redraws the frame and asks again; a new load / fallback / callback
        is only kept for next time (call reload() to use it now), so passing a fresh function on every render is fine. */
    update(next = {}) {
      const redraw = ['size', 'label', 'words'].some((k) => k in next && sig(next[k]) !== sig(o[k]));
      Object.assign(o, next);
      W = { ...WORDS, ...o.words };
      if (redraw) {
        const wasNear = near;
        reset(); io?.disconnect(); io = null;
        draw(); root = el.firstElementChild;
        if (wasNear) fetchAd(); else watchNear();
      }
      return api;
    },
    destroy() {
      reset();
      io?.disconnect(); io = null;
      ac.abort();
      el.innerHTML = '';
    },
  };
  watchNear();
  return own(el, api);
};
