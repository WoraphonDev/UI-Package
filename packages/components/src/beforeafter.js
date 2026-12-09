/* Before / after: two pictures (or any two pieces of content) laid on top of each other, with a
   divider you drag sideways to wipe from one to the other — a renovation, a photo edit, a redesign,
   light and dark. Drag anywhere on it with a mouse, finger or pen (an up-and-down swipe still
   scrolls the page), click to jump there, or Tab to the handle and use ← → (Shift for bigger steps),
   Page Up / Page Down, Home and End: the handle is an ARIA slider. With hover: true the divider
   follows a mouse without pressing. Clicks and keys glide the divider, drags follow the finger, the
   handle squeezes a little while held, and the “Before” / “After” tags step aside when the divider
   comes close. With hint: true it sweeps once to each side when it first scrolls into view, so
   people see it can move. With reduced motion the divider jumps and there is no sweep. */
import { g, RM, $$, fine, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp } from './util.js';

const WORDS = localized('beforeAfter', {
  before: 'Before', after: 'After',
  label: 'Before and after divider',              // the slider's name
  value: (n) => `${n}% before`,                   // read out as it moves
});

/**
 * const ba = beforeAfter(el, {
 *   before: '<img src="old.jpg" alt="The shop before">',   // HTML string or an element
 *   after:  '<img src="new.jpg" alt="The shop after">',    // (leave both out to use el's first two children)
 *   start: 50,             // where the divider starts, 0–100 (% of the before side shown)
 *   hover: false,          // the divider follows the mouse without pressing (mouse / trackpad only)
 *   hint: false,           // sweep once when it first scrolls into view
 *   labels: true,          // the “Before” / “After” tags
 *   ratio: '4/3',          // aspect ratio of the frame ('' = as tall as the content)
 *   step: 5,               // arrow-key step in %, Shift × 4
 *   words: { before, after, label, value },
 *   onChange: (value, ba) => {},   // 0–100, while it moves
 * })
 * ba.set(70) · ba.set(70, false) (jump) · ba.value · ba.root · ba.el · ba.destroy()
 */
