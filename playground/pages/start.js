/* Getting started pages. Each key is a sub-page id from nav.js. See kit.js for the definition format. */
import { M, C, O, icon, esc, people, codeBlock } from '../kit.js';
import { server } from './start-server.js';
import { seo } from './start-seo.js';
import th from '../../packages/components/locales/th.js';
import zh from '../../packages/components/locales/zh.js';
import ru from '../../packages/components/locales/ru.js';
import thOverlays from '../../packages/overlays/locales/th.js';
import zhOverlays from '../../packages/overlays/locales/zh.js';
import ruOverlays from '../../packages/overlays/locales/ru.js';

/* ---------------- shared bits ---------------- */
const PACKAGES = [
  ['@gecko-ui-kit/tokens', 'droplet', 'Colours, type sizes, radius, spacing and shadows as CSS variables, in light and dark. Plus a tiny reset.'],
  ['@gecko-ui-kit/icons', 'star', 'Simple line icons. <code>icon(\'search\')</code> gives you an SVG you can drop into any HTML.'],
  ['@gecko-ui-kit/motion', 'sparkle', 'Every animation: stretchy indicator, page swap, text reveal, rise, count-up, drag &amp; drop, theme reveal and more.'],
  ['@gecko-ui-kit/components', 'layers', 'Buttons, inputs, segmented, switch, tabs, tags, avatars, cards, tables, meters and rings, already wired to the motion.'],
  ['@gecko-ui-kit/overlays', 'window', 'Things that pop up: tooltip, popover, menu, modal, drawer, toast and a command palette.'],
  ['@gecko-ui-kit/shell', 'sidebar', 'A whole app frame from one config: sidebar with rail and flyout, topbar, page header, router and mobile tab bar.'],
];

/* What the kit works with (intro page): [name, icon, what to install, line, guide link] */
const STACKS = [
  ['Plain JavaScript', 'code', '@gecko-ui-kit/*', 'Any website, any framework. Plain ES modules and CSS with TypeScript types, no build step needed.', '#/start/install'],
  ['React & Next.js', 'layers', '@gecko-ui-kit/react', 'Every piece as a React component. React 18 or newer, Next.js App Router, server rendering.', '#/start/react'],
  ['Vue & Nuxt', 'sparkle', '@gecko-ui-kit/vue', 'Every piece as a Vue 3 component, with v-model and slots. Vue 3.5 or newer, Nuxt, server rendering.', '#/start/vue'],
  ['Astro', 'globe', '@gecko-ui-kit/astro', 'One line in astro.config: the CSS on every page, an Astro component per piece, pieces that wake up after every page change.', '#/start/server'],
];

/* Numbers for the intro demo, per time range */
const RANGES = {
  week: { hours: 312, shifts: 48, cover: 96, f: [0.82, 0.64, 0.91] },
  month: { hours: 1284, shifts: 196, cover: 92, f: [0.74, 0.88, 0.69] },
  year: { hours: 15120, shifts: 2310, cover: 94, f: [0.9, 0.78, 0.85] },
};
const fmt = (v) => Math.round(v).toLocaleString('en-US');

/* Pick a readable text colour for a background colour (#rrggbb) */
const inkFor = (hex) => {
  const n = parseInt(hex.slice(1), 16); const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2] > 0.45 ? '#14161c' : '#ffffff';
};
const FONTS = {
  jakarta: ['Plus Jakarta Sans + Anuphan', '"Plus Jakarta Sans", "Anuphan", system-ui, sans-serif'],
  system: ['System UI', 'system-ui, -apple-system, "Segoe UI", sans-serif'],
  serif: ['Serif', 'Georgia, "Times New Roman", serif'],
  mono: ['Monospace', 'ui-monospace, "SF Mono", Menlo, monospace'],
};
/* The language demo: build the pieces in one language, then put the shared words back to English at once,
   so the rest of the playground stays English (pieces keep the words they were built with). */
