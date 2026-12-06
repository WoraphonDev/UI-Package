/* Donut chart: parts of a whole (sales by category, hours by team) as a ring of slices, drawn as SVG.
   When it scrolls into view the slices draw in one after another, each sweeping round from where it
   starts, while the total in the middle counts up. Pointing at a slice or its legend row (or moving to
   it with the keyboard) lifts that slice out from the ring, fades the others and shows its value and
   share in the middle; clicking it keeps it picked. set() morphs the slices to their new shares instead
   of drawing again from zero: slices that stay change size, new ones grow out of their neighbour and
   ones that are gone shrink away. Gaps between slices keep parallel sides. Screen readers get each
   slice as an option ("Coffee: $2,480, 43%"), the data as a hidden table and the picked slice read out. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const NS = 'http://www.w3.org/2000/svg';
const TAU = Math.PI * 2;
const WORDS = {
  label: 'Chart',
  total: 'Total',
  keys: 'Use the arrow keys to move between slices and Enter to pick one.',
  pct: (n) => `${n}%`,
  slice: (label, value, pct) => `${label}: ${value}, ${pct}`,
  summary: (label, total, n) => `${label}. ${n} parts, ${total} in total.`,
  selected: (label) => `${label} picked`,
  cleared: 'Nothing picked',
  part: 'Part', value: 'Value', share: 'Share',   // headings of the hidden table
};
const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)', ink: 'var(--gk-ink-2)', muted: 'var(--gk-muted)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const AUTO = ['var(--gk-accent)', 'var(--gk-hue-teal)', 'var(--gk-hue-amber)', 'var(--gk-hue-rose)', 'var(--gk-hue-sky)', 'var(--gk-hue-green)', 'var(--gk-hue-violet)', 'var(--gk-hue-slate)'];
const toColor = (t, k) => (!t ? AUTO[k % AUTO.length] : TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : String(t)));
let uid = 0;

const lerp = (a, b, p) => a + (b - a) * p;
const r2 = (v) => Math.round(v * 100) / 100;
const decimals = (v) => { const s = String(v), i = s.indexOf('.'); return i < 0 ? 0 : Math.min(2, s.length - i - 1); };

/**
 * const d = donut(el, {
 *   data: [{ label: 'Coffee', value: 2480, tone: 'accent'|'good'|'warn'|'bad'|'teal'|'rose'|… or any CSS colour }],
 *   size: 200,              // px across (shrinks with a narrow parent)
 *   thickness: 26,          // px, width of the ring
 *   gap: 3,                 // px between slices (sides stay parallel)
 *   legend: 'right',        // 'right' (drops below when there is no room) | 'bottom' | false
 *   sort: false,            // 'desc' (or true) | 'asc' — biggest first, or smallest first
 *   format: (v) => string,  // values in the middle, legend, table and read-outs
 *   centre: 'Total',        // the line under the total in the middle; false = no text in the middle
 *   label: 'Sales by category',  // name for screen readers
 *   words: { label, total, keys, pct, slice, summary, selected, cleared, part, value, share },
 *   onSelect(index, item, d)    // a slice was picked (index -1 when cleared); item = { label, value, share }
 * })
 * d.set(data)            // slices morph to the new shares (matched by label)
 * d.select(index | label | -1) · d.data · d.total · d.selected · d.destroy()
 */
