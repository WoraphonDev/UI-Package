/* The "Gecko" app for Astro's dev toolbar (added by the integration in astro dev). */
declare const app: ReturnType<typeof import('astro/toolbar').defineToolbarApp>;
export default app;
