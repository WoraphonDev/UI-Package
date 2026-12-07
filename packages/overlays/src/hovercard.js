/* Hover card: rest the pointer on a name (a person, a bike, a customer) and after a short pause a small card
   grows out of it with a picture and a few details; its rows rise in one after another. Move the pointer onto
   the card and it stays, so you can click a link in it; move away and it fades after a moment. While a card is
   open, pointing at another name moves the same card across to it (it glides and resizes) instead of closing
   and opening again. Keyboard focus on the name opens it too, Esc closes it. content() may return a promise:
   the card opens with a shimmer and fills in when it arrives. The card describes the name for screen readers
   (aria-describedby). On touch screens names behave as normal links unless touch: true. With reduced motion it
   just appears and goes. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '@gecko-ui-kit/components';
import { stack } from '../index.js';

const { g, RM, $$ } = M;
let uid = 0;
const host = () => {
  let h = document.getElementById('gk-layers');
  if (!h) { h = document.createElement('div'); h.id = 'gk-layers'; document.body.appendChild(h); }
  return h;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * hoverCardHTML({ title, sub, image, initials, tone, body, meta: [[label, value]], cover }) → HTML string
 * A ready card body: an avatar (picture or initials), a name and a line under it, some text and label / value rows.
 */
export const hoverCardHTML = ({ title = '', sub = '', image = '', initials = '', tone = 'indigo', body = '', meta = [], cover = '' } = {}) =>
  `${cover ? `<div class="gk-hcard__cover" style="background-image:url('${esc(cover)}')"></div>` : ''}<div class="gk-hcard__head">`
  + (image ? `<img class="gk-hcard__img" src="${esc(image)}" alt="">` : `<span class="gk-av gk-av--lg gk-av--${esc(tone)}">${esc(initials || title.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</span>`)
  + `<span class="gk-hcard__who"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></div>`
  + (body ? `<p class="gk-hcard__body">${esc(body)}</p>` : '')
  + (meta.length ? `<dl class="gk-hcard__meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '');

/**
 * const hc = hoverCard('.person-link', {
 *   content: (trigger) => hoverCardHTML({ … }),   // HTML, an element, or a promise of either
 *   items: null,          // a selector: targets are containers and matches inside them open cards (added later too)
 *   delay: 450,           // ms the pointer rests before it opens
 *   hideDelay: 220,       // ms after leaving before it closes
 *   align: 'start',       // 'start' | 'center' | 'end' along the name
 *   width: 300,
 *   touch: false,         // true: a tap opens it (the tap does not follow the link)
 *   className: '',
 *   onOpen(trigger, card), onClose(trigger),
 * })
 * hc.open(trigger) · hc.close() · hc.isOpen · hc.trigger · hc.destroy()
 */
export const hoverCard = (targets, opts = {}) => {
  const o = { content: null, items: null, delay: 450, hideDelay: 220, align: 'start', width: 300, touch: false, className: '', onOpen: null, onClose: null, ...opts };
  const roots = $$(targets);
  const id = `gk-hcard-${++uid}`;
  let card = null, cur = null, openT = 0, closeT = 0, ask = 0, layer = null, dead = false;

  const pick = (t, root) => (o.items ? t?.closest?.(o.items) : root);
  const inside = (el, root) => el && (el === root || root.contains(el));

  const place = (trigger, animate) => {
    const a = trigger.getBoundingClientRect();
    card.style.width = Math.min(o.width, innerWidth - 16) + 'px';
    const r = card.getBoundingClientRect();
    let left = o.align === 'end' ? a.right - r.width : o.align === 'center' ? a.left + a.width / 2 - r.width / 2 : a.left;
    left = clamp(left, 8, innerWidth - r.width - 8);
    let top = a.bottom + 8, up = false;
    if (top + r.height > innerHeight - 8 && a.top - r.height - 8 > 8) { top = a.top - r.height - 8; up = true; }
    card.classList.toggle('gk-is-up', up);
    card.style.setProperty('--gk-hcard-x', `${clamp(a.left + Math.min(a.width / 2, 24) - left, 14, r.width - 14)}px`);
    if (animate && !RM()) g.to(card, { left, top, duration: 0.38, ease: 'power3.out', overwrite: 'auto' });
    else Object.assign(card.style, { left: left + 'px', top: top + 'px' });
    return { up, origin: `${clamp(a.left + a.width / 2 - left, 0, r.width)}px ${up ? '100%' : '0%'}` };
  };
  // the card's rows (looking through display: contents holders, e.g. React / Vue content)
  const rows = () => [...card.querySelector('.gk-hcard__in').children].flatMap((c) => (getComputedStyle(c).display === 'contents' ? [...c.children] : [c]));
  const rise = () => { if (!RM()) g.fromTo(rows(), { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }); };
  const fill = (content) => {
    const box = card.querySelector('.gk-hcard__in');
    if (content instanceof Node) { box.innerHTML = ''; box.append(content); } else box.innerHTML = content ?? '';
    card.classList.remove('gk-is-loading');
  };

  const open = (trigger) => {
    clearTimeout(openT); clearTimeout(closeT);
    if (dead || !trigger || trigger === cur) return api;
    const moving = !!card && !!cur;
    if (cur) cur.removeAttribute('aria-describedby');
    cur = trigger;
    if (!card) {
      card = document.createElement('div');
      card.className = `gk-hcard ${o.className}`.trim(); card.id = id;
      card.innerHTML = '<div class="gk-hcard__in"></div>';
      host().append(card);
      card.addEventListener('pointerenter', () => clearTimeout(closeT));
      card.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') later(); });
      layer = { kind: 'hcard', el: card, anchor: trigger, close: () => close() };
      stack.push(layer);
      document.addEventListener('pointerdown', outside, true);
    }
    layer.anchor = trigger;
    trigger.setAttribute('aria-describedby', id);
    const n = ++ask;
    let content;
    try { content = o.content?.(trigger); } catch { content = ''; }
    const was = moving ? card.getBoundingClientRect() : null;
    if (content && typeof content.then === 'function') {
      card.classList.add('gk-is-loading');
      card.querySelector('.gk-hcard__in').innerHTML = '<span class="gk-hcard__shimmer"></span><span class="gk-hcard__shimmer"></span><span class="gk-hcard__shimmer gk-is-short"></span>';
      content.then((c) => { if (!dead && n === ask && cur === trigger) { fill(c); place(trigger, false); rise(); } }, () => { if (n === ask) close(); });
    } else fill(content);
    const { origin } = place(trigger, false);
    if (moving && was && !RM()) {
      // glide from where the card was to the new name, resizing on the way
      const now = card.getBoundingClientRect();
      g.fromTo(card, { x: was.left - now.left, y: was.top - now.top, height: was.height }, { x: 0, y: 0, height: now.height, duration: 0.38, ease: 'power3.out', clearProps: 'transform,height' });
      rise();
    } else if (!moving) {
      if (!RM()) M.popIn(card, origin);
      rise();
    }
    o.onOpen?.(trigger, card);
    return api;
  };
  const close = () => {
    clearTimeout(openT); clearTimeout(closeT);
    if (!card) return api;
    const c = card, t = cur;
    card = null; cur = null; ask++;
    t?.removeAttribute('aria-describedby');
    const i = stack.indexOf(layer); if (i > -1) stack.splice(i, 1);
    layer = null;
    document.removeEventListener('pointerdown', outside, true);
    M.popOut(c, () => c.remove());
    o.onClose?.(t);
    return api;
  };
  const later = () => { clearTimeout(closeT); closeT = setTimeout(close, o.hideDelay); };
  const outside = (e) => { if (card && !card.contains(e.target) && !(cur && cur.contains(e.target))) close(); };

  const offs = roots.map((root) => {
    const enter = (e) => {
      if (e.pointerType === 'touch') return;
      const t = pick(e.target, root); if (!inside(t, root)) return;
      clearTimeout(closeT);
      if (t === cur) return;
      clearTimeout(openT);
      openT = setTimeout(() => open(t), card ? 60 : o.delay);   // already open: move across almost at once
    };
    const leave = (e) => {
      if (e.pointerType === 'touch') return;
      const t = pick(e.target, root); if (!inside(t, root)) return;
      if (t.contains(e.relatedTarget)) return;
      clearTimeout(openT);
      if (t === cur) later();
    };
    const focus = (e) => { const t = pick(e.target, root); if (inside(t, root) && t === e.target && t.matches(':focus-visible')) { clearTimeout(openT); openT = setTimeout(() => open(t), Math.min(o.delay, 300)); } };
    const blur = (e) => { const t = pick(e.target, root); if (inside(t, root) && t === cur && !card?.contains(e.relatedTarget)) later(); clearTimeout(openT); };
    const key = (e) => { if (e.key === 'Escape' && card) { e.stopPropagation(); close(); } };
    const tap = (e) => {
      if (!o.touch) return;
      const t = pick(e.target, root); if (!inside(t, root)) return;
      if (e.pointerType === 'touch' || matchMedia('(hover: none)').matches) { e.preventDefault(); t === cur ? close() : open(t); }
    };
    root.addEventListener('pointerover', enter);
    root.addEventListener('pointerout', leave);
    root.addEventListener('focusin', focus);
    root.addEventListener('focusout', blur);
    root.addEventListener('keydown', key);
    root.addEventListener('click', tap);
    return () => {
      root.removeEventListener('pointerover', enter);
      root.removeEventListener('pointerout', leave);
      root.removeEventListener('focusin', focus);
      root.removeEventListener('focusout', blur);
      root.removeEventListener('keydown', key);
      root.removeEventListener('click', tap);
    };
  });
  const onScroll = () => { if (card && cur) place(cur, false); };
  addEventListener('scroll', onScroll, { passive: true, capture: true });
  addEventListener('resize', onScroll, { passive: true });

  const api = {
    open: (t) => open($$(t)[0]), close,
    get isOpen() { return !!card; },
    get trigger() { return cur; },
    destroy() {
      dead = true; close();
      offs.forEach((f) => f());
      removeEventListener('scroll', onScroll, { capture: true });
      removeEventListener('resize', onScroll);
    },
  };
  return api;
};
