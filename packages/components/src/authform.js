/* Sign in / create account card. A two-way switch at the top slides its stretchy thumb between
   “Sign in” and “Create account”. For a new account the name field (and, if asked for, the
   “confirm password” field) grows open and the forgot-password link fades away; going back to
   sign in folds them shut again. The password field has a show / hide eye, and on sign-up a
   strength meter (passwordMeter) grows in under it. The submit label rolls to the new words.
   Sending checks every field first: a field with a problem turns red, says why under it and the
   card gives a small shake; the first one gets the focus. onSubmit may return a Promise: the
   button shows a spinner until it settles, and a rejection shows its message (on a field too,
   if the error names one). Nothing is sent anywhere by this file: call your own auth in onSubmit. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { passwordMeter, passwordToggle } from './password.js';
import { EMAIL, uid, takeOver, own } from './util.js';

const WORDS = localized('authForm', {
  signIn: 'Sign in', signUp: 'Create account', modes: 'Sign in or create an account',
  name: 'Full name', email: 'Email', password: 'Password', confirm: 'Confirm password',
  emailPh: 'you@example.com', newPasswordPh: 'At least 8 characters',
  remember: 'Remember me', forgot: 'Forgot password?',
  nameMissing: 'Add your name.', emailMissing: 'Enter your email.', emailBad: 'Enter a full email address, like name@example.com.',
  passwordMissing: 'Enter your password.', passwordWeak: 'Choose a stronger password (see the list below).', passwordShort: (n) => `Use ${n} or more characters.`,
  confirmMissing: 'Type the password again.', confirmBad: 'The two passwords don’t match.',
  invalid: (n) => (n === 1 ? 'Check the highlighted field.' : `Check the ${n} highlighted fields.`),
  busyIn: 'Signing in…', busyUp: 'Creating your account…',
  doneIn: 'Signed in. Welcome back!', doneUp: 'Account created. Welcome!',
  failed: 'Something went wrong. Please try again.',
  show: 'Show password', hide: 'Hide password',
  meter: null,                 // words for the strength meter (see passwordMeter)
});
const ORDER = ['name', 'email', 'password', 'confirm'];

const txt = (w, ...a) => (typeof w === 'function' ? w(...a) : w);
const describe = (el, id, add) => {
  const now = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== id);
  const next = add ? [id, ...now] : now;
  next.length ? el.setAttribute('aria-describedby', next.join(' ')) : el.removeAttribute('aria-describedby');
};

/**
 * const f = authForm(el, {
 *   mode: 'in' | 'up',                 // start on sign in or create account
 *   fields: { name: true, confirm: false, remember: true, forgot: true },   // forgot: true (button → onForgot) or a URL
 *   meter: true,                       // strength meter on sign-up; or passwordMeter options { rules, min, minScore, score, list, lock }
 *   min: 8,                            // shortest password on sign-up when meter is false
 *   values: { name, email, remember }, // fill in to start with
 *   validate: (values, mode) => ({ email: 'message' }),   // your own extra checks
 *   words: { signIn, signUp, modes, name, email, password, confirm, emailPh, newPasswordPh, remember, forgot,
 *            nameMissing, emailMissing, emailBad, passwordMissing, passwordWeak, passwordShort(n), confirmMissing, confirmBad,
 *            invalid(n), busyIn, busyUp, doneIn, doneUp, failed, show, hide, meter: { …passwordMeter words } },
 *   onSubmit: async (values, mode, f) => …,   // reject (or throw) to show an error; Error.field = 'email' marks that field
 *   onModeChange(mode, f), onForgot(email, f),
 * })
 * f.mode · f.setMode('in' | 'up') · f.values · f.busy · f.setError(field, message) · f.reset() · f.el · f.destroy()
 */
