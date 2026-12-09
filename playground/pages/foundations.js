/* Foundations pages. Each key is a sub-page id from nav.js. See kit.js for the definition format. */
import { ICONS, iconSprite, setIconMode, getIconMode } from '@gecko-ui-kit/icons';
import { M, C, O, icon, esc } from '../kit.js';

/* ---------------- shared helpers ---------------- */
/** Copy text and say so with a toast. */
const copy = async (text, el) => {
  if (el) M.pop(el);
  try { await navigator.clipboard.writeText(text); O.toast(`Copied <code>${esc(text)}</code>`, { icon: 'copy' }); }
  catch { O.toast('Could not copy. Select the text and copy it by hand.', { tone: 'warn' }); }
};
/** The live value of a CSS variable, as seen by `el` (so dark mode and local overrides show up). */
const readVar = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
/** Fill every [data-var] [data-val] inside root with its live value. */
const fillValues = (root) => M.$$('[data-var]', root).forEach((el) => {
  const out = el.querySelector('[data-val]'); if (out) out.textContent = readVar(el, el.dataset.var);
});
/** Re-read values whenever the page theme changes. Returns a cleanup. */
const watchTheme = (root) => {
  // the playground has no page-leave hook, so stop on our own once the demo is gone
  const mo = new MutationObserver(() => (root.isConnected ? fillValues(root) : mo.disconnect()));
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
};

/* ---------------- colours ---------------- */
const COLOR_GROUPS = [
  {
    title: 'Surfaces', desc: 'Backgrounds and borders, from the page behind everything to the lines between rows.',
    list: [['--gk-bg', 'Page background'], ['--gk-bg-2', 'Sunken areas, tracks'], ['--gk-card', 'Cards, inputs, menus'], ['--gk-card-2', 'Hover, stripes'], ['--gk-line', 'Borders, dividers'], ['--gk-line-2', 'Stronger borders']],
    code: `.panel {
  background: var(--gk-card);
  border: 1px solid var(--gk-line);
}
.panel__footer { background: var(--gk-card-2); }
body { background: var(--gk-bg); }`,
  },
  {
    title: 'Ink', desc: 'Text colours, from the strongest heading down to hints you barely notice.',
    list: [['--gk-ink', 'Headings, main text'], ['--gk-ink-2', 'Body text'], ['--gk-muted', 'Labels, secondary text'], ['--gk-faint', 'Placeholders, hints']],
    code: `h2   { color: var(--gk-ink); }
p    { color: var(--gk-ink-2); }
small { color: var(--gk-muted); }
.gk-input::placeholder { color: var(--gk-faint); }`,
  },
  {
    title: 'Brand', desc: 'Your accent colour and its helpers. Change these first when you rebrand.',
    list: [['--gk-accent', 'Buttons, highlights'], ['--gk-accent-2', 'Accent on hover'], ['--gk-accent-ink', 'Text on the accent'], ['--gk-accent-soft', 'Soft fills, focus rings'], ['--gk-accent-line', 'Borders on soft fills'], ['--gk-accent-grad', 'Gradient for big moments']],
    code: `.gk-btn--primary {
  background: var(--gk-accent);
  color: var(--gk-accent-ink);
}
.gk-btn--primary:hover { background: var(--gk-accent-2); }
.hero { background: var(--gk-accent-grad); }`,
  },
  {
    title: 'Status', desc: 'Good, warning and bad, each with a soft version for backgrounds and a deeper text shade for words on it.',
    list: [['--gk-good', 'Success, going up'], ['--gk-good-soft', 'Success background'], ['--gk-warn', 'Needs attention'], ['--gk-warn-soft', 'Warning background'], ['--gk-bad', 'Errors, going down'], ['--gk-bad-soft', 'Error background'], ['--gk-good-text', 'Words on good soft'], ['--gk-warn-text', 'Words on warn soft'], ['--gk-bad-text', 'Words on bad soft'], ['--gk-bad-ink', 'Text on a red fill']],
    code: `.notice--ok {
  color: var(--gk-good-text);
  background: var(--gk-good-soft);
}
.notice--error {
  color: var(--gk-bad-text);
  background: var(--gk-bad-soft);
}
.btn--delete { background: var(--gk-bad); color: var(--gk-bad-ink); }`,
  },
  {
    title: 'Hues', desc: 'Extra colours for avatars, tags and charts, so groups of things are easy to tell apart.',
    list: [['--gk-hue-indigo', 'Avatars, charts'], ['--gk-hue-teal', 'Avatars, charts'], ['--gk-hue-rose', 'Avatars, charts'], ['--gk-hue-amber', 'Avatars, charts'], ['--gk-hue-violet', 'Avatars, charts'], ['--gk-hue-green', 'Avatars, charts'], ['--gk-hue-slate', 'Avatars, charts'], ['--gk-hue-sky', 'Avatars, charts']],
    code: `.chart-bar--design { background: var(--gk-hue-violet); }
.chart-bar--sales  { background: var(--gk-hue-teal); }

/* avatars already use them: */
/* <span class="gk-av gk-av--rose">MC</span> */`,
  },
];
const swatchExample = (g) => ({
  title: g.title,
  desc: `${g.desc} Click a swatch to copy it.`,
  stage: { height: 160, center: false },
  html: () => `<div class="fd-swatches">${g.list.map(([name, use]) => `<button type="button" class="fd-sw" data-var="${name}" title="Copy var(${name})">
      <i style="background:var(${name})"></i><b>${name}</b><small data-val></small><span>${use}</span></button>`).join('')}</div>`,
  mount: (stage) => {
    fillValues(stage);
    M.rise(stage.querySelectorAll('.fd-sw'), { stagger: 0.04, y: 18 });
    stage.addEventListener('click', (e) => { const b = e.target.closest('.fd-sw'); if (b) copy(`var(${b.dataset.var})`, b); });
    return watchTheme(stage);
  },
  code: [{ label: 'CSS', lang: 'css', code: g.code }],
});

/* ---------------- type ---------------- */
const TYPE = [
  ['--gk-fs-2xl', 'Page titles'], ['--gk-fs-xl', 'Big numbers, hero text'], ['--gk-fs-lg', 'Section titles'], ['--gk-fs-md', 'Card titles, large buttons'],
  ['--gk-fs', 'Body text (the default)'], ['--gk-fs-sm', 'Labels, small buttons'], ['--gk-fs-xs', 'Captions, badges'],
];
const WEIGHTS = [['500', 'Regular'], ['650', 'Semibold'], ['800', 'Bold']];

/* ---------------- spacing ---------------- */
const RADII = [['--gk-r-xs', 'Tags, small bits'], ['--gk-r-sm', 'Small buttons'], ['--gk-r', 'Inputs, tiles'], ['--gk-r-lg', 'Cards'], ['--gk-r-xl', 'Modals, drawers'], ['--gk-r-full', 'Pills, avatars']];
const SPACES = [['--gk-s-1', 'Icon to text'], ['--gk-s-2', 'Tight groups'], ['--gk-s-3', 'Between controls'], ['--gk-s-4', 'Default gap'], ['--gk-s-5', 'Card padding'], ['--gk-s-6', 'Section padding'], ['--gk-s-8', 'Between sections'], ['--gk-gap', 'Grid gap']];
const applyBox = (stage, c) => {
  const box = stage.querySelector('.fd-try'); if (!box) return;
  box.style.setProperty('--fd-pad', `var(--gk-${c.pad})`);
  box.style.setProperty('--fd-rad', `var(--gk-${c.rad})`);
  box.style.setProperty('--fd-gap', `var(--gk-${c.gap})`);
};

/* ---------------- shadows ---------------- */
const HOVER = { '--gk-shadow-1': '--gk-shadow-2', '--gk-shadow-2': '--gk-shadow-3', '--gk-shadow-3': '--gk-shadow-3' };
const SHADOWS = [['--gk-shadow-1', 'Resting', 'Cards and inputs sitting on the page.'], ['--gk-shadow-2', 'Raised', 'Hover states, popovers and menus.'], ['--gk-shadow-3', 'Floating', 'Modals, drawers and toasts above everything.']];

/* ---------------- article text ---------------- */
const PROSE = {
  en: `<h2>Before you pick up the bike</h2>
<p>Most trips start the same way: a quick check of the papers, a walk around the bike, and a few minutes to learn the controls. It takes about <strong>ten minutes</strong>, and it saves you trouble on the road.</p>
<h3>What to bring</h3>
<ul>
  <li>A driving licence that covers the bike you booked</li>
  <li>The card you paid with, for the deposit</li>
  <li>Your booking code, like <code>BK-2048</code></li>
</ul>
<blockquote><p>Take photos of every scratch before you leave. Ten seconds now can save a long talk later.</p><cite>Shop tip</cite></blockquote>
<h3>Prices at a glance</h3>
<table><thead><tr><th>Bike</th><th>Per day</th><th>Deposit</th></tr></thead>
<tbody><tr><td>Scooter 125</td><td>250</td><td>2,000</td></tr><tr><td>Touring 500</td><td>900</td><td>10,000</td></tr></tbody></table>
<hr>
<p>Questions? Read the <a href="#help">help pages</a> or message the shop from your booking.</p>`,
  th: `<h2>ก่อนรับรถ</h2>
<p>ทุกทริปเริ่มแบบเดียวกัน: ตรวจเอกสาร เดินดูรอบคัน และใช้เวลาสักครู่ทำความรู้จักปุ่มต่าง ๆ ใช้เวลาประมาณ <strong>สิบนาที</strong> แต่ช่วยให้เดินทางได้สบายใจขึ้นมาก</p>
<h3>สิ่งที่ต้องเตรียม</h3>
<ul>
  <li>ใบขับขี่ที่ตรงกับประเภทรถที่จอง</li>
  <li>บัตรที่ใช้ชำระเงิน สำหรับค่ามัดจำ</li>
  <li>รหัสการจอง เช่น <code>BK-2048</code></li>
</ul>
<blockquote><p>ถ่ายรูปรอยขีดข่วนทุกจุดก่อนออกเดินทาง สิบวินาทีตอนนี้ช่วยประหยัดเวลาคุยกันทีหลังได้เยอะ</p><cite>เคล็ดลับจากร้าน</cite></blockquote>
<h3>ราคาโดยสรุป</h3>
<table><thead><tr><th>รถ</th><th>ต่อวัน</th><th>มัดจำ</th></tr></thead>
<tbody><tr><td>สกูตเตอร์ 125</td><td>250</td><td>2,000</td></tr><tr><td>ทัวร์ริ่ง 500</td><td>900</td><td>10,000</td></tr></tbody></table>
<hr>
<p>มีคำถาม? อ่าน<a href="#help">หน้าช่วยเหลือ</a> หรือส่งข้อความหาร้านจากหน้าการจองของคุณ</p>`,
};
const proseClass = (c) => `gk-prose${c.size === 'md' ? '' : ' gk-prose--' + c.size}`;

/* ---------------- icons ---------------- */
/** The sprite demo: 24 rows with the same 4 icons, drawn inline or pointing at a sprite. */
const SPRITE_ICONS = ['pin', 'star', 'heart', 'calendar'];
const spriteRows = (mode) => {
  const was = getIconMode();
  setIconMode(mode); // only while building this string; the rest of the playground stays inline
  const rows = Array.from({ length: 24 }, (_, i) => `<li class="fd-sprow">${icon('pin')}<span>Place ${i + 1}</span>${icon('star')}${icon('heart')}${icon('calendar')}</li>`).join('');
  setIconMode(was);
  return `<ul class="fd-sprows">${rows}</ul>`;
};
const kB = (s) => (new Blob([s]).size / 1024).toFixed(1) + ' kB';
const applyIcons = (stage, c) => {
  const grid = stage.querySelector('.fd-icons'); if (!grid) return;
  grid.style.setProperty('--fd-size', `${c.size}px`);
  grid.style.setProperty('--fd-stroke', c.stroke);
};

