/* SEO and sharing: the <head> tags search engines and chat apps read, and JSON-LD (structured data).

   On a server (Astro, SSR), write them into the page:
     metaTags({ title: 'Honda CB500X', siteName: 'My Shop', description: '…', image: '/p/cb500x.jpg',
                canonical: 'https://example.com/rent/cb500x', jsonld: schema.product(card) })
   In the browser (a single-page app, @gecko-ui-kit/shell does this for you with a page's `meta`):
     setMeta({ title: 'Honda CB500X', description: '…' })

   meta = {
     title, siteName, titleSuffix,      // <title>: title + titleSuffix (default ' · ' + siteName); no title → siteName
     description,
     canonical,                         // the one address of this page (also og:url unless url is given)
     url, type: 'website' | 'product' | 'article',
     image: '/a.jpg' | { src, width, height, alt },   // the picture when the link is shared
     robots: 'noindex, nofollow' | noindex: true,      // keep a page out of search results
     alternates: { th: url, en: url, 'x-default': url },   // the same page in other languages (hreflang)
     locale: 'th-TH',                   // og:locale; default: getLocale() when setLocale() was called
     twitter: { site: '@shop', card: 'summary_large_image' },
     jsonld: schema.product(…) | [ … ], // structured data, one <script> per object
   }
   Everything is escaped, so data typed by users is safe here. */
import { getLocale, esc } from '@gecko-ui-kit/motion';

const has = (v) => v != null && v !== '' && !(Array.isArray(v) && !v.length);
/** Drop empty fields (deep), so the JSON-LD has no "price": undefined or empty lists. */
const clean = (v) => {
  if (Array.isArray(v)) { const a = v.map(clean).filter(has); return a; }
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const o = {};
    for (const [k, x] of Object.entries(v)) { const c = clean(x); if (has(c) && !(typeof c === 'object' && !Array.isArray(c) && !Object.keys(c).length)) o[k] = c; }
    return o;
  }
  return v instanceof Date ? v.toISOString().slice(0, 10) : v;
};
const top = (o) => clean({ '@context': 'https://schema.org', ...o });
const imageOf = (im) => (im == null || im === '' ? null : typeof im === 'string' ? { src: im } : { ...im, src: im.src ?? im.url });
const fullTitle = (m) => {
  const suffix = m.titleSuffix ?? (m.siteName && m.title ? ' · ' + m.siteName : '');
  return m.title ? `${m.title}${suffix}` : m.siteName || '';
};

/** The tags for a meta object, as { tag, attrs, text, key } (shared by metaTags and setMeta). */
export const metaList = (meta = {}) => {
  const m = meta || {}, out = [];
  const named = (name, content) => has(content) && out.push({ tag: 'meta', key: 'name:' + name, attrs: { name, content: String(content) } });
  const prop = (property, content) => has(content) && out.push({ tag: 'meta', key: 'property:' + property, attrs: { property, content: String(content) } });
  const title = fullTitle(m);
  if (title) out.push({ tag: 'title', key: 'title', text: title });
  named('description', m.description);
  const robots = m.robots || (m.noindex ? 'noindex, nofollow' : '');
  named('robots', robots);
  if (has(m.canonical)) out.push({ tag: 'link', key: 'canonical', attrs: { rel: 'canonical', href: String(m.canonical) } });
  for (const [lang, href] of Object.entries(m.alternates || {})) if (has(href)) out.push({ tag: 'link', key: 'alt:' + lang, attrs: { rel: 'alternate', hreflang: lang, href: String(href) } });
  // Open Graph (Facebook, LINE, WhatsApp, Telegram, Slack…) and X / Twitter
  prop('og:title', m.title || title);
  prop('og:description', m.description);
  prop('og:type', m.type || 'website');
  prop('og:url', m.url || m.canonical);
  prop('og:site_name', m.siteName);
  const loc = m.locale || getLocale();
  prop('og:locale', loc && String(loc).replace('-', '_'));
  const im = imageOf(m.image);
  if (im?.src) { prop('og:image', im.src); prop('og:image:width', im.width); prop('og:image:height', im.height); prop('og:image:alt', im.alt); }
  const tw = m.twitter || {};
  named('twitter:card', tw.card || (im?.src ? 'summary_large_image' : 'summary'));
  named('twitter:site', tw.site);
  const ld = m.jsonld == null ? [] : Array.isArray(m.jsonld) ? m.jsonld : [m.jsonld];
  ld.forEach((d, i) => out.push({ tag: 'script', key: 'ld:' + i, attrs: { type: 'application/ld+json' }, text: ldText(d) }));
  return out;
};

