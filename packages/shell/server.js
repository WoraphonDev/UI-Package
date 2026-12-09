/* @gecko-ui-kit/shell/server — renderShell() alone, for server code (Astro, Node). Importing it from here keeps the
   browser parts of the shell (overlays, gestures, motion) out of the server bundle. */
export { renderShell, renderShellAsync } from './src/render.js';
