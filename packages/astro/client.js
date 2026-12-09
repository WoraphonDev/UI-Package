/* @gecko-ui-kit/astro/client: the browser part. The integration (index.js) adds start() to every page; call it
   yourself only with gecko({ hydrate: false }).

   On each page: words for the page's <html lang> (when given), then hydrate(): every [data-gk] piece is built and
   the plain controls are wired. With Astro's <ClientRouter /> the page changes without a reload: just before the
   swap the old page's pieces are taken down (timers, observers, listeners), except those inside an element with
   transition:persist, which keep running; after the swap the new page is brought to life the same way. The light /
   dark choice (data-theme on <html>) is carried over to the new page, which the router would otherwise drop. */
import { hydrate } from '@gecko-ui-kit/components/hydrate';
import { setLocale, getLocale, strictCsp } from '@gecko-ui-kit/motion';

/** The language part of <html lang="th-TH"> → 'th'. */
const langOf = (doc) => (doc.documentElement.lang || '').toLowerCase().split('-')[0];
/** (next document) → keep(el): true when el sits in a transition:persist box that the next page has too (the router
    moves that box over); a box the next page does not have is removed, so its pieces are taken down. */
const keeper = (next) => (el) => {
  const box = el.closest('[data-astro-transition-persist]');
  if (!box) return false;
  if (!next) return true;
  return !!next.querySelector(`[data-astro-transition-persist="${CSS.escape(box.dataset.astroTransitionPersist)}"]`);
};

/**
 * start({
 *   bind: true,            // hydrate's bind: true · 'idle' · false
 *   words: { th: () => Promise.all([import('@gecko-ui-kit/components/locales/th.js'), …]) }
 *                          // per language, its dictionaries (or a loader of them), for setLocale()
 *   csp: false,            // true: strict Content-Security-Policy mode (strictCsp() from motion)
 *   pieces, with,          // passed on to hydrate() (your own pieces; options that JSON cannot hold, by data-gk-id)
 * }) → { islands(): the hydrate() handles of the pages so far, stop() }
 */
export function start({ bind = true, words = {}, csp = false, pieces, with: extra } = {}) {
  if (csp) strictCsp();
  const all = [], cache = {};
  let lastBody = null;
  function wake() {
    if (document.body === lastBody) return;   // DOMContentLoaded and astro:page-load both come on the first page
    lastBody = document.body;
    const body = lastBody, lang = langOf(document);
    const go = () => { if (document.body === body) all.push(hydrate(document, { bind, pieces, with: extra })); };
    if (words[lang] && getLocale()?.split('-')[0] !== lang) {
      // this language's words first (fetched once), so the pieces are built in it
      (cache[lang] ||= Promise.resolve(typeof words[lang] === 'function' ? words[lang]() : words[lang]))
        .then((ds) => { setLocale(lang, ...ds.map((d) => d?.default ?? d)); }, (err) => console.error('[gecko] words:', err))
        .then(go);
      return;
    }
    if (!words[lang] && getLocale() && Object.keys(words).length) setLocale('');   // another language: Gecko's own words
    go();
  }
  function sleep(e) {
    const keep = keeper(e?.newDocument);
    all.forEach((h) => h.destroy(keep));
    // the router gives <html> the new page's attributes: keep the light / dark choice made on this one
    const t = document.documentElement.dataset.theme, html = e?.newDocument?.documentElement;
    if (t && html && !html.dataset.theme) html.dataset.theme = t;
  }

  const on = { capture: false };
  document.addEventListener('astro:before-swap', sleep, on);
  document.addEventListener('astro:page-load', wake, on);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wake, { once: true });
  else wake();
  return {
    islands: () => all.slice(),
    stop() {
      document.removeEventListener('astro:before-swap', sleep, on);
      document.removeEventListener('astro:page-load', wake, on);
      all.splice(0).forEach((h) => h.destroy());
    },
  };
}