export const donut = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { data: [], size: 200, thickness: 26, gap: 3, legend: 'right', sort: false, format: null, centre: null, words: null, label: '', onSelect: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = `gk-dnt${++uid}`, name = o.label || W.label;
  const SZ = Math.max(80, +o.size || 200), LIFT = Math.max(4, Math.round(SZ * 0.035));
  const cx = SZ / 2, ro = SZ / 2 - LIFT - 2, ri = Math.max(0, ro - Math.max(4, +o.thickness || 26));
  const gap = Math.max(0, +o.gap || 0);
  const legendAt = o.legend === 'bottom' ? 'bottom' : o.legend ? 'right' : '';
  const centreOn = o.centre !== false;

  el.innerHTML = `<div class="gk-dnt${legendAt ? ` gk-dnt--${legendAt}` : ''}" style="--gk-dnt-size:${SZ}px"><div class="gk-dnt__body">`
    + `<div class="gk-dnt__ring"><svg class="gk-dnt__svg" viewBox="0 0 ${SZ} ${SZ}" width="${SZ}" height="${SZ}" xmlns="${NS}">`
    + `<circle class="gk-dnt__track" cx="${cx}" cy="${cx}" r="${r2((ro + ri) / 2)}" stroke-width="${r2(ro - ri)}" aria-hidden="true"/>`
    + `<g class="gk-dnt__slices" role="listbox" aria-label="${esc(name)}" aria-describedby="${base}-k"></g></svg>`
    + (centreOn ? `<div class="gk-dnt__mid" aria-hidden="true" style="width:${r2(((ri * 2) / SZ) * 82)}%"><b class="gk-dnt__val"></b><span class="gk-dnt__lab"></span></div>` : '')
    + `</div>${legendAt ? '<ul class="gk-dnt__legend"></ul>' : ''}</div>`
    + `<span class="gk-dnt__sr" id="${base}-k">${esc(W.keys)}</span><table class="gk-dnt__sr"></table><span class="gk-dnt__sr" role="status"></span></div>`;
  const root = el.firstElementChild, $ = (s) => root.querySelector(s);
  const svg = $('.gk-dnt__svg'), slicesG = $('.gk-dnt__slices'), legend = $('.gk-dnt__legend');
  const valEl = $('.gk-dnt__val'), labEl = $('.gk-dnt__lab'), table = $('table.gk-dnt__sr'), live = $('[role="status"]');
  const say = (t) => { live.textContent = ''; live.textContent = t; };

  /* ---------- model ---------- */
  const fmt = (v) => (o.format ? String(o.format(v)) : Number(v).toLocaleString());
  const prep = (data) => {
    const list = (data || []).map((d, k) => ({ label: String(d.label ?? `Part ${k + 1}`), value: Math.max(0, Number.isFinite(+d.value) ? +d.value : 0), tone: d.tone ?? d.color ?? null }));
    const dir = o.sort === 'asc' ? 1 : o.sort ? -1 : 0;
    return dir ? list.sort((a, b) => (a.value - b.value) * dir) : list;
  };
  let S = [], ci = 0;
  const make = (d) => {
    const s = { label: d.label, value: d.value, color: toColor(d.tone, ci++), leaving: false, f0: 0, f1: 0, t0: 0, t1: 0, rev: { k: 0 }, lift: { v: 0, to: 0 } };
    s.el = document.createElementNS(NS, 'path');
    s.el.setAttribute('class', 'gk-dnt__slice');
    s.el.setAttribute('role', 'option');
    s.el.setAttribute('tabindex', '-1');
    s.el.setAttribute('fill-rule', 'evenodd');
    s.el.style.setProperty('--gk-c', s.color);
    return s;
  };
  const list = () => S.filter((s) => !s.leaving);
  const totalOf = () => list().reduce((t, s) => t + s.value, 0);
  const dec = () => Math.max(0, ...list().map((s) => decimals(s.value)));
  const share = (s) => { const t = totalOf(); return t > 0 ? s.value / t : 0; };
  const pctText = (s) => { const p = share(s) * 100, n = Math.round(p); return W.pct(p > 0 && n === 0 ? '<1' : n); };
  /* target angles (clockwise from 12 o'clock); a slice that is leaving has no width where it was */
  const aim = () => {
    const t = totalOf();
    let a = 0;
    S.forEach((s) => { const span = !s.leaving && t > 0 ? (s.value / t) * TAU : 0; s.t0 = a; s.t1 = a + span; a += span; });
  };

  /* ---------- drawing ---------- */
  const P = (r, a) => `${r2(cx + r * Math.sin(a))},${r2(cx - r * Math.cos(a))}`;
  const ring = (r, sweep) => `M${P(r, 0)}A${r2(r)},${r2(r)} 0 1 ${sweep} ${P(r, Math.PI)}A${r2(r)},${r2(r)} 0 1 ${sweep} ${P(r, 0)}Z`;
  const sector = (a0, a1, cut) => {
    const span = a1 - a0;
    if (span <= 1e-4) return '';
    if (!cut && span >= TAU - 1e-4) return ri > 0.5 ? ring(ro, 1) + ring(ri, 0) : ring(ro, 1);
    const go = cut ? gap / 2 / ro : 0, gi = cut && ri > 0.5 ? gap / 2 / ri : 0;
    if (span <= 2 * Math.max(go, gi) + 1e-3) return '';
    const o0 = a0 + go, o1 = a1 - go, i0 = a0 + gi, i1 = a1 - gi;
    let d = `M${P(ro, o0)}A${r2(ro)},${r2(ro)} 0 ${o1 - o0 > Math.PI ? 1 : 0} 1 ${P(ro, o1)}`;
    d += ri > 0.5 ? `L${P(ri, i1)}A${r2(ri)},${r2(ri)} 0 ${i1 - i0 > Math.PI ? 1 : 0} 0 ${P(ri, i0)}Z` : `L${r2(cx)},${r2(cx)}Z`;
    return d;
  };
  const T = { p: 1 };
  let tween = null;
  const draw = () => {
    const p = T.p;
    const spans = S.map((s) => { const a0 = lerp(s.f0, s.t0, p), a1 = lerp(s.f1, s.t1, p); return [a0, a0 + (a1 - a0) * s.rev.k]; });
    const many = spans.filter(([a, b]) => b - a > 1e-4).length > 1, cut = gap > 0 && many;
    S.forEach((s, k) => {
      const [a0, a1] = spans[k], d = many ? s.lift.v * LIFT : 0, m = (a0 + a1) / 2;   // a lone full ring does not move
      s.el.setAttribute('d', sector(a0, a1, cut) || 'M0,0');
      if (Math.abs(d) > 0.01) s.el.setAttribute('transform', `translate(${r2(Math.sin(m) * d)},${r2(-Math.cos(m) * d)})`);
      else s.el.removeAttribute('transform');
    });
  };

  /* ---------- the middle: the total (counts up) or the slice in focus ---------- */
  const cnt = { v: 0 };
  let counting = false, midKey = null;
  const centreText = () => (typeof o.centre === 'string' ? o.centre : W.total);
  const showTotal = () => { if (valEl && !counting) valEl.textContent = fmt(totalOf()); };
  const fmtCnt = () => { const d = dec(); return fmt(Math.round(cnt.v * 10 ** d) / 10 ** d); };
  const countTotal = (from) => {
    g.killTweensOf(cnt);
    const to = totalOf();
    if (RM() || from === to) { counting = false; cnt.v = to; if (!midKey) showTotal(); return; }
    counting = true; cnt.v = from;
    g.to(cnt, { v: to, duration: 1.1, ease: 'power3.out',
      onUpdate: () => { if (valEl && !midKey) valEl.textContent = fmtCnt(); },
      onComplete: () => { counting = false; if (!midKey) showTotal(); } });
  };
  const paintMid = (s) => {
    if (!valEl) return;
    const key = s ? s.label : null, changed = key !== midKey;
    midKey = key;
    if (s) { valEl.textContent = fmt(s.value); labEl.textContent = `${s.label} · ${pctText(s)}`; }
    else { labEl.textContent = centreText(); if (counting) valEl.textContent = fmtCnt(); showTotal(); }
    if (changed && !RM()) g.fromTo([valEl, labEl], { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, ease: 'power2.out', stagger: 0.04, overwrite: true });
  };

  /* ---------- which slice is lifted: pointer > keyboard focus > picked ---------- */
  let hov = null, foc = null, sel = null, rove = null;
  const keyOf = (s) => legend?.querySelector(`[data-label="${CSS.escape(s.label)}"]`);
  const liftTo = (s, v) => {
    if (s.lift.to === v) return;
    s.lift.to = v;
    if (RM()) { g.killTweensOf(s.lift); s.lift.v = v; draw(); return; }
    g.to(s.lift, { v, duration: v ? 0.45 : 0.3, ease: v ? 'back.out(2.6)' : 'power2.out', overwrite: true, onUpdate: draw });
  };
  const paint = () => {
    const act = hov || foc || sel;
    root.classList.toggle('gk-is-active', !!act);
    S.forEach((s) => {
      const isOn = s === act && !s.leaving;
      s.el.classList.toggle('gk-is-on', isOn);
      s.el.setAttribute('aria-selected', String(s === sel));
      s.el.setAttribute('tabindex', s === rove && !s.leaving ? '0' : '-1');
      const k = keyOf(s);
      if (k) { k.classList.toggle('gk-is-on', isOn); k.setAttribute('aria-pressed', String(s === sel)); }
      liftTo(s, isOn ? 1 : 0);
    });
    paintMid(act && !act.leaving ? act : null);
  };
  const info = (s) => (s ? { label: s.label, value: s.value, share: share(s) } : null);
  const pick = (s, tell = true) => {
    if (s && s.leaving) return;
    if (s === sel) return;
    sel = s;
    if (s) rove = s;
    paint();
    if (!tell) return;
    say(s ? W.selected(s.label) : W.cleared);
    o.onSelect?.(s ? list().indexOf(s) : -1, info(s), api);
  };

  /* ---------- text for screen readers + the legend ---------- */
  const describe = () => {
    const L = list(), t = totalOf();
    L.forEach((s) => s.el.setAttribute('aria-label', W.slice(s.label, fmt(s.value), pctText(s))));
    S.filter((s) => s.leaving).forEach((s) => { s.el.removeAttribute('aria-label'); s.el.setAttribute('aria-hidden', 'true'); });
    L.forEach((s) => s.el.removeAttribute('aria-hidden'));
    table.innerHTML = `<caption>${esc(W.summary(name, fmt(t), L.length))}</caption>`
      + `<thead><tr><th scope="col">${esc(W.part)}</th><th scope="col">${esc(W.value)}</th><th scope="col">${esc(W.share)}</th></tr></thead>`
      + `<tbody>${L.map((s) => `<tr><th scope="row">${esc(s.label)}</th><td>${esc(fmt(s.value))}</td><td>${esc(pctText(s))}</td></tr>`).join('')}</tbody>`
      + `<tfoot><tr><th scope="row">${esc(W.total)}</th><td>${esc(fmt(t))}</td><td>${esc(W.pct(t > 0 ? 100 : 0))}</td></tr></tfoot>`;
  };
  const paintLegend = () => {
    if (!legend) return;
    const had = legend.contains(document.activeElement) ? document.activeElement.dataset.label : null;
    legend.innerHTML = list().map((s) => `<li><button type="button" class="gk-dnt__key" aria-pressed="false" data-label="${esc(s.label)}" aria-label="${esc(W.slice(s.label, fmt(s.value), pctText(s)))}" style="--gk-c:${esc(s.color)}">`
      + `<i aria-hidden="true"></i><span class="gk-dnt__kl">${esc(s.label)}</span><span class="gk-dnt__kv">${esc(fmt(s.value))}</span><em>${esc(pctText(s))}</em></button></li>`).join('');
    if (had != null) legend.querySelector(`[data-label="${CSS.escape(had)}"]`)?.focus({ preventScroll: true });
  };

  /* ---------- first show: slices draw in one after another ---------- */
  let played = false, io = null;
  const play = () => {
    if (played || ac.signal.aborted) return;
    played = true; io?.disconnect(); io = null;
    if (RM()) { S.forEach((s) => { s.rev.k = 1; }); draw(); countTotal(totalOf()); return; }
    const L = list(), each = Math.min(0.6, 1.6 / Math.max(1, L.length));
    L.forEach((s, k) => g.to(s.rev, { k: 1, duration: 0.42 + each * 0.6, delay: 0.1 + k * each, ease: 'power2.inOut', onUpdate: draw }));
    countTotal(0);
  };
  const finishIntro = () => {
    if (!played) { played = true; io?.disconnect(); io = null; }
    S.forEach((s) => { g.killTweensOf(s.rev); s.rev.k = 1; });
  };

  /* ---------- events ---------- */
  const byKeys = (t) => { try { return t.matches(':focus-visible'); } catch { return true; } };   // a mouse click focuses too: only lift for keyboard focus
  const sliceOf = (t) => { const p = t?.closest?.('.gk-dnt__slice'); return p ? S.find((s) => s.el === p && !s.leaving) || null : null; };
  on(svg, 'pointermove', (e) => { if (e.pointerType !== 'mouse') return; const s = sliceOf(e.target); if (s !== hov) { hov = s; paint(); } });
  on(svg, 'pointerleave', () => { if (hov) { hov = null; paint(); } });
  on(slicesG, 'click', (e) => { const s = sliceOf(e.target); if (s) { rove = s; pick(s === sel ? null : s); } });
  on(slicesG, 'focusin', (e) => { const s = sliceOf(e.target); if (s) { rove = s; foc = byKeys(e.target) ? s : null; paint(); } });
  on(slicesG, 'focusout', (e) => { if (!slicesG.contains(e.relatedTarget)) { foc = null; paint(); } });
  on(slicesG, 'keydown', (e) => {
    const L = list();
    if (!L.length) return;
    let i = L.indexOf(foc || rove);
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown') i = (i + 1) % L.length;
    else if (k === 'ArrowLeft' || k === 'ArrowUp') i = (i - 1 + L.length) % L.length;
    else if (k === 'Home') i = 0;
    else if (k === 'End') i = L.length - 1;
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); const s = L[Math.max(0, i)]; pick(s === sel ? null : s); return; }
    else if (k === 'Escape' && sel) { e.preventDefault(); pick(null); return; }
    else return;
    e.preventDefault();
    rove = L[i]; foc = rove; paint(); rove.el.focus({ preventScroll: true });
  });
  if (legend) {
    const keySlice = (t) => { const b = t?.closest?.('.gk-dnt__key'); return b ? list().find((s) => s.label === b.dataset.label) || null : null; };
    on(legend, 'pointerover', (e) => { if (e.pointerType !== 'mouse') return; const s = keySlice(e.target); if (s !== hov) { hov = s; paint(); } });
    on(legend, 'pointerleave', () => { if (hov) { hov = null; paint(); } });
    on(legend, 'focusin', (e) => { const s = keySlice(e.target); if (s && byKeys(e.target)) { foc = s; paint(); } });
    on(legend, 'focusout', (e) => { if (!legend.contains(e.relatedTarget)) { foc = null; paint(); } });
    on(legend, 'click', (e) => { const s = keySlice(e.target); if (s) pick(s === sel ? null : s); });
  }

  /* ---------- build ---------- */
  S = prep(o.data).map(make);
  S.forEach((s) => slicesG.append(s.el));
  aim();
  S.forEach((s) => { s.f0 = s.t0; s.f1 = s.t1; });
  rove = S[0] || null;
  paintLegend();
  describe();
  counting = true; cnt.v = 0;                    // the total shows 0 until the ring draws in (play() sets it)
  draw();
  paint();
  if (RM() || typeof IntersectionObserver !== 'function') play();
  else {
    io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) play(); }, { threshold: 0.3 });
    io.observe(root);
  }

  /* ---------- changes: slices morph from what is on screen to the new shares ---------- */
  const finish = () => {
    tween = null;
    S = S.filter((s) => { if (s.leaving) { g.killTweensOf([s.lift, s.rev]); s.el.remove(); return false; } return true; });
    S.forEach((s) => { s.f0 = s.t0; s.f1 = s.t1; });
    T.p = 1;
    draw();
  };
  const set = (data) => {
    const items = prep(data), was = played ? totalOf() : 0;
    const p = T.p;
    S.forEach((s) => { s.f0 = lerp(s.f0, s.t0, p); s.f1 = lerp(s.f1, s.t1, p); });
    tween?.kill(); tween = null;
    const animate = played && !RM();
    if (played) finishIntro();
    const old = S.slice(), used = new Set(), order = [];
    items.forEach((d) => {
      let s = old.find((x) => x.label === d.label && !used.has(x));
      if (s) { s.value = d.value; s.leaving = false; if (d.tone != null) { s.color = toColor(d.tone, 0); s.el.style.setProperty('--gk-c', s.color); } }
      else { s = make(d); s.isNew = true; if (played) s.rev.k = 1; }
      used.add(s); order.push(s);
    });
    old.forEach((s, k) => {                       // a slice that is gone shrinks where it was
      if (used.has(s)) return;
      s.leaving = true;
      let at = 0;
      for (let j = k - 1; j >= 0; j--) { const ix = order.indexOf(old[j]); if (ix >= 0) { at = ix + 1; break; } }
      order.splice(at, 0, s);
    });
    order.forEach((s, k) => { if (s.isNew) { const a = k ? order[k - 1].f1 : 0; s.f0 = s.f1 = a; delete s.isNew; } });
    S = order;
    S.forEach((s, k) => { if (slicesG.children[k] !== s.el) slicesG.insertBefore(s.el, slicesG.children[k] || null); });
    aim();
    if (hov?.leaving) hov = null;
    if (foc?.leaving) foc = null;
    if (sel?.leaving) { sel = null; o.onSelect?.(-1, null, api); }
    if (!rove || rove.leaving) rove = list()[0] || null;
    paintLegend();
    describe();
    if (!animate) finish();
    else { T.p = 0; tween = g.to(T, { p: 1, duration: 0.8, ease: 'power3.inOut', onUpdate: draw, onComplete: finish }); }
    paint();
    if (played) countTotal(counting ? cnt.v : was);
    return api;
  };

  const api = {
    root,
    get data() { return list().map((s) => ({ label: s.label, value: s.value, share: share(s) })); },
    get total() { return totalOf(); },
    get selected() { return sel ? list().indexOf(sel) : -1; },
    set,
    select(which) {
      const L = list();
      const s = typeof which === 'string' ? L.find((x) => x.label === which) : which == null || which < 0 ? null : L[which];
      pick(s || null, false);
      return api;
    },
    destroy() {
      ac.abort(); io?.disconnect(); io = null;
      tween?.kill();
      g.killTweensOf([T, cnt]);
      S.forEach((s) => g.killTweensOf([s.lift, s.rev]));
      g.killTweensOf(root.querySelectorAll('*'));
      el.innerHTML = '';
    },
  };
  return api;
};
