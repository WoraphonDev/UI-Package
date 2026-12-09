/* Delete: the bin on the button opens its lid and eats its own label. Each letter hops in an
   arc into the bin, the bin gulps as it lands, the lid snaps shut with a bounce, the bin chews,
   and the new label ("Deleted") rises in. After a moment the word comes back. */
import { g } from './core.js';
import { RM, $$, esc } from './util.js';

/* A bin drawn in two parts so the lid can open on its left hinge. */
const BIN = `<svg class="gk-bin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<g class="gk-bin__lid"><path d="M3 6.5h18"/><path d="M9 6.5V5a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 5v1.5"/></g>
<g class="gk-bin__body"><path d="M5.6 6.5l.95 12.6A1.9 1.9 0 0 0 8.45 21h7.1a1.9 1.9 0 0 0 1.9-1.9l.95-12.6"/><path d="M10 10.5v6.2M14 10.5v6.2"/></g></svg>`;
/** The bin icon binEat() animates (lid and body as separate groups). Use it in your own buttons. */
export const binIcon = BIN;

const parts = (btn) => {
  let svg = btn.querySelector(':scope > svg');
  if (!svg?.querySelector('.gk-bin__lid')) {           // swap any icon for the two-part bin
    const t = document.createElement('template'); t.innerHTML = BIN.trim();
    const fresh = t.content.firstElementChild;
    svg ? svg.replaceWith(fresh) : btn.prepend(fresh); svg = fresh;
  }
  return { svg, lid: svg.querySelector('.gk-bin__lid'), body: svg.querySelector('.gk-bin__body'), label: btn.querySelector(':scope > span:not(.gk-bin__sr)') };
};

/** Width change without a jump: run fn (which changes the text), then tween from the old width to the new. */
const keepWidth = (btn, fn, duration = 0.4) => {
  const w0 = btn.offsetWidth; fn(); const w1 = btn.offsetWidth;
  if (!RM() && Math.abs(w1 - w0) > 1) g.fromTo(btn, { width: w0 }, { width: w1, duration, ease: 'power3.out', clearProps: 'width' });
};

/**
 * binEat(button, { done: 'Deleted', order: 'first'|'last', chew: true, back: 2.4, onDone })
 * The button needs a <span> label; its icon is swapped for the two-part bin.
 * order: which letter jumps first ('first' = the one next to the bin).
 * back: seconds before the word comes back (0 = stay; call binEat.reset(button) yourself).
 */
export const binEat = (btn, { done = 'Deleted', order = 'first', chew = true, back = 2.4, onDone } = {}) => {
  btn = $$(btn)[0];
  if (!btn || btn.__eating) return g.timeline();
  const { svg, lid, body, label } = parts(btn);
  if (!label) return g.timeline();
  btn.__eating = true; btn.__binText ??= label.textContent; btn.classList.add('gk-bin-eat');
  btn.setAttribute('aria-disabled', 'true');
  const word = btn.__binText;
  const finish = () => { btn.classList.add('gk-is-eaten'); onDone?.(btn); if (back > 0) btn.__binBack = g.delayedCall(back, () => reset(btn)); };
  const showDone = () => keepWidth(btn, () => { label.textContent = done; });

  if (RM()) { showDone(); finish(); return g.timeline(); }

  // split the word into letters that can fly
  label.setAttribute('aria-label', word);
  label.innerHTML = [...word].map((c) => `<span class="gk-bin__ch" aria-hidden="true">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  let chs = [...label.children];
  if (order === 'last') chs = chs.reverse();
  const bin = svg.getBoundingClientRect();
  const mouthX = bin.left + bin.width * 0.55, mouthY = bin.top + bin.height * 0.32;

  const tl = g.timeline({ onComplete: finish });
  tl.to(btn, { scale: 0.96, duration: 0.1, ease: 'power2.out' })
    .to(btn, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
    .to(lid, { rotation: -38, svgOrigin: '3.5 6.5', y: -1.5, duration: 0.28, ease: 'back.out(2.5)' }, 0.05);
  const start = 0.25, gap = Math.min(0.09, 0.6 / chs.length);
  chs.forEach((ch, k) => {
    const r = ch.getBoundingClientRect(), dx = mouthX - (r.left + r.width / 2), dy = mouthY - (r.top + r.height / 2);
    const at = start + k * gap, hop = 0.42;
    tl.to(ch, {
      keyframes: { '0%': { x: 0, y: 0, rotation: 0, scale: 1 }, '45%': { x: dx * 0.5, y: Math.min(dy, 0) - 11, rotation: -25 }, '100%': { x: dx, y: dy, rotation: -70, scale: 0.25, opacity: 0 }, easeEach: 'sine.inOut' },
      duration: hop, ease: 'power1.in',
    }, at)
    // the bin gulps as each letter lands
      .fromTo(body, { scaleY: 0.86, scaleX: 1.06 }, { scaleY: 1, scaleX: 1, svgOrigin: '12 21', duration: 0.3, ease: 'back.out(3)', immediateRender: false }, at + hop - 0.02);
  });
  const shut = start + (chs.length - 1) * gap + 0.42;
  tl.to(lid, { rotation: 0, y: 0, svgOrigin: '3.5 6.5', duration: 0.4, ease: 'back.out(3.2)' }, shut)
    .fromTo(svg, { y: 0 }, { keyframes: { y: [0, 2, 0] }, duration: 0.25, ease: 'power2.out' }, shut);
  if (chew) tl.to(svg, { keyframes: { rotation: [0, -9, 8, -6, 4, 0] }, transformOrigin: '50% 100%', duration: 0.6, ease: 'power1.inOut' }, shut + 0.2);
  tl.add(() => {
    showDone();
    g.fromTo(label, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  }, chew ? shut + 0.5 : shut + 0.15);
  return tl;
};

/** Bring the word back: the lid pops, and the original label drops in. */
export const reset = (btn) => {
  btn = $$(btn)[0]; if (!btn || !btn.__binText) return g.timeline();
  const { svg, lid, label } = parts(btn);
  btn.__binBack?.kill(); btn.__binBack = null;   // a reset by hand cancels the one still waiting
  g.killTweensOf([btn, svg, lid, label]);
  const end = () => { btn.__eating = false; btn.classList.remove('gk-is-eaten'); btn.removeAttribute('aria-disabled'); label.removeAttribute('aria-label'); };
  if (RM()) { keepWidth(btn, () => { label.textContent = btn.__binText; }); end(); return g.timeline(); }
  return g.timeline({ onComplete: end })
    .to(label, { y: -8, opacity: 0, duration: 0.2, ease: 'power2.in' })
    .add(() => { btn.classList.remove('gk-is-eaten'); keepWidth(btn, () => { label.textContent = btn.__binText; }); })
    .to(lid, { keyframes: { rotation: [0, -30, 0] }, svgOrigin: '3.5 6.5', duration: 0.45, ease: 'power2.out' })
    .fromTo(label, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity' }, '<');
};
binEat.reset = reset;
