/* SEO for React / Next.js: <JsonLd data={…} /> and toNextMetadata(meta).
   No 'use client' here on purpose: Next.js calls generateMetadata() on the server, and a function from a client
   file cannot run there. Import from '@gecko-ui-kit/react/server' in server code (page.tsx, layout.tsx);
   the main entry re-exports both for client components. Nothing here reads window or document. */
import { createElement as h, Fragment } from 'react';
import { jsonLd, metaList } from '@gecko-ui-kit/components';

const inner = (data) => jsonLd(data).replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');

/** <JsonLd data={schema.product(item)} /> — one <script type="application/ld+json"> per object (data may be a list). */
export function JsonLd({ data, nonce }) {
  const list = (Array.isArray(data) ? data : [data]).filter(Boolean);
  return h(Fragment, null, ...list.map((d, i) => h('script', { key: i, type: 'application/ld+json', nonce, dangerouslySetInnerHTML: { __html: inner(d) } })));
}

const OG_TYPES = ['website', 'article', 'book', 'profile', 'music.song', 'music.album', 'video.movie', 'video.episode'];
const prune = (o) => {
  if (Array.isArray(o)) return o.length ? o : undefined;
  if (!o || typeof o !== 'object') return o === '' ? undefined : o;
  const out = {};
  for (const [k, v] of Object.entries(o)) { const c = prune(v); if (c !== undefined && !(c && typeof c === 'object' && !Array.isArray(c) && !Object.keys(c).length)) out[k] = c; }
  return out;
};

/** A Next.js Metadata object from the same meta as metaTags() / setMeta():
    export async function generateMetadata({ params }) { return toNextMetadata({ title, description, image, canonical }) }
    JSON-LD is not part of Metadata: render <JsonLd data={meta.jsonld} /> in the page. */
export function toNextMetadata(meta = {}) {
  const tags = metaList(meta);
  const val = (key) => tags.find((t) => t.key === key)?.attrs?.content;
  const title = tags.find((t) => t.key === 'title')?.text;
  const img = val('property:og:image');
  const languages = Object.fromEntries(tags.filter((t) => t.key.startsWith('alt:')).map((t) => [t.attrs.hreflang, t.attrs.href]));
  const robots = val('name:robots');
  const ogType = meta.type || 'website';
  return prune({
    title,
    description: meta.description,
    robots: robots ? (meta.noindex && !meta.robots ? { index: false, follow: false } : robots) : undefined,
    alternates: { canonical: meta.canonical, languages },
    openGraph: {
      title: val('property:og:title'), description: meta.description, url: val('property:og:url'), siteName: meta.siteName,
      type: OG_TYPES.includes(ogType) ? ogType : 'website', locale: val('property:og:locale'),
      images: img ? [prune({ url: img, width: +val('property:og:image:width') || undefined, height: +val('property:og:image:height') || undefined, alt: val('property:og:image:alt') })] : undefined,
    },
    twitter: { card: val('name:twitter:card'), site: val('name:twitter:site'), title: val('property:og:title'), description: meta.description, images: img ? [img] : undefined },
  });
}