const LANGS = { th: [th, thOverlays], zh: [zh, zhOverlays], ru: [ru, ruOverlays] };
const LANG_UI = {
  en: { pw: 'New password', ph: 'Type here', toast: 'Show a toast' },
  th: { pw: 'รหัสผ่านใหม่', ph: 'พิมพ์ที่นี่', toast: 'แสดงข้อความแจ้ง' },
  zh: { pw: '新密码', ph: '在此输入', toast: '显示提示' },
  ru: { pw: 'Новый пароль', ph: 'Введите здесь', toast: 'Показать уведомление' },
};
const isoIn = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const inLang = (lang, build) => {
  const keep = document.documentElement.lang;
  if (LANGS[lang]) M.setLocale(lang, ...LANGS[lang]);
  try { return build(); } finally { if (LANGS[lang]) { M.setLocale(); document.documentElement.lang = keep; } }
};
const buildLang = (stage, c) => {
  (stage.__lc || []).forEach((x) => x?.destroy?.());
  const box = stage.querySelector('.st-lc'); if (!box) return;
  const T = LANG_UI[c.lang];
  box.setAttribute('lang', c.lang);
  box.innerHTML = `<div class="st-lc__cal"></div>
    <div class="st-lc__side">
      <div class="st-lc__cd"></div>
      <div class="gk-field"><label for="st-lc-pw">${T.pw}</label>${C.input({ type: 'password', placeholder: T.ph, a: 'id="st-lc-pw" autocomplete="new-password"' })}</div>
      ${C.btn(T.toast, { size: 'sm', icon: 'bell' })}
    </div>`;
  stage.__lc = inLang(c.lang, () => [
    C.dateRange(box.querySelector('.st-lc__cal'), { value: { start: isoIn(3), end: isoIn(6) } }),
    C.countdown(box.querySelector('.st-lc__cd'), { to: Date.now() + ((2 * 24 + 5) * 60 + 30) * 60000, units: ['d', 'h', 'm'], size: 'sm' }),
    C.passwordMeter(box.querySelector('#st-lc-pw'), { lock: false }),
  ]);
  box.querySelector('.gk-btn').addEventListener('click', () => inLang(c.lang, () => O.toast(LANG_UI[c.lang].toast, { undo: () => {} })));
};
const langCode = (c) => {
  const L = c.lang, on = L !== 'en';
  const imports = on ? `import { setLocale } from '@gecko-ui-kit/motion'
import ${L} from '@gecko-ui-kit/components/locales/${L}.js'
import ${L}Overlays from '@gecko-ui-kit/overlays/locales/${L}.js'
import ${L}Shell from '@gecko-ui-kit/shell/locales/${L}.js'
` : '';
  const call = on ? `
// once, before you build anything: every piece's built-in text, dates (${({ th: 'th-TH', zh: 'zh-CN', ru: 'ru-RU' })[L]}) and <html lang="${L}">
setLocale('${L}', ${L}, ${L}Overlays, ${L}Shell)
` : `
// English is the default: no setLocale() needed
`;
  return [
    { label: 'JS', lang: 'js', code: `${imports}import { dateRange, countdown, passwordMeter } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'
${call}
dateRange('#dates', { value: { start: '${isoIn(3)}', end: '${isoIn(6)}' } })
countdown('#ends', { to: saleEnds, units: ['d', 'h', 'm'], size: 'sm' })
passwordMeter(document.querySelector('#new-password'))
toast('…', { undo })                  // the Undo button is in ${({ en: 'English', th: 'Thai', zh: 'Chinese', ru: 'Russian' })[L]} too${on ? `

// one word your own way (the piece's words option still wins over both)
// addWords({ countdown: { d: '…' } })` : ''}` },
    { label: 'React', lang: 'js', code: `// app/gecko-locale.js — import it once at the top of app/layout.js (server and browser both run it)
${on ? `import { setLocale } from '@gecko-ui-kit/react'
import ${L} from '@gecko-ui-kit/components/locales/${L}.js'
import ${L}Overlays from '@gecko-ui-kit/overlays/locales/${L}.js'
import ${L}Shell from '@gecko-ui-kit/shell/locales/${L}.js'

setLocale('${L}', ${L}, ${L}Overlays, ${L}Shell)` : '// English is the default: nothing to do'}` },
    { label: 'Vue', lang: 'js', code: `// main.js (or a Nuxt plugin), before app.mount()
${on ? `import { setLocale } from '@gecko-ui-kit/vue'
import ${L} from '@gecko-ui-kit/components/locales/${L}.js'
import ${L}Overlays from '@gecko-ui-kit/overlays/locales/${L}.js'
import ${L}Shell from '@gecko-ui-kit/shell/locales/${L}.js'

setLocale('${L}', ${L}, ${L}Overlays, ${L}Shell)` : '// English is the default: nothing to do'}` },
  ];
};

/* Everything the theme demo writes onto its wrapper */
const themeVars = (c) => {
  const a = c.accent, r = +c.radius;
  return {
    '--gk-accent': a,
    '--gk-accent-2': `color-mix(in oklab, ${a} 84%, black)`,
    '--gk-accent-ink': inkFor(a),
    '--gk-accent-soft': `color-mix(in oklab, ${a} 14%, var(--gk-card))`,
    '--gk-accent-line': `color-mix(in oklab, ${a} 38%, var(--gk-card))`,
    '--gk-accent-grad': `linear-gradient(140deg, ${a}, color-mix(in oklab, ${a} 60%, #c04cf0))`,
    '--gk-r-lg': `${r}px`, '--gk-r': `${Math.round(r * 0.7)}px`, '--gk-r-sm': `${Math.round(r * 0.5)}px`, '--gk-r-xs': `${Math.round(r * 0.4)}px`,
    '--gk-font': FONTS[c.font][1],
  };
};
const applyTheme = (stage, c) => {
  const box = stage.querySelector('.st-th'); if (!box) return;
  box.dataset.theme = c.mode;
  Object.entries(themeVars(c)).forEach(([k, v]) => box.style.setProperty(k, v));
};

export default {
  server,
  seo,
  /* ================= Introduction ================= */
  intro: {
    title: 'Introduction',
    lead: 'Gecko UI Kit is a small kit for building web apps that feel alive: motion, styles, components and a ready-made app frame. Use it with plain JavaScript, React & Next.js, or Vue & Nuxt.',
    examples: [
      {
        title: 'See it in 17 seconds',
        body: `<video class="st-video" src="assets/gecko-ui-kit-demo.mp4" poster="assets/gecko-ui-kit-demo.jpg" muted loop playsinline controls preload="metadata"
            ${matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : 'autoplay'} aria-label="Gecko UI Kit demo video: motion and components in action"></video>`,
      },
      {
        title: 'Works with',
        body: `<p>The same pieces, the same look and the same motion, whichever way you build your app:</p>
          <div class="st-stacks">${STACKS.map(([name, ic, pkg, txt, href]) => `<a class="st-stack" href="${href}">
            <span class="st-stack__icon">${icon(ic)}</span>
            <b>${name}</b><code>${pkg}</code><p>${txt}</p>
            <span class="st-stack__go">Guide ${icon('arrowR')}</span></a>`).join('')}</div>
          <p>Here is one button written three ways. It looks and moves the same in all three:</p>
          ${codeBlock([
            { label: 'JavaScript', lang: 'js', code: `import { btn, bindAll } from '@gecko-ui-kit/components'

const app = document.querySelector('#app')
app.innerHTML = btn('Book a bike', { variant: 'primary', icon: 'calendar' })
bindAll(app)` },
            { label: 'React', lang: 'js', code: `import { Button } from '@gecko-ui-kit/react'

export default function Book() {
  return <Button variant="primary" icon="calendar" onClick={book}>Book a bike</Button>
}` },
            { label: 'Vue', lang: 'html', code: `<script setup>
import { Button } from '@gecko-ui-kit/vue'
</script>

<template>
  <Button variant="primary" icon="calendar" @click="book">Book a bike</Button>
</template>` },
          ])}`,
      },
      {
        title: 'What you get',
        body: `<p>Everything is split into six small packages. Use only the ones you need: a landing page might take just the tokens and the motion, while a full app can take all six. On React or Vue, one package (<code>@gecko-ui-kit/react</code> or <code>@gecko-ui-kit/vue</code>) brings all six with it.</p>
          <div class="st-pkgs">${PACKAGES.map(([name, ic, txt]) => `<div class="st-pkg"><span class="st-pkg__icon">${icon(ic)}</span><div><b>${name}</b><p>${txt}</p></div></div>`).join('')}</div>
          <p>Every animation runs on <a href="https://gsap.com" target="_blank" rel="noopener">GSAP</a>, and every one of them steps aside when someone has turned on <em>reduce motion</em> on their device.</p>`,
      },
      {
        title: 'A taste of it',
        desc: 'One small card, four motions working together: the title rolls in letter by letter, the numbers count up, the rows rise and the bars fill. Switch the range to see the stretchy thumb and the numbers count again.',
        stage: { height: 380 },
        html: () => `<div class="st-demo">
          <div class="st-demo__head">
            <div><small>Team overview</small><h3 class="st-demo__title">Good morning, Pim</h3></div>
            ${C.seg('range', [['week', 'Week'], ['month', 'Month'], ['year', 'Year']], 'week')}
          </div>
          <div class="st-demo__kpis">
            ${C.kpi('Hours planned', '<span data-n="hours">0</span>')}
            ${C.kpi('Shifts', '<span data-n="shifts">0</span>')}
            ${C.kpi('Covered', '<span data-n="cover">0</span>%', '', 'gk-kpi--accent')}
          </div>
          <ul class="st-demo__list">${people.slice(0, 3).map((p) => `<li>${C.cell(p, p.role)}${C.meter(0)}</li>`).join('')}</ul>
        </div>`,
        mount: (stage) => {
          const root = stage.querySelector('.st-demo');
          const set = (range, first) => {
            const d = RANGES[range];
            M.$$('[data-n]', root).forEach((el, i) => {
              M.count(el, d[el.dataset.n], fmt, { from: first ? 0 : undefined, delay: first ? 0.25 + i * 0.06 : 0 });
              if (!first) M.flash(el.closest('b'));
            });
            M.$$('.gk-meter > i', root).forEach((bar, i) => M.meter(bar, d.f[i], first ? 0.45 + i * 0.05 : i * 0.04));
          };
          M.title(root.querySelector('.st-demo__title'));
          M.rise(root.querySelectorAll('.gk-kpi'), { delay: 0.1 });
          M.slide(root.querySelectorAll('.st-demo__list li'), { delay: 0.3, stagger: 0.06 });
          set('week', true);
          // bindAll (run by the playground) already made the seg stretchy; we only listen for the change
          root.querySelector('.gk-seg').addEventListener('click', (e) => {
            const b = e.target.closest('button[data-v]'); if (b) set(b.dataset.v, false);
          });
        },
        code: [
          { label: 'JS', lang: 'js', code: `import { title, rise, slide, count, meter } from '@gecko-ui-kit/motion'
import { seg, kpi, bindAll } from '@gecko-ui-kit/components'

const card = document.querySelector('.overview')
bindAll(card)                                    // makes the seg's thumb stretchy

title(card.querySelector('h3'))                  // letters roll up
rise(card.querySelectorAll('.gk-kpi'))              // tiles rise one after another
slide(card.querySelectorAll('li'), { delay: 0.3 })

const hours = card.querySelector('[data-n="hours"]')
count(hours, 312, (v) => Math.round(v).toLocaleString())
card.querySelectorAll('.gk-meter > i').forEach((bar, i) => meter(bar, [0.82, 0.64, 0.91][i]))` },
          { label: 'HTML', lang: 'html', code: `<div class="overview">
  <h3>Good morning, Pim</h3>
  <div class="gk-seg" data-seg="range">
    <span class="gk-seg__thumb"></span>
    <button data-v="week" aria-pressed="true">Week</button>
    <button data-v="month" aria-pressed="false">Month</button>
  </div>
  <div class="gk-kpi"><small>Hours planned</small><b><span data-n="hours">0</span></b></div>
  <ul>
    <li>Pim Wong <span class="gk-meter"><i></i></span></li>
  </ul>
</div>` },
        ],
      },
      {
        title: 'How the pages are organised',
        body: `<p>The menu on the left follows the way you build something:</p>
          <ul>
            <li><b>Getting started</b>: this page, how to install, the React &amp; Next.js and Vue &amp; Nuxt guides, and how to put your own brand on it.</li>
            <li><b>Foundations</b>: the colours, type sizes, spacing, shadows and icons everything else is made from.</li>
            <li><b>Motion</b>: each animation helper on its own, so you can see exactly what it does.</li>
            <li><b>Components</b>, <b>Overlays</b> and <b>Layout</b>: ready-made pieces, from a single button up to a whole app frame.</li>
          </ul>
          <p>Most pages have the same three parts:</p>
          <ul>
            <li>A <b>live demo</b>. Click it, drag it, hover it. <b>Replay</b> plays it again from the start.</li>
            <li>A <b>controls panel</b> on the right. Change a value and the demo and the code update together.</li>
            <li>The <b>code</b> underneath, with tabs for JS, HTML and CSS and a <b>Copy</b> button.</li>
          </ul>
          <p>Two handy switches live in the top bar: the <b>speed</b> control (Slow, 1×, Fast) slows every animation down so you can study it, and the <b>theme</b> button flips the whole site between light and dark.</p>`,
      },
    ],
  },

  /* ================= Install ================= */
  install: {
    title: 'Install',
    lead: 'Add the packages you need, load the CSS in the right order, and you are ready to go. It works with a bundler such as Vite, or with no build tools at all.',
    examples: [
      {
        title: 'Start a new project',
        body: `<p>Starting from nothing? One command makes a ready project with Gecko set up, sample pages and sample data to replace with your own. Then <code>npm install</code> and <code>npm run dev</code> in the new folder.</p>
          ${codeBlock([
            { label: 'Astro storefront', lang: 'sh', code: 'npm create @gecko-ui-kit/app my-shop -- --template astro' },
            { label: 'Next.js back office', lang: 'sh', code: 'npm create @gecko-ui-kit/app my-office -- --template next' },
            { label: 'Plain JavaScript', lang: 'sh', code: 'npm create @gecko-ui-kit/app my-app -- --template vanilla' },
          ])}
          <p>The Astro one is a shop front (item cards, an item page with photos, rating and dates) with a strict Content-Security-Policy already on. The Next.js one is an admin with the app shell, numbers, an editable orders table and a settings form. The plain one is the same admin without a framework.</p>`,
      },
      {
        title: 'Install with npm',
        body: `<p>The packages are on npm under <a href="https://www.npmjs.com/org/gecko-ui-kit" target="_blank" rel="noopener">@gecko-ui-kit</a>. Install the ones you need. <code>gsap</code> is listed separately because the motion runs on it, and your project should own its copy.</p>
          ${codeBlock([
            { label: 'Everything', lang: 'sh', code: 'npm install gsap @gecko-ui-kit/tokens @gecko-ui-kit/icons @gecko-ui-kit/motion @gecko-ui-kit/components @gecko-ui-kit/overlays @gecko-ui-kit/shell' },
            { label: 'Just motion', lang: 'sh', code: 'npm install gsap @gecko-ui-kit/tokens @gecko-ui-kit/motion' },
            { label: 'Components', lang: 'sh', code: 'npm install gsap @gecko-ui-kit/tokens @gecko-ui-kit/components' },
            { label: 'App shell', lang: 'sh', code: 'npm install gsap @gecko-ui-kit/tokens @gecko-ui-kit/shell' },
          ])}
          <p>Packages bring the ones they depend on with them: <code>components</code> brings <code>icons</code> and <code>motion</code>, <code>overlays</code> adds <code>components</code>, and <code>shell</code> brings all of them.</p>`,
      },
      {
        title: 'Load the CSS, in this order',
        body: `<p>Each package that has styles ships one CSS file. Load them in this order, because later files build on earlier ones. Skip any package you did not install.</p>
          ${codeBlock([
            { label: 'JS (bundler)', lang: 'js', code: `import '@gecko-ui-kit/tokens/style.css'      // variables + small reset (always first)
import '@gecko-ui-kit/motion/motion.css'     // what the animations need
import '@gecko-ui-kit/components/style.css'  // buttons, inputs, cards…
import '@gecko-ui-kit/overlays/style.css'    // popovers, modals, toasts…
import '@gecko-ui-kit/shell/style.css'       // sidebar, topbar, page header
import './my-styles.css'               // your own styles and brand last` },
            { label: 'HTML', lang: 'html', code: `<link rel="stylesheet" href="node_modules/@gecko-ui-kit/tokens/style.css">
<link rel="stylesheet" href="node_modules/@gecko-ui-kit/motion/motion.css">
<link rel="stylesheet" href="node_modules/@gecko-ui-kit/components/style.css">
<link rel="stylesheet" href="node_modules/@gecko-ui-kit/overlays/style.css">
<link rel="stylesheet" href="node_modules/@gecko-ui-kit/shell/style.css">
<link rel="stylesheet" href="my-styles.css">` },
          ])}
          <p>Want only the variables without the reset? Use <code>@gecko-ui-kit/tokens/tokens.css</code> instead of <code>style.css</code>.</p>
          <p><b>A site many people visit?</b> Ship only what a page uses. Import pieces by name (<code>import { card } from '@gecko-ui-kit/components'</code>) and your bundler leaves the rest out. For the components CSS, swap <code>style.css</code> for <code>css/core.css</code> plus one file per piece, named like the piece. The first line of each file says what else it needs, for example <code>listinggrid.css</code> needs <code>like</code>, <code>shimmer</code>, <code>listing</code> and <code>adslot</code>.</p>
          ${codeBlock([{ label: 'JS (bundler)', lang: 'js', code: `import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/components/css/core.css'      // buttons, inputs, cards… (always)
import '@gecko-ui-kit/components/css/carousel.css'  // then each piece you use
import '@gecko-ui-kit/components/css/rating.css'` }])}
          <p><b>Already have your own styles?</b> Every class Gecko draws starts with <code>gk-</code> and every variable with <code>--gk-</code>, and the reset only touches Gecko's own elements, so your <code>.btn</code>, <code>.card</code> or <code>--accent</code> stay as they are. Want Gecko to set the page font and background too? Also load <code>@gecko-ui-kit/tokens/page.css</code>. To match your look, set the variables in your own CSS:</p>
          ${codeBlock([{ label: 'my-styles.css', lang: 'css', code: `:root {
  --gk-font: 'Prompt', system-ui, sans-serif;
  --gk-accent: #006ce4; --gk-accent-2: #0057b8; --gk-accent-soft: #ebf3ff;  /* main buttons, links, focus */
  --gk-selected: #ffb700; --gk-selected-ink: #1a1a1a;  /* chosen segment, chip, tab line, page */
  --gk-r-btn: 10px; --gk-r-field: 10px; --gk-r-tag: 6px; --gk-r-pill: 10px;  /* corners */
  --gk-w-strong: 500;                                   /* lighter buttons and labels */
}` }])}`,
      },
      {
        title: 'Hello, Gecko',
        desc: 'The smallest useful page: a card that rises in, and a button that shows a toast. Click it.',
        stage: { height: 220 },
        html: () => `<div class="gk-card st-hello">
          <h3>Hello, Gecko</h3>
          <p class="gk-muted">Your first card, with motion.</p>
          ${C.btn('Say hi', { variant: 'primary', icon: 'sparkle', magnetic: true })}
        </div>`,
        mount: (stage) => {
          M.rise(stage.querySelector('.st-hello'));
          stage.querySelector('.gk-btn').addEventListener('click', (e) => { M.pop(e.currentTarget); O.toast('Hi there!', { icon: 'sparkle' }); });
        },
        code: [
          { label: 'main.js', lang: 'js', code: `import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'

import { rise } from '@gecko-ui-kit/motion'
import { btn, bindAll } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'

const app = document.querySelector('#app')
app.innerHTML = \`<div class="gk-card">
  <h3>Hello, Gecko</h3>
  <p class="gk-muted">Your first card, with motion.</p>
  \${btn('Say hi', { variant: 'primary', icon: 'sparkle', magnetic: true })}
</div>\`

bindAll(app)                 // hover effects, seg, switches…
rise(app.querySelector('.gk-card'))
app.querySelector('.gk-btn').addEventListener('click', () => toast('Hi there!', { icon: 'sparkle' }))` },
          { label: 'index.html', lang: 'html', code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Hello</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/main.js"></script>
</body>
</html>` },
          { label: 'Terminal', lang: 'sh', code: `npm create vite@latest hello -- --template vanilla
cd hello
npm install gsap @gecko-ui-kit/tokens @gecko-ui-kit/motion @gecko-ui-kit/components @gecko-ui-kit/overlays
npm run dev` },
        ],
      },
      {
        title: 'No bundler? Use an import map',
        body: `<p>You can skip build tools entirely. Load the CSS with <code>&lt;link&gt;</code> tags, then tell the browser where each package lives with an <em>import map</em>. Here everything comes from the jsDelivr CDN, so there is nothing to install. This playground works the same way.</p>
          ${codeBlock(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- The kit's font: Plus Jakarta Sans for English, Anuphan for Thai -->
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anuphan:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/tokens@0.7/style.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.15/motion.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/components@0.37/style.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/overlays@0.15/style.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/shell@0.10/style.css">
  <!-- Optional: page font, background, links and focus ring. Leave it out if your site has its own. -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/tokens@0.7/page.css">

  <!-- Tell the browser where "@gecko-ui-kit/…" and "gsap" live -->
  <script type="importmap">
  {
    "imports": {
      "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/index.js",
      "gsap/": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/",
      "@gecko-ui-kit/icons": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/icons@0.6/index.js",
      "@gecko-ui-kit/motion": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.15/index.js",
      "@gecko-ui-kit/components": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/components@0.37/index.js",
      "@gecko-ui-kit/overlays": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/overlays@0.15/index.js",
      "@gecko-ui-kit/shell": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/shell@0.10/index.js"
    }
  }
  </script>
</head>
<body>
  <div id="app"></div>
  <script type="module">
    import { rise } from '@gecko-ui-kit/motion'
    import { btn, bindAll } from '@gecko-ui-kit/components'

    const app = document.querySelector('#app')
    app.innerHTML = '<div class="gk-card">' + btn('Hello', { variant: 'primary' }) + '</div>'
    bindAll(app)
    rise(app.querySelector('.gk-card'))
  </script>
</body>
</html>`, 'html')}
          <p><code>@0.9</code> and the like pin a version: you get its bug fixes, but nothing that could break your page. Prefer your own copy? Put the <code>packages/</code> folder from GitHub next to your page and point the links at it instead. Because it uses ES modules, open the page through a local server (for example <code>python3 -m http.server</code>), not by double-clicking the file.</p>`,
      },
      {
        title: 'Tools while you build',
        body: `<p>Three helpers for developers. Visitors never download them.</p>
          ${codeBlock([
            { label: 'Dev panel', lang: 'js', code: `// npm install -D @gecko-ui-kit/devtools  (in Astro it joins the dev toolbar by itself)
import { devtools } from '@gecko-ui-kit/devtools'
if (import.meta.env.DEV) devtools()   // a "Gecko" button: pieces, accessibility checks, motion switches` },
            { label: 'Tests (Vitest)', lang: 'js', code: `// npm install -D @gecko-ui-kit/testing
import { setupGecko, mount, settle, cleanup } from '@gecko-ui-kit/testing'
setupGecko()                 // motion off: nothing to wait for
afterEach(cleanup)

test('rating', async () => {
  const { el } = mount(island('rating', { value: 3 }))   // island() from @gecko-ui-kit/components
  await settle()             // built, every animation at its end
  expect(el.querySelector('[data-gk-ready]')).not.toBeNull()
})` },
            { label: 'Strict CSP', lang: 'js', code: `// a Content-Security-Policy without 'unsafe-inline' for styles
import { strictCsp, strictCspScript } from '@gecko-ui-kit/motion'
strictCsp()                  // before Gecko draws anything (on the server too)
// and in <head>, with your nonce:  <script nonce="…">\${strictCspScript()}</script>` },
          ])}
          <p>Add <code>?devtools</code> to this playground's address to try the dev panel here, or <code>?csp</code> to run every page in strict CSP mode.</p>`,
      },
    ],
    api: [
      ['@gecko-ui-kit/tokens', 'CSS only. <code>style.css</code> = variables + a reset for Gecko pieces only, <code>tokens.css</code> = variables only, <code>base.css</code> = that reset only, <code>page.css</code> = optional page defaults (body font, background, links, focus ring).'],
      ['@gecko-ui-kit/icons', 'JS only: <code>icon</code>, <code>ICONS</code>, <code>register</code>.'],
      ['@gecko-ui-kit/motion', 'JS + <code>motion.css</code>. Needs <code>gsap</code>.'],
      ['@gecko-ui-kit/components', 'JS + <code>style.css</code>. Uses icons and motion.'],
      ['@gecko-ui-kit/overlays', 'JS + <code>style.css</code>. Uses icons, motion and components.'],
      ['@gecko-ui-kit/shell', 'JS + <code>style.css</code>. Uses all of the above.'],
      ['@gecko-ui-kit/react', 'Every piece as a React component (Next.js ready). Uses all of the above; see <a href="#/start/react">React &amp; Next.js</a>.'],
      ['@gecko-ui-kit/vue', 'Every piece as a Vue 3 component (Nuxt ready). Uses all of the above; see <a href="#/start/vue">Vue &amp; Nuxt</a>.'],
    ],
  },

  /* ================= React & Next.js ================= */
  react: {
    title: 'React & Next.js',
    lead: 'Every piece in this kit is also a React component in <code>@gecko-ui-kit/react</code>: same look, same motion, with TypeScript types. It is made for Next.js: components render on the server and wake up in the browser.',
    examples: [
      {
        title: 'Install',
        body: `<p>One package brings the rest of the kit with it. Your app already has <code>react</code> and <code>react-dom</code> (18 or newer).</p>
          ${codeBlock([{ label: 'npm', lang: 'sh', code: 'npm install gsap @gecko-ui-kit/react' }])}`,
      },
      {
        title: 'Load the CSS once, in the root layout',
        body: `<p>In Next.js that is <code>app/layout.tsx</code>. Keep this order; your own styles go last.</p>
          ${codeBlock([{ label: 'app/layout.tsx', lang: 'js', code: `import '@gecko-ui-kit/tokens/style.css'      // variables + small reset (first)
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'
import '@gecko-ui-kit/shell/style.css'       // only with the app shell
import './globals.css'                       // your own styles last

export default function RootLayout({ children }) {
  return <html lang="th"><body>{children}</body></html>
}` }])}`,
      },
      {
        title: 'Use the components',
        body: `<p>Import them anywhere, in server or client components. Pieces with a value work like React inputs: <code>value</code> + <code>onChange</code>, or <code>defaultValue</code>. A new value animates in place; it never rebuilds the piece.</p>
          ${codeBlock([
            { label: 'app/bikes/page.tsx', lang: 'js', code: `import { Card, Tag, Button } from '@gecko-ui-kit/react'

export default function Bikes() {
  return (
    <Card title="Honda Click 125" sub="Plate 1กข 1234" right={<Tag tone="good">Available</Tag>}>
      <Button variant="primary" icon="calendar">Book</Button>
    </Card>
  )
}` },
            { label: 'booking-form.tsx', lang: 'js', code: `'use client'
import { useState } from 'react'
import { DateRange, Stepper, Button, Modal, toast } from '@gecko-ui-kit/react'

export function BookingForm() {
  const [range, setRange] = useState(null)
  const [helmets, setHelmets] = useState(1)
  const [open, setOpen] = useState(false)
  return <>
    <DateRange value={range} onChange={setRange} />
    <Stepper value={helmets} onChange={setHelmets} min={0} max={2} />
    <Button variant="primary" onClick={() => setOpen(true)}>Confirm</Button>
    <Modal open={open} onClose={() => setOpen(false)} title="Confirm booking"
      footer={<Button variant="primary" onClick={() => { setOpen(false); toast('Booked!') }}>Book</Button>}>
      <p>{helmets} helmet(s), any React content here.</p>
    </Modal>
  </>
}` },
            { label: 'app/(app)/layout.tsx', lang: 'js', code: `'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AppShell } from '@gecko-ui-kit/react'

const nav = [{ label: 'Rentals', items: [
  { id: 'bookings', label: 'Bookings', icon: 'calendar', href: '/bookings' },
  { id: 'bikes', label: 'Bikes', icon: 'bike', href: '/bikes' },
] }]

export default function Layout({ children }) {
  const path = usePathname(), router = useRouter()
  return <AppShell nav={nav} path={path} onNavigate={(href) => router.push(href)} link={Link}>
    {children}
  </AppShell>
}` },
          ])}`,
      },
      {
        title: 'Good to know',
        body: `<ul class="st-list">
          <li><b>Same look as here.</b> Each component draws the same HTML as its piece on this site, or runs that piece inside an element React leaves alone, so every page of this playground shows what the React component looks like.</li>
          <li><b>Your content is React.</b> Modal and drawer bodies, popovers, tooltips, slides, wizard steps, kanban cards take React nodes. Nothing asks you for HTML strings.</li>
          <li><b>Refs.</b> Simple pieces give the element; built pieces (DataGrid, Calendar, Rating…) give their handle with the same methods as the plain-JS version: <code>ref.current.set(4)</code>.</li>
          <li><b>Texts</b> come from a <code>words</code> prop, English by default: <code>words={{ loading: 'กำลังโหลด…' }}</code>.</li>
          <li><b>Any other motion helper</b> runs on your own element with <code>useMotion</code>: <code>const ref = useMotion(rise, [])</code>.</li>
          <li><b>Tested like an app.</b> Every component is drawn on the server, woken up in a browser in React StrictMode on a desktop and a phone, clicked through and removed again, on every push.</li>
        </ul>`,
      },
    ],
    api: [
      ['Basics', 'Button · IconButton · Spinner · Tag · Badge · Avatar · AvatarGroup · Cell · Card · Kpi · Empty · Table · Meter · Ring · Steps · Bars · Field · Input · Textarea'],
      ['Controls', 'Switch · Segmented · Checkbox · Tabs · Chips · Range · Swatch · SearchBox · Select · Otp'],
      ['Forms', 'MultiSelect · Combobox · TagsInput · RangeSlider · Stepper · Rating · RadioCards · SubscribeForm · PasswordMeter · PasswordToggle · AuthForm · SignaturePad · PhotoUpload · FileDrop · PricingToggle · DateRange · TimePicker · Wizard · useValidation · InlineEdit · MentionInput · MoneyInput · PhoneInput'],
      ['Data display', 'Accordion · Carousel · BeforeAfter · Tree · DataGrid · VirtualList · Timeline · Calendar · SwipeItem · SwipeActions · Kanban · Notifications · Activity · Pagination · Breadcrumbs · Skeleton · Alert · Chat · Countdown · CompareTable · Checklist · Gantt · Tracker · SegProgress · Completeness · GoalBar · UploadQueue · UsageBar · TimeLeft'],
      ['Marketplace & ads', 'ListingCard · ListingGrid · ReviewSummary · SellerBadge · PriceSummary · InspectPins · PhotoOrder · AdSlot · BoostPicker · AdBooking · AdStats · BookBar · BookingRequest · CompareTray · SavedSearch · OfferBox · SlotBid · FilterBar · ShareButton · ReportButton · ReportDialog'],
      ['Action buttons', 'LikeButton · BellSwitch · PayButton · SpeedDial · Typing · CopyButton · CopyField · QtyButton · SwipeConfirm · ToggleGroup · FollowButton · ResendButton · GlowButton · BackToTop'],
      ['Charts', 'LineChart · Donut · Gauge · Leaderboard · Heatmap'],
      ['Text & scroll motion', 'TextReveal · Typewriter · Rotator · Shine · Highlighter · ScrollReveal · BlurIn · ScrollProgress · Odometer · CountUp'],
      ['Motion wrappers', 'Rise · Magnetic · Lift · Tilt · Spotlight · Marquee · CardExpand · Ripple · StackCards · PullRefresh · useMotion'],
      ['Interactive effects', 'Indicator · PageSwap · useFeedback · useFlash · useTick · ConfettiButton · useConfetti · Sortable · ThemeToggle · useTheme · SendButton · DeleteButton · DownloadButton · HoldButton · ExpandSearch · LiquidTabs · Burger'],
      ['Overlays', 'Modal · Drawer · confirm · useConfirm · Popover · Menu · ContextMenu · Tooltip · toast · CookieBanner · LoadingBar · useLoadingBar · CommandPalette · Tour · Lightbox · LightboxGallery · HoverCard · HoverCardBody · SplitButton · BgTask'],
      ['App shell', 'AppShell · Sidebar · Topbar · PageHeader · MobileTabbar']
    ],
    notes: '<p>Full list with props and examples: <code>packages/react/README.md</code>, also on the package page on npm.</p>',
  },

  /* ================= Vue & Nuxt ================= */
  vue: {
    title: 'Vue & Nuxt',
    lead: 'Every piece in this kit is also a Vue 3 component in <code>@gecko-ui-kit/vue</code>: same look, same motion, with TypeScript types. It is made for Nuxt: components render on the server and wake up in the browser.',
    examples: [
      {
        title: 'Install',
        body: `<p>One package brings the rest of the kit with it. Your app already has <code>vue</code> (3.5 or newer).</p>
          ${codeBlock([{ label: 'npm', lang: 'sh', code: 'npm install gsap @gecko-ui-kit/vue' }])}`,
      },
      {
        title: 'Load the CSS once and register the components',
        body: `<p>In Nuxt the CSS goes in <code>nuxt.config.ts</code> and the components in a small plugin. In a plain Vue app, import the same CSS in <code>main.ts</code> and call <code>app.use(GeckoUI)</code>. You can also skip the plugin and import each component where you use it.</p>
          ${codeBlock([
            { label: 'nuxt.config.ts', lang: 'js', code: `export default defineNuxtConfig({
  css: [
    '@gecko-ui-kit/tokens/style.css',      // variables + small reset (first)
    '@gecko-ui-kit/motion/motion.css',
    '@gecko-ui-kit/components/style.css',
    '@gecko-ui-kit/overlays/style.css',
    '@gecko-ui-kit/shell/style.css',       // only with the app shell
    '~/assets/main.css',                   // your own styles last
  ],
})` },
            { label: 'plugins/gecko.ts', lang: 'js', code: `import { GeckoUI } from '@gecko-ui-kit/vue'

export default defineNuxtPlugin((nuxt) => {
  nuxt.vueApp.use(GeckoUI)          // <Button>, <Rating>, <Modal>… everywhere
  // nuxt.vueApp.use(GeckoUI, { prefix: 'G' })   → <GButton>, <GRating>…
})` },
          ])}`,
      },
      {
        title: 'Use the components',
        body: `<p>Pieces with a value work like Vue inputs: <code>v-model</code>, or <code>default-value</code> to let the piece keep it. A new value animates in place; it never rebuilds the piece. Events are the piece's own callbacks: <code>@change</code>, <code>@select</code>, <code>@close</code>… Your content goes in slots.</p>
          ${codeBlock([
            { label: 'pages/bikes.vue', lang: 'html', code: `<template>
  <Card title="Honda Click 125" sub="Plate 1กข 1234">
    <template #right><Tag tone="good">Available</Tag></template>
    <Button variant="primary" icon="calendar" @click="open = true">Book</Button>
  </Card>

  <Modal v-model:open="open" title="Confirm booking">
    <DateRange v-model="range" />
    <Stepper v-model="helmets" :min="0" :max="2" />
    <template #footer>
      <Button variant="primary" @click="book">Book</Button>
    </template>
  </Modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from '@gecko-ui-kit/vue'

const open = ref(false), range = ref(null), helmets = ref(1)
function book() { open.value = false; toast('Booked!') }
</script>` },
            { label: 'layouts/default.vue', lang: 'html', code: `<template>
  <AppShell :nav="nav" :path="route.path" :link="NuxtLink" @navigate="(to) => navigateTo(to)">
    <slot />
  </AppShell>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
const route = useRoute()
const nav = [{ label: 'Rentals', items: [
  { id: 'bookings', label: 'Bookings', icon: 'calendar', href: '/bookings' },
  { id: 'bikes', label: 'Bikes', icon: 'bike', href: '/bikes' },
] }]
</script>` },
          ])}`,
      },
      {
        title: 'Good to know',
        body: `<ul class="st-list">
          <li><b>Same look as here.</b> Each component draws the same HTML as its piece on this site, or runs that piece inside an element Vue leaves alone, so every page of this playground shows what the Vue component looks like.</li>
          <li><b>Your content is Vue.</b> Modal and drawer bodies, popovers, tooltips, slides, wizard steps, kanban cards are slots. Nothing asks you for HTML strings.</li>
          <li><b>Template refs.</b> Built pieces (DataGrid, Calendar, Rating…) give their handle with the same methods as the plain-JS version: <code>rating.value.set(4)</code>.</li>
          <li><b>Texts</b> come from a <code>words</code> prop, English by default: <code>:words="{ loading: 'กำลังโหลด…' }"</code>.</li>
          <li><b>Any other motion helper</b> runs on your own element with <code>useMotion</code>: <code>const list = useMotion(rise)</code>, then <code>&lt;ul ref="list"&gt;</code>.</li>
          <li><b>Tested like an app.</b> Every component is drawn on the server, woken up in a browser on a desktop and a phone, clicked through, removed, mounted again and removed again, on every push.</li>
        </ul>`,
      },
    ],
    api: [
      ['Basics', 'Button · IconButton · Spinner · Tag · Badge · Avatar · AvatarGroup · Cell · Card · Kpi · Empty · Table · Meter · Ring · Steps · Bars · Field · Input · Textarea'],
      ['Controls', 'Switch · Segmented · Checkbox · Tabs · Chips · Range · Swatch · SearchBox · Select · Otp'],
      ['Forms', 'MultiSelect · Combobox · TagsInput · RangeSlider · Stepper · Rating · RadioCards · SubscribeForm · PasswordMeter · PasswordToggle · AuthForm · SignaturePad · PhotoUpload · FileDrop · PricingToggle · DateRange · TimePicker · Wizard · useValidation · InlineEdit · MentionInput · MoneyInput · PhoneInput'],
      ['Data display', 'Accordion · Carousel · BeforeAfter · Tree · DataGrid · VirtualList · Timeline · Calendar · SwipeItem · SwipeActions · Kanban · Notifications · Activity · Pagination · Breadcrumbs · Skeleton · Alert · Chat · Countdown · CompareTable · Checklist · Gantt · Tracker · SegProgress · Completeness · GoalBar · UploadQueue · UsageBar · TimeLeft'],
      ['Marketplace & ads', 'ListingCard · ListingGrid · ReviewSummary · SellerBadge · PriceSummary · InspectPins · PhotoOrder · AdSlot · BoostPicker · AdBooking · AdStats · BookBar · BookingRequest · CompareTray · SavedSearch · OfferBox · SlotBid · FilterBar · ShareButton · ReportButton · ReportDialog'],
      ['Action buttons', 'LikeButton · BellSwitch · PayButton · SpeedDial · Typing · CopyButton · CopyField · QtyButton · SwipeConfirm · ToggleGroup · FollowButton · ResendButton · GlowButton · BackToTop'],
      ['Charts', 'LineChart · Donut · Gauge · Leaderboard · Heatmap'],
      ['Text & scroll motion', 'TextReveal · Typewriter · Rotator · Shine · Highlighter · ScrollReveal · BlurIn · ScrollProgress · Odometer · CountUp'],
      ['Motion wrappers', 'Rise · Magnetic · Lift · Tilt · Spotlight · Marquee · CardExpand · Ripple · StackCards · PullRefresh · useMotion'],
      ['Interactive effects', 'Indicator · PageSwap · useFeedback · useFlash · useTick · ConfettiButton · useConfetti · Sortable · ThemeToggle · useTheme · SendButton · DeleteButton · DownloadButton · HoldButton · ExpandSearch · LiquidTabs · Burger'],
      ['Overlays', 'Modal · Drawer · confirm · useConfirm · Popover · Menu · ContextMenu · Tooltip · toast · CookieBanner · LoadingBar · useLoadingBar · CommandPalette · Tour · Lightbox · LightboxGallery · HoverCard · HoverCardBody · SplitButton · BgTask'],
      ['App shell', 'AppShell · Sidebar · Topbar · PageHeader · MobileTabbar'],
      ['Plugin', 'GeckoUI (app.use) · components'],
    ],
    notes: '<p>Full list with props, slots and examples: <code>packages/vue/README.md</code>, also on the package page on npm.</p>',
  },

  /* ================= Theme & brand ================= */
  theming: {
    title: 'Theme & brand',
    lead: 'Every colour, corner and font comes from a CSS variable. Change a few of them and the whole kit takes on your brand, in light and in dark.',
    examples: [
      {
        title: 'Try your brand',
        desc: 'Pick a colour, round the corners, change the font and flip light or dark. The changes only apply inside this box, so the rest of the page stays as it is.',
        stage: { height: 360, dots: false },
        controls: [
          { type: 'color', key: 'accent', label: 'Accent colour', value: '#5b4cf0' },
          { type: 'range', key: 'radius', label: 'Corner radius', min: 0, max: 28, step: 1, value: 20, unit: 'px' },
          { type: 'select', key: 'font', label: 'Font', options: Object.entries(FONTS).map(([id, [l]]) => [id, l]), value: 'jakarta' },
          { type: 'seg', key: 'mode', label: 'Mode', options: [['light', 'Light'], ['dark', 'Dark']], value: 'light' },
        ],
        html: () => `<div class="st-th">
          <div class="st-th__card">
            <div class="st-th__head">
              <div><small>Workspace</small><h3>Spring launch</h3></div>
              ${C.seg('view', [['board', 'Board'], ['list', 'List']], 'board')}
            </div>
            <div class="st-th__row">
              ${C.tag('On track', 'good')} ${C.tag('Design', 'accent')} ${C.avs(people, 3)}
            </div>
            <div class="st-th__meter"><span>Progress</span><b>68%</b></div>
            ${C.meter(0.68)}
            <div class="st-th__row st-th__row--end">
              <span class="st-th__sw">${C.sw(true, 'Notify me')} Notify me</span>
              ${C.btn('Later', { size: 'sm' })}${C.btn('Publish', { variant: 'primary', size: 'sm', icon: 'send' })}
            </div>
          </div>
          <div class="st-th__side">
            ${C.kpi('Tasks done', '<span data-count="128">0</span>', '+12 this week', 'gk-kpi--accent')}
            <div class="st-th__chip">${icon('sparkle')}<span>Brand gradient</span></div>
          </div>
        </div>`,
        mount: (stage, c) => {
          applyTheme(stage, c);
          M.rise(stage.querySelectorAll('.st-th__card, .st-th__side > *'));
          C.animateBits(stage);
        },
        update: (stage, c) => applyTheme(stage, c),
        code: (c) => {
          const v = themeVars(c);
          return [
            { label: 'CSS', lang: 'css', code: `/* your-brand.css — load it after the Gecko UI Kit CSS files */
:root {
  --gk-accent: ${c.accent};
  --gk-accent-2: ${v['--gk-accent-2']};      /* hover */
  --gk-accent-ink: ${v['--gk-accent-ink']};                     /* text on the accent */
  --gk-accent-soft: ${v['--gk-accent-soft']};
  --gk-accent-line: ${v['--gk-accent-line']};
  --gk-accent-grad: ${v['--gk-accent-grad']};
  --gk-r-lg: ${v['--gk-r-lg']}; --gk-r: ${v['--gk-r']}; --gk-r-sm: ${v['--gk-r-sm']}; --gk-r-xs: ${v['--gk-r-xs']};
  --gk-font: ${v['--gk-font']};
}
/* dark mode can have its own accent if you like */
[data-theme="dark"] {
  --gk-accent: ${c.accent};
}` },
            { label: 'JS', lang: 'js', code: `import { restoreTheme, theme } from '@gecko-ui-kit/motion'

restoreTheme()                    // use the saved choice before the page shows
theme('${c.mode}', button)            // switch to ${c.mode}, with a circle reveal from the button` },
          ];
        },
      },
      {
        title: 'Dark mode with a circle reveal',
        desc: '<code>theme()</code> switches the whole page and the new theme grows out of the button you pressed. This one changes the real playground theme, just like the button in the top bar.',
        stage: { height: 200 },
        html: () => `<div class="st-mode">
          ${C.seg('mode', [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']], M.getTheme(), { size: 'lg' })}
          <p class="gk-muted">Saved for next time, too.</p>
        </div>`,
        mount: (stage) => {
          const s = stage.querySelector('.gk-seg');
          s.addEventListener('click', (e) => {
            const b = e.target.closest('button[data-v]'); if (!b) return;
            M.theme(b.dataset.v, b, { storageKey: 'tandem-pg:theme' });
          });
          // keep the seg in step when the theme changes somewhere else (e.g. the top bar)
          const sync = () => {
            if (!s.isConnected) { removeEventListener('gk:themechange', sync); return; } // demo is gone
            const b = s.querySelector(`[data-v="${M.getTheme()}"]`); if (!b || b.getAttribute('aria-pressed') === 'true') return;
            s.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b));
            M.indicator(s.querySelector('.gk-seg__thumb'), b, { radius: 99 });
          };
          addEventListener('gk:themechange', sync);
          return () => removeEventListener('gk:themechange', sync);
        },
        code: [
          { label: 'JS', lang: 'js', code: `import { theme, toggleTheme, getTheme, restoreTheme } from '@gecko-ui-kit/motion'

restoreTheme('my-app:theme')       // early, so there is no flash of the wrong theme

const button = document.querySelector('.theme-btn')
button.addEventListener('click', () => {
  toggleTheme(button, { storageKey: 'my-app:theme' })   // light ⇄ dark
})

// or pick one: theme('dark', button)
// react to changes anywhere:
addEventListener('gk:themechange', (e) => console.log('now', e.detail, getTheme()))` },
          { label: 'HTML', lang: 'html', code: `<!-- dark mode is just this attribute on <html> -->
<html data-theme="dark">
  …
  <button class="gk-iconbtn theme-btn" aria-label="Switch theme">…</button>
</html>` },
        ],
      },
      {
        title: 'Three ways to theme',
        body: `<ol>
            <li><b>Whole site.</b> Put your variables in <code>:root</code>, in a CSS file you load after the Gecko UI Kit files. This is what most projects need.</li>
            <li><b>Just one section.</b> Put them on a class instead, like <code>.promo { --gk-accent: #0f9f9a; }</code>. Everything inside picks them up. If you change <code>--gk-accent</code> there, set <code>--gk-accent-grad</code> there too, because it is built from the accent.</li>
            <li><b>Dark mode.</b> Add <code>data-theme="dark"</code> to <code>&lt;html&gt;</code>, or let <code>theme()</code> do it with the circle reveal. Override dark values inside <code>[data-theme="dark"] { … }</code>.</li>
          </ol>
          <p>The full list of variables is on the <a href="#/foundations/colors">Colours</a>, <a href="#/foundations/type">Typography</a>, <a href="#/foundations/spacing">Spacing</a> and <a href="#/foundations/shadows">Shadows</a> pages. If you change the font, remember to load it too (for example from Google Fonts).</p>`,
      },
      {
        title: 'Your language: Thai, Chinese, Russian',
        desc: 'One call switches every built-in word of the kit (buttons, hints, screen reader text) and the date and number format. Pick a language: the date picker, the countdown, the password checklist and the toast all follow.',
        stage: { height: 470, dots: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English'], ['zh', '中文'], ['ru', 'Русский']], value: 'th' },
        ],
        html: () => '<div class="st-lc"></div>',
        mount: (stage, c) => buildLang(stage, c),
        update: (stage, c) => buildLang(stage, c),
        code: (c) => langCode(c),
      },
    ],
    api: [
      ['setLocale(lang, ...dicts)', 'Switch the built-in words: <code>\'th\'</code>, <code>\'zh\'</code>, <code>\'ru\'</code> or any code with your own dictionary. Also sets <code>&lt;html lang&gt;</code> and the date/number locale. <code>setLocale()</code> goes back to English.'],
      ['addWords(dict)', 'Add or change a few words: <code>addWords({ carousel: { next: \'…\' } })</code>.'],
      ['getLocale()', 'The Intl locale in use (<code>\'th-TH\'</code>…), or <code>undefined</code> before setLocale().'],
      ['onLocale(fn)', 'Runs <code>fn(lang)</code> after every switch (rebuild pieces already on screen). Returns <code>off()</code>.'],
      ['theme(next, button, opts)', 'Switch to <code>\'light\'</code> or <code>\'dark\'</code>. The new theme grows from <code>button</code>. Options: <code>storageKey</code>, <code>duration</code>, <code>easing</code>. Returns a promise.'],
      ['toggleTheme(button, opts)', 'Flip between light and dark.'],
      ['getTheme()', 'Returns <code>\'light\'</code> or <code>\'dark\'</code>.'],
      ['restoreTheme(storageKey)', 'Apply the saved theme. Call it as early as you can.'],
      ['gk:themechange event', 'Fired on <code>window</code> after a switch; <code>e.detail</code> is the new theme.'],
    ],
  },
};
