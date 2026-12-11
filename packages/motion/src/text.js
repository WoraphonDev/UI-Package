/* Text reveal: split a heading into letters, roll them up with a slight tilt.
   A letter is what people see as one (a grapheme cluster): a Thai consonant keeps its vowel and tone marks. */
import { g } from './core.js';
import { D, $$, esc, graphemes } from './util.js';

export const split = (el) => {
  const t = el.dataset.text ?? el.textContent ?? '';
  if (el.dataset.split === t) return $$('.gk-ch', el);
  el.setAttribute('aria-label', t);
  el.innerHTML = t.trim().split(' ').map((w) =>
    `<span class="gk-word" aria-hidden="true">${graphemes(w).map((c) => `<span class="gk-ch">${esc(c)}</span>`).join('')}</span>`).join(' ');
  el.dataset.split = t;
  return $$('.gk-ch', el);
};

/** title(h1, { delay, stagger, tilt }) */
export const title = (el, { delay = 0, stagger = 0.022, tilt = 6, duration = 0.85 } = {}) => {
  if (!el) return g.timeline();
  const chars = split(el);
  return g.fromTo(chars, { yPercent: 115, rotation: tilt },
    { yPercent: 0, rotation: 0, duration: D(duration), ease: 'power4.out', stagger: D(stagger), delay: D(delay), clearProps: 'transform' });
};

/** Change the text and play the reveal again. */
export const retitle = (el, text, opts) => {
  if (!el) return g.timeline();
  el.dataset.text = text;
  delete el.dataset.split; // force a fresh split, even when the text is unchanged
  return title(el, opts);
};
