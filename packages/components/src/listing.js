/* Listing card: one thing for rent (or for sale) in a marketplace grid or list.
   - Photos you can flip through inside the card: swipe on a phone, drag with a mouse (it glides on with the speed
     you let go at and settles on the nearest photo), or use the arrows that show when you point at the card.
     Dots say which photo you are on. Pictures load lazily.
   - Title, price per day (or hour, week…), rating stars with the number of reviews, where it is (and how far).
   - A heart to save it (the like button from like.js, so it pops and bursts the same way).
   - Badges on the photo: "Promoted" (a highlighted tag that can arrive with a shine), "Instant book" or your own.
   - The whole card is one link (the title's link is stretched over the card), yet the heart, the arrows and the
     dots stay their own buttons above it.
   - Layouts: 'grid' (photo on top) and 'row' (photo on the left, for lists).
   The card lifts a little under a mouse. With reduced motion photos jump instead of gliding and nothing lifts.
   listingCard() writes the HTML; bindListing() wires one card; bindAll(root) wires every .gk-lst inside root. */
import { g, RM, D, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { imgSrc } from './img.js';
import { likeBtn, likeButton } from './like.js';
import { clamp, money } from './util.js';

const WORDS = localized('listingCard', {
  save: 'Save', prev: 'Previous photo', next: 'Next photo', photos: 'Photos',
  photo: (i, n) => `Photo ${i} of ${n}`,
  promoted: 'Promoted', instant: 'Instant book', new: 'New',
  per: (unit) => `/ ${unit}`,
  units: { hour: 'hour', day: 'day', night: 'night', week: 'week', month: 'month' },
  rated: (r, n) => `Rated ${r} out of 5${n ? `, ${n} reviews` : ''}`,
  reviews: (n) => `(${n})`,
  distance: (km) => `${km} km away`,
});
const STAR = 'M12 2.6l2.85 5.85 6.4.9-4.65 4.5 1.12 6.38L12 17.2l-5.72 3.03 1.12-6.38L2.75 9.35l6.4-.9z';
const stars = () => `<svg viewBox="0 0 120 24" aria-hidden="true" focusable="false">${[0, 1, 2, 3, 4].map((i) => `<path transform="translate(${i * 24} 0)" d="${STAR}"/>`).join('')}</svg>`;
const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z"/></svg>';
const fmtCount = (n) => Number(n).toLocaleString();
const photoOf = (p) => (typeof p === 'string' ? { src: p } : p || {});

/** The "Promoted" tag (with the shine band GSAP sweeps across it). */
const promoTag = (W) => `<span class="gk-lst__promo">${SPARK}<span>${esc(W.promoted)}</span><i class="gk-lst__shine" aria-hidden="true"></i></span>`;
const badgeOf = (b, W) => {
  if (b === 'instant') return `<span class="gk-lst__badge">${icon('bolt')}${esc(W.instant)}</span>`;
  if (b === 'new') return `<span class="gk-lst__badge">${esc(W.new)}</span>`;
  if (typeof b === 'string') return `<span class="gk-lst__badge">${esc(b)}</span>`;
  if (!b || !b.text) return '';
  return `<span class="gk-lst__badge${b.tone ? ` gk-lst__badge--${esc(b.tone)}` : ''}">${b.icon ? icon(b.icon) : ''}${esc(b.text)}</span>`;
};

/**
 * listingCard({
 *   id, href,                     // href: the whole card links there (none = the title is a button; use onOpen)
 *   title, photos: [url | { src, alt, width, height }],   // width/height: the file's size (keeps the shape before it loads)
 *   priority: false,              // the first card(s) at the top of a page: first photo loads at once (Google's LCP)
 *   sizes,                        // how wide the photo shows; with setImageLoader() the browser picks the file that fits
 *   price, unit: 'day',           // unit: a key of words.units or any word
 *   rating, reviews,              // 4.86, 128 (no rating = no stars; 0 reviews and no rating = "New")
 *   location, distance,           // 'Nimman, Chiang Mai', 2.4 (km, shown through words.distance) or a text
 *   badges: ['instant', 'new', 'Helmet included', { text, icon, tone }],
 *   promoted: false, saved: false,
 *   layout: 'grid' | 'row', heading: 3, ratio: '4/3',
 *   format: (n) => n.toLocaleString(),     // money, e.g. (n) => '฿' + n.toLocaleString()
 *   words: { save, prev, next, photos, photo, promoted, instant, new, per, units, rated, reviews, distance },
 *   cls, attrs,
 * }) → HTML string
 */
export const listingCard = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const fmt = money(opts);
  const layout = opts.layout === 'row' ? 'row' : 'grid';
  const photos = (opts.photos || []).map(photoOf).filter((p) => p.src);
  const title = String(opts.title ?? '');
  const href = opts.href || '';
  const h = clamp(+opts.heading || 3, 2, 6);
  const unit = opts.unit ?? 'day';
  const unitWord = (W.units && W.units[unit]) || unit;
  const hasRating = opts.rating != null && opts.rating !== '' && +opts.rating > 0;
  const r = hasRating ? Math.round(+opts.rating * 100) / 100 : 0;
  const n = Math.max(0, +opts.reviews || 0);
  const dist = opts.distance == null || opts.distance === '' ? '' : typeof opts.distance === 'number' ? W.distance(opts.distance) : String(opts.distance);
  const slide = (p, i) => {
    const img = `<img ${imgSrc(p.src, { widths: p.widths, max: layout === 'row' ? 640 : 1280, sizes: opts.sizes || (layout === 'row' ? '240px' : '(max-width: 640px) 100vw, 400px') })} alt="${esc(p.alt ?? (i ? '' : title))}"`
      + `${+p.width ? ` width="${+p.width}"` : ''}${+p.height ? ` height="${+p.height}"` : ''}${opts.priority && !i ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'} draggable="false">`;
    return href
      ? `<a class="gk-lst__slide" href="${esc(href)}" tabindex="-1" aria-hidden="true" draggable="false">${img}</a>`
      : `<span class="gk-lst__slide" aria-hidden="true">${img}</span>`;
  };
  const many = photos.length > 1;
  const media = `<div class="gk-lst__media"${opts.ratio ? `${styleAttr(`--gk-lst-ratio:${esc(opts.ratio)}`)}` : ''}>`
    + `<div class="gk-lst__track">${photos.length ? photos.map(slide).join('') : `<span class="gk-lst__slide gk-lst__slide--none" aria-hidden="true">${icon('image')}</span>`}</div>`
    + (many ? `<button type="button" class="gk-lst__nav gk-lst__nav--prev" aria-label="${esc(W.prev)}" hidden>${icon('chevL')}</button>`
      + `<button type="button" class="gk-lst__nav gk-lst__nav--next" aria-label="${esc(W.next)}">${icon('chevR')}</button>`
      + `<span class="gk-lst__dots" aria-hidden="true">${photos.length <= 7 ? photos.map((_, i) => `<i${i ? '' : ' class="gk-is-on"'}></i>`).join('') : `<b class="gk-lst__count">1 / ${photos.length}</b>`}</span>` : '')
    + `<span class="gk-lst__tags">${opts.promoted ? promoTag(W) : ''}${(opts.badges || []).map((b) => badgeOf(b, W)).join('')}</span>`
    + likeBtn({ kind: 'heart', iconOnly: true, size: 'sm', pressed: !!opts.saved, label: W.save, cls: 'gk-lst__save' })
    + '</div>';
  const link = href
    ? `<a class="gk-lst__link" href="${esc(href)}">${esc(title)}</a>`
    : `<button type="button" class="gk-lst__link">${esc(title)}</button>`;
  const rating = hasRating
    ? `<span class="gk-lst__rating" role="img" aria-label="${esc(W.rated(r, n))}"><span class="gk-lst__stars"${styleAttr(`--gk-f:${Math.min(100, (r / 5) * 100).toFixed(1)}%`)}>${stars()}<span class="gk-lst__fill">${stars()}</span></span>`
      + `<b aria-hidden="true">${esc(r.toFixed(Math.abs(Math.round(r * 10) - r * 10) > 1e-9 ? 2 : 1))}</b>${n ? `<span aria-hidden="true">${esc(W.reviews(fmtCount(n)))}</span>` : ''}</span>`
    : (n === 0 && opts.rating !== null ? `<span class="gk-lst__new">${esc(W.new)}</span>` : '');
  const place = opts.location || dist
    ? `<p class="gk-lst__place">${icon('pin')}<span>${esc(opts.location || '')}${opts.location && dist ? ' · ' : ''}${dist ? `<span class="gk-lst__dist">${esc(dist)}</span>` : ''}</span></p>` : '';
  const price = opts.price != null && opts.price !== ''
    ? `<p class="gk-lst__price"><b>${esc(fmt(+opts.price))}</b> <span>${esc(W.per(unitWord))}</span></p>` : '';
  return `<article class="gk-lst gk-lst--${layout}${opts.promoted ? ' gk-lst--promoted' : ''}${opts.cls ? ` ${esc(opts.cls)}` : ''}"`
    + `${opts.id != null ? ` data-id="${esc(opts.id)}"` : ''} data-photos="${photos.length}"${opts.attrs ? ' ' + opts.attrs : ''}>`
    + media
    + `<div class="gk-lst__body"><h${h} class="gk-lst__title">${link}</h${h}>`
    + `<div class="gk-lst__meta">${rating}</div>${place}${price}</div>`
    + '</article>';
};

