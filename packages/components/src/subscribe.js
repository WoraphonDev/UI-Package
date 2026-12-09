/* Email subscribe: one email field and a button, for a newsletter or a waitlist. The label sits
   inside the field and floats up when you type; a small tick draws itself at the end of the field
   once the address looks complete. Sending an address that is empty or wrong turns the field red,
   says why under it and gives a small shake; leaving the field with a half-typed address says so
   too. A good address makes the button busy (a spinner) while your onSubmit runs, and when it
   succeeds the button grows across the whole row and turns into the thank-you message, with a
   tick drawn in a circle. If onSubmit fails, its message shows under the field and the button
   comes back. Everything that changes is read out by a polite live region. Nothing is sent
   anywhere by this file: call your mailing list in onSubmit. With reduced motion the message
   simply appears and nothing shakes. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { spinner } from './spinner.js';
import { EMAIL, speak, takeOver, own } from './util.js';

const WORDS = localized('subscribeForm', {
  label: 'Email address', button: 'Subscribe', hint: 'One email a month. No spam.',
  missing: 'Enter your email first.', bad: 'That email looks incomplete.',
  busy: 'Subscribing…', done: 'You’re subscribed!', doneText: 'Check your inbox to confirm.',
  failed: 'Something went wrong. Please try again.',
});
let uid = 0;

/**
 * const sub = subscribeForm(el, {
 *   value: '',                         // fill the field in to start with
 *   name: 'email',                     // the input's name
 *   icon: '',                          // an icon inside the field on the left, e.g. 'mail'
 *   layout: 'row' | 'stack',           // button beside the field (wraps under it when narrow) or always under it
 *   validate: (email) => '',           // your own extra check: return a message to refuse the address
 *   resetAfter: 0,                     // ms after success before the empty form comes back (0 = stay thanked)
 *   words: { label, button, hint, missing, bad, busy, done, doneText, failed },
 *   onSubmit: async (email, sub) => {},   // resolve (a string replaces doneText); reject or throw to show the error
 * })
 * sub.value · sub.state ('idle' | 'bad' | 'busy' | 'done') · sub.setError('…') · sub.reset() · sub.el · sub.destroy()
 */
