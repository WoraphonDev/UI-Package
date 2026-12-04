/* Getting started pages. Each key is a sub-page id from nav.js. See kit.js for the definition format. */
import { M, C, O, icon, esc, people, codeBlock } from '../kit.js';

/* ---------------- shared bits ---------------- */
const PACKAGES = [
  ['@gecko-ui-kit/tokens', 'droplet', 'Colours, type sizes, radius, spacing and shadows as CSS variables, in light and dark. Plus a tiny reset.'],
  ['@gecko-ui-kit/icons', 'star', 'Simple line icons. <code>icon(\'search\')</code> gives you an SVG you can drop into any HTML.'],
  ['@gecko-ui-kit/motion', 'sparkle', 'Every animation: stretchy indicator, page swap, text reveal, rise, count-up, drag &amp; drop, theme reveal and more.'],
  ['@gecko-ui-kit/components', 'layers', 'Buttons, inputs, segmented, switch, tabs, tags, avatars, cards, tables, meters and rings, already wired to the motion.'],
  ['@gecko-ui-kit/overlays', 'window', 'Things that pop up: tooltip, popover, menu, modal, drawer, toast and a command palette.'],
  ['@gecko-ui-kit/shell', 'sidebar', 'A whole app frame from one config: sidebar with rail and flyout, topbar, page header, router and mobile tab bar.'],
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
  jakarta: ['Plus Jakarta Sans', '"Plus Jakarta Sans", system-ui, sans-serif'],
  system: ['System UI', 'system-ui, -apple-system, "Segoe UI", sans-serif'],
  serif: ['Serif', 'Georgia, "Times New Roman", serif'],
  mono: ['Monospace', 'ui-monospace, "SF Mono", Menlo, monospace'],
};
/* Everything the theme demo writes onto its wrapper */
const themeVars = (c) => {
  const a = c.accent, r = +c.radius;
  return {
    '--accent': a,
    '--accent-2': `color-mix(in oklab, ${a} 84%, black)`,
    '--accent-ink': inkFor(a),
    '--accent-soft': `color-mix(in oklab, ${a} 14%, var(--card))`,
    '--accent-line': `color-mix(in oklab, ${a} 38%, var(--card))`,
    '--accent-grad': `linear-gradient(140deg, ${a}, color-mix(in oklab, ${a} 60%, #c04cf0))`,
    '--r-lg': `${r}px`, '--r': `${Math.round(r * 0.7)}px`, '--r-sm': `${Math.round(r * 0.5)}px`, '--r-xs': `${Math.round(r * 0.4)}px`,
    '--font': FONTS[c.font][1],
  };
};
const applyTheme = (stage, c) => {
  const box = stage.querySelector('.st-th'); if (!box) return;
  box.dataset.theme = c.mode;
  Object.entries(themeVars(c)).forEach(([k, v]) => box.style.setProperty(k, v));
};

