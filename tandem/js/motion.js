/* ==========================================================================
   Tandem · motion.js
   Every animation in the app goes through these helpers (GSAP 3 + Flip).
   ========================================================================== */
(function () {
  const g = window.gsap;
  if (window.Flip) g.registerPlugin(window.Flip);

  const rmq = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const RM = () => rmq.matches;
  const D = (v) => (rmq.matches ? 0 : v);          // duration/delay that collapses under reduced motion
  const $$ = (sel, root = document) => (typeof sel === 'string' ? [...root.querySelectorAll(sel)] : sel ? [...sel] : []);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const M = { g, RM, D, $$, fine, ready: { v: false } };

  /* ---- 1. Title: split into chars, roll up with a slight tilt ---------- */
  M.split = (el) => {
    const t = el.dataset.text ?? el.textContent ?? '';
    if (el.dataset.split === t) return $$('.ch', el);
    el.setAttribute('aria-label', t);
    el.innerHTML = t.trim().split(' ').map((w) =>
      `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="ch">${esc(c)}</span>`).join('')}</span>`).join(' ');
    el.dataset.split = t;
    return $$('.ch', el);
  };
  M.title = (el, delay = 0) => {
    if (!el) return g.timeline();
    const chars = M.split(el);
    return g.fromTo(chars, { yPercent: 115, rotation: 6 },
      { yPercent: 0, rotation: 0, duration: D(0.85), ease: 'power4.out', stagger: D(0.022), delay: D(delay), clearProps: 'transform' });
  };

  /* ---- 2. Rise: cards float up and settle ------------------------------ */
  M.rise = (els, { y = 26, stagger = 0.06, delay = 0 } = {}) => {
    els = $$(els); const tl = g.timeline({ delay: D(delay) });
    if (els.length) tl.fromTo(els, { opacity: 0, y, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: D(0.8), ease: 'expo.out', stagger: D(stagger), clearProps: 'transform,opacity' });
    return tl;
  };

  /* ---- 3. Slide: rows / list items ------------------------------------- */
  M.slide = (els, { x = 0, y = 12, stagger = 0.04, delay = 0 } = {}) => {
    els = $$(els); if (!els.length) return g.timeline();
    return g.fromTo(els, { opacity: 0, x, y },
      { opacity: 1, x: 0, y: 0, duration: D(0.55), ease: 'power3.out', stagger: D(stagger), delay: D(delay), clearProps: 'transform,opacity' });
  };

  /* ---- 4. Deal: cards dealt onto the table, alternating tilt ----------- */
  M.deal = (els, { delay = 0, stagger = 0.07 } = {}) => {
    els = $$(els); if (!els.length) return g.timeline();
    return g.fromTo(els, { opacity: 0, y: 40, rotation: (i) => (i % 2 ? 2.5 : -2.5), scale: 0.95 },
      { opacity: 1, y: 0, rotation: 0, scale: 1, duration: D(0.85), ease: 'back.out(1.4)', stagger: D(stagger), delay: D(delay), clearProps: 'transform,opacity' });
  };

  /* ---- 5. Flash: value changed → colour flash + bounce ----------------- */
  M.flash = (el) => {
    if (!el) return;
    el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash');
    if (!RM()) g.fromTo(el, { y: -4, scale: 1.08 }, { y: 0, scale: 1, duration: 0.55, ease: 'back.out(2.4)', overwrite: 'auto', clearProps: 'transform' });
  };
  M.tick = (el, up) => { if (!el) return; el.classList.remove('tick-up', 'tick-down'); void el.offsetWidth; el.classList.add(up ? 'tick-up' : 'tick-down'); };

  /* ---- 6. Count: tween a number into a text node ----------------------- */
  const counts = new WeakMap();
  M.count = (el, to, fmt = (v) => Math.round(v), { duration = 1.2, delay = 0, from } = {}) => {
    if (!el) return;
    let s = counts.get(el); if (!s) counts.set(el, (s = { v: from ?? 0 }));
    if (from !== undefined) s.v = from;
    g.killTweensOf(s);
    if (RM() || !duration || s.v === to) { s.v = to; el.textContent = fmt(to); return; }
    el.textContent = fmt(s.v);
    g.to(s, { v: to, duration, delay, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(s.v)), onComplete: () => (el.textContent = fmt(to)) });
  };
  M.countAll = (root, sel = '[data-count]') => $$(sel, root).forEach((el, i) => {
    const to = parseFloat(el.dataset.count); const dec = +(el.dataset.dec || 0);
    const pre = el.dataset.pre || ''; const suf = el.dataset.suf || '';
    M.count(el, to, (v) => pre + Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf, { delay: 0.15 + i * 0.05, from: 0 });
  });

  /* ---- 7. Pop: icon springs back after a press ------------------------- */
  M.pop = (el) => {
    if (!el || RM()) return;
    const t = el.querySelector('svg') ?? el;
    g.fromTo(t, { scale: 0.7 }, { scale: 1, duration: 0.55, ease: 'back.out(3)', overwrite: true });
  };

  /* ---- 8. Shake: "no" ------------------------------------------------- */
  M.shake = (el) => {
    if (!el || RM()) return;
    g.fromTo(el, { x: 0 }, { keyframes: { x: [0, -8, 7, -5, 3, 0] }, duration: 0.42, ease: 'power2.out', clearProps: 'transform' });
  };

  /* ---- 9. Magnetic buttons (.magnetic) --------------------------------- */
  M.magnetic = (root = document) => {
    if (!fine.matches) return;
    $$('.magnetic', root).forEach((el) => {
      if (el.__mag) return; el.__mag = true;
      const qx = g.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const qy = g.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        if (RM()) return; const r = el.getBoundingClientRect();
        qx((e.clientX - r.left - r.width / 2) * 0.2); qy((e.clientY - r.top - r.height / 2) * 0.28);
      });
      el.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  };

  /* ---- 10. Lift on hover ([data-lift]) ---------------------------------- */
  M.lift = (root = document, y = -4) => {
    if (!fine.matches) return;
    $$('[data-lift]', root).forEach((el) => {
      if (el.__lift) return; el.__lift = true;
      el.addEventListener('pointerenter', () => { if (!RM() && M.ready.v) g.to(el, { y, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }); });
      el.addEventListener('pointerleave', () => { if (M.ready.v) g.to(el, { y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' }); });
    });
  };

  /* ---- 11. Stretchy clip-path indicator --------------------------------
     One element covers its whole parent; clip-path cuts it down to the active
     child. On change the leading edge travels first (fast), the trailing edge
     follows (slower), so the indicator stretches then snaps.               */
  M.indicator = (ind, target, { animate = true, radius = 13, line = false } = {}) => {
    if (!ind) return;
    const par = ind.parentElement;
    if (!target || !target.offsetWidth) { g.set(ind, { opacity: 0 }); return; }
    const cs = getComputedStyle(par);
    const W = /auto|scroll/.test(cs.overflowX) && par.scrollWidth > par.clientWidth ? par.scrollWidth : par.offsetWidth;
    const H = /auto|scroll/.test(cs.overflowY) && par.scrollHeight > par.clientHeight ? par.scrollHeight : par.offsetHeight;
    // offsets relative to the indicator's parent, even through positioned wrappers
    let ox = 0, oy = 0, n = target;
    while (n && n !== par) { ox += n.offsetLeft; oy += n.offsetTop; const op = n.offsetParent; if (!op || !par.contains(op) && op !== par) break; n = op; }
    if (n !== par) { const a = target.getBoundingClientRect(), b = par.getBoundingClientRect(); ox = a.left - b.left + par.scrollLeft; oy = a.top - b.top + par.scrollTop; }
    const to = line
      ? { l: ox, r: W - (ox + target.offsetWidth), t: 0, b: 0 }
      : { l: ox, r: W - (ox + target.offsetWidth), t: oy, b: H - (oy + target.offsetHeight) };
    W === par.offsetWidth ? ind.style.removeProperty('width') : (ind.style.width = W + 'px');
    !line && H !== par.offsetHeight ? (ind.style.height = H + 'px') : ind.style.removeProperty('height');
    const clip = (e) => `inset(${e.t}px ${e.r}px ${e.b}px ${e.l}px round ${radius}px)`;
    const prev = ind.__e;
    const same = (a, b) => Math.abs(a.l - b.l) < 1 && Math.abs(a.r - b.r) < 1 && Math.abs(a.t - b.t) < 1 && Math.abs(a.b - b.b) < 1;
    if (!animate && prev && same(prev, to) && ind.__st && g.isTweening(ind.__st)) return;
    ind.__e = to;
    if (!animate || RM() || !prev || Number(g.getProperty(ind, 'opacity')) === 0) {
      g.killTweensOf(ind.__st ?? {}); ind.__st = { ...to }; g.set(ind, { clipPath: clip(to), opacity: 1 }); return;
    }
    const st = ind.__st ?? { ...prev }; ind.__st = st; g.killTweensOf(st);
    const vertical = Math.abs(to.t - prev.t) > Math.abs(to.l - prev.l);
    const forward = vertical ? to.t > prev.t : to.l > prev.l;
    const [lead, trail] = vertical ? (forward ? ['b', 't'] : ['t', 'b']) : (forward ? ['r', 'l'] : ['l', 'r']);
    const cross = vertical ? ['l', 'r'] : ['t', 'b'];
    const upd = () => g.set(ind, { clipPath: clip(st) });
    g.to(st, { [lead]: to[lead], duration: 0.36, ease: 'power3.out', onUpdate: upd });
    g.to(st, { [trail]: to[trail], duration: 0.55, ease: 'power3.inOut', onUpdate: upd });
    g.to(st, { [cross[0]]: to[cross[0]], [cross[1]]: to[cross[1]], duration: 0.45, ease: 'power3.inOut', onUpdate: upd });
  };
  /* keep an indicator glued to its target while things resize */
  M.trackIndicator = (ind, getTarget, opts) => {
    const fix = () => M.indicator(ind, getTarget(), { ...opts, animate: false });
    let raf = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fix); }); ro.observe(ind.parentElement);
    [...ind.parentElement.children].forEach((c) => ro.observe(c));
    document.fonts?.ready.then(fix);
    return () => ro.disconnect();
  };

  /* ---- 12. Bars, meters, rings ----------------------------------------- */
  M.meter = (i, f, delay = 0.15) => g.fromTo(i, { scaleX: 0 }, { scaleX: Math.max(0, Math.min(1, f)), duration: D(1), ease: 'expo.out', delay: D(delay) });
  M.growX = (els, { stagger = 0.05, delay = 0.2, duration = 0.9, to } = {}) => {
    els = $$(els); if (!els.length) return;
    g.fromTo(els, { scaleX: 0 }, { scaleX: to ?? 1, duration: D(duration), ease: 'expo.out', stagger: D(stagger), delay: D(delay), transformOrigin: '0 50%', ...(to === undefined ? { clearProps: 'transform' } : {}) });
  };
  M.growY = (els, { stagger = 0.008, delay = 0.1, ease = 'back.out(2)', duration = 0.5 } = {}) => {
    els = $$(els); if (!els.length) return;
    g.fromTo(els, { scaleY: 0 }, { scaleY: 1, duration: D(duration), ease, stagger: D(stagger), delay: D(delay), transformOrigin: '50% 100%', clearProps: 'transform' });
  };
  M.bars = (els, values, max, { first = true } = {}) => {
    $$(els).forEach((e, i) => {
      const f = (values[i] ?? 0) / (max || 1);
      first ? g.fromTo(e, { scaleY: 0 }, { scaleY: f, duration: D(1), delay: D(0.15 + i * 0.04), ease: 'expo.out' })
            : g.to(e, { scaleY: f, duration: D(0.75), delay: D(i * 0.02), ease: 'expo.inOut' });
    });
  };
  M.ring = (circle, f, { delay = 0.2 } = {}) => {
    if (!circle) return;
    const len = +circle.getAttribute('data-len'); const st = { v: 0 };
    if (RM()) { circle.setAttribute('stroke-dashoffset', len * (1 - f)); return; }
    g.to(st, { v: f, duration: 1.1, ease: 'expo.out', delay, onUpdate: () => circle.setAttribute('stroke-dashoffset', String(len * (1 - st.v))) });
  };
  M.steps = (root, now, prev) => {
    $$('.steps__fill', root).forEach((e, n) => g.to(e, { scaleX: +(n < now), duration: D(prev === now ? 0.9 : 0.6), delay: D(prev === now ? 0.2 + n * 0.12 : 0), ease: 'expo.out' }));
    if (prev !== now) { const d = $$('.steps__dot', root)[Math.min(now, $$('.steps__dot', root).length - 1)]; d && g.fromTo(d, { scale: 0.5 }, { scale: 1, duration: D(0.6), ease: 'back.out(3)', clearProps: 'transform' }); }
  };
  M.switchKnob = (btn, on, animate = true) => {
    const i = btn.querySelector('i');
    animate ? g.to(i, { x: on ? 18 : 0, duration: D(0.45), ease: 'back.out(2.2)' }) : g.set(i, { x: on ? 18 : 0 });
  };

  /* ---- 13. FLIP-from-rect landing (drag & drop drops) ------------------ */
  M.landFrom = (el, rect, { squash = true, rotate = 0 } = {}) => {
    if (!el || !rect || RM()) return;
    const n = el.getBoundingClientRect();
    const tl = g.timeline();
    tl.fromTo(el, { x: rect.left - n.left, y: rect.top - n.top, rotation: rotate }, { x: 0, y: 0, rotation: 0, duration: 0.42, ease: 'power3.out' });
    if (squash) tl.fromTo(el, { scaleY: 0.8, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
    else tl.fromTo(el, { scale: 1.04 }, { scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }, 0);
    return tl;
  };

  /* ---- 14. Generic pointer drag (mouse: immediate; touch: long-press) --- */
  M.drag = (el, e, { lift = { scale: 1.04 }, targets = '.drop', onMove, onDrop, onCancel, onClick } = {}) => {
    if (e.button > 0) return;
    const sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch';
    let started = false, armed = !touch, over = null, dx = 0, dy = 0;
    const lp = touch ? g.delayedCall(0.32, () => { armed = true; start(); }) : null;
    const start = () => {
      if (started) return; started = true;
      el.classList.add('is-drag'); document.body.classList.add('is-dragging');
      navigator.vibrate && touch && navigator.vibrate(8);
      g.to(el, { ...lift, duration: 0.22, ease: 'power2.out' });
    };
    const move = (ev) => {
      dx = ev.clientX - sx; dy = ev.clientY - sy;
      if (!started) { if (!armed) { if (Math.hypot(dx, dy) > 8) { lp?.kill(); end(); } return; } if (Math.hypot(dx, dy) < 5) return; start(); }
      ev.preventDefault();
      g.set(el, { x: dx, y: dy });
      el.style.pointerEvents = 'none';
      const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(targets) ?? null;
      el.style.pointerEvents = '';
      if (t !== over) { over?.classList.remove('is-target'); over = t; over?.classList.add('is-target'); }
      onMove?.(dx, dy, over, ev);
    };
    const back = () => g.to(el, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.8)', clearProps: 'transform' });
    const end = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel);
      el.classList.remove('is-drag'); document.body.classList.remove('is-dragging'); over?.classList.remove('is-target');
    };
    const up = () => {
      lp?.kill(); end();
      if (!started) { if (Math.hypot(dx, dy) < 6) onClick?.(); return; }
      const rect = el.getBoundingClientRect();
      const ok = over ? onDrop?.(over, rect, { dx, dy }) : false;
      if (ok === false || !over) { back(); onCancel?.(); }
    };
    const cancel = () => { lp?.kill(); end(); back(); onCancel?.(); };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
    return { back };
  };

  /* ---- 15. Accordion body reveal --------------------------------------- */
  M.reveal = (el, y = -4) => { if (el && !RM()) g.fromTo(el, { opacity: 0, y }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' }); };

  /* ---- 16. Theme switch: circular reveal from the button --------------- */
  M.theme = (next, from) => {
    const root = document.documentElement;
    const apply = () => { root.dataset.theme = next; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#101114' : '#f3f4f6'); try { localStorage.setItem('tandem:theme', next); } catch {} window.dispatchEvent(new Event('themechange')); };
    if (root.dataset.theme === next) return;
    if (!document.startViewTransition || RM()) { apply(); return; }
    const r = from?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : innerWidth - 40, y = r ? r.top + r.height / 2 : 40;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 450, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  };

  /* ---- 17. Page swap: old page leaves, new page slides in -------------- */
  const SWAP = 0.18;
  M.swap = (view, dir, render) => {
    if (RM() || !view.children.length) { render(); return Promise.resolve(); }
    if (view.__swapping) { view.__pending = render; return view.__swapping; }
    const vh = innerHeight;
    const cards = $$('.card, .kpi, .lane', view).filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; });
    g.to(cards, { opacity: 0, y: 8, scale: 0.985, duration: SWAP, ease: 'power2.in', stagger: 0.008, overwrite: true });
    g.to($$('.phead, .tabs, .toolbar, .chips', view), { opacity: 0, y: -6, duration: SWAP * 0.8, ease: 'power1.in' });
    view.__swapping = new Promise((res) => {
      g.to(view, { x: -dir * 16, duration: SWAP, ease: 'power2.in', overwrite: true, onComplete: () => {
        const r = view.__pending || render; view.__pending = null; r();
        g.fromTo(view, { x: dir * 26 }, { x: 0, duration: 0.7, ease: 'expo.out', overwrite: true, clearProps: 'transform' });
        view.__swapping = null; res();
      } });
    });
    return view.__swapping;
  };
  /* same as swap but only for an inner panel (sub-tabs inside a page) */
  M.swapInner = M.swap;

  /* ---- 18. Overlay motions --------------------------------------------- */
  M.popIn = (el, origin) => g.fromTo(el, { scale: 0.92, opacity: 0, y: -6, transformOrigin: origin }, { scale: 1, opacity: 1, y: 0, duration: D(0.4), ease: 'back.out(2)', clearProps: 'transform,opacity' });
  M.popOut = (el, done) => { if (RM()) return done(); g.to(el, { scale: 0.96, opacity: 0, duration: 0.15, ease: 'power2.in', onComplete: done }); };

  window.M = M;
})();
