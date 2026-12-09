/* Carousel: slides you swipe, drag or step through. A flick carries on to the next slide; past the
   ends the track gives like a rubber band. The dots are small circles; the current one stretches
   into a pill, and with autoplay it fills up like a progress bar until the next slide.
   One or several slides in view (by container width), a peek of the next one, an optional
   "focus" look where the slides beside the current one shrink back. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { clamp, speak } from './util.js';

const WORDS = localized('carousel', {
  label: 'Carousel', prev: 'Previous slide', next: 'Next slide', slide: (i, n) => `${i} of ${n}`,
  goTo: (i) => `Go to slide ${i}`, pause: 'Pause', play: 'Play',
});

/**
 * const c = carousel(el, {
 *   slides: ['<img …>', node, …],   // or leave out: the children of el become the slides
 *   perView: 1 | { 0: 1, 600: 2, 960: 3 },   // by the carousel's own width
 *   gap: 12, peek: 0,                // peek: px of the next slide left showing
 *   focus: false,                    // slides beside the current one shrink back (one in view)
 *   rewind: false,                   // next at the end goes back to the first
 *   autoplay: 0,                     // ms per slide; pauses on hover, focus and drag
 *   arrows: true, dots: true, start: 0,
 *   label, words: { label, prev, next, slide, goTo, pause, play },
 *   onChange(index, c)
 * })
 * c.index · c.count · c.go(i) · c.next() · c.prev() · c.play() · c.pause() · c.update() · c.el · c.destroy()
 */
