/* Price summary: the breakdown under a booking form — "฿320 × 3 days", extras (helmet, insurance…, each per day
   or once per booking), a discount (an amount or a %), a service fee, a deposit and the total. When something
   changes (more days, an extra ticked, a coupon) every amount rolls digit by digit to its new value, lines that
   appear grow in and lines that go away fold up, and the total gives a small nudge. A deposit is either shown
   apart as refundable (not in the total) or counted in it. A "You save ฿X" tag shows while there is a discount.
   Extras can be ticked on and off inside the summary (toggleExtras), and an optional coupon field asks your
   coupon(code) function for a discount. Money is written by format(n). With reduced motion amounts just change. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
/** Options left undefined (e.g. a wrapper passing every prop) keep their defaults. */
const given = (x) => Object.fromEntries(Object.entries(x || {}).filter(([, v]) => v !== undefined));
const WORDS = {
  title: 'Price details', unit: 'day', units: 'days',
  base: (rate, n, unit) => `${rate} × ${n} ${unit}`,
  perUnit: (price, unit) => `${price} / ${unit}`, once: 'one time',
  extras: 'Extras', discount: 'Discount', fee: 'Service fee', deposit: 'Deposit', refundable: 'Refundable',
  depositNote: 'Paid now, returned after the return check', total: 'Total',
  save: (amount) => `You save ${amount}`,
  coupon: 'Coupon code', apply: 'Apply', couponBad: 'That code does not work', couponOk: (code) => `${code} applied`, removeCoupon: 'Remove coupon',
};
const round2 = (n) => Math.round(n * 100) / 100;

/**
 * const sum = priceSummary(el, {
 *   rate: 320, units: 3,                     // price per unit (day, night, hour…) × how many
 *   extras: [{ id: 'helmet', label: 'Helmet', price: 40, per: 'unit', on: true },   // per: 'unit' | 'once'
 *            { id: 'ins', label: 'Insurance', price: 150, per: 'once', on: false }],
 *   toggleExtras: false,                     // true: every extra has a tick box inside the summary
 *   discount: { type: 'percent', value: 10, label: 'Early bird' },   // or { type: 'amount', value: 100 } · null
 *   fee: 50,                                 // or { value: 5, type: 'percent', label: 'Card fee' } · 0 = none
 *   deposit: 2000, depositMode: 'separate',  // 'separate' (refundable, not in the total) | 'included'
 *   coupon: async (code) => discount | null, // shows a coupon field; return a discount object or null
 *   format: (n) => n.toLocaleString(),       // how money is written, e.g. (n) => '฿' + n.toLocaleString('th-TH')
 *   round: (n) => Math.round(n * 100) / 100, // rounding for % amounts
 *   title: true, saving: true,               // the heading · the "You save" tag
 *   words: { title, unit, units, base(rate, n, unit), perUnit(price, unit), once, extras, discount, fee, deposit,
 *            refundable, depositNote, total, save(amount), coupon, apply, couponBad, couponOk(code), removeCoupon },
 *   onChange({ total, lines, extras, discount }),
 * })
 * sum.total · sum.lines · sum.extras · sum.update({ units: 4, … }) · sum.toggle(id, on) · sum.el · sum.destroy()
 */
