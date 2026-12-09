/* Activity timeline: a vertical list of things that happened — who did what, and when — newest at
   the top. Each event has a round mark on a thin line: an icon in a tinted circle, the person's
   avatar, or a small dot. How it moves: when the list first shows (by default when it scrolls into
   view) the line draws down from mark to mark and each event rises in just after the line reaches
   it. add() puts a new event at the top: the others slide down to make room (measured before and
   after, then glided with GSAP), the new one pops in and its line grows down to the next mark.
   The newest event's mark wears a soft halo. Times read “5 min ago” and keep themselves up to date
   (Intl.RelativeTimeFormat, any language), or write your own with format(). New events are read
   out politely. With reduced motion everything is simply there, with no movement. */
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, av } from './core.js';
import { speak, takeOver, own } from './util.js';

const WORDS = localized('activity', {
  label: 'Activity',
  now: 'Just now',
  added: (text) => `New: ${text}`,   // read out after add()
  more: (n) => `and ${n} more`,      // when add() brings several at once
});
const TONES = ['accent', 'good', 'warn', 'bad', 'plain', 'indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];

/**
 * const feed = activity(el, {
 *   items: [{
 *     id, time,                       // Date | ms | ISO string (default: now)
 *     who: 'Pim' | { name, ini, tone },   // shown in bold before the text; an object also gives an avatar
 *     what: 'approved the order',     // plain text
 *     title: 'Delivered',             // bold text instead of the name (for status events with no person)
 *     detail: 'Order #1042 · ฿450',   // optional second line
 *     icon: 'check', tone: 'good',    // the mark: an icon in a tinted circle (tone: accent good warn bad plain indigo teal…)
 *     html,                           // trusted markup instead of who + what
 *   }],
 *   marks: 'auto' | 'icon' | 'avatar' | 'dot',   // auto: icon if it has one, else the avatar, else a dot
 *   latest: true,                     // halo on the newest mark
 *   max: 0,                           // keep at most this many (0 = all); the oldest fade out at the bottom
 *   intro: 'view' | true | false,     // draw the line + rise in: when it scrolls into view, at once, or not at all
 *   locale: undefined,                // for the relative times ('th', 'en-GB'…)
 *   format: (date) => string,         // your own time text instead
 *   refresh: 30,                      // seconds between time updates (0 = never)
 *   label: '',                        // name for screen readers (default words.label)
 *   words: { label, now, added, more },
 * })
 * feed.add(item | items)   // at the top, with a smooth push-down
 * feed.remove(id) · feed.set(items) · feed.setItems(items) · feed.play() (draw it again) · feed.items · feed.root · feed.el · feed.destroy()
 */
export const activity = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], marks: 'auto', latest: true, max: 0, intro: 'view', locale: getLocale(), format: null, refresh: 30, label: '', words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const max = +o.max > 0 ? Math.round(+o.max) : Infinity;
  let seq = 0, list = [], dead = false, io = null, timer = 0;

  el.innerHTML = `<div class="gk-act${o.latest ? ' gk-act--latest' : ''}"><ol class="gk-act__list" role="list" aria-label="${esc(o.label || W.label)}"></ol>`
    + '<span class="gk-act__sr" role="status" aria-live="polite"></span></div>';
  const root = el.firstElementChild, ol = root.querySelector('.gk-act__list'), live = root.querySelector('.gk-act__sr');
  const say = (t) => speak(live, t);

  /* ---------- time ---------- */
  const toMs = (t) => (t == null ? Date.now() : t instanceof Date ? t.getTime() : typeof t === 'number' ? t : (Date.parse(t) || Date.now()));
  const when = (ms) => {
    if (o.format) return String(o.format(new Date(ms)));
    const s = Math.max(0, (Date.now() - ms) / 1000), L = o.locale;
    const rtf = new Intl.RelativeTimeFormat(L, { numeric: 'auto', style: 'short' });
    if (s < 45) return W.now;
    if (s < 3600) return rtf.format(-Math.max(1, Math.round(s / 60)), 'minute');
    if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
    if (s < 86400 * 7) return rtf.format(-Math.round(s / 86400), 'day');
    return new Intl.DateTimeFormat(L, { day: 'numeric', month: 'short' }).format(ms);
  };
  const stamp = (it, li) => {
    const t = li.querySelector('.gk-act__time'), d = new Date(it.ms);
    t.textContent = when(it.ms); t.dateTime = d.toISOString();
    t.title = new Intl.DateTimeFormat(o.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(d);
  };

  /* ---------- rows ---------- */
  const norm = (it) => ({ ...it, id: it.id != null ? String(it.id) : `a${++seq}`, ms: toMs(it.time) });
  const pub = (it) => { const { ms, li, ...rest } = it; return rest; };
  const tone = (t) => (TONES.includes(t) ? t : 'accent');
  const whoName = (it) => (it.title != null ? String(it.title) : it.who == null ? '' : typeof it.who === 'string' ? it.who : it.who.name || '');
  const plain = (it) => {
    if (it.html != null) { const d = document.createElement('div'); d.innerHTML = it.html; return d.textContent.trim(); }
    return `${whoName(it)} ${it.what ?? ''}`.trim();
  };
  const mark = (it) => {
    const kind = o.marks === 'auto' ? (it.icon ? 'icon' : it.who && typeof it.who === 'object' ? 'avatar' : 'dot') : o.marks;
    if (kind === 'avatar' && it.who && typeof it.who === 'object') return `<span class="gk-act__mark gk-act__mark--av">${av(it.who, 'sm')}</span>`;
    if (kind === 'icon' || (kind === 'avatar' && it.icon)) return `<span class="gk-act__mark gk-act__tone--${tone(it.tone)}">${icon(it.icon || 'check')}</span>`;
    return `<span class="gk-act__mark gk-act__mark--dot gk-act__tone--${tone(it.tone)}"></span>`;
  };
  const make = (it) => {
    const li = document.createElement('li');
    li.className = 'gk-act__row'; li.dataset.id = it.id;
    const text = it.html != null ? it.html : `${whoName(it) ? `<b>${esc(whoName(it))}</b> ` : ''}${esc(it.what ?? '')}`;
    li.innerHTML = `<span class="gk-act__rail" aria-hidden="true">${mark(it)}<i class="gk-act__seg"></i></span>`
      + `<div class="gk-act__body"><div class="gk-act__head"><p class="gk-act__text">${text}</p><time class="gk-act__time"></time></div>`
      + `${it.detail ? `<p class="gk-act__detail">${esc(it.detail)}</p>` : ''}</div>`;
    stamp(it, li);
    it.li = li;
    return li;
  };
  const markLatest = () => list.forEach((it, i) => it.li.classList.toggle('gk-is-latest', i === 0));
  const parts = (li) => ({ seg: li.querySelector('.gk-act__seg'), mk: li.querySelector('.gk-act__mark'), body: li.querySelector('.gk-act__body') });

  /* ---------- the intro: line draws down, events rise in after it ---------- */
  let introTl = null;
  const play = () => {
    introTl?.kill();
    const rows = list.map((it) => it.li);
    g.killTweensOf(rows.flatMap((li) => Object.values(parts(li))));
    if (RM() || !rows.length) { rows.forEach((li) => g.set(Object.values(parts(li)), { clearProps: 'all' })); return null; }
    const tl = g.timeline({ onComplete: () => rows.forEach((li) => g.set(Object.values(parts(li)), { clearProps: 'all' })) });
    rows.forEach((li, i) => {
      const { seg, mk, body } = parts(li), at = i * 0.16;
      tl.fromTo(mk, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.6)' }, at)
        .fromTo(body, { opacity: 0, y: 10, x: -6 }, { opacity: 1, y: 0, x: 0, duration: 0.5, ease: 'power3.out' }, at + 0.04)
        .fromTo(seg, { scaleY: 0 }, { scaleY: 1, duration: 0.2, ease: 'none' }, at + 0.06);
    });
    introTl = tl;
    return tl;
  };
  const hideAll = () => list.forEach((it) => { const { seg, mk, body } = parts(it.li); g.set(mk, { scale: 0, opacity: 0 }); g.set(body, { opacity: 0 }); g.set(seg, { scaleY: 0 }); });

  /* ---------- trim to max ---------- */
  const trim = (animate) => {
    while (list.length > max) {
      const it = list.pop(), li = it.li;
      g.killTweensOf([li, ...Object.values(parts(li))]);
      if (!animate) { li.remove(); continue; }
      li.classList.add('gk-is-leaving'); li.setAttribute('aria-hidden', 'true');
      g.to(li, { opacity: 0, y: 8, height: 0, paddingBottom: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => li.remove() });
    }
  };

  /* ---------- add at the top ---------- */
  const add = (items) => {
    if (dead) return api;
    const fresh = (Array.isArray(items) ? items : [items]).filter(Boolean).map(norm).sort((a, b) => b.ms - a.ms);
    if (!fresh.length) return api;
    introTl?.progress(1);
    const animate = !RM();
    const before = new Map(list.map((it) => [it.id, it.li.getBoundingClientRect().top]));
    const h0 = ol.offsetHeight;
    // the same id again replaces the old row
    fresh.forEach((it) => { const k = list.findIndex((x) => x.id === it.id); if (k > -1) { list[k].li.remove(); list.splice(k, 1); } });
    for (let i = fresh.length - 1; i >= 0; i--) { list.unshift(fresh[i]); ol.prepend(make(fresh[i])); }
    markLatest();
    trim(animate);
    say(`${W.added(plain(fresh[0]))}${fresh.length > 1 ? ` ${W.more(fresh.length - 1)}` : ''}`);
    if (!animate) return api;
    const h1 = ol.offsetHeight;
    if (h1 !== h0) g.fromTo(ol, { height: h0 }, { height: h1, duration: 0.55, ease: 'power3.inOut', clearProps: 'height' });
    // the rows that were there glide down
    list.forEach((it) => {
      if (!before.has(it.id)) return;
      const dy = before.get(it.id) - it.li.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) g.fromTo(it.li, { y: dy }, { y: 0, duration: 0.6, ease: 'power3.inOut', clearProps: 'transform' });
    });
    // the new ones pop in, their line grows down to the next mark
    fresh.forEach((it, i) => {
      if (!it.li.isConnected) return;
      const { seg, mk, body } = parts(it.li), at = 0.18 + i * 0.1;
      g.fromTo(mk, { scale: 0 }, { scale: 1, duration: 0.55, delay: at, ease: 'back.out(2.8)', clearProps: 'transform' });
      g.fromTo(body, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.5, delay: at + 0.05, ease: 'power3.out', clearProps: 'opacity,transform' });
      g.fromTo(seg, { scaleY: 0 }, { scaleY: 1, duration: 0.45, delay: at + 0.2, ease: 'power2.out', clearProps: 'transform' });
    });
    return api;
  };

  const set = (items) => {
    introTl?.kill();
    list.forEach((it) => g.killTweensOf([it.li, ...Object.values(parts(it.li))]));
    ol.innerHTML = '';
    list = (items || []).filter(Boolean).map(norm).sort((a, b) => b.ms - a.ms);
    list.forEach((it) => ol.append(make(it)));
    markLatest();
    trim(false);
  };

  /* ---------- start ---------- */
  set(o.items);
  if (o.intro && !RM() && list.length) {
    if (o.intro === 'view' && typeof IntersectionObserver === 'function') {
      hideAll();
      io = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) { io.disconnect(); io = null; play(); } }, { threshold: 0.2 });
      io.observe(root);
    } else play();
  }
  if (+o.refresh > 0) timer = setInterval(() => list.forEach((it) => stamp(it, it.li)), +o.refresh * 1000);

  const api = {
    root,
    el: root,
    /** The events, newest first. */
    get items() { return list.map(pub); },
    add,
    remove(id) {
      const k = list.findIndex((x) => x.id === String(id));
      if (k < 0) return api;
      const [it] = list.splice(k, 1), li = it.li;
      markLatest();
      if (RM()) { li.remove(); return api; }
      g.killTweensOf([li, ...Object.values(parts(li))]);
      li.setAttribute('aria-hidden', 'true');
      g.to(li, { opacity: 0, x: -12, height: 0, paddingBottom: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => li.remove() });
      return api;
    },
    set(items) { set(items); return api; },
    setItems(items) { return api.set(items); },
    play() { io?.disconnect(); io = null; play(); return api; },
    destroy() {
      dead = true; io?.disconnect(); clearInterval(timer); introTl?.kill();
      g.killTweensOf([ol, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
