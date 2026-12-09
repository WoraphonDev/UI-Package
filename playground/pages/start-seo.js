/* Getting started → SEO & sharing: metaTags() / setMeta(), schema.* JSON-LD, Next.js and Nuxt. */
import { C, icon, esc } from '../kit.js';

const LANGS = {
  en: ['English', 'en-US', 'day', ''],
  th: ['ไทย', 'th-TH', 'วัน', 'th/'],
  zh: ['中文', 'zh-CN', '天', 'zh/'],
  ru: ['Русский', 'ru-RU', 'день', 'ru/'],
};
const SITE = 'https://example.com';
const urlOf = (lang) => `${SITE}/${LANGS[lang][3]}rent/cb500x`;
const money = (n, lang) => new Intl.NumberFormat(LANGS[lang][1], { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
const REVIEWS = 12;

/** The meta object every tab and the previews are made from. */
const metaOf = (c) => {
  const item = { id: 'cb500x', title: c.title, photos: [`${SITE}/p/cb500x.jpg`], price: c.price, currency: 'THB', unit: 'day', href: urlOf(c.lang), ...(c.rating > 0 ? { rating: c.rating, reviews: REVIEWS } : {}) };
  return {
    title: c.title, siteName: 'Example Rentals', description: c.desc,
    image: { src: `${SITE}/p/cb500x.jpg`, width: 1200, height: 630, alt: c.title },
    canonical: urlOf(c.lang), locale: LANGS[c.lang][1], type: 'product',
    alternates: { ...Object.fromEntries(Object.keys(LANGS).map((l) => [l, urlOf(l)])), 'x-default': urlOf('en') },
    ...(c.noindex ? { noindex: true } : {}),
    jsonld: [C.schema.product(item), C.schema.breadcrumbs([['Home', SITE + '/'], ['Rent', SITE + '/rent'], [c.title]])],
    item,
  };
};
const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const itemJs = (m) => `{ title: ${q(m.item.title)}, photos: [${q(m.item.photos[0])}], price: ${m.item.price}, currency: 'THB', unit: 'day'${m.item.rating ? `, rating: ${m.item.rating}, reviews: ${REVIEWS}` : ''}, href: ${q(m.item.href)} }`;
const metaJs = (m, pad = '  ', ld = true) => `${pad}title: ${q(m.title)}, siteName: 'Example Rentals',
${pad}description: ${q(m.description)},
${pad}image: { src: '/p/cb500x.jpg', width: 1200, height: 630, alt: ${q(m.title)} },
${pad}canonical: ${q(m.canonical)},
${pad}alternates: { en: '${urlOf('en')}', th: '${urlOf('th')}', zh: '${urlOf('zh')}', ru: '${urlOf('ru')}' },${m.noindex ? `\n${pad}noindex: true,                       // keep this page out of search results` : ''}${ld ? `\n${pad}jsonld: [schema.product(item), schema.breadcrumbs([['Home', '${SITE}/'], ['Rent', '${SITE}/rent'], [item.title]])],` : ''}`;

const stars = (r) => `<span class="st-seo__stars" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i style="--f:${Math.max(0, Math.min(1, r - i + 1))}">★</i>`).join('')}</span>`;

export const seo = {
  title: 'SEO & sharing',
  lead: 'The <code>&lt;head&gt;</code> tags search engines and chat apps read, and structured data so a search result can show the price and the stars. Write them on the server with <code>metaTags()</code>, update them in the browser with <code>setMeta()</code>, or hand them to Next.js and Nuxt.',
  examples: [
    {
      title: 'One meta object, everywhere',
      desc: 'Change the page and watch a search result and a shared link follow. Every tab below is made from the same object.',
      stage: { height: 420, center: false, replay: false },
      controls: [
        { type: 'text', key: 'title', label: 'Title', value: 'Honda CB500X' },
        { type: 'text', key: 'desc', label: 'Description', value: 'Adventure bike for two, helmets and phone holder included. Pick up in town or have it brought to you.' },
        { type: 'range', key: 'price', label: 'Price a day', min: 200, max: 2000, step: 50, value: 650, unit: ' ฿' },
        { type: 'range', key: 'rating', label: 'Rating (0 = none yet)', min: 0, max: 5, step: 0.1, value: 4.8 },
        { type: 'select', key: 'lang', label: 'Language', options: Object.entries(LANGS).map(([k, v]) => [k, v[0]]), value: 'en' },
        { type: 'switch', key: 'noindex', label: 'Hide from search (noindex)', value: false },
      ],
      html: (c) => {
        const m = metaOf(c);
        const title = `${c.title} · Example Rentals`;
        const host = m.canonical.replace(/^https:\/\//, '').split('/');
        const rich = c.rating > 0
          ? `<div class="st-seo__rich">${stars(c.rating)}<span>${c.rating.toFixed(1)} (${REVIEWS})</span><span>·</span><span>${esc(money(c.price, c.lang))} / ${esc(LANGS[c.lang][2])}</span></div>`
          : `<div class="st-seo__rich"><span>${esc(money(c.price, c.lang))} / ${esc(LANGS[c.lang][2])}</span></div>`;
        return `<div class="st-seo">
          <figure class="st-seo__box">
            <figcaption>${icon('search')} Search result</figcaption>
            ${c.noindex
    ? `<div class="st-seo__hidden">${icon('eye')}<b>Not in search results</b><p><code>&lt;meta name="robots" content="noindex, nofollow"&gt;</code> asks search engines to leave this page out.</p></div>`
    : `<div class="st-seo__result">
              <div class="st-seo__site"><span class="st-seo__fav">E</span><span><b>Example Rentals</b><small>${esc(host[0])} › ${esc(host.slice(1).join(' › '))}</small></span></div>
              <a class="st-seo__title" href="#/start/seo" tabindex="-1">${esc(title)}</a>
              ${rich}
              <p class="st-seo__desc">${esc(c.desc)}</p>
            </div>`}
          </figure>
          <figure class="st-seo__box">
            <figcaption>${icon('globe')} Shared in a chat</figcaption>
            <div class="st-seo__share">
              <div class="st-seo__img" role="img" aria-label="${esc(c.title)}"><span>1200 × 630</span></div>
              <div class="st-seo__card"><small>${esc(host[0])}</small><b>${esc(c.title)}</b><p>${esc(c.desc)}</p></div>
            </div>
          </figure>
        </div>`;
      },
      code: (c) => {
        const m = metaOf(c);
        const astro = `---
