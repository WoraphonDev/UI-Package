/* Lightbox: look at images full screen. The picture grows out of the thumbnail you clicked
   (cropped the same way, then opening up to the whole image) and shrinks back into it on close.
   Swipe or use the arrows between images; double-tap, pinch or Ctrl/⌘ + wheel to zoom and drag to
   look around; drag down to close. The thumbnail of the image on screen is left empty meanwhile. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '@gecko-ui-kit/components';
import { stack } from '../index.js';

const { g, RM } = M;
const GAP = 24;
const WORDS = {
  label: 'Image viewer', close: 'Close', prev: 'Previous image', next: 'Next image', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
  count: (i, n) => `${i} / ${n}`, image: (i, n, cap) => `Image ${i} of ${n}${cap ? `: ${cap}` : ''}`,
};
const host = () => {
  let h = document.getElementById('gk-layers');
  if (!h) { h = document.createElement('div'); h.id = 'gk-layers'; document.body.appendChild(h); }
  return h;
};
const lock = () => document.documentElement.classList.toggle('gk-is-locked', stack.some((l) => l.lock));

/**
 * const lb = lightbox(items, {
 *   start: 0,
 *   zoom: 2.5, maxZoom: 4,       // double-tap zoom, and the most a pinch may reach
 *   words: { label, close, prev, next, zoomIn, zoomOut, count, image },
 *   onChange(index, lb), onClose(index)
 * })
 * items: ['big.jpg', …] or [{ src, alt, caption, w, h, from }]   // from: the thumbnail (element or selector) to grow out of
 * lb.index · lb.go(i) · lb.next() · lb.prev() · lb.zoomTo(scale) · lb.close()
 */