export const priceSummary = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { rate: 0, units: 1, extras: [], toggleExtras: false, discount: null, fee: 0, deposit: 0, depositMode: 'separate', coupon: null,
    format: (n) => n.toLocaleString(), round: round2, title: true, saving: true, ...given(opts) };
  let W = { ...WORDS, ...o.words };
  let extras = (o.extras || []).map((x) => ({ per: 'unit', ...x, id: String(x.id), on: x.on !== false }));
  let applied = null;                     // { code, discount } from the coupon field
  let calc = null, dead = false;
  const money = (n) => o.format(n);
  const minus = (n) => `−${o.format(n)}`;

  el.innerHTML = '<div class="gk-ps"><div class="gk-ps__head" hidden><b></b></div><ul class="gk-ps__lines"></ul>'
    + '<div class="gk-ps__total"><span class="gk-ps__tlabel"></span><b class="gk-ps__tamt"></b></div>'
    + '<div class="gk-ps__save" hidden><span class="gk-tag gk-tag--good"><i></i><span class="gk-ps__savetxt"></span></span></div>'
    + '<div class="gk-ps__dep" hidden><span class="gk-ps__dlabel"><b></b><small></small></span><b class="gk-ps__damt"></b></div>'
    + '<div class="gk-ps__coupon" hidden></div><span class="gk-ps__sr" role="status"></span></div>';
  const root = el.firstElementChild, ul = root.querySelector('.gk-ps__lines'), tamt = root.querySelector('.gk-ps__tamt');
  const save = root.querySelector('.gk-ps__save'), dep = root.querySelector('.gk-ps__dep'), cbox = root.querySelector('.gk-ps__coupon');
  const sr = root.querySelector('[role="status"]');

  /* ---------- the numbers ---------- */
  const compute = () => {
    const n = Math.max(0, +o.units || 0), rate = +o.rate || 0, unit = n === 1 ? W.unit : W.units;
    const lines = [{ id: 'base', kind: 'base', label: W.base(money(rate), n, unit), amount: rate * n }];
    const ex = extras.map((x) => ({ id: `extra:${x.id}`, kind: 'extra', key: x.id, on: x.on, label: x.label, detail: x.per === 'once' ? W.once : W.perUnit(money(+x.price || 0), W.unit), amount: x.per === 'once' ? +x.price || 0 : (+x.price || 0) * n }));
    ex.forEach((x) => { if (x.on || o.toggleExtras) lines.push(x); });
    const sub = lines.reduce((a, l) => a + (l.kind === 'extra' && !l.on ? 0 : l.amount), 0);
    const d = applied?.discount || o.discount;
    let off = 0;
    if (d && +d.value) {
      off = d.type === 'percent' ? o.round((sub * +d.value) / 100) : Math.min(sub, +d.value);
      if (off > 0) lines.push({ id: 'discount', kind: 'discount', label: d.label || W.discount, detail: d.type === 'percent' ? `−${+d.value}%` : '', amount: -off });
    }
    const f = typeof o.fee === 'object' && o.fee ? o.fee : { value: +o.fee || 0, type: 'amount' };
    if (+f.value) lines.push({ id: 'fee', kind: 'fee', label: f.label || W.fee, detail: f.type === 'percent' ? `${+f.value}%` : '', amount: f.type === 'percent' ? o.round(((sub - off) * +f.value) / 100) : +f.value });
    const depo = +o.deposit || 0;
    if (depo && o.depositMode === 'included') lines.push({ id: 'deposit', kind: 'deposit', label: W.deposit, detail: W.refundable, amount: depo, refundable: true });
    const total = o.round(lines.reduce((a, l) => a + (l.kind === 'extra' && !l.on ? 0 : l.amount), 0));
    return { lines, total, off, depo: o.depositMode === 'included' ? 0 : depo };
  };
  const pubLines = () => calc.lines.filter((l) => l.kind !== 'extra' || l.on).map(({ id, kind, label, detail, amount, refundable }) => ({ id, kind, label, detail: detail || '', amount, ...(refundable ? { refundable: true } : {}) }))
    .concat(calc.depo ? [{ id: 'deposit', kind: 'deposit', label: W.deposit, detail: W.refundable, amount: calc.depo, refundable: true, separate: true }] : []);
  const pubExtras = () => extras.map((x) => ({ ...x }));

  /* ---------- drawing ---------- */
  const roll = (node, value, fmt, animate) => {
    if (!animate || RM()) { M.odometer.clear?.(node); node.textContent = fmt(value); node.__v = value; return; }
    if (node.__v === undefined) { node.textContent = fmt(value); node.__v = value; return; }
    if (node.__v === value) return;
    node.__v = value;
    M.odometer(node, value, { format: fmt, duration: 0.7, stagger: 0.05 });
  };
  const swapText = (node, text, animate) => {
    if (node.textContent === text) return;
    node.textContent = text;
    if (animate && !RM()) g.fromTo(node, { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
  const lineHTML = (l) => {
    const tick = l.kind === 'extra' && o.toggleExtras
      ? `<button type="button" class="gk-check gk-ps__tick" role="checkbox" aria-checked="${l.on}" data-extra="${esc(l.key)}" aria-label="${esc(l.label)}">${icon('check')}</button>` : '';
    return `<div class="gk-ps__row">${tick}<span class="gk-ps__lab"><span class="gk-ps__name"></span><small class="gk-ps__detail"></small></span><span class="gk-ps__amt"></span></div>`;
  };
  const fill = (li, l, animate) => {
    li.className = `gk-ps__line gk-ps__line--${l.kind}${l.kind === 'extra' && !l.on ? ' gk-is-off' : ''}`;
    swapText(li.querySelector('.gk-ps__name'), l.label, animate);
    const det = li.querySelector('.gk-ps__detail'); swapText(det, l.detail || '', animate); det.hidden = !l.detail;
    const tick = li.querySelector('.gk-ps__tick'); if (tick) tick.setAttribute('aria-checked', !!l.on);
    roll(li.querySelector('.gk-ps__amt'), l.kind === 'discount' ? -l.amount : l.amount, l.kind === 'discount' ? minus : l.kind === 'extra' && o.toggleExtras ? (v) => `+${money(v)}` : money, animate);
  };
  const show = (box, on, animate) => {
    if (box.hidden === !on) return;
    g.killTweensOf(box);
    if (on) { box.hidden = false; if (animate && !RM()) g.fromTo(box, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'height,opacity' }); }
    else if (!animate || RM()) box.hidden = true;
    else g.to(box, { height: 0, opacity: 0, duration: 0.28, ease: 'power2.inOut', onComplete: () => { box.hidden = true; g.set(box, { clearProps: 'height,opacity' }); } });
  };
  const render = (animate) => {
    const before = calc?.total;
    calc = compute();
    const head = root.querySelector('.gk-ps__head');
    head.hidden = !o.title; head.firstElementChild.textContent = typeof o.title === 'string' ? o.title : W.title;
    root.querySelector('.gk-ps__tlabel').textContent = W.total;
    const have = new Map($$('li[data-id]', ul).map((li) => [li.dataset.id, li]));
    calc.lines.forEach((l, i) => {
      let li = have.get(l.id);
      if (li && li.querySelector('.gk-ps__tick') && !o.toggleExtras) { li.remove(); li = null; }
      const fresh = !li;
      if (fresh) { li = document.createElement('li'); li.dataset.id = l.id; li.innerHTML = lineHTML(l); }
      const at = $$('li[data-id]', ul).filter((x) => !x.classList.contains('gk-is-leaving'))[i];
      if (at !== li) ul.insertBefore(li, at || null);
      fill(li, l, animate && !fresh);
      if (fresh && animate && !RM()) g.fromTo(li, { height: 0, opacity: 0, x: -10 }, { height: 'auto', opacity: 1, x: 0, duration: 0.38, ease: 'power3.out', clearProps: 'height,opacity,transform' });
      have.delete(l.id);
    });
    have.forEach((li) => {
      if (!animate || RM()) { li.remove(); return; }
      li.classList.add('gk-is-leaving'); li.removeAttribute('data-id');
      g.to(li, { height: 0, opacity: 0, x: 10, duration: 0.3, ease: 'power2.inOut', onComplete: () => li.remove() });
    });
    roll(tamt, calc.total, money, animate);
    if (animate && before !== undefined && before !== calc.total && !RM()) g.fromTo(tamt, { scale: 1 }, { keyframes: { scale: [1, 1.06, 1] }, duration: 0.5, ease: 'power2.out', clearProps: 'transform' });
    // the "you save" tag
    const showSave = !!o.saving && calc.off > 0, wasSave = !save.hidden;
    show(save, showSave, animate);
    if (showSave) {
      const txt = save.querySelector('.gk-ps__savetxt');
      txt.textContent = W.save(money(calc.off));
      if (animate && !wasSave && !RM()) g.fromTo(save.firstElementChild, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'back.out(2.4)', clearProps: 'transform' });
    }
    // a deposit shown apart
    show(dep, calc.depo > 0, animate);
    if (calc.depo > 0) {
      dep.querySelector('.gk-ps__dlabel b').textContent = `${W.deposit} · ${W.refundable}`;
      dep.querySelector('.gk-ps__dlabel small').textContent = W.depositNote;
      roll(dep.querySelector('.gk-ps__damt'), calc.depo, money, animate);
    }
    drawCoupon();
    if (animate && before !== calc.total) sr.textContent = `${W.total}: ${money(calc.total)}`;
  };
  const drawCoupon = () => {
    const want = typeof o.coupon === 'function';
    cbox.hidden = !want;
    if (!want) { cbox.innerHTML = ''; return; }
    const mode = applied ? 'on' : 'off';
    if (cbox.dataset.mode === mode) return;
    cbox.dataset.mode = mode;
    cbox.innerHTML = applied
      ? `<span class="gk-ps__applied">${icon('tag')}<b>${esc(W.couponOk(applied.code))}</b><button type="button" class="gk-ps__uncoupon" aria-label="${esc(W.removeCoupon)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></span>`
      : `<form class="gk-ps__cform" novalidate><input class="gk-input gk-input--sm" name="code" autocomplete="off" placeholder="${esc(W.coupon)}" aria-label="${esc(W.coupon)}"><button type="submit" class="gk-btn gk-btn--sm">${esc(W.apply)}</button></form><small class="gk-ps__cmsg" role="alert"></small>`;
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  const changed = () => o.onChange?.({ total: calc.total, lines: pubLines(), extras: pubExtras(), discount: applied?.discount || o.discount || null }, api);
  root.addEventListener('click', (e) => {
    const t = e.target.closest('.gk-ps__tick');
    if (t) { api.toggle(t.dataset.extra); M.pop(t); return; }
    if (e.target.closest('.gk-ps__uncoupon')) {
      applied = null; render(true); changed();
      cbox.querySelector('input')?.focus();
    }
  }, on);
  root.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target, input = form.querySelector('input'), msg = cbox.querySelector('.gk-ps__cmsg'), code = input.value.trim();
    if (!code) { M.shake(input); return; }
    form.classList.add('gk-is-busy');
    let d = null;
    try { d = await o.coupon(code); } catch { d = null; }
    if (dead) return;
    form.classList.remove('gk-is-busy');
    if (!d) { msg.textContent = W.couponBad; M.shake(form); input.select(); return; }
    applied = { code, discount: { label: code, ...d } };
    render(true); changed();
    const chip = cbox.querySelector('.gk-ps__applied');
    if (chip && !RM()) g.fromTo(chip, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
    cbox.querySelector('.gk-ps__uncoupon')?.focus();
  }, on);

  const api = {
    el: root,
    get total() { return calc.total; },
    get lines() { return pubLines(); },
    get extras() { return pubExtras(); },
    /** Change any option (rate, units, extras, discount, fee, deposit, depositMode, format, words…); amounts roll. */
    update(next = {}) {
      o = { ...o, ...given(next) };
      if (next.words) W = { ...WORDS, ...o.words };
      if (next.extras) extras = next.extras.map((x) => ({ per: 'unit', ...x, id: String(x.id), on: x.on !== false }));
      render(true);
      return api;
    },
    /** Turn an extra on or off (flips it when on is left out). */
    toggle(id, onOff) {
      const x = extras.find((e) => e.id === String(id)); if (!x) return api;
      const next = onOff === undefined ? !x.on : !!onOff;
      if (next === x.on) return api;
      x.on = next; render(true); changed();
      return api;
    },
    destroy() { dead = true; ac.abort(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  render(false);
  if (!RM()) {
    g.fromTo(ul.children, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' });
    M.odometer(tamt, calc.total, { format: money, from: 0, duration: 0.9 });
  }
  return api;
};