export const beforeAfter = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { before: null, after: null, start: 50, hover: false, hint: false, labels: true, ratio: '4/3', step: 5, words: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const own = [...el.children];
  const take = (v, i) => (v == null ? own[i] || null : v);
  const parts = [take(o.before, 0), take(o.after, 1)];

  el.innerHTML = `<div class="gk-ba${o.ratio ? '' : ' gk-ba--auto'}"${o.ratio ? `${styleAttr(`aspect-ratio:${esc(String(o.ratio).replace(/[^\d./ ]/g, ''))}`)}` : ''}>`
    + '<div class="gk-ba__pane gk-ba__after"></div><div class="gk-ba__pane gk-ba__before"></div>'
    + (o.labels ? `<span class="gk-ba__tag gk-ba__tag--before" aria-hidden="true">${esc(W.before)}</span><span class="gk-ba__tag gk-ba__tag--after" aria-hidden="true">${esc(W.after)}</span>` : '')
    + `<div class="gk-ba__handle" role="slider" tabindex="0" aria-label="${esc(W.label)}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100">`
    + `<span class="gk-ba__knob">${icon('chevL')}${icon('chevR')}</span></div></div>`;
  const root = el.firstElementChild, handle = root.querySelector('.gk-ba__handle'), knob = root.querySelector('.gk-ba__knob');
  const tagB = root.querySelector('.gk-ba__tag--before'), tagA = root.querySelector('.gk-ba__tag--after');
  const fillPane = (pane, v) => { if (v == null) return; if (typeof v === 'string') pane.innerHTML = v; else pane.append(v); };
  fillPane(root.querySelector('.gk-ba__before'), parts[0]);
  fillPane(root.querySelector('.gk-ba__after'), parts[1]);

  /* ---------- the value ---------- */
  const st = { v: clamp(+o.start || 0, 0, 100) };
  let shown = -1, ready = false;
  const paint = () => {
    const v = clamp(st.v, 0, 100);
    root.style.setProperty('--gk-ba-pos', `${v}%`);
    const n = Math.round(v);
    if (n !== shown) {
      shown = n;
      handle.setAttribute('aria-valuenow', String(n));
      handle.setAttribute('aria-valuetext', W.value(n));
      if (ready) o.onChange?.(n, api);
    }
    if (tagB) tagB.classList.toggle('gk-is-away', v < 22);
    if (tagA) tagA.classList.toggle('gk-is-away', v > 78);
  };
  const glide = (to, duration = 0.45) => {
    g.killTweensOf(st);
    if (RM() || !duration) { st.v = clamp(to, 0, 100); paint(); return; }
    g.to(st, { v: clamp(to, 0, 100), duration, ease: 'power3.out', onUpdate: paint });
  };

  /* ---------- pointer ---------- */
  const at = (e) => { const r = root.getBoundingClientRect(); return r.width ? ((e.clientX - r.left) / r.width) * 100 : st.v; };
  let drag = null;
  const stopHint = () => { hintTl?.kill(); hintTl = null; };
  on(root, 'pointerdown', (e) => {
    if (e.button !== 0) return;
    stopHint();
    drag = e.pointerId;
    try { root.setPointerCapture(e.pointerId); } catch {}
    root.classList.add('gk-is-drag');
    if (!RM()) g.to(knob, { scale: 0.9, duration: 0.2, ease: 'power2.out' });
    glide(at(e), 0.25);
    handle.focus({ preventScroll: true });
    e.preventDefault();
  });
  on(root, 'pointermove', (e) => {
    if (drag === e.pointerId) { g.killTweensOf(st); st.v = clamp(at(e), 0, 100); paint(); return; }
    if (o.hover && e.pointerType === 'mouse' && fine.matches && drag == null) { stopHint(); glide(at(e), 0.35); }
  });
  const up = (e) => {
    if (drag !== e.pointerId) return;
    drag = null;
    root.classList.remove('gk-is-drag');
    if (!RM()) g.to(knob, { scale: 1, duration: 0.5, ease: 'back.out(3)' }); else g.set(knob, { scale: 1 });
  };
  on(root, 'pointerup', up);
  on(root, 'pointercancel', up);

  /* ---------- keyboard ---------- */
  on(handle, 'keydown', (e) => {
    const s = (+o.step || 5) * (e.shiftKey ? 4 : 1);
    const to = { ArrowLeft: st.v - s, ArrowDown: st.v - s, ArrowRight: st.v + s, ArrowUp: st.v + s, PageDown: st.v - 20, PageUp: st.v + 20, Home: 0, End: 100 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); stopHint();
    glide(Math.round(to), 0.3);
  });

  /* ---------- the hint sweep ---------- */
  let hintTl = null, io = null;
  const hint = () => {
    if (RM()) return;
    const from = st.v;
    hintTl = g.timeline({ delay: 0.2, onUpdate: paint })
      .to(st, { v: Math.max(12, from - 22), duration: 0.7, ease: 'power2.inOut' })
      .to(st, { v: Math.min(88, from + 22), duration: 0.9, ease: 'power2.inOut' })
      .to(st, { v: from, duration: 0.7, ease: 'power3.out' });
  };
  if (o.hint && typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { io.disconnect(); io = null; hint(); } }, { threshold: 0.5 });
    io.observe(root);
  }

  const api = {
    root,
    el: root,
    get value() { return Math.round(clamp(st.v, 0, 100)); },
    set(v, animate = true) { stopHint(); glide(+v || 0, animate ? 0.45 : 0); return api; },
    destroy() { ac.abort(); io?.disconnect(); stopHint(); g.killTweensOf([st, knob]); el.innerHTML = ''; },
  };
  paint();
  ready = true;
  return api;   // no takeOver/own: it reads the two pictures the app put in el
};