// src/pages/${LANGS[c.lang][3]}rent/[id].astro — runs on the server
import { metaTags, schema } from '@gecko-ui-kit/components'
const item = ${itemJs(m)}
const head = metaTags({
${metaJs(m)}
})
---
<html lang="${c.lang}">
  <head><Fragment set:html={head} /></head>
  …
</html>`;
        const { item, ...meta } = m;
        const html = C.metaTags(meta);
        const ld = C.metaList(meta).filter((t) => t.tag === 'script').map((t) => JSON.stringify(JSON.parse(t.text), null, 2)).join('\n\n');
        const next = `// app/${LANGS[c.lang][3]}rent/[id]/page.tsx — a server component
import { toNextMetadata, JsonLd, schema } from '@gecko-ui-kit/react/server'

const item = ${itemJs(m)}

export async function generateMetadata() {
  return toNextMetadata({
${metaJs(m, '    ', false)}
  })
}

export default function Page() {
  return <>
    <JsonLd data={[schema.product(item), schema.breadcrumbs([['Home', '${SITE}/'], ['Rent', '${SITE}/rent'], [item.title]])]} />
    …
  </>
}`;
        const nuxt = `<script setup>
// pages/${LANGS[c.lang][3]}rent/[id].vue
import { toNuxtHead } from '@gecko-ui-kit/vue'
import { schema } from '@gecko-ui-kit/components'

const item = ${itemJs(m)}
useHead(toNuxtHead({
${metaJs(m)}
}))
</script>`;
        return [
          { label: 'Astro', lang: 'html', code: astro },
          { label: 'HTML it writes', lang: 'html', code: html },
          { label: 'JSON-LD', lang: 'js', code: ld },
          { label: 'Next.js', lang: 'js', code: next },
          { label: 'Nuxt', lang: 'html', code: nuxt },
        ];
      },
    },
    {
      title: 'In a single-page app',
      body: `<p>When pages change without loading, <code>setMeta(meta)</code> updates the same tags. It only changes its own tags and puts the app's back when a later page leaves them out. With <code>@gecko-ui-kit/shell</code>, give a page <code>meta</code> (an object or <code>(route, app) =&gt; object</code>) and the shell calls it on every page change; see Layout → App shell.</p>
<p>Search engines read tags written by JavaScript more slowly and less surely than tags in the HTML, so for pages that should be found (items, shops, articles) write them on the server too.</p>`,
    },
  ],
  api: [
    ['metaTags(meta) → html', 'The head tags for a server: <code>&lt;title&gt;</code>, description, robots, canonical, hreflang, Open Graph, X / Twitter, JSON-LD. Everything is escaped.'],
    ['setMeta(meta)', 'The same in the browser: updates <code>document.title</code> and only the tags it owns.'],
    ['meta', '<code>{ title, siteName, titleSuffix, description, canonical, url, type, image: src | { src, width, height, alt }, robots, noindex, alternates: { th: url }, locale, twitter: { site }, jsonld }</code>'],
    ['schema.product(options)', 'Takes <code>listingCard()</code> options (title, photos, price, unit, rating, reviews, href) plus currency, brand, sku, availability, seller. Offers only with a price; stars only with a rating and a review count.'],
    ['schema.breadcrumbs / review / faq / organization / website', 'Plain objects for <code>jsonld</code>; empty fields are left out.'],
    ['jsonLd(data) → html', 'One <code>&lt;script type="application/ld+json"&gt;</code>, safe for text typed by users.'],
    ['toNextMetadata(meta) · &lt;JsonLd&gt;', 'React / Next.js, from <code>@gecko-ui-kit/react/server</code>.'],
    ['toNuxtHead(meta) · &lt;JsonLd&gt;', 'Vue / Nuxt: <code>useHead(toNuxtHead(meta))</code>.'],
  ],
};
