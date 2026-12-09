/* Password strength: attach it to a password field and it shows how strong the password is while
   it is typed. Four bars fill one after another and change colour together (red → amber → green),
   the word beside them rolls to the new level, and each rule in the checklist ticks itself off:
   its circle fills and the tick is drawn with a pen stroke. When the password is strong, a small
   padlock swings its shackle down and clicks shut. Screen readers hear the new level (politely,
   only when it changes) and the rules are linked to the field as its description.
   passwordToggle() is the show / hide eye on its own: the slash is drawn across the eye while the
   letters are visible. passwordMeter(…, { reveal: true }) adds it for you. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc } from './core.js';

const WORDS = localized('passwordMeter', {
  empty: 'Type a password', tooWeak: 'Too weak', weak: 'Weak', okay: 'Okay', strong: 'Strong',
  strength: (level) => `Password strength: ${level}`,
  needs: 'Your password needs:',
  length: (n) => `${n} or more characters`, case: 'Upper and lower case letters', number: 'At least one number', symbol: 'At least one symbol, like ! or #',
  met: 'done', unmet: 'not yet',
  show: 'Show password', hide: 'Hide password',
});
const LEVELS = ['tooWeak', 'weak', 'okay', 'strong'];
const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
  + '<path d="M2.5 12C4.7 8.1 8 6.2 12 6.2s7.3 1.9 9.5 5.8c-2.2 3.9-5.5 5.8-9.5 5.8S4.7 15.9 2.5 12z"/><circle cx="12" cy="12" r="2.9"/>'
  + '<path class="gk-pwm__cut" pathLength="1" d="M4.6 4.2l15.2 15.6"/><path class="gk-pwm__slash" pathLength="1" d="M4.6 4.2l15.2 15.6"/></svg>';
const LOCK = '<svg class="gk-pwm__lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
  + '<path class="gk-pwm__shackle" d="M8.2 11V8.1a3.8 3.8 0 0 1 7.6 0V11"/><rect x="5" y="11" width="14" height="10" rx="2.6"/><circle cx="12" cy="16" r="1.35" fill="currentColor" stroke="none"/></svg>';
const TICK = '<svg class="gk-pwm__tick" viewBox="0 0 20 20" aria-hidden="true"><circle class="gk-pwm__ring" cx="10" cy="10" r="8.2"/><path class="gk-pwm__mark" pathLength="1" d="M6.3 10.3l2.6 2.6 4.9-5.3"/></svg>';
let uid = 0;

const txt = (w, ...a) => (typeof w === 'function' ? w(...a) : w);
/** Add or remove ids in an aria-describedby list. */
const describe = (el, ids, add) => {
  const now = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).filter((x) => !ids.includes(x));
  const next = add ? [...now, ...ids] : now;
  next.length ? el.setAttribute('aria-describedby', next.join(' ')) : el.removeAttribute('aria-describedby');
};
/** The four rules used when none are given. */
const defaultRules = (min, W) => [
  { id: 'length', test: (v) => [...v].length >= min, label: txt(W.length, min) },
  { id: 'case', test: (v) => /\p{Ll}/u.test(v) && /\p{Lu}/u.test(v), label: W.case },
  { id: 'number', test: (v) => /\p{Nd}/u.test(v), label: W.number },
  { id: 'symbol', test: (v) => /[^\p{L}\p{M}\p{N}\s]/u.test(v), label: W.symbol },
];
/** Default score 0–4: the share of rules passed, but never more than 1 while the first rule (length) fails. */
const defaultScore = (v, met) => {
  const s = Math.round((met.filter(Boolean).length / (met.length || 1)) * 4);
  return met[0] === false ? Math.min(s, 1) : s;
};

/**
 * const eye = passwordToggle(input, { words: { show, hide }, onToggle(shown) })
 * Wraps the input and puts a show / hide button inside its right edge.
 * eye.shown · eye.show(true | false) · eye.button · eye.el (the wrapper) · eye.destroy()
 */
