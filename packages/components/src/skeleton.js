/* Skeleton: grey placeholder blocks in the shape of what is loading (a list, cards, text, a table,
   or your own markup), with a soft light that sweeps across all of them together.
   reveal(content) is the signature motion: the placeholders fade row by row while the real rows
   rise into their place with a stagger, and the box grows or shrinks from the skeleton's height to
   the real height, so nothing below it jumps. loading(true) puts the placeholders back over the
   content at the same height. With reduced motion the sweep stops and everything swaps at once. */
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { esc } from './core.js';
import { clamp, takeOver, own } from './util.js';

const WORDS = localized('skeleton', { loading: 'Loading…', loaded: 'Loaded' });
const LOOKS = ['list', 'card', 'text', 'table', 'custom'];
const REPLACED = /^(IMG|VIDEO|CANVAS|SVG|INPUT|TEXTAREA|SELECT|BUTTON|IFRAME|PICTURE|OBJECT)$/i;
const W1 = [46, 38, 54, 42, 58, 35, 50];   // first (title) line widths, %
const W2 = [84, 68, 76, 90, 62, 80, 72];   // other lines
const int = (v, a, b, d) => { v = Math.round(+v); return Number.isFinite(v) ? clamp(v, a, b) : d; };
const bar = (kind, w) => `<span class="gk-sk__b gk-sk__b--${kind}"${w ? `${styleAttr(`--gk-w:${w}%`)}` : ''}></span>`;
/** n lines; the first one is the stronger "title" line. */
const lines = (n, i) => { let s = ''; for (let k = 0; k < n; k++) s += k === 0 ? bar('line gk-sk__b--strong', W1[(i + k) % 7]) : bar('line', W2[(i * 3 + k) % 7]); return s; };
/** n lines of running text; the last one is shorter. */
const para = (n, i) => { let s = ''; for (let k = 0; k < n; k++) s += bar('line', k === n - 1 ? 52 + ((i * 13) % 28) : 92 + (((i + k) * 3) % 8)); return s; };

/** The placeholder blocks for one look (inside .gk-sk__ph). */
const phInner = (look, o = {}) => {
  const rows = int(o.rows ?? 3, 1, 60, 3), n = int(o.lines ?? 2, 1, 12, 2), av = o.avatar !== false, media = o.media ?? look === 'card';
  let s = '';
  if (look === 'card') {
    for (let i = 0; i < rows; i++) {
      s += `<div class="gk-sk__item gk-sk__card">${media ? bar('media') : ''}<span class="gk-sk__lines">${lines(n + 1, i)}</span>`
        + `${av ? `<span class="gk-sk__by">${bar('circle gk-sk__b--sm')}${bar('line', 34 + ((i * 9) % 22))}</span>` : ''}</div>`;
    }
    return `<div class="gk-sk__cards">${s}</div>`;
  }
  if (look === 'table') {
    const cols = int(o.cols ?? 4, 2, 8, 4), tpl = `grid-template-columns:minmax(0,1.7fr) repeat(${cols - 1},minmax(0,1fr))`;
    for (let r = -1; r < rows; r++) {
      let cs = '';
      for (let c = 0; c < cols; c++) {
        cs += r < 0 ? `<span class="gk-sk__cell">${bar('line gk-sk__b--head', c ? 44 : 30)}</span>`
          : `<span class="gk-sk__cell">${c === 0 && av ? bar('circle gk-sk__b--sm') : ''}${bar(c ? 'line' : 'line gk-sk__b--strong', c ? W2[(r + c) % 7] - 18 : W1[r % 7] + 22)}</span>`;
      }
      s += `<div class="gk-sk__item gk-sk__tr${r < 0 ? ' gk-sk__tr--head' : ''}"${styleAttr(`${tpl}`)}>${cs}</div>`;
    }
    return `<div class="gk-sk__table">${s}</div>`;
  }
  if (look === 'text') {
    s += `<div class="gk-sk__item gk-sk__head">${av ? `<span class="gk-sk__by">${bar('circle')}<span class="gk-sk__lines">${bar('line gk-sk__b--strong', 34)}${bar('line', 22)}</span></span>` : ''}`
      + `${media ? bar('media') : ''}${bar('title', 64)}</div>`;
    for (let i = 0; i < rows; i++) s += `<div class="gk-sk__item gk-sk__para">${para(n, i)}</div>`;
    return s;
  }
  for (let i = 0; i < rows; i++) {
    s += `<div class="gk-sk__item gk-sk__row">${media ? bar('thumb') : ''}${av ? bar('circle') : ''}<span class="gk-sk__lines">${lines(n, i)}</span>${bar('pill')}</div>`;
  }
  return s;
};
const statusText = (W, label, on) => { const t = on ? W.loading : W.loaded; return t && label ? `${label}: ${t}` : t || ''; };

