/* @gecko-ui-kit/astro: Gecko in an Astro site with one line in astro.config.

   import gecko from '@gecko-ui-kit/astro';
   export default defineConfig({ integrations: [gecko({ locales: ['th'] })] });

   What it does, on every page:
   - puts Gecko's CSS in (tokens, motion, components, and overlays / shell when they are installed);
   - brings the pieces to life in the browser: hydrate() builds every <Carousel>, <DateRange>… (or island()) and wires
     the plain controls, again after each page change of Astro's <ClientRouter />, and takes down the old page's
     pieces first (an element with transition:persist keeps its piece);
   - with locales, switches Gecko's built-in words to the page's <html lang> (Thai, Chinese, Russian);
   - with theme, puts the saved light / dark choice on <html> before the first paint (no flash);
   - with csp, works under a strict Content-Security-Policy (style-src without 'unsafe-inline'): Gecko writes its
     inline sizes and colours as data-gk-css attributes, and a small script in <head> applies them from the first paint;
   - with fonts, Plus Jakarta Sans and Anuphan come from your own site (Astro's Fonts API, with <GeckoFonts />);
   - while you run astro dev, adds a "Gecko" app to Astro's dev toolbar (when @gecko-ui-kit/devtools is installed):
     the pieces on the page with their options, accessibility checks, and motion controls.
   Runs in Node (astro.config); nothing here touches a browser. The browser part is ./client.js. */
import { createRequire } from 'node:module';
import { strictCspScript } from '@gecko-ui-kit/motion';
import { fileURLToPath } from 'node:url';

const CSS = {
  tokens: '@gecko-ui-kit/tokens/style.css',
  page: '@gecko-ui-kit/tokens/page.css',
  motion: '@gecko-ui-kit/motion/motion.css',
  components: '@gecko-ui-kit/components/style.css',
  overlays: '@gecko-ui-kit/overlays/style.css',
  shell: '@gecko-ui-kit/shell/style.css',
};
/** Packages whose locales/<lang>.js holds words, in the order setLocale() takes them. */
const WORD_PACKAGES = ['components', 'overlays', 'shell'];
const LANGS = ['th', 'zh', 'ru'];

/**
 * gecko({
 *   css: true,          // true: tokens, motion, components (+ overlays, shell if installed) · false: none (import
 *                       //   them yourself, e.g. only css/core.css and a few pieces) · or a list: ['tokens', 'components']
 *   page: false,        // also tokens/page.css: Gecko styles the whole page (body font, links, focus ring)
 *   hydrate: true,      // build the pieces and wire controls in the browser on every page · false: call it yourself
 *   bind: true,         // hydrate's bind: true · 'idle' (wire plain controls in the first quiet moment) · false
 *   locales: [],        // ['th', 'zh', 'ru']: words for these languages, picked by each page's <html lang>
 *   theme: false,       // true or { storageKey: 'gecko' }: saved light / dark on <html> before the first paint
 *   csp: false,         // true: strict Content-Security-Policy mode (style-src without 'unsafe-inline')
 *   devtools: true,     // astro dev: a "Gecko" app in Astro's dev toolbar, if @gecko-ui-kit/devtools is installed
 *   fonts: false,       // true: Plus Jakarta Sans + Anuphan from your own site (Astro's Fonts API); add <GeckoFonts />
 * })
 */