export const passwordToggle = (input, opts = {}) => {
  input = $$(input)[0];
  if (!input) return null;
  const W = { show: WORDS.show, hide: WORDS.hide, ...opts.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const type0 = input.type, madeId = !input.id;
  if (madeId) input.id = `gk-pwm${++uid}-input`;
  const wrap = document.createElement('span');
  wrap.className = 'gk-pwm__wrap';
  input.before(wrap); wrap.append(input);
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'gk-pwm__eye';
  button.setAttribute('aria-controls', input.id);
  button.innerHTML = EYE;
  wrap.append(button);
  const lines = button.querySelectorAll('.gk-pwm__cut, .gk-pwm__slash');
  let shown = false;
  const show = (v, animate = true) => {
    shown = !!v;
    input.type = shown ? 'text' : 'password';
    button.setAttribute('aria-label', shown ? W.hide : W.show);
    button.classList.toggle('gk-is-on', shown);
    g.killTweensOf(lines);
    if (RM() || !animate) g.set(lines, { strokeDashoffset: shown ? 0 : 1 });
    else g.to(lines, { strokeDashoffset: shown ? 0 : 1, duration: shown ? 0.34 : 0.22, ease: shown ? 'power2.out' : 'power2.in' });
  };
  show(false, false);
  on(button, 'mousedown', (e) => e.preventDefault());          // a mouse click keeps the caret in the field
  on(button, 'click', () => { show(!shown); M.pop(button); opts.onToggle?.(shown); });
  return {
    button, wrap, el: wrap,
    get shown() { return shown; },
    show: (v) => show(v),
    destroy() {
      ac.abort(); g.killTweensOf([...lines, button.firstElementChild]);
      input.type = type0;
      if (wrap.isConnected) { wrap.before(input); wrap.remove(); }
      if (madeId) input.removeAttribute('id');
    },
  };
};

/**
 * const pw = passwordMeter(input, {
 *   rules: [{ id, test: (value) => true | false, label }],   // default: length (min), upper + lower, number, symbol
 *   min: 8,              // length for the default first rule
 *   minScore: 3,         // pw.valid needs this score (0–4): 3 = “okay”
 *   score: (value, met) => 0–4,   // your own scoring; met = [true, false, …] in rule order
 *   reveal: false,       // a show / hide eye inside the field
 *   list: true,          // the rules checklist
 *   lock: true,          // the padlock that clicks shut when strong
 *   panel: null,         // element to put the meter in (default: right after the field / its <label>)
 *   words: { empty, tooWeak, weak, okay, strong, strength(level), needs, length(n), case, number, symbol, met, unmet, show, hide },
 *   onChange({ score, level, valid, rules }, pw),
 * })
 * pw.score (0–4) · pw.level ('empty' | 'tooWeak' | 'weak' | 'okay' | 'strong') · pw.valid · pw.rules ({ id: true | false })
 * pw.check() → state (after setting input.value yourself) · pw.reveal(true | false) · pw.el · pw.destroy()
 */
export const passwordMeter = (input, opts = {}) => {
  input = $$(input)[0];
  if (!input) return null;
  const o = { rules: null, min: 8, minScore: 3, score: null, reveal: false, list: true, lock: true, panel: null, words: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const rules = (o.rules?.length ? o.rules : defaultRules(o.min, W)).map((r, i) => ({ id: r.id ?? `r${i}`, test: r.test, label: r.label ?? '' }));
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const id = `gk-pwm${++uid}`;
  const eye = o.reveal ? passwordToggle(input, { words: { show: W.show, hide: W.hide } }) : null;

  const root = document.createElement('div');
  root.className = `gk-pwm${o.lock ? '' : ' gk-pwm--nolock'}`;
  root.dataset.level = 'empty';
  root.innerHTML = `<div class="gk-pwm__status">${o.lock ? LOCK : ''}`
    + `<span class="gk-pwm__bars" aria-hidden="true">${'<span class="gk-pwm__bar"><i></i></span>'.repeat(4)}</span>`
    + `<span class="gk-pwm__word" id="${id}-word"><span>${esc(W.empty)}</span></span></div>`
    + (o.list && rules.length ? `<p class="gk-pwm__sr" id="${id}-needs">${esc(W.needs)}</p><ul class="gk-pwm__rules" id="${id}-rules">${rules.map((r) => `<li class="gk-pwm__rule" data-id="${esc(r.id)}">${TICK}<span class="gk-pwm__label">${esc(r.label)}</span><span class="gk-pwm__sr">, ${esc(W.unmet)}</span></li>`).join('')}</ul>` : '')
    + '<span class="gk-pwm__sr" role="status" aria-live="polite"></span>';
  const panel = o.panel ? $$(o.panel)[0] : null;
  if (panel) panel.append(root);
  else (input.closest('label') || eye?.wrap || input).after(root);

  const fills = $$('.gk-pwm__bar > i', root), word = root.querySelector('.gk-pwm__word'), sr = root.querySelector('[role="status"]');
  const lock = root.querySelector('.gk-pwm__lock'), shackle = root.querySelector('.gk-pwm__shackle');
  const items = $$('.gk-pwm__rule', root);
  const descIds = [`${id}-word`, ...(items.length ? [`${id}-needs`, `${id}-rules`] : [])];
  describe(input, descIds, true);

  const OPEN = { rotation: 24, y: -2.6, transformOrigin: '100% 100%' };
  if (shackle) g.set(shackle, OPEN);
  g.set(fills, { scaleX: 0, transformOrigin: '0% 50%' });
  g.set(root.querySelectorAll('.gk-pwm__mark'), { strokeDashoffset: 1 });

  let state = { score: 0, level: 'empty', valid: false, rules: {} }, bars = 0, shut = false, said = '', sayT = 0, first = true;
  const label = (level) => (level === 'empty' ? W.empty : W[level]);

  const rollWord = (text, up) => {
    const old = [...word.children], neu = document.createElement('span');
    neu.textContent = text; word.append(neu);
    g.killTweensOf(old);
    if (RM() || first) { old.forEach((s) => s.remove()); return; }
    g.to(old, { yPercent: up ? -100 : 100, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: () => old.forEach((s) => s.remove()) });
    g.fromTo(neu, { yPercent: up ? 100 : -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
  };
  const fillBars = (n) => {
    const before = bars; bars = n;
    fills.forEach((f, i) => {
      const want = i < n ? 1 : 0;
      if (f.__on === want && !first) return;
      f.__on = want;
      g.killTweensOf(f);
      if (RM() || first) { g.set(f, { scaleX: want }); return; }
      const delay = want ? Math.max(0, i - before) * 0.07 : Math.max(0, before - 1 - i) * 0.05;
      g.to(f, { scaleX: want, duration: want ? 0.42 : 0.24, delay, ease: want ? 'power3.out' : 'power2.in' });
    });
  };
  const setLock = (v) => {
    if (!shackle || v === shut) return;
    shut = v; root.classList.toggle('gk-is-shut', v);
    g.killTweensOf([shackle, lock]);
    if (RM() || first) { g.set(shackle, v ? { rotation: 0, y: 0 } : OPEN); return; }
    if (v) {
      g.timeline()
        .to(shackle, { rotation: 0, y: -1.2, duration: 0.24, ease: 'power2.in' })
        .to(shackle, { y: 0, duration: 0.32, ease: 'back.out(4)' })                      // the click
        .fromTo(lock, { scale: 1 }, { keyframes: { scale: [1, 1.16, 0.96, 1] }, duration: 0.42, ease: 'power1.out', transformOrigin: '50% 60%', clearProps: 'transform' }, '<');
    } else g.to(shackle, { ...OPEN, duration: 0.3, ease: 'power2.out' });
  };
  const tickRule = (li, met) => {
    if (li.classList.contains('gk-is-met') === met && !first) return;
    li.classList.toggle('gk-is-met', met);
    li.querySelector('.gk-pwm__sr').textContent = `, ${met ? W.met : W.unmet}`;
    const mark = li.querySelector('.gk-pwm__mark'), svg = li.querySelector('.gk-pwm__tick');
    g.killTweensOf([mark, svg]);
    if (RM() || first) { g.set(mark, { strokeDashoffset: met ? 0 : 1 }); return; }
    if (met) {
      g.fromTo(svg, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', transformOrigin: '50% 50%', clearProps: 'transform' });
      g.fromTo(mark, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.36, delay: 0.08, ease: 'power2.out' });
    } else g.to(mark, { strokeDashoffset: 1, duration: 0.18, ease: 'power2.in' });
  };
  const announce = (level) => {
    clearTimeout(sayT);
    if (level === 'empty') { said = ''; return; }
    sayT = setTimeout(() => { if (level !== said) { said = level; sr.textContent = txt(W.strength, label(level)); } }, 450);
  };

  const check = () => {
    const v = input.value, wasFirst = first;
    const met = rules.map((r) => { try { return !!r.test(v); } catch { return false; } });
    let score = v ? (o.score ? +o.score(v, met) : defaultScore(v, met)) : 0;
    score = Math.max(0, Math.min(4, Math.round(score) || 0));
    const level = v ? LEVELS[Math.max(score, 1) - 1] : 'empty';
    const next = { score, level, valid: !!v && score >= o.minScore, rules: Object.fromEntries(rules.map((r, i) => [r.id, met[i]])) };
    const changed = level !== state.level || score !== state.score || met.some((m, i) => m !== state.rules[rules[i].id]);
    root.classList.toggle('gk-pwm--still', RM());
    if (first || level !== state.level) {
      const up = LEVELS.indexOf(level) >= LEVELS.indexOf(state.level);
      root.dataset.level = level;
      rollWord(label(level), up);
      if (!first) announce(level);
    }
    fillBars(v ? Math.max(1, score) : 0);
    items.forEach((li, i) => tickRule(li, met[i]));
    setLock(level === 'strong');
    root.classList.toggle('gk-is-valid', next.valid);
    state = next; first = false;
    if (changed && !wasFirst) o.onChange?.({ ...state }, api);
    return { ...state };
  };

  on(input, 'input', check);
  on(input, 'change', check);
  if (input.form) on(input.form, 'reset', () => setTimeout(() => { if (!ac.signal.aborted) check(); }));

  const api = {
    root, el: root, input,
    get score() { return state.score; },
    get level() { return state.level; },
    get valid() { return state.valid; },
    get rules() { return { ...state.rules }; },
    check,
    reveal: (v) => eye?.show(v),
    destroy() {
      ac.abort(); clearTimeout(sayT);
      g.killTweensOf([root, ...root.querySelectorAll('*')]);
      describe(input, descIds, false);
      root.remove();
      eye?.destroy();
    },
  };
  check();
  return api;
};
