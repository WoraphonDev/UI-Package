/* Foundations pages. Each key is a sub-page id from nav.js. See kit.js for the definition format. */
import { ICONS } from '@gecko-ui-kit/icons';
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
    list: [['--bg', 'Page background'], ['--bg-2', 'Sunken areas, tracks'], ['--card', 'Cards, inputs, menus'], ['--card-2', 'Hover, stripes'], ['--line', 'Borders, dividers'], ['--line-2', 'Stronger borders']],
    code: `.panel {
  background: var(--card);
  border: 1px solid var(--line);
}
.panel__footer { background: var(--card-2); }
body { background: var(--bg); }`,
  },
  {
    title: 'Ink', desc: 'Text colours, from the strongest heading down to hints you barely notice.',
    list: [['--ink', 'Headings, main text'], ['--ink-2', 'Body text'], ['--muted', 'Labels, secondary text'], ['--faint', 'Placeholders, hints']],
    code: `h2   { color: var(--ink); }
p    { color: var(--ink-2); }
small { color: var(--muted); }
.input::placeholder { color: var(--faint); }`,
  },
  {
    title: 'Brand', desc: 'Your accent colour and its helpers. Change these first when you rebrand.',
    list: [['--accent', 'Buttons, highlights'], ['--accent-2', 'Accent on hover'], ['--accent-ink', 'Text on the accent'], ['--accent-soft', 'Soft fills, focus rings'], ['--accent-line', 'Borders on soft fills'], ['--accent-grad', 'Gradient for big moments']],
    code: `.btn--primary {
  background: var(--accent);
  color: var(--accent-ink);
}
.btn--primary:hover { background: var(--accent-2); }
.hero { background: var(--accent-grad); }`,
  },
  {
    title: 'Status', desc: 'Good, warning and bad, each with a soft version for backgrounds.',
    list: [['--good', 'Success, going up'], ['--good-soft', 'Success background'], ['--warn', 'Needs attention'], ['--warn-soft', 'Warning background'], ['--bad', 'Errors, going down'], ['--bad-soft', 'Error background']],
    code: `.notice--ok {
  color: var(--good);
  background: var(--good-soft);
}
.notice--error {
  color: var(--bad);
  background: var(--bad-soft);
}`,
  },
  {
    title: 'Hues', desc: 'Extra colours for avatars, tags and charts, so groups of things are easy to tell apart.',
    list: [['--hue-indigo', 'Avatars, charts'], ['--hue-teal', 'Avatars, charts'], ['--hue-rose', 'Avatars, charts'], ['--hue-amber', 'Avatars, charts'], ['--hue-violet', 'Avatars, charts'], ['--hue-green', 'Avatars, charts'], ['--hue-slate', 'Avatars, charts'], ['--hue-sky', 'Avatars, charts']],
    code: `.chart-bar--design { background: var(--hue-violet); }
.chart-bar--sales  { background: var(--hue-teal); }

/* avatars already use them: */
/* <span class="av av--rose">MC</span> */`,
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
  ['--fs-2xl', 'Page titles'], ['--fs-xl', 'Big numbers, hero text'], ['--fs-lg', 'Section titles'], ['--fs-md', 'Card titles, large buttons'],
  ['--fs', 'Body text (the default)'], ['--fs-sm', 'Labels, small buttons'], ['--fs-xs', 'Captions, badges'],
];
const WEIGHTS = [['500', 'Regular'], ['650', 'Semibold'], ['800', 'Bold']];

/* ---------------- spacing ---------------- */
const RADII = [['--r-xs', 'Tags, small bits'], ['--r-sm', 'Small buttons'], ['--r', 'Inputs, tiles'], ['--r-lg', 'Cards'], ['--r-xl', 'Modals, drawers'], ['--r-full', 'Pills, avatars']];
const SPACES = [['--s-1', 'Icon to text'], ['--s-2', 'Tight groups'], ['--s-3', 'Between controls'], ['--s-4', 'Default gap'], ['--s-5', 'Card padding'], ['--s-6', 'Section padding'], ['--s-8', 'Between sections'], ['--gap', 'Grid gap']];
const applyBox = (stage, c) => {
  const box = stage.querySelector('.fd-try'); if (!box) return;
  box.style.setProperty('--fd-pad', `var(--${c.pad})`);
  box.style.setProperty('--fd-rad', `var(--${c.rad})`);
  box.style.setProperty('--fd-gap', `var(--${c.gap})`);
};

/* ---------------- shadows ---------------- */
const HOVER = { '--shadow-1': '--shadow-2', '--shadow-2': '--shadow-3', '--shadow-3': '--shadow-3' };
const SHADOWS = [['--shadow-1', 'Resting', 'Cards and inputs sitting on the page.'], ['--shadow-2', 'Raised', 'Hover states, popovers and menus.'], ['--shadow-3', 'Floating', 'Modals, drawers and toasts above everything.']];

/* ---------------- icons ---------------- */
const applyIcons = (stage, c) => {
  const grid = stage.querySelector('.fd-icons'); if (!grid) return;
  grid.style.setProperty('--fd-size', `${c.size}px`);
  grid.style.setProperty('--fd-stroke', c.stroke);
};

