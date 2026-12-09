/* @gecko-ui-kit/astro: Gecko in an Astro site with one line in astro.config.

   import gecko from '@gecko-ui-kit/astro';
   export default defineConfig({ integrations: [gecko({ locales: ['th'] })] });

   What it does, on every page:
   - puts Gecko's CSS in (tokens, motion, components, and overlays / shell when they are installed);
   - brings the pieces to life in the browser: hydrate() builds every <Carousel>, <DateRange>… (or island()) and wires
     the plain controls, again after each page change of Astro's <ClientRouter />, and takes down the old page's
     pieces first (an element with transition:persist keeps its piece);
   - with locales, switches Gecko's built-in words to the page's <html lang> (Thai, Chinese, Russian);
   - with theme, puts the saved light / dark choice on <html> before the first paint (no flash).
   Runs in Node (astro.config); nothing here touches a browser. The browser part is ./client.js. */
import { createRequire } from 'node:module';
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
 * })
 */
export default function gecko(options = {}) {
  const o = { css: true, page: false, hydrate: true, bind: true, locales: [], theme: false, ...options };
  return {
    name: '@gecko-ui-kit/astro',
    hooks: {
      'astro:config:setup': ({ config, injectScript, logger }) => {
        const has = installed(config.root);
        // CSS: imported from the server side of every page, so Astro puts it in <head> and bundles it
        const wanted = o.css === false ? [] : Array.isArray(o.css) ? o.css : ['tokens', 'motion', 'components', 'overlays', 'shell'];
        const css = [...wanted, ...(o.page ? ['page'] : [])].filter((k) => {
          if (!CSS[k]) { logger.warn(`css: no Gecko style sheet called "${k}" (use ${Object.keys(CSS).join(', ')})`); return false; }
          return has(CSS[k]) || (o.css !== true && logger.warn(`css: ${CSS[k]} is not installed`), false);
        });
        if (css.length) injectScript('page-ssr', css.map((k) => `import ${JSON.stringify(CSS[k])};`).join('\n'));

        if (o.theme) injectScript('head-inline', themeScript(o.theme === true ? {} : o.theme));

        if (o.hydrate) {
          const langs = (o.locales || []).filter((l) => LANGS.includes(l) || (logger.warn(`locales: Gecko has no words for "${l}" (it has ${LANGS.join(', ')})`), false));
          // per language, a loader of its words: a page only downloads the words of its own language
          const words = langs.map((l) => {
            const specs = WORD_PACKAGES.map((p) => `@gecko-ui-kit/${p}/locales/${l}.js`).filter(has);
            return `${l}: () => Promise.all([${specs.map((x) => `import(${JSON.stringify(x)})`).join(', ')}])`;
          }).filter((x) => !x.endsWith('([])'));
          injectScript('page', `import { start } from '@gecko-ui-kit/astro/client';\nstart({ bind: ${JSON.stringify(o.bind)}, words: { ${words.join(', ')} } });`);
        }
      },
    },
  };
}

/** A tiny script for <head>: the saved theme on <html> before the page paints (motion's toggleTheme saves it). */
export const themeScript = ({ storageKey = 'gecko' } = {}) =>
  `try{var t=localStorage.getItem(${JSON.stringify(String(storageKey) + ':theme').replace(/</g, '\\u003c')});if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

/** (spec) → true when the site can import it. */
function installed(root) {
  let req;
  try { req = createRequire(new URL('package.json', root instanceof URL ? root : new URL(`file://${root}/`))); } catch { req = createRequire(fileURLToPath(import.meta.url)); }
  return (spec) => { try { req.resolve(spec); return true; } catch { return false; } };
}
