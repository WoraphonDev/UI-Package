/* Pricing toggle: a set of plan cards with a billing-period switch above them (monthly / yearly,
   or any periods you like). Picking another period slides the switch’s stretchy thumb across and
   every price rolls to its new number digit by digit, like a meter (odometer from
   @gecko-ui-kit/motion; or counts to it with count, if you prefer). The cards follow one after the
   other, the line under each price swaps with a small slide, the old price can show crossed out
   beside the new one, and a “Save 20%” badge on a period gives a little pop when you pick it.
   Plans, periods, the money format and every word come from options, so it fits any shop or
   language. Screen readers hear each price as plain text and a short “Showing yearly prices”
   when the period changes. With reduced motion the new prices simply appear. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, getLocale } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('pricingToggle', {
  label: 'Billing period',                                  // the switch's name for screen readers
  showing: (period) => `Showing ${period.toLowerCase()} prices`,   // announced after a change
  was: 'Was',                                              // read before the crossed-out price
  features: (plan) => `${plan} includes`,                  // the feature list's name for screen readers
});
const PERIODS = [{ id: 'month', label: 'Monthly', per: '/mo' }, { id: 'year', label: 'Yearly', per: '/mo', badge: 'Save 20%' }];
let uid = 0;

const txt = (w, ...a) => (typeof w === 'function' ? w(...a) : w);

/**
 * const prices = pricingToggle(el, {
 *   periods: [                         // the switch; per = the small text after the price
 *     { id: 'month', label: 'Monthly', per: '/mo' },
 *     { id: 'year', label: 'Yearly', per: '/mo', badge: 'Save 20%' },
 *   ],
 *   plans: [
 *     { id: 'starter', name: 'Starter', desc: 'For one shop', price: { month: 12, year: 9 },
 *       note: { month: 'Billed monthly', year: '$108 billed yearly' },   // or (periodId, plan) => text
 *       features: ['1 location', 'Email support'], action: 'Choose Starter' },
 *     { id: 'pro', name: 'Pro', price: { month: 29, year: 23 }, featured: true, tag: 'Popular', action: 'Start free trial' },
 *   ],
 *   value: 'month',                    // the period shown first (default: the first one)
 *   format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },   // Intl options, or (value, periodId, plan) => text
 *   locale: 'en-US',                   // for Intl (default: the browser's)
 *   motion: 'roll' | 'count',          // roll digit by digit (odometer) or count to the new number
 *   strike: true,                      // on a later period, show the first period's price crossed out when it was higher
 *   words: { label, showing(periodLabel), was, features(planName) },
 *   onChange: (periodId, prices) => {},
 *   onSelect: (plan, periodId, prices) => {},   // the plan's action button was pressed
 * })
 * prices.period · prices.set('year') · prices.el · prices.destroy()
 * A price may also be a string ('Custom', 'Free'): it is shown as it is.
 */