/* ---------------- shared: theme + colour maths ---------------- */
/** Call fn whenever the page theme flips, until root leaves the page. Returns a cleanup. */
const onTheme = (root, fn) => {
  const mo = new MutationObserver(() => (root.isConnected ? fn() : mo.disconnect()));
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
};
/** Any CSS colour string → [r, g, b, a] (0–255, alpha 0–1), via a 1px canvas so every colour syntax works. */
let paint1;
const toRGBA = (str) => {
  paint1 ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  paint1.clearRect(0, 0, 1, 1); paint1.fillStyle = '#000'; paint1.fillStyle = str; paint1.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = paint1.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255];
};
const toHex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
/** WCAG 2.x relative luminance and contrast ratio (1 … 21). A see-through text colour is laid over the background first. */
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const over = (fg, bg) => { const a = fg[3] ?? 1; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)); };
const ratio = (fg, bg) => { const a = lum(over(fg, bg)), b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
/** 4.499 must not read as 4.50, so cut (never round up) to two decimals. */
const fmtRatio = (r) => (Math.floor(r * 100) / 100).toFixed(2);
/** The colour a token (or any CSS colour) has right now, as seen from inside el. */
const liveRGBA = (el, c) => {
  const i = document.createElement('i'); i.style.cssText = `position:absolute;visibility:hidden;color:${c.startsWith('--') ? `var(${c})` : c}`;
  el.append(i); const v = toRGBA(getComputedStyle(i).color); i.remove(); return v;
};
/** Every --gk-* value written in the page's own stylesheets for :root (light) and [data-theme="dark"]. */
const tokenSheets = () => {
  const light = {}, dark = {};
  const walk = (rules) => {
    for (const r of rules) {
      if (r.styleSheet) { try { walk(r.styleSheet.cssRules); } catch {} continue; }          // @import
      if (!r.selectorText) { if (r.cssRules && (!r.media || matchMedia(r.media.mediaText).matches)) walk(r.cssRules); continue; }
      const to = r.selectorText === ':root' ? light : /^\[data-theme=["']?dark["']?\]$/.test(r.selectorText) ? dark : null;
      if (to) for (const p of r.style) if (p.startsWith('--gk-')) to[p] = r.style.getPropertyValue(p).trim();
    }
  };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch {} }               // other sites' sheets can't be read
  return { light, dark: { ...light, ...dark } };
};
/** Colours in BOTH themes, whatever theme the page shows: an off-screen box carries one theme's tokens as inline variables. */
const bothThemes = (names) => {
  const sheets = tokenSheets(); const out = {};
  for (const theme of ['light', 'dark']) {
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none';
    for (const [k, v] of Object.entries(sheets[theme])) box.style.setProperty(k, v);
    document.body.append(box);
    out[theme] = Object.fromEntries(names.map((n) => [n, liveRGBA(box, n)]));
    box.remove();
  }
  return out;
};
const passTag = (ok, txt) => C.tag(txt, ok ? 'good' : 'bad', false);

/* ---------------- motion & easing ---------------- */
/** cubic-bezier(x1, y1, x2, y2) as a function of progress 0 … 1 (the same maths the browser uses). */
const bezier = (x1, y1, x2, y2) => {
  const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const X = (t) => ((ax * t + bx) * t + cx) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx, Y = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = X(t) - x, d = dX(t); if (Math.abs(e) < 1e-6) return Y(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;                                                                // Newton gave up: halve the range instead
    for (let i = 0; i < 40; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return Y(t);
  };
};
const CURVES = [
  { id: 'ease', label: 'Ease out', token: '--gk-ease', css: 'var(--gk-ease)', gsap: 'power4.out', pts: [0.22, 1, 0.36, 1], use: 'Most things: arriving, opening, growing.' },
  { id: 'inout', label: 'Ease in-out', token: '--gk-ease-in-out', css: 'var(--gk-ease-in-out)', gsap: 'power2.inOut', pts: [0.65, 0, 0.35, 1], use: 'Moving from one spot to another.' },
  { id: 'spring', label: 'Spring', token: '--gk-ease-spring', css: 'var(--gk-ease-spring)', gsap: 'back.out(1.7)', pts: [0.34, 1.56, 0.64, 1], use: 'Small pops: badges, likes, toggles.' },
  { id: 'linear', label: 'Linear', token: '', css: 'linear', gsap: 'none', pts: [0, 0, 1, 1], use: 'Loops and progress bars only.' },
];
const curveOf = (id) => CURVES.find((x) => x.id === id) || CURVES[0];
/** The curve as a function, read live from its token (so a rebrand that changes --gk-ease shows here). */
const curveFn = (cv) => {
  const m = cv.token && readVar(document.documentElement, cv.token).match(/cubic-bezier\(([^)]+)\)/);
  const p = m ? m[1].split(',').map(Number) : cv.pts;
  return bezier(...(p.length === 4 && p.every(Number.isFinite) ? p : cv.pts));
};
const DURS = [['--gk-dur-1', 'Fast', 'Hover, colour, press'], ['--gk-dur-2', 'Quick', 'Toggles, tabs, tooltips'], ['--gk-dur-3', 'Calm', 'Menus, cards, panels'], ['--gk-dur-4', 'Slow', 'Page changes, big reveals']];
/** A duration token in seconds ('.4s' or '400ms'). */
const durOf = (name) => { const v = readVar(document.documentElement, name); const n = parseFloat(v); return Number.isFinite(n) ? (/ms$/.test(v) ? n / 1000 : n) : 0.3; };
// curve graph: x = time, y = progress (0 at the bottom line, 1 at the dashed line; the spring goes past it)
const GR = { x0: 14, x1: 186, y0: 116, y1: 44 };
const gx = (t) => GR.x0 + t * (GR.x1 - GR.x0), gy = (v) => GR.y0 - v * (GR.y0 - GR.y1);
const curvePath = (fn) => Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${gx(i / 60).toFixed(1)} ${gy(fn(i / 60)).toFixed(1)}`).join('');
const track = () => '<div class="fd-track"><span class="fd-track__run"><span class="fd-track__car"><i class="fd-track__box"></i></span></span></div>';
const curveCard = (cv, on) => `<div class="fd-curve ${on ? 'gk-is-on' : ''}" data-id="${cv.id}">
  <div class="fd-curve__head"><b>${cv.label}</b><code>${cv.token || 'linear'}</code></div>
  <svg viewBox="0 0 200 132" class="fd-curve__svg" aria-hidden="true">
    <line x1="${GR.x0}" x2="${GR.x1}" y1="${GR.y0}" y2="${GR.y0}" class="fd-curve__axis"/>
    <line x1="${GR.x0}" x2="${GR.x1}" y1="${GR.y1}" y2="${GR.y1}" class="fd-curve__goal"/>
    <path d="${curvePath(curveFn(cv))}" class="fd-curve__line"/>
    <circle r="5" cx="${gx(0)}" cy="${gy(0)}" class="fd-curve__dot"/>
  </svg>${track()}<small>${cv.use}</small></div>`;
const isRM = (c) => !!c.rm || M.RM();
const SPEEDS = [['0.4', 'Slow'], ['1', '1×'], ['2', 'Fast']];

/* ---------------- states & focus ---------------- */
const ST_STATES = [['rest', 'Rest'], ['hover', 'Hover'], ['press', 'Pressed'], ['focus', 'Keyboard focus'], ['selected', 'Selected'], ['disabled', 'Disabled']];
const RING = { rest: '', hover: ' fd-is-hover', press: ' fd-is-press', focus: ' fd-is-focus', selected: '', disabled: '' };
const PRESS = (sel) => `${sel}:active { filter: brightness(.93); }   /* a shade darker in every variant; pop() from @gecko-ui-kit/motion adds a bounce */`;
/* Each piece: how to draw it in a state, which states it has no look for (n/a) or no look of its own yet (same as rest),
   and the CSS the kit uses for each state (shown as the code). */
const ST = {
  btn: {
    label: 'Button', na: ['selected'], same: [],
    el: (s) => `<button type="button" class="gk-btn${RING[s]}"${s === 'disabled' ? ' disabled' : ''}>Save</button>`,
    html: (s) => `<button class="gk-btn"${s === 'disabled' ? ' disabled' : ''}>Save</button>`,
    css: { rest: '.gk-btn { background: var(--gk-card); border: 1px solid var(--gk-line-2); }', hover: '.gk-btn:hover { background: var(--gk-card-2); }', press: PRESS('.gk-btn'), disabled: '.gk-btn:disabled { opacity: .5; pointer-events: none; }' },
  },
  primary: {
    label: 'Primary button', na: ['selected'], same: [],
    el: (s) => `<button type="button" class="gk-btn gk-btn--primary${RING[s]}"${s === 'disabled' ? ' disabled' : ''}>Send</button>`,
    html: (s) => `<button class="gk-btn gk-btn--primary"${s === 'disabled' ? ' disabled' : ''}>Send</button>`,
    css: { rest: '.gk-btn--primary { background: var(--gk-accent); color: var(--gk-accent-ink); }', hover: '.gk-btn--primary:hover { background: var(--gk-accent-2); }', press: PRESS('.gk-btn--primary'), disabled: '.gk-btn:disabled { opacity: .5; pointer-events: none; }' },
  },
  input: {
    label: 'Input', na: ['press', 'selected'], same: [],
    el: (s) => `<input class="gk-input fd-st__input${RING[s]}" value="Mali" aria-label="Name" tabindex="-1"${s === 'disabled' ? ' disabled' : ''}>`,
    html: (s) => `<input class="gk-input" value="Mali"${s === 'disabled' ? ' disabled' : ''}>`,
    css: { rest: '.gk-input { border: 1px solid var(--gk-line-2); background: var(--gk-card); }', hover: '.gk-input:hover { border-color: color-mix(in srgb, var(--gk-accent) 30%, var(--gk-line-2)); }', focus: '.gk-input:focus { border-color: var(--gk-accent); box-shadow: 0 0 0 4px var(--gk-accent-soft); }   /* a soft halo instead of the ring */', disabled: '.gk-input:disabled { background: var(--gk-card-2); color: var(--gk-faint); border-color: var(--gk-line); cursor: not-allowed; }' },
  },
  chip: {
    label: 'Chip', na: [], same: [],
    el: (s) => `<button type="button" class="gk-chip${RING[s]}" aria-pressed="${s === 'selected'}"${s === 'disabled' ? ' disabled' : ''}>Design</button>`,
    html: (s) => `<button class="gk-chip" aria-pressed="${s === 'selected'}"${s === 'disabled' ? ' disabled' : ''}>Design</button>`,
    css: { rest: '.gk-chip { background: var(--gk-card); border: 1px solid var(--gk-line); }', hover: '.gk-chip:hover { border-color: var(--gk-line-2); }', press: PRESS('.gk-chip'), selected: '.gk-chip[aria-pressed="true"] { background: var(--gk-selected, var(--gk-ink)); color: var(--gk-selected-ink, var(--gk-card)); }', disabled: '.gk-chip:disabled { opacity: .5; cursor: not-allowed; }' },
  },
  check: {
    label: 'Checkbox', na: ['press'], same: [],
    el: (s) => `<button type="button" class="gk-check${RING[s]}" role="checkbox" aria-label="Done" aria-checked="${s === 'selected'}"${s === 'disabled' ? ' disabled' : ''}>${icon('check')}</button>`,
    html: (s) => `<button class="gk-check" role="checkbox" aria-checked="${s === 'selected'}"${s === 'disabled' ? ' disabled' : ''}>…</button>`,
    css: { rest: '.gk-check { border: 1.5px solid var(--gk-line-2); background: var(--gk-card); }', hover: '.gk-check:hover { border-color: var(--gk-accent-line); background: color-mix(in srgb, var(--gk-accent-soft) 55%, var(--gk-card)); }', selected: '.gk-check[aria-checked="true"] { background: var(--gk-accent); color: var(--gk-accent-ink); }', disabled: '.gk-check:disabled { opacity: .55; }' },
  },
  switch: {
    label: 'Switch', na: ['press'], same: [],
    el: (s) => `<button type="button" class="gk-switch${RING[s]}" role="switch" aria-label="Alerts" aria-checked="${s === 'selected'}"${s === 'disabled' ? ' disabled' : ''}><i></i></button>`,
    html: (s) => `<button class="gk-switch" role="switch" aria-checked="${s === 'selected'}"${s === 'disabled' ? ' disabled' : ''}><i></i></button>`,
    css: { rest: '.gk-switch { background: var(--gk-line-2); }', hover: '.gk-switch:hover { background: color-mix(in srgb, var(--gk-ink) 9%, var(--gk-line-2)); }   /* on: var(--gk-accent-2) */', selected: '.gk-switch[aria-checked="true"] { background: var(--gk-accent); }', disabled: '.gk-switch:disabled { opacity: .5; cursor: not-allowed; }' },
  },
  tab: {
    label: 'Tab', na: ['press', 'disabled'], same: [],
    el: (s) => `<div class="gk-tabs fd-st__tab"><button type="button" role="tab" class="${RING[s].trim()}" aria-selected="${s === 'selected'}">Overview</button>${s === 'selected' ? '<span class="gk-tabs__line fd-st__line"></span>' : ''}</div>`,
    html: (s) => `<button role="tab" aria-selected="${s === 'selected'}">Overview</button>`,
    css: { rest: '.gk-tabs > button { color: var(--gk-muted); }', hover: '.gk-tabs > button:hover { color: var(--gk-ink); }', selected: '.gk-tabs [aria-selected="true"] { color: var(--gk-ink); }   /* + the line: var(--gk-selected, var(--gk-accent)) */' },
  },
};
const FOCUS_CSS = ':focus-visible { outline: var(--gk-focus-w) solid var(--gk-focus, var(--gk-accent)); outline-offset: var(--gk-focus-offset); }   /* base.css */';
const stCss = (k, s) => (ST[k].na.includes(s) ? null : s === 'focus' && !ST[k].css.focus ? FOCUS_CSS : ST[k].css[s] ?? null);
const RINGS = [['accent', 'Accent (default)'], ['ink', 'Ink'], ['sky', 'Sky blue'], ['good', 'Green'], ['warn', 'Amber']];
const ringVar = (r) => ({ ink: 'var(--gk-ink)', sky: 'var(--gk-hue-sky)', good: 'var(--gk-good)', warn: 'var(--gk-warn)' })[r] || '';

/* ---------------- breakpoints & grid ---------------- */
const RULER_MAX = 1600;
const BANDS = [
  { to: 420, name: 'Small phone', hue: 'rose' }, { to: 640, name: 'Phone', hue: 'amber' }, { to: 760, name: 'Large phone', hue: 'teal' },
  { to: 1100, name: 'Tablet', hue: 'sky' }, { to: 1279, name: 'Laptop', hue: 'violet' }, { to: Infinity, name: 'Desktop', hue: 'indigo' },
];
const bandOf = (w) => { const i = BANDS.findIndex((b) => w <= b.to); return { ...BANDS[i], from: i ? BANDS[i - 1].to + 1 : 0, i }; };
const bandRange = (b) => (b.to === Infinity ? `${b.from}px and up` : `${b.from}–${b.to}px`);
const bandQuery = (b) => [b.from ? `(min-width: ${b.from}px)` : '', b.to === Infinity ? '' : `(max-width: ${b.to}px)`].filter(Boolean).join(' and ');
/* Every width the packages switch at (found in their CSS and JS). */
const BPS = [
  { w: 400, where: 'components', what: 'Sign-in form padding.' },
  { w: 420, where: 'components', what: 'Code boxes (OTP), leaderboard rows, ad stats and skeleton rows get tighter.' },
  { w: 480, where: 'components', what: 'File drop zone padding.' },
  { w: 520, where: 'overlays', what: 'Cookie banner padding.' },
  { w: 560, where: 'components', what: 'Banner alerts line up on the left.' },
  { w: 640, where: 'components, motion', what: 'Data grid toolbar, date range presets, kanban snapping, timeline and Gantt sizes; card expand fills the screen.' },
  { w: 720, where: 'overlays', what: 'The lightbox hides its side arrows.' },
  { w: 760, where: 'shell, overlays, components', what: '<b>The phone switch.</b> Sidebar becomes a drawer with a bottom tab bar, modals and drawers become bottom sheets, <code>gk-grid--2/3/4</code> fold to one column, KPI rows to two. JS: <code>config.mobile</code> and <code>createShell({ mobile })</code>.' },
  { w: 1100, where: 'shell', what: 'The top bar search shrinks to an icon.' },
  { w: 1280, where: 'shell (JS)', what: 'Below this the sidebar starts folded to the icon rail: <code>createShell({ railBreakpoint })</code>.', below: true },
];
const bpOn = (bp, w) => (bp.below ? w < bp.w : w <= bp.w);
const pct = (w) => `${(Math.min(w, RULER_MAX) / RULER_MAX) * 100}%`;
const GAPS = [['s-2', '8'], ['s-3', '12'], ['s-4', '16'], ['s-5', '20'], ['s-6', '24']];
const cqRule = (at) => `@container fd-cq (min-width: ${at}px) { .fd-cqcard { grid-template-columns: 84px minmax(0, 1fr) auto; align-items: center; } .fd-cqcard__pic { height: 84px; } .fd-cqcard__btn { width: auto; } }`;
const SAFE = { portrait: { t: 44, r: 0, b: 26, l: 0 }, landscape: { t: 0, r: 44, b: 18, l: 44 } };

/* ---------------- contrast ---------------- */
const FG_TOKENS = [['--gk-ink', 'Ink'], ['--gk-ink-2', 'Ink 2 (body)'], ['--gk-muted', 'Muted'], ['--gk-faint', 'Faint'], ['--gk-accent', 'Accent'], ['--gk-accent-ink', 'Accent ink'], ['--gk-good', 'Good'], ['--gk-warn', 'Warn'], ['--gk-bad', 'Bad'], ['--gk-good-text', 'Good text'], ['--gk-warn-text', 'Warn text'], ['--gk-bad-text', 'Bad text'], ['--gk-bad-ink', 'Bad ink'], ['#ffffff', 'White']];
const BG_TOKENS = [['--gk-card', 'Card'], ['--gk-bg', 'Page background'], ['--gk-bg-2', 'Sunken (bg-2)'], ['--gk-card-2', 'Card 2'], ['--gk-accent', 'Accent'], ['--gk-accent-soft', 'Accent soft'], ['--gk-good-soft', 'Good soft'], ['--gk-warn-soft', 'Warn soft'], ['--gk-bad-soft', 'Bad soft'], ['--gk-ink', 'Ink']];
const PAIRS = [
  ['--gk-ink', '--gk-card', 'Headings and main text'],
  ['--gk-ink-2', '--gk-card', 'Body text'],
  ['--gk-muted', '--gk-card', 'Labels, secondary text'],
  ['--gk-faint', '--gk-card', 'Placeholders, hints (3 : 1 on purpose)'],
  ['--gk-ink', '--gk-bg', 'Text on the page background'],
  ['--gk-muted', '--gk-bg', 'Labels on the page background'],
  ['--gk-accent', '--gk-card', 'Links, accent text'],
  ['--gk-accent-ink', '--gk-accent', 'Primary button'],
  ['#ffffff', '--gk-accent', 'White on accent (your own banners)'],
  ['--gk-accent', '--gk-accent-soft', 'Accent tag, soft highlight'],
  ['--gk-bg', '--gk-ink', 'Dark button'],
  ['--gk-good-text', '--gk-good-soft', 'Good tag'],
  ['--gk-warn-text', '--gk-warn-soft', 'Warning tag'],
  ['--gk-bad-text', '--gk-bad-soft', 'Error tag'],
  ['--gk-bad-ink', '--gk-bad', 'Danger button'],
];
const LEVELS = { AA: { normal: 4.5, large: 3 }, AAA: { normal: 7, large: 4.5 } };
/** Where a ratio sits on the 1 … 21 meter (log scale, so 3, 4.5 and 7 are spread out). */
const meterAt = (r) => Math.log(Math.max(1, r)) / Math.log(21);
const nameOf = (v) => (v.startsWith('--') ? `var(${v})` : v);
const CONTRAST_JS = `// WCAG 2.x contrast ratio, from two [r, g, b] colours (0–255)
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
export const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)          // 1 (same colour) … 21 (black on white)
}
const hex = (h) => h.match(/\\w\\w/g).map((x) => parseInt(x, 16))`;

/* ---------------- page helpers (used by the four pages below) ---------------- */
const ringStyle = (c) => `--gk-focus:${c.color};--gk-focus-w:${c.w}px;--gk-focus-offset:${c.off}px`;
const applySel = (stage, c) => {
  const box = stage.querySelector('.fd-sel'); if (!box) return;
  if (c.own) { box.style.setProperty('--gk-selected', c.sel); box.style.setProperty('--gk-selected-ink', c.ink); }
  else { box.style.removeProperty('--gk-selected'); box.style.removeProperty('--gk-selected-ink'); }
};
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'sky', 'slate'];
const gridInfo = (stage) => {
  const grid = stage.querySelector('.fd-rgrid'); if (!grid) return;
  const n = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
  stage.querySelector('[data-cols]').textContent = `${n} ${n === 1 ? 'column' : 'columns'}`;
  stage.querySelector('[data-w]').textContent = `in a box ${Math.round(grid.clientWidth)}px wide`;
};
const applyGrid = (stage, c) => {
  const grid = stage.querySelector('.fd-rgrid'); if (!grid) return;
  grid.style.setProperty('--fd-max', c.max); grid.style.setProperty('--fd-min', `${c.min}px`); grid.style.setProperty('--fd-gap', `var(--gk-${c.gap})`);
  gridInfo(stage);
};
const cqInfo = (stage, c) => {
  const box = stage.querySelector('.fd-cqbox'); if (!box) return;
  const w = box.clientWidth, row = w >= c.at;
  stage.querySelector('[data-cqw]').textContent = `Box: ${w}px`;
  const mode = stage.querySelector('[data-cqmode]'), txt = row ? 'One row' : 'Stacked';
  if (mode.textContent !== txt) { mode.textContent = txt; M.pop(mode); }
};
const phoneHTML = (c) => {
  const s = SAFE[c.turn];
  const vars = ['t', 'r', 'b', 'l'].map((k) => `--gk-safe-${k}:${c.cover ? s[k] : 0}px`).join(';');
  // without viewport-fit=cover the browser keeps the page inside the safe area (black edges around it)
  const inset = c.cover ? '' : `;inset:${s.t}px ${s.r}px ${s.b}px ${s.l}px`;
  return `<div class="fd-phone fd-phone--${c.turn}${c.pad ? ' gk-is-pad' : ''}"><div class="fd-phone__glass">
      <div class="fd-phone__screen" style="${vars}${inset}">
        <header class="fd-phone__bar"><b>Inbox</b>${icon('search')}</header>
        <div class="fd-phone__list">${['Team lunch', 'New invoice', 'Weekly report', 'Design review', 'Trip plan', 'Welcome!'].map((t, i) => `<div class="fd-phone__row"><i style="--c:var(--gk-hue-${HUES[i]})"></i><span><b>${t}</b><small>${['Today', '9:41', 'Mon', 'Sun', 'Sat', 'Fri'][i]}</small></span></div>`).join('')}</div>
        <nav class="fd-phone__tabs">${['home', 'calendar', 'bell', 'user'].map((n) => icon(n)).join('')}</nav>
      </div>
      <i class="fd-phone__notch"></i><i class="fd-phone__home"></i>
      ${c.cover && !c.pad ? '<span class="fd-phone__warn">Under the notch</span>' : ''}
    </div></div>
    <p class="fd-safe-real">Your screen right now: <code data-safe>…</code></p>`;
};
/** Contrast example: when a colour comes from a token, read its value in the theme the page shows now. */
const ccSync = (stage, c) => {
  const card = stage.closest('.pg-ex');
  for (const k of ['fg', 'bg']) {
    if (c[`${k}Own`]) continue;
    c[k] = toHex(liveRGBA(stage, c[`${k}Tok`]));
    const inp = card?.querySelector(`.pg-controls [data-k="${k}"]`); if (inp) inp.value = c[k];
  }
};
const ccPaint = (stage, c, first = false) => {
  const fg = toRGBA(c.fg), bg = toRGBA(c.bg), r = ratio(fg, bg);
  const sample = stage.querySelector('.fd-cc__sample'); sample.style.color = c.fg; sample.style.background = c.bg;
  M.count(stage.querySelector('[data-r]'), r, (v) => fmtRatio(v), { duration: first ? 0.9 : 0.5 });
  const fill = stage.querySelector('.fd-cmeter__fill');
  fill.style.background = `var(--gk-${r >= 4.5 ? 'good' : r >= 3 ? 'warn' : 'bad'})`;
  M.gsap.to(fill, { scaleX: meterAt(r), duration: M.D(first ? 0.9 : 0.5), ease: 'power3.out' });
  M.$$('[data-chk]', stage).forEach((row) => {
    const ok = r >= +row.dataset.chk, em = row.querySelector('em');
    if (em.dataset.ok === String(ok)) return;
    em.dataset.ok = ok; em.innerHTML = passTag(ok, ok ? 'Pass' : 'Fail');
    if (!first) M.pop(em.firstElementChild);
  });
};
const ccCode = (c) => {
  const fromTok = (k) => !c[`${k}Own`] && c[`${k}Tok`].startsWith('--');
  const th = bothThemes([c.fgTok, c.bgTok].filter((v) => v.startsWith('--')));
  const pick = (theme, k) => (fromTok(k) ? th[theme][c[`${k}Tok`]] : toRGBA(c[`${k}Own`] ? c[k] : c[`${k}Tok`]));
  const rL = ratio(pick('light', 'fg'), pick('light', 'bg')), rD = ratio(pick('dark', 'fg'), pick('dark', 'bg'));
  const verdict = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'large text only' : 'fails');
  const note = fromTok('fg') || fromTok('bg') ? `/* light ${fmtRatio(rL)} : 1 (${verdict(rL)}) · dark ${fmtRatio(rD)} : 1 (${verdict(rD)}) */` : `/* ${fmtRatio(rL)} : 1 (${verdict(rL)}) */`;
  // the hex values right now (a token is read in the theme the page shows)
  const hexOf = (k) => (c[`${k}Own`] ? c[k] : toHex(liveRGBA(document.body, c[`${k}Tok`])));
  const f = hexOf('fg'), b = hexOf('bg');
  return [
    { label: 'CSS', lang: 'css', code: `.note {
  color: ${c.fgOwn ? c.fg : nameOf(c.fgTok)};
  background: ${c.bgOwn ? c.bg : nameOf(c.bgTok)};
}
${note}` },
    { label: 'JS', lang: 'js', code: `${CONTRAST_JS}