export const subscribeForm = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { value: '', name: 'email', icon: '', layout: 'row', validate: null, resetAfter: 0, words: null, onSubmit: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const id = `gk-sub${++uid}`;
  const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });

  el.innerHTML = `<form class="gk-subscribe gk-subscribe--${o.layout === 'stack' ? 'stack' : 'row'}${o.icon ? ' gk-subscribe--icon' : ''}" novalidate>`
    + '<div class="gk-subscribe__stage"><div class="gk-subscribe__row">'
    + `<div class="gk-subscribe__box">${o.icon ? `<span class="gk-subscribe__ic" aria-hidden="true">${icon(o.icon)}</span>` : ''}`
    + `<input class="gk-input gk-subscribe__input" id="${id}-in" type="email" name="${esc(o.name)}" value="${esc(o.value)}" placeholder=" " autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" aria-describedby="${id}-hint">`
    + `<label class="gk-subscribe__label" for="${id}-in">${esc(W.label)}</label>`
    + '<svg class="gk-subscribe__ok" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10.5 3.2 3.2L15 6.5"/></svg></div>'
    + `<button type="submit" class="gk-btn gk-btn--primary gk-subscribe__go"><span class="gk-subscribe__go-text">${esc(W.button)}</span>`
    + `<span class="gk-subscribe__spin">${spinner({ size: 18, tone: 'current', decorative: true })}</span></button></div>`
    + '<div class="gk-subscribe__done" tabindex="-1" hidden><svg class="gk-subscribe__tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.4 3 3 6-6.4"/></svg>'
    + `<span class="gk-subscribe__done-text">${esc(W.done)}</span></div></div>`
    + `<p class="gk-subscribe__hint" id="${id}-hint">${esc(W.hint)}</p>`
    + '<p class="gk-subscribe__sr" role="status" aria-live="polite"></p></form>';

  const form = el.firstElementChild, q = (s) => form.querySelector(s);
  const input = q('.gk-subscribe__input'), go = q('.gk-subscribe__go'), row = q('.gk-subscribe__row'), box = q('.gk-subscribe__box');
  const done = q('.gk-subscribe__done'), doneText = q('.gk-subscribe__done-text'), hint = q('.gk-subscribe__hint'), sr = q('.gk-subscribe__sr');
  let state = 'idle', timer = 0;

  const say = (t) => speak(sr, t);
  const setHint = (t, tone = '') => {
    const same = hint.textContent === t;
    hint.textContent = t; hint.className = `gk-subscribe__hint${tone ? ` gk-is-${tone}` : ''}`;
    if (!same && !RM() && tone) g.fromTo(hint, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'opacity,transform' });
  };
  const problem = (v) => (!v ? W.missing : !EMAIL.test(v) ? W.bad : o.validate?.(v) || '');
  const looksOk = () => { const ok = EMAIL.test(input.value.trim()); form.classList.toggle('gk-is-valid', ok); return ok; };
  const setState = (s) => { state = s; form.dataset.state = s; };
  const showError = (text, { loud = true, announce = false } = {}) => {
    setState('bad'); form.classList.add('gk-is-bad');
    input.setAttribute('aria-invalid', 'true');
    setHint(text, 'bad');
    if (announce) say(text);
    if (loud) M.shake(box);
  };
  const clearError = () => {
    if (state !== 'bad') return;
    setState('idle'); form.classList.remove('gk-is-bad');
    input.removeAttribute('aria-invalid');
    setHint(W.hint);
  };
  const setBusy = (v) => {
    form.classList.toggle('gk-is-busy', v); form.classList.toggle('gk-subscribe--still', RM());
    v ? form.setAttribute('aria-busy', 'true') : form.removeAttribute('aria-busy');
    v ? go.setAttribute('aria-disabled', 'true') : go.removeAttribute('aria-disabled');
    input.readOnly = v;
  };

  /* The button grows over the field and becomes the message: a panel laid over the row starts
     clipped to the button's own box and colour, then opens to the full row and fades to green. */
  const morph = (text) => {
    doneText.textContent = text || W.done;
    const r = row.getBoundingClientRect(), b = go.getBoundingClientRect();
    const radius = getComputedStyle(go).borderTopLeftRadius;
    done.hidden = false;
    row.inert = true;
    done.focus({ preventScroll: true });
    if (RM()) { row.style.visibility = 'hidden'; return; }
    const ins = (t, rt, bt, l) => `inset(${t}px ${rt}px ${bt}px ${l}px round ${radius})`;
    const from = ins(b.top - r.top, r.right - b.right, r.bottom - b.bottom, b.left - r.left);
    const bg = getComputedStyle(go).backgroundColor;
    g.timeline({ onComplete: () => { row.style.visibility = 'hidden'; g.set(row, { clearProps: 'opacity' }); } })
      .to(row, { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.12)
      .fromTo(done, { clipPath: from, backgroundColor: bg }, { clipPath: ins(0, 0, 0, 0), duration: 0.55, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
      .to(done, { backgroundColor: getComputedStyle(done).backgroundColor, duration: 0.45, ease: 'power1.out', clearProps: 'backgroundColor' }, 0.2)
      .fromTo(done.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'back.out(1.8)', clearProps: 'opacity,transform' }, 0.3)
      .fromTo(done.querySelector('circle'), { strokeDashoffset: 63 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out', clearProps: 'strokeDashoffset' }, 0.35)
      .fromTo(done.querySelector('path'), { strokeDashoffset: 14 }, { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out', clearProps: 'strokeDashoffset' }, 0.7);
  };
  const succeed = (text) => {
    setState('done'); form.classList.add('gk-is-done');
    morph(typeof text === 'string' && text ? text : W.done);
    setHint(W.doneText, 'good');
    say(`${typeof text === 'string' && text ? text : W.done} ${W.doneText}`);
    if (o.resetAfter > 0) timer = setTimeout(() => api.reset(), o.resetAfter);
  };

  on(input, 'input', () => { looksOk(); if (state === 'bad' && !problem(input.value.trim())) clearError(); });
  on(input, 'blur', () => {
    const v = input.value.trim();
    if (state === 'idle' && v && !EMAIL.test(v)) showError(W.bad, { loud: false, announce: true });
  });
  on(form, 'submit', async (e) => {
    e.preventDefault();
    if (state === 'busy' || state === 'done') return;
    const v = input.value.trim(), bad = problem(v);
    if (bad) { showError(bad); input.focus(); return; }
    clearError();
    if (!o.onSubmit) { succeed(); return; }
    setState('busy'); setBusy(true); say(W.busy);
    try {
      const r = await o.onSubmit(v, api);
      if (ac.signal.aborted) return;
      setBusy(false);
      if (r === false) throw new Error('');
      succeed(r);
    } catch (err) {
      if (ac.signal.aborted) return;
      setBusy(false); setState('idle');
      showError((typeof err === 'string' ? err : err?.message) || W.failed, { announce: true });
    }
  });

  const api = {
    root: form, el: form,
    get value() { return input.value.trim(); },
    get state() { return state; },
    /** Show a message of your own under the field (red); '' clears it. */
    setError(text) { if (state === 'busy' || state === 'done') return; text ? showError(text, { announce: true }) : clearError(); },
    /** Back to an empty field (also after success). */
    reset() {
      clearTimeout(timer);
      if (state === 'busy') return;
      const wasDone = state === 'done', refocus = wasDone && done.contains(document.activeElement);
      g.killTweensOf([done, ...done.querySelectorAll('*'), row]);
      setState('idle'); form.classList.remove('gk-is-done', 'gk-is-bad', 'gk-is-valid');
      input.removeAttribute('aria-invalid'); input.value = '';
      setHint(W.hint); say('');
      done.hidden = true; row.inert = false; row.style.visibility = ''; g.set(row, { clearProps: 'opacity,transform' });
      if (wasDone && !RM()) g.fromTo(row, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'opacity,transform' });
      if (refocus) input.focus({ preventScroll: true });
    },
    destroy() { clearTimeout(timer); ac.abort(); g.killTweensOf([form, ...form.querySelectorAll('*')]); el.innerHTML = ''; },
  };
  setState('idle');
  looksOk();
  return own(el, api);
};