/** JSON for a <script>: no "</script>", no "<!--", and no line separators that break old parsers. */
const ldText = (data) => JSON.stringify(data && data['@context'] ? data : top(data))
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const attrsOf = (a = {}) => Object.entries(a).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
const tagHTML = (t) => (t.tag === 'title' ? `<title>${esc(t.text)}</title>`
  : t.tag === 'script' ? `<script${attrsOf(t.attrs)}>${t.text}</script>`
    : `<${t.tag}${attrsOf(t.attrs)}>`);

/** The <head> tags as HTML, for a server: <Fragment set:html={metaTags(meta)} /> in Astro. */
export const metaTags = (meta) => metaList(meta).map(tagHTML).join('\n');

/** One JSON-LD <script> tag. Safe for data typed by users. */
export const jsonLd = (data) => `<script type="application/ld+json">${ldText(data)}</script>`;

/** Update document.title and the head tags from a meta object. It changes only tags it put there (data-gk-meta) or
    tags with the same name, whose first content it remembers and puts back when a later page leaves them out. */
export const setMeta = (meta = {}) => {
  if (typeof document === 'undefined') return;
  const head = document.head, list = metaList(meta);
  const wanted = new Map(list.map((t) => [t.key, t]));
  const keyOf = (el) => el.getAttribute('data-gk-meta');
  const find = (t) => {
    const a = t.attrs || {};
    if (t.tag === 'meta') return head.querySelector(a.name ? `meta[name="${CSS.escape(a.name)}"]` : `meta[property="${CSS.escape(a.property)}"]`);
    if (t.key === 'canonical') return head.querySelector('link[rel="canonical"]');
    if (t.key.startsWith('alt:')) return head.querySelector(`link[rel="alternate"][hreflang="${CSS.escape(a.hreflang)}"]`);
    return null;
  };
  // tags from an earlier page that this one does not have: put the app's own value back, or remove ours
  for (const el of head.querySelectorAll('[data-gk-meta]')) {
    if (wanted.has(keyOf(el))) continue;
    if (el.hasAttribute('data-gk-was')) {
      const was = el.getAttribute('data-gk-was'), at = el.tagName === 'LINK' ? 'href' : 'content';
      el.setAttribute(at, was); el.removeAttribute('data-gk-was'); el.removeAttribute('data-gk-meta');
    } else el.remove();
  }
  for (const t of list) {
    if (t.tag === 'title') { document.title = t.text; continue; }
    let el = head.querySelector(`[data-gk-meta="${CSS.escape(t.key)}"]`);
    if (!el && t.tag !== 'script') {
      el = find(t);
      if (el) { const at = el.tagName === 'LINK' ? 'href' : 'content'; el.setAttribute('data-gk-was', el.getAttribute(at) ?? ''); }
    }
    if (!el) { el = document.createElement(t.tag); head.appendChild(el); }
    for (const [k, v] of Object.entries(t.attrs || {})) el.setAttribute(k, v);
    if (t.tag === 'script') el.textContent = t.text;
    el.setAttribute('data-gk-meta', t.key);
  }
};

/* ---------------- schema.org helpers (plain objects for jsonld) ---------------- */
const UNIT = { hour: 'HUR', day: 'DAY', night: 'DAY', week: 'WEE', month: 'MON', year: 'ANN' };
const AVAIL = (a) => (a == null || a === '' ? undefined : /^https?:/.test(a) ? a : `https://schema.org/${a}`);
const who = (x, type = 'Person') => (x == null || x === '' ? undefined : typeof x === 'string' ? { '@type': type, name: x } : { '@type': type, ...x });
const imagesOf = (o) => {
  const list = o.image != null ? [].concat(o.image) : (o.photos || []);
  return list.map((p) => (typeof p === 'string' ? p : p?.src ?? p?.url)).filter(Boolean);
};
const ratingOf = (rating, count) => (+rating > 0 && +count > 0
  ? { '@type': 'AggregateRating', ratingValue: Math.round(+rating * 100) / 100, reviewCount: +count, bestRating: 5, worstRating: 1 }
  : undefined);

