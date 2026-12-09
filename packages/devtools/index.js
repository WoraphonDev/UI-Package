/* @gecko-ui-kit/devtools: a "Gecko" panel for while you build, never for visitors.

   import { devtools } from '@gecko-ui-kit/devtools';
   if (import.meta.env.DEV) devtools();      // a small "Gecko" button in the corner opens the panel

   The panel shows:
   - Pieces: every piece hydrate() knows on the page (<Carousel>, island('rating', …)) with its options and whether
     it is built, waiting (when visible / idle) or not built; and how many of each component the page draws.
     Point at a row to outline it on the page, click to scroll to it (and log it in the console).
   - Checks: accessibility problems, worked out from the page as it is now: a button, link or switch with no name, a
     photo with no alt, a field with no label, text too faint on its background (WCAG AA: 4.5:1, 3:1 for big text).
   - Motion: motion off (as with reduced motion), slow motion, light / dark, and whether strict CSP mode is on.
   scan() gives the same findings as data (for a test or a script). In Astro the integration adds the panel to Astro's
   dev toolbar by itself. Its styles go in through CSSOM (adoptedStyleSheets), so it works under a strict CSP too. */
import { reduceMotion, speed, isStrictCsp } from '@gecko-ui-kit/motion';

/* ── scan: what is on the page ───────────────────────────────────────────────────────────── */

const NAMED = 'button, a[href], [role="button"], [role="link"], [role="switch"], [role="checkbox"], [role="radio"], [role="tab"], [role="menuitem"], [role="option"], [role="slider"]';
const FIELDS = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), select, textarea';
const skip = (el) => !!el.closest?.('[data-gk-devtools], [aria-hidden="true"], [hidden], template');
/** Not shown now (display: none on it or a parent, a closed <details>…). */
const hiddenNow = (el) => {
  if (el.checkVisibility) return !el.checkVisibility();
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) if (getComputedStyle(n).display === 'none') return true;
  return false;
};

/** The name a screen reader would read, roughly (aria-labelledby, aria-label, alt, text, title). */
export function nameOf(el) {
  const by = el.getAttribute('aria-labelledby');
  if (by) return by.split(/\s+/).map((id) => el.ownerDocument.getElementById(id)?.textContent || '').join(' ').trim();
  const label = el.getAttribute('aria-label')?.trim();
  if (label) return label;
  if (el.matches(FIELDS)) {
    const own = el.id && el.ownerDocument.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    return (own?.textContent || el.closest('label')?.textContent || el.getAttribute('title') || '').trim();
  }
  const text = [...el.childNodes].map((n) => (n.nodeType === 3 ? n.textContent
    : n.nodeType === 1 && n.getAttribute('aria-hidden') !== 'true' ? (n.matches('img') ? n.getAttribute('alt') || '' : nameOf(n) || n.textContent) : '')).join(' ');
  return (text.replace(/\s+/g, ' ').trim() || el.getAttribute('title') || el.querySelector?.('svg title')?.textContent || '').trim();
}

/** 'rgb(…)', 'rgba(…)' or 'color(srgb …)' → [r, g, b, a] (0–255, a 0–1), or null for a colour it cannot read. */
export function parseColor(c) {
  let m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(c || '');
  if (m) return [+m[1], +m[2], +m[3], m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
  m = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/.exec(c || '');
  if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
  return null;
}
const over = (top, under) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1); };
const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
/** The WCAG contrast ratio of two colours [r, g, b] (1 to 21). */
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** A box cut by its clip-path: inset(t r b l …) in px (how motion's indicator() draws a pill over one item) shrinks it;
    another clip-path shape cannot be read, so null. */
function cut(r, clip) {
  if (!clip || clip === 'none') return r;
  const m = /^inset\(([^)]*?)(?:\s+round\b[^)]*)?\)$/.exec(clip.trim());
  if (!m) return null;
  const v = m[1].trim().split(/\s+/).map((x) => (/^-?[\d.]+px$|^0$/.test(x) ? parseFloat(x) : NaN));
  if (!v.length || v.length > 4 || v.some(Number.isNaN)) return null;
  const [t, rr = t, b = t, l = rr] = v;
  return { left: r.left + l, right: r.right - rr, top: r.top + t, bottom: r.bottom - b };
}

