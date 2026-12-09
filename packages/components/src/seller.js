/* Seller badge: who you would be renting from, in a glance. A photo (or initials), the name, a "Verified"
   mark whose small card says what was checked (point at it or Tab to it), a level tag for the people who
   do it best ("Top lender"), and the numbers that build trust: rating and reviews, how many rentals, how fast
   they reply and since when they are a member. Two layouts: 'row' (one compact line for a listing page) and
   'card' (bigger, with a Contact button and a Follow heart). sellerBadge() only writes the HTML (pure, safe
   on the server); bindSeller() / bindSellers(root) (bindAll runs it for you) add the motion: when the badge
   first comes into view the verified tick draws itself, the level tag pops and the numbers count up, once.
   With reduced motion everything is simply there. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, av } from './core.js';
import { imgSrc } from './img.js';
import { likeBtn, likeButton } from './like.js';
import { takeOver, own } from './util.js';

const WORDS = localized('sellerBadge', {
  verified: 'Verified',
  verifiedHint: 'Identity and phone number checked',
  levels: { top: 'Top lender' },
  rating: 'Rating',
  noRating: 'No reviews yet',
  reviews: (n) => (n === 1 ? 'review' : 'reviews'),
  rentals: (n) => (n === 1 ? 'rental' : 'rentals'),
  since: (year) => `Member since ${year}`,
  reply: (min) => (min <= 60 ? 'Replies within an hour' : min <= 180 ? 'Replies within a few hours' : min <= 1440 ? 'Replies within a day' : 'Replies within a few days'),
  contact: 'Contact',
  follow: 'Follow',
  following: 'Following',
  ratingOf: (r) => `Rated ${r} out of 5`,
});
const W_ = (o) => ({ ...WORDS, ...o?.words, levels: { ...WORDS.levels, ...o?.words?.levels } });
const STAR = '<svg class="gk-slr__star" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
/* a scalloped seal (16 soft points) with a tick that draws itself */
const ROSETTE = (() => {
  const pts = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 9.7 : 11.2; return [12 + Math.cos(a) * r, 12 + Math.sin(a) * r]; });
  return `M${pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L')}Z`;
})();
const SEAL = `<svg class="gk-slr__seal" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="gk-slr__rosette" d="${ROSETTE}"/><path class="gk-slr__tick" d="M7.6 12.3l3 3 5.8-6.2" pathLength="1"/></svg>`;
const MEDAL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5"/><path d="m12 5.6 1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="var(--gk-card)"/></svg>';
const yearOf = (v) => (v == null || v === '' ? '' : v instanceof Date ? v.getFullYear() : typeof v === 'number' ? v : String(v).slice(0, 4));
const n1 = (v) => (+v).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nn = (v) => Math.round(+v).toLocaleString();
const unit = (w, n) => (typeof w === 'function' ? w(n) : w);
const ACT = { contact: { icon: 'chat', primary: true } };

/**
 * sellerBadge({
 *   name: 'Somchai P.', photo: '', initials: '', tone: 'indigo',   // photo URL, else initials on a tinted circle
 *   href: '',                       // the name links to the profile
 *   verified: false, level: '',     // level: 'top' (words.levels.top = 'Top lender') or any key you add to words.levels
 *   location: '',                   // a short line under the name ('Chiang Mai')
 *   rating: null, reviews: null,    // 4.9 · 128
 *   rentals: null,                  // 312
 *   reply: null,                    // minutes (60 → 'Replies within an hour') or your own text
 *   since: null,                    // 2021, '2021-03' or a Date (only the year shows)
 *   layout: 'row',                  // 'row' | 'card'
 *   actions: null,                  // card default ['contact', 'follow']; or { id, label, icon, primary }
 *   following: false,
 *   words: { verified, verifiedHint, levels: { top }, reviews, rentals, since, reply, contact, follow, following, … },
 *   cls: '',
 * }) → HTML string
 */