/**
 * skeletonHtml('list' | 'card' | 'text' | 'table', { rows, avatar, media, lines, cols, shimmer, label, words })
 * → the same placeholder markup as a string, for pages that render their own HTML.
 * Swap it for the real content yourself (or call skeleton() on the element to get reveal()).
 */
export const skeletonHtml = (look = 'list', opts = {}) => {
  look = LOOKS.includes(look) && look !== 'custom' ? look : 'list';
  const W = { ...WORDS, ...opts.words };
  return `<div class="gk-sk gk-sk--${look}${opts.shimmer === false ? ' gk-sk--still' : ''}" aria-busy="true">`
    + `<div class="gk-sk__ph" aria-hidden="true">${phInner(look, opts)}</div>`
    + `<span class="gk-sk__sr" role="status">${esc(statusText(W, opts.label, true))}</span></div>`;
};

/**
 * const sk = skeleton(el, {
 *   look: 'list' | 'card' | 'text' | 'table' | 'custom',
 *          // custom: every element inside el with data-sk becomes a grey block of its own size
 *          // (one bar per line for plain text; data-sk="box" / "circle" to force a shape)
 *   rows: 3,                  // list rows, cards, paragraphs or table rows
 *   avatar: true,             // a round avatar in each row (and a byline on cards / text)
 *   media: false,             // a picture block (true by default for look: 'card')
 *   lines: 2,                 // text lines per row / card / paragraph
 *   cols: 4,                  // table columns
 *   shimmer: true,            // the light that sweeps across the blocks
 *   label: 'Team',            // added to what screen readers hear: “Team: Loading…”
 *   words: { loading, loaded },
 * })
 * sk.reveal(html | Node | (box) => …, { stagger: true }) → Promise   placeholders → real content
 * sk.loading(true) → Promise   placeholders over the content again, same height (false = reveal())
 * sk.busy · sk.content (the element that holds the real content) · sk.el · sk.destroy({ keep })
 */