/** A shape painted under the text but outside its parents: an earlier sibling (of the text or of one of its parents)
    that is positioned, has no text of its own and covers the point, like the sidebar's sliding pill. Its colour, or null. */
function underlay(parent, child, x, y) {
  for (const c of parent.children) {
    if (c === child) return null;               // later siblings paint over the text, not under it
    const s = getComputedStyle(c);
    if ((s.position !== 'absolute' && s.position !== 'fixed') || s.display === 'none' || s.visibility === 'hidden' || c.textContent.trim()) continue;
    const bg = parseColor(s.backgroundColor), o = +s.opacity;
    if (!bg || !(bg[3] * o > 0) || s.backgroundImage !== 'none') continue;
    const r = cut(c.getBoundingClientRect(), s.clipPath);
    if (r && r.right > r.left && r.bottom > r.top && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return [bg[0], bg[1], bg[2], bg[3] * o];
  }
  return null;
}

/** The colour behind an element: its own and its parents' backgrounds, and shapes slid under it, laid over each other;
    null over a picture. */
function backdrop(el) {
  const layers = [];
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let n = el, child = null; n && n.nodeType === 1; child = n, n = n.parentElement) {
    if (child) { const u = underlay(n, child, x, y); if (u) { layers.push(u); if (u[3] >= 1) break; } }
    const s = getComputedStyle(n);
    if (s.backgroundImage && s.backgroundImage !== 'none') return null;
    const c = parseColor(s.backgroundColor);
    if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
  }
  let base = [255, 255, 255, 1];
  for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
  return base;
}

/** The pieces hydrate() knows (data-gk), in page order. */
function islandsIn(root) {
  return [...root.querySelectorAll('[data-gk]')].filter((el) => !skip(el)).map((el) => {
    let options = {}, bad = '';
    try { options = el.dataset.gkOpts ? JSON.parse(el.dataset.gkOpts) : {}; } catch (e) { bad = e.message; }
    const state = el.hasAttribute('data-gk-ready') ? 'built' : el.__gkHydrated ? 'loading' : (el.dataset.gkWhen || '').trim() ? 'waiting' : 'not built';
    return { el, name: el.dataset.gk, id: el.dataset.gkId || '', when: el.dataset.gkWhen || 'load', options, state, ...(bad ? { error: `options are not JSON: ${bad}` } : {}) };
  });
}