export default {
  /* ================= Introduction ================= */
  intro: {
    title: 'Introduction',
    lead: 'Tandem UI is a small kit for building web apps that feel alive: motion, styles, components and a ready-made app frame. It is plain JavaScript, so it works in any project, with or without a framework.',
    examples: [
      {
        title: 'What you get',
        body: `<p>Everything is split into six small packages. Use only the ones you need: a landing page might take just the tokens and the motion, while a full app can take all six.</p>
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
            ${C.kpi('Covered', '<span data-n="cover">0</span>%', '', 'kpi--accent')}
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
            M.$$('.meter > i', root).forEach((bar, i) => M.meter(bar, d.f[i], first ? 0.45 + i * 0.05 : i * 0.04));
          };
          M.title(root.querySelector('.st-demo__title'));
          M.rise(root.querySelectorAll('.kpi'), { delay: 0.1 });
          M.slide(root.querySelectorAll('.st-demo__list li'), { delay: 0.3, stagger: 0.06 });
          set('week', true);
          // bindAll (run by the playground) already made the seg stretchy; we only listen for the change
          root.querySelector('.seg').addEventListener('click', (e) => {
            const b = e.target.closest('button[data-v]'); if (b) set(b.dataset.v, false);
          });
        },
        code: [
          { label: 'JS', lang: 'js', code: `import { title, rise, slide, count, meter } from '@gecko-ui-kit/motion'
import { seg, kpi, bindAll } from '@gecko-ui-kit/components'

const card = document.querySelector('.overview')
bindAll(card)                                    // makes the seg's thumb stretchy

title(card.querySelector('h3'))                  // letters roll up
rise(card.querySelectorAll('.kpi'))              // tiles rise one after another
slide(card.querySelectorAll('li'), { delay: 0.3 })

const hours = card.querySelector('[data-n="hours"]')
count(hours, 312, (v) => Math.round(v).toLocaleString())
card.querySelectorAll('.meter > i').forEach((bar, i) => meter(bar, [0.82, 0.64, 0.91][i]))` },
          { label: 'HTML', lang: 'html', code: `<div class="overview">
  <h3>Good morning, Pim</h3>
  <div class="seg" data-seg="range">
    <span class="seg__thumb"></span>
    <button data-v="week" aria-pressed="true">Week</button>
    <button data-v="month" aria-pressed="false">Month</button>
  </div>
  <div class="kpi"><small>Hours planned</small><b><span data-n="hours">0</span></b></div>
  <ul>
    <li>Pim Wong <span class="meter"><i></i></span></li>
  </ul>
</div>` },
        ],
      },
      {
        title: 'How the pages are organised',
        body: `<p>The menu on the left follows the way you build something:</p>
          <ul>
            <li><b>Getting started</b>: this page, how to install, and how to put your own brand on it.</li>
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
        title: 'Before you start',
        body: `<p><b>The packages are not on npm yet.</b> Until they are, you have two easy options:</p>
          <ul>
            <li>Copy the <code>packages/</code> folder from this repo into your project, and point to it (see “No bundler” below).</li>
            <li>Or install straight from the folder on your computer. Install the packages you use <em>and</em> the ones they depend on, in one go:</li>
          </ul>
          ${codeBlock(`npm install gsap ../tandem-ui/packages/tokens ../tandem-ui/packages/icons ../tandem-ui/packages/motion ../tandem-ui/packages/components`, 'sh')}
          <p>Change <code>../tandem-ui</code> to wherever this repo lives on your computer.</p>`,
      },
      {
        title: 'Install with npm',
        body: `<p>Once the packages are published, this is all you need. <code>gsap</code> is listed separately because the motion runs on it, and your project should own its copy.</p>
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
          <p>Want only the variables without the reset? Use <code>@gecko-ui-kit/tokens/tokens.css</code> instead of <code>style.css</code>.</p>`,
      },
      {
        title: 'Hello, Tandem',
        desc: 'The smallest useful page: a card that rises in, and a button that shows a toast. Click it.',
        stage: { height: 220 },
        html: () => `<div class="card st-hello">
          <h3>Hello, Tandem</h3>
          <p class="muted">Your first card, with motion.</p>
          ${C.btn('Say hi', { variant: 'primary', icon: 'sparkle', magnetic: true })}
        </div>`,
        mount: (stage) => {
          M.rise(stage.querySelector('.st-hello'));
          stage.querySelector('.btn').addEventListener('click', (e) => { M.pop(e.currentTarget); O.toast('Hi there!', { icon: 'sparkle' }); });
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
app.innerHTML = \`<div class="card">
  <h3>Hello, Tandem</h3>
  <p class="muted">Your first card, with motion.</p>
  \${btn('Say hi', { variant: 'primary', icon: 'sparkle', magnetic: true })}
</div>\`

bindAll(app)                 // hover effects, seg, switches…
rise(app.querySelector('.card'))
app.querySelector('.btn').addEventListener('click', () => toast('Hi there!', { icon: 'sparkle' }))` },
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
        body: `<p>You can skip build tools entirely. Load the CSS with <code>&lt;link&gt;</code> tags, then tell the browser where each package lives with an <em>import map</em>. GSAP can come from a CDN. This playground works exactly this way.</p>
          ${codeBlock(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="./vendor/tandem/tokens/style.css">
  <link rel="stylesheet" href="./vendor/tandem/motion/motion.css">
  <link rel="stylesheet" href="./vendor/tandem/components/style.css">
  <link rel="stylesheet" href="./vendor/tandem/overlays/style.css">
  <link rel="stylesheet" href="./vendor/tandem/shell/style.css">

  <!-- Tell the browser where "@gecko-ui-kit/…" and "gsap" live -->
  <script type="importmap">
  {
    "imports": {
      "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/index.js",
      "gsap/": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/",
      "@gecko-ui-kit/icons": "./vendor/tandem/icons/index.js",
      "@gecko-ui-kit/motion": "./vendor/tandem/motion/index.js",
      "@gecko-ui-kit/components": "./vendor/tandem/components/index.js",
      "@gecko-ui-kit/overlays": "./vendor/tandem/overlays/index.js",
      "@gecko-ui-kit/shell": "./vendor/tandem/shell/index.js"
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
    app.innerHTML = '<div class="card">' + btn('Hello', { variant: 'primary' }) + '</div>'
    bindAll(app)
    rise(app.querySelector('.card'))
  </script>
</body>
</html>`, 'html')}
          <p>Here <code>vendor/tandem/</code> is the copied <code>packages/</code> folder. Because it uses ES modules, open the page through a local server (for example <code>python3 -m http.server</code>), not by double-clicking the file.</p>`,
      },
    ],
    api: [
      ['@gecko-ui-kit/tokens', 'CSS only. <code>style.css</code> = variables + reset, <code>tokens.css</code> = variables only, <code>base.css</code> = reset only.'],
      ['@gecko-ui-kit/icons', 'JS only: <code>icon</code>, <code>ICONS</code>, <code>register</code>.'],
      ['@gecko-ui-kit/motion', 'JS + <code>motion.css</code>. Needs <code>gsap</code>.'],
      ['@gecko-ui-kit/components', 'JS + <code>style.css</code>. Uses icons and motion.'],
      ['@gecko-ui-kit/overlays', 'JS + <code>style.css</code>. Uses icons, motion and components.'],
      ['@gecko-ui-kit/shell', 'JS + <code>style.css</code>. Uses all of the above.'],
    ],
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
            ${C.kpi('Tasks done', '<span data-count="128">0</span>', '+12 this week', 'kpi--accent')}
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
            { label: 'CSS', lang: 'css', code: `/* your-brand.css — load it after the Tandem CSS files */
:root {
  --accent: ${c.accent};
  --accent-2: ${v['--accent-2']};      /* hover */
  --accent-ink: ${v['--accent-ink']};                     /* text on the accent */
  --accent-soft: ${v['--accent-soft']};
  --accent-line: ${v['--accent-line']};
  --accent-grad: ${v['--accent-grad']};
  --r-lg: ${v['--r-lg']}; --r: ${v['--r']}; --r-sm: ${v['--r-sm']}; --r-xs: ${v['--r-xs']};
  --font: ${v['--font']};
}
/* dark mode can have its own accent if you like */
[data-theme="dark"] {
  --accent: ${c.accent};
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
          <p class="muted">Saved for next time, too.</p>
        </div>`,
        mount: (stage) => {
          const s = stage.querySelector('.seg');
          s.addEventListener('click', (e) => {
            const b = e.target.closest('button[data-v]'); if (!b) return;
            M.theme(b.dataset.v, b, { storageKey: 'tandem-pg:theme' });
          });
          // keep the seg in step when the theme changes somewhere else (e.g. the top bar)
          const sync = () => {
            if (!s.isConnected) { removeEventListener('themechange', sync); return; } // demo is gone
            const b = s.querySelector(`[data-v="${M.getTheme()}"]`); if (!b || b.getAttribute('aria-pressed') === 'true') return;
            s.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b));
            M.indicator(s.querySelector('.seg__thumb'), b, { radius: 99 });
          };
          addEventListener('themechange', sync);
          return () => removeEventListener('themechange', sync);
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
addEventListener('themechange', (e) => console.log('now', e.detail, getTheme()))` },
          { label: 'HTML', lang: 'html', code: `<!-- dark mode is just this attribute on <html> -->
<html data-theme="dark">
  …
  <button class="iconbtn theme-btn" aria-label="Switch theme">…</button>
</html>` },
        ],
      },
      {
        title: 'Three ways to theme',
        body: `<ol>
            <li><b>Whole site.</b> Put your variables in <code>:root</code>, in a CSS file you load after the Tandem files. This is what most projects need.</li>
            <li><b>Just one section.</b> Put them on a class instead, like <code>.promo { --accent: #0f9f9a; }</code>. Everything inside picks them up. If you change <code>--accent</code> there, set <code>--accent-grad</code> there too, because it is built from the accent.</li>
            <li><b>Dark mode.</b> Add <code>data-theme="dark"</code> to <code>&lt;html&gt;</code>, or let <code>theme()</code> do it with the circle reveal. Override dark values inside <code>[data-theme="dark"] { … }</code>.</li>
          </ol>
          <p>The full list of variables is on the <a href="#/foundations/colors">Colours</a>, <a href="#/foundations/type">Typography</a>, <a href="#/foundations/spacing">Spacing</a> and <a href="#/foundations/shadows">Shadows</a> pages. If you change the font, remember to load it too (for example from Google Fonts).</p>`,
      },
    ],
    api: [
      ['theme(next, button, opts)', 'Switch to <code>\'light\'</code> or <code>\'dark\'</code>. The new theme grows from <code>button</code>. Options: <code>storageKey</code>, <code>duration</code>, <code>easing</code>. Returns a promise.'],
      ['toggleTheme(button, opts)', 'Flip between light and dark.'],
      ['getTheme()', 'Returns <code>\'light\'</code> or <code>\'dark\'</code>.'],
      ['restoreTheme(storageKey)', 'Apply the saved theme. Call it as early as you can.'],
      ['themechange event', 'Fired on <code>window</code> after a switch; <code>e.detail</code> is the new theme.'],
    ],
  },
};
