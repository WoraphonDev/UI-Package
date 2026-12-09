/* Types: never run, only type-checked (npm run check:vue). */
import { JsonLd, toNuxtHead, type NuxtHead } from '@gecko-ui-kit/vue';
import { schema } from '@gecko-ui-kit/components';

const head: NuxtHead = toNuxtHead({ title: 'CB500X', description: 'A bike', image: { src: '/a.jpg', width: 1200, height: 630 } });

export const uses = [
  <JsonLd data={schema.product({ title: 'CB500X', price: 650, currency: 'THB' })} />,
  <JsonLd data={[schema.breadcrumbs([['Home', '/'], ['Bikes']])]} nonce="abc" />,
  // @ts-expect-error: data is a schema object, not a string
  <JsonLd data="product" />,
];
export { head };