/** How many of each component the page draws: gk-btn → 'btn', gk-card → 'card' (not their parts or states). */
function componentsIn(root) {
  const count = new Map();
  for (const el of root.querySelectorAll('[class*="gk-"]')) {
    if (skip(el)) continue;
    for (const c of el.classList) {
      if (!c.startsWith('gk-') || c.includes('__') || c.includes('--') || c.startsWith('gk-is-') || c.startsWith('gk-has-')) continue;
      count.set(c.slice(3), (count.get(c.slice(3)) || 0) + 1);
    }
  }
  return [...count].map(([name, n]) => ({ name, count: n })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Accessibility problems on the page as it is now. Each: { el, kind, message }. */
function checksIn(root, { contrast: checkContrast = true, max = 200 } = {}) {
  const out = [];
  const add = (el, kind, message) => { if (out.length < max) out.push({ el, kind, message }); };
  for (const el of root.querySelectorAll(NAMED)) {
    if (skip(el) || el.disabled || hiddenNow(el)) continue;
    if (!nameOf(el)) add(el, 'name', `${el.getAttribute('role') || el.tagName.toLowerCase()} with no name: add text or aria-label`);
  }
  for (const el of root.querySelectorAll('img:not([alt])')) if (!skip(el)) add(el, 'alt', 'photo with no alt: describe it, or alt="" if it only decorates');
  for (const el of root.querySelectorAll(FIELDS)) {
    if (skip(el) || el.disabled || hiddenNow(el)) continue;
    if (!nameOf(el)) add(el, 'label', `${el.tagName.toLowerCase()}${el.type ? `[type=${el.type}]` : ''} with no label${el.placeholder ? ' (a placeholder is not one)' : ''}`);
  }
  if (checkContrast) {
    const walker = (root.ownerDocument || root).createTreeWalker(root, 4 /* text */);
    const seen = new Set();
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const el = t.parentElement;
      if (!el || seen.has(el) || !t.textContent.trim() || skip(el)) continue;
      seen.add(el);
      if (hiddenNow(el)) continue;
      const s = getComputedStyle(el);
      if (s.visibility === 'hidden' || +s.opacity === 0) continue;
      const fg = parseColor(s.color), bg = backdrop(el);
      if (!fg || !bg) continue;
      const ratio = contrast(over(fg, bg), bg);
      const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
      const need = big ? 3 : 4.5;
      if (ratio < need) add(el, 'contrast', `text contrast ${ratio.toFixed(2)}:1, needs ${need}:1 ("${t.textContent.trim().slice(0, 40)}")`);
    }
  }
  return out;
}

/** scan(root = document, { contrast: true }) → { islands, components, issues, strictCsp }: what the panel shows. */
export function scan(root = document, opts = {}) {
  const r = root.body && root.nodeType === 9 ? root.body : root;
  return { islands: islandsIn(r), components: componentsIn(r), issues: checksIn(r, opts), strictCsp: isStrictCsp() };
}

/* ── the panel ───────────────────────────────────────────────────────────────────────────── */

const CSS_TEXT = `
:host { all: initial; }
* { box-sizing: border-box; }
.dt { font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; color: #e8e8ee; }
.fab { position: fixed; z-index: 2147483646; left: 14px; bottom: 14px; display: flex; align-items: center; gap: 6px;
  padding: 7px 12px; border: 0; border-radius: 999px; background: #17171c; color: #e8e8ee; font: inherit; font-weight: 600;
  box-shadow: 0 6px 24px rgba(0,0,0,.3); cursor: pointer; }
.fab b { min-width: 18px; padding: 0 5px; border-radius: 9px; background: #e5484d; color: #fff; font-size: 11px; }
.fab b.ok { background: #30a46c; }
.box { position: fixed; z-index: 2147483646; left: 14px; bottom: 60px; width: min(440px, calc(100vw - 28px));
  max-height: min(70vh, 620px); display: flex; flex-direction: column; border-radius: 14px; background: #17171c;
  box-shadow: 0 18px 60px rgba(0,0,0,.4); overflow: hidden; }
.box.inline { position: static; width: 100%; max-height: 60vh; box-shadow: none; }
.box[hidden] { display: none; }
.tabs { display: flex; gap: 2px; padding: 8px; border-bottom: 1px solid #2a2a33; }
.tabs button { flex: 1; padding: 6px; border: 0; border-radius: 8px; background: none; color: #a0a0ad; font: inherit; cursor: pointer; }
.tabs button[aria-selected="true"] { background: #2a2a33; color: #fff; }
.body { overflow: auto; padding: 8px 10px 12px; }
.row { display: block; width: 100%; padding: 7px 8px; border: 0; border-radius: 8px; background: none; color: inherit;
  font: inherit; text-align: left; cursor: pointer; }
.row:hover, .row:focus-visible { background: #24242c; outline: none; }
.row small { display: block; color: #9a9aa8; word-break: break-word; }
.st { float: right; font-size: 11px; padding: 1px 6px; border-radius: 6px; background: #2a2a33; }
.st.built { color: #3dd68c; } .st.waiting, .st.loading { color: #f5d90a; } .st.not { color: #ff6369; }
.k { color: #ff6369; font-weight: 600; margin-right: 6px; }
h4 { margin: 10px 8px 4px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #9a9aa8; }
.chips { display: flex; flex-wrap: wrap; gap: 4px; padding: 0 8px; }
.chips span { padding: 2px 7px; border-radius: 6px; background: #24242c; font-size: 12px; }
.ctl { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px; }
.ctl button, .ctl select { padding: 5px 10px; border: 1px solid #33333d; border-radius: 8px; background: #22222a; color: inherit; font: inherit; }
.ctl button[aria-pressed="true"] { background: #3e63dd; border-color: #3e63dd; color: #fff; }
.empty { padding: 14px 8px; color: #9a9aa8; }
.mark { position: fixed; z-index: 2147483645; pointer-events: none; border: 2px solid #3e63dd; border-radius: 4px;
  background: rgba(62,99,221,.12); transition: all .12s; }
.mark[hidden] { display: none; }
`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const short = (o) => { const j = JSON.stringify(o); return j === '{}' ? 'no options' : j.length > 160 ? `${j.slice(0, 160)}…` : j; };

/**
 * panel(container, { inline: false, open: false, root: document }) → { refresh(), open(), close(), destroy() }
 * The panel drawn into an element or a shadow root you give (Astro's toolbar uses this). inline: true draws only the
 * panel box, in the flow; false adds the "Gecko" button in the corner that opens it.
 */
export function panel(container, { inline = false, open: startOpen = false, root = document } = {}) {
  const doc = container.ownerDocument || document;
  const host = container.nodeType === 11 ? container : container.shadowRoot || container.attachShadow?.({ mode: 'open' }) || container;
  const sheet = new (doc.defaultView || window).CSSStyleSheet();
  sheet.replaceSync(CSS_TEXT);
  if ('adoptedStyleSheets' in host) host.adoptedStyleSheets = [...host.adoptedStyleSheets, sheet];
  const wrap = doc.createElement('div');
  wrap.className = 'dt';
  wrap.setAttribute('data-gk-devtools', '');
  wrap.innerHTML = `${inline ? '' : '<button class="fab" type="button" aria-expanded="false">Gecko <b>0</b></button>'}
    <div class="box${inline ? ' inline' : ''}" role="dialog" aria-label="Gecko devtools"${inline || startOpen ? '' : ' hidden'}>
      <div class="tabs" role="tablist">${['Pieces', 'Checks', 'Motion'].map((t, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
      <div class="body"></div>
    </div><div class="mark" hidden></div>`;
  host.append(wrap);
  const fab = wrap.querySelector('.fab'), box = wrap.querySelector('.box'), body = wrap.querySelector('.body'), mark = wrap.querySelector('.mark');
  let tab = 0, data = null, slow = false, still = false;
  const els = [];

  const markAt = (el) => {
    if (!el?.isConnected) { mark.hidden = true; return; }
    const r = el.getBoundingClientRect();
    mark.hidden = false;
    Object.assign(mark.style, { left: `${r.left - 3}px`, top: `${r.top - 3}px`, width: `${r.width + 6}px`, height: `${r.height + 6}px` });
  };
  const row = (el, html) => { els.push(el); return `<button type="button" class="row" data-i="${els.length - 1}">${html}</button>`; };

  function draw() {
    els.length = 0;
    const d = data;
    if (tab === 0) {
      body.innerHTML = `<h4>Pieces (${d.islands.length})</h4>${d.islands.length ? d.islands.map((p) => row(p.el,
        `<span class="st ${p.state.split(' ')[0]}">${p.state}</span><b>${esc(p.name)}</b>${p.id ? ` #${esc(p.id)}` : ''}${p.when !== 'load' ? ` · when ${esc(p.when)}` : ''}<small>${esc(p.error || short(p.options))}</small>`)).join('')
        : '<p class="empty">No pieces from hydrate() on this page.</p>'}
        <h4>Components (${d.components.reduce((s, c) => s + c.count, 0)})</h4>
        <div class="chips">${d.components.map((c) => `<span>${esc(c.name)} ${c.count}</span>`).join('') || '<span>none</span>'}</div>`;
    } else if (tab === 1) {
      body.innerHTML = d.issues.length ? d.issues.map((x) => row(x.el, `<span class="k">${esc(x.kind)}</span>${esc(x.message)}<small>${esc(where(x.el))}</small>`)).join('')
        : '<p class="empty">No problems found. (These checks catch common mistakes; test with a screen reader and the keyboard too.)</p>';
    } else {
      body.innerHTML = `
        <div class="ctl"><span>Motion off (like reduced motion)</span><button type="button" data-act="still" aria-pressed="${still}">${still ? 'On' : 'Off'}</button></div>
        <div class="ctl"><span>Slow motion (¼ speed)</span><button type="button" data-act="slow" aria-pressed="${slow}">${slow ? 'On' : 'Off'}</button></div>
        <div class="ctl"><span>Theme</span><button type="button" data-act="theme">${doc.documentElement.dataset.theme === 'dark' ? 'Dark' : 'Light'}</button></div>
        <div class="ctl"><span>Strict CSP mode</span><span>${d.strictCsp ? 'on' : 'off'}${doc.querySelector('meta[http-equiv="content-security-policy" i]') ? ' · the page has a CSP' : ''}</span></div>`;
    }
  }
  const where = (el) => {
    const p = el.closest('[data-gk]');
    const self = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.classList.length ? `.${[...el.classList].slice(0, 2).join('.')}` : ''}`;
    return p && p !== el ? `in ${p.dataset.gk}${p.dataset.gkId ? ` #${p.dataset.gkId}` : ''} · ${self}` : self;
  };

  function refresh() {
    data = scan(root);
    if (fab) {
      const b = fab.querySelector('b');
      b.textContent = String(data.issues.length);
      b.className = data.issues.length ? '' : 'ok';
      b.title = `${data.issues.length} accessibility problem(s)`;
    }
    if (!box.hidden) draw();
    return data;
  }
  const show = (on) => { box.hidden = !on; fab?.setAttribute('aria-expanded', String(on)); if (on) refresh(); else mark.hidden = true; };

  const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
  if (fab) on(fab, 'click', () => show(box.hidden));
  on(wrap, 'click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) { tab = +t.dataset.tab; wrap.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b === t))); refresh(); draw(); return; }
    const r = e.target.closest('.row');
    if (r) { const el = els[+r.dataset.i]; el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); setTimeout(() => markAt(el), 350); console.log('[gecko devtools]', el); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'still') { still = !still; reduceMotion(still ? true : null); }
    if (a === 'slow') { slow = !slow; speed(slow ? 0.25 : 1); }
    if (a === 'theme') { const h = doc.documentElement; h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark'; }
    if (a) draw();
  });
  on(wrap, 'pointerover', (e) => { const r = e.target.closest('.row'); markAt(r ? els[+r.dataset.i] : null); });
  on(wrap, 'pointerleave', () => { mark.hidden = true; });
  on(wrap, 'focusin', (e) => { const r = e.target.closest('.row'); if (r) markAt(els[+r.dataset.i]); });
  on(doc, 'keydown', (e) => { if (e.key === 'Escape' && !box.hidden && !inline) show(false); });
  // a page change (Astro's router, a single-page app) brings new pieces
  on(doc, 'astro:page-load', () => refresh());

  refresh();
  if (inline || startOpen) draw();
  return {
    refresh, open: () => show(true), close: () => show(false),
    destroy() {
      ac.abort(); wrap.remove();
      if ('adoptedStyleSheets' in host) host.adoptedStyleSheets = host.adoptedStyleSheets.filter((s) => s !== sheet);
      if (still) reduceMotion(null);
      if (slow) speed(1);
    },
  };
}

/**
 * devtools({ open: false }) → { refresh(), open(), close(), destroy() }
 * The "Gecko" button in the page's corner and its panel, in a shadow root of its own (the page's CSS does not reach
 * it). Call it only while you develop: if (import.meta.env.DEV) devtools().
 */
export function devtools({ open = false, root = document } = {}) {
  const el = document.createElement('gecko-devtools');
  el.setAttribute('data-gk-devtools', '');
  document.body.append(el);
  const p = panel(el.attachShadow({ mode: 'open' }), { open, root });
  return { ...p, destroy() { p.destroy(); el.remove(); } };
}
