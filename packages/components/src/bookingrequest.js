/* Booking request: the card an owner sees when someone asks to rent their thing.
   - Who is asking (avatar, name, stars, trips, "ID checked"), what for (a small photo and the listing name), the
     dates, what the owner earns, and the renter's message.
   - A thin bar drains towards the time the owner has to answer ("Answer within 5 h 42 min"); it turns warm in the
     last part and the minutes become m:ss in the last ten minutes. When it runs out, the card goes grey: "Expired".
   - Accept: the button waits for onAccept (it may return a promise), then a green band slides across the card with
     a tick that draws itself ("Accepted") and the buttons fold away.
   - Decline: the buttons turn into a short list of reasons (chips) with "Decline" to confirm and "Back"; with no
     reasons it declines at once. The card then fades to "Declined".
   Screen readers hear the time left once a minute at most, and each outcome. With reduced motion things just change. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, av } from './core.js';
import { imgSrc } from './img.js';
import { formatRange } from './daterange.js';
import { TICK, runBusy } from './busybtn.js';
import { liveLine, money, takeOver, own } from './util.js';

const MIN = 6e4, H = 36e5, DAY = 864e5;
const WORDS = localized('bookingRequest', {
  label: (name) => `Booking request from ${name}`,
  new: 'New request',
  trips: (n) => `${n} ${n === 1 ? 'trip' : 'trips'}`,
  verified: 'ID checked',
  rated: (r) => `Rated ${r} out of 5`,
  total: 'Renter pays',
  earn: 'You earn',
  within: (t) => `Answer within ${t}`,
  timeLeft: (d, h, m) => (d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`),
  accept: 'Accept',
  decline: 'Decline',
  message: 'Message',
  why: 'Why are you declining?',
  back: 'Back',
  confirmDecline: 'Decline request',
  accepting: 'Accepting…',
  declining: 'Declining…',
  accepted: 'Accepted',
  acceptedSub: (name) => `${name} has been told. The dates are now blocked.`,
  declined: 'Declined',
  declinedSub: (reason) => (reason ? `Reason: ${reason}` : 'The renter has been told.'),
  expired: 'Expired',
  expiredSub: 'The time to answer ran out.',
  failed: 'That did not go through. Try again.',
  reasons: ['Not free on those dates', 'Rental too short', 'Something else'],   // used when opts.reasons is not given
});

const stamp = (t) => (t == null || t === '' ? NaN : t instanceof Date ? t.getTime() : typeof t === 'number' ? t : new Date(t).getTime());

/**
 * const req = bookingRequest(el, {
 *   renter: { name: 'Anna K.', tone: 'rose', rating: 4.9, trips: 12, verified: true },   // tone: an av() colour
 *   listing: { title: 'Automatic scooter 125cc', image: '/bike.jpg' },
 *   dates: { start: '2026-12-12', end: '2026-12-15' },   // or a ready label; count: 'days' | 'nights'
 *   total: 1000, earn: 900,           // what the renter pays · what the owner gets (either may be left out)
 *   message: 'Hi! Could I pick it up at 9?',
 *   sentAt: Date | string | ms,       // when it was asked (the bar is full here)
 *   expiresAt: Date | string | ms,    // the answer is due (the bar is empty here); none = no bar
 *   now: () => Date.now(),            // a function, or a moment (ms) the clock runs on from — for tests and demos
 *   warnAt: 0.25,                     // the bar turns warm in the last 25%
 *   reasons: ['Not free on those dates', 'Rental too short', 'Something else'],   // the default (words.reasons); [] = decline without asking
 *   status: 'pending',                // 'pending' | 'accepted' | 'declined' | 'expired'
 *   format: (n) => n.toLocaleString(), locale: 'en-GB',
 *   words: { … see WORDS },
 *   onAccept(req) → Promise | false, onDecline(reason, req) → Promise | false, onMessage(req),
 *   onExpire(req), onChange(status, req)
 * })
 * req.status · req.reason · req.set(status, { reason, animate }) · req.update(opts) · req.el · req.destroy()
 */
