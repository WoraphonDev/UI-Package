/* Typewriter: text appears letter by letter behind a caret, as if someone were typing it. The
   gaps between letters vary a little (and grow after a comma or full stop) so it feels like a
   person, not a machine. With several phrases it types one, waits, deletes it (backspacing letter
   by letter, or selecting it all and clearing it at once) and types the next; it can loop forever
   or stop on the last phrase. The caret blinks while it waits and stays solid while it types.
   Letters are counted the way people see them, so Thai vowels and tone marks arrive together with
   their consonant instead of on their own. Screen readers never hear single letters: they get the
   whole text (every phrase, as a list) from a hidden copy. It pauses while it is off screen. With
   reduced motion each phrase appears whole and the next one replaces it without typing. */
import { g, RM, $$ } from './core.js';

const state = new WeakMap();
const CARETS = new Set(['bar', 'block', 'underscore']);

/** Split text into the letters people see (a Thai consonant keeps its vowel and tone marks). */
const graphemes = (s, locale) => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) return [...new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  return [...s];
};
/** "a, b and c" in the page language (what screen readers hear for several phrases). */
export const listText = (items, locale) => {
  if (items.length < 2) return items[0] ?? '';
  try { return new Intl.ListFormat(locale, { type: 'conjunction' }).format(items); } catch { return items.join(', '); }
};
const langOf = (el, locale) => locale || el.closest('[lang]')?.lang || undefined;

/**
 * const tw = typewriter(el, {
 *   phrases: ['websites', 'mobile apps', 'online shops'],   // default: data-words="a|b|c", or the element's own text
 *   speed: 0.06,          // seconds per letter while typing
 *   jitter: 0.6,          // 0 = even rhythm, 1 = very uneven (more human)
 *   eraseSpeed: 0.03,     // seconds per letter while deleting
 *   erase: 'backspace' | 'select',   // delete letter by letter, or select the phrase and clear it at once
 *   hold: 1.6,            // seconds a finished phrase stays before it is deleted
 *   gap: 0.35,            // seconds of empty caret before the next phrase
 *   delay: 0.3,           // seconds before the first letter
 *   loop: true,           // false: stop on the last phrase (it stays)
 *   caret: 'bar' | 'block' | 'underscore' | false,
 *   whenVisible: true,    // pause while the element is off screen
 *   locale: 'th',         // for letter splitting and the screen-reader list (default: the page's lang)
 *   label: '…',           // what screen readers hear instead of the phrase list
 *   onPhrase(i, text),    // a phrase has been typed out in full
 * })
 * <p>We design <span id="what"></span></p>  →  typewriter('#what', { phrases: [...] })
 * tw.play() · tw.pause() · tw.restart() · tw.set(phrases) · tw.destroy() · tw.phrase (index)
 * Speed follows speed() from this package (it runs on the GSAP clock).
 */
export const typewriter = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  state.get(el)?.destroy();
  const o = { speed: 0.06, jitter: 0.6, eraseSpeed: 0.03, erase: 'backspace', hold: 1.6, gap: 0.35, delay: 0.3, loop: true, caret: 'bar', whenVisible: true, locale: undefined, label: undefined, onPhrase: null, ...opts };
  const original = el.innerHTML;
  const lang = langOf(el, o.locale);
  const clean = (list) => list.map((t) => String(t).trim()).filter(Boolean);
  let phrases = clean(o.phrases ?? (el.dataset.words ? el.dataset.words.split('|') : [el.textContent]));
  if (!phrases.length) phrases = [''];

  el.classList.add('gk-tw', `gk-tw--${CARETS.has(o.caret) ? o.caret : 'none'}`);
  el.innerHTML = '<span class="gk-tw__sr"></span><span class="gk-tw__vis" aria-hidden="true"><span class="gk-tw__text"></span><i class="gk-tw__caret"></i></span>';
  const sr = el.firstChild, text = el.querySelector('.gk-tw__text');
  const label = () => { sr.textContent = o.label ?? listText(phrases, lang); };
  label();

  let p = 0, chars = graphemes(phrases[0], lang), n = 0, mode = 'type', call = null, visible = !o.whenVisible, paused = false, dead = false;
  const typing = (on) => el.classList.toggle('gk-is-typing', on);
  const show = () => { text.textContent = chars.slice(0, n).join(''); };
  const later = (sec, fn) => { call?.kill(); call = g.delayedCall(Math.max(0, sec), fn); if (!visible || paused) call.pause(); };
  const nextPhrase = () => { p = (p + 1) % phrases.length; chars = graphemes(phrases[p], lang); n = 0; };
  const done = () => o.onPhrase?.(p, phrases[p]);
  const last = () => !o.loop && p === phrases.length - 1;

  const step = () => {
    if (dead) return;
    if (RM()) {                                         // whole phrases, no typing
      typing(false); el.classList.add('gk-tw--still'); text.classList.remove('gk-is-sel');
      if (mode !== 'type') nextPhrase();
      n = chars.length; show(); done();
      mode = 'hold';
      if (phrases.length > 1 && !last()) later(o.hold + o.gap, step);
      return;
    }
    el.classList.remove('gk-tw--still');
    if (mode === 'type') {
      typing(true);
      n++; show();
      if (n >= chars.length) {
        typing(false); done();
        if (last()) { mode = 'end'; return; }
        mode = 'erase'; later(o.hold, step); return;
      }
      const ch = chars[n - 1], base = o.speed * (1 - o.jitter / 2 + Math.random() * o.jitter);
      later(base * (/[,;:]/.test(ch) ? 4 : /[.!?…]/.test(ch) ? 6 : ch === ' ' ? 1.4 : 1), step);
    } else if (mode === 'erase') {
      if (o.erase === 'select') {
        if (!text.classList.contains('gk-is-sel')) { text.classList.add('gk-is-sel'); later(0.45, step); return; }
        text.classList.remove('gk-is-sel'); n = 0; show();
      } else { typing(true); n--; show(); }
      if (n > 0) { later(o.eraseSpeed, step); return; }
      typing(false);
      nextPhrase(); mode = 'type'; later(o.gap, step);
    }
  };

  const io = o.whenVisible && typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !paused) call?.resume(); else call?.pause();
  }) : null;
  if (io) io.observe(el); else visible = true;

  const start = () => { call?.kill(); p = 0; chars = graphemes(phrases[0], lang); n = 0; mode = 'type'; text.classList.remove('gk-is-sel'); show(); later(RM() ? 0 : o.delay, step); };
  start();

  const h = {
    el,
    get phrase() { return p; },
    play() { paused = false; if (visible) call?.resume(); return h; },
    pause() { paused = true; call?.pause(); return h; },
    restart() { start(); return h; },
    /** New phrases: the current one is deleted (as usual) and the first new one is typed. */
    set(list) {
      phrases = clean(list); if (!phrases.length) phrases = [''];
      label();
      p = phrases.length - 1;                           // so the next phrase is the first new one
      if (RM() || n === 0) { nextPhrase(); mode = 'type'; later(0, step); }
      else { mode = 'erase'; later(0.2, step); }
      return h;
    },
    destroy() {
      dead = true; call?.kill(); io?.disconnect();
      el.classList.remove('gk-tw', 'gk-tw--bar', 'gk-tw--block', 'gk-tw--underscore', 'gk-tw--none', 'gk-tw--still', 'gk-is-typing');
      el.innerHTML = original; state.delete(el);
    },
  };
  state.set(el, h);
  return h;
};