contrast(hex('${f}'), hex('${b}'))   // ${fmtRatio(ratio(toRGBA(f), toRGBA(b)))}
// AA: 4.5 for normal text, 3 for large text · AAA: 7` },
  ];
};
const pairsHTML = (c) => {
  const need = LEVELS[c.level][c.size];
  const th = bothThemes([...new Set(PAIRS.flatMap(([f, b]) => [f, b]))]);
  const rows = PAIRS.map(([f, b, use]) => ({ f, b, use, res: ['light', 'dark'].map((t) => ({ t, fg: th[t][f], bg: th[t][b], r: ratio(th[t][f], th[t][b]) })) }))
    .filter((p) => !c.fails || p.res.some((x) => x.r < need));
  const cell = (x) => `<div class="fd-pairs__cell"><span class="fd-pairs__aa" style="color:${toHex(over(x.fg, x.bg))};background:${toHex(x.bg)}">Aa</span><b>${fmtRatio(x.r)}</b>${passTag(x.r >= need, x.r >= need ? 'Pass' : 'Fail')}</div>`;
  const nm = (v) => `<code>${v.replace('--gk-', '')}</code>`;
  return `<div class="fd-pairs">
    <div class="fd-pairs__row fd-pairs__row--head"><span>Text on background</span><span>Light</span><span>Dark</span></div>
    ${rows.length ? rows.map((p) => `<div class="fd-pairs__row"><div class="fd-pairs__name"><span>${nm(p.f)} on ${nm(p.b)}</span><small>${p.use}</small></div>${p.res.map(cell).join('')}</div>`).join('')
      : `<div class="fd-pairs__none">${C.empty('check', 'Every pair passes', 'Nothing fails at this level and size.')}</div>`}
    <p class="fd-pairs__foot">Needs ${need} : 1 (${c.level}, ${c.size} text). Names without <code>--gk-</code>.</p></div>`;
};

