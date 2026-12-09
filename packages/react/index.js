'use client';
/* @gecko-ui-kit/react — every Gecko UI Kit piece as a React component (works in Next.js: each file is a client
   component and renders on the server). Import the CSS once in your root layout, see README. */
export * from './src/core.js';
export * from './src/basics.js';
export * from './src/controls.js';
export * from './src/forms.js';
export * from './src/data.js';
export * from './src/actions.js';
export * from './src/charts.js';
export * from './src/text.js';
export * from './src/motion.js';
export * from './src/effects.js';
export * from './src/overlays.js';
export * from './src/shell.js';
export * from './src/seo.js';
/* one switch for every built-in text: setLocale('th', th, …) — see the README, "Thai / other languages" */
export { setLocale, getLocale, addWords } from '@gecko-ui-kit/motion';
/** one image CDN for every photo: setImageLoader(loaders.cloudflare()) — see the README, "Images" */
export { setImageLoader, loaders } from '@gecko-ui-kit/components';
/** money, numbers, dates, "3 days ago"… that follow setLocale(): format.money(1290), format.date(d) — see the README, "Numbers & dates" */
export { format } from '@gecko-ui-kit/components';
