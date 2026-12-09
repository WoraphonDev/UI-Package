/* Report dialog: a calm two-step modal for reporting a listing (or a person, a review, a message).
   Step 1: pick a reason from cards; the picked card lights up and its round check fills while a tick draws
   itself. Step 2: say what happened (a box with a live counter; needed for "Something else" or whatever you
   list in requireDetails, with a minimum length), add screenshots as small thumbnails if you allow files, and
   leave an email if you ask for one. Back goes to step 1 and keeps everything typed. Between steps the panels
   slide and the dialog's height glides to fit. Send shows a spinner while your onSubmit runs; a refusal shows
   a line in red and the button shakes. Success turns into a quiet thank-you whose ring and tick draw
   themselves, then the dialog closes by itself (or with Close). reportDialog() returns a promise of
   { reason, details, files?, email? } or null when closed without sending. reportButton() puts a
   "Report listing" link or button on the page that opens it. On phones the modal is a bottom sheet. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, raw, spinner } from '@gecko-ui-kit/components';
import { modal } from '../index.js';

const MB = 1024 * 1024;
const REASONS = ['scam', 'photos', 'price', 'prohibited', 'spam', 'other'];
const WORDS = localized('reportDialog', {
  title: 'Report this listing',
  sub: 'The owner will not see who sent it.',
  step: (i, n) => `Step ${i} of ${n}`,
  question: 'What is wrong with it?',
  reasons: {
    scam: { label: 'Scam or fraud', hint: 'Asks for payment outside the site, or looks fake' },
    photos: { label: 'Photos don’t match', hint: 'The real item looks different' },
    price: { label: 'Wrong price', hint: 'Hidden fees, or the price changes when you ask' },
    prohibited: { label: 'Prohibited item', hint: 'Something that may not be rented out' },
    spam: { label: 'Spam or duplicate', hint: 'The same listing posted again and again' },
    other: { label: 'Something else', hint: 'Tell us in your own words' },
  },
  pickReason: 'Choose a reason to go on.',
  reasonIs: 'Reason',
  change: 'Change',
  details: 'What happened?',
  detailsOptional: 'Anything else we should know? (optional)',
  placeholder: 'A few details help us check it faster.',
  minHint: (min) => `At least ${min} characters`,
  required: 'Please tell us what happened.',
  tooShort: (min, n) => `A little more, please: at least ${min} characters (${n} so far).`,
  counter: (n, max) => `${n} / ${max}`,
  files: 'Screenshots (optional)',
  addFiles: 'Add screenshots',
  removeFile: (name) => `Remove ${name}`,
  tooMany: (max) => `You can add up to ${max} screenshots.`,
  wrongType: (name) => `“${name}” is not a picture.`,
  tooBig: (name, mb) => `“${name}” is bigger than ${mb} MB.`,
  email: 'Your email (optional)',
  emailHint: 'Only if you would like us to write back.',
  badEmail: 'This email address does not look right.',
  next: 'Next',
  back: 'Back',
  cancel: 'Cancel',
  send: 'Send report',
  sending: 'Sending…',
  close: 'Close',
  failed: 'We could not send it. Please try again.',
  doneTitle: 'Thanks for letting us know',
  doneText: 'We’ll review it within 24 hours.',
  button: 'Report listing',
  reported: 'Reported',
});
const SEAL = '<svg class="gk-rpt__seal" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="gk-rpt__ring" cx="32" cy="32" r="28" pathLength="1"/><path class="gk-rpt__ok" d="M20 33.5l8 8 16-17" pathLength="1"/></svg>';
const RADIO = '<span class="gk-rpt__radio" aria-hidden="true"><svg viewBox="0 0 20 20" focusable="false"><path d="M5.5 10.4l3 3 6-6.4" pathLength="1"/></svg></span>';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let uid = 0;
const accepts = (file, accept) => {
  if (!accept) return true;
  const name = (file.name || '').toLowerCase(), type = (file.type || '').toLowerCase();
  return accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
};

/**
 * const result = await reportDialog({
 *   reasons: null,               // [{ id, label, hint }]; default: scam, photos, price, prohibited, spam, other (texts from words.reasons)
 *   subject: '',                 // what is being reported, shown on top ('Honda Click 125 · Chiang Mai')
 *   reason: null, details: '',   // start with these filled in
 *   requireDetails: ['other'],   // reasons that need a description (true = all, false = none)
 *   minLength: 20, maxLength: 500,
 *   allowFiles: false, maxFiles: 3, accept: 'image/*', maxSize: 5,   // screenshots (MB each)
 *   askEmail: false, email: '',
 *   onSubmit: async (data) => {},// send it; a rejected promise shows words.failed (reject with a string to show your own words)
 *   autoClose: 2600,             // ms the thank-you stays before the dialog closes (0 = until Close is pressed)
 *   anchor: button,              // the dialog grows out of it (desktop)
 *   words: { title, sub, question, reasons: { scam: { label, hint } … }, next, back, send, doneTitle, doneText, … },
 * })
 * → { reason, details, files?, email? } once sent, or null when closed before. The promise also has .close().
 */
