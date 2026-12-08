/* Usage bar: how much of a limit is used and by what, in one bar made of coloured parts (Photos, Documents,
   Video, Other…) with a legend under it (colour, name, amount) and a summary line: "2.4 GB of 15 GB used ·
   12.6 GB left". When it first shows, the parts grow in from the left one after another, like the bar is being
   filled. Pointing at (or tabbing to) a legend item lights up its part and dims the others; pointing at a part
   lights up its legend item. Near the limit (warnAt, 85% by default) the summary turns warm, and over the limit
   it turns red and says how much over. Amounts go through format(n), which writes bytes as KB / MB / GB by
   default, so the same bar works for anything countable ("ad credits", "listings", "minutes").
   set(parts) glides every part to its new size. The bar has a text name that lists the parts for screen readers;
   with reduced motion the parts just appear. */
import * as M from '@gecko-ui-kit/motion';
import { esc } from '../index.js';

const { g, RM, D, $$ } = M;
const KB = 1024, MB = KB * KB, GB = MB * KB, TB = GB * KB;
const COLORS = ['var(--gk-hue-indigo)', 'var(--gk-hue-teal)', 'var(--gk-hue-amber)', 'var(--gk-hue-rose)', 'var(--gk-hue-violet)', 'var(--gk-hue-sky)', 'var(--gk-hue-green)', 'var(--gk-hue-slate)'];

/** 2400000000 → "2.2 GB" (1024 steps; one decimal under 10) */
export const formatBytes = (b) => {
  b = Math.max(0, +b || 0);
  const one = (v, u) => `${v >= 10 ? Math.round(v) : Math.round(v * 10) / 10} ${u}`;
  return b < KB ? `${Math.round(b)} B` : b < MB ? one(b / KB, 'KB') : b < GB ? one(b / MB, 'MB') : b < TB ? one(b / GB, 'GB') : one(b / TB, 'TB');
};

const WORDS = {
  label: 'Usage',                                   // name of the bar for screen readers
  used: (used, total) => `${used} of ${total} used`,
  usedOnly: (used) => `${used} used`,               // when there is no total
  left: (n) => `${n} left`,
  over: (n) => `${n} over the limit`,
  full: 'Full',
  free: 'Free',                                     // the empty part, in the screen reader text
  part: (label, amount, pct) => `${label}: ${amount} (${pct}%)`,
};

/**
 * const u = usageBar(el, {
 *   parts: [{ id: 'photos', label: 'Photos', value: 1.2e9, color: '' }, …],   // the value; color: any CSS colour ('' = the kit's hues in turn)
 *   total: 15e9,          // the limit (0 / null = no limit: the bar is the sum of the parts)
 *   warnAt: 0.85,         // used / total at which the summary turns warm (over 1 turns red)
 *   format: formatBytes,  // n → text for every amount (default bytes → KB / MB / GB)
 *   title: '',            // optional heading above the bar, e.g. 'Storage'
 *   size: '',             // '' | 'sm' | 'lg' (bar thickness)
 *   legend: true,         // the list of parts under the bar
 *   summary: true,        // the "x of y used · z left" line
 *   percent: false,       // show each part's % in the legend too
 *   words: { label, used(used, total), usedOnly(used), left(n), over(n), full, free, part(label, amount, pct) },
 *   onSelect(part, api),  // a legend item was clicked (Enter / Space); without it the items only highlight
 * })
 * u.value (parts) · u.used · u.state ('ok' | 'warn' | 'over') · u.set(parts) · u.update(opts) · u.highlight(id | null) · u.el · u.destroy()
 */
