/* Notification feed: a list of notifications, newest first, grouped by day. Unread ones carry a dot;
   opening one, or "Mark all as read", lets the dots go (one after another, top to bottom).
   A new notification slides in at the top. If the reader has scrolled down, the list stays still
   and a "2 new" pill waits at the top instead. Rows can carry buttons (Accept / Decline) that show
   their own progress and then turn into a short result ("Accepted"), and rows can be dismissed. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, av, bindTabs } from './core.js';
import { clamp, speak, takeOver, own } from './util.js';

const WORDS = localized('notifications', {
  title: 'Notifications', all: 'All', unread: 'Unread', markAll: 'Mark all as read',
  today: 'Today', yesterday: 'Yesterday', earlier: 'Earlier', now: 'Just now',
  empty: 'No notifications', emptyBody: 'New ones will show up here.',
  emptyUnread: 'You’re all caught up', emptyUnreadBody: 'Nothing unread right now.',
  newer: (n) => `${n} new`, dismiss: 'Dismiss', unreadMark: 'Unread',
  fresh: (t) => `New notification: ${t}`, allRead: 'All marked as read', dismissed: 'Dismissed',
  failed: 'That didn’t work. Please try again.',
});
const ORDER = ['today', 'yesterday', 'earlier', 'all'];
const TONES = ['accent', 'good', 'warn', 'bad', 'plain', 'indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];

/**
 * const nf = notifications(el, {
 *   items: [{
 *     id, time,                   // Date | ms | ISO string (default: now)
 *     title, body, meta,          // plain text; meta is a small word after the time ("Roadmap")
 *     person: { name, ini, tone },// avatar + the name in bold before the title
 *     icon: 'chat', tone: 'accent'|'good'|'warn'|'bad'|'plain'|'indigo'…,   // icon tile, or a small badge on the avatar
 *     html,                       // trusted markup instead of person + title
 *     href,                       // the row becomes a link
 *     read: false,
 *     actions: [{ id: 'accept', label: 'Accept', variant: 'primary', done: 'Accepted' }],
 *     dismissible: true,
 *   }],
 *   group: true,                  // Today · Yesterday · Earlier
 *   filter: 'all' | 'unread',
 *   header: true, tabs: true, markAll: true, dismissible: true,
 *   height: 420,                  // the list scrolls past this; 0 = grow with the list
 *   plain: false,                 // no border or background (for inside a popover or a card)
 *   locale: undefined, when: (date) => string,   // your own time text
 *   words: { title, all, unread, markAll, today, yesterday, earlier, now, empty, … },
 *   onOpen(item, nf), onAction(item, actionId, nf) → Promise<string | false | void>,
 *   onDismiss(item, nf), onChange(unreadCount, nf)
 * })
 * nf.items · nf.unread · nf.filter · nf.add(item | items) · nf.update(id, patch) · nf.read(id | ids, read = true)
 * nf.readAll() · nf.remove(id) · nf.setFilter('unread') · nf.setItems(items) · nf.el · nf.destroy()
 */