export const authForm = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { mode: 'in', fields: null, meter: true, min: 8, values: null, validate: null, words: null, onSubmit: null, onModeChange: null, onForgot: null, ...opts };
  const F = { name: true, confirm: false, remember: true, forgot: true, ...o.fields };
  const W = { ...WORDS, ...o.words };
  const V = { name: '', email: '', remember: true, ...o.values };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const id = uid('gk-auth');

  const field = (k, type, auto, extra = '') => `<div class="gk-field gk-auth__field" data-f="${k}"><label for="${id}-${k}">${esc(W[k])}</label>`
    + `<input class="gk-input" id="${id}-${k}" name="${k}" type="${type}" autocomplete="${auto}"${extra}>`
    + `<small class="gk-field__hint gk-auth__err" id="${id}-${k}-err" hidden></small></div>`;
  const grow = (inner, cls = '') => `<div class="gk-auth__grow${cls}" data-only="up" hidden>${inner}</div>`;
  const forgot = !F.forgot ? '' : typeof F.forgot === 'string'
    ? `<a class="gk-auth__forgot" href="${esc(F.forgot)}">${esc(W.forgot)}</a>`
    : `<button type="button" class="gk-auth__forgot">${esc(W.forgot)}</button>`;

  el.innerHTML = `<form class="gk-auth" novalidate data-mode="in" aria-label="${esc(W.signIn)}">`
    + `<div class="gk-seg gk-auth__switch" role="group" aria-label="${esc(W.modes)}"><span class="gk-seg__thumb"></span>`
    + `<button type="button" data-v="in" aria-pressed="true">${esc(W.signIn)}</button><button type="button" data-v="up" aria-pressed="false">${esc(W.signUp)}</button></div>`
    + (F.name ? grow(field('name', 'text', 'name', ` value="${esc(V.name)}"`)) : '')
    + field('email', 'email', 'email', ` value="${esc(V.email)}" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="${esc(W.emailPh)}"`)
    + field('password', 'password', 'current-password')
    + (o.meter ? grow('', ' gk-auth__meter') : '')
    + (F.confirm ? grow(field('confirm', 'password', 'new-password')) : '')
    + (F.remember || forgot ? `<div class="gk-auth__row">${F.remember ? `<label class="gk-auth__check"><button type="button" class="gk-check" role="checkbox" aria-checked="${!!V.remember}" aria-labelledby="${id}-rem">${icon('check')}</button><span id="${id}-rem">${esc(W.remember)}</span></label>` : '<span></span>'}${forgot}</div>` : '')
    + `<button type="submit" class="gk-btn gk-btn--primary gk-btn--lg gk-btn--block gk-auth__go"><span class="gk-auth__roll"><span>${esc(W.signIn)}</span></span><span class="gk-auth__spin" aria-hidden="true"></span></button>`
    + '<p class="gk-auth__msg" role="status" aria-live="polite"></p></form>';

  const form = el.firstElementChild;
  const q = (s) => form.querySelector(s);
  const inputs = Object.fromEntries(ORDER.map((k) => [k, q(`input[name="${k}"]`)]).filter(([, i]) => i));
  const thumb = q('.gk-seg__thumb'), modeBtns = $$('.gk-auth__switch button', form), grows = $$('.gk-auth__grow', form), meterWrap = q('.gk-auth__meter');
  const go = q('.gk-auth__go'), roll = q('.gk-auth__roll'), msg = q('.gk-auth__msg'), check = q('.gk-auth__check .gk-check'), forgotEl = q('.gk-auth__forgot');
  const eye = passwordToggle(inputs.password, { words: { show: W.show, hide: W.hide } });
  const stopTrack = M.trackIndicator(thumb, () => q('.gk-auth__switch [aria-pressed="true"]'), { radius: 99 });
  let mode = '', meter = null, busy = false, first = true;
  const live = (k) => !!inputs[k] && (k === 'email' || k === 'password' || mode === 'up');

  /* ---------- small motions ---------- */
  const note = (t, tone = '') => {
    msg.textContent = t;
    msg.className = `gk-auth__msg${tone ? ` gk-is-${tone}` : ''}`;
    g.killTweensOf(msg);
    if (t && !RM()) g.fromTo(msg, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
  const fold = (w, show, animate, done) => {
    g.killTweensOf([w, w.firstElementChild]);
    w.inert = !show;
    if (!animate || RM()) { w.hidden = !show; g.set(w, { clearProps: 'height,opacity,overflow' }); if (!show) done?.(); return; }
    if (show) {
      const h0 = w.hidden ? 0 : w.offsetHeight;
      w.hidden = false;
      g.fromTo(w, { height: h0, opacity: h0 ? +g.getProperty(w, 'opacity') : 0, overflow: 'hidden' }, { height: 'auto', opacity: 1, duration: 0.46, ease: 'power3.out', clearProps: 'height,opacity,overflow' });
      if (w.firstElementChild) g.fromTo(w.firstElementChild, { y: -10 }, { y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' });
    } else if (!w.hidden) {
      g.to(w, { height: 0, opacity: 0, overflow: 'hidden', duration: 0.34, ease: 'power2.inOut',
        onComplete: () => { w.hidden = true; g.set(w, { clearProps: 'height,opacity,overflow' }); done?.(); } });
    } else done?.();
  };
  const rollLabel = (text, up) => {
    const old = [...roll.children], neu = document.createElement('span');
    neu.textContent = text; roll.append(neu);
    old.forEach((s) => s.setAttribute('aria-hidden', 'true'));
    g.killTweensOf(old);
    if (RM() || first) { old.forEach((s) => s.remove()); return; }
    g.to(old, { yPercent: up ? -115 : 115, opacity: 0, duration: 0.26, ease: 'power2.in', onComplete: () => old.forEach((s) => s.remove()) });
    g.fromTo(neu, { yPercent: up ? 115 : -115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, delay: 0.05, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
  };

  /* ---------- errors ---------- */
  const setErr = (k, text) => {
    const inp = inputs[k]; if (!inp) return;
    const f = inp.closest('.gk-field'), e = f.querySelector('.gk-auth__err'), was = !e.hidden;
    if (text) {
      inp.setAttribute('aria-invalid', 'true'); f.classList.add('gk-is-bad');
      e.textContent = text; e.hidden = false; describe(inp, e.id, true);
      if (!was && !RM()) g.fromTo(e, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    } else {
      inp.removeAttribute('aria-invalid'); f.classList.remove('gk-is-bad');
      e.textContent = ''; e.hidden = true; describe(inp, e.id, false);
    }
  };
  const clearErrs = () => ORDER.forEach((k) => setErr(k, ''));
  const values = () => {
    const v = {};
    if (live('name')) v.name = inputs.name.value.trim();
    v.email = inputs.email.value.trim();
    v.password = inputs.password.value;
    if (check) v.remember = check.getAttribute('aria-checked') === 'true';
    return v;
  };
  const findErrs = () => {
    const v = values(), errs = {};
    if (live('name') && !v.name) errs.name = W.nameMissing;
    if (!v.email) errs.email = W.emailMissing;
    else if (!EMAIL.test(v.email)) errs.email = W.emailBad;
    if (!v.password) errs.password = W.passwordMissing;
    else if (mode === 'up') {
      if (meter && !meter.valid) errs.password = W.passwordWeak;
      else if (!meter && [...v.password].length < o.min) errs.password = txt(W.passwordShort, o.min);
    }
    if (live('confirm')) {
      const c = inputs.confirm.value;
      if (!c) errs.confirm = W.confirmMissing;
      else if (c !== v.password) errs.confirm = W.confirmBad;
    }
    const extra = o.validate?.(v, mode) || {};
    Object.entries(extra).forEach(([k, m]) => { if (m && !errs[k] && live(k)) errs[k] = m; });
    return errs;
  };

  /* ---------- mode ---------- */
  const setMode = (m, { animate = true } = {}) => {
    m = m === 'up' ? 'up' : 'in';
    if (busy || m === mode) return false;
    const up = m === 'up';
    mode = m; form.dataset.mode = m;
    form.setAttribute('aria-label', up ? W.signUp : W.signIn);
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === m));
    M.indicator(thumb, q(`.gk-auth__switch [data-v="${m}"]`), { radius: 99, animate: animate && !first });
    const pw = inputs.password;
    pw.autocomplete = up ? 'new-password' : 'current-password';
    pw.placeholder = up ? W.newPasswordPh : '';
    clearErrs(); note('');
    if (up && o.meter && !meter) {
      const mo = typeof o.meter === 'object' ? o.meter : {};
      meter = passwordMeter(pw, { ...mo, reveal: false, panel: meterWrap, words: { ...mo.words, ...W.meter } });
    }
    const anim = animate && !first;
    grows.forEach((w) => fold(w, up, anim, w === meterWrap ? () => { meter?.destroy(); meter = null; } : null));
    if (forgotEl) {
      forgotEl.inert = up; g.killTweensOf(forgotEl);
      if (!anim || RM()) g.set(forgotEl, { opacity: up ? 0 : 1, x: 0 });
      else g.to(forgotEl, { opacity: up ? 0 : 1, x: up ? 8 : 0, duration: 0.3, ease: 'power2.out' });
    }
    rollLabel(up ? W.signUp : W.signIn, up);
    if (!first) o.onModeChange?.(m, api);
    return true;
  };

  /* ---------- busy + submit ---------- */
  const setBusy = (v) => {
    busy = v;
    form.classList.toggle('gk-is-busy', v); form.classList.toggle('gk-auth--still', RM());
    v ? form.setAttribute('aria-busy', 'true') : form.removeAttribute('aria-busy');
    v ? go.setAttribute('aria-disabled', 'true') : go.removeAttribute('aria-disabled');
    Object.values(inputs).forEach((i) => { i.readOnly = v; });
    modeBtns.forEach((b) => { b.disabled = v; });
    if (check) v ? check.setAttribute('aria-disabled', 'true') : check.removeAttribute('aria-disabled');
  };
  on(form, 'submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = findErrs(), bad = ORDER.filter((k) => errs[k]);
    ORDER.forEach((k) => live(k) && setErr(k, errs[k] || ''));
    if (bad.length) {
      note(txt(W.invalid, bad.length), 'bad');
      M.shake(form);
      inputs[bad[0]].focus();
      return;
    }
    const m = mode, v = values();
    if (!o.onSubmit) { note(m === 'up' ? W.doneUp : W.doneIn, 'good'); return; }
    setBusy(true); note(m === 'up' ? W.busyUp : W.busyIn);
    try {
      const r = await o.onSubmit(v, m, api);
      if (ac.signal.aborted) return;
      setBusy(false);
      if (r === false) throw new Error('');
      note(typeof r === 'string' && r ? r : m === 'up' ? W.doneUp : W.doneIn, 'good');
    } catch (err) {
      if (ac.signal.aborted) return;
      setBusy(false);
      const text = (typeof err === 'string' ? err : err?.message) || W.failed;
      const k = err?.field;
      note(text, 'bad');
      M.shake(form);
      if (k && live(k)) { setErr(k, text); inputs[k].focus(); }
    }
  });

  /* ---------- wiring ---------- */
  on(q('.gk-auth__switch'), 'click', (e) => { const b = e.target.closest('button[data-v]'); if (b && setMode(b.dataset.v)) M.pop(b); });
  on(q('.gk-auth__switch'), 'keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const dir = document.dir === 'rtl' || getComputedStyle(form).direction === 'rtl' ? -1 : 1;
    const next = e.key === 'Home' ? 'in' : e.key === 'End' ? 'up' : (e.key === 'ArrowRight') === (dir === 1) ? 'up' : 'in';
    setMode(next); q(`.gk-auth__switch [data-v="${next}"]`).focus();
  });
  on(form, 'input', (e) => {               // a red field is checked again on every key and clears once fixed
    const k = e.target.name;
    if (!inputs[k]) return;
    const bad = ORDER.filter((x) => inputs[x]?.getAttribute('aria-invalid') === 'true' && (x === k || (k === 'password' && x === 'confirm')));
    if (!bad.length) return;
    const errs = findErrs();
    bad.forEach((x) => setErr(x, errs[x] || ''));
    if (!ORDER.some((x) => inputs[x]?.getAttribute('aria-invalid') === 'true') && msg.classList.contains('gk-is-bad')) note('');
  });
  if (check) on(check, 'click', () => { if (busy) return; check.setAttribute('aria-checked', check.getAttribute('aria-checked') !== 'true'); M.pop(check); });
  if (forgotEl && forgotEl.tagName === 'BUTTON') on(forgotEl, 'click', () => o.onForgot?.(inputs.email.value.trim(), api));

  const api = {
    root: form,
    el: form,
    get mode() { return mode; },
    setMode: (m) => setMode(m),
    get values() { return values(); },
    get busy() { return busy; },
    setError: (k, text) => { if (live(k)) setErr(k, text || ''); },
    reset() {
      if (busy) return;
      form.reset(); clearErrs(); note('');
      if (check) check.setAttribute('aria-checked', !!V.remember);
      eye?.show(false); meter?.check();
    },
    destroy() {
      ac.abort(); stopTrack();
      meter?.destroy(); eye?.destroy();
      g.killTweensOf([form, ...form.querySelectorAll('*')]); g.killTweensOf(thumb.__st ?? {});
      el.innerHTML = '';
    },
  };
  setMode(o.mode, { animate: false });
  first = false;
  return own(el, api);
};
