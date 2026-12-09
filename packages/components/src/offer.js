/* Make an offer: a renter suggests their own price to the owner (handy for long rentals).
   - The asking price on top ("฿250 / day · 7 days = ฿1,750"), the offer in a big number field with − and + beside
     it, and quick chips (−5 %, −10 %, −15 %, Asking).
   - Under it a bar from "unlikely" (red) to "likely" (green) with a marker that glides to where the offer sits, and
     a line in words: "Good chance · ฿20 below asking (−8 %)". Below the owner's lowest price (min) it says so, turns
     red, and Send stays off (strict).
   - An optional message, then "Send offer": the button waits for onSend (it may return a promise).
   - After that the form folds away and a status line takes its place: sent (a soft pulsing dot, "Waiting for the
     owner"), countered ("The owner offers ฿240" with Accept and "Offer again"), accepted (a drawn tick) or declined.
     setStatus() moves it along when the owner answers.
   Numbers roll; with reduced motion they just change and the marker jumps. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { TICK, runBusy } from './busybtn.js';
import { clamp, uid, liveLine, money, takeOver, own } from './util.js';

const WORDS = localized('offerBox', {
  title: 'Make an offer',
  asking: 'Asking',
  per: (unit) => `/ ${unit}`,
  units: { day: 'day', night: 'night', hour: 'hour', week: 'week', month: 'month' },
  times: (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'}`,
  yours: (unit) => `Your offer per ${unit}`,
  less: 'Lower', more: 'Higher',
  asked: 'Asking',
  off: (p) => `−${p}%`,
  zones: { great: 'Very likely', good: 'Good chance', low: 'The owner may counter', tooLow: 'Below the lowest price the owner takes' },
  below: (amount, pct) => `${amount} below asking (−${pct}%)`,
  same: 'Same as asking',
  above: (amount) => `${amount} above asking`,
  total: (t) => `Total ${t}`,
  chance: 'How likely the owner says yes',
  message: 'Message (optional)',
  messageHint: 'Say why, e.g. "a whole week, picked up and returned at your shop"',
  send: 'Send offer',
  sending: 'Sending…',
  sent: 'Offer sent',
  waiting: 'Waiting for the owner to answer.',
  countered: (p) => `The owner offers ${p}`,
  counteredSub: 'Accept it, or make another offer.',
  acceptCounter: (p) => `Accept ${p}`,
  accepting: 'Accepting…',
  again: 'Offer again',
  accepted: 'Offer accepted',
  acceptedSub: (p) => `You pay ${p}. Book now to keep the price.`,
  declined: 'Offer declined',
  declinedSub: 'The owner kept the asking price.',
  failed: 'That did not go through. Try again.',
});
const ZONE_AT = { great: 0.97, good: 0.88 };   // share of the asking price
const BAR_LO = 0.6, BAR_HI = 1.05;            // the bar runs from 60 % to 105 % of asking

/**
 * const offer = offerBox(el, {
 *   asking: 250,                 // the price per unit
 *   unit: 'day', units: 7,       // how many units (the total = offer × units); units 1 hides the total
 *   value: 230,                  // the offer to start with (default: 10 % below asking)
 *   min: 200,                    // the lowest the owner takes (null = no limit; it is never shown as a number)
 *   strict: true,                // below min, Send stays off
 *   step: 10,                    // − / + change it by this much
 *   chips: [5, 10, 15],          // quick "−x %" chips (the Asking chip is always added)
 *   message: true,               // the message box
 *   status: 'draft',             // 'draft' | 'sent' | 'countered' | 'accepted' | 'declined'
 *   counter: null,               // the owner's price when countered
 *   format: (n) => n.toLocaleString(), locale: undefined,
 *   words: { … see WORDS },
 *   onChange(amount, { zone, total }, offer), onSend({ amount, total, message }, offer) → Promise | false,
 *   onAccept(amount, offer) → Promise | false (accepting a counter offer), onAgain(offer)
 * })
 * offer.value · offer.zone ('great' | 'good' | 'low' | 'tooLow') · offer.status · offer.set(amount)
 * offer.setStatus(status, { amount }) · offer.update(opts) · offer.el · offer.destroy()
 */