export const sellerBadge = (opts = {}) => {
  const o = { name: '', layout: 'row', tone: 'indigo', ...opts };
  const W = W_(o), card = o.layout === 'card';
  const lvl = o.level ? (W.levels[o.level] ?? String(o.level)) : '';
  const avatar = o.photo
    ? `<img class="gk-slr__img" ${imgSrc(o.photo, { widths: [48, 96, 160], sizes: card ? '80px' : '44px' })} alt="" loading="lazy" decoding="async">`
    : av({ name: o.name, ini: o.initials || undefined, tone: o.tone }, card ? 'lg' : '').replace(/ title="[^"]*"/, '');
  const tick = o.verified ? `<span class="gk-slr__ok" tabindex="0" role="img" aria-label="${esc(W.verified)}: ${esc(W.verifiedHint)}" data-hint="${esc(W.verifiedHint)}">${SEAL}<span class="gk-slr__oktx" aria-hidden="true">${esc(W.verified)}</span></span>` : '';
  const name = o.href ? `<a class="gk-slr__name" href="${esc(o.href)}">${esc(o.name)}</a>` : `<b class="gk-slr__name">${esc(o.name)}</b>`;
  const level = lvl ? `<span class="gk-slr__lvl gk-slr__lvl--${esc(o.level)}">${MEDAL}${esc(lvl)}</span>` : '';
  const hasRating = o.rating != null && o.rating !== '';
  const rev = o.reviews != null && o.reviews !== '' ? +o.reviews : null;
  const rent = o.rentals != null && o.rentals !== '' ? +o.rentals : null;
  const reply = o.reply == null || o.reply === '' ? '' : typeof o.reply === 'number' ? W.reply(o.reply) : String(o.reply);
  const year = yearOf(o.since);
  const num = (v, dec) => `<span class="gk-slr__n" data-n="${+v}"${dec ? ` data-dec="${dec}"` : ''}>${dec ? n1(v) : nn(v)}</span>`;

  if (!card) {
    const bits = [
      hasRating ? `<span class="gk-slr__rate" aria-label="${esc(W.ratingOf(n1(o.rating)))}${rev != null ? `, ${nn(rev)} ${esc(unit(W.reviews, rev))}` : ''}">${STAR}<span aria-hidden="true">${num(o.rating, 1)}${rev != null ? ` <span class="gk-slr__muted">(${num(rev)})</span>` : ''}</span></span>` : '',
      rent != null ? `<span>${num(rent)} ${esc(unit(W.rentals, rent))}</span>` : '',
      reply ? `<span>${esc(reply)}</span>` : '',
      year && !reply ? `<span>${esc(W.since(year))}</span>` : '',
    ].filter(Boolean);
    return `<div class="gk-slr gk-slr--row${o.level ? ' gk-is-leveled' : ''}${o.cls ? ` ${esc(o.cls)}` : ''}">`
      + `<span class="gk-slr__pic">${avatar}</span><span class="gk-slr__body"><span class="gk-slr__top">${name}${tick}${level}</span>`
      + (bits.length ? `<span class="gk-slr__meta">${bits.join('<i class="gk-slr__dot" aria-hidden="true"></i>')}</span>` : '')
      + '</span></div>';
  }

  const stats = [
    hasRating ? `<div class="gk-slr__stat"><dt>${esc(W.rating)}</dt><dd><b aria-label="${esc(W.ratingOf(n1(o.rating)))}"><span aria-hidden="true">${num(o.rating, 1)}</span>${STAR}</b></dd></div>` : '',
    rev != null ? `<div class="gk-slr__stat"><dt>${esc(unit(W.reviews, rev))}</dt><dd><b>${num(rev)}</b></dd></div>` : '',
    rent != null ? `<div class="gk-slr__stat"><dt>${esc(unit(W.rentals, rent))}</dt><dd><b>${num(rent)}</b></dd></div>` : '',
  ].filter(Boolean);
  const lines = [
    reply ? `<li>${icon('clock')}<span>${esc(reply)}</span></li>` : '',
    year ? `<li>${icon('calendar')}<span>${esc(W.since(year))}</span></li>` : '',
  ].filter(Boolean);
  const acts = (o.actions ?? ['contact', 'follow']).map((a) => {
    const x = typeof a === 'string' ? { id: a } : a;
    if (x.id === 'follow') return likeBtn({ kind: 'heart', pressed: !!o.following, label: x.label ?? W.follow, onLabel: W.following, size: 'sm', cls: 'gk-slr__follow', attrs: 'data-act="follow"' });
    const d = ACT[x.id] || {};
    const ic = x.icon ?? d.icon, primary = x.primary ?? d.primary;
    return `<button type="button" class="gk-btn gk-btn--sm${primary ? ' gk-btn--primary' : ''} gk-slr__act" data-act="${esc(x.id)}">${ic ? icon(ic) : ''}<span>${esc(x.label ?? W[x.id] ?? x.id)}</span></button>`;
  });
  return `<div class="gk-slr gk-slr--card${o.level ? ' gk-is-leveled' : ''}${o.cls ? ` ${esc(o.cls)}` : ''}">`
    + `<div class="gk-slr__head"><span class="gk-slr__pic">${avatar}</span><span class="gk-slr__body"><span class="gk-slr__top">${name}${tick}</span>`
    + `${o.location ? `<span class="gk-slr__loc">${icon('pin')}${esc(o.location)}</span>` : ''}${level}</span></div>`
    + (stats.length ? `<dl class="gk-slr__stats">${stats.join('')}</dl>` : '')
    + (lines.length ? `<ul class="gk-slr__lines">${lines.join('')}</ul>` : '')
    + (acts.length ? `<div class="gk-slr__acts">${acts.join('')}</div>` : '')
    + '</div>';
};

