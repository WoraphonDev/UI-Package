import type { Component, Plugin } from 'vue';
/** Every component of the package by name. */
export const components: Record<string, Component>;
/** app.use(GeckoUI) registers every component by name; app.use(GeckoUI, { prefix: 'G' }) → <GButton>… */
export const GeckoUI: Plugin<[{ prefix?: string }?]>;
export {};
