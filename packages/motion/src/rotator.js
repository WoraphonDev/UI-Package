/* Word rotator: one word in a sentence keeps changing ("We build websites → apps → brands").
   The old word leaves and the new one arrives in the same slot: it rolls up like a drum (roll),
   drops from above (drop), slides in sideways (slide), comes into focus from a blur (blur) or
   rolls up letter by letter (letters). At the same time the slot's width glides to fit the new
   word with a small overshoot, so the rest of the sentence moves over smoothly instead of jumping.
   Add the class rot--pill for a soft highlight box behind the word. Screen readers hear the
   sentence once with every word as a list ("websites, apps and brands"), never the changes.
   It pauses while off screen. With reduced motion the word simply changes. */
import { g, RM, $$, esc } from './core.js';
import { listText } from './typewriter.js';

const state = new WeakMap();
const EFFECTS = {
  roll: { in: { yPercent: 100, opacity: 0 }, out: { yPercent: -100, opacity: 0 } },
  drop: { in: { yPercent: -100, opacity: 0 }, out: { yPercent: 100, opacity: 0 } },
  slide: { in: { xPercent: 35, opacity: 0 }, out: { xPercent: -35, opacity: 0 } },
  blur: { in: { opacity: 0, scale: 0.92, filter: 'blur(6px)' }, out: { opacity: 0, scale: 1.06, filter: 'blur(6px)' } },
  letters: { in: { yPercent: 110, rotation: 8, opacity: 0 }, out: { yPercent: -110, rotation: -6, opacity: 0 } },
};
const graphemes = (s) => (typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : [...s]);

/**
 * const r = rotator(el, {
 *   words: ['websites', 'mobile apps', 'brands'],   // default: data-words="a|b|c", the children's text, or el's text
 *   every: 2.2,          // seconds each word stays
 *   effect: 'roll' | 'drop' | 'slide' | 'blur' | 'letters',
 *   duration: 0.6,       // seconds the change takes
 *   ease: 'back.out(1.6)',  // a small overshoot as the word lands
 *   stagger: 0.03,       // 'letters' only: seconds between letters
 *   auto: true,          // false: only changes when you call r.next() / r.go(i)
 *   whenVisible: true,   // pause while off screen
 *   locale, label,       // the screen-reader list ("a, b and c") in this language, or your own text
 *   onChange(i, word),
 * })
 * <h2>We build <span class="gk-rot gk-rot--pill" id="what">websites</span></h2>  →  rotator('#what', { words: [...] })
 * r.next() · r.go(i) · r.play() · r.pause() · r.set(words) · r.destroy() · r.index
 * Line height inside the slot: --gk-rot-lh (default 1.2). Pill colours: --gk-rot-bg, --gk-rot-c.
 */
export const rotator = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  state.get(el)?.destroy();
  const o = { every: 2.2, effect: 'roll', duration: 0.6, ease: 'back.out(1.6)', stagger: 0.03, auto: true, whenVisible: true, locale: undefined, label: undefined, onChange: null, ...opts };
  const original = el.innerHTML;
  const lang = o.locale || el.closest('[lang]')?.lang || undefined;
  const clean = (list) => list.map((t) => String(t).trim()).filter(Boolean);
  let words = clean(o.words ?? (el.dataset.words ? el.dataset.words.split('|') : el.children.length ? [...el.children].map((c) => c.textContent) : [el.textContent]));
  if (!words.length) words = [''];

  el.classList.add('gk-rot');
  el.innerHTML = '<span class="gk-rot__sr"></span><span class="gk-rot__box" aria-hidden="true"><span class="gk-rot__sizer">​</span></span>';
  const sr = el.firstChild, box = el.lastChild;
  const label = () => { sr.textContent = o.label ?? listText(words, lang); };
  label();

  const fx = () => EFFECTS[o.effect] || EFFECTS.roll;
  const make = (word) => {
    const w = document.createElement('span');
    w.className = 'gk-rot__w';
    w.innerHTML = o.effect === 'letters' ? graphemes(word).map((c) => `<span class="gk-rot__ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('') : esc(word);
    box.append(w);
    return w;
  };
  let i = 0, cur = make(words[0]), tl = null, call = null, visible = !o.whenVisible, paused = !o.auto, dead = false;
  const fit = () => { if (!tl?.isActive()) box.style.width = cur.offsetWidth + 'px'; };
  fit();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;   // fonts arriving, the page resizing
  ro?.observe(cur);

  const schedule = () => {
    call?.kill(); call = null;
    if (dead || paused || !visible || words.length < 2) return;
    call = g.delayedCall(o.every, () => { go(i + 1); });
  };
  const go = (to) => {
    if (dead) return;
    to = ((to % words.length) + words.length) % words.length;
    tl?.progress(1).kill();
    const old = cur;
    i = to;
    cur = make(words[i]);
    ro?.disconnect(); ro?.observe(cur);
    if (RM()) { old.remove(); box.style.width = cur.offsetWidth + 'px'; }
    else {
      const e = fx(), letters = o.effect === 'letters', d = o.duration;
      const outs = letters ? old.querySelectorAll('.gk-rot__ch') : old, ins = letters ? cur.querySelectorAll('.gk-rot__ch') : cur;
      if (letters) g.set(cur, { opacity: 1 });
      tl = g.timeline({ onComplete: () => { old.remove(); g.set(cur, { clearProps: 'all' }); if (letters) g.set(ins, { clearProps: 'all' }); } });
      const w0 = parseFloat(box.style.width) || 0, w1 = cur.offsetWidth;   // a shrinking slot waits a moment so the old word is not cut off
      tl.to(box, { width: w1, duration: d * 0.85, ease: 'back.out(1.3)' }, w1 < w0 ? d * 0.25 : 0)
        .to(outs, { ...e.out, duration: d * 0.55, ease: 'power2.in', stagger: letters ? o.stagger * 0.6 : 0 }, 0)
        .fromTo(ins, e.in, { yPercent: 0, xPercent: 0, rotation: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: d, ease: o.ease, stagger: letters ? o.stagger : 0 }, d * 0.12);
    }
    o.onChange?.(i, words[i]);
    schedule();
  };

  const io = o.whenVisible && typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) schedule(); else if (!visible) { call?.kill(); call = null; }
  }) : null;
  if (io) io.observe(el); else { visible = true; schedule(); }

  const h = {
    el,
    get index() { return i; },
    next() { go(i + 1); return h; },
    go(to) { go(to); return h; },
    play() { paused = false; schedule(); return h; },
    pause() { paused = true; call?.kill(); call = null; return h; },
    /** New words: the next change shows the first one. */
    set(list) { words = clean(list); if (!words.length) words = ['']; label(); go(0); return h; },
    destroy() {
      dead = true; call?.kill(); tl?.kill(); io?.disconnect(); ro?.disconnect();
      el.classList.remove('gk-rot'); el.innerHTML = original; state.delete(el);
    },
  };
  state.set(el, h);
  return h;
};
