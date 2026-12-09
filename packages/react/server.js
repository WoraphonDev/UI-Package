/* @gecko-ui-kit/react/server — what Next.js server code may call (no 'use client' in this file):
   toNextMetadata() in generateMetadata, <JsonLd>, and metaTags / jsonLd / schema / email from the components package. */
export { JsonLd, toNextMetadata } from './src/seo.js';
export { metaTags, jsonLd, schema, email, EMAIL_THEME } from '@gecko-ui-kit/components';
