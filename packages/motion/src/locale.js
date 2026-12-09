/* Shared words: one setLocale() switches the built-in text of every Gecko piece (vanilla, React, Vue).

     setLocale('th', th, thOverlays, thShell)   // before you build pieces; also sets <html lang="th">
   where th, thOverlays and thShell are the default exports of @gecko-ui-kit/components/locales/th.js,
   @gecko-ui-kit/overlays/locales/th.js and @gecko-ui-kit/shell/locales/th.js (load only the ones you use).

   - A dictionary is keyed by piece name, then by the same keys as the piece's `words` option:
     { carousel: { prev: 'ก่อนหน้า', next: 'ถัดไป' }, dateRange: { … } }. Add or fix a few with addWords().
   - A piece's own `words` option still wins over the dictionary, and the dictionary wins over English.
   - getLocale() gives the language as Intl wants it ('th' → 'th-TH', 'zh' → 'zh-CN', 'ru' → 'ru-RU', any other code
     as given). It becomes the default `locale` for dates and numbers of pieces that have one; until setLocale() is
     called nothing changes. Dictionaries that ship: th, zh (Simplified Chinese), ru — in components, overlays, shell.
   - setLocale() with nothing resets to English and the old defaults. Pieces already on screen keep their text:
     build them again (onLocale(fn) tells you when).
   - On a server the dictionary is shared by every request: call setLocale() once at start, or pass `words`.
   Nothing here touches the page when the file loads. */

const table = {};           // piece → { key: text | fn | { nested } }
let current;                // the code given to setLocale ('th', 'en-GB'…) or undefined
const INTL = { th: 'th-TH', zh: 'zh-CN', ru: 'ru-RU' };   // short codes → the Intl locale pieces format with
const subs = new Set();
const plain = (v) => v != null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/** Add or replace words: addWords({ carousel: { next: 'ถัดไป' } }). Nested maps (units, stages…) merge one level. */
export function addWords(dict) {
  for (const [piece, words] of Object.entries(dict || {})) {
    if (!plain(words)) continue;
    const t = (table[piece] ||= {});
    for (const [k, v] of Object.entries(words)) t[k] = plain(v) && plain(t[k]) ? { ...t[k], ...v } : v;
  }
}

/** Switch language: forget earlier words, take these dictionaries, set <html lang>, tell onLocale listeners. */
export function setLocale(lang, ...dicts) {
  for (const k of Object.keys(table)) delete table[k];
  current = lang || undefined;
  dicts.forEach(addWords);
  if (current && typeof document !== 'undefined') document.documentElement.lang = current;
  subs.forEach((fn) => fn(current));
}

/** The Intl locale for the language given to setLocale() ('th' → 'th-TH'), or undefined before. */
export const getLocale = () => (current && INTL[current]) || current;

/** Run fn(lang) after every setLocale(); returns off(). */
export const onLocale = (fn) => { subs.add(fn); return () => subs.delete(fn); };

/** The words a piece uses: English defaults, then the dictionary, then the piece's own words option. */
export function wordsFor(piece, defaults = {}, own) {
  const out = { ...defaults };
  for (const src of [table[piece], own]) {
    if (!src) continue;
    for (const [k, v] of Object.entries(src)) if (v !== undefined) out[k] = plain(v) && plain(out[k]) ? { ...out[k], ...v } : v;
  }
  return out;
}

/** A piece's WORDS that always reads the current dictionary: `{ ...WORDS, ...o.words }` and WORDS.units both see it.
    Used inside the packages: const WORDS = localized('carousel', { prev: 'Previous', next: 'Next' }). */
export function localized(piece, defaults) {
  const read = (k) => {
    const g = table[piece];
    if (!g || !(k in g) || g[k] === undefined) return defaults[k];
    return plain(g[k]) && plain(defaults[k]) ? { ...defaults[k], ...g[k] } : g[k];
  };
  return new Proxy(defaults, {
    get: (t, k) => (typeof k === 'string' && k in t ? read(k) : t[k]),
    getOwnPropertyDescriptor: (t, k) => (k in t ? { value: read(k), enumerable: true, configurable: true, writable: true } : undefined),
  });
}
