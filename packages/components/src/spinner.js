/* Spinner (orbit loader): a comet sweeps round a faint ring. Its tail fades from nothing to the
   full tone colour and a small glowing head leads it, so it reads as one object circling rather
   than a ring that rotates. Tail and head turn together in one CSS rotation (it keeps going while
   the page is busy with scripts, and needs no JavaScript once it is on the page). Size it with
   font-size: the ring is 1em across. With reduced motion (the OS setting, or reduceMotion(true)
   before you build it) the comet stops turning and the ring breathes slowly instead. */
import { RM, localized, styleAttr } from '@gecko-ui-kit/motion';
import { esc } from './core.js';

const WORDS = localized('spinner', { loading: 'Loading…' });
const TONES = ['accent', 'ink', 'muted', 'good', 'warn', 'bad', 'current'];
const len = (v) => (typeof v === 'number' ? `${v}px` : String(v).replace(/[^\w.%()+\-*/ ]/g, ''));

/**
 * spinner({
 *   size: 28,               // px, or any CSS length ('1.2em' to match the text around it)
 *   tone: 'accent' | 'ink' | 'muted' | 'good' | 'warn' | 'bad' | 'current',   // current = the text colour
 *   speed: 1,               // seconds per lap
 *   track: true,            // the faint full ring behind the comet
 *   label: '',              // text shown next to it ('' = a hidden "Loading…" for screen readers only)
 *   stack: false,           // the label under the ring instead of beside it
 *   words: { loading: 'Loading…' },
 *   decorative: false,      // true: hidden from screen readers (no role, no text), e.g. inside a button whose text already says "Saving…"
 *   cls: '',                // extra classes
 * }) → HTML string: <span class="gk-orb" role="status">…</span>
 * Remove the element (or replace it with the content) when loading is done.
 */
export const spinner = (opts = {}) => {
  const o = { size: '', tone: 'accent', speed: 1, track: true, label: '', stack: false, words: null, decorative: false, cls: '', ...opts };
  const W = { ...WORDS, ...o.words };
  const tone = TONES.includes(o.tone) ? o.tone : 'accent';
  const style = [o.size !== '' && o.size !== null && o.size !== undefined ? `font-size:${len(o.size)}` : '', +o.speed && +o.speed !== 1 ? `--gk-orb-speed:${+o.speed}s` : ''].filter(Boolean).join(';');
  const cls = ['gk-orb', `gk-orb--${tone}`, o.track === false ? 'gk-orb--bare' : '', o.stack && o.label ? 'gk-orb--stack' : '', RM() ? 'gk-orb--still' : '', o.cls].filter(Boolean).join(' ');
  const text = o.label ? `<span class="gk-orb__label">${esc(o.label)}</span>` : o.decorative ? '' : `<span class="gk-orb__sr">${esc(W.loading)}</span>`;
  const role = o.decorative ? ' aria-hidden="true"' : ' role="status"';
  return `<span class="${esc(cls)}"${role}${style ? `${styleAttr(`${esc(style)}`)}` : ''}><span class="gk-orb__dial" aria-hidden="true"><span class="gk-orb__spin"></span></span>${text}</span>`;
};
