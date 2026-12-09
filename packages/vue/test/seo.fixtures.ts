import { schema } from '@gecko-ui-kit/components';
import { toNuxtHead } from '@gecko-ui-kit/vue';
import type { Fixture } from './fixture';

export default [
  {
    name: 'JsonLd · product + breadcrumbs, safe text',
    template: `<JsonLd :data="ld" />`,
    setup: () => ({
      ld: [
        schema.product({ title: 'Honda </script><b>x</b>', photos: ['/a.jpg'], price: 650, currency: 'THB', unit: 'day', rating: 4.8, reviews: 12 }),
        schema.breadcrumbs([['Home', '/'], ['Bikes']]),
      ],
    }),
    check(root) {
      const s = [...root.querySelectorAll('script[type="application/ld+json"]')];
      if (s.length !== 2) return `expected 2 scripts, got ${s.length}`;
      if (root.querySelector('b')) return 'the name broke out of the script';
      const p = JSON.parse(s[0].textContent || '{}');
      if (p.name !== 'Honda </script><b>x</b>' || p.offers?.priceCurrency !== 'THB' || p.aggregateRating?.reviewCount !== 12) return 'product JSON-LD is wrong';
      const head = toNuxtHead({ title: 'CB500X', siteName: 'Shop', description: 'd', noindex: true, canonical: 'https://ex.com/r/7', jsonld: schema.faq([['Q', 'A']]) });
      if (head.title !== 'CB500X · Shop' || !head.meta.some((m) => m.name === 'robots') || head.link[0]?.rel !== 'canonical' || head.script.length !== 1) return 'toNuxtHead is wrong';
    },
  },
] satisfies Fixture[];
