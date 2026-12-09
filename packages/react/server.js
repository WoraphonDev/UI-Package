/* @gecko-ui-kit/react/server — what Next.js server code may call (no 'use client' in this file):
   toNextMetadata() in generateMetadata, <JsonLd>, and metaTags / jsonLd / schema from the components package. */
export { JsonLd, toNextMetadata } from './src/seo.js';
export { metaTags, jsonLd, schema } from '@gecko-ui-kit/components';