/**
 * const s = bindSeller(el, {
 *   ...sellerBadge options,   // only when el is an empty box: the badge is built inside it
 *   onContact(s), onFollow(on, s) (may return a promise: if it fails the heart goes back), onAction(id, s),
 * })
 * s.following · s.update(opts) (rebuilds a badge it built) · s.el · s.destroy()
 * el is a .gk-slr from sellerBadge(), or an empty element to build one in. Each action button also
 * sends a bubbling 'seller:action' event with detail { id, on }.
 */
export const bindSeller = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let b = el, built = false, o = { ...opts };
  if (!el.matches('.gk-slr')) { el.innerHTML = sellerBadge(o); b = el.firstElementChild; built = true; }
  let ac = null, io = null, played = false, like = null;

  const play = () => {
    if (played || !b.isConnected) return;
    played = true;
    if (RM()) return;
    const seal = b.querySelector('.gk-slr__seal'), tick = b.querySelector('.gk-slr__tick'), lvl = b.querySelector('.gk-slr__lvl');
    if (seal) {
      g.fromTo(seal, { scale: 0.4, rotation: -40, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
      g.fromTo(tick, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, delay: 0.3, ease: 'power2.out', clearProps: 'stroke-dasharray,stroke-dashoffset' });
    }
    if (lvl) g.fromTo(lvl, { scale: 0.6, opacity: 0, y: 4 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, delay: 0.45, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    b.querySelectorAll('.gk-slr__n').forEach((n, i) => {
      const to = +n.dataset.n, dec = +(n.dataset.dec || 0);
      M.count(n, to, (v) => (dec ? n1(v) : nn(v)), { duration: 1.1, delay: 0.15 + i * 0.06, from: 0 });
    });
    const stats = b.querySelectorAll('.gk-slr__stat');
    if (stats.length) g.fromTo(stats, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
  const send = (id, on) => b.dispatchEvent(new CustomEvent('seller:action', { bubbles: true, detail: { id, on } }));

  const wire = () => {
    ac = new AbortController();
    const fb = b.querySelector('.gk-slr__follow');
    if (fb) like = likeButton(fb, { onChange: (on) => { send('follow', on); return api.opts.onFollow?.(on, api); } });
    b.addEventListener('click', (e) => {
      const a = e.target.closest('.gk-slr__act'); if (!a) return;
      const id = a.dataset.act;
      M.pop(a); send(id);
      if (id === 'contact') api.opts.onContact?.(api);
      api.opts.onAction?.(id, api);
    }, { signal: ac.signal });
    played = false;
    if (RM() || typeof IntersectionObserver !== 'function') { played = true; return; }
    io = new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { io.disconnect(); io = null; play(); } }, { threshold: 0.4 });
    io.observe(b);
  };
  const unwire = () => {
    ac?.abort(); io?.disconnect(); io = null;
    like?.destroy(); like = null;
    g.killTweensOf(b.querySelectorAll('*'));
  };

  const api = {
    get el() { return b; },
    opts: o,
    get following() { return like ? like.pressed : false; },
    setFollowing(on) { like?.set(!!on, { animate: false }); return api; },
    /** Rebuild with new options (only for a badge bindSeller built itself); the entrance plays again only if asked. */
    update(next = {}, { replay = false } = {}) {
      Object.assign(o, next);
      if (!built) return api;
      unwire(); delete b.__slr;
      el.innerHTML = sellerBadge(o); b = el.firstElementChild; b.__slr = api;
      wire(); if (!replay) { io?.disconnect(); io = null; played = true; }
      return api;
    },
    destroy() {
      unwire();
      delete b.__slr; delete el.__slr;
      if (built) el.innerHTML = '';
    },
  };
  wire();
  b.__slr = api; if (built) el.__slr = api;
  return own(el, api);
};

/** Wires every .gk-slr inside root (bindAll does this for you). Returns the handles. */
export const bindSellers = (root = document) =>
  $$(root.matches?.('.gk-slr') ? [root] : $$('.gk-slr', root)).map((x) => x.__slr || bindSeller(x));