export const carousel = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { slides: null, perView: 1, gap: 12, peek: 0, focus: false, rewind: false, autoplay: 0, arrows: true, dots: true, start: 0, label: '', onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });

  const src = o.slides ?? [...el.children];
  el.innerHTML = `<div class="gk-cr${o.focus ? ' gk-cr--focus' : ''}" role="region" aria-roledescription="carousel" aria-label="${esc(o.label || W.label)}">`
    + `<div class="gk-cr__stage"><div class="gk-cr__vp" tabindex="0"><div class="gk-cr__track"></div></div>`
    + (o.arrows ? `<button type="button" class="gk-cr__arrow gk-cr__arrow--prev" aria-label="${esc(W.prev)}">${icon('chevL')}</button><button type="button" class="gk-cr__arrow gk-cr__arrow--next" aria-label="${esc(W.next)}">${icon('chevR')}</button>` : '') + '</div>'
    + `<div class="gk-cr__bar"${o.dots || o.autoplay ? '' : ' hidden'}><div class="gk-cr__dots"></div>`
    + (o.autoplay ? `<button type="button" class="gk-cr__play" aria-label="${esc(W.pause)}">${icon('pause')}</button>` : '') + '</div>'
    + `<span class="gk-cr__sr" aria-live="polite"></span></div>`;
  const root = el.firstElementChild, vp = root.querySelector('.gk-cr__vp'), track = root.querySelector('.gk-cr__track');
  const dotsEl = root.querySelector('.gk-cr__dots'), playBtn = root.querySelector('.gk-cr__play');
  const prevBtn = root.querySelector('.gk-cr__arrow--prev'), nextBtn = root.querySelector('.gk-cr__arrow--next');
  const slides = src.map((s) => {
    const d = document.createElement('div');
    d.className = 'gk-cr__slide'; d.setAttribute('role', 'group'); d.setAttribute('aria-roledescription', 'slide');
    if (typeof s === 'string') d.innerHTML = s; else d.append(s);
    track.append(d);
    return d;
  });
  const n = slides.length;
  slides.forEach((d, i) => d.setAttribute('aria-label', W.slide(i + 1, n)));
  on(track, 'dragstart', (e) => e.preventDefault());

  let pv = 1, sw = 0, minX = 0, maxI = 0, index = Math.max(0, +o.start || 0), dotKey = '';
  const step = () => sw + o.gap;
  const perViewFor = (w) => {
    if (typeof o.perView === 'number') return Math.max(1, o.perView);
    let v = 1;
    Object.keys(o.perView).map(Number).sort((a, b) => a - b).forEach((min) => { if (w >= min) v = o.perView[min]; });
    return Math.max(1, v);
  };
  const pos = (i) => Math.max(minX, -i * step());
  const within = (i) => clamp(i, 0, maxI);

  /* ---------- look ---------- */
  const look = () => {
    if (!o.focus || pv !== 1) return;
    const x = g.getProperty(track, 'x');
    slides.forEach((s, i) => {
      const d = Math.min(1, Math.abs((i * step() + x) / step()));
      g.set(s, { scale: 1 - d * 0.08, opacity: 1 - d * 0.45 });
    });
  };
  const inview = () => {
    const x = pos(index), w = vp.clientWidth;
    slides.forEach((s, i) => {
      const l = i * step() + x, out = l + sw <= 1 || l >= w - 1;
      s.inert = out; out ? s.setAttribute('aria-hidden', 'true') : s.removeAttribute('aria-hidden');
      s.classList.toggle('gk-is-on', i >= index && i < index + pv);
    });
  };

  /* ---------- dots ---------- */
  const drawDots = () => {
    if (!dotsEl) return;
    const key = `${maxI}`;
    if (key !== dotKey) {
      dotKey = key;
      dotsEl.innerHTML = maxI + 1 > 12
        ? '<span class="gk-cr__count"></span>'
        : Array.from({ length: maxI + 1 }, (_, i) => `<button type="button" class="gk-cr__dot" aria-label="${esc(W.goTo(i + 1))}"><i><b></b></i></button>`).join('');
      dotsEl.hidden = !o.dots || maxI === 0;
    }
    const c = dotsEl.querySelector('.gk-cr__count');
    if (c) c.textContent = `${index + 1} / ${maxI + 1}`;
    dotsEl.querySelectorAll('.gk-cr__dot').forEach((d, i) => {
      const onIt = i === index;
      d.classList.toggle('gk-is-on', onIt);
      onIt ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current');
      if (!onIt) g.set(d.querySelector('b'), { scaleX: 0 });
    });
  };
  const arrows = () => {
    if (!prevBtn) return;
    const one = maxI === 0;
    prevBtn.hidden = nextBtn.hidden = one;
    prevBtn.disabled = !o.rewind && index === 0;
    nextBtn.disabled = !o.rewind && index === maxI;
  };

  /* ---------- moving ---------- */
  const place = (animate, dur = 0.55) => {
    g.killTweensOf(track);
    if (!animate || RM()) { g.set(track, { x: pos(index) }); look(); inview(); return; }
    g.to(track, { x: pos(index), duration: dur, ease: 'power3.out', onUpdate: look, onComplete: inview });
    slides.forEach((s) => { s.inert = false; s.removeAttribute('aria-hidden'); });
  };
  const say = (t) => speak(root.querySelector('.gk-cr__sr'), t);
  const go = (i, { animate = true, fromAuto = false } = {}) => {
    i = within(i);
    const moved = i !== index;
    index = i; place(animate); drawDots(); arrows();
    if (moved) { if (!fromAuto) say(W.slide(index + 1, maxI + 1)); o.onChange?.(index, api); }
    restart();
    return moved;
  };
  /** At an end with nowhere to go: the track leans and springs back. */
  const nudge = (dir) => {
    if (RM()) return;
    const x = pos(index);
    g.killTweensOf(track);
    g.fromTo(track, { x }, { keyframes: { x: [x, x - dir * 28, x] }, duration: 0.45, ease: 'power2.out', onUpdate: look });
  };
  const next = (fromAuto = false) => {
    if (index < maxI) return go(index + 1, { fromAuto });
    if (o.rewind || fromAuto) return go(0, { fromAuto });
    nudge(1); return false;
  };
  const prev = () => {
    if (index > 0) return go(index - 1);
    if (o.rewind) return go(maxI);
    nudge(-1); return false;
  };

  /* ---------- layout ---------- */
  const measure = () => {
    const w = vp.clientWidth; if (!w) return;
    pv = Math.min(perViewFor(w), n || 1);
    const peek = o.peek && pv < n ? o.peek : 0;
    sw = (w - o.gap * (pv - 1) - (peek ? peek + o.gap : 0)) / pv;
    track.style.setProperty('--gk-cr-w', `${sw}px`); track.style.gap = `${o.gap}px`;
    const total = n * sw + (n - 1) * o.gap;
    minX = Math.min(0, w - total);
    maxI = Math.max(0, n - pv);
    index = within(index);
    root.classList.toggle('gk-is-multi', pv > 1);
    if (o.focus) slides.forEach((s) => g.set(s, { clearProps: 'scale,opacity' }));
    place(false); drawDots(); arrows();
  };

  /* ---------- autoplay ---------- */
  let auto = null, playing = !!o.autoplay && !RM();
  const holds = new Set();
  const restart = () => {
    auto?.kill(); auto = null;
    if (!o.autoplay || !playing || n < 2 || maxI === 0) return;
    const fill = dotsEl?.querySelector('.gk-cr__dot.gk-is-on b') ?? { p: 0 };
    auto = g.fromTo(fill, fill.nodeType ? { scaleX: 0 } : { p: 0 }, { ...(fill.nodeType ? { scaleX: 1 } : { p: 1 }), duration: o.autoplay / 1000, ease: 'none', onComplete: () => next(true) });
    if (holds.size) auto.pause();
  };
  const hold = (why, on) => {
    on ? holds.add(why) : holds.delete(why);
    if (!auto) return;
    holds.size ? auto.pause() : auto.resume();
  };
  const setPlaying = (p) => {
    playing = !!p && !!o.autoplay;
    root.classList.toggle('gk-is-paused', !playing);
    if (playBtn) { playBtn.innerHTML = icon(playing ? 'pause' : 'play'); playBtn.setAttribute('aria-label', playing ? W.pause : W.play); }
    if (!playing) dotsEl?.querySelectorAll('.gk-cr__dot b').forEach((b) => g.set(b, { scaleX: 0 }));
    restart();
  };
  if (o.autoplay) {
    on(root, 'pointerenter', (e) => { if (e.pointerType === 'mouse') hold('hover', true); });
    on(root, 'pointerleave', () => hold('hover', false));
    on(root, 'focusin', () => hold('focus', true));
    on(root, 'focusout', (e) => { if (!root.contains(e.relatedTarget)) hold('focus', false); });
    on(document, 'visibilitychange', () => hold('hidden', document.hidden));
    playBtn && on(playBtn, 'click', () => { M.pop(playBtn); setPlaying(!playing); });
  }

  /* ---------- drag / swipe ---------- */
  let d = null, eat = false;
  const editable = 'button, input, textarea, select, [contenteditable], .gk-cr__arrow';
  on(vp, 'pointerdown', (e) => {
    if (e.button > 0 || maxI === 0 || e.target.closest(editable)) return;
    g.killTweensOf(track);
    d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tx: g.getProperty(track, 'x'), lock: null, pts: [[e.clientX, performance.now()]] };
    hold('drag', true);
  });
  on(vp, 'pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.lock) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      d.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (d.lock === 'y') { d = null; hold('drag', false); place(true); return; }
      try { vp.setPointerCapture(e.pointerId); } catch {}
      root.classList.add('gk-is-drag');
    }
    let x = d.tx + dx;
    if (x > 0) x *= 0.35; else if (x < minX) x = minX + (x - minX) * 0.35;
    g.set(track, { x }); look();
    d.pts.push([e.clientX, performance.now()]); if (d.pts.length > 6) d.pts.shift();
  });
  const end = (e) => {
    if (!d || (e && e.pointerId !== d.id)) return;
    const was = d; d = null; root.classList.remove('gk-is-drag'); hold('drag', false);
    if (!was.lock) { place(true); return; }
    eat = true; setTimeout(() => { eat = false; }, 0);
    const [a, b] = [was.pts[0], was.pts[was.pts.length - 1]], v = (b[0] - a[0]) / Math.max(1, b[1] - a[1]);
    const x = g.getProperty(track, 'x'), f = -x / step();
    let i = Math.round(f);
    if (Math.abs(v) > 0.3) i = v < 0 ? Math.ceil(f) : Math.floor(f);
    if (i === index && Math.abs(b[0] - was.x0) > sw * 0.18) i += b[0] < was.x0 ? 1 : -1;
    if (!go(i)) place(true, 0.45);
  };
  on(vp, 'pointerup', end); on(vp, 'pointercancel', end);
  on(vp, 'click', (e) => { if (eat) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });

  /* ---------- buttons and keys ---------- */
  prevBtn && on(prevBtn, 'click', () => { M.pop(prevBtn); prev(); });
  nextBtn && on(nextBtn, 'click', () => { M.pop(nextBtn); next(); });
  dotsEl && on(dotsEl, 'click', (e) => { const b = e.target.closest('.gk-cr__dot'); if (b) go([...dotsEl.children].indexOf(b)); });
  on(vp, 'keydown', (e) => {
    if (e.target !== vp) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(maxI); }
  });

  const ro = new ResizeObserver(() => measure());
  ro.observe(vp);
  measure();
  setPlaying(playing);

  const api = {
    root,
    el: root,
    get index() { return index; },
    get count() { return n; },
    get positions() { return maxI + 1; },
    go: (i) => go(+i || 0),
    next: () => next(),
    prev: () => prev(),
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    update: () => measure(),
    destroy() { ac.abort(); ro.disconnect(); auto?.kill(); g.killTweensOf([track, ...slides]); el.innerHTML = ''; },
  };
  return api;   // no takeOver/own: it reads the slides the app put in el
};