export const skeleton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  el.__gkPiece?.destroy?.({ keep: true });   // a skeleton already here: unwrap its content first, so it is wrapped again (not lost)
  takeOver(el);
  const o = { look: 'list', rows: 3, avatar: true, media: null, lines: 2, cols: 4, shimmer: true, label: '', words: null, ...opts };
  const look = LOOKS.includes(o.look) ? o.look : 'list', custom = look === 'custom';
  const W = { ...WORDS, ...o.words };
  let busy = false, timer = 0, ro = null, tl = null;

  const frag = document.createDocumentFragment();
  frag.append(...el.childNodes);
  el.innerHTML = `<div class="gk-sk gk-sk--${look}"><div class="gk-sk__real"></div><div class="gk-sk__ph" aria-hidden="true"></div><span class="gk-sk__sr" role="status"></span></div>`;
  const root = el.firstElementChild, real = root.firstElementChild, ph = real.nextElementSibling, sr = root.lastElementChild;
  real.append(frag);

  const still = () => root.classList.toggle('gk-sk--still', !o.shimmer || RM());
  const say = (t) => { clearTimeout(timer); sr.textContent = ''; if (t) timer = setTimeout(() => { sr.textContent = t; }, 80); };
  const mark = (on) => { busy = on; el.setAttribute('aria-busy', String(on)); real.inert = on; say(statusText(W, o.label, on)); };
  const put = (c) => {
    if (typeof c === 'function') { real.replaceChildren(); const r = c(real); if (typeof r === 'string') real.innerHTML = r; else if (r?.nodeType) real.append(r); }
    else if (c?.nodeType) real.replaceChildren(c);
    else real.innerHTML = String(c);
  };
  /** What rises in: the rows of the content (looks through one lone wrapper, e.g. a <ul> or a grid). */
  const itemsOf = (box) => {
    let n = box;
    for (let d = 0; d < 4; d++) {
      if (n.tagName === 'TABLE') return [...n.rows];
      const k = [...n.children].filter((c) => c.getClientRects().length);
      if (k.length === 1 && k[0].children.length) { n = k[0]; continue; }
      return k.length ? k : [box];
    }
    return [n];
  };
  const shapes = () => $$('[data-sk]', real).filter((n) => n.getClientRects().length);

  /* ---------- drawing the placeholders ---------- */
  const render = (minH = 0) => {
    ph.innerHTML = phInner(look, o);
    if (!minH || look === 'card') return;
    // over existing content: add rows until the placeholders fill the height that is kept
    const it = ph.querySelectorAll('.gk-sk__item'), k = it.length;
    if (k < 2) return;
    const a = it[k - 2], b = it[k - 1], per = b.offsetTop - a.offsetTop, bottom = b.offsetTop + b.offsetHeight;
    const extra = per > 0 ? Math.ceil((minH - bottom) / per) : 0;
    if (extra > 0) ph.innerHTML = phInner(look, { ...o, rows: Math.min(60, int(o.rows, 1, 60, 3) + extra) });
  };
  const drawCustom = () => {
    const R = root.getBoundingClientRect(), out = [];
    const add = (x, y, w, h, r) => { if (w >= 1 && h >= 1) out.push(`<span class="gk-sk__b gk-sk__item"${styleAttr(`left:${(x - R.left).toFixed(1)}px;top:${(y - R.top).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${r}`)}></span>`); };
    shapes().forEach((n) => {
      const cs = getComputedStyle(n), kind = n.dataset.sk;
      if (kind !== 'box' && kind !== 'circle' && !n.children.length && n.textContent.trim() && !REPLACED.test(n.tagName)) {
        // plain text: one rounded bar per line, as long as the line
        const rg = document.createRange(), rows = [];
        rg.selectNodeContents(n);
        [...rg.getClientRects()].forEach((r) => {
          if (r.width < 1) return;
          const row = rows.find((x) => Math.abs(x.top - r.top) < r.height / 2);
          if (row) { row.l = Math.min(row.l, r.left); row.r = Math.max(row.r, r.right); } else rows.push({ top: r.top, h: r.height, l: r.left, r: r.right });
        });
        rows.forEach((x) => { const h = Math.max(8, Math.round(x.h * 0.62)); add(x.l, x.top + (x.h - h) / 2, x.r - x.l, h, '6px'); });
      } else {
        const r = n.getBoundingClientRect();
        add(r.left, r.top, r.width, r.height, kind === 'circle' ? '50%' : parseFloat(cs.borderTopLeftRadius) ? cs.borderRadius : '8px');
      }
    });
    ph.innerHTML = out.join('');
  };

  /* ---------- transitions ---------- */
  /** A new call first finishes the one still running (jumps it to its end). */
  const stop = () => { for (let i = 0; tl && i < 4; i++) { const t = tl; t.progress(1); if (tl === t) tl = null; } };

  const reveal = (content, { stagger = true } = {}) => new Promise((resolve) => {
    stop();
    const has = content != null;
    const go = () => {
      const h0 = root.offsetHeight, fromPh = !ph.hidden;
      if (has) put(content);
      g.set(real, { clearProps: 'opacity,visibility' });
      if (fromPh) ph.classList.add('gk-is-over');
      root.classList.remove('gk-is-loading');
      real.hidden = false;
      root.style.height = '';
      const h1 = root.offsetHeight;
      if (busy) mark(false);
      const finish = () => {
        tl = null;
        ph.hidden = true; ph.classList.remove('gk-is-over');
        if (custom) ph.innerHTML = '';
        g.set([root, ph], { clearProps: 'height,opacity' });
        root.classList.remove('gk-is-moving');
        resolve();
      };
      if (RM()) { finish(); return; }
      let targets = custom && !has ? shapes() : stagger ? itemsOf(real) : [real];
      if (!targets.length) targets = [real];
      const phItems = stagger ? [...ph.querySelectorAll('.gk-sk__item')] : [ph];
      const each = Math.min(0.07, 0.55 / targets.length), st = (i) => Math.min(i, 12) * each;
      root.classList.add('gk-is-moving');
      tl = g.timeline({ onComplete: finish });
      if (Math.abs(h1 - h0) > 1) tl.fromTo(root, { height: h0 }, { height: h1, duration: 0.55, ease: 'power3.inOut' }, 0);
      if (fromPh && phItems.length) tl.to(phItems, { opacity: 0, duration: 0.3, ease: 'power1.out', stagger: st }, 0);
      tl.fromTo(targets, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: st, clearProps: 'opacity,transform' }, 0.08);
    };
    // swapping content that is already showing: the old content fades out first
    if (!busy && has && ph.hidden && real.childNodes.length && !RM()) tl = g.to(real, { opacity: 0, duration: 0.15, ease: 'power1.in', onComplete: () => { tl = null; go(); } });
    else go();
  });

  const loading = (on = true) => {
    if (!on) return reveal();
    return new Promise((resolve) => {
      stop();
      if (busy) { resolve(); return; }
      mark(true); still();
      if (custom) {
        drawCustom(); ph.hidden = false;
        const els = shapes();
        const end = () => { tl = null; root.classList.add('gk-is-loading'); g.set(els, { clearProps: 'opacity' }); resolve(); };
        if (RM() || !els.length) { end(); return; }
        tl = g.timeline({ onComplete: end });
        tl.to(els, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0)
          .fromTo(ph, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out', clearProps: 'opacity' }, 0);
        return;
      }
      const h = root.offsetHeight;
      if (!real.childNodes.length || h < 24) {   // nothing to cover: back to the first look
        real.hidden = true; ph.classList.remove('gk-is-over'); ph.hidden = false; render(); resolve(); return;
      }
      root.style.height = `${h}px`;              // keep the height while the placeholders show
      ph.classList.add('gk-is-over'); ph.hidden = false; render(h);
      const end = () => { tl = null; g.set(real, { visibility: 'hidden', clearProps: 'opacity' }); resolve(); };
      if (RM()) { end(); return; }
      tl = g.timeline({ onComplete: end });
      tl.to(real, { opacity: 0, duration: 0.22, ease: 'power1.out' }, 0)
        .fromTo(ph, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power1.out', clearProps: 'opacity' }, 0.05);
    });
  };

  /* ---------- first look ---------- */
  still();
  if (custom) {
    root.classList.add('gk-is-loading'); ph.hidden = false; drawCustom();
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(() => { if (busy) drawCustom(); }); ro.observe(root); }
  } else { real.hidden = true; render(); }
  mark(true);

  const api = {
    root, el: root,
    content: real,
    get busy() { return busy; },
    reveal,
    loading,
    /** keep: true leaves the real content in el (without the skeleton wrapper). */
    destroy({ keep = false } = {}) {
      stop(); ro?.disconnect(); clearTimeout(timer);
      g.killTweensOf([root, real, ph, ...real.children, ...ph.querySelectorAll('.gk-sk__item')]);
      el.removeAttribute('aria-busy');
      if (keep) { real.inert = false; g.set(real, { clearProps: 'opacity,visibility' }); const f = document.createDocumentFragment(); f.append(...real.childNodes); el.replaceChildren(f); }
      else el.innerHTML = '';
    },
  };
  return own(el, api);
};