export const usageBar = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { parts: opts.value || [], total: 0, warnAt: 0.85, format: formatBytes, title: '', size: '', legend: true, summary: true, percent: false, words: null, onSelect: null, ...opts };
  let W = { ...WORDS, ...o.words };
  let parts = [], hot = null, dead = false, shown = false, io = null;
  const fmt = (n) => (o.format || formatBytes)(n);
  const clean = (list) => (list || []).map((p, i) => ({ id: String(p.id ?? i), label: p.label ?? String(p.id ?? i), value: Math.max(0, +p.value || 0), color: p.color || '' }));
  const colorOf = (p, i) => p.color || COLORS[i % COLORS.length];

  el.innerHTML = '<div class="gk-usage"><div class="gk-usage__head"></div><div class="gk-usage__bar" role="img"></div><p class="gk-usage__sum" aria-live="polite"></p><ul class="gk-usage__legend"></ul></div>';
  const root = el.firstElementChild;
  const head = root.querySelector('.gk-usage__head'), bar = root.querySelector('.gk-usage__bar');
  const sum = root.querySelector('.gk-usage__sum'), legend = root.querySelector('.gk-usage__legend');

  const totals = () => {
    const used = parts.reduce((s, p) => s + p.value, 0);
    const cap = +o.total > 0 ? +o.total : 0;
    const scale = Math.max(used, cap) || 1;     // over the limit: the parts share the whole bar
    return { used, cap, scale };
  };
  const stateOf = ({ used, cap }) => (!cap ? 'ok' : used > cap ? 'over' : used / cap >= o.warnAt ? 'warn' : 'ok');
  /** where each part starts and how wide it is, in % of the bar */
  const layout = () => {
    const { scale } = totals();
    let x = 0;
    return parts.map((p) => { const w = (p.value / scale) * 100; const r = { left: x, width: w }; x += w; return r; });
  };

  const segOf = (id) => bar.querySelector(`[data-id="${CSS.escape(id)}"]`);
  const itemOf = (id) => legend.querySelector(`[data-id="${CSS.escape(id)}"]`);
  const highlight = (id) => {
    hot = id && parts.some((p) => p.id === id) ? id : null;
    root.classList.toggle('gk-is-hot', !!hot);
    $$('.gk-usage__seg', bar).forEach((s) => s.classList.toggle('gk-is-on', s.dataset.id === hot));
    $$('.gk-usage__item', legend).forEach((b) => b.classList.toggle('gk-is-on', b.dataset.id === hot));
    return api;
  };

  const drawSummary = (animate) => {
    const t = totals(), st = stateOf(t);
    root.classList.remove('gk-is-warn', 'gk-is-over');
    if (st !== 'ok') root.classList.add(`gk-is-${st}`);
    bar.classList.toggle('gk-is-full', !!t.cap && t.used >= t.cap);
    if (!o.summary) { sum.hidden = true; return; }
    sum.hidden = false;
    const main = t.cap ? W.used(fmt(t.used), fmt(t.cap)) : W.usedOnly(fmt(t.used));
    const tail = !t.cap ? '' : t.used > t.cap ? W.over(fmt(t.used - t.cap)) : t.used === t.cap ? W.full : W.left(fmt(t.cap - t.used));
    const html = `<span class="gk-usage__main">${esc(main)}</span>${tail ? `<span class="gk-usage__dot" aria-hidden="true">·</span><span class="gk-usage__tail">${esc(tail)}</span>` : ''}`;
    if (sum.innerHTML !== html) {
      sum.innerHTML = html;
      if (animate && !RM()) g.fromTo(sum.children, { opacity: 0.35, y: 3 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', stagger: 0.04, clearProps: 'transform,opacity' });
    }
  };
  const barName = () => {
    const t = totals();
    const pct = (v) => Math.round((v / (t.cap || t.scale || 1)) * 100);
    const list = parts.map((p) => W.part(p.label, fmt(p.value), pct(p.value)));
    if (t.cap && t.cap > t.used) list.push(W.part(W.free, fmt(t.cap - t.used), pct(t.cap - t.used)));
    const main = t.cap ? W.used(fmt(t.used), fmt(t.cap)) : W.usedOnly(fmt(t.used));
    bar.setAttribute('aria-label', `${W.label}: ${main}. ${list.join(', ')}`);
  };
  const drawLegend = () => {
    if (!o.legend) { legend.hidden = true; legend.innerHTML = ''; return; }
    legend.hidden = false;
    const t = totals();
    const tag = o.onSelect ? 'button' : 'span';
    legend.innerHTML = parts.map((p, i) => `<li><${tag} ${tag === 'button' ? 'type="button" ' : 'tabindex="0" '}class="gk-usage__item" data-id="${esc(p.id)}" style="--gk-usage-c:${esc(colorOf(p, i))}">`
      + `<i class="gk-usage__sw" aria-hidden="true"></i><span class="gk-usage__name">${esc(p.label)}</span>`
      + `<span class="gk-usage__amt">${esc(fmt(p.value))}${o.percent ? ` <small>${Math.round((p.value / (t.cap || t.scale || 1)) * 100)}%</small>` : ''}</span></${tag}></li>`).join('');
    if (hot) highlight(hot);
  };
  /** make the segments match `parts` (add / remove / recolour), then move them to their places */
  const drawBar = (mode) => {   // mode: 'none' (no motion) | 'grow' (first show: one after another) | 'glide'
    const pos = layout();
    const keep = new Set(parts.map((p) => p.id));
    $$('.gk-usage__seg', bar).forEach((s) => {
      if (keep.has(s.dataset.id)) return;
      g.killTweensOf(s);
      if (mode === 'none' || RM()) s.remove();
      else { s.classList.add('gk-is-going'); g.to(s, { width: '0%', duration: 0.35, ease: 'power2.inOut', onComplete: () => s.remove() }); }
    });
    parts.forEach((p, i) => {
      let s = segOf(p.id);
      const fresh = !s;
      if (fresh) {
        s = document.createElement('span');
        s.className = 'gk-usage__seg'; s.dataset.id = p.id;
        s.style.left = `${pos[i].left}%`; s.style.width = '0%';
        bar.append(s);
      }
      s.style.setProperty('--gk-usage-c', colorOf(p, i));
      s.style.order = i;
      g.killTweensOf(s);
      // opacity stays with the CSS (dimming while another part is lit), so it is never set inline here
      const to = { left: `${pos[i].left}%`, width: `${pos[i].width}%` };
      if (mode === 'none' || RM()) g.set(s, to);
      else if (mode === 'grow') {
        // one after another, each part taking time in step with its size, so it reads as one fill
        const before = pos.slice(0, i).reduce((a, r) => a + r.width, 0) / 100;
        g.set(s, { left: to.left, width: '0%' });
        g.to(s, { width: to.width, duration: D(Math.max(0.12, (pos[i].width / 100) * 0.9)), delay: D(0.1 + before * 0.9 + i * 0.04), ease: i === parts.length - 1 ? 'power3.out' : 'none' });
      } else {
        g.to(s, { ...to, duration: D(0.6), ease: 'expo.out' });
      }
    });
    // the last part with a size gets no separator on its right
    const shownSegs = parts.filter((p) => p.value > 0);
    $$('.gk-usage__seg', bar).forEach((s) => s.classList.toggle('gk-is-last', s.dataset.id === shownSegs[shownSegs.length - 1]?.id));
  };
  const drawHead = () => {
    head.hidden = !o.title;
    head.innerHTML = o.title ? `<b class="gk-usage__title">${esc(o.title)}</b>` : '';
  };
  const drawAll = (mode) => {
    root.className = `gk-usage${o.size ? ` gk-usage--${esc(o.size)}` : ''}${hot ? ' gk-is-hot' : ''}`;
    drawHead(); drawBar(mode); drawLegend(); drawSummary(mode === 'glide'); barName();
  };

  /* pointing / focus: legend ↔ bar */
  const onOver = (e) => {
    const t = e.target.closest?.('.gk-usage__item, .gk-usage__seg');
    if (t && root.contains(t)) highlight(t.dataset.id);
  };
  const onOut = (e) => {
    const from = e.target.closest?.('.gk-usage__item, .gk-usage__seg');
    const to = e.relatedTarget?.closest?.('.gk-usage__item, .gk-usage__seg');
    if (from && (!to || !root.contains(to)) && !root.contains(document.activeElement?.closest?.('.gk-usage__item'))) highlight(null);
  };
  const onFocus = (e) => { const t = e.target.closest?.('.gk-usage__item'); if (t) highlight(t.dataset.id); };
  const onBlur = (e) => { if (!e.relatedTarget?.closest?.('.gk-usage__item') || !root.contains(e.relatedTarget)) highlight(null); };
  const onClick = (e) => {
    const t = e.target.closest?.('button.gk-usage__item');
    if (!t || !o.onSelect) return;
    const p = parts.find((x) => x.id === t.dataset.id);
    M.pop(t.querySelector('.gk-usage__sw'));
    if (p) o.onSelect({ ...p }, api);
  };
  root.addEventListener('pointerover', onOver);
  root.addEventListener('pointerout', onOut);
  root.addEventListener('focusin', onFocus);
  root.addEventListener('focusout', onBlur);
  root.addEventListener('click', onClick);

  const api = {
    el: root,
    get value() { return parts.map((p) => ({ ...p })); },
    get used() { return totals().used; },
    get state() { return stateOf(totals()); },
    set(list) {
      parts = clean(list);
      drawAll(shown ? 'glide' : 'none');
      return api;
    },
    update(next = {}) {
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words };
      if (next.parts || next.value) parts = clean(next.parts || next.value);
      drawAll(shown ? 'glide' : 'none');
      return api;
    },
    highlight,
    destroy() {
      dead = true; io?.disconnect();
      $$('.gk-usage__seg, .gk-usage__sum > *, .gk-usage__sw', root).forEach((x) => g.killTweensOf(x));
      root.removeEventListener('pointerover', onOver); root.removeEventListener('pointerout', onOut);
      root.removeEventListener('focusin', onFocus); root.removeEventListener('focusout', onBlur); root.removeEventListener('click', onClick);
      el.innerHTML = '';
    },
  };

  parts = clean(o.parts);
  drawAll('none');
  // grow in the first time the bar is on screen
  if (!RM() && typeof IntersectionObserver !== 'undefined') {
    $$('.gk-usage__seg', bar).forEach((s) => g.set(s, { width: '0%' }));
    io = new IntersectionObserver((es) => {
      if (dead || !es.some((x) => x.isIntersecting)) return;
      io.disconnect(); io = null; shown = true;
      drawBar('grow');
    }, { threshold: 0.3 });
    io.observe(bar);
  } else shown = true;
  return api;
};