export const pricingToggle = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { periods: PERIODS, plans: [], value: '', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, locale: getLocale(),
    motion: 'roll', strike: true, words: null, onChange: null, onSelect: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const periods = o.periods.length ? o.periods : PERIODS;
  const id = `gk-price${++uid}`;
  const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
  const fmt = (v, p, plan) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    if (typeof o.format === 'function') return String(o.format(v, p, plan));
    try { return new Intl.NumberFormat(o.locale, o.format || undefined).format(v); } catch { return String(v); }
  };
  const priceOf = (plan, p) => (plan.price && typeof plan.price === 'object' ? plan.price[p] : plan.price);
  const noteOf = (plan, p) => txt(plan.note && typeof plan.note === 'object' ? plan.note[p] : plan.note, p, plan) ?? '';
  const per = (p) => periods.find((x) => x.id === p) || periods[0];

  const planHTML = (plan, i) => {
    const k = `${id}-${i}`;
    return `<section class="gk-pricing__plan${plan.featured ? ' gk-is-featured' : ''}" aria-labelledby="${k}">`
      + `<header class="gk-pricing__head"><h3 class="gk-pricing__name" id="${k}">${esc(plan.name ?? '')}</h3>${plan.tag ? `<span class="gk-pricing__tag">${esc(plan.tag)}</span>` : ''}</header>`
      + (plan.desc ? `<p class="gk-pricing__desc">${esc(plan.desc)}</p>` : '')
      + '<div class="gk-pricing__price"><s class="gk-pricing__was" hidden></s><span class="gk-pricing__amount"></span><span class="gk-pricing__per"></span></div>'
      + '<p class="gk-pricing__note"></p>'
      + (plan.features?.length ? `<ul class="gk-pricing__features" aria-label="${esc(txt(W.features, plan.name ?? ''))}">${plan.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>` : '')
      + (plan.action ? `<button type="button" class="gk-btn ${plan.featured ? 'gk-btn--primary' : ''} gk-btn--block gk-pricing__go" data-plan="${i}">${esc(plan.action)}</button>` : '')
      + '</section>';
  };
  el.innerHTML = `<div class="gk-pricing${RM() ? ' gk-pricing--still' : ''}">`
    + `<div class="gk-seg gk-pricing__switch" role="group" aria-label="${esc(W.label)}"><span class="gk-seg__thumb"></span>`
    + periods.map((p) => `<button type="button" data-v="${esc(p.id)}" aria-pressed="false"><span>${esc(p.label)}</span>${p.badge ? `<span class="gk-pricing__save">${esc(p.badge)}</span>` : ''}</button>`).join('')
    + `</div><div class="gk-pricing__plans">${o.plans.map(planHTML).join('')}</div>`
    + '<p class="gk-pricing__sr" role="status" aria-live="polite"></p></div>';

  const root = el.firstElementChild;
  const sw = root.querySelector('.gk-pricing__switch'), thumb = sw.querySelector('.gk-seg__thumb'), btns = $$('button[data-v]', sw);
  const sr = root.querySelector('.gk-pricing__sr');
  const cards = $$('.gk-pricing__plan', root).map((c, i) => ({
    plan: o.plans[i], el: c, amount: c.querySelector('.gk-pricing__amount'), per: c.querySelector('.gk-pricing__per'),
    was: c.querySelector('.gk-pricing__was'), note: c.querySelector('.gk-pricing__note'),
  }));
  const current = () => sw.querySelector('[aria-pressed="true"]');
  const thumbOpts = { radius: 99 };
  const rad = () => parseFloat(getComputedStyle(btns[0]).borderTopLeftRadius) || 99;   // the thumb takes the buttons' rounding
  const stopTrack = M.trackIndicator(thumb, () => { thumbOpts.radius = rad(); return current(); }, thumbOpts);
  let period = '', first = true;

  /* a short text that changes: the old one slips up and out, the new one comes up from below */
  const swapText = (node, text, delay) => {
    if (node.textContent === text) return;
    g.killTweensOf(node);
    if (first || RM()) { node.textContent = text; g.set(node, { clearProps: 'opacity,transform' }); return; }
    g.timeline({ delay })
      .to(node, { opacity: 0, y: -6, duration: 0.16, ease: 'power2.in' })
      .add(() => { node.textContent = text; })
      .fromTo(node, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.36, ease: 'power3.out', clearProps: 'opacity,transform' });
  };
  const setWas = (c, text, delay) => {
    const show = !!text;
    g.killTweensOf(c.was);
    if (show) c.was.innerHTML = `<span class="gk-pricing__vh">${esc(W.was)} </span>${esc(text)}`;
    if (first || RM()) { c.was.hidden = !show; g.set(c.was, { clearProps: 'opacity,transform,width' }); return; }
    if (show && c.was.hidden) {
      c.was.hidden = false;
      g.fromTo(c.was, { opacity: 0, x: 6 }, { opacity: 1, x: 0, duration: 0.4, delay: delay + 0.15, ease: 'power3.out', clearProps: 'opacity,transform' });
    } else if (!show && !c.was.hidden) {
      g.to(c.was, { opacity: 0, x: 6, duration: 0.2, ease: 'power2.in', onComplete: () => { c.was.hidden = true; g.set(c.was, { clearProps: 'opacity,transform' }); } });
    }
  };
  const setAmount = (c, value, p, delay) => {
    const text = fmt(value, p, c.plan);
    if (typeof value !== 'number') { M.odometer.clear(c.amount); g.killTweensOf(c.amount); swapText(c.amount, text, delay); return; }
    if (o.motion === 'count') {
      const f = (v) => fmt(Math.abs(value % 1) > 0 ? Math.round(v * 100) / 100 : Math.round(v), p, c.plan);
      M.count(c.amount, value, f, { duration: first ? 0 : 0.8, delay, from: c.__v ?? value });
    } else {
      const tl = M.odometer(c.amount, value, { format: (v) => fmt(v, p, c.plan), stagger: 0.05 });
      if (!first && delay) tl.delay(delay);
    }
    c.__v = value;
  };

  const set = (p, { silent = false } = {}) => {
    const P = per(p);
    if (P.id === period) return false;
    period = P.id;
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === P.id));
    const b = current();
    M.indicator(thumb, b, { radius: rad(), animate: !first });
    const badge = b.querySelector('.gk-pricing__save');
    if (!first && badge && !RM()) g.fromTo(badge, { scale: 0.6 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', clearProps: 'transform' });
    const base = periods[0].id;
    cards.forEach((c, k) => {
      const d = first ? 0 : k * 0.07, v = priceOf(c.plan, P.id), v0 = priceOf(c.plan, base);
      setAmount(c, v, P.id, d);
      swapText(c.per, v === null || v === undefined || typeof v === 'string' ? '' : P.per ?? '', d);
      setWas(c, o.strike && P.id !== base && typeof v === 'number' && typeof v0 === 'number' && v0 > v ? fmt(v0, base, c.plan) : '', d);
      swapText(c.note, noteOf(c.plan, P.id), d);
    });
    if (!first) {
      sr.textContent = txt(W.showing, P.label);
      if (!silent) o.onChange?.(P.id, api);
    }
    return true;
  };

  on(sw, 'click', (e) => { const b = e.target.closest('button[data-v]'); if (b && set(b.dataset.v)) M.pop(b); });
  on(sw, 'keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const rtl = getComputedStyle(root).direction === 'rtl';
    const i = btns.indexOf(current()), n = btns.length;
    const fwd = (e.key === 'ArrowRight') !== rtl;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (fwd ? 1 : -1) + n) % n;
    set(btns[j].dataset.v); btns[j].focus();
  });
  on(root, 'click', (e) => {
    const b = e.target.closest('.gk-pricing__go'); if (!b) return;
    M.pop(b);
    o.onSelect?.(o.plans[+b.dataset.plan], period, api);
  });

  const api = {
    root, el: root,
    get period() { return period; },
    /** Show another period's prices (rolls them). onChange runs unless { silent: true }. */
    set: (p, x) => set(p, x),
    destroy() {
      ac.abort(); stopTrack();
      cards.forEach((c) => M.odometer.clear(c.amount));
      g.killTweensOf([root, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };
  set(o.value || periods[0].id, { silent: true });
  first = false;
  return own(el, api);
};
