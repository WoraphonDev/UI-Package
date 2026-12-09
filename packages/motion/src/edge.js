/* Download: the button's own outline is the progress bar. A line grows around the edge from
   the top centre as the file arrives, the label counts the percent and the arrow bobs. When it
   finishes the outline glows, the button fills, the arrow drops into the tray and a tick draws
   itself. Unknown size? A short segment chases round the edge until the first real number. */
import { g } from './core.js';
import { RM, $$ } from './util.js';

const ICON = `<svg class="gk-dl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<g class="gk-dl__arrow"><path d="M12 3.8v10"/><path d="M7.6 9.6 12 14l4.4-4.4"/></g>
<path class="gk-dl__tray" d="M4.5 15.5v2.4a2.1 2.1 0 0 0 2.1 2.1h10.8a2.1 2.1 0 0 0 2.1-2.1v-2.4"/>
<path class="gk-dl__tick" d="M7.6 10.6l3.1 3.1 5.9-6.2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
/** The two-part download icon edgeProgress() animates (arrow, tray, tick). */
export const downloadIcon = ICON;

/** A rounded-rectangle path that starts at the top centre and runs clockwise. */
const outline = (w, h, r, s) => {
  const x = s / 2, y = s / 2, W = w - s, H = h - s; r = Math.max(0, Math.min(r - s / 2, W / 2, H / 2));
  return `M${x + W / 2} ${y}H${x + W - r}A${r} ${r} 0 0 1 ${x + W} ${y + r}V${y + H - r}A${r} ${r} 0 0 1 ${x + W - r} ${y + H}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + H - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
};

const pct = (p) => `${Math.round(p * 100)}%`;

/**
 * const dl = edgeProgress(button, { label: (p) => '40%', wait: 'Preparing…', done: 'Done', fail: 'Try again', back: 0, width: 2.5 })
 * dl.set(0.4)  — grow the outline to 40% (null = unknown size: a segment chases round the edge)
 * dl.done()    — finish: glow, fill, tick. dl.fail() — red outline and a shake. dl.reset() — back to normal.
 * dl.destroy() — stop everything and take the outline off (the label goes back; the icon stays the arrow).
 * The button needs a <span> label; its icon is swapped for an arrow-and-tray that can turn into a tick.
 */