export function lightbox(items, opts = {}) {
  const o = { start: 0, zoom: 2.5, maxZoom: 4, onChange: null, onClose: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const list = (items || []).map((it) => (typeof it === 'string' ? { src: it } : { ...it }));
  const n = list.length;
  if (!n) return null;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const clampI = (i) => Math.min(n - 1, Math.max(0, i));
  let index = clampI(+o.start || 0), closing = false;
  const back = document.activeElement;
  const caps = list.some((it) => it.caption);

  const root = document.createElement('div');
  root.className = 'gk-lb'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', W.label); root.tabIndex = -1;
  root.innerHTML = `<div class="gk-lb__bg"></div><div class="gk-lb__track">${list.map((it) => `<figure class="gk-lb__slide"><img class="gk-lb__img" alt="${esc(it.alt || '')}" draggable="false"><span class="gk-lb__spin"></span></figure>`).join('')}</div>`
    + `<div class="gk-lb__top"><span class="gk-lb__count"${n > 1 ? '' : ' hidden'}></span><span class="gk-lb__fill"></span>`
    + `<button type="button" class="gk-lb__btn gk-lb__zoom" aria-label="${esc(W.zoomIn)}">${icon('plus')}</button><button type="button" class="gk-lb__btn gk-lb__close" aria-label="${esc(W.close)}">${icon('close')}</button></div>`
    + (n > 1 ? `<button type="button" class="gk-lb__nav gk-lb__nav--prev" aria-label="${esc(W.prev)}">${icon('chevL')}</button><button type="button" class="gk-lb__nav gk-lb__nav--next" aria-label="${esc(W.next)}">${icon('chevR')}</button>` : '')
    + `<p class="gk-lb__cap"${caps ? '' : ' hidden'}></p><span class="gk-lb__sr" role="status"></span>`;
  host().append(root);
  const bg = root.querySelector('.gk-lb__bg'), track = root.querySelector('.gk-lb__track'), countEl = root.querySelector('.gk-lb__count'), capEl = root.querySelector('.gk-lb__cap');
  const zoomBtn = root.querySelector('.gk-lb__zoom'), closeBtn = root.querySelector('.gk-lb__close');
  const prevBtn = root.querySelector('.gk-lb__nav--prev'), nextBtn = root.querySelector('.gk-lb__nav--next');
  const chrome = [...root.querySelectorAll('.gk-lb__top, .gk-lb__nav, .gk-lb__cap')];
  const slides = [...track.children].map((fig, i) => ({ fig, img: fig.querySelector('img'), it: list[i], nw: 0, nh: 0, ok: false, F: null, x: 0, y: 0, s: 1 }));
  const layer = { kind: 'lightbox', el: root, lock: true, close: () => close() };
  stack.push(layer); lock();

  /* ---------- thumbnails ---------- */
  const thumbOf = (i) => {
    const f = list[i].from, el = typeof f === 'string' ? document.querySelector(f) : f;
    if (!el?.isConnected) return null;
    return el.matches('img') ? el : el.querySelector('img') || el;
  };
  let hiddenThumb = null;
  const hideThumb = (i) => {
    if (hiddenThumb) hiddenThumb.style.visibility = '';
    hiddenThumb = thumbOf(i); if (hiddenThumb) hiddenThumb.style.visibility = 'hidden';
  };
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 };
  };

  /* ---------- layout ---------- */
  const area = () => {
    const side = innerWidth > 720 ? 76 : 0, top = 60, bottom = caps ? 84 : 24;
    return { l: side, t: top, w: innerWidth - side * 2, h: innerHeight - top - bottom };
  };
  const fit = (S) => {
    const A = area(), s = Math.min(A.w / S.nw, A.h / S.nh, 1);
    const w = S.nw * s, h = S.nh * s;
    S.F = { x: A.l + (A.w - w) / 2, y: A.t + (A.h - h) / 2, w, h };
    Object.assign(S.img.style, { left: `${S.F.x}px`, top: `${S.F.y}px`, width: `${w}px`, height: `${h}px` });
  };
  const placeSlides = () => slides.forEach((S, i) => { S.fig.style.left = `${i * (innerWidth + GAP)}px`; });
  const trackX = () => -index * (innerWidth + GAP);
  const placeTrack = (animate) => {
    g.killTweensOf(track);
    if (!animate || RM()) g.set(track, { x: trackX() });
    else g.to(track, { x: trackX(), duration: 0.45, ease: 'power3.out' });
  };
  const setT = (S) => g.set(S.img, { x: S.x, y: S.y, scale: S.s });

  /* ---------- loading ---------- */
  const load = (i) => new Promise((res) => {
    const S = slides[i]; if (!S) return res();
    if (S.ok) return res(S);
    const done = () => {
      if (S.ok) return res(S);
      S.nw = S.img.naturalWidth || S.it.w || 1200; S.nh = S.img.naturalHeight || S.it.h || 900;
      S.ok = true; S.fig.classList.add('gk-is-ready'); fit(S); setT(S); res(S);
    };
    if (!S.img.getAttribute('src')) { S.img.addEventListener('load', done, { once: true }); S.img.addEventListener('error', done, { once: true }); S.img.src = S.it.src; }
    if (S.img.complete && S.img.naturalWidth) done();
  });
  const around = () => [index - 1, index, index + 1].forEach((i) => { if (i >= 0 && i < n) load(i); });

  /* ---------- the crop-and-grow move between a thumbnail and the full image ---------- */
  const towards = (S, T) => {
    const F = S.F, s = Math.max(T.w / F.w, T.h / F.h);
    const cx = (F.w * s - T.w) / 2 / s, cy = (F.h * s - T.h) / 2 / s;
    return { x: T.x + T.w / 2 - (F.x + F.w / 2), y: T.y + T.h / 2 - (F.y + F.h / 2), scale: s, clipPath: `inset(${cy}px ${cx}px ${cy}px ${cx}px round ${T.r / s}px)` };
  };

  /* ---------- chrome ---------- */
  const say = (t) => { root.querySelector('.gk-lb__sr').textContent = t; };
  const paint = (animate) => {
    countEl.textContent = W.count(index + 1, n);
    const cap = list[index].caption || '';
    if (capEl.textContent !== cap) {
      capEl.textContent = cap;
      if (animate && !RM()) g.fromTo(capEl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    if (prevBtn) { prevBtn.disabled = index === 0; nextBtn.disabled = index === n - 1; }
    const z = slides[index].s > 1.01;
    zoomBtn.innerHTML = icon(z ? 'minus' : 'plus'); zoomBtn.setAttribute('aria-label', z ? W.zoomOut : W.zoomIn);
    root.classList.toggle('gk-is-zoomed', z);
  };

  /* ---------- zoom ---------- */
  const bounds = (S, s) => {
    const F = S.F, w = F.w * s, h = F.h * s, cx = F.x + F.w / 2, cy = F.y + F.h / 2;
    const bx = w <= innerWidth ? [innerWidth / 2 - cx, innerWidth / 2 - cx] : [innerWidth - w / 2 - cx, w / 2 - cx];
    const by = h <= innerHeight ? [innerHeight / 2 - cy, innerHeight / 2 - cy] : [innerHeight - h / 2 - cy, h / 2 - cy];
    if (s <= 1.001) return { x: [0, 0], y: [0, 0] };
    return { x: bx, y: by };
  };
  const clampXY = (S) => { const b = bounds(S, S.s); S.x = Math.min(b.x[1], Math.max(b.x[0], S.x)); S.y = Math.min(b.y[1], Math.max(b.y[0], S.y)); };
  /** Scale to s with the point (px, py) staying under the pointer. */
  const zoomAt = (S, s, px, py, from = S) => {
    const cx = S.F.x + S.F.w / 2 + from.x, cy = S.F.y + S.F.h / 2 + from.y;
    const rx = (px - cx) / from.s, ry = (py - cy) / from.s;
    S.s = s; S.x = px - rx * s - (S.F.x + S.F.w / 2); S.y = py - ry * s - (S.F.y + S.F.h / 2);
  };
  const settle = (S, animate = true) => {
    if (S.s < 1) { S.s = 1; S.x = 0; S.y = 0; }
    S.s = Math.min(o.maxZoom, S.s); clampXY(S);
    g.killTweensOf(S.img);
    if (!animate || RM()) setT(S); else g.to(S.img, { x: S.x, y: S.y, scale: S.s, duration: 0.38, ease: 'power3.out' });
    paint(false);
  };
  const zoomTo = (s, px = innerWidth / 2, py = innerHeight / 2) => {
    const S = slides[index]; if (!S.ok) return;
    if (s <= 1) { S.s = 1; S.x = 0; S.y = 0; } else zoomAt(S, Math.min(o.maxZoom, s), px, py);
    settle(S);
  };
  const resetZoom = (S, animate) => { if (S.s !== 1 || S.x || S.y) { S.s = 1; S.x = 0; S.y = 0; settle(S, animate); } };

  /* ---------- moving between images ---------- */
  const go = (i, animate = true) => {
    i = clampI(i);
    if (i === index) { placeTrack(animate); return false; }
    resetZoom(slides[index], false);
    index = i; placeTrack(animate); around(); hideThumb(index); paint(animate);
    say(W.image(index + 1, n, list[index].caption)); o.onChange?.(index, api);
    return true;
  };
  const nudge = (dir) => {
    if (RM()) return;
    const x = trackX();
    g.killTweensOf(track); g.fromTo(track, { x }, { keyframes: { x: [x, x - dir * 36, x] }, duration: 0.42, ease: 'power2.out' });
  };

  /* ---------- open ---------- */
  placeSlides(); g.set(track, { x: trackX() }); paint(false); hideThumb(index);
  const first = slides[index];
  const opening = Promise.race([load(index), new Promise((r) => setTimeout(r, 700))]).then(() => {
    if (closing) return;
    if (!first.ok) {   // still loading: fit to the thumbnail's shape for now
      const t = thumbOf(index);
      first.nw = first.it.w || t?.naturalWidth || 1200; first.nh = first.it.h || t?.naturalHeight || 900; fit(first);
    }
    around();
    const T = thumbOf(index) && rectOf(thumbOf(index));
    if (RM()) { g.set(bg, { opacity: 1 }); return; }
    g.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out' });
    g.fromTo(chrome, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.18, clearProps: 'opacity' });
    if (T) g.fromTo(first.img, towards(first, T), { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.55, ease: 'expo.out', clearProps: 'clipPath' });
    else g.fromTo(first.img, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'opacity' });
  });
  g.set(bg, { opacity: 0 });
  root.focus({ preventScroll: true });
  say(W.image(index + 1, n, list[index].caption));

  /* ---------- close ---------- */
  function close() {
    if (closing) return; closing = true;
    const i = stack.indexOf(layer); if (i > -1) stack.splice(i, 1); lock();
    ac.abort(); clearTimeout(tapTimer);
    const S = slides[index], t = thumbOf(index), T = t && rectOf(t);
    const done = () => {
      root.remove(); slides.forEach((x) => g.killTweensOf(x.img));
      if (hiddenThumb) hiddenThumb.style.visibility = '';
      if (back?.isConnected) back.focus({ preventScroll: true });
      o.onClose?.(index);
    };
    if (RM()) { done(); return; }
    g.killTweensOf([bg, S.img, track, ...chrome]);
    g.to(bg, { opacity: 0, duration: 0.32, ease: 'power1.in' });
    g.to(chrome, { opacity: 0, duration: 0.15 });
    g.set(track, { x: trackX() });
    if (T && S.F) {
      const cur = { x: g.getProperty(S.img, 'x'), y: g.getProperty(S.img, 'y'), scale: g.getProperty(S.img, 'scale') };
      g.fromTo(S.img, { ...cur, clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { ...towards(S, T), duration: 0.42, ease: 'power3.inOut', onComplete: done });
    } else g.to(S.img, { scale: 0.9, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: done });
  }

  /* ---------- gestures: swipe, pan, pinch, drag down, taps ---------- */
  const pts = new Map();
  let gest = null, lastTap = null, tapTimer = 0;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const rub = (v, lo, hi) => (v < lo ? lo + (v - lo) * 0.35 : v > hi ? hi + (v - hi) * 0.35 : v);
  on(root, 'pointerdown', (e) => {
    if (e.button > 0 || e.target.closest('button')) return;
    if (e.isPrimary) { pts.clear(); gest = null; }      // a new touch or click: forget any finger we never saw lift
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { root.setPointerCapture(e.pointerId); } catch {}
    const S = slides[index];
    g.killTweensOf([track, S.img]);
    if (pts.size === 2 && S.ok) {
      const [a, b] = [...pts.values()];
      if (dist(a, b) < 12) { pts.delete(e.pointerId); return; }
      gest = { type: 'pinch', d0: dist(a, b), m0: mid(a, b), from: { x: S.x, y: S.y, s: S.s } };
    } else if (pts.size === 1) {
      gest = { type: '?', x0: e.clientX, y0: e.clientY, tx: g.getProperty(track, 'x'), ix: S.x, iy: S.y, target: e.target, samples: [[e.clientX, e.clientY, performance.now()]] };
    }
  });
  on(root, 'pointermove', (e) => {
    if (!pts.has(e.pointerId) || !gest) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const S = slides[index];
    if (gest.type === 'pinch') {
      if (pts.size < 2) return;
      const [a, b] = [...pts.values()], m = mid(a, b);
      zoomAt(S, Math.max(0.6, Math.min(o.maxZoom * 1.3, gest.from.s * (dist(a, b) / gest.d0))), gest.m0.x, gest.m0.y, gest.from);
      S.x += m.x - gest.m0.x; S.y += m.y - gest.m0.y; setT(S);
      return;
    }
    const dx = e.clientX - gest.x0, dy = e.clientY - gest.y0;
    gest.samples.push([e.clientX, e.clientY, performance.now()]); if (gest.samples.length > 6) gest.samples.shift();
    if (gest.type === '?') {
      if (Math.hypot(dx, dy) < 8) return;
      gest.type = S.s > 1.01 ? 'pan' : Math.abs(dx) > Math.abs(dy) && n > 1 ? 'swipe' : 'down';
      root.classList.add('gk-is-dragging');
    }
    if (gest.type === 'pan') {
      const b = bounds(S, S.s); S.x = rub(gest.ix + dx, b.x[0], b.x[1]); S.y = rub(gest.iy + dy, b.y[0], b.y[1]); setT(S);
    } else if (gest.type === 'swipe') {
      g.set(track, { x: rub(gest.tx + dx, -(n - 1) * (innerWidth + GAP), 0) });
    } else if (gest.type === 'down' && S.ok) {
      const k = Math.min(1, Math.abs(dy) / (innerHeight * 0.45));
      g.set(S.img, { x: dx * 0.5, y: dy, scale: 1 - k * 0.22 });
      g.set(bg, { opacity: 1 - k * 0.85 }); chrome.forEach((c) => g.set(c, { opacity: 1 - k * 2 }));
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (!gest) return;
    const S = slides[index], gs = gest;
    if (gs.type === 'pinch') { if (pts.size < 2) { gest = null; settle(S); } return; }
    if (pts.size) return;
    gest = null; root.classList.remove('gk-is-dragging');
    const [a, b] = [gs.samples[0], gs.samples[gs.samples.length - 1]], dt = Math.max(1, b[2] - a[2]);
    const vx = (b[0] - a[0]) / dt, vy = (b[1] - a[1]) / dt, dx = e.clientX - gs.x0, dy = e.clientY - gs.y0;
    if (gs.type === '?') { tap(e, gs.target); return; }
    if (gs.type === 'pan') { settle(S); return; }
    if (gs.type === 'swipe') {
      const dir = Math.abs(vx) > 0.35 ? -Math.sign(vx) : Math.abs(dx) > innerWidth * 0.22 ? -Math.sign(dx) : 0;
      if (!dir || !go(index + dir)) { placeTrack(true); if (dir) nudge(dir); }
      return;
    }
    if (gs.type === 'down') {
      if (Math.abs(dy) > 110 || Math.abs(vy) > 0.6) { close(); return; }
      g.to(S.img, { x: 0, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
      g.to(bg, { opacity: 1, duration: 0.3 }); g.to(chrome, { opacity: 1, duration: 0.3, clearProps: 'opacity' });
    }
  };
  on(root, 'pointerup', up); on(root, 'pointercancel', up); on(root, 'lostpointercapture', up);
  function tap(e, target) {
    const now = performance.now(), S = slides[index];
    if (lastTap && now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24) {
      clearTimeout(tapTimer); lastTap = null;
      if (S.s > 1.01) zoomTo(1); else zoomTo(o.zoom, e.clientX, e.clientY);
      return;
    }
    lastTap = { t: now, x: e.clientX, y: e.clientY };
    tapTimer = setTimeout(() => {
      lastTap = null;
      if (target.closest('.gk-lb__img')) root.classList.toggle('gk-is-bare');
      else if (S.s > 1.01) zoomTo(1);
      else close();
    }, 280);
  }
  on(root, 'wheel', (e) => {
    const S = slides[index]; if (!S.ok) return;
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) { zoomAt(S, Math.max(1, Math.min(o.maxZoom, S.s * Math.exp(-e.deltaY * 0.01))), e.clientX, e.clientY); clampXY(S); setT(S); paint(false); }
    else if (S.s > 1.01) { S.x -= e.deltaX; S.y -= e.deltaY; clampXY(S); setT(S); }
  }, { passive: false });

  /* ---------- buttons and keys ---------- */
  on(closeBtn, 'click', () => close());
  on(zoomBtn, 'click', () => { M.pop(zoomBtn); zoomTo(slides[index].s > 1.01 ? 1 : o.zoom); });
  prevBtn && on(prevBtn, 'click', () => { M.pop(prevBtn); go(index - 1); });
  nextBtn && on(nextBtn, 'click', () => { M.pop(nextBtn); go(index + 1); });
  on(document, 'keydown', (e) => {
    if (stack[stack.length - 1] !== layer) return;
    const k = e.key, S = slides[index];
    if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    else if (k === 'ArrowRight' && S.s <= 1.01) { e.preventDefault(); if (!go(index + 1)) nudge(1); }
    else if (k === 'ArrowLeft' && S.s <= 1.01) { e.preventDefault(); if (!go(index - 1)) nudge(-1); }
    else if (k === '+' || k === '=') { e.preventDefault(); zoomTo(S.s * 1.5); }
    else if (k === '-') { e.preventDefault(); zoomTo(S.s / 1.5); }
    else if (k === '0') { e.preventDefault(); zoomTo(1); }
    else if (k === 'Tab') {
      const fs = [...root.querySelectorAll('button')].filter((b) => !b.disabled && b.offsetParent);
      if (!fs.length) return;
      const i = fs.indexOf(document.activeElement);
      e.preventDefault(); fs[(i + (e.shiftKey ? -1 : 1) + fs.length) % fs.length].focus();
    }
  }, { capture: true });
  on(window, 'resize', () => { placeSlides(); slides.forEach((S) => { if (S.ok) { fit(S); S.s = 1; S.x = 0; S.y = 0; setT(S); } }); g.set(track, { x: trackX() }); paint(false); });

  const api = {
    root,
    get index() { return index; },
    go: (i) => go(+i || 0),
    next: () => go(index + 1),
    prev: () => go(index - 1),
    zoomTo: (s) => zoomTo(+s || 1),
    close,
    ready: opening,
  };
  return api;
}

/**
 * lightboxAll(root = document, { selector: '[data-lightbox]', ...lightbox options }) → stop()
 * Clicking a matching element opens every element with the same data-lightbox value as one gallery.
 * The image is the element's href, data-src or inner <img> src; the caption its data-caption or title.
 */
export function lightboxAll(root = document, { selector = '[data-lightbox]', ...opts } = {}) {
  const click = (e) => {
    const el = e.target.closest(selector); if (!el || !root.contains(el)) return;
    e.preventDefault();
    const group = el.getAttribute('data-lightbox');
    const members = group ? [...root.querySelectorAll(selector)].filter((m) => m.getAttribute('data-lightbox') === group) : [el];
    const items = members.map((m) => {
      const img = m.matches('img') ? m : m.querySelector('img');
      return { src: m.getAttribute('href') || m.dataset.src || img?.currentSrc || img?.src, alt: img?.alt || '', caption: m.dataset.caption || m.getAttribute('title') || '', from: m };
    });
    lightbox(items, { ...opts, start: members.indexOf(el) });
  };
  root.addEventListener('click', click);
  return () => root.removeEventListener('click', click);
}
