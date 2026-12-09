/* SEO for Vue / Nuxt: <JsonLd :data="…" /> and toNuxtHead(meta) for useHead(). Nothing here reads window or document. */
import { defineComponent, h, Fragment } from 'vue';
import { jsonLd, metaList } from '@gecko-ui-kit/components';

const inner = (data) => jsonLd(data).replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');

/** <JsonLd :data="schema.product(item)" /> — one <script type="application/ld+json"> per object (data may be a list). */
export const JsonLd = defineComponent({
  name: 'JsonLd',
  props: { data: { type: [Object, Array], default: null }, nonce: { type: String, default: undefined } },
  setup(props) {
    return () => h(Fragment, null, (Array.isArray(props.data) ? props.data : [props.data]).filter(Boolean)
      .map((d, i) => h('script', { key: i, type: 'application/ld+json', nonce: props.nonce, innerHTML: inner(d) })));
  },
});

/** For Nuxt's useHead() (or @unhead/vue): the same meta as metaTags() / setMeta(), JSON-LD included.
    useHead(toNuxtHead({ title, description, image, canonical, jsonld: schema.product(item) })) */
export function toNuxtHead(meta = {}) {
  const tags = metaList(meta);
  return {
    title: tags.find((t) => t.tag === 'title')?.text,
    meta: tags.filter((t) => t.tag === 'meta').map((t) => ({ ...t.attrs, key: t.key })),
    link: tags.filter((t) => t.tag === 'link').map((t) => ({ ...t.attrs, key: t.key })),
    script: tags.filter((t) => t.tag === 'script').map((t) => ({ type: 'application/ld+json', innerHTML: t.text, key: t.key })),
  };
}