export const edgeProgress = (btn, opts = {}) => {
  btn = $$(btn)[0];
  if (!btn) return null;
  if (btn.__edge) { Object.assign(btn.__edge.opts, opts); return btn.__edge; } // same button: update options, keep state
  const o = { label: pct, wait: 'Preparing…', done: 'Done', fail: 'Try again', back: 0, width: 2.5, ...opts };

  let icon = btn.querySelector(':scope > svg');
  if (!icon?.querySelector('.gk-dl__arrow')) { const t = document.createElement('template'); t.innerHTML = ICON.trim(); const fresh = t.content.firstElementChild; icon ? icon.replaceWith(fresh) : btn.prepend(fresh); icon = fresh; }
  const arrow = icon.querySelector('.gk-dl__arrow'), tray = icon.querySelector('.gk-dl__tray'), tick = icon.querySelector('.gk-dl__tick');
  const label = btn.querySelector(':scope > span:not(.gk-edge__sr)');
  const text0 = label?.textContent ?? '';
  const sr = document.createElement('span'); sr.className = 'gk-edge__sr'; sr.setAttribute('role', 'status'); btn.append(sr);

  let ring = null, line = null, state = 'idle', bob = null, chase = null, lastSaid = -1, backCall = null;
  const p = { v: 0 };
  const say = (t) => { sr.textContent = t; };
  const setLabel = (t) => { if (label) label.textContent = t; };
  const draw = () => { line?.setAttribute('stroke-dashoffset', String(100 - p.v * 100)); };

  const build = () => {
    btn.classList.add('gk-edge'); btn.setAttribute('aria-busy', 'true');
    const w = btn.offsetWidth, h = btn.offsetHeight, r = parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 0, s = o.width;
    btn.style.width = w + 'px'; // hold the width while the label changes
    ring?.remove();
    ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ring.setAttribute('class', 'gk-edge__ring'); ring.setAttribute('viewBox', `0 0 ${w} ${h}`); ring.setAttribute('aria-hidden', 'true');
    const d = outline(w, h, r, s);
    ring.innerHTML = `<path class="gk-edge__track" d="${d}" stroke-width="${s}"/><path class="gk-edge__line" d="${d}" stroke-width="${s}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`;
    btn.append(ring); line = ring.querySelector('.gk-edge__line');
    if (!RM()) { g.fromTo(ring, { opacity: 0 }, { opacity: 1, duration: 0.25 }); bob = g.to(arrow, { y: 2.5, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: -1 }); }
  };
  const stopChase = () => { chase?.kill(); chase = null; ring?.classList.remove('gk-is-chasing'); line?.setAttribute('stroke-dasharray', '100'); draw(); };

  const api = {
    el: btn, opts: o,
    get progress() { return p.v; },
    get state() { return state; },
    /** Grow the outline to p (0–1). null = size unknown: a segment chases round the edge. */
    set(v) {
      if (state === 'done') return api;
      if (state !== 'loading') { if (state === 'failed') api.reset(true); state = 'loading'; build(); }
      if (v == null) {
        setLabel(api.opts.wait); say(api.opts.wait);
        if (!chase && !RM()) { ring.classList.add('gk-is-chasing'); line.setAttribute('stroke-dasharray', '22 78'); chase = g.fromTo(line, { attr: { 'stroke-dashoffset': 0 } }, { attr: { 'stroke-dashoffset': -100 }, duration: 1.1, ease: 'none', repeat: -1 }); }
        return api;
      }
      if (chase) stopChase();
      v = Math.max(0, Math.min(1, +v));
      const show = () => { setLabel(api.opts.label(p.v)); draw(); };
      if (RM()) { p.v = v; show(); } else g.to(p, { v, duration: 0.45, ease: 'power2.out', overwrite: true, onUpdate: show });
      const ten = Math.floor(v * 10); if (ten !== lastSaid) { lastSaid = ten; say(`Downloading ${Math.round(v * 100)}%`); }
      return api;
    },
    /** Finish: the outline closes and glows, the button fills, the arrow drops into the tray, a tick draws. */
    done(text = api.opts.done) {
      if (state === 'idle') { state = 'loading'; build(); }
      if (state === 'done') return g.timeline();
      state = 'done'; stopChase(); bob?.kill(); g.killTweensOf(p);
      btn.removeAttribute('aria-busy'); say(text);
      const tl = g.timeline({ onComplete: () => { if (api.opts.back > 0) backCall = g.delayedCall(api.opts.back, () => api.reset()); } });
      if (RM()) { p.v = 1; draw(); btn.classList.add('gk-is-done'); setLabel(text); g.set(arrow, { opacity: 0 }); g.set(tick, { attr: { 'stroke-dashoffset': 0 } }); return tl; }
      tl.to(p, { v: 1, duration: 0.3, ease: 'power2.out', onUpdate: () => { setLabel(api.opts.label(p.v)); draw(); } })
        .to(ring, { scale: 1.06, opacity: 0, duration: 0.5, ease: 'power2.out', transformOrigin: '50% 50%' })
        .add(() => btn.classList.add('gk-is-done'), '<')
        .to(btn, { keyframes: { scale: [1, 1.04, 1] }, duration: 0.45, ease: 'power2.out' }, '<')
        .to(arrow, { y: 7, opacity: 0, duration: 0.25, ease: 'power2.in' }, '<')
        .to(tray, { keyframes: { scaleY: [1, 0.7, 1] }, svgOrigin: '12 20', duration: 0.35, ease: 'power2.out' }, '<0.15')
        .to(tick, { attr: { 'stroke-dashoffset': 0 }, duration: 0.4, ease: 'power2.out' }, '<0.1')
        .add(() => { setLabel(text); if (label) g.fromTo(label, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)', clearProps: 'transform,opacity' }); }, '<');
      return tl;
    },
    /** Stop with an error: the outline turns red, the button shakes, the label asks to try again. */
    fail(text = api.opts.fail) {
      if (state !== 'loading') return g.timeline();
      state = 'failed'; stopChase(); bob?.kill(); g.killTweensOf(p); g.to(arrow, { y: 0, duration: 0.2 });
      btn.removeAttribute('aria-busy'); btn.classList.add('gk-is-failed'); setLabel(text); say(text);
      return RM() ? g.timeline() : g.timeline().fromTo(btn, { x: 0 }, { keyframes: { x: [0, -7, 6, -4, 2, 0] }, duration: 0.42, ease: 'power2.out', clearProps: 'x' });
    },
    /** Back to the start: outline gone, label and arrow back. */
    reset(quick = false) {
      backCall?.kill(); backCall = null;
      stopChase(); bob?.kill(); g.killTweensOf([p, ring, arrow, tick, label]);
      state = 'idle'; p.v = 0; lastSaid = -1;
      btn.classList.remove('gk-is-done', 'gk-is-failed'); btn.removeAttribute('aria-busy');
      const old = ring; ring = null; line = null;
      const restore = () => {
        const w0 = btn.offsetWidth; btn.style.width = ''; setLabel(text0); const w1 = btn.offsetWidth;
        if (!RM() && !quick && Math.abs(w1 - w0) > 1) g.fromTo(btn, { width: w0 }, { width: w1, duration: 0.35, ease: 'power3.out', clearProps: 'width' });
        g.set(tick, { attr: { 'stroke-dashoffset': 1 } });
        if (RM() || quick) { g.set(arrow, { clearProps: 'all' }); return; }
        g.fromTo(arrow, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'all' });
        if (label) g.fromTo(label, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
      };
      if (old && !RM() && !quick) g.to(old, { opacity: 0, duration: 0.2, onComplete: () => old.remove() }); else old?.remove();
      restore(); say('');
      return api;
    },
    /** Stop every tween and timer, remove the outline and the status text, forget the button. */
    destroy() {
      api.reset(true);
      g.killTweensOf([btn, ring, arrow, tray, tick, label, p].filter(Boolean));
      g.set(btn, { clearProps: 'transform,scale' }); g.set([arrow, tray].filter(Boolean), { clearProps: 'all' }); g.set(tick, { attr: { 'stroke-dashoffset': 1 } });
      btn.classList.remove('gk-edge'); btn.style.width = ''; sr.remove();
      delete btn.__edge;
    },
  };
  btn.__edge = api;
  return api;
};
