/* @gecko-ui-kit/react/server — what Next.js server code may call (no 'use client' in this file):
   toNextMetadata() in generateMetadata, <JsonLd>, and metaTags / jsonLd / schema / email / checkValues from the components package. */
export { JsonLd, toNextMetadata } from './src/seo.js';
export { metaTags, jsonLd, schema, email, EMAIL_THEME, checkValues } from '@gecko-ui-kit/components';