export default function gecko(options = {}) {
  const o = { css: true, page: false, hydrate: true, bind: true, locales: [], theme: false, csp: false, devtools: true, fonts: false, ...options };
  return {
    name: '@gecko-ui-kit/astro',
    hooks: {
      'astro:config:setup': async ({ config, command, injectScript, addDevToolbarApp, updateConfig, logger }) => {
        const has = installed(config.root);
        // the fonts, downloaded by Astro at build time and served from the site (<GeckoFonts /> puts them in <head>)
        if (o.fonts) {
          const { fontProviders } = await import('astro/config');
          if (!fontProviders) logger.warn('fonts: this Astro has no Fonts API (Astro 6 or newer needed)');
          else updateConfig({ fonts: [...(config.fonts || []), ...geckoFonts(fontProviders)] });
        }
        // the panel of @gecko-ui-kit/devtools in Astro's dev toolbar, only while you run astro dev
        if (o.devtools && command === 'dev' && addDevToolbarApp && has('@gecko-ui-kit/devtools')) {
          addDevToolbarApp({ id: 'gecko-ui-kit', name: 'Gecko', icon: ICON, entrypoint: fileURLToPath(new URL('./toolbar.js', import.meta.url)) });
        }
        // CSS: imported from the server side of every page, so Astro puts it in <head> and bundles it
        const wanted = o.css === false ? [] : Array.isArray(o.css) ? o.css : ['tokens', 'motion', 'components', 'overlays', 'shell'];
        const css = [...wanted, ...(o.page ? ['page'] : [])].filter((k) => {
          if (!CSS[k]) { logger.warn(`css: no Gecko style sheet called "${k}" (use ${Object.keys(CSS).join(', ')})`); return false; }
          return has(CSS[k]) || (o.css !== true && logger.warn(`css: ${CSS[k]} is not installed`), false);
        });
        if (css.length) injectScript('page-ssr', css.map((k) => `import ${JSON.stringify(CSS[k])};`).join('\n'));

        if (o.theme) injectScript('head-inline', themeScript(o.theme === true ? {} : o.theme));

        // strict CSP: data-gk-css instead of style="…" while the server draws (island(), the components), and the
        // watcher that applies it in <head>, before the body is read
        if (o.csp) {
          injectScript('page-ssr', `import { strictCsp } from '@gecko-ui-kit/motion';\nstrictCsp();`);
          injectScript('head-inline', strictCspScript());
        }

        if (o.hydrate) {
          const langs = (o.locales || []).filter((l) => LANGS.includes(l) || (logger.warn(`locales: Gecko has no words for "${l}" (it has ${LANGS.join(', ')})`), false));
          // per language, a loader of its words: a page only downloads the words of its own language
          const words = langs.map((l) => {
            const specs = WORD_PACKAGES.map((p) => `@gecko-ui-kit/${p}/locales/${l}.js`).filter(has);
            return `${l}: () => Promise.all([${specs.map((x) => `import(${JSON.stringify(x)})`).join(', ')}])`;
          }).filter((x) => !x.endsWith('([])'));
          injectScript('page', `import { start } from '@gecko-ui-kit/astro/client';\nstart({ bind: ${JSON.stringify(o.bind)}, csp: ${!!o.csp}, words: { ${words.join(', ')} } });`);
        }
      },
    },
  };
}

/** Astro's Fonts API entries for Gecko's two fonts (--gk-font-latin, --gk-font-thai). */
export const geckoFonts = (fontProviders) => [
  { provider: fontProviders.google(), name: 'Plus Jakarta Sans', cssVariable: '--gk-font-latin', weights: [400, 500, 600, 700, 800], subsets: ['latin', 'latin-ext'], fallbacks: ['sans-serif'] },
  { provider: fontProviders.google(), name: 'Anuphan', cssVariable: '--gk-font-thai', weights: [400, 500, 600, 700], subsets: ['thai'], fallbacks: ['sans-serif'] },
];

const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4 0 7 2.6 7 6.2 0 2.4-1.4 4-3.3 4.8L17 21l-5-3-5 3 1.3-7C6.4 13.2 5 11.6 5 9.2 5 5.6 8 3 12 3z"/><circle cx="9.5" cy="9" r="1"/><circle cx="14.5" cy="9" r="1"/></svg>';

/** A tiny script for <head>: the saved theme on <html> before the page paints (motion's toggleTheme saves it). */
export const themeScript = ({ storageKey = 'gecko' } = {}) =>
  `try{var t=localStorage.getItem(${JSON.stringify(String(storageKey) + ':theme').replace(/</g, '\\u003c')});if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

/** (spec) → true when the site can import it. */
function installed(root) {
  let req;
  try { req = createRequire(new URL('package.json', root instanceof URL ? root : new URL(`file://${root}/`))); } catch { req = createRequire(fileURLToPath(import.meta.url)); }
  return (spec) => { try { req.resolve(spec); return true; } catch { return false; } };
}
