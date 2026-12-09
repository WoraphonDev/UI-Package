/* Leaderboard: a ranked list — best sellers, top of the team, busiest rooms — with a bar under each
   row that shows its value against the leader. Optional medals on the top three and avatars.
   How it moves: on first show the rows rise in one after another, the bars stretch out and the
   numbers count up. set(items) works out the new order and every row glides to its new place
   (FLIP: measured before and after, then slid with GSAP). Bars stretch or shrink, numbers count to
   the new value, rows that climbed flash and show “▲2” (rows that fell show a quiet “▼1”), rows that
   are new to the list slide in with a “New” mark and rows that leave fade away where they stood.
   The list's height follows. A polite live region sums up what changed (“Malee moved up to 1st”). */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc, av } from './core.js';
import { clamp, money, speak, takeOver, own } from './util.js';

const ord = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`; };
const WORDS = localized('leaderboard', {
  label: 'Leaderboard',
  place: (n) => ord(n),                       // “1st”, used in the announcements
  rank: (n) => `${ord(n)} place:`,            // read before each row (hidden)
  up: (n) => `up ${n}`, down: (n) => `down ${n}`,            // hidden text next to ▲2 / ▼1
  fresh: 'New', freshSr: 'new',               // the mark on a row that just joined (visible / read)
  movedUp: (label, place) => `${label} moved up to ${place}`,
  joined: (label, place) => `${label} joined at ${place}`,
  dropped: (label) => `${label} dropped off the list`,
  more: (n) => `${n} more ${n === 1 ? 'change' : 'changes'}`,
});
const decs = (v) => Math.min(4, (String(v).split('.')[1] || '').length);   // up to 4 (util's decimals() stops at 2): 4.125 counts to 4.125

/**
 * const lb = leaderboard(el, {
 *   items: [{ id, label, value, sub, avatar }],  // avatar: a person for av() — { name, ini, tone }
 *   max: 0,                  // rows shown (0 = all); a row that climbs into view slides in
 *   format: (v) => string,   // the number on each row (gets in-between values while it counts)
 *   bars: true,              // a bar under each row, the leader = full width
 *   medals: true,            // gold, silver and bronze marks on the top three ranks
 *   label: '',               // name for screen readers (default words.label)
 *   words: { label, place, rank, up, down, fresh, freshSr, movedUp, joined, dropped, more },
 * })
 * lb.set(items) · lb.setItems(items)   // rows glide to their new ranks, bars stretch, numbers count
 * lb.items        // [{ …item, rank }] in rank order · lb.el · lb.destroy()
 */
export const leaderboard = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], max: 0, format: null, bars: true, medals: true, label: '', words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const max = +o.max > 0 ? Math.round(+o.max) : Infinity;
  const fmt = money(o);
  const shown = (to) => { const d = decs(to); return (v) => fmt(d ? +v.toFixed(d) : Math.round(v)); };

  el.innerHTML = `<div class="gk-lbd${o.bars ? '' : ' gk-lbd--nobar'}"><ol class="gk-lbd__list" role="list" aria-label="${esc(o.label || W.label)}"></ol>`
    + '<span class="gk-lbd__sr" role="status" aria-live="polite"></span></div>';
  const root = el.firstElementChild, list = root.querySelector('.gk-lbd__list'), live = root.querySelector('.gk-lbd__sr[role="status"]');
  const say = (t) => speak(live, t);

  /* ---------- model ---------- */
  let all = [];                     // every item, in rank order
  const rows = new Map();           // id → row on show
  const norm = (list) => {
    const seen = new Set();
    return (list || []).filter(Boolean).map((it, i) => {
      let id = String(it.id ?? it.label ?? i);
      while (seen.has(id)) id += '~';
      seen.add(id);
      const v = +it.value;
      return { id, label: String(it.label ?? ''), value: Number.isFinite(v) ? v : 0, sub: it.sub == null ? '' : String(it.sub), avatar: it.avatar || null, raw: it, i };
    });
  };
  const rankOf = (list) => new Map(list.map((it, i) => [it.id, i + 1]));
  const sortAll = (list, prev) => list.sort((a, b) => b.value - a.value || (prev.get(a.id) ?? 1e9) - (prev.get(b.id) ?? 1e9) || a.i - b.i);

  /* ---------- rows ---------- */
  const make = (it) => {
    const li = document.createElement('li');
    li.className = 'gk-lbd__row'; li.dataset.id = it.id;
    li.innerHTML = '<span class="gk-lbd__flash" aria-hidden="true"></span>'
      + '<span class="gk-lbd__rank"><span class="gk-lbd__n" aria-hidden="true"></span><span class="gk-lbd__sr"></span></span>'
      + '<span class="gk-lbd__av"></span>'
      + '<span class="gk-lbd__body"><span class="gk-lbd__main"><span class="gk-lbd__name"></span><small class="gk-lbd__sub"></small></span>'
      + `<span class="gk-lbd__chg"></span><b class="gk-lbd__val">${esc(fmt(0))}</b>${o.bars ? '<span class="gk-lbd__bar" aria-hidden="true"><i></i></span>' : ''}</span>`;
    const q = (s) => li.querySelector(s);
    const r = { id: it.id, li, rank: 0, n: q('.gk-lbd__n'), rsr: q('.gk-lbd__rank .gk-lbd__sr'), rankEl: q('.gk-lbd__rank'), avEl: q('.gk-lbd__av'), name: q('.gk-lbd__name'), sub: q('.gk-lbd__sub'),
      chg: q('.gk-lbd__chg'), val: q('.gk-lbd__val'), bar: q('.gk-lbd__bar i'), flash: q('.gk-lbd__flash'), avKey: '' };
    rows.set(it.id, r);
    return r;
  };
  const fill = (r, it, rank) => {
    r.name.textContent = it.label;
    r.sub.textContent = it.sub;
    const key = it.avatar ? JSON.stringify([it.avatar.name, it.avatar.ini, it.avatar.tone]) : '';
    if (key !== r.avKey) { r.avKey = key; r.avEl.innerHTML = it.avatar ? av(it.avatar, 'sm') : ''; }
    r.n.textContent = String(rank);
    r.rsr.textContent = `${W.rank(rank)} `;
    r.rankEl.className = `gk-lbd__rank${o.medals && rank <= 3 ? ` gk-is-m${rank}` : ''}`;
    r.rank = rank;
  };
  const mark = (r, kind, d) => {
    r.chg.className = `gk-lbd__chg${kind ? ` gk-is-${kind}` : ''}`;
    r.chg.innerHTML = !kind ? ''
      : kind === 'new' ? `<span aria-hidden="true">${esc(W.fresh)}</span><span class="gk-lbd__sr">${esc(W.freshSr)}</span>`
        : `<span aria-hidden="true">${kind === 'up' ? '▲' : '▼'}${d}</span><span class="gk-lbd__sr">${esc(kind === 'up' ? W.up(d) : W.down(d))}</span>`;
  };
  const leave = (r, lr) => {
    rows.delete(r.id);
    const li = r.li, b = li.getBoundingClientRect();
    g.killTweensOf([li, r.bar, r.flash, r.chg]);
    if (RM()) { li.remove(); return; }
    li.classList.add('gk-is-leaving'); li.setAttribute('aria-hidden', 'true');
    g.set(li, { clearProps: 'transform' });
    Object.assign(li.style, { position: 'absolute', top: `${b.top - lr.top}px`, left: `${b.left - lr.left}px`, width: `${b.width}px`, margin: '0' });
    g.to(li, { opacity: 0, x: -14, duration: 0.32, ease: 'power2.in', onComplete: () => li.remove() });
  };

  /* ---------- show a list: first time, or a change ---------- */
  let firstDone = false;
  const sync = (items) => {
    const first = !firstDone;
    firstDone = true;
    const prevAll = rankOf(all);   // ranks before this change (rows beyond max included)
    all = sortAll(norm(items), prevAll);
    const next = all.slice(0, max === Infinity ? all.length : max);
    const topV = Math.max(0, ...all.map((it) => it.value));
    root.classList.toggle('gk-lbd--av', next.some((it) => it.avatar));

    // First: where every row is now (as seen, mid-glide included)
    const lr = list.getBoundingClientRect(), h0 = list.offsetHeight, before = new Map();
    rows.forEach((r) => before.set(r.id, r.li.getBoundingClientRect().top));
    const keep = new Set(next.map((it) => it.id)), dropped = [];
    rows.forEach((r) => { if (!keep.has(r.id)) { dropped.push(r.name.textContent); leave(r, lr); } });

    // Last: the new order in the DOM
    const fresh = [];
    next.forEach((it, i) => {
      const rank = i + 1, was = prevAll.get(it.id);
      let r = rows.get(it.id);
      if (r) { g.killTweensOf([r.li, r.n, r.chg, r.flash]); g.set([r.li, r.n, r.chg], { clearProps: 'transform,opacity,zIndex' }); g.set(r.flash, { opacity: 0 }); } else { r = make(it); fresh.push(r.li); }
      fill(r, it, rank);
      if (first) mark(r, '');
      else if (was == null) mark(r, 'new');
      else if (was > rank) mark(r, 'up', was - rank);
      else if (was < rank) mark(r, 'down', rank - was);
      else mark(r, '');
      list.append(r.li);
    });

    // Invert + play
    const animate = !RM();
    const h1 = list.offsetHeight;
    if (animate && !first && h0 !== h1) g.fromTo(list, { height: h0 }, { height: h1, duration: 0.5, ease: 'power3.inOut', clearProps: 'height' });
    if (animate && first) g.fromTo(fresh, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' });
    next.forEach((it, i) => {
      const r = rows.get(it.id), was = prevAll.get(it.id), climbed = !first && was != null && was > r.rank;
      const delay = first ? 0.1 + i * 0.06 : 0;
      // the number and the bar
      if (r.bar) g.killTweensOf(r.bar);
      M.count(r.val, it.value, shown(it.value), { duration: first ? 1.1 : 0.8, delay });
      if (r.bar) {
        const w = `${topV > 0 ? clamp((it.value / topV) * 100, 0, 100) : 0}%`;
        if (animate) g.to(r.bar, { width: w, duration: first ? 0.9 : 0.7, delay, ease: 'power3.out' }); else r.bar.style.width = w;
      }
      if (first || !animate) return;
      // the glide
      if (before.has(it.id)) {
        const dy = before.get(it.id) - r.li.getBoundingClientRect().top;
        if (Math.abs(dy) > 0.5) g.fromTo(r.li, { y: dy, zIndex: climbed ? 3 : 2 }, { y: 0, duration: 0.65, ease: 'back.out(1.1)', clearProps: 'transform,zIndex' });
      } else g.fromTo(r.li, { opacity: 0, x: 28 }, { opacity: 1, x: 0, duration: 0.5, delay: 0.18, ease: 'power3.out', clearProps: 'opacity,transform' });
      // climbers flash, marks pop in
      if (climbed) {
        g.fromTo(r.flash, { opacity: 0 }, { keyframes: { opacity: [0, 1, 1, 0] }, duration: 1.5, delay: 0.25, ease: 'none' });
        M.flash(r.val);
      }
      if (r.chg.firstChild) g.fromTo(r.chg, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, delay: 0.4, ease: 'back.out(3)', clearProps: 'transform,opacity' });
      if (was != null && was !== r.rank) g.fromTo(r.n, { yPercent: was > r.rank ? 70 : -70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, delay: 0.2, ease: 'power3.out', clearProps: 'transform,opacity' });
    });

    // Tell screen readers what changed
    if (first) return;
    const msgs = [];
    next.forEach((it, i) => {
      const was = prevAll.get(it.id), place = W.place(i + 1);
      if (was == null) msgs.push(W.joined(it.label, place));
      else if (was > i + 1) msgs.push(W.movedUp(it.label, place));
    });
    dropped.forEach((label) => msgs.push(W.dropped(label)));
    say(msgs.length ? `${msgs.slice(0, 3).join('. ')}${msgs.length > 3 ? `. ${W.more(msgs.length - 3)}` : ''}.` : '');
  };

  sync(o.items);

  const api = {
    root,
    el: root,
    /** Every item in rank order, with its rank. */
    get items() { return all.map((it, i) => ({ ...it.raw, rank: i + 1 })); },
    set(items) { sync(items); return api; },
    setItems(items) { return api.set(items); },
    destroy() {
      rows.forEach((r) => M.count(r.val, 0, String, { duration: 0 }));   // stops any count still running
      g.killTweensOf([root, list, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };
  return own(el, api);
};