export const schema = {
  /** A thing for sale or rent. Takes listingCard() options too: title, photos, price, unit, rating, reviews, href.
      Offers only when there is a price; aggregateRating only when there are both a rating and reviews. */
  product(o = {}) {
    const url = o.url ?? o.href;
    const price = o.price == null || o.price === '' ? null : String(o.price);
    const unit = UNIT[o.unit] || (o.unit && String(o.unit).length === 3 ? String(o.unit).toUpperCase() : undefined);
    const offer = price == null ? undefined : {
      '@type': 'Offer', price, priceCurrency: o.currency, url, availability: AVAIL(o.availability ?? 'InStock'),
      priceValidUntil: o.priceValidUntil, seller: who(o.seller, 'Organization'),
      priceSpecification: unit ? { '@type': 'UnitPriceSpecification', price, priceCurrency: o.currency, unitCode: unit, referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: unit } } : undefined,
    };
    return top({
      '@type': o.type || 'Product', name: o.name ?? o.title, description: o.description, image: imagesOf(o), url,
      sku: o.sku ?? (o.id != null ? String(o.id) : undefined), brand: who(o.brand, 'Brand'), category: o.category,
      offers: offer, aggregateRating: ratingOf(o.rating, o.reviews ?? o.reviewCount),
      review: o.reviewList ? [].concat(o.reviewList).map((r) => { const { '@context': _, ...x } = schema.review(r); return x; }) : undefined,
    });
  },
  /** Where the page sits: [['Home', '/'], ['Bikes', '/bikes'], ['Honda CB500X']]. Links should be full URLs. */
  breadcrumbs(items = []) {
    return top({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => { const [name, item] = Array.isArray(it) ? it : [it.name ?? it.label, it.url ?? it.href]; return { '@type': 'ListItem', position: i + 1, name, item }; }) });
  },
  /** One review: { author, rating, body, date, title, best, item: schema.product(…) | 'name' }. */
  review(r = {}) {
    return top({
      '@type': 'Review', name: r.title ?? r.name, reviewBody: r.body ?? r.text, datePublished: r.date, author: who(r.author),
      reviewRating: +r.rating > 0 ? { '@type': 'Rating', ratingValue: +r.rating, bestRating: r.best ?? 5, worstRating: 1 } : undefined,
      itemReviewed: typeof r.item === 'string' ? { '@type': 'Thing', name: r.item } : r.item ? (({ '@context': _, ...x }) => x)(r.item) : undefined,
    });
  },
  /** Questions and answers: [['Is a helmet included?', 'Yes, two.'], …]. Answers may hold simple HTML (links, lists). */
  faq(items = []) {
    return top({ '@type': 'FAQPage', mainEntity: items.map((it) => { const [q, a] = Array.isArray(it) ? it : [it.q ?? it.question, it.a ?? it.answer]; return { '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }; }) });
  },
  /** The business: { name, url, logo, sameAs: [social links], phone, email, address: { street, city, region, postcode, country } }. */
  organization(o = {}) {
    const a = o.address;
    return top({
      '@type': o.type || 'Organization', name: o.name, url: o.url, logo: o.logo, description: o.description, sameAs: o.sameAs,
      telephone: o.phone ?? o.telephone, email: o.email,
      address: a && typeof a === 'object' ? { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.city, addressRegion: a.region, postalCode: a.postcode, addressCountry: a.country } : a,
    });
  },
  /** The site itself, with a search box in results when search is given: { name, url, search: '/search?q={q}' }. */
  website(o = {}) {
    const base = String(o.url || '').replace(/\/$/, '');
    const target = o.search ? (/^https?:/.test(o.search) ? o.search : base + o.search).replace('{q}', '{search_term_string}') : null;
    return top({
      '@type': 'WebSite', name: o.name, url: o.url, inLanguage: o.lang,
      potentialAction: target ? { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: target }, 'query-input': 'required name=search_term_string' } : undefined,
    });
  },
};