export default {
  /* ================= Colours ================= */
  colors: {
    title: 'Colours',
    lead: 'Every colour is a CSS variable with a light and a dark value. Use the variable, never the hex code, and your page switches themes and brands for free. The values below are read live, so flip the theme and watch them change.',
    examples: COLOR_GROUPS.map(swatchExample),
    notes: `<h2>Good to know</h2>
      <ul>
        <li>Write <code>var(--card)</code> instead of <code>#ffffff</code>. That one habit is what makes dark mode work.</li>
        <li>Pair each colour with its partner: <code>--accent</code> with <code>--accent-ink</code>, <code>--good</code> with <code>--good-soft</code>.</li>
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
          { label: 'CSS', lang: 'css', code: `.page-title { font-size: var(--fs-2xl); font-weight: ${c.weight}; letter-spacing: -.03em; }
.card-title { font-size: var(--fs-md); font-weight: ${c.weight}; }
.caption    { font-size: var(--fs-xs); color: var(--muted); }` },
          { label: 'HTML', lang: 'html', code: `<h1 class="page-title">${esc(c.text)}</h1>` },
        ],
      },
      {
        title: 'The font',
        desc: 'Everything uses <code>--font</code>. The default is Plus Jakarta Sans, with the system font as a fallback.',
        stage: { height: 220 },
        html: () => `<div class="fd-font" data-var="--font">
          <div class="fd-font__big">Aa</div>
          <div class="fd-font__info">
            <small data-val></small>
            <p class="fd-font__abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 &amp; ? ! %</p>
            <div class="fd-font__weights">${[400, 500, 600, 700, 800].map((w) => `<span style="font-weight:${w}">${w}</span>`).join('')}</div>
          </div></div>`,
        mount: (stage) => {
          fillValues(stage);
          M.rise(stage.querySelectorAll('.fd-font__big, .fd-font__info > *'), { stagger: 0.07 });
        },
        code: [
          { label: 'CSS', lang: 'css', code: `/* load the font, then point --font at it */
@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

:root { --font: "Plus Jakarta Sans", system-ui, sans-serif; }` },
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
.word { display: inline-block; overflow: hidden; }
.ch   { display: inline-block; }` },
        ],
      },
    ],
    api: [
      ['--font', 'The font family for everything.'],
      ['--fs-xs … --fs-2xl', 'The seven sizes: <code>--fs-xs</code>, <code>--fs-sm</code>, <code>--fs</code>, <code>--fs-md</code>, <code>--fs-lg</code>, <code>--fs-xl</code>, <code>--fs-2xl</code>.'],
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
        code: [{ label: 'CSS', lang: 'css', code: `.tag    { border-radius: var(--r-xs); }
.input  { border-radius: var(--r); }
.card   { border-radius: var(--r-lg); }
.avatar { border-radius: var(--r-full); }` }],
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
        code: [{ label: 'CSS', lang: 'css', code: `.card    { padding: var(--s-5); }
.toolbar { display: flex; gap: var(--s-3); }
.grid    { display: grid; gap: var(--gap); }
.section + .section { margin-top: var(--s-8); }` }],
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
  padding: var(--${c.pad});
  gap: var(--${c.gap});
  border-radius: var(--${c.rad});
  background: var(--card);
  border: 1px solid var(--line);
}` }],
      },
    ],
    api: [
      ['--r-xs, --r-sm, --r, --r-lg, --r-xl, --r-full', 'Corner sizes, from tags up to pills.'],
      ['--s-1 … --s-8', 'Spacing steps of 4px: 4, 8, 12, 16, 20, 24 and 32.'],
      ['--gap', 'The default gap between cards in a grid.'],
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
        html: (c) => `<div class="fd-shadows ${c.grow ? 'is-grow' : ''}">${SHADOWS.map(([name, label, use]) => `<div class="fd-sh" data-lift="${c.lift}" style="--fd-sh:var(${name});--fd-sh-hover:var(${HOVER[name]})">
            <b>${label}</b><code>${name}</code><p>${use}</p></div>`).join('')}</div>`,
        mount: (stage) => { M.rise(stage.querySelectorAll('.fd-sh'), { stagger: 0.08 }); M.lift(stage); },
        code: (c) => [
          { label: 'HTML', lang: 'html', code: `<div class="card" data-lift="${c.lift}">Resting</div>
<div class="menu">Raised</div>
<div class="modal">Floating</div>` },
          { label: 'CSS', lang: 'css', code: `.card  { box-shadow: var(--shadow-1); transition: box-shadow .3s; }
${c.grow ? '.card:hover { box-shadow: var(--shadow-2); }\n' : ''}.menu  { box-shadow: var(--shadow-2); }
.modal { box-shadow: var(--shadow-3); }` },
          { label: 'JS', lang: 'js', code: `import { lift } from '@gecko-ui-kit/motion'

lift(document)   // every [data-lift] rises on hover (mouse and trackpad only)
// bindAll(root) from @gecko-ui-kit/components does this for you` },
        ],
      },
    ],
    api: [
      ['--shadow-1', 'Resting: cards, inputs, tiles.'],
      ['--shadow-2', 'Raised: hover, popovers, menus, dropdowns.'],
      ['--shadow-3', 'Floating: modals, drawers, toasts.'],
      ['lift(root, y)', 'Every <code>[data-lift]</code> inside <code>root</code> rises by <code>y</code> px on hover (default <code>-4</code>, or the value of <code>data-lift</code>). Skipped on touch screens and with reduced motion.'],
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
          stage.querySelector('.searchbox input').addEventListener('input', (e) => {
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
.toolbar svg.ico { width: ${c.size}px; height: ${c.size}px; }
/* they follow the text colour */
.danger { color: var(--bad); }` },
        ],
      },
    ],
    api: [
      ['icon(name, cls, { stroke })', 'Returns the SVG as a string. <code>cls</code> adds a class; <code>stroke</code> sets the line width (default <code>1.7</code>). Unknown names show the sparkle icon.'],
      ['ICONS', 'An array with every icon name.'],
      ['register(name, paths)', 'Add a new icon or replace one. <code>paths</code> is the SVG inside, like <code>\'&lt;path d="…"/&gt;\'</code>.'],
    ],
  },
};