export const notifications = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { items: [], group: true, filter: 'all', header: true, tabs: true, markAll: true, dismissible: true, height: 420, plain: false,
    locale: getLocale(), when: null, emptyIcon: 'bell', onOpen: null, onAction: null, onDismiss: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const calls = [];
  let filter = o.filter === 'unread' ? 'unread' : 'all', list = [], pending = [], seq = 0, dead = false;
  const els = new Map(), groups = new Map(), keep = new Set();

  const h = o.height ? (typeof o.height === 'number' ? `${o.height}px` : o.height) : 'none';
  el.innerHTML = `<div class="gk-nf${o.plain ? ' gk-nf--plain' : ''}"${styleAttr(`--gk-nf-h:${esc(h)}`)}>`
    + (o.header ? `<div class="gk-nf__head"><b class="gk-nf__h">${esc(W.title)}</b>${o.markAll ? `<button type="button" class="gk-nf__all">${icon('check')}<span>${esc(W.markAll)}</span></button>` : ''}</div>` : '')
    + (o.tabs ? `<div class="gk-tabs gk-nf__tabs" role="tablist" data-tabs="nf"><span class="gk-tabs__line"></span>`
      + `<button type="button" role="tab" data-v="all" aria-selected="${filter === 'all'}">${esc(W.all)}</button>`
      + `<button type="button" role="tab" data-v="unread" aria-selected="${filter === 'unread'}">${esc(W.unread)}<span class="gk-badge gk-badge--accent gk-nf__count" hidden></span></button></div>` : '')
    + `<div class="gk-nf__scroll"><button type="button" class="gk-nf__pill" hidden>${icon('arrowR')}<span></span></button>`
    + `<div class="gk-nf__groups"></div><div class="gk-nf__empty" hidden></div></div><span class="gk-nf__sr" role="status"></span></div>`;
  const root = el.firstElementChild, scroll = root.querySelector('.gk-nf__scroll'), wrap = root.querySelector('.gk-nf__groups');
  const pill = root.querySelector('.gk-nf__pill'), emptyEl = root.querySelector('.gk-nf__empty'), countEl = root.querySelector('.gk-nf__count');
  const allBtn = root.querySelector('.gk-nf__all'), tabsEl = root.querySelector('.gk-nf__tabs');
  const say = (t) => speak(root.querySelector('.gk-nf__sr'), t);

  /* ---------- time ---------- */
  const toMs = (t) => (t == null ? Date.now() : t instanceof Date ? t.getTime() : typeof t === 'number' ? t : (Date.parse(t) || Date.now()));
  const dayStart = (k) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + k); return d.getTime(); };
  const groupOf = (it) => (!o.group ? 'all' : it.ms >= dayStart(0) ? 'today' : it.ms >= dayStart(-1) ? 'yesterday' : 'earlier');
  const when = (ms) => {
    if (o.when) return String(o.when(new Date(ms)));
    const s = Math.max(0, (Date.now() - ms) / 1000), L = o.locale;
    const rtf = new Intl.RelativeTimeFormat(L, { numeric: 'auto', style: 'short' });
    const clock = (x) => new Intl.DateTimeFormat(L, { hour: 'numeric', minute: '2-digit' }).format(x);
    if (s < 45) return W.now;
    if (s < 3600) return rtf.format(-Math.max(1, Math.round(s / 60)), 'minute');
    if (ms >= dayStart(0)) return rtf.format(-Math.round(s / 3600), 'hour');
    if (ms >= dayStart(-1)) return o.group ? clock(ms) : `${rtf.format(-1, 'day')}, ${clock(ms)}`;
    return new Intl.DateTimeFormat(L, ms >= dayStart(-6) ? { weekday: 'short', hour: 'numeric', minute: '2-digit' } : { day: 'numeric', month: 'short' }).format(ms);
  };

  /* ---------- items ---------- */
  const norm = (it) => { const ms = toMs(it.time); return { ...it, id: it.id != null ? String(it.id) : `n${++seq}`, ms, time: it.time ?? new Date(ms), read: !!it.read }; };
  const pub = (it) => { const { ms, ...rest } = it; return rest; };
  const byId = (id) => list.find((x) => x.id === String(id));
  const unread = () => list.filter((x) => !x.read).length;
  const shows = (it) => filter === 'all' || !it.read || keep.has(it.id);
  const tone = (t) => (TONES.includes(t) ? t : 'accent');
  const plainTitle = (it) => { if (it.html != null) { const d = document.createElement('div'); d.innerHTML = it.html; return d.textContent.trim(); } return `${it.person ? `${it.person.name} ` : ''}${it.title ?? ''}`.trim(); };

  const lead = (it) => it.person
    ? `<span class="gk-nf__lead">${av(it.person)}${it.icon ? `<span class="gk-nf__badge gk-nf__tone--${tone(it.tone)}">${icon(it.icon)}</span>` : ''}</span>`
    : `<span class="gk-nf__lead"><span class="gk-nf__ic gk-nf__tone--${tone(it.tone)}">${icon(it.icon || 'bell')}</span></span>`;
  const doneHtml = (t) => `<div class="gk-nf__done">${icon('check')}<span>${esc(t)}</span></div>`;
  const acts = (it) => (it.done ? doneHtml(it.done) : it.actions?.length
    ? `<div class="gk-nf__acts">${it.actions.map((a) => `<button type="button" class="gk-btn gk-btn--sm${a.variant ? ` gk-btn--${esc(a.variant)}` : ''} gk-nf__act" data-act="${esc(a.id)}">${esc(a.label)}</button>`).join('')}</div>` : '');
  const rowHtml = (it) => {
    const [a, b] = it.href ? [`<a class="gk-nf__main" href="${esc(it.href)}">`, '</a>'] : ['<button type="button" class="gk-nf__main">', '</button>'];
    const title = it.html != null ? it.html : `${it.person ? `<b>${esc(it.person.name)}</b> ` : ''}${esc(it.title ?? '')}`;
    return `<div class="gk-nf__in">${lead(it)}<div class="gk-nf__text">${a}<span class="gk-nf__unr">${esc(W.unreadMark)}: </span><span class="gk-nf__title">${title}</span>${b}`
      + `${it.body ? `<p class="gk-nf__body">${esc(it.body)}</p>` : ''}`
      + `<span class="gk-nf__meta"><time class="gk-nf__time"></time>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}</span>${acts(it)}</div>`
      + `<i class="gk-nf__dot" aria-hidden="true"></i>`
      + `${o.dismissible && it.dismissible !== false ? `<button type="button" class="gk-nf__x" aria-label="${esc(W.dismiss)}">${icon('close')}</button>` : ''}</div>`;
  };
  const stamp = (it, li) => {
    const t = li.querySelector('.gk-nf__time'), d = new Date(it.ms);
    t.textContent = when(it.ms); t.dateTime = d.toISOString();
    t.title = new Intl.DateTimeFormat(o.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(d);
  };
  /** Unread look: tint + dot. animate: the dot pops in or lets go. */
  const paint = (it, li, animate = false, delay = 0) => {
    li.classList.toggle('gk-is-unread', !it.read);
    li.querySelector('.gk-nf__unr').hidden = it.read;
    const dot = li.querySelector('.gk-nf__dot');
    g.killTweensOf(dot);
    if (!animate || RM()) g.set(dot, { scale: it.read ? 0 : 1 });
    else if (it.read) g.to(dot, { scale: 0, duration: 0.28, delay, ease: 'back.in(2.2)' });
    else g.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.45, delay, ease: 'back.out(3)' });
  };
  const makeRow = (it) => {
    const li = document.createElement('li');
    li.className = 'gk-nf__row'; li.dataset.id = it.id; li.innerHTML = rowHtml(it);
    stamp(it, li); paint(it, li); els.set(it.id, li);
    return li;
  };

  /* ---------- groups ---------- */
  const groupEl = (key) => {
    let s = groups.get(key);
    if (s) return [s, false];
    s = document.createElement('section'); s.className = 'gk-nf__grp'; s.dataset.g = key;
    s.innerHTML = `${key !== 'all' ? `<h4 class="gk-nf__gh">${esc(W[key])}</h4>` : ''}<ul class="gk-nf__list" role="list"></ul>`;
    const next = ORDER.slice(ORDER.indexOf(key) + 1).map((k) => groups.get(k)).find(Boolean);
    wrap.insertBefore(s, next || null); groups.set(key, s);
    return [s, true];
  };
  /** Put a row in its group, in time order (list is already sorted newest first). */
  const place = (it) => {
    const key = groupOf(it), [s, made] = groupEl(key), ul = s.querySelector('.gk-nf__list');
    const li = els.get(it.id) || makeRow(it), i = list.indexOf(it), next = list[i + 1];
    ul.insertBefore(li, next && groupOf(next) === key ? els.get(next.id) : null);
    li.hidden = !shows(it);
    if (made) s.hidden = li.hidden;
    return { li, s, made };
  };
  const insert = (it) => { let i = list.findIndex((x) => x.ms < it.ms); if (i < 0) i = list.length; list.splice(i, 0, it); return place(it); };

  /* ---------- show / hide with a height tween ---------- */
  const collapse = (node, done) => {
    node.__want = false;
    if (RM() || node.hidden || !node.offsetHeight) { node.hidden = true; done?.(); return; }
    g.killTweensOf(node);
    g.to(node, { height: 0, opacity: 0, duration: 0.28, ease: 'power2.inOut', onComplete: () => { if (node.__want === false) node.hidden = true; g.set(node, { clearProps: 'height,opacity' }); done?.(); } });
  };
  const expand = (node, delay = 0) => {
    node.__want = true;
    const was = node.hidden; node.hidden = false;
    if (RM()) { g.set(node, { clearProps: 'height,opacity' }); return; }
    g.killTweensOf(node);
    if (was) g.set(node, { height: 0, opacity: 0 });
    g.to(node, { height: 'auto', opacity: 1, duration: 0.38, delay, ease: 'power3.out', clearProps: 'height,opacity' });
  };
  const showEmpty = (animate) => {
    const none = !list.some(shows), was = !emptyEl.hidden;
    if (none) {
      const u = filter === 'unread' && list.length;
      emptyEl.innerHTML = `<div class="gk-empty"><span class="gk-empty__icon">${icon(u ? 'check' : o.emptyIcon)}</span><b>${esc(u ? W.emptyUnread : W.empty)}</b><p>${esc(u ? W.emptyUnreadBody : W.emptyBody)}</p></div>`;
    }
    emptyEl.hidden = !none;
    if (none && !was && animate && !RM()) g.fromTo(emptyEl.firstChild, { y: 8, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, delay: 0.2, ease: 'power3.out', clearProps: 'all' });
  };
  /** Bring rows and groups in line with the filter; empty groups go away. */
  const refresh = (animate = true) => {
    for (const [key, s] of groups) {
      const rows = [...s.querySelectorAll('.gk-nf__row')];
      if (!rows.length) { groups.delete(key); collapse(s, () => s.remove()); continue; }
      const want = rows.map((li) => shows(byId(li.dataset.id))), any = want.includes(true);
      if (!any) { if (!s.hidden) collapse(s, () => rows.forEach((li) => { li.hidden = true; })); else rows.forEach((li) => { li.hidden = true; }); continue; }
      if (s.hidden || s.__want === false) { rows.forEach((li, k) => { li.hidden = !want[k]; li.__want = want[k]; }); animate ? expand(s) : (s.hidden = false, s.__want = true); continue; }
      rows.forEach((li, k) => { if (want[k] && (li.hidden || li.__want === false)) animate ? expand(li) : (li.hidden = false, li.__want = true); else if (!want[k] && !li.hidden) animate ? collapse(li) : (li.hidden = true); });
    }
    showEmpty(animate);
  };

  /* ---------- counts ---------- */
  let lastCount = null;
  const sync = (tell = true) => {
    const n = unread();
    if (countEl) {
      countEl.hidden = !n;
      if (n && lastCount !== null && n !== lastCount && !RM()) g.fromTo(countEl, { scale: 1.4 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
      countEl.textContent = n;
    }
    if (allBtn) allBtn.disabled = !n;
    const changed = n !== lastCount; lastCount = n;
    if (tell && changed) o.onChange?.(n, api);
  };

  /* ---------- build ---------- */
  const build = (animate) => {
    g.killTweensOf(wrap.querySelectorAll('*'));
    wrap.replaceChildren(); els.clear(); groups.clear(); keep.clear(); pending = []; pill.hidden = true;
    list.sort((a, b) => b.ms - a.ms).forEach(place);
    for (const s of groups.values()) s.hidden = ![...s.querySelectorAll('.gk-nf__row')].some((li) => !li.hidden);
    showEmpty(false); sync(false);
    if (animate && !RM()) {
      const rows = $$('.gk-nf__row', wrap).filter((li) => !li.hidden).slice(0, 10).map((li) => li.firstChild);
      g.from(rows, { y: 10, opacity: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  };
  list = (o.items || []).map(norm);
  build(true);

  /* ---------- actions ---------- */
  const setRead = (id, read = true, delay = 0) => {
    const it = byId(id); if (!it || it.read === read) return false;
    it.read = read;
    if (read && filter === 'unread') keep.add(it.id);
    paint(it, els.get(it.id), true, delay);
    return true;
  };
  const visibleRow = (li) => li && !li.hidden && !li.closest('.gk-nf__grp').hidden;
  const readAll = () => {
    const ids = list.filter((x) => !x.read).map((x) => x.id);
    if (!ids.length) return;
    let k = 0;
    ids.forEach((id) => setRead(id, true, visibleRow(els.get(id)) ? Math.min(k++, 14) * 0.04 : 0));
    say(W.allRead); sync();
    if (filter === 'unread') {
      const go = () => { keep.clear(); refresh(true); };
      if (RM()) go(); else calls.push(g.delayedCall(0.3 + Math.min(k, 14) * 0.04, go));
    }
  };

  const showPill = () => {
    pill.querySelector('span').textContent = W.newer(pending.length);
    if (!pill.hidden) { M.pop(pill); return; }
    pill.hidden = false;
    if (!RM()) g.fromTo(pill, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  };
  const clearPending = () => {
    if (!pending.length) return;
    pending.forEach((id) => els.get(id)?.classList.add('gk-is-fresh'));
    pending = []; pill.hidden = true;
  };

  const add = (input) => {
    const arr = (Array.isArray(input) ? input : [input]).filter(Boolean).map(norm).filter((it) => !els.has(it.id));
    if (!arr.length) return [];
    const atTop = scroll.scrollTop <= 4, h0 = scroll.scrollHeight;
    const placed = arr.sort((a, b) => a.ms - b.ms).map(insert);
    const shown = placed.filter((p) => !p.li.hidden);
    if (atTop || scroll.scrollHeight <= scroll.clientHeight + 4) {
      shown.forEach(({ li, s, made }) => {
        li.classList.add('gk-is-fresh');
        if (made || s.hidden) { s.hidden = false; expand(s); } else expand(li);
      });
    } else {
      shown.forEach(({ s }) => { s.hidden = false; s.__want = true; });
      scroll.scrollTop += scroll.scrollHeight - h0;           // keep what the reader is looking at in place
      pending.push(...shown.map((p) => p.li.dataset.id)); if (shown.length) showPill();
    }
    showEmpty(true);
    const newest = arr[arr.length - 1];
    say(arr.length > 1 ? W.newer(arr.length) : W.fresh(plainTitle(newest)));
    sync();
    return arr.map(pub);
  };

  const remove = (id, user = false) => {
    const it = byId(id); if (!it) return false;
    const li = els.get(it.id);
    list = list.filter((x) => x !== it); els.delete(it.id); keep.delete(it.id); pending = pending.filter((x) => x !== it.id);
    if (!pending.length) pill.hidden = true;
    const gone = () => { li.remove(); refresh(true); };
    if (!visibleRow(li) || RM()) gone();
    else {
      li.__want = false; g.killTweensOf([li, li.firstChild]);
      g.timeline({ onComplete: gone })
        .to(li.firstChild, { x: 48, opacity: 0, duration: 0.22, ease: 'power2.in' })
        .to(li, { height: 0, duration: 0.26, ease: 'power2.inOut' });
    }
    if (user) { say(W.dismissed); o.onDismiss?.(pub(it), api); }
    sync();
    return true;
  };

  const runAction = async (it, btn) => {
    const a = (it.actions || []).find((x) => String(x.id) === btn.dataset.act), box = btn.closest('.gk-nf__acts');
    if (!a || box.classList.contains('gk-is-busy')) return;
    const btns = [...box.querySelectorAll('button')];
    const idle = () => { box.classList.remove('gk-is-busy'); btns.forEach((b) => { b.disabled = false; }); btn.classList.remove('gk-is-busy'); btn.removeAttribute('aria-busy'); };
    box.classList.add('gk-is-busy'); btns.forEach((b) => { b.disabled = true; }); btn.classList.add('gk-is-busy'); btn.setAttribute('aria-busy', 'true');
    let res;
    try { res = await o.onAction?.(pub(it), a.id, api); } catch {
      if (dead || !els.has(it.id)) return;
      idle(); M.shake(btn); btn.focus(); say(W.failed); return;
    }
    if (dead || !els.has(it.id)) return;
    if (res === false) { idle(); return; }
    setRead(it.id, true); sync();
    const label = typeof res === 'string' ? res : a.done;
    if (!label) { idle(); return; }
    it.done = label;
    const h0 = box.offsetHeight, back = box.contains(document.activeElement);
    box.insertAdjacentHTML('afterend', doneHtml(label));
    const done = box.nextElementSibling; box.remove(); say(label);
    if (back) els.get(it.id)?.querySelector('.gk-nf__main')?.focus({ preventScroll: true });
    if (RM()) return;
    g.fromTo(done, { height: h0, opacity: 0, y: 4 }, { height: 'auto', opacity: 1, y: 0, duration: 0.38, ease: 'power3.out', clearProps: 'all' });
    g.fromTo(done.querySelector('svg'), { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.5, delay: 0.08, ease: 'back.out(3)', clearProps: 'transform' });
  };

  /* ---------- events ---------- */
  on(wrap, 'click', (e) => {
    const li = e.target.closest('.gk-nf__row'); if (!li) return;
    const it = byId(li.dataset.id); if (!it) return;
    const act = e.target.closest('.gk-nf__act');
    if (act) { runAction(it, act); return; }
    if (e.target.closest('.gk-nf__x')) {
      const mains = $$('.gk-nf__main', wrap).filter((m) => visibleRow(m.closest('.gk-nf__row')));
      const i = mains.indexOf(li.querySelector('.gk-nf__main')), next = mains[i + 1] || mains[i - 1];
      if (li.contains(document.activeElement)) next?.focus({ preventScroll: true });
      remove(it.id, true); return;
    }
    if (e.target.closest('.gk-nf__main')) { if (setRead(it.id, true)) sync(); o.onOpen?.(pub(it), api); }
  });
  on(wrap, 'keydown', (e) => {
    const m = e.target.closest?.('.gk-nf__main'); if (!m) return;
    const mains = $$('.gk-nf__main', wrap).filter((x) => visibleRow(x.closest('.gk-nf__row'))), i = mains.indexOf(m);
    const go = (k) => { e.preventDefault(); mains[clamp(k, 0, mains.length - 1)]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(mains.length - 1);
    else if ((e.key === 'Delete' || e.key === 'Backspace') && m.closest('.gk-nf__row').querySelector('.gk-nf__x')) {
      e.preventDefault(); (mains[i + 1] || mains[i - 1])?.focus({ preventScroll: true }); remove(m.closest('.gk-nf__row').dataset.id, true);
    }
  });
  on(wrap, 'animationend', (e) => { e.target.closest('.gk-nf__row')?.classList.remove('gk-is-fresh'); });
  on(pill, 'click', () => { scroll.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); if (RM()) clearPending(); });
  on(scroll, 'scroll', () => { if (scroll.scrollTop <= 4) clearPending(); }, { passive: true });
  allBtn && on(allBtn, 'click', () => { M.pop(allBtn); readAll(); });

  const setFilter = (f, fromTab = false) => {
    f = f === 'unread' ? 'unread' : 'all';
    if (tabsEl && !fromTab) { const b = tabsEl.querySelector(`[data-v="${f}"]`); if (b.getAttribute('aria-selected') !== 'true') { b.click(); return; } }
    if (f === filter) return;
    filter = f; keep.clear(); clearPending(); scroll.scrollTop = 0; refresh(true);
  };
  if (tabsEl) bindTabs(tabsEl, (name, v) => setFilter(v, true));

  /* times tick on; a new day regroups everything */
  let day = dayStart(0);
  const timer = setInterval(() => {
    if (dayStart(0) !== day) { day = dayStart(0); build(false); return; }
    list.forEach((it) => { const li = els.get(it.id); if (li) stamp(it, li); });
  }, 30000);

  const api = {
    root, el: root,
    get items() { return list.map(pub); },
    get unread() { return unread(); },
    get filter() { return filter; },
    add,
    update(id, patch = {}) {
      const it = byId(id); if (!it) return false;
      const timeChanged = 'time' in patch;
      Object.assign(it, patch, { id: it.id });
      if (timeChanged) { it.ms = toMs(it.time); list.splice(list.indexOf(it), 1); const li = els.get(it.id); els.delete(it.id); li.remove(); insert(it); refresh(false); }
      else { const li = els.get(it.id); li.innerHTML = rowHtml(it); stamp(it, li); paint(it, li); if (filter === 'unread' && it.read) keep.add(it.id); refresh(true); }
      sync(); return true;
    },
    read(ids, read = true) { let n = 0; (Array.isArray(ids) ? ids : [ids]).forEach((id) => { n += setRead(id, read); }); if (n) sync(); return n; },
    readAll,
    remove: (id) => remove(id),
    setFilter: (f) => setFilter(f),
    setItems(items = []) { list = items.map(norm); build(true); },
    destroy() {
      dead = true; ac.abort(); clearInterval(timer); calls.forEach((c) => c.kill());
      g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = '';
    },
  };
  return own(el, api);
};