/**
 * const card = bindListing(el, {
 *   onSave(saved, id, card),      // the heart; return a promise that fails to put it back
 *   onOpen(id, event, card),      // the card was opened (link or photo clicked); call event.preventDefault() for your router
 *   onPhoto(index, card),         // the photo changed
 *   words,                        // only prev / next / photo / promoted are read here (the rest are in the markup)
 *   ...listingCard options        // used when el is an empty box to build the card in
 * })
 * card.el · card.id · card.saved · card.setSaved(on, { silent }) · card.promoted · card.setPromoted(on, { animate })
 * card.index · card.go(i, animate) · card.next() · card.prev() · card.destroy()
 *
 * el is an .gk-lst article from listingCard() (its state is read from the markup) or an empty element to build one in.
 * Calling it again on the same card returns the same handle with the new callbacks merged in.
 */
export const bindListing = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__lst) { Object.assign(el.__lst.opts, opts); return el.__lst; }
  let card = el, built = false;
  if (!el.matches('.gk-lst')) { el.innerHTML = listingCard(opts); card = el.firstElementChild; built = true; }
  const o = { onSave: null, onOpen: null, onPhoto: null, ...opts };
  const W = () => ({ ...WORDS, ...api.opts.words });
  const ac = new AbortController(), on = (t, ev, fn, x) => t && t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const id = card.dataset.id ?? o.id ?? null;
  const media = card.querySelector('.gk-lst__media'), track = card.querySelector('.gk-lst__track');
  const prevB = card.querySelector('.gk-lst__nav--prev'), nextB = card.querySelector('.gk-lst__nav--next');
  const dots = [...card.querySelectorAll('.gk-lst__dots i')], countEl = card.querySelector('.gk-lst__count');
  const slides = () => [...track.children];
  let index = 0, raf = 0, glide = null, dragged = false;

  /* ---------- the heart ---------- */
  const heartEl = card.querySelector('.gk-lst__save');
  const heart = heartEl ? likeButton(heartEl, { onChange: (p) => api.opts.onSave?.(p, id, api) }) : null;

  /* ---------- photos ---------- */
  const width = () => track.clientWidth || 1;
  const paintIndex = (i) => {
    const total = slides().length, was = index;
    index = i;
    dots.forEach((d, k) => d.classList.toggle('gk-is-on', k === i));
    if (was !== i && dots[i] && !RM()) g.fromTo(dots[i], { scale: 0.5 }, { scale: 1, duration: 0.35, ease: 'back.out(3)', clearProps: 'transform' });
    if (countEl) countEl.textContent = `${i + 1} / ${total}`;
    if (prevB) { prevB.hidden = i <= 0; prevB.setAttribute('aria-label', `${W().prev} (${W().photo(Math.max(1, i), total)})`); }
    if (nextB) { nextB.hidden = i >= total - 1; nextB.setAttribute('aria-label', `${W().next} (${W().photo(Math.min(total, i + 2), total)})`); }
    if (was !== i) api.opts.onPhoto?.(i, api);
  };
  const go = (i, animate = true) => {
    const total = slides().length;
    i = clamp(Math.round(i), 0, total - 1);
    const x = i * width();
    if (glide) { glide.kill(); glide = null; }
    if (!animate || RM()) {
      track.style.scrollSnapType = '';
      track.scrollLeft = x;
      paintIndex(i);
      return api;
    }
    track.style.scrollSnapType = 'none';
    glide = g.to(track, {
      scrollLeft: x, duration: 0.5, ease: 'power3.out',
      onComplete: () => { glide = null; track.style.scrollSnapType = ''; },
    });
    paintIndex(i);
    return api;
  };
  on(track, 'scroll', () => {
    if (glide) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => paintIndex(Math.round(track.scrollLeft / width())));
  }, { passive: true });
  on(prevB, 'click', () => go(index - 1));
  on(nextB, 'click', () => go(index + 1));
  on(media, 'keydown', (e) => {
    if (!e.target.closest('.gk-lst__nav')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + (e.key === 'ArrowLeft' ? -1 : 1));
      (e.key === 'ArrowLeft' ? (prevB.hidden ? nextB : prevB) : (nextB.hidden ? prevB : nextB)).focus();
    }
  });
  /* mouse drag with a glide: touch and pens use the browser's own scrolling (which already has momentum) */
  if (slides().length > 1) {
    let x0 = 0, s0 = 0, lastX = 0, lastT = 0, v = 0, down = false, pid = 0;
    on(track, 'pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = false; pid = e.pointerId;
      x0 = lastX = e.clientX; s0 = track.scrollLeft; lastT = e.timeStamp; v = 0;
      if (glide) { glide.kill(); glide = null; }
    });
    on(track, 'pointermove', (e) => {
      if (!down || e.pointerId !== pid) return;
      const dx = e.clientX - x0;
      if (!dragged && Math.abs(dx) > 5) { dragged = true; track.setPointerCapture?.(pid); track.style.scrollSnapType = 'none'; card.classList.add('gk-is-dragging'); }
      if (!dragged) return;
      const dt = Math.max(1, e.timeStamp - lastT);
      v = 0.7 * ((lastX - e.clientX) / dt) + 0.3 * v;
      lastX = e.clientX; lastT = e.timeStamp;
      track.scrollLeft = s0 - dx;
    });
    const up = (e) => {
      if (!down || e.pointerId !== pid) return;
      down = false;
      card.classList.remove('gk-is-dragging');
      if (!dragged) return;
      track.releasePointerCapture?.(pid);
      const projected = track.scrollLeft + v * 220;   // where the photo would glide to on its own
      const target = clamp(Math.round(projected / width()), index - 1, index + 1);
      go(target);
      setTimeout(() => { dragged = false; }, 0);
    };
    on(track, 'pointerup', up);
    on(track, 'pointercancel', up);
    on(track, 'click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });
  }

  /* ---------- open ---------- */
  on(card, 'click', (e) => {
    const hit = e.target.closest('.gk-lst__link, .gk-lst__slide');
    if (!hit || !card.contains(hit)) return;
    api.opts.onOpen?.(id, e, api);
  });

  /* ---------- hover lift (mouse only) ---------- */
  on(card, 'pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || RM()) return;
    g.to(card, { y: -3, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
  });
  on(card, 'pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    g.to(card, { y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
  });

  /* ---------- promoted ---------- */
  const shine = (tag) => {
    if (!tag || RM()) return;
    const band = tag.querySelector('.gk-lst__shine');
    g.timeline()
      .fromTo(tag, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.4)', clearProps: 'transform,opacity' })
      .fromTo(band, { xPercent: -120, opacity: 1 }, { xPercent: 260, duration: 0.7, ease: 'power2.inOut' }, 0.25)
      .set(band, { opacity: 0 });
  };

  const api = {
    el: card, id, opts: o,
    get saved() { return heart ? heart.pressed : false; },
    /** Fill or empty the heart (silent: true skips onSave). */
    setSaved(v, { silent = true, animate = true } = {}) { heart?.set(!!v, { silent, animate }); return api; },
    get promoted() { return card.classList.contains('gk-lst--promoted'); },
    /** Add or take away the Promoted tag; it pops in with a sweep of light. */
    setPromoted(v, { animate = true } = {}) {
      v = !!v;
      if (v === api.promoted) return api;
      const tags = card.querySelector('.gk-lst__tags');
      card.classList.toggle('gk-lst--promoted', v);
      if (v) {
        tags.insertAdjacentHTML('afterbegin', promoTag(W()));
        if (animate) shine(tags.firstElementChild);
      } else {
        const t = tags.querySelector('.gk-lst__promo');
        if (!t) return api;
        g.killTweensOf([t, t.querySelector('.gk-lst__shine')]);
        if (animate && !RM()) g.to(t, { scale: 0.7, opacity: 0, duration: D(0.2), ease: 'power2.in', onComplete: () => t.remove() });
        else t.remove();
      }
      return api;
    },
    get index() { return index; },
    go, next: () => go(index + 1), prev: () => go(index - 1),
    destroy() {
      ac.abort();
      cancelAnimationFrame(raf);
      glide?.kill();
      heart?.destroy();
      g.killTweensOf([card, ...dots, ...card.querySelectorAll('.gk-lst__promo, .gk-lst__shine')]);
      g.set(card, { clearProps: 'transform' });
      track.style.scrollSnapType = '';
      delete card.__lst;
      if (built) { delete el.__lst; el.innerHTML = ''; }
    },
  };
  paintIndex(0);
  card.__lst = api;
  if (built) el.__lst = api;
  return api;
};

/** Wires every .gk-lst card inside root (bindAll does this for you). Returns the handles. */
export const bindListings = (root = document) =>
  $$(root.matches?.('.gk-lst') ? [root] : $$('.gk-lst', root)).map((c) => c.__lst || bindListing(c));
