/* Code field (one-time code / PIN): one box per character.
   Typing moves to the next box, Backspace goes back, paste or the phone's code autofill
   fills every box at once. Each character pops in. When the code is checked, otpState()
   plays the answer: 'good' turns the boxes green in a wave, then gathers them into a tick;
   'bad' shakes them red and clears them for another try. */
import * as M from '@gecko-ui-kit/motion';
import { g, D, RM, $$ } from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4 4L18.5 7.5"/></svg>';

/** otp({ length: 6, split: false, mask: false, letters: false, label: 'Verification code', name }) → HTML */
export const otp = ({ length = 6, split = false, mask = false, letters = false, label = 'Verification code', name = '' } = {}) => {
  const half = split ? Math.ceil(length / 2) : -1;
  const box = (i) => `<input class="gk-otp__box" type="${mask ? 'password' : 'text'}" inputmode="${letters ? 'text' : 'numeric'}"${letters ? '' : ' pattern="[0-9]*"'} autocomplete="${i === 0 ? 'one-time-code' : 'off'}" autocapitalize="characters" spellcheck="false" aria-label="${esc(label)}, ${i + 1} of ${length}">`;
  return `<div class="gk-otp${letters ? ' gk-otp--letters' : ''}" role="group" aria-label="${esc(label)}" data-otp="${esc(name || 'code')}" data-len="${length}"${letters ? ' data-letters' : ''}>${Array.from({ length }, (_, i) => (i === half ? '<span class="gk-otp__dash" aria-hidden="true"></span>' : '') + box(i)).join('')}<span class="gk-otp__done" aria-hidden="true">${TICK}</span></div>`;
};

const boxes = (el) => $$('.gk-otp__box', el);
const clean = (el, s) => (el.hasAttribute('data-letters') ? String(s).toUpperCase().replace(/[^A-Z0-9]/g, '') : String(s).replace(/\D/g, ''));
/** The code typed so far ('' for empty boxes at the end). */
export const otpValue = (el) => boxes(el).map((b) => b.value).join('');

const popIn = (b) => {
  b.classList.toggle('gk-is-filled', !!b.value);
  if (b.value && !RM()) g.fromTo(b, { scale: 0.86, y: 3 }, { scale: 1, y: 0, duration: 0.45, ease: 'back.out(3)', overwrite: 'auto', clearProps: 'transform' });
};

/** Wire every .gk-otp inside root. onComplete(code, el) runs when the last box is filled. */
export const bindOtp = (root, onComplete) => $$(root.matches?.('.gk-otp') ? [root] : $$('.gk-otp[data-otp]', root)).forEach((el) => {
  el.__otpDone ||= [];
  if (onComplete && !el.__otpDone.includes(onComplete)) el.__otpDone.push(onComplete);
  if (el.__otp) return; el.__otp = true;
  const list = boxes(el);
  const check = () => {
    const code = otpValue(el);
    if (code.length === list.length && !el.classList.contains('gk-is-good')) { list[list.length - 1].blur(); el.__otpDone.forEach((fn) => fn(code, el)); }
  };
  /** Write text into the boxes from index i on; focus the next empty one. */
  const fill = (i, text) => {
    const chars = [...clean(el, text)].slice(0, list.length - i);
    chars.forEach((ch, k) => { list[i + k].value = ch; popIn(list[i + k]); });
    const next = list.find((b) => !b.value) || list[Math.min(i + chars.length, list.length - 1)];
    next.focus(); check();
  };
  list.forEach((b, i) => {
    b.addEventListener('focus', () => { el.classList.remove('gk-is-bad'); requestAnimationFrame(() => b.select()); });
    b.addEventListener('input', (e) => {
      const v = b.value;
      if (e.inputType === 'insertText' && e.data?.length === 1) {
        const ch = clean(el, e.data);
        b.value = ch; popIn(b);
        if (ch) { (list[i + 1] || b).focus(); check(); } else M.shake(b);
      } else if (v.length > 1) { b.value = ''; fill(i, v); }   // paste / phone autofill / IME
      else { b.value = clean(el, v); popIn(b); if (b.value) check(); }
    });
    b.addEventListener('paste', (e) => { e.preventDefault(); fill(i, e.clipboardData?.getData('text') || ''); });
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !b.value && i > 0) { e.preventDefault(); const p = list[i - 1]; p.value = ''; popIn(p); p.focus(); }
      else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); list[i - 1].focus(); }
      else if (e.key === 'ArrowRight' && i < list.length - 1) { e.preventDefault(); list[i + 1].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
    });
  });
});