export const offerBox = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { asking: 0, unit: 'day', units: 1, value: undefined, min: null, strict: true, step: 10, chips: [5, 10, 15], message: true,
    status: 'draft', counter: null, format: null, locale: getLocale(), words: null, onChange: null, onSend: null, onAccept: null, onAgain: null, ...opts };
  let W = { ...WORDS, ...o.words, units: { ...WORDS.units, ...o.words?.units }, zones: { ...WORDS.zones, ...o.words?.zones } };
  let fmt = money(o);
  const round = (n) => Math.max(0, Math.round(n));
  let value = round(o.value ?? o.asking * 0.9), status = o.status || 'draft', counter = o.counter, busy = false, dead = false, shownTotal = null;
  const id = uid('gk-ofr-');

  const root = document.createElement('section');
  root.className = 'gk-ofr';
  el.innerHTML = ''; el.append(root);
  const say = liveLine(root);
  const q = (s) => root.querySelector(s);
  const unitWord = () => W.units[o.unit] ?? o.unit;
  const zoneOf = (v) => {
    const r = o.asking ? v / o.asking : 1;
    if (o.min != null && v < o.min) return 'tooLow';
    return r >= ZONE_AT.great ? 'great' : r >= ZONE_AT.good ? 'good' : 'low';
  };
  const blocked = () => o.strict && o.min != null && value < o.min;

  const build = () => {
    const u = unitWord();
    const chips = (o.chips || []).map((p) => `<button type="button" class="gk-chip" data-pct="${p}">${esc(W.off(p))}</button>`).join('')
      + `<button type="button" class="gk-chip" data-pct="0">${esc(W.asked)}</button>`;
    const gl = (ZONE_AT.good - BAR_LO) / (BAR_HI - BAR_LO) * 100, gr = (ZONE_AT.great - BAR_LO) / (BAR_HI - BAR_LO) * 100;
    const mn = o.min != null && o.asking ? clamp((o.min / o.asking - BAR_LO) / (BAR_HI - BAR_LO) * 100, 0, 100) : null;
    root.innerHTML = `<header class="gk-ofr__head"><b>${esc(W.title)}</b><span class="gk-ofr__ask">${esc(W.asking)} <b>${esc(fmt(o.asking))}</b> ${esc(W.per(u))}`
      + `${o.units > 1 ? ` · ${esc(W.times(o.units, u))}` : ''}</span></header>`
      + '<div class="gk-ofr__form">'
      + `<label class="gk-ofr__lab" for="${id}-v">${esc(W.yours(u))}</label>`
      + `<div class="gk-ofr__amt"><button type="button" class="gk-iconbtn gk-ofr__step" data-d="-1" aria-label="${esc(W.less)}">${icon('minus')}</button>`
      + `<input id="${id}-v" class="gk-ofr__num" inputmode="numeric" autocomplete="off" aria-describedby="${id}-z">`
      + `<button type="button" class="gk-iconbtn gk-ofr__step" data-d="1" aria-label="${esc(W.more)}">${icon('plus')}</button></div>`
      + `<div class="gk-chips gk-ofr__chips">${chips}</div>`
      + `<div class="gk-ofr__meter" role="img" aria-label="${esc(W.chance)}"${styleAttr(`--gk-ofr-good:${gl}%;--gk-ofr-great:${gr}%`)}>`
      + `<span class="gk-ofr__track"></span>${mn != null ? `<span class="gk-ofr__floor"${styleAttr(`left:${mn}%`)}></span>` : ''}<span class="gk-ofr__mark"></span></div>`
      + `<p class="gk-ofr__zone" id="${id}-z"><b></b><span></span></p>`
      + `<p class="gk-ofr__total" ${o.units > 1 ? '' : 'hidden'}></p>`
      + (o.message ? `<label class="gk-ofr__lab" for="${id}-m">${esc(W.message)}</label><textarea id="${id}-m" class="gk-input gk-ofr__msg" rows="2" placeholder="${esc(W.messageHint)}"></textarea>` : '')
      + `<button type="button" class="gk-btn gk-btn--primary gk-btn--block gk-ofr__send"><span class="gk-mkb__face"><span>${esc(W.send)}</span></span></button>`
      + '</div>'
      + '<div class="gk-ofr__status" hidden></div>';
    root.append(say.el);
    shownTotal = null;
    paint(false);
    paintStatus(false);
  };

  const paint = (animate) => {
    const inp = q('.gk-ofr__num');
    if (!inp) return;
    if (document.activeElement !== inp) inp.value = fmt(value);
    const zone = zoneOf(value);
    root.dataset.zone = zone;
    const r = o.asking ? value / o.asking : 1;
    const x = clamp((r - BAR_LO) / (BAR_HI - BAR_LO), 0, 1);
    const mark = q('.gk-ofr__mark');
    if (animate && !RM()) g.to(mark, { left: `${x * 100}%`, duration: 0.45, ease: 'back.out(1.6)', overwrite: true });
    else { g.killTweensOf(mark); mark.style.left = `${x * 100}%`; }
    const diff = o.asking - value, pct = o.asking ? Math.round((diff / o.asking) * 100) : 0;
    q('.gk-ofr__zone b').textContent = W.zones[zone];
    q('.gk-ofr__zone span').textContent = diff > 0 ? W.below(fmt(diff), pct) : diff === 0 ? W.same : W.above(fmt(-diff));
    const tot = q('.gk-ofr__total');
    if (o.units > 1) {
      const t = value * o.units, text = W.total(fmt(t));
      if (animate && shownTotal != null && shownTotal !== t && !RM()) M.odometer(tot, text, { duration: 0.55, stagger: 0.03 });
      else { M.odometer.clear(tot); tot.textContent = text; }
      shownTotal = t;
    }
    q('.gk-ofr__send').disabled = blocked() || value <= 0;
    root.querySelectorAll('.gk-ofr__chips .gk-chip').forEach((c) => c.setAttribute('aria-pressed', String(round(o.asking * (1 - c.dataset.pct / 100)) === value)));
    q('.gk-ofr__step[data-d="-1"]').disabled = value <= 0;
  };
  const setValue = (v, { animate = true, silent = false } = {}) => {
    v = round(v);
    if (!Number.isFinite(v) || v === value) { paint(false); return; }
    const was = zoneOf(value);
    value = v;
    paint(animate);
    const z = zoneOf(value);
    if (animate && z !== was) { const b = q('.gk-ofr__zone b'); if (b && !RM()) g.fromTo(b, { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'all' }); if (z === 'tooLow') M.shake(q('.gk-ofr__amt')); }
    if (!silent) o.onChange?.(value, { zone: z, total: value * o.units }, api);
  };

  /* ---------- status after sending ---------- */
  const paintStatus = (animate) => {
    const form = q('.gk-ofr__form'), box = q('.gk-ofr__status');
    if (!form) return;
    root.classList.remove('gk-is-sent', 'gk-is-countered', 'gk-is-accepted', 'gk-is-declined');
    if (status === 'draft') {
      box.hidden = true; form.hidden = false;
      if (animate && !RM()) g.from(form, { height: 0, opacity: 0, duration: 0.4, ease: 'power3.out', clearProps: 'all' });
      return;
    }
    root.classList.add(`gk-is-${status}`);
    const u = unitWord(), mine = `${fmt(value)} ${W.per(u)}`, theirs = counter != null ? `${fmt(counter)} ${W.per(u)}` : '';
    const icoHtml = status === 'accepted' ? TICK : status === 'declined' ? icon('close') : status === 'countered' ? icon('chat') : '<span class="gk-ofr__dot"></span>';
    const title = status === 'sent' ? `${W.sent} · ${mine}` : status === 'countered' ? W.countered(theirs) : status === 'accepted' ? W.accepted : W.declined;
    const sub = status === 'sent' ? W.waiting : status === 'countered' ? W.counteredSub
      : status === 'accepted' ? W.acceptedSub(o.units > 1 ? fmt((counter ?? value) * o.units) : (counter != null ? theirs : mine)) : W.declinedSub;
    const acts = status === 'countered'
      ? `<div class="gk-ofr__acts"><button type="button" class="gk-btn gk-btn--ghost gk-ofr__again">${esc(W.again)}</button>`
        + `<button type="button" class="gk-btn gk-btn--primary gk-ofr__take"><span class="gk-mkb__face"><span>${esc(W.acceptCounter(fmt(counter ?? 0)))}</span></span></button></div>`
      : status === 'declined' ? `<div class="gk-ofr__acts"><button type="button" class="gk-btn gk-ofr__again">${esc(W.again)}</button></div>` : '';
    box.innerHTML = `<div class="gk-ofr__st"><span class="gk-ofr__sico">${icoHtml}</span><div><b>${esc(title)}</b><small>${esc(sub)}</small></div></div>${acts}`;
    say(`${title}. ${sub}`);
    if (!animate || RM()) { form.hidden = true; box.hidden = false; return; }
    if (!form.hidden) g.to(form, { height: 0, opacity: 0, duration: 0.32, ease: 'power2.in', onComplete: () => { form.hidden = true; g.set(form, { clearProps: 'all' }); } });
    box.hidden = false;
    g.fromTo(box, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, delay: form.hidden ? 0 : 0.2, ease: 'power3.out', clearProps: 'all' });
    box.querySelectorAll('.gk-mkb__tick path').forEach((p) => g.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, delay: 0.4, ease: 'power2.out' }));
  };
  const setStatus = (s, { amount, animate = true } = {}) => {
    if (!['draft', 'sent', 'countered', 'accepted', 'declined'].includes(s)) return api;
    if (amount != null) counter = round(amount);
    if (s === status && amount == null) return api;
    status = s;
    paintStatus(animate);
    return api;
  };

  /* ---------- input ---------- */
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    if (b.dataset.d) { setValue(value + (+b.dataset.d) * (o.step || 1)); M.pop(b); return; }
    if (b.dataset.pct != null) { setValue(o.asking * (1 - b.dataset.pct / 100)); M.pop(b); return; }
    if (b.classList.contains('gk-ofr__send')) {
      const msg = q('.gk-ofr__msg')?.value.trim() || '';
      busy = true;
      const ok = await runBusy(b, () => (o.onSend ? o.onSend({ amount: value, total: value * o.units, message: msg }, api) : true), { busy: W.sending, done: W.sent, keepDone: false, restore: 0 });
      busy = false;
      if (dead) return;
      if (ok) setStatus('sent'); else say(W.failed);
      return;
    }
    if (b.classList.contains('gk-ofr__take')) {
      busy = true;
      const amt = counter ?? value;
      const ok = await runBusy(b, () => (o.onAccept ? o.onAccept(amt, api) : true), { busy: W.accepting, done: W.accepted });
      busy = false;
      if (dead) return;
      if (ok) { value = amt; setStatus('accepted'); } else say(W.failed);
      return;
    }
    if (b.classList.contains('gk-ofr__again')) {
      status = 'draft'; root.classList.remove('gk-is-countered', 'gk-is-declined');
      if (counter != null && counter > value) { value = round((counter + value) / 2); }
      paint(false); paintStatus(true);
      q('.gk-ofr__num')?.focus({ preventScroll: true });
      o.onAgain?.(api);
    }
  });
  root.addEventListener('input', (e) => {
    if (!e.target.classList.contains('gk-ofr__num')) return;
    const n = parseInt(e.target.value.replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(n)) setValue(n);
  });
  root.addEventListener('focusout', (e) => { if (e.target.classList?.contains('gk-ofr__num')) e.target.value = fmt(value); });
  root.addEventListener('keydown', (e) => {
    if (!e.target.classList?.contains('gk-ofr__num')) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setValue(value + (e.key === 'ArrowUp' ? 1 : -1) * (o.step || 1)); e.target.value = fmt(value); }
    if (e.key === 'Enter') { e.preventDefault(); q('.gk-ofr__send')?.click(); }
  });

  const api = {
    get el() { return root; },
    get value() { return value; },
    get zone() { return zoneOf(value); },
    get status() { return status; },
    get counter() { return counter; },
    set(v, { silent = true } = {}) { setValue(v, { silent }); return api; },
    setStatus,
    update(next = {}) {
      const v = next.value, st = next.status, ct = next.counter;
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words, units: { ...WORDS.units, ...o.words?.units }, zones: { ...WORDS.zones, ...o.words?.zones } };
      fmt = money(o);
      if (ct !== undefined) counter = ct;
      const looks = Object.keys(next).some((k) => !['value', 'status', 'counter'].includes(k) && !k.startsWith('on'));
      if (looks) { if (v != null) value = round(v); if (st) status = st; build(); return api; }
      if (v != null) setValue(v, { silent: true });
      if (st && st !== status) setStatus(st);
      else if (ct !== undefined && status === 'countered') paintStatus(false);
      return api;
    },
    destroy() {
      dead = true;
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      el.innerHTML = '';
    },
  };
  build();
  return own(el, api);
};
