/* Foundations → Numbers & dates (format) and safe HTML (html``). Merged into the Foundations pages in main.js. */
import { format, html, raw } from '@gecko-ui-kit/components';
import { icon } from '../kit.js';

const LOCALES = { en: 'en-GB', th: 'th-TH', zh: 'zh-CN', ru: 'ru-RU' };
const DICT = { en: '', th: "import th from '@gecko-ui-kit/components/locales/th.js'\n", zh: "import zh from '@gecko-ui-kit/components/locales/zh.js'\n", ru: "import ru from '@gecko-ui-kit/components/locales/ru.js'\n" };
const ITEMS = { en: ['Helmet', 'Rain coat', 'Lock'], th: ['หมวกกันน็อก', 'เสื้อกันฝน', 'กุญแจ'], zh: ['头盔', '雨衣', '车锁'], ru: ['Шлем', 'Дождевик', 'Замок'] };
const CURRENCY = { en: 'GBP', th: 'THB', zh: 'CNY', ru: 'RUB' };
const DAY = 864e5;
/** Fixed moments so the page reads the same every day (and the layout check stays steady). */
const NOW = Date.parse('2026-12-09T07:30:00Z');

const rowsOf = (c) => {
  const o = { locale: LOCALES[c.lang], ...(c.cal === 'gregory' ? { calendar: 'gregory' } : {}) };
  const d = { ...o, style: c.style };
  return [
    ['money', `format.money(1290, { currency: '${CURRENCY[c.lang]}' })`, format.money(1290, { ...o, currency: CURRENCY[c.lang] })],
    ['number', 'format.number(1234567, { compact: true })', format.number(1234567, { ...o, compact: true })],
    ['percent', 'format.percent(0.256)', format.percent(0.256, o)],
    ['date', `format.date('2026-12-09'${c.style !== 'medium' ? `, { style: '${c.style}' }` : ''})`, format.date('2026-12-09', d)],
    ['time', 'format.date(at, { time: true })', format.date(NOW, { ...d, time: true, timeZone: 'Asia/Bangkok' })],
    ['range', "format.range('2026-12-09', '2026-12-12')", format.range('2026-12-09', '2026-12-12', d)],
    ['relative', 'format.relative(at)', format.relative(NOW - 3 * DAY, { ...o, now: NOW })],
    ['relative', 'format.relative(pickUp)', format.relative(NOW + 2 * 36e5, { ...o, now: NOW })],
    ['duration', 'format.duration(150 * 60e3)', format.duration(150 * 60e3, o)],
    ['bytes', 'format.bytes(1536)', format.bytes(1536, o)],
    ['list', 'format.list(items)', format.list(ITEMS[c.lang], o)],
  ];
};
const optsCode = (c) => {
  const parts = [];
  if (c.cal === 'gregory') parts.push("calendar: 'gregory'");
  if (c.style !== 'medium') parts.push(`style: '${c.style}'`);
  return parts.length ? `, { ${parts.join(', ')} }` : '';
};

/** The calls in the code tab, each with what it gives now as a comment (comments lined up). */
const callsCode = (c) => {
  const l = { locale: LOCALES[c.lang] }, d = { ...l, style: c.style, ...(c.cal === 'gregory' ? { calendar: 'gregory' } : {}) };
  const lines = [
    [`format.money(1290, { currency: '${CURRENCY[c.lang]}' })`, format.money(1290, { ...l, currency: CURRENCY[c.lang] })],
    [`format.date('2026-12-09'${optsCode(c)})`, format.date('2026-12-09', d)],
    [`format.range(start, end${optsCode(c)})`, format.range('2026-12-09', '2026-12-12', d)],
    ['format.relative(review.at)', format.relative(NOW - 3 * DAY, { ...l, now: NOW })],
    ['format.duration(150 * 60e3)', format.duration(150 * 60e3, l)],
    ['format.list(items)', format.list(ITEMS[c.lang], l)],
  ];
  const w = Math.max(...lines.map(([a]) => a.length)) + 3;
  return lines.map(([a, b]) => `${a.padEnd(w)}// ${b}`).join('\n');
};

/** What the review card looks like, built from the visitor's name. */
const reviewCard = (name, text) => html`<article class="fd-safe__card"><b>${name}</b><span class="fd-safe__stars">${raw(icon('star'))} 5</span><p>${text}</p></article>`;