/** Empty every box and put the cursor in the first one. */
export const otpClear = (el, { focus = true } = {}) => {
  if (!el) return;
  g.killTweensOf([el, ...boxes(el), el.querySelector('.gk-otp__done'), el.querySelector('.gk-otp__done path')]);
  el.classList.remove('gk-is-good', 'gk-is-bad', 'gk-is-done');
  boxes(el).forEach((b) => { b.value = ''; b.disabled = false; b.classList.remove('gk-is-filled'); g.set(b, { clearProps: 'all' }); });
  g.set(el.querySelector('.gk-otp__done'), { clearProps: 'all' });
  if (focus) boxes(el)[0]?.focus();
};

/**
 * otpState(el, 'good' | 'bad' | '') — play the answer and return the timeline.
 * good: a green wave, then the boxes gather into one tick (gather: false keeps the green boxes).
 * bad: red + shake, then the boxes empty for another try (clear: false keeps what was typed).
 */
export const otpState = (el, state, { gather = true, clear = true } = {}) => {
  if (!el) return g.timeline();
  const list = boxes(el), done = el.querySelector('.gk-otp__done'), path = done?.querySelector('path');
  const tl = g.timeline();
  if (!state) { otpClear(el, { focus: false }); return tl; }
  if (state === 'bad') {
    el.classList.remove('gk-is-good'); el.classList.add('gk-is-bad');
    if (!RM()) tl.fromTo(el, { x: 0 }, { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: 0.45, ease: 'power2.out', clearProps: 'transform' });
    if (clear) {
      tl.to(list, { opacity: 0, y: 6, duration: D(0.2), stagger: D(0.03), ease: 'power2.in' }, RM() ? 0 : '+=0.35')
        .add(() => { list.forEach((b) => { b.value = ''; b.classList.remove('gk-is-filled'); }); el.classList.remove('gk-is-bad'); })
        .to(list, { opacity: 1, y: 0, duration: D(0.3), stagger: D(0.03), ease: 'power3.out', clearProps: 'opacity,transform' })
        .add(() => list[0].focus());
    }
    return tl;
  }
  // good
  list.forEach((b) => { b.disabled = true; });
  el.classList.remove('gk-is-bad');
  if (RM()) { el.classList.add('gk-is-good'); if (gather) { el.classList.add('gk-is-done'); g.set(list, { opacity: 0 }); g.set(done, { opacity: 1, scale: 1 }); g.set(path, { strokeDashoffset: 0 }); } return tl; }
  tl.add(() => el.classList.add('gk-is-good'));
  tl.fromTo(list, { y: 0 }, { keyframes: { y: [0, -7, 0] }, duration: 0.42, ease: 'power2.inOut', stagger: 0.045 });
  if (!gather) return tl;
  const box = el.getBoundingClientRect(), mid = box.left + box.width / 2;
  tl.to(list, { x: (k) => { const r = list[k].getBoundingClientRect(); return mid - (r.left + r.width / 2); }, scale: 0.55, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: { each: 0.02, from: 'edges' } }, '+=0.1')
    .add(() => el.classList.add('gk-is-done'), '-=0.12')
    .fromTo(done, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2.2)' }, '-=0.14')
    .fromTo(path, { strokeDashoffset: 22 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, '-=0.38');
  return tl;
};