export const reportDialog = (opts = {}) => {
  const o = { reasons: null, subject: '', reason: null, details: '', requireDetails: ['other'], minLength: 20, maxLength: 500, allowFiles: false, maxFiles: 3, accept: 'image/*', maxSize: 5, askEmail: false, email: '', onSubmit: null, autoClose: 2600, anchor: null, words: null, ...opts };
  const W = { ...WORDS, ...o.words, reasons: { ...WORDS.reasons, ...o.words?.reasons } };
  const reasons = (o.reasons || REASONS).map((r) => (typeof r === 'string' ? { id: r, ...(W.reasons[r] || { label: r }) } : { ...(W.reasons[r.id] || {}), ...r }));
  const id = `gk-rpt-${++uid}`;
  let resolve; const out = new Promise((r) => { resolve = r; });
  let layer = null, step = 1, reason = reasons.some((r) => r.id === o.reason) ? o.reason : null, files = [], busy = false, sent = null, timer = 0;

  const needs = (rid) => (o.requireDetails === true ? true : o.requireDetails === false ? false : (o.requireDetails || []).includes(rid));
  const body = `<div class="gk-rpt" data-step="1">`
    + `<div class="gk-rpt__bar" aria-hidden="true"><i><b></b></i><i><b></b></i></div><p class="gk-rpt__stepno" aria-live="polite">${esc(W.step(1, 2))}</p>`
    + `<div class="gk-rpt__panel" data-p="1">${o.subject ? `<p class="gk-rpt__subject">${icon('flag')}<span>${esc(o.subject)}</span></p>` : ''}`
    + `<p class="gk-rpt__q" id="${id}-q">${esc(W.question)}</p><div class="gk-rpt__reasons" role="radiogroup" aria-labelledby="${id}-q" aria-describedby="${id}-e1">`
    + reasons.map((r) => `<button type="button" class="gk-rpt__reason" role="radio" aria-checked="${r.id === reason}" data-id="${esc(r.id)}" tabindex="-1">${RADIO}<span class="gk-rpt__rtx"><b>${esc(r.label)}</b>${r.hint ? `<small>${esc(r.hint)}</small>` : ''}</span></button>`).join('')
    + `</div><p class="gk-rpt__err" id="${id}-e1" role="alert"></p></div>`
    + `<div class="gk-rpt__panel" data-p="2" hidden><p class="gk-rpt__chosen"><span>${esc(W.reasonIs)}:</span> <b></b> <button type="button" class="gk-rpt__change">${esc(W.change)}</button></p>`
    + `<div class="gk-field gk-rpt__field gk-rpt__fdet"><label for="${id}-d"></label><textarea class="gk-input" id="${id}-d" rows="4" maxlength="${+o.maxLength || 500}" placeholder="${esc(W.placeholder)}" aria-describedby="${id}-dh"></textarea>`
    + `<small class="gk-field__hint gk-rpt__hint" id="${id}-dh"><span class="gk-rpt__msg"></span><span class="gk-rpt__count"></span></small></div>`
    + (o.allowFiles ? `<div class="gk-rpt__files"><span class="gk-rpt__flabel" id="${id}-f">${esc(W.files)}</span><ul class="gk-rpt__thumbs" aria-labelledby="${id}-f"></ul>`
      + `<button type="button" class="gk-btn gk-btn--sm gk-rpt__addf">${icon('image')}<span>${esc(W.addFiles)}</span></button>`
      + `<input type="file" class="gk-rpt__input" multiple tabindex="-1" aria-hidden="true"${o.accept ? ` accept="${esc(o.accept)}"` : ''}><small class="gk-rpt__fmsg" role="alert"></small></div>` : '')
    + (o.askEmail ? `<div class="gk-field gk-rpt__field gk-rpt__fmail"><label for="${id}-m">${esc(W.email)}</label><input class="gk-input" id="${id}-m" type="email" autocomplete="email" inputmode="email" value="${esc(o.email)}" aria-describedby="${id}-mh"><small class="gk-field__hint" id="${id}-mh">${esc(W.emailHint)}</small></div>` : '')
    + `<p class="gk-rpt__err" role="alert"></p></div>`
    + `<div class="gk-rpt__panel gk-rpt__done" data-p="3" hidden tabindex="-1">${SEAL}<h4>${esc(W.doneTitle)}</h4><p>${esc(W.doneText)}</p></div></div>`;
  const foot = `<button type="button" class="gk-btn gk-rpt__back"><span>${esc(W.cancel)}</span></button><button type="button" class="gk-btn gk-btn--primary gk-rpt__next"><span>${esc(W.next)}</span></button>`;

  const run = (el, close) => {
    const $ = (s) => el.querySelector(s);
    const wrap = $('.gk-rpt'), back = $('.gk-rpt__back'), next = $('.gk-rpt__next');
    const panel = (n) => $(`.gk-rpt__panel[data-p="${n}"]`);
    const radios = $$('.gk-rpt__reason', el), ta = $('textarea'), mail = $('input[type="email"]');
    const detField = $('.gk-rpt__fdet'), detMsg = $('.gk-rpt__msg'), detCount = $('.gk-rpt__count');
    const thumbs = $('.gk-rpt__thumbs'), fileIn = $('.gk-rpt__input'), fmsg = $('.gk-rpt__fmsg');
    ta.value = String(o.details || '').slice(0, +o.maxLength || 500);
    el.classList.add('gk-rpt-modal');

    /* ---------- step 1: reasons ---------- */
    const rove = () => { const cur = radios.find((r) => r.dataset.id === reason) || radios[0]; radios.forEach((r) => { r.tabIndex = r === cur ? 0 : -1; }); };
    const check = (r, animate = true) => {
      if (!r || busy) return;
      const was = reason; reason = r.dataset.id;
      radios.forEach((x) => x.setAttribute('aria-checked', String(x === r)));
      rove(); err(1, '');
      if (!animate || RM() || was === reason) return;
      const tick = r.querySelector('.gk-rpt__radio path'), dot = r.querySelector('.gk-rpt__radio');
      g.fromTo(dot, { scale: 0.6 }, { scale: 1, duration: 0.45, ease: 'back.out(2.6)', clearProps: 'transform' });
      g.fromTo(tick, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, delay: 0.08, ease: 'power2.out', clearProps: 'stroke-dashoffset' });
      g.fromTo(r, { scale: 0.985 }, { scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform' });
    };
    rove();
    const err = (p, text) => {
      const box = panel(p).querySelector(':scope > .gk-rpt__err'); if (!box) return;
      box.innerHTML = text ? `${icon('alert')}<span>${esc(text)}</span>` : '';
      if (text && !RM()) g.fromTo(box, { y: -4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' });
    };

    /* ---------- step 2: details ---------- */
    const minNow = () => (needs(reason) ? +o.minLength || 0 : 0);
    const setDetails = () => {
      const need = needs(reason);
      $('.gk-rpt__fdet label').textContent = need ? W.details : W.detailsOptional;
      ta.required = need; ta.setAttribute('aria-required', String(need));
      $('.gk-rpt__chosen b').textContent = reasons.find((r) => r.id === reason)?.label || '';
      count(); bad(detField, '');
    };
    const count = () => {
      const n = ta.value.length, max = +o.maxLength || 500, min = minNow();
      detCount.textContent = W.counter(n, max);
      detCount.classList.toggle('gk-is-near', n >= max * 0.9);
      if (!detField.classList.contains('gk-is-bad')) detMsg.textContent = min && n < min ? W.minHint(min) : '';
      detField.classList.toggle('gk-is-ok', !!min && n >= min);
    };
    const bad = (field, text) => {
      if (!field) return;
      field.classList.toggle('gk-is-bad', !!text);
      const hint = field === detField ? detMsg : field.querySelector('.gk-field__hint');
      if (text) { hint.textContent = text; field.querySelector('.gk-input')?.setAttribute('aria-invalid', 'true'); M.shake(field.querySelector('.gk-input')); }
      else {
        field.querySelector('.gk-input')?.removeAttribute('aria-invalid');
        if (field === detField) count(); else if (hint) hint.textContent = W.emailHint;
      }
    };
    ta.addEventListener('input', () => { if (detField.classList.contains('gk-is-bad') && ta.value.trim().length >= minNow() && (ta.value.trim() || !needs(reason))) bad(detField, ''); count(); });
    mail?.addEventListener('input', () => { if (mail.closest('.gk-field').classList.contains('gk-is-bad') && (!mail.value.trim() || EMAIL.test(mail.value.trim()))) bad(mail.closest('.gk-field'), ''); });

    // screenshots
    const tell = (t) => { if (!fmsg) return; fmsg.textContent = t; if (t) M.shake($('.gk-rpt__addf')); };
    const addFiles = (list) => {
      tell('');
      const fresh = [];
      for (const f of [...(list || [])]) {
        if (!accepts(f, o.accept)) { tell(W.wrongType(f.name)); continue; }
        if (o.maxSize && f.size > o.maxSize * MB) { tell(W.tooBig(f.name, o.maxSize)); continue; }
        if (files.length + fresh.length >= o.maxFiles) { tell(W.tooMany(o.maxFiles)); break; }
        fresh.push({ file: f, url: URL.createObjectURL(f), key: `f${Math.random().toString(36).slice(2, 8)}` });
      }
      fresh.forEach((x) => {
        const li = document.createElement('li'); li.dataset.key = x.key;
        li.innerHTML = `<img src="${esc(x.url)}" alt=""><button type="button" class="gk-rpt__rmf" aria-label="${esc(W.removeFile(x.file.name))}">${icon('close')}</button>`;
        thumbs.append(li); x.el = li;
        if (!RM()) g.fromTo(li, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
      });
      files.push(...fresh);
      $('.gk-rpt__addf').hidden = files.length >= o.maxFiles;
    };
    const dropFile = (key) => {
      const i = files.findIndex((x) => x.key === key); if (i < 0) return;
      const [x] = files.splice(i, 1);
      const done = () => { x.el.remove(); URL.revokeObjectURL(x.url); };
      if (RM()) done(); else g.to(x.el, { scale: 0.4, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: done });
      $('.gk-rpt__addf').hidden = false; tell('');
      $('.gk-rpt__addf').focus();
    };
    $('.gk-rpt__addf')?.addEventListener('click', () => fileIn.click());
    fileIn?.addEventListener('change', () => { addFiles(fileIn.files); fileIn.value = ''; });
    thumbs?.addEventListener('click', (e) => { const b = e.target.closest('.gk-rpt__rmf'); if (b) dropFile(b.closest('li').dataset.key); });

    /* ---------- moving between steps ---------- */
    const foot = () => {
      back.hidden = step === 3; next.hidden = false;
      back.querySelector('span').textContent = step === 1 ? W.cancel : W.back;
      next.querySelector('span').textContent = step === 1 ? W.next : step === 2 ? W.send : W.close;
    };
    const go = (to) => {
      const from = step; if (from === to) return;
      const pOld = panel(from), pNew = panel(to), dir = to > from ? 1 : -1;
      const h0 = wrap.offsetHeight;
      step = to; wrap.dataset.step = String(to);
      pOld.hidden = true; pNew.hidden = false;
      $('.gk-rpt__stepno').textContent = to < 3 ? W.step(to, 2) : '';
      foot();
      if (to === 2) setDetails();
      const h1 = wrap.offsetHeight;
      if (!RM()) {
        wrap.classList.add('gk-is-moving');
        g.fromTo(wrap, { height: h0 }, { height: h1, duration: 0.42, ease: 'power3.inOut', clearProps: 'height', onComplete: () => wrap.classList.remove('gk-is-moving') });
        g.fromTo(pNew, { x: 28 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity' });
        g.fromTo($('.gk-rpt__bar i:last-child b'), { scaleX: to >= 2 ? 0 : 1 }, { scaleX: to >= 2 ? 1 : 0, duration: 0.45, ease: 'power3.inOut' });
      } else g.set($('.gk-rpt__bar i:last-child b'), { scaleX: to >= 2 ? 1 : 0 });
      if (to === 1) (radios.find((r) => r.dataset.id === reason) || radios[0]).focus({ preventScroll: true });
      if (to === 2) ta.focus({ preventScroll: true });
    };
    const busyOn = (on) => {
      busy = on;
      next.disabled = on; back.disabled = on;
      [ta, mail, $('.gk-rpt__addf'), $('.gk-rpt__change'), ...$$('.gk-rpt__rmf', el)].forEach((x) => { if (x) x.disabled = on; });
      el.setAttribute('aria-busy', String(on)); el.toggleAttribute('data-busy', on);
      const label = next.querySelector('span');
      if (on) { next.insertAdjacentHTML('afterbegin', spinner({ size: 15, tone: 'current', decorative: true, track: false })); label.textContent = W.sending; }
      else { next.querySelector('.gk-orb')?.remove(); label.textContent = W.send; }
      if (!RM()) g.fromTo(label, { y: on ? 6 : -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' });
    };
    const validate = () => {
      const t = ta.value.trim(), min = minNow();
      if (needs(reason) && !t) { bad(detField, W.required); ta.focus(); return false; }
      if (min && t.length < min) { bad(detField, W.tooShort(min, t.length)); ta.focus(); return false; }
      if (mail && mail.value.trim() && !EMAIL.test(mail.value.trim())) { bad(mail.closest('.gk-field'), W.badEmail); mail.focus(); return false; }
      return true;
    };
    const success = (data) => {
      sent = data; resolve(data);
      go(3);
      const done = panel(3);
      next.focus({ preventScroll: true });
      if (!RM()) {
        const tl = g.timeline();
        tl.fromTo(done.querySelector('.gk-rpt__ring'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 0.15)
          .fromTo(done.querySelector('.gk-rpt__seal'), { scale: 0.8 }, { scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, 0.15)
          .fromTo(done.querySelector('.gk-rpt__ok'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, 0.6)
          .fromTo(done.querySelectorAll('h4, p'), { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.45);
      }
      if (o.autoClose > 0) timer = setTimeout(() => close(), o.autoClose);
    };
    const submit = async () => {
      err(2, '');
      if (!validate()) return;
      const data = { reason, details: ta.value.trim() };
      if (o.allowFiles) data.files = files.map((x) => x.file);
      if (o.askEmail) data.email = mail.value.trim();
      if (!o.onSubmit) { success(data); return; }
      busyOn(true);
      try {
        await o.onSubmit(data);
        if (!el.isConnected) { resolve(data); return; }
        busyOn(false); success(data);
      } catch (e) {
        if (!el.isConnected) { resolve(null); return; }
        busyOn(false);
        err(2, typeof e === 'string' && e ? e : W.failed);   // reject with a string to show your own words
        M.shake(next);
      }
    };
    next.addEventListener('click', () => {
      if (busy) return;
      if (step === 1) {
        if (!reason) { err(1, W.pickReason); M.shake($('.gk-rpt__reasons')); radios[0].focus(); return; }
        go(2);
      } else if (step === 2) submit();
      else close();
    });
    back.addEventListener('click', () => { if (busy) return; if (step === 1) close(); else if (step === 2) go(1); });
    $('.gk-rpt__change').addEventListener('click', () => { if (!busy) go(1); });

    const group = $('.gk-rpt__reasons');
    group.addEventListener('click', (e) => { const r = e.target.closest('.gk-rpt__reason'); if (r) { check(r); r.focus(); } });
    group.addEventListener('keydown', (e) => {
      const r = e.target.closest('.gk-rpt__reason'); if (!r) return;
      const i = radios.indexOf(r);
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: radios.length - 1 }[e.key];
      if (to != null) { e.preventDefault(); const n = radios[(to + radios.length) % radios.length]; check(n); n.focus(); return; }
      if (e.key === ' ') { e.preventDefault(); check(r); }
      else if (e.key === 'Enter') { e.preventDefault(); if (r.dataset.id === reason) next.click(); else check(r); }
    });
    // Ctrl/Cmd + Enter in the box sends
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); next.click(); } });

    foot(); g.set($('.gk-rpt__bar i:last-child b'), { scaleX: 0 });
    (radios.find((r) => r.dataset.id === reason) || radios[0])?.focus({ preventScroll: true });
    el.__rptCleanup = () => { clearTimeout(timer); files.forEach((x) => URL.revokeObjectURL(x.url)); };
  };

  layer = modal({
    title: raw(esc(W.title)), sub: W.sub ? raw(esc(W.sub)) : '', body: raw(body), foot: raw(foot), anchor: o.anchor, words: { close: W.close },
    onMount: run,
    onClose: () => { layer?.el?.__rptCleanup?.(); if (!sent && !layer?.el?.hasAttribute('data-busy')) resolve(null); },
  });
  out.close = () => layer?.close();
  return out;
};

/**
 * const rb = reportButton(el, {
 *   look: 'link',       // 'link' (quiet text with a flag) | 'button'
 *   once: false,        // after a sent report it turns into a disabled "Reported"
 *   onResult(result),   // what the dialog gave back (null when closed)
 *   ...reportDialog options (reasons, onSubmit, allowFiles, askEmail, words…; words.button / words.reported for the button)
 * })
 * rb.open() → the dialog's promise · rb.reported · rb.el · rb.destroy()
 * el is your own <button>/<a> (it gets the behaviour) or an empty element to build the button in.
 */
export const reportButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { look: 'link', once: false, onResult: null, ...opts };
  const W = { ...WORDS, ...o.words };
  let b = el, built = false, open = null, reported = false;
  if (!el.matches('button, a, [role="button"]')) {
    el.innerHTML = `<button type="button" class="gk-rptbtn gk-rptbtn--${o.look === 'button' ? 'button gk-btn gk-btn--sm' : 'link'}">${icon('flag')}<span>${esc(W.button)}</span></button>`;
    b = el.firstElementChild; built = true;
  }
  b.setAttribute('aria-haspopup', 'dialog');
  const mark = () => {
    reported = true; b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.classList.add('gk-is-reported');
    const label = b.querySelector('span') || b;
    label.textContent = W.reported;
    const svg = b.querySelector('svg'); if (svg) svg.outerHTML = icon('check');
    if (!RM()) M.pop(b);
  };
  const api = {
    el: b,
    get reported() { return reported; },
    open() {
      if (open || reported) return open;
      const p = reportDialog({ ...o, anchor: b });
      open = p;
      p.then((res) => { open = null; if (res && o.once && b.isConnected) mark(); o.onResult?.(res); });
      return p;
    },
    destroy() { ac.abort(); open?.close?.(); if (built) el.innerHTML = ''; },
  };
  const ac = new AbortController();
  b.addEventListener('click', (e) => { if (b.tagName === 'A') e.preventDefault(); M.pop(b); api.open(); }, { signal: ac.signal });
  return api;
};