export default {
  format: {
    title: 'Numbers & dates',
    lead: 'One set of formatters for money, numbers, dates, date ranges, "3 days ago", durations, file sizes and lists. They follow <code>setLocale()</code>, so your own text matches the kit. Thai writes Buddhist years (พ.ศ.).',
    examples: [
      {
        title: 'Formatters',
        desc: 'Each line is one call. Change the language and the date style: the same code gives the right words, digits and order. Every call also takes <code>{ locale }</code> for one-off changes.',
        stage: { height: 470, center: false, dots: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย'], ['zh', '中文'], ['ru', 'Русский']], value: 'th' },
          { type: 'seg', key: 'cal', label: 'Thai year', options: [['buddhist', 'พ.ศ. 2569'], ['gregory', 'ค.ศ. 2026']], value: 'buddhist' },
          { type: 'seg', key: 'style', label: 'Date style', options: [['short', 'Short'], ['medium', 'Medium'], ['long', 'Long']], value: 'medium' },
        ],
        html: (c) => `<table class="fd-fmt" lang="${c.lang}"><tbody>${rowsOf(c).map(([k, call, out]) => html`<tr><th scope="row"><code>${call}</code></th><td>${out}</td></tr>`).join('')}</tbody></table>`,
        code: (c) => [
          { label: 'JS', lang: 'js', code: `import { setLocale } from '@gecko-ui-kit/motion'
import { format } from '@gecko-ui-kit/components'
${DICT[c.lang]}
${c.lang === 'en' ? '// English is the default: no setLocale() needed' : `setLocale('${c.lang}', ${c.lang})   // once, at start`}

${callsCode(c)}` },
        ],
      },
      {
        title: 'Safe HTML from users',
        desc: 'Names and reviews come from people. Build HTML with <code>html</code>: every <code>${value}</code> is escaped, so a name with tags shows as text. <code>raw()</code> is for markup you made yourself, like an icon.',
        stage: { height: 230 },
        controls: [
          { type: 'text', key: 'name', label: 'Name someone typed', value: '<img src=x onerror=alert(1)> Somchai' },
          { type: 'text', key: 'text', label: 'Their review', value: 'Clean bike, <b>easy</b> pick-up.' },
          { type: 'seg', key: 'way', label: 'Write it with', options: [['html', 'html``'], ['esc', 'esc()']], value: 'html' },
        ],
        html: (c) => `<div class="fd-safe">${reviewCard(c.name, c.text)}</div>`,
        code: (c) => [
          { label: 'JS', lang: 'js', code: c.way === 'html' ? `import { html, raw } from '@gecko-ui-kit/components'
import { icon } from '@gecko-ui-kit/icons'

const review = { name: ${JSON.stringify(c.name)}, text: ${JSON.stringify(c.text)} }
box.innerHTML = html\`<article><b>\${review.name}</b>\${raw(icon('star'))} 5<p>\${review.text}</p></article>\`
// options that take HTML accept it too: card({ title: html\`Reviews for \${bike.name}\` })` : `import { esc } from '@gecko-ui-kit/components'
import { icon } from '@gecko-ui-kit/icons'

const review = { name: ${JSON.stringify(c.name)}, text: ${JSON.stringify(c.text)} }
box.innerHTML = \`<article><b>\${esc(review.name)}</b>\${icon('star')} 5<p>\${esc(review.text)}</p></article>\`
// forget one esc() and the name runs as HTML: html\`\` cannot forget` },
          { label: 'HTML', lang: 'html', code: String(reviewCard(c.name, c.text)).replace(/<svg[\s\S]*?<\/svg>/, '<svg>…</svg>') },
        ],
      },
    ],
    api: [
      ['format.money(n, { currency, decimals, compact, locale })', 'Money. Thai uses THB by default; other languages give a plain number unless you name a currency.'],
      ['format.number / percent', '<code>1,234.5</code>, <code>1.2M</code> (<code>compact</code>), <code>26%</code> (<code>0.256</code>).'],
      ['format.date(d, { style, time, calendar, timeZone })', 'A Date, milliseconds, <code>\'YYYY-MM-DD\'</code> (a day: never moves with the time zone) or an ISO string. <code>calendar: \'gregory\'</code> writes 2026 in Thai.'],
      ['format.time / range / relative', '<code>14:30</code> · <code>9–12 ธ.ค. 2569</code> (shared parts once) · <code>3 days ago</code>, <code>in 2 hours</code>, <code>yesterday</code>.'],
      ['format.duration(ms | { days, hours, minutes })', '<code>2 hours, 30 minutes</code>; <code>style: \'short\'</code>, <code>largest</code> units (2).'],
      ['format.bytes / list', '<code>1.5 kB</code> · <code>a, b, and c</code> (<code>type: \'disjunction\'</code> for “or”).'],
      ['html`…` / raw(markup)', 'Escapes every value except <code>raw()</code> and nested <code>html</code>; arrays join. The result works anywhere a string of HTML does.'],
    ],
    notes: `<h2>Good to know</h2>
      <ul>
        <li>Before <code>setLocale()</code> the formatters use English, on the server and in the browser alike, so server pages hydrate without a mismatch.</li>
        <li>Pieces built on an element escape their text options for you; <code>btn()</code>, <code>card()</code>, <code>toast()</code>, <code>modal()</code> and a few others take HTML on purpose. The components README lists which.</li>
        <li>React and Vue escape text on their own; <code>format</code> is exported from both packages too.</li>
      </ul>`,
  },
};