export default {
  /* ================= Colours ================= */
  colors: {
    title: 'Colours',
    lead: 'Every colour is a CSS variable with a light and a dark value. Use the variable, never the hex code, and your page switches themes and brands for free. The values below are read live, so flip the theme and watch them change.',
    examples: COLOR_GROUPS.map(swatchExample),
    notes: `<h2>Good to know</h2>
      <ul>
        <li>Write <code>var(--gk-card)</code> instead of <code>#ffffff</code>. That one habit is what makes dark mode work.</li>
        <li>Pair each colour with its partner: <code>--gk-accent</code> with <code>--gk-accent-ink</code>, <code>--gk-good-text</code> with <code>--gk-good-soft</code>, <code>--gk-bad</code> with <code>--gk-bad-ink</code>.</li>
        <li>To change a colour, see <a href="#/start/theming">Theme &amp; brand</a>.</li>
      </ul>`,
  },

  /* ================= Typography ================= */
  type: {
    title: 'Typography',
    lead: 'One font and seven sizes. Fewer sizes make a page feel calm and tidy, and each size has a clear job.',
    examples: [
      {
        title: 'Type scale',
        desc: 'Type your own words and pick a weight to see them at every size.',
        stage: { height: 360, center: false },
        controls: [
          { type: 'text', key: 'text', label: 'Sample text', value: 'Plan the week together' },
          { type: 'seg', key: 'weight', label: 'Weight', options: WEIGHTS, value: '650' },
        ],
        html: (c) => `<div class="fd-scale">${TYPE.map(([name, use]) => `<div class="fd-scale__row" data-var="${name}">
            <div class="fd-scale__meta"><b>${name}</b><small data-val></small><span>${use}</span></div>
            <div class="fd-scale__sample" style="font-size:var(${name});font-weight:${c.weight}">${esc(c.text)}</div></div>`).join('')}</div>`,
        mount: (stage) => {
          fillValues(stage);
          M.slide(stage.querySelectorAll('.fd-scale__row'), { stagger: 0.05 });
        },
        update: (stage, c) => stage.querySelectorAll('.fd-scale__sample').forEach((s) => { s.textContent = c.text; s.style.fontWeight = c.weight; }),
        code: (c) => [
          { label: 'CSS', lang: 'css', code: `.page-title { font-size: var(--gk-fs-2xl); font-weight: ${c.weight}; letter-spacing: -.03em; }
.card-title { font-size: var(--gk-fs-md); font-weight: ${c.weight}; }
.caption    { font-size: var(--gk-fs-xs); color: var(--gk-muted); }` },
          { label: 'HTML', lang: 'html', code: `<h1 class="page-title">${esc(c.text)}</h1>` },
        ],
      },
      {
        title: 'The font',
        desc: 'Everything uses <code>--gk-font</code>. The default is Plus Jakarta Sans for English and Anuphan for Thai, with the system font as a fallback.',
        stage: { height: 220 },
        html: () => `<div class="fd-font" data-var="--gk-font">
          <div class="fd-font__big">Aa</div>
          <div class="fd-font__info">
            <small data-val></small>
            <p class="fd-font__abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>กขฃคฆงจฉชซญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ<br>0123456789 &amp; ? ! % ฿</p>
            <div class="fd-font__weights">${[400, 500, 600, 700, 800].map((w) => `<span style="font-weight:${w}">${w}</span>`).join('')}</div>
          </div></div>`,
        mount: (stage) => {
          fillValues(stage);
          M.rise(stage.querySelectorAll('.fd-font__big, .fd-font__info > *'), { stagger: 0.07 });
        },
        code: [
          { label: 'CSS', lang: 'css', code: `/* load the font, then point --gk-font at it */
@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anuphan:wght@400;500;600;700&display=swap");

:root { --gk-font: "Plus Jakarta Sans", "Anuphan", system-ui, sans-serif; }` },
        ],
      },
      {
        title: 'Title reveal',
        desc: 'Big titles can roll in letter by letter with <code>title()</code> from the motion package. Each word hides its letters until they rise into place.',
        stage: { height: 220 },
        controls: [
          { type: 'text', key: 'text', label: 'Title', value: 'Good morning, team' },
          { type: 'range', key: 'stagger', label: 'Gap between letters', min: 0.005, max: 0.08, step: 0.005, value: 0.022, unit: 's' },
          { type: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 20, step: 1, value: 6, unit: '°' },
          { type: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.6, step: 0.05, value: 0.85, unit: 's' },
        ],
        html: (c) => `<h1 class="fd-title">${esc(c.text)}</h1>`,
        mount: (stage, c) => { M.title(stage.querySelector('.fd-title'), { stagger: c.stagger, tilt: c.tilt, duration: c.duration }); },
        code: (c) => [
          { label: 'JS', lang: 'js', code: `import { title, retitle } from '@gecko-ui-kit/motion'

const h1 = document.querySelector('h1')
title(h1, { stagger: ${c.stagger}, tilt: ${c.tilt}, duration: ${c.duration} })

// later: change the words and play it again
retitle(h1, 'See you tomorrow')` },
          { label: 'HTML', lang: 'html', code: `<h1>${esc(c.text)}</h1>` },
          { label: 'CSS', lang: 'css', code: `/* already in @gecko-ui-kit/motion/motion.css */
.gk-word { display: inline-block; overflow: hidden; }
.gk-ch   { display: inline-block; }` },
        ],
      },
    ],
    api: [
      ['--gk-font', 'The font family for everything.'],
      ['--gk-fs-xs … --gk-fs-2xl', 'The seven sizes: <code>--gk-fs-xs</code>, <code>--gk-fs-sm</code>, <code>--gk-fs</code>, <code>--gk-fs-md</code>, <code>--gk-fs-lg</code>, <code>--gk-fs-xl</code>, <code>--gk-fs-2xl</code>.'],
      ['title(el, opts)', 'Split-letter reveal. Options: <code>delay</code>, <code>stagger</code>, <code>tilt</code>, <code>duration</code>.'],
      ['retitle(el, text, opts)', 'Change the text and play the reveal again.'],
      ['split(el)', 'Only split the text into letters (returns them), so you can animate them your own way.'],
    ],
  },

  /* ================= Spacing & radius ================= */
  spacing: {
    title: 'Spacing & radius',
    lead: 'A short list of corner sizes and gaps. Using the same few steps everywhere is what makes a layout look lined up, even when you cannot say why.',
    examples: [
      {
        title: 'Corner radius',
        desc: 'Small things get small corners, big things get bigger ones. Click a box to copy its variable.',
        stage: { height: 220 },
        html: () => `<div class="fd-radii">${RADII.map(([name, use]) => `<button type="button" class="fd-radius" data-var="${name}" title="Copy var(${name})">
            <i style="border-radius:var(${name})"></i><b>${name}</b><small data-val></small><span>${use}</span></button>`).join('')}</div>`,
        mount: (stage) => {
          fillValues(stage);
          M.rise(stage.querySelectorAll('.fd-radius'), { stagger: 0.05 });
          stage.addEventListener('click', (e) => { const b = e.target.closest('[data-var]'); if (b) copy(`var(${b.dataset.var})`, b); });
        },
        code: [{ label: 'CSS', lang: 'css', code: `.gk-tag    { border-radius: var(--gk-r-xs); }
.gk-input  { border-radius: var(--gk-r); }
.gk-card   { border-radius: var(--gk-r-lg); }
.avatar { border-radius: var(--gk-r-full); }` }],
      },
      {
        title: 'Spacing scale',
        desc: 'The small square is the real size. The bar is drawn eight times bigger so the steps are easy to compare.',
        stage: { height: 320, center: false },
        html: () => `<div class="fd-spaces">${SPACES.map(([name, use]) => `<button type="button" class="fd-space" data-var="${name}" title="Copy var(${name})">
            <span class="fd-space__meta"><b>${name}</b><small data-val></small></span>
            <span class="fd-space__real"><i style="width:var(${name});height:var(${name})"></i></span>
            <span class="fd-space__bar"><i style="width:calc(var(${name}) * 8)"></i></span>
            <span class="fd-space__use">${use}</span></button>`).join('')}</div>`,
        mount: (stage) => {
          fillValues(stage);
          M.slide(stage.querySelectorAll('.fd-space'), { stagger: 0.04 });
          M.growX(stage.querySelectorAll('.fd-space__bar i'), { delay: 0.2 });
          stage.addEventListener('click', (e) => { const b = e.target.closest('[data-var]'); if (b) copy(`var(${b.dataset.var})`, b); });
        },
        code: [{ label: 'CSS', lang: 'css', code: `.gk-card    { padding: var(--gk-s-5); }
.gk-toolbar { display: flex; gap: var(--gk-s-3); }
.gk-grid    { display: grid; gap: var(--gk-gap); }
.section + .section { margin-top: var(--gk-s-8); }` }],
      },
      {
        title: 'Put them together',
        desc: 'Change the padding, corners and gap of this card. Notice how matching steps keep it looking neat.',
        stage: { height: 280 },
        controls: [
          { type: 'seg', key: 'pad', label: 'Padding', options: [['s-3', '12'], ['s-4', '16'], ['s-5', '20'], ['s-6', '24'], ['s-8', '32']], value: 's-5' },
          { type: 'seg', key: 'rad', label: 'Radius', options: [['r-sm', 'sm'], ['r', 'base'], ['r-lg', 'lg'], ['r-xl', 'xl']], value: 'r-lg' },
          { type: 'seg', key: 'gap', label: 'Gap', options: [['s-2', '8'], ['s-3', '12'], ['s-4', '16']], value: 's-3' },
        ],
        html: () => `<div class="fd-try">
          <div class="fd-try__head"><span class="fd-try__icon">${icon('calendar')}</span><div><b>Team offsite</b><small>Friday · 10:00</small></div></div>
          <p>Bring ideas for the spring launch. Lunch is on us.</p>
          <div class="fd-try__foot">${C.tag('Confirmed', 'good')}${C.btn('Open', { size: 'sm', iconRight: 'arrowR' })}</div>
        </div>`,
        mount: (stage, c) => { applyBox(stage, c); M.rise(stage.querySelector('.fd-try')); },
        update: (stage, c) => applyBox(stage, c),
        code: (c) => [{ label: 'CSS', lang: 'css', code: `.event-card {
  display: flex;
  flex-direction: column;
  padding: var(--gk-${c.pad});
  gap: var(--gk-${c.gap});
  border-radius: var(--gk-${c.rad});
  background: var(--gk-card);
  border: 1px solid var(--gk-line);
}` }],
      },
    ],
    api: [
      ['--gk-r-xs, --gk-r-sm, --gk-r, --gk-r-lg, --gk-r-xl, --gk-r-full', 'Corner sizes, from tags up to pills.'],
      ['--gk-s-1 … --gk-s-8', 'Spacing steps of 4px: 4, 8, 12, 16, 20, 24 and 32.'],
      ['--gk-gap', 'The default gap between cards in a grid.'],
    ],
  },

  /* ================= Shadows ================= */
  shadows: {
    title: 'Shadows',
    lead: 'Three shadows for three heights. The higher something floats, the softer and wider its shadow. In dark mode they get deeper, because light shadows disappear on a dark page.',
    examples: [
      {
        title: 'Three depths',
        desc: 'Hover a card (with a mouse) to see it lift. <code>data-lift</code> sets how far it moves.',
        stage: { height: 260, dots: false },
        controls: [
          { type: 'range', key: 'lift', label: 'Lift distance', min: -16, max: 0, step: 1, value: -6, unit: 'px' },
          { type: 'switch', key: 'grow', label: 'Deeper shadow on hover', value: true },
        ],
        html: (c) => `<div class="fd-shadows ${c.grow ? 'gk-is-grow' : ''}">${SHADOWS.map(([name, label, use]) => `<div class="fd-sh" data-lift="${c.lift}" style="--fd-sh:var(${name});--fd-sh-hover:var(${HOVER[name]})">
            <b>${label}</b><code>${name}</code><p>${use}</p></div>`).join('')}</div>`,
        mount: (stage) => { M.rise(stage.querySelectorAll('.fd-sh'), { stagger: 0.08 }); M.lift(stage); },
        code: (c) => [
          { label: 'HTML', lang: 'html', code: `<div class="gk-card" data-lift="${c.lift}">Resting</div>
<div class="gk-menu">Raised</div>
<div class="gk-modal">Floating</div>` },
          { label: 'CSS', lang: 'css', code: `.gk-card  { box-shadow: var(--gk-shadow-1); transition: box-shadow .3s; }
${c.grow ? '.gk-card:hover { box-shadow: var(--gk-shadow-2); }\n' : ''}.gk-menu  { box-shadow: var(--gk-shadow-2); }
.gk-modal { box-shadow: var(--gk-shadow-3); }` },
          { label: 'JS', lang: 'js', code: `import { lift } from '@gecko-ui-kit/motion'

lift(document)   // every [data-lift] rises on hover (mouse and trackpad only)
// bindAll(root) from @gecko-ui-kit/components does this for you` },
        ],
      },
    ],
    api: [
      ['--gk-shadow-1', 'Resting: cards, inputs, tiles.'],
      ['--gk-shadow-2', 'Raised: hover, popovers, menus, dropdowns.'],
      ['--gk-shadow-3', 'Floating: modals, drawers, toasts.'],
      ['lift(root, y)', 'Every <code>[data-lift]</code> inside <code>root</code> rises by <code>y</code> px on hover (default <code>-4</code>, or the value of <code>data-lift</code>). Skipped on touch screens and with reduced motion.'],
    ],
  },

  /* ================= Article text ================= */
  prose: {
    title: 'Article text',
    lead: 'For long text you do not build piece by piece: help pages, terms, a listing\'s description, HTML from a CMS or Markdown. Put <code>gk-prose</code> on the box around it, and the plain tags inside get calm, readable spacing.',
    examples: [
      {
        title: 'An article',
        desc: 'Headings, paragraphs, lists, links, a quote, code, a table and a divider. Thai text gets taller lines for its vowel and tone marks. Lines stop at about 68 characters.',
        stage: { height: 520, center: false, dots: false },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['md', 'Normal'], ['lg', 'Large']], value: 'md' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'width', label: 'Line length', options: [['68ch', 'Easy to read'], ['none', 'Full width']], value: '68ch' },
        ],
        html: (c) => `<div class="fd-prose"><article class="${proseClass(c)}" lang="${c.lang}"${c.width === 'none' ? ' style="--gk-prose-measure:none"' : ''}>${PROSE[c.lang]}</article></div>`,
        mount: (stage) => { M.rise(stage.querySelectorAll('.gk-prose > *'), { stagger: 0.03, y: 10 }); },
        code: (c) => [
          { label: 'HTML', lang: 'html', code: `<article class="${proseClass(c)}" lang="${c.lang}">
  <h2>${c.lang === 'th' ? 'ก่อนรับรถ' : 'Before you pick up the bike'}</h2>
  <p>${c.lang === 'th' ? 'ทุกทริปเริ่มแบบเดียวกัน …' : 'Most trips start the same way …'}</p>
  <ul><li>…</li></ul>
  <blockquote><p>…</p><cite>…</cite></blockquote>
  <table>…</table>
</article>` },
          { label: 'JS', lang: 'js', code: `import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/tokens/prose.css'   // only pages with long text need it

// HTML from your CMS or Markdown: clean it first, gk-prose only styles it
article.innerHTML = cleanHtml` },
          { label: 'CSS', lang: 'css', code: c.width === 'none' ? `/* full width: no line limit */
.gk-prose { --gk-prose-measure: none; }` : `/* lines stop at about 68 characters (the default) */
.gk-prose { --gk-prose-measure: 68ch; }` },
        ],
      },
    ],
    api: [
      ['.gk-prose', 'Styles the plain tags inside: <code>h1</code>–<code>h6</code>, <code>p</code>, lists, links, <code>blockquote</code>, <code>code</code> / <code>pre</code>, tables (they scroll inside themselves on phones), images, <code>figure</code>, <code>hr</code>.'],
      ['.gk-prose--sm / .gk-prose--lg', 'Smaller (14px) or larger (18px) text. The default is 16px.'],
      ['lang="th"', 'On <code>&lt;html&gt;</code>, the article or a paragraph: taller lines (1.9 instead of 1.75) so Thai marks above and below have room.'],
      ['--gk-prose-measure', 'Longest line (<code>68ch</code>); <code>none</code> for full width. Also <code>--gk-prose-fs</code>, <code>--gk-prose-lh</code>, <code>--gk-prose-lh-th</code>, <code>--gk-prose-gap</code>, <code>--gk-prose-mono</code>.'],
    ],
  },

  /* ================= Icons ================= */
  icons: {
    title: 'Icons',
    lead: `${ICONS.length} simple line icons, drawn on a 24 × 24 grid. They use the text colour, so they always match the words next to them.`,
    examples: [
      {
        title: 'Every icon',
        desc: 'Search by name and click an icon to copy the code for it.',
        stage: { height: 480, center: false },
        controls: [
          { type: 'range', key: 'size', label: 'Size', min: 14, max: 40, step: 1, value: 22, unit: 'px' },
          { type: 'range', key: 'stroke', label: 'Stroke', min: 1, max: 2.6, step: 0.1, value: 1.7 },
        ],
        html: () => `<div class="fd-iconbox">
          <div class="fd-iconbox__bar">${C.searchbox('Search icons…')}<small class="fd-iconbox__count"><b>${ICONS.length}</b> icons</small></div>
          <div class="fd-icons">${ICONS.map((n) => `<button type="button" class="fd-ic" data-name="${esc(n)}" title="Copy icon('${esc(n)}')">${icon(n)}<small>${esc(n)}</small></button>`).join('')}</div>
          <div class="fd-iconbox__empty" hidden>${C.empty('search', 'No icons match', 'Try a shorter or different word.')}</div>
        </div>`,
        mount: (stage, c) => {
          applyIcons(stage, c);
          const cells = M.$$('.fd-ic', stage);
          const count = stage.querySelector('.fd-iconbox__count b');
          const none = stage.querySelector('.fd-iconbox__empty');
          M.count(count, cells.length, (v) => Math.round(v), { duration: 0 }); // remember the starting number
          M.rise(cells, { stagger: 0.006, y: 14, duration: 0.6 });
          stage.querySelector('.gk-searchbox input').addEventListener('input', (e) => {
            const q = e.target.value.trim().toLowerCase();
            const shown = cells.filter((b) => { const on = !q || b.dataset.name.toLowerCase().includes(q); b.hidden = !on; return on; });
            M.gsap.killTweensOf(cells);
            M.slide(shown, { y: 8, stagger: 0.008 });
            M.count(count, shown.length, (v) => Math.round(v), { duration: 0.4 });
            none.hidden = shown.length > 0;
          });
          stage.addEventListener('click', (e) => { const b = e.target.closest('.fd-ic'); if (b) copy(`icon('${b.dataset.name}')`, b); });
        },
        update: (stage, c) => applyIcons(stage, c),
        code: (c) => [
          { label: 'JS', lang: 'js', code: `import { icon, ICONS, register } from '@gecko-ui-kit/icons'

button.innerHTML = icon('search', '', { stroke: ${c.stroke} }) + '<span>Search</span>'

console.log(ICONS)          // every icon name

// add your own (24 × 24, drawn with strokes)
register('rocket', '<path d="M5 19l4-4M14 4c4 0 6 2 6 6l-7 7-6-6z"/>')` },
          { label: 'CSS', lang: 'css', code: `/* icons are 18px by default; change the size with CSS */
.gk-toolbar svg.gk-ico { width: ${c.size}px; height: ${c.size}px; }
/* they follow the text colour */
.danger { color: var(--gk-bad); }` },
        ],
      },
      {
        title: 'Inline or sprite',
        desc: 'Inline (the default) puts every icon\'s drawing into the page each time. Sprite mode writes each icon once and points at it, so a page with many repeated icons has less HTML.',
        stage: { height: 360, center: false },
        controls: [
          { type: 'seg', key: 'mode', label: 'Mode', options: [['inline', 'Inline'], ['sprite', 'Sprite']], value: 'inline' },
          { type: 'seg', key: 'set', label: 'Sprite holds', options: [['used', 'Icons used'], ['all', 'Every icon']], value: 'used' },
        ],
        html: (c) => {
          const sprite = c.mode === 'sprite' ? iconSprite(c.set === 'all' ? undefined : SPRITE_ICONS) : '';
          const page = sprite + spriteRows(c.mode);
          const other = c.mode === 'sprite' ? spriteRows('inline') : iconSprite(c.set === 'all' ? undefined : SPRITE_ICONS) + spriteRows('sprite');
          return `<div class="fd-sprite">
            <p class="fd-sprite__sum"><b>${kB(page)}</b> of HTML for these 24 rows <small>(${c.mode === 'sprite' ? 'inline' : 'sprite'} would be ${kB(other)})</small></p>
            ${page}
          </div>`;
        },
        code: (c) => c.mode === 'inline' ? [
          { label: 'JS', lang: 'js', code: `import { icon } from '@gecko-ui-kit/icons'

// inline (the default): every icon carries its own drawing
row.innerHTML = icon('pin') + '<span>Place 1</span>' + icon('star')

// to switch to a sprite: setIconMode('sprite') and put iconSprite(${c.set === 'all' ? '' : JSON.stringify(SPRITE_ICONS).replace(/"/g, "'").replace(/,/g, ', ')}) in the page once` },
          { label: 'HTML', lang: 'html', code: `<svg class="gk-ico" viewBox="0 0 24 24" …><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>` },
        ] : [
          { label: 'JS', lang: 'js', code: `import { icon, iconSprite, setIconMode } from '@gecko-ui-kit/icons'

setIconMode('sprite')   // once, before drawing (on the server too)
// each icon once, at the top of <body>
document.body.insertAdjacentHTML('afterbegin', iconSprite(${c.set === 'all' ? '' : JSON.stringify(SPRITE_ICONS).replace(/"/g, "'").replace(/,/g, ', ')}))

row.innerHTML = icon('pin') + '<span>Place 1</span>' + icon('star')` },
          { label: 'HTML', lang: 'html', code: `<!-- once in the page -->
<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
  <symbol id="gk-i-pin" viewBox="0 0 24 24">…</symbol>${c.set === 'all' ? `
  … one <symbol> for every icon (${ICONS.length})` : `
  <symbol id="gk-i-star" viewBox="0 0 24 24">…</symbol> …`}
</svg>

<!-- each icon -->
<svg class="gk-ico" viewBox="0 0 24 24" …><use href="#gk-i-pin"/></svg>` },
        ],
      },
    ],
    api: [
      ['icon(name, cls, { stroke })', 'Returns the SVG as a string. <code>cls</code> adds a class; <code>stroke</code> sets the line width (default <code>1.7</code>). Unknown names show the sparkle icon.'],
      ['ICONS', 'An array with every icon name.'],
      ['register(name, paths)', 'Add a new icon or replace one. <code>paths</code> is the SVG inside, like <code>\'&lt;path d="…"/&gt;\'</code>.'],
      ['setIconMode(mode, { url })', '<code>\'inline\'</code> (default) or <code>\'sprite\'</code>: every later <code>icon()</code> points at the sprite with <code>&lt;use href="#gk-i-name"/&gt;</code>. With <code>url</code> it points at a sprite file on the same site instead (<code>/icons.svg#gk-i-name</code>), cached once for every page.'],
      ['iconSprite(names)', 'One hidden SVG with each icon once. Put it once at the top of <code>&lt;body&gt;</code>, or save it as the sprite file. Leave <code>names</code> out for every icon.'],
    ],
  },
  /* ================= Motion & easing ================= */
  motion: {
    title: 'Motion & easing',
    lead: 'How fast things move, and how they speed up and slow down. Four speeds and three curves, shared by CSS and JavaScript, so every animation in your app feels like part of the same family.',
    examples: [
      {
        title: 'Easing curves',
        desc: 'A curve says how a movement speeds up and slows down. The graph shows progress (up) over time (right); the dot and the box follow it. All four run together so you can compare them.',
        stage: { height: 300, center: false },
        controls: [
          { type: 'select', key: 'curve', label: 'Curve', options: CURVES.map((x) => [x.id, x.label]), value: 'ease' },
          { type: 'range', key: 'dur', label: 'Duration', min: 0.15, max: 1.5, step: 0.05, value: 0.8, unit: 's' },
          { type: 'switch', key: 'rm', label: 'Reduced motion preview', value: false },
        ],
        html: (c) => `<div class="fd-curves">${CURVES.map((cv) => curveCard(cv, cv.id === c.curve)).join('')}</div>
          ${isRM(c) ? '<p class="fd-note">Reduced motion: nothing moves, everything is shown where it ends.</p>' : ''}`,
        mount: (stage, c) => {
          const cards = CURVES.map((cv) => { const el = stage.querySelector(`[data-id="${cv.id}"]`); return { fn: curveFn(cv), el, dot: el.querySelector('.fd-curve__dot'), car: el.querySelector('.fd-track__car') }; });
          const draw = (t) => cards.forEach((k) => { const v = k.fn(t); k.dot.setAttribute('cx', gx(t).toFixed(1)); k.dot.setAttribute('cy', gy(v).toFixed(1)); k.car.style.left = `${v * 100}%`; });
          M.rise(cards.map((k) => k.el), { stagger: 0.06, y: 14 });
          if (isRM(c)) { draw(1); return null; }
          const p = { t: 0 }; draw(0);
          const tl = M.gsap.timeline({ repeat: -1, repeatDelay: 0.9, delay: 0.5 }).to(p, { t: 1, duration: c.dur, ease: 'none', onUpdate: () => draw(p.t) });
          return () => tl.kill();
        },
        code: (c) => {
          const cv = curveOf(c.curve);
          return [
            { label: 'CSS', lang: 'css', code: `.panel {
  transition: transform ${c.dur}s ${cv.css};
}
/* or with a speed token: transition: transform var(--gk-dur-3) ${cv.css}; */${c.rm ? `

/* reduced motion: base.css already does this for every gk- piece; add it for your own */
@media (prefers-reduced-motion: reduce) {
  .panel { transition-duration: .001ms; }
}` : ''}` },
            { label: 'JS', lang: 'js', code: `import { gsap } from 'gsap'
import { D${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // preview: act as if the phone or computer asked for less motion
` : ''}
// '${cv.gsap}' is GSAP's name for the same feel as ${cv.css}
gsap.to(panel, { x: 240, duration: D(${c.dur}), ease: '${cv.gsap}' })${c.rm ? '   // D() gives 0: it jumps to the end' : '   // D() gives 0 with reduced motion'}` },
          ];
        },
      },
      {
        title: 'Four speeds',
        desc: 'Small things move fast, big things take a little longer. Each box races with one speed token; the times are read live from the CSS, so your own values show here.',
        stage: { height: 260, center: false },
        controls: [
          { type: 'seg', key: 'curve', label: 'Curve', options: CURVES.map((x) => [x.id, x.label]), value: 'ease' },
          { type: 'switch', key: 'rm', label: 'Reduced motion preview', value: false },
        ],
        html: () => `<div class="fd-ladder">${DURS.map(([name, label, use]) => `<div class="fd-ladder__row" data-var="${name}">
            <div class="fd-ladder__meta"><b>${label} <code>${name}</code></b><small><span data-val></span> · ${use}</small></div>${track()}</div>`).join('')}</div>`,
        mount: (stage, c) => {
          fillValues(stage);
          const fn = curveFn(curveOf(c.curve));
          const rows = M.$$('.fd-ladder__row', stage).map((r) => ({ car: r.querySelector('.fd-track__car'), d: durOf(r.dataset.var) }));
          M.slide(stage.querySelectorAll('.fd-ladder__meta'), { stagger: 0.05 });
          if (isRM(c)) { rows.forEach((r) => (r.car.style.left = '100%')); return null; }
          const tl = M.gsap.timeline({ repeat: -1, repeatDelay: 1, delay: 0.5 });
          rows.forEach((r) => tl.fromTo(r.car, { left: '0%' }, { left: '100%', duration: r.d, ease: fn }, 0));
          return () => tl.kill();
        },
        code: (c) => {
          const cv = curveOf(c.curve);
          return [
            { label: 'CSS', lang: 'css', code: `.button   { transition: background var(--gk-dur-1) ${cv.css}; }
.switch i { transition: transform var(--gk-dur-2) ${cv.css}; }
.menu     { transition: transform var(--gk-dur-3) ${cv.css}, opacity var(--gk-dur-3); }
.page     { transition: opacity var(--gk-dur-4) ${cv.css}; }${c.rm ? `

/* reduced motion: base.css does this for gk- pieces; add it for your own */
@media (prefers-reduced-motion: reduce) {
  .button, .switch i, .menu, .page { transition-duration: .001ms; }
}` : ''}` },
            { label: 'JS', lang: 'js', code: `import { gsap } from 'gsap'
import { D } from '@gecko-ui-kit/motion'

// read a speed token, so JS and CSS stay in step
const css = getComputedStyle(document.documentElement)
const calm = parseFloat(css.getPropertyValue('--gk-dur-3'))   // 0.4

gsap.to(menu, { y: 0, opacity: 1, duration: D(calm), ease: '${cv.gsap}' })${c.rm ? '\n// with reduced motion D() gives 0, so the menu simply appears' : ''}` },
          ];
        },
      },
      {
        title: 'Same feel in CSS and GSAP',
        desc: 'The top box uses a CSS transition with the token, the bottom one a GSAP tween with the matching name: they move alike. The speed buttons (like <b>Slow · 1× · Fast</b> in the playground\'s top bar) only change GSAP; reduced motion stops both.',
        stage: { height: 200, center: false },
        controls: [
          { type: 'select', key: 'curve', label: 'Curve', options: CURVES.slice(0, 3).map((x) => [x.id, `${x.label} · ${x.gsap}`]), value: 'ease' },
          { type: 'seg', key: 'speed', label: 'GSAP speed', options: SPEEDS, value: '1' },
          { type: 'switch', key: 'rm', label: 'Reduced motion preview', value: false },
        ],
        html: (c) => {
          const cv = curveOf(c.curve);
          return `<div class="fd-pair">
            <div class="fd-pair__row"><div class="fd-pair__meta"><b>CSS transition</b><code>var(--gk-dur-4) ${cv.css}</code></div>${track()}</div>
            <div class="fd-pair__row"><div class="fd-pair__meta"><b>GSAP</b><code>ease: '${cv.gsap}'${c.speed === '1' ? '' : ` · speed(${c.speed})`}</code></div>${track()}</div></div>`;
        },
        mount: (stage, c) => {
          const cv = curveOf(c.curve), rm = isRM(c), dur = durOf('--gk-dur-4'), sp = +c.speed;
          const [cssCar, gsCar] = M.$$('.fd-track__car', stage);
          cssCar.style.transition = rm ? 'none' : `left var(--gk-dur-4) ${cv.css}`;
          let end = false, timer = 0, tw = null;
          const go = () => {
            if (!stage.isConnected) return;
            end = !end;
            cssCar.style.left = end ? '100%' : '0%';
            tw?.kill(); tw = M.gsap.to(gsCar, { left: end ? '100%' : '0%', duration: rm ? 0 : dur, ease: cv.gsap }); tw.timeScale(sp);
            if (!rm) timer = setTimeout(go, (dur / Math.min(1, sp) + 1) * 1000);
          };
          timer = setTimeout(go, 450);
          return () => { clearTimeout(timer); tw?.kill(); };
        },
        code: (c) => {
          const cv = curveOf(c.curve);
          return [
            { label: 'JS', lang: 'js', code: `import { gsap } from 'gsap'
import { D, speed${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'

gsap.to(box, { x: 240, duration: D(0.6), ease: '${cv.gsap}' })   // = var(--gk-dur-4) ${cv.css}

${c.speed === '1' ? 'speed(1)     // normal; speed(0.4) is slow motion, speed(2) twice as fast' : `speed(${c.speed})   // every GSAP animation at ${c.speed}× (CSS transitions keep their own time)`}${c.rm ? `
reduceMotion(true)   // act as if the OS asked for less motion: D() gives 0, RM() is true
// reduceMotion(null) follows the OS setting again` : ''}` },
            { label: 'CSS', lang: 'css', code: `.box {
  transition: transform var(--gk-dur-4) ${cv.css};
}
.box.is-open { transform: translateX(240px); }${c.rm ? `

@media (prefers-reduced-motion: reduce) {
  .box { transition-duration: .001ms; }   /* the OS setting; reduceMotion() is JS only */
}` : ''}` },
          ];
        },
      },
    ],
    api: [
      ['--gk-dur-1 … --gk-dur-4', 'Speeds: <code>.15s</code> hover and colour, <code>.25s</code> toggles and tabs, <code>.4s</code> menus and panels, <code>.6s</code> page changes and big reveals.'],
      ['--gk-ease', '<code>cubic-bezier(.22, 1, .36, 1)</code>: quick start, soft landing. The default for almost everything. GSAP: <code>power4.out</code>.'],
      ['--gk-ease-in-out', '<code>cubic-bezier(.65, 0, .35, 1)</code>: soft start and soft end, for moving across the screen. GSAP: <code>power2.inOut</code>.'],
      ['--gk-ease-spring', '<code>cubic-bezier(.34, 1.56, .64, 1)</code>: goes a little past the end and settles back. GSAP: <code>back.out(1.7)</code>.'],
      ['D(seconds)', 'A duration (or delay) that becomes <code>0</code> with reduced motion. Wrap every GSAP duration in it.'],
      ['RM()', '<code>true</code> when motion should be skipped: the OS setting, or <code>reduceMotion(true)</code>.'],
      ['reduceMotion(on)', 'Force reduced motion on (<code>true</code>), off (<code>false</code>), or follow the OS again (<code>null</code>).'],
      ['speed(x)', 'Play every GSAP animation x times as fast. The playground\'s Slow · 1× · Fast buttons call <code>speed(0.4)</code>, <code>speed(1)</code> and <code>speed(2)</code>.'],
    ],
    notes: `<h2>Rules of thumb</h2>
      <ul>
        <li>Small and near is fast (<code>--gk-dur-1</code>, <code>--gk-dur-2</code>); big and far is slower (<code>--gk-dur-3</code>, <code>--gk-dur-4</code>). Past .6s an app starts to feel slow.</li>
        <li>Things that arrive use <code>--gk-ease</code>. Things that leave may go a little faster than they came.</li>
        <li>Keep the spring for small happy moments (a like, a badge). On a big panel it feels wobbly.</li>
        <li>Reduced motion: <code>base.css</code> cuts CSS transitions on <code>gk-</code> pieces; in GSAP use <code>D()</code>. A quick fade is fine, sliding and bouncing are not.</li>
        <li>The kit's own animations mostly use GSAP's <code>power2.out</code>, <code>power3.out</code>, <code>expo.out</code> and <code>back.out(2)</code>: the same family as these curves.</li>
      </ul>`,
  },

  /* ================= States & focus ================= */
  states: {
    title: 'States & focus',
    lead: 'How a piece looks at rest, under the mouse, while pressed, with keyboard focus, when chosen and when switched off. Clear, matching states tell people what they can click and where they are.',
    examples: [
      {
        title: 'Every state side by side',
        desc: 'Hover, pressed and focus are held still here so you can compare them. A dash means the piece has no such state.',
        stage: { height: 380, center: false },
        controls: [
          { type: 'select', key: 'comp', label: 'Component', options: [['all', 'All of them'], ...Object.entries(ST).map(([k, v]) => [k, v.label])], value: 'all' },
          { type: 'select', key: 'state', label: 'State', options: [['all', 'All states'], ...ST_STATES], value: 'all' },
          { type: 'switch', key: 'dark', label: 'Dark preview', value: false },
          { type: 'select', key: 'ring', label: 'Focus ring colour', options: RINGS, value: 'accent' },
        ],
        html: (c) => {
          const comps = c.comp === 'all' ? Object.keys(ST) : [c.comp];
          const states = c.state === 'all' ? ST_STATES : ST_STATES.filter(([s]) => s === c.state);
          const ring = ringVar(c.ring);
          return `<div class="fd-st"${c.dark ? ' data-theme="dark"' : ''} style="--fd-n:${states.length};--fd-m:${Math.min(states.length, 3)}${ring ? `;--gk-focus:${ring}` : ''}" inert>
            <div class="fd-st__row fd-st__row--head"><span></span>${states.map(([, l]) => `<small>${l}</small>`).join('')}</div>
            ${comps.map((k) => `<div class="fd-st__row"><b class="fd-st__name">${ST[k].label}</b>${states.map(([s, l]) => {
              const na = ST[k].na.includes(s), same = ST[k].same.includes(s);
              return `<div class="fd-st__cell${na ? ' gk-is-na' : ''}"><div class="fd-st__demo">${na ? '<span class="fd-st__dash">—</span>' : ST[k].el(s)}</div><small>${l}${same ? '<em>same as rest</em>' : ''}</small></div>`;
            }).join('')}</div>`).join('')}
          </div>`;
        },
        mount: (stage) => { M.slide(stage.querySelectorAll('.fd-st__row'), { stagger: 0.04 }); },
        code: (c) => {
          const comps = c.comp === 'all' ? Object.keys(ST) : [c.comp];
          const states = c.state === 'all' ? ST_STATES.map(([s]) => s) : [c.state];
          const ring = ringVar(c.ring);
          const css = [];
          if (ring) css.push(`:root { --gk-focus: ${ring}; }   /* one colour for every focus ring */`, '');
          let ringShown = false;
          for (const k of comps) {
            const lines = states.map((s) => { const v = stCss(k, s); if (v === FOCUS_CSS) { if (ringShown) return null; ringShown = true; } return v; }).filter(Boolean);
            if (lines.length) css.push(`/* ${ST[k].label} */`, ...lines, '');
          }
          if (!css.length) css.push(`/* ${ST[comps[0]].label} has no "${states[0]}" state */`);
          const marks = [...new Set(comps.flatMap((k) => states.filter((s) => !ST[k].na.includes(s)).map((s) => ST[k].html(s))))];
          const inner = (marks.length ? marks : ['<!-- no such state -->']).map((m) => (c.dark ? '  ' : '') + m).join('\n');
          const live = states.some((s) => ['hover', 'press', 'focus'].includes(s));
          return [
            { label: 'CSS', lang: 'css', code: `/* already in @gecko-ui-kit/components and tokens: shown so your own pieces can match */\n${css.join('\n').trim()}` },
            { label: 'HTML', lang: 'html', code: `${c.dark ? '<section data-theme="dark">   <!-- dark works on any box, not only <html> -->\n' : ''}${inner}${c.dark ? '\n</section>' : ''}${live ? '\n<!-- hover, pressed and focus come from the mouse and keyboard: no extra markup -->' : ''}` },
          ];
        },
      },
      {
        title: 'Focus ring',
        desc: 'People who use the keyboard see where they are by this ring. Press <kbd>Tab</kbd> to walk through the row, or keep "Show on all" on to see every ring at once. It only shows for the keyboard, not after a mouse click.',
        stage: { height: 180 },
        controls: [
          { type: 'color', key: 'color', label: 'Ring colour', value: '#5b4cf0' },
          { type: 'range', key: 'w', label: 'Width', min: 1, max: 4, step: 0.5, value: 2, unit: 'px' },
          { type: 'range', key: 'off', label: 'Gap', min: 0, max: 4, step: 1, value: 2, unit: 'px' },
          { type: 'switch', key: 'all', label: 'Show on all', value: true },
        ],
        html: (c) => `<div class="fd-ring ${c.all ? 'gk-is-all' : ''}" style="${ringStyle(c)}">
            ${C.btn('Save')}${C.btn('Send', { variant: 'primary' })}${C.iconBtn('bell', 'Alerts')}
            <button type="button" class="gk-chip" aria-pressed="false">Design</button>${C.chk(true, 'Done')}${C.sw(true, 'Alerts')}</div>`,
        mount: (stage) => { M.rise(stage.querySelectorAll('.fd-ring > *'), { stagger: 0.04, y: 10 }); },
        update: (stage, c) => { const r = stage.querySelector('.fd-ring'); r.setAttribute('style', ringStyle(c)); r.classList.toggle('gk-is-all', c.all); },
        code: (c) => [{ label: 'CSS', lang: 'css', code: `:root {
  --gk-focus: ${c.color};        /* unset = follows --gk-accent in light and dark */
  --gk-focus-w: ${c.w}px;
  --gk-focus-offset: ${c.off}px;
}

/* base.css draws every ring with them */
:focus-visible {
  outline: var(--gk-focus-w) solid var(--gk-focus, var(--gk-accent));
  outline-offset: var(--gk-focus-offset);
}${c.all ? `

/* show the ring without a keyboard (screenshots, demos) */
.show-rings :is(button, a, input) {
  outline: var(--gk-focus-w) solid var(--gk-focus, var(--gk-accent));
  outline-offset: var(--gk-focus-offset);
}` : ''}` }],
      },
      {
        title: 'Selected colour',
        desc: 'One pair of variables colours every "chosen" marker at once: the segmented thumb, pressed chips, the tab line and the current page. Unset, each piece keeps its own look.',
        stage: { height: 220 },
        controls: [
          { type: 'switch', key: 'own', label: 'Use my own colour', value: true },
          { type: 'color', key: 'sel', label: 'Selected', value: '#ffb700' },
          { type: 'color', key: 'ink', label: 'Text on it', value: '#1a1a1a' },
        ],
        html: () => `<div class="fd-sel">${C.seg('fd-view', [['day', 'Day'], ['week', 'Week'], ['month', 'Month']], 'week')}
            ${C.chips([['all', 'All'], ['design', 'Design'], ['code', 'Code']], 'design', { name: 'fd-sel' })}
            ${C.tabs([['a', 'Overview'], ['b', 'Activity'], ['c', 'Settings']], 'a', { name: 'fd-sel-tabs' })}</div>`,
        mount: (stage, c) => { applySel(stage, c); M.rise(stage.querySelectorAll('.fd-sel > *'), { stagger: 0.06, y: 12 }); },
        update: (stage, c) => applySel(stage, c),
        code: (c) => [{ label: 'CSS', lang: 'css', code: `:root {
${c.own ? '' : '  /* unset: each piece keeps its own look. To colour them all: */\n'}  ${c.own ? '' : '/* '}--gk-selected: ${c.sel};${c.own ? '' : ' */'}
  ${c.own ? '' : '/* '}--gk-selected-ink: ${c.ink};${c.own ? '' : ' */'}
}` }],
      },
    ],
    api: [
      ['--gk-focus', 'Focus ring colour. Unset by default, so the ring follows <code>--gk-accent</code> in light and dark.'],
      ['--gk-focus-w', 'Ring width, <code>2px</code>.'],
      ['--gk-focus-offset', 'Gap between a piece and its ring, <code>2px</code>.'],
      ['--gk-selected, --gk-selected-ink', 'Colour, and text colour, of every chosen marker. Unset by default.'],
      ['aria-pressed / aria-checked / aria-selected', 'How the kit marks "chosen": chips and segments use <code>aria-pressed</code>, checkboxes and switches <code>aria-checked</code>, tabs <code>aria-selected</code>. Screen readers read them too.'],
      ['disabled', 'Use the real <code>disabled</code> attribute on buttons and inputs: it also blocks clicks and keyboard focus.'],
    ],
    notes: `<h2>Good to know</h2>
      <ul>
        <li>Never hide the focus ring without something just as clear in its place (inputs use a soft halo instead).</li>
        <li>Don't show "chosen" by colour alone when you can add a tick, a line or bolder text.</li>
        <li>Pressed: buttons, icon buttons and chips turn a shade darker (<code>filter: brightness(.93)</code>, so a button with its own colours keeps them); <code>pop()</code> from the motion package adds a bounce if you want one.</li>
        <li>Disabled: use the real <code>disabled</code> attribute. Buttons, chips and switches fade to half, inputs turn grey, and the pointer shows "not allowed".</li>
      </ul>`,
  },

  /* ================= Breakpoints & grid ================= */
  layout: {
    title: 'Breakpoints & grid',
    lead: 'The widths where layouts change, grids that wrap by themselves, boxes that respond to their own size, and room for a phone\'s notch. The main number to remember: <b>760px and below is a phone</b>.',
    examples: [
      {
        title: 'Where you are',
        desc: 'The bands the kit uses, from small phones to wide screens. The solid marker is this window (resize it and watch); the dashed one is the width you pick. Below: every width the packages switch at, lit when it is active now.',
        stage: { height: 300, center: false },
        controls: [{ type: 'range', key: 'w', label: 'Pretend width', min: 320, max: 1600, step: 10, value: 760, unit: 'px' }],
        html: (c) => `<div class="fd-ruler">
            <div class="fd-ruler__now"><span class="fd-ruler__big"><b data-now>0</b> px</span><span class="fd-ruler__band" data-band></span></div>
            <div class="fd-ruler__bar">
              ${BANDS.map((b, i) => { const f = i ? BANDS[i - 1].to + 1 : 0; return `<i class="fd-ruler__seg" style="left:${pct(f)};width:calc(${pct(Math.min(b.to, RULER_MAX))} - ${pct(f)});--c:var(--gk-hue-${b.hue})"></i>`; }).join('')}
              ${BANDS.slice(0, -1).map((b) => `<span class="fd-ruler__tick ${[760, 1279].includes(b.to) ? '' : 'gk-is-minor'}" style="left:${pct(b.to)}">${b.to === 1279 ? 1280 : b.to}</span>`).join('')}
              <span class="fd-ruler__you" style="left:0"><em>You</em></span>
              <span class="fd-ruler__fake" style="left:${pct(c.w)}"><em>${c.w}px</em></span>
            </div>
            <div class="fd-ruler__legend">${BANDS.map((b, i) => `<span data-i="${i}" style="--c:var(--gk-hue-${b.hue})"><i></i>${b.name}<small>${bandRange({ ...b, from: i ? BANDS[i - 1].to + 1 : 0 })}</small></span>`).join('')}</div>
            <div class="fd-bps">${BPS.map((bp, i) => `<div class="fd-bp" data-i="${i}"><span class="fd-bp__dot"></span><b>${bp.below ? '&lt;' : '≤'} ${bp.w}px</b><small>${bp.where}</small><p>${bp.what}</p></div>`).join('')}</div>
          </div>`,
        mount: (stage) => {
          const now = stage.querySelector('[data-now]'), you = stage.querySelector('.fd-ruler__you'), band = stage.querySelector('[data-band]');
          const legend = M.$$('.fd-ruler__legend > span', stage), bps = M.$$('.fd-bp', stage);
          const show = (first) => {
            const w = innerWidth, b = bandOf(w);
            M.count(now, w, (v) => Math.round(v), { duration: first ? 0.8 : 0.3 });
            M.gsap.to(you, { left: pct(w), duration: M.D(first ? 0.9 : 0.4), ease: 'power3.out' });
            band.textContent = `${b.name} · ${bandRange(b)}`; band.style.setProperty('--c', `var(--gk-hue-${b.hue})`);
            legend.forEach((s, i) => s.classList.toggle('gk-is-on', i === b.i));
            bps.forEach((r) => r.classList.toggle('gk-is-on', bpOn(BPS[+r.dataset.i], w)));
          };
          show(true);
          M.slide(bps, { stagger: 0.03 });
          let raf = 0;
          const onResize = () => { if (!stage.isConnected) { removeEventListener('resize', onResize); return; } cancelAnimationFrame(raf); raf = requestAnimationFrame(() => show(false)); };
          addEventListener('resize', onResize);
          return () => { removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
        },
        update: (stage, c) => {
          const fake = stage.querySelector('.fd-ruler__fake');
          fake.querySelector('em').textContent = `${c.w}px`;
          M.gsap.to(fake, { left: pct(c.w), duration: M.D(0.35), ease: 'power3.out' });
        },
        code: (c) => {
          const b = bandOf(c.w);
          return [
            { label: 'CSS', lang: 'css', code: `/* ${c.w}px is in "${b.name}" (${bandRange(b)}) */
@media ${bandQuery(b)} {
  .my-panel { padding: var(--gk-s-4); }
}

/* the kit's phone switch. Write the number: CSS variables don't work in @media */
@media (max-width: 760px) {
  .my-panel { padding: var(--gk-s-3); }
}` },
            { label: 'JS', lang: 'js', code: `import { config } from '@gecko-ui-kit/overlays'

const phone = matchMedia(\`(max-width: \${config.mobile}px)\`)   // 760
phone.matches   // ${c.w <= 760} at ${c.w}px wide
phone.addEventListener('change', (e) => {
  document.body.classList.toggle('is-phone', e.matches)
})` },
          ];
        },
      },
      {
        title: 'Responsive grid',
        desc: 'Cards fill the row and wrap by themselves: never narrower than the minimum, never more than the maximum in a row. No media queries, so it also works inside a narrow panel or a modal.',
        stage: { height: 300, center: false },
        controls: [
          { type: 'seg', key: 'max', label: 'Most in a row', options: [['2', '2'], ['3', '3'], ['4', '4']], value: '4' },
          { type: 'range', key: 'min', label: 'Narrowest card', min: 100, max: 280, step: 10, value: 150, unit: 'px' },
          { type: 'seg', key: 'gap', label: 'Gap', options: GAPS, value: 's-4' },
        ],
        html: () => `<div class="fd-rg"><div class="fd-rg__info"><b data-cols></b><span data-w></span></div>
            <div class="fd-rgrid">${Array.from({ length: 8 }, (_, i) => `<div class="fd-rgrid__card"><i style="--c:var(--gk-hue-${HUES[i]})"></i><b>Card ${i + 1}</b><small>${['Design', 'Code', 'Sales', 'Support'][i % 4]}</small></div>`).join('')}</div></div>`,
        mount: (stage, c) => {
          applyGrid(stage, c);
          M.rise(stage.querySelectorAll('.fd-rgrid__card'), { stagger: 0.04, y: 14 });
          const ro = new ResizeObserver(() => gridInfo(stage)); ro.observe(stage.querySelector('.fd-rgrid'));
          return () => ro.disconnect();
        },
        update: (stage, c) => applyGrid(stage, c),
        code: (c) => [{ label: 'CSS', lang: 'css', code: `.cards {
  --min: ${c.min}px;              /* a card is never narrower than this */
  --max: ${c.max};                  /* never more than ${c.max} in a row */
  --gap: var(--gk-${c.gap});
  display: grid;
  gap: var(--gap);
  grid-template-columns: repeat(auto-fill,
    minmax(max(var(--min), (100% - (var(--max) - 1) * var(--gap)) / var(--max)), 1fr));
}

/* or the kit's fixed grid: ${c.max} columns, one on phones (760px and below) */
/* <div class="gk-grid gk-grid--${c.max}">…</div> */` }],
      },
      {
        title: 'Container queries',
        desc: 'A media query looks at the window; a container query looks at the box a piece sits in. Change the box width: the card turns into a row once its box is wide enough, wherever the box is on the page. Several kit pieces (calendar, wizard, heatmap, pricing, ad slots, reviews…) work this way.',
        stage: { height: 280, center: false },
        controls: [
          { type: 'range', key: 'w', label: 'Box width', min: 200, max: 720, step: 10, value: 460, unit: 'px' },
          { type: 'range', key: 'at', label: 'Turn into a row at', min: 280, max: 560, step: 10, value: 380, unit: 'px' },
        ],
        html: (c) => `<style>${cqRule(c.at)}</style><div class="fd-cqbox" style="width:${c.w}px">
            <div class="fd-cqbox__bar"><span data-cqw></span><b data-cqmode></b></div>
            <article class="fd-cqcard"><div class="fd-cqcard__pic">${icon('calendar')}</div>
              <div class="fd-cqcard__text"><b>Spring launch</b><small>12 tasks · due Friday</small>${C.tag('On track', 'good')}</div>
              ${C.btn('Open', { size: 'sm', cls: 'fd-cqcard__btn' })}</article></div>`,
        mount: (stage, c) => {
          const box = stage.querySelector('.fd-cqbox');
          const ro = new ResizeObserver(() => cqInfo(stage, c)); ro.observe(box);
          M.rise(box);
          return () => ro.disconnect();
        },
        update: (stage, c, k) => {
          if (k === 'w') stage.querySelector('.fd-cqbox').style.width = `${c.w}px`;
          else { stage.querySelector('style').textContent = cqRule(c.at); M.pop(stage.querySelector('.fd-cqcard')); }
          cqInfo(stage, c);
        },
        code: (c) => [{ label: 'CSS', lang: 'css', code: `.card-holder {
  container: card / inline-size;   /* "measure my width" */
}
/* narrow: picture on top, button full width (the default) */
.card { display: grid; gap: var(--gk-s-3); }

/* when the holder is ${c.at}px or wider: one row */
@container card (min-width: ${c.at}px) {
  .card { grid-template-columns: 84px 1fr auto; align-items: center; }
}
/* the demo box asks for ${c.w}px → ${c.w - 4 >= c.at ? 'a row' : 'stacked'} (if the screen has room) */` }],
      },
      {
        title: 'Safe area (phones with a notch)',
        desc: 'With <code>viewport-fit=cover</code> your page runs under the notch and the home bar, and the <code>--gk-safe-*</code> variables say how much room to leave. This phone pretends to have one; the real numbers for your screen are under it.',
        stage: { height: 500 },
        controls: [
          { type: 'seg', key: 'turn', label: 'Phone', options: [['portrait', 'Upright'], ['landscape', 'Sideways']], value: 'portrait' },
          { type: 'switch', key: 'cover', label: 'viewport-fit=cover', value: true },
          { type: 'switch', key: 'pad', label: 'Pad with --gk-safe-*', value: true },
        ],
        html: (c) => phoneHTML(c),
        mount: (stage) => {
          const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;padding:var(--gk-safe-t) var(--gk-safe-r) var(--gk-safe-b) var(--gk-safe-l)';
          stage.append(probe); const cs = getComputedStyle(probe);
          stage.querySelector('[data-safe]').textContent = `top ${cs.paddingTop} · right ${cs.paddingRight} · bottom ${cs.paddingBottom} · left ${cs.paddingLeft}`;
          probe.remove();
          M.rise(stage.querySelector('.fd-phone'));
        },
        code: (c) => {
          const side = c.turn === 'landscape';
          return [
            { label: 'HTML', lang: 'html', code: `<meta name="viewport" content="width=device-width, initial-scale=1${c.cover ? ', viewport-fit=cover' : ''}">` },
            { label: 'CSS', lang: 'css', code: `/* ${c.cover ? 'the page runs under the notch: leave room with the safe-area variables' : 'without viewport-fit=cover the browser keeps the page clear of the notch, and the variables stay 0'} */
.topbar { padding-top: ${c.pad ? 'calc(10px + var(--gk-safe-t))' : '10px'}; }
.tabbar { padding-bottom: ${c.pad ? 'calc(6px + var(--gk-safe-b))' : '6px'}; }${side ? `
/* sideways, the notch sits on the left or the right */
.page { padding-left: ${c.pad ? 'calc(12px + var(--gk-safe-l))' : '12px'}; padding-right: ${c.pad ? 'calc(12px + var(--gk-safe-r))' : '12px'}; }` : ''}

/* the kit's shell, sheets and toasts already keep clear of it */` },
          ];
        },
      },
    ],
    api: [
      ['@media (max-width: 760px)', 'The phone layout. Write the number: CSS variables do not work inside <code>@media</code>.'],
      ['config.mobile', 'From <code>@gecko-ui-kit/overlays</code>, <code>760</code>. At this width and below, modals, drawers and menus open as bottom sheets.'],
      ['createShell({ mobile, railBreakpoint })', '<code>760</code> and <code>1280</code>: the phone layout, and the width under which the sidebar starts folded to icons.'],
      ['gk-grid gk-grid--2 / --3 / --4', 'Fixed grids with <code>--gk-gap</code> between cards; one column on phones.'],
      ['container: name / inline-size', 'Makes a box measurable, so <code>@container name (min-width: …)</code> rules inside it can react to its width.'],
      ['--gk-safe-t, --gk-safe-r, --gk-safe-b, --gk-safe-l', 'Room for the notch, rounded corners and home bar. 0 on desktop, and until the viewport meta has <code>viewport-fit=cover</code>.'],
    ],
    notes: `<h2>Good to know</h2>
      <ul>
        <li>Start with the phone, then add room as the screen grows. Most pages only need the 760px switch.</li>
        <li>Grids that wrap by themselves and container queries beat a pile of media queries: the piece then works in a sidebar, a modal or a full page.</li>
        <li>If you change <code>config.mobile</code> in JS, the CSS inside the packages still switches at 760px.</li>
        <li>Check every page at 375px wide (a common phone) and at 1280px (a laptop).</li>
      </ul>`,
  },

  /* ================= Contrast checker ================= */
  contrast: {
    title: 'Contrast checker',
    lead: 'Text must stand out from what is behind it, or many people cannot read it: in sunlight, on a cheap screen, or with weaker eyes. This page measures it the way the WCAG guidelines do.',
    examples: [
      {
        title: 'Check two colours',
        desc: 'Pick a text colour and a background, or start from one of the kit\'s colours (they follow light and dark mode). The ratio runs from 1 (invisible) to 21 (black on white).',
        stage: { height: 320, center: false },
        controls: [
          { type: 'select', key: 'fgTok', label: 'Text: start from', options: FG_TOKENS, value: '--gk-muted' },
          { type: 'color', key: 'fg', label: 'Text colour', value: '#6b7280' },
          { type: 'select', key: 'bgTok', label: 'Background: start from', options: BG_TOKENS, value: '--gk-card' },
          { type: 'color', key: 'bg', label: 'Background colour', value: '#ffffff' },
        ],
        html: () => `<div class="fd-cc">
            <div class="fd-cc__sample"><h3>Large heading</h3><p>Body text at 14px. Pack the bags, check the map and leave before nine.</p><small>Small print at 12px</small></div>
            <div class="fd-cc__side">
              <div class="fd-cc__ratio"><b data-r>1.00</b><span>: 1</span></div>
              <div class="fd-cmeter"><span class="fd-cmeter__fill"></span>${[3, 4.5, 7].map((v) => `<i style="left:${(meterAt(v) * 100).toFixed(2)}%"><small>${v}</small></i>`).join('')}</div>
              <div class="fd-cc__checks">
                ${[['4.5', 'AA · normal text'], ['3', 'AA · large text'], ['7', 'AAA · normal text']].map(([t, l]) => `<div data-chk="${t}"><span>${l}<small>needs ${t} : 1</small></span><em></em></div>`).join('')}
              </div>
            </div></div>`,
        mount: (stage, c) => {
          ccSync(stage, c); ccPaint(stage, c, true);
          M.rise(stage.querySelectorAll('.fd-cc__sample, .fd-cc__side > *'), { stagger: 0.06, y: 12 });
          return onTheme(stage, () => { ccSync(stage, c); ccPaint(stage, c); });
        },
        update: (stage, c, k) => {
          if (k === 'fg' || k === 'bg') c[`${k}Own`] = true;
          if (k === 'fgTok') c.fgOwn = false;
          if (k === 'bgTok') c.bgOwn = false;
          ccSync(stage, c); ccPaint(stage, c);
        },
        code: (c) => ccCode(c),
      },
      {
        title: 'The kit\'s own colour pairs',
        desc: 'Every text-on-background pair the kit uses, measured in light and in dark mode, whatever this page shows now. Tags and labels count as normal text: "large" means 24px and up, or 18.5px bold.',
        stage: { height: 420, center: false },
        controls: [
          { type: 'seg', key: 'level', label: 'Level', options: [['AA', 'AA'], ['AAA', 'AAA']], value: 'AA' },
          { type: 'seg', key: 'size', label: 'Text size', options: [['normal', 'Normal'], ['large', 'Large']], value: 'normal' },
          { type: 'switch', key: 'fails', label: 'Only show failing pairs', value: false },
        ],
        html: (c) => pairsHTML(c),
        mount: (stage) => { M.slide(stage.querySelectorAll('.fd-pairs__row'), { stagger: 0.025 }); },
        code: (c) => {
          const need = LEVELS[c.level][c.size];
          return [{ label: 'JS', lang: 'js', code: `${CONTRAST_JS}

// check token pairs in the theme the page shows now (the tokens are hex colours)
const css = getComputedStyle(document.documentElement)
const rgb = (name) => hex(css.getPropertyValue(name).trim())
const pairs = [['--gk-ink', '--gk-card'], ['--gk-muted', '--gk-card'], ['--gk-good-text', '--gk-good-soft']]
const results = pairs.map(([fg, bg]) => ({ fg, bg, ratio: contrast(rgb(fg), rgb(bg)) }))

${c.fails ? `console.table(results.filter((p) => p.ratio < ${need}))   // only the failing ones` : `console.table(results.map((p) => ({ ...p, pass: p.ratio >= ${need} })))`}   // ${c.level}, ${c.size} text: ${need} : 1` }];
        },
      },
    ],
    api: [
      ['contrast ratio', '<code>(L1 + 0.05) / (L2 + 0.05)</code>, where L is the relative luminance (how bright a colour looks) of the lighter (L1) and the darker (L2) colour. From 1 to 21.'],
      ['AA, normal text', 'At least <b>4.5 : 1</b>. The level most laws and guidelines ask for.'],
      ['AA, large text', 'At least <b>3 : 1</b> for text from 24px, or 18.5px bold. Icons, input borders and focus rings need 3 : 1 too.'],
      ['AAA', 'At least <b>7 : 1</b> (4.5 : 1 for large text). Extra comfortable reading.'],
    ],
    notes: `<h2>Good to know</h2>
      <ul>
        <li>The ratio is cut, never rounded up: 4.49 fails AA.</li>
        <li>Placeholders and hints (<code>--gk-faint</code>) are kept at 3 : 1 on purpose, so they stay softer than labels. Never put anything important in that colour.</li>
        <li>Words in a status colour on its soft background (tags, pills, error lines) use <code>--gk-good-text</code>, <code>--gk-warn-text</code>, <code>--gk-bad-text</code>: a deeper shade that passes AA. Text on a red fill uses <code>--gk-bad-ink</code> (white in light, dark in dark mode, like <code>--gk-accent-ink</code>).</li>
        <li>The status colours (<code>--gk-good</code>, <code>--gk-warn</code>, <code>--gk-bad</code>) are bright so dots, bars and icons stand out. As small text on their soft backgrounds they fall below 4.5 : 1 in light mode, as the table shows. For an important message, use <code>--gk-ink</code> text with a coloured icon.</li>
        <li>Contrast is not everything: never let colour be the only signal. Add an icon or a word.</li>
      </ul>`,
  },
};