export const bookingRequest = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { renter: {}, listing: {}, dates: null, count: 'days', total: null, earn: null, message: '', sentAt: null, expiresAt: null, now: null,
    warnAt: 0.25, reasons: null, status: 'pending', format: null, locale: getLocale(), words: null,
    onAccept: null, onDecline: null, onMessage: null, onExpire: null, onChange: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let fmt = money(o);
  let status = ['accepted', 'declined', 'expired'].includes(o.status) ? o.status : 'pending';
  let reason = '', mode = 'main', timer = 0, dead = false, busy = false, lastSaid = '';
  let clock = () => Date.now();
  const setClock = (n) => {
    if (typeof n === 'function') clock = n;
    else if (n != null) { const at = stamp(n), t0 = Date.now(); clock = () => at + (Date.now() - t0); } else clock = () => Date.now();
  };
  setClock(o.now);

  const root = document.createElement('article');
  root.className = 'gk-breq';
  el.innerHTML = ''; el.append(root);
  const say = liveLine(root);
  const reasons = () => (Array.isArray(o.reasons) ? o.reasons : W.reasons || []);

  const datesText = () => (o.dates == null ? '' : typeof o.dates === 'string' ? o.dates : formatRange(o.dates, { locale: o.locale || getLocale() || 'en-GB', count: o.count }));
  const build = () => {
    const r = o.renter || {}, l = o.listing || {};
    const meta = [
      r.rating ? `<span class="gk-breq__stars" aria-label="${esc(W.rated(r.rating))}">${icon('star')}${esc(String(r.rating))}</span>` : '',
      r.trips != null ? `<span>${esc(W.trips(r.trips))}</span>` : '',
    ].filter(Boolean).join('<i aria-hidden="true">·</i>')
      + (r.verified ? `<span class="gk-breq__ok">${icon('check')}${esc(W.verified)}</span>` : '');   // its tick is its own mark, so no dot before it (none left dangling when it wraps)
    const dt = datesText();
    root.setAttribute('aria-label', W.label(r.name || ''));
    root.innerHTML = '<div class="gk-breq__band" aria-hidden="true"></div>'
      + `<header class="gk-breq__who">${av({ name: r.name || '?', tone: r.tone || 'indigo', ini: r.ini })}`
      + `<div class="gk-breq__name"><b>${esc(r.name || '')}</b>${meta ? `<small>${meta}</small>` : ''}</div>`
      + `<span class="gk-tag gk-tag--accent gk-breq__new"><i></i>${esc(W.new)}</span></header>`
      + `<div class="gk-breq__what">${l.image ? `<img class="gk-breq__img" ${imgSrc(l.image, { widths: [64, 128], sizes: '56px' })} alt="" loading="lazy">` : `<span class="gk-breq__img gk-breq__img--none">${icon('box')}</span>`}`
      + `<div class="gk-breq__wt"><b>${esc(l.title || '')}</b>${dt ? `<span>${icon('calendar')}${esc(dt)}</span>` : ''}</div>`
      + `<dl class="gk-breq__money">${o.total != null ? `<div><dt>${esc(W.total)}</dt><dd>${esc(fmt(o.total))}</dd></div>` : ''}`
      + `${o.earn != null ? `<div class="gk-breq__earn"><dt>${esc(W.earn)}</dt><dd>${esc(fmt(o.earn))}</dd></div>` : ''}</dl></div>`
      + (o.message ? `<blockquote class="gk-breq__msg">${esc(o.message)}</blockquote>` : '')
      + '<div class="gk-breq__due"><span class="gk-breq__duetext">' + icon('clock') + '<span></span></span><span class="gk-breq__bar"><i></i></span></div>'
      + '<div class="gk-breq__foot"><div class="gk-breq__acts"></div></div>'
      + `<div class="gk-breq__result" hidden><span class="gk-breq__rico"></span><div><b></b><small></small></div></div>`;
    root.append(say.el);
    drawActs(false);
    paintStatus(false);
    tick();
  };
  const q = (s) => root.querySelector(s);

  /* ---------- the buttons row (main ↔ reasons) ---------- */
  const drawActs = (animate) => {
    const box = q('.gk-breq__acts');
    if (!box) return;
    const html = mode === 'main'
      ? `<button type="button" class="gk-btn gk-btn--ghost gk-breq__no">${esc(W.decline)}</button>`
        + (o.onMessage ? `<button type="button" class="gk-btn gk-btn--ghost gk-breq__chat">${icon('chat')}<span>${esc(W.message)}</span></button>` : '')
        + `<button type="button" class="gk-btn gk-btn--primary gk-breq__yes"><span class="gk-mkb__face">${icon('check')}<span>${esc(W.accept)}</span></span></button>`
      : `<p class="gk-breq__why">${esc(W.why)}</p><div class="gk-chips gk-breq__reasons" role="radiogroup" aria-label="${esc(W.why)}">`
        + reasons().map((r, i) => `<button type="button" class="gk-chip" role="radio" aria-checked="${r === reason || (!reason && i === 0)}" data-r="${esc(r)}">${esc(r)}</button>`).join('')
        + `</div><div class="gk-breq__confirm"><button type="button" class="gk-btn gk-btn--ghost gk-breq__back">${esc(W.back)}</button>`
        + `<button type="button" class="gk-btn gk-btn--danger gk-breq__sure"><span class="gk-mkb__face"><span>${esc(W.confirmDecline)}</span></span></button></div>`;
    const swap = () => { box.innerHTML = html; box.dataset.mode = mode; };
    if (!animate || RM()) { swap(); return; }
    const h0 = box.offsetHeight;
    g.to(box, { opacity: 0, y: -6, duration: 0.14, ease: 'power1.in', onComplete: () => {
      swap();
      const h1 = box.offsetHeight;
      g.fromTo(box, { height: h0, opacity: 0, y: 8 }, { height: h1, opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', clearProps: 'height,opacity,transform' });
      if (mode === 'why') g.from(box.querySelectorAll('.gk-chip'), { scale: 0.85, opacity: 0, duration: 0.3, stagger: 0.04, ease: 'back.out(2)', clearProps: 'all' });
      (mode === 'why' ? box.querySelector('.gk-chip[aria-checked="true"]') : box.querySelector('.gk-breq__no'))?.focus({ preventScroll: true });
    } });
  };

  /* ---------- the answer-by bar ---------- */
  const fmtLeft = (ms) => {
    if (ms < 10 * MIN) { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    const t = Math.ceil(ms / MIN) * MIN;   // 5 h 41 min 30 s reads "5 h 42 min"
    const d = Math.floor(t / DAY), h = Math.floor((t % DAY) / H), m = Math.floor((t % H) / MIN);
    return W.timeLeft(d, h, m);
  };
  const tick = () => {
    clearTimeout(timer);
    if (dead) return;
    const due = q('.gk-breq__due');
    if (!due) return;
    const end = stamp(o.expiresAt);
    const has = Number.isFinite(end) && status === 'pending';
    due.hidden = !has;
    if (!has) return;
    let start = stamp(o.sentAt);
    const now = clock();
    if (!Number.isFinite(start) || start >= end) start = Math.min(now, end - 1);
    const left = end - now, f = Math.max(0, Math.min(1, left / (end - start)));
    q('.gk-breq__bar i').style.transform = `scaleX(${f})`;
    due.classList.toggle('gk-is-warn', f <= o.warnAt);
    if (left <= 0) { set('expired', { animate: true }); o.onExpire?.(api); return; }
    const text = W.within(fmtLeft(left));
    q('.gk-breq__duetext span').textContent = text;
    const minute = left >= 10 * MIN ? text : W.within(fmtLeft(Math.ceil(left / MIN) * MIN));
    if (minute !== lastSaid) { lastSaid = minute; due.setAttribute('aria-label', minute); }
    timer = setTimeout(tick, left < 10 * MIN ? (left % 1000) || 1000 : (left % MIN) || MIN);
  };

  /* ---------- outcomes ---------- */
  const paintStatus = (animate) => {
    root.classList.remove('gk-is-accepted', 'gk-is-declined', 'gk-is-expired');
    if (status !== 'pending') root.classList.add(`gk-is-${status}`);
    const res = q('.gk-breq__result'), foot = q('.gk-breq__foot'), band = q('.gk-breq__band'), tag = q('.gk-breq__new');
    if (!res) return;
    tag.hidden = status !== 'pending';
    if (status === 'pending') { res.hidden = true; foot.hidden = false; band.style.transform = ''; return; }
    const r = o.renter || {};
    res.querySelector('.gk-breq__rico').innerHTML = status === 'accepted' ? TICK : icon(status === 'expired' ? 'clock' : 'close');
    res.querySelector('b').textContent = W[status];
    res.querySelector('small').textContent = status === 'accepted' ? W.acceptedSub(r.name || '') : status === 'declined' ? W.declinedSub(reason) : W.expiredSub;
    if (!animate || RM()) { foot.hidden = true; res.hidden = false; band.style.transform = status === 'accepted' ? 'scaleX(1)' : ''; return; }
    g.to(foot, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => { foot.hidden = true; g.set(foot, { clearProps: 'height,opacity' }); } });
    res.hidden = false;
    g.fromTo(res, { opacity: 0, y: 10, height: 0 }, { opacity: 1, y: 0, height: 'auto', duration: 0.45, delay: 0.15, ease: 'power3.out', clearProps: 'all' });
    res.querySelectorAll('.gk-mkb__tick path').forEach((p) => g.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, delay: 0.35, ease: 'power2.out' }));
    if (status === 'accepted') g.fromTo(band, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out', transformOrigin: '0 50%' });
    if (status === 'expired') M.shake(res);
  };
  function set(next, { reason: why, animate = true, silent = false } = {}) {
    if (!['pending', 'accepted', 'declined', 'expired'].includes(next) || next === status) return api;
    status = next;
    if (why !== undefined) reason = why || '';
    mode = 'main';
    if (status === 'pending') { reason = ''; drawActs(false); }
    paintStatus(animate);
    tick();
    if (status !== 'pending') say(`${W[status]}. ${q('.gk-breq__result small')?.textContent || ''}`);
    if (!silent) o.onChange?.(status, api);
    return api;
  }

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || busy || status !== 'pending') return;
    if (b.classList.contains('gk-breq__chat')) { o.onMessage?.(api); return; }
    if (b.classList.contains('gk-breq__yes')) {
      busy = true;
      const ok = await runBusy(b, () => (o.onAccept ? o.onAccept(api) : true), { busy: W.accepting, done: W.accepted });
      busy = false;
      if (dead) return;
      if (ok) set('accepted'); else say(W.failed);
      return;
    }
    if (b.classList.contains('gk-breq__no')) {
      if (!reasons().length) { decline(b, ''); return; }
      reason = reason || reasons()[0]; mode = 'why'; drawActs(true); return;
    }
    if (b.classList.contains('gk-breq__back')) { mode = 'main'; drawActs(true); return; }
    if (b.dataset.r != null) {
      reason = b.dataset.r;
      root.querySelectorAll('.gk-breq__reasons .gk-chip').forEach((c) => c.setAttribute('aria-checked', String(c === b)));
      M.pop(b);
      return;
    }
    if (b.classList.contains('gk-breq__sure')) decline(b, reason);
  });
  // arrow keys move between the reason chips (a radio group)
  root.addEventListener('keydown', (e) => {
    const c = e.target.closest?.('.gk-breq__reasons .gk-chip');
    if (!c || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const all = [...root.querySelectorAll('.gk-breq__reasons .gk-chip')];
    const n = all[(all.indexOf(c) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length];
    n.focus(); n.click();
  });
  async function decline(btn, why) {
    busy = true;
    const ok = await runBusy(btn, () => (o.onDecline ? o.onDecline(why, api) : true), { busy: W.declining, done: W.declined });
    busy = false;
    if (dead) return;
    if (ok) set('declined', { reason: why }); else say(W.failed);
  }

  const api = {
    get el() { return root; },
    get status() { return status; },
    get reason() { return reason; },
    set,
    update(next = {}) {
      if ('now' in next) setClock(next.now);
      const st = next.status;
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words };
      fmt = money(o);
      if (st !== undefined && st !== status) { set(st, { animate: true, silent: true }); }
      if (Object.keys(next).some((k) => k !== 'status' && k !== 'now' && !k.startsWith('on'))) { build(); } else tick();
      return api;
    },
    destroy() {
      dead = true; clearTimeout(timer);
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      el.innerHTML = '';
    },
  };
  build();
  return own(el, api);
};
