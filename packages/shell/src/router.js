/* The shell's router, without the DOM: turns a path like 'rent/cb500x?from=today' into a route.
   createShell() reads the path from the address bar (after '#/' in hash mode, after `base` in history mode)
   and calls resolve(); nothing here touches window, so it also runs on a server or in a test.

   A route: { page, sub, key, params, query, path, notFound }
   - page / sub: the nav item and sub-page (as before; sub is '' when the page has none)
   - key: the pages{} key that drew it ('home', 'home/a', 'rent/:id', '404')
   - params: the :name parts of a pattern key ({ id: 'cb500x' }); a trailing * gives params['*'] ('a/b/c')
   - query: URLSearchParams of the part after '?'
   - path: 'rent/cb500x' (no leading slash, no query); notFound: true on the 404 page */

const split = (path) => String(path || '').replace(/^[#/]+/, '').split('?')[0].split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });

/** 'rent/:id' → (parts) => params | null. Literal parts must match; :name takes one part; a final * takes the rest. */
export function compile(key) {
  const segs = key.split('/').filter(Boolean);
  const rest = segs[segs.length - 1] === '*';
  const fixed = rest ? segs.slice(0, -1) : segs;
  return (parts) => {
    if (rest ? parts.length < fixed.length : parts.length !== fixed.length) return null;
    const params = {};
    for (let i = 0; i < fixed.length; i++) {
      if (fixed[i].startsWith(':')) params[fixed[i].slice(1)] = parts[i];
      else if (fixed[i] !== parts[i]) return null;
    }
    if (rest) params['*'] = parts.slice(fixed.length).join('/');
    return params;
  };
}
export const isPattern = (key) => /(^|\/)(:|\*$)/.test(key);

/** Put params into a pattern: fill('rent/:id', { id: 'cb500x' }) → 'rent/cb500x'. */
export const fill = (key, params = {}) => key.split('/').map((s) => (s === '*' ? params['*'] ?? '' : s.startsWith(':') ? encodeURIComponent(params[s.slice(1)] ?? '') : s)).filter(Boolean).join('/');

/**
 * createRouter({ order, subs, home, pages, redirects }) → { resolve(path), redirect(path) }
 * order: nav ids in menu order · subs: { id: [[subId, label], …] } · home: the start page id
 * pages: the createShell pages object (only its keys are read) · redirects: { 'old/:id': 'new/:id', … }
 */
export function createRouter({ order, subs, home, pages = {}, redirects = {} }) {
  const patterns = Object.keys(pages).filter(isPattern).map((key) => ({ key, match: compile(key) }));
  const moves = Object.entries(redirects).map(([from, to]) => ({ match: compile(from), to }));
  const firstSub = (page) => subs[page]?.[0]?.[0] ?? '';
  const isSub = (page, id) => !!subs[page]?.some(([s]) => s === id);
  const has404 = '404' in pages;

  /** The path a redirect sends this one to, or null (follows up to 5 redirects in a row). */
  function redirect(path) {
    let parts = split(path), moved = null;
    for (let hop = 0; hop < 5; hop++) {
      const hit = moves.map((m) => [m, m.match(parts)]).find(([, p]) => p);
      if (!hit) break;
      const [m, p] = hit; moved = fill(m.to, p); parts = split(moved);
    }
    return moved;
  }

  function resolve(path) {
    const raw = String(path || '').replace(/^[#/]+/, '');
    const query = new URLSearchParams(raw.includes('?') ? raw.slice(raw.indexOf('?') + 1) : '');
    const parts = split(raw);
    const make = (r) => ({ sub: '', params: {}, notFound: false, ...r, query, path: parts.join('/') });
    if (!parts.length) { const sub = firstSub(home); return make({ page: home, sub, key: pages[`${home}/${sub}`] ? `${home}/${sub}` : home }); }

    const [a, b] = parts;
    const known = order.includes(a);
    // a nav page, or one of its sub-pages, with nothing after it
    if (known && subs[a] && parts.length <= 2 && (parts.length === 1 || isSub(a, b))) { const sub = b ?? firstSub(a); return make({ page: a, sub, key: pages[`${a}/${sub}`] ? `${a}/${sub}` : a }); }
    if (known && !subs[a] && parts.length === 1) return make({ page: a, key: a });
    // a pattern key: 'rent/:id', 'docs/*', 'bikes/today/:id'
    for (const { key, match } of patterns) {
      const params = match(parts); if (!params) continue;
      const segs = key.split('/');
      const page = segs[0].startsWith(':') ? home : segs[0];
      const sub = segs[1] && !segs[1].startsWith(':') && isSub(page, segs[1]) ? segs[1] : '';
      return make({ page, sub, key, params });
    }
    if (has404) return make({ page: '404', key: '404', notFound: true });
    // no 404 page: the old behaviour (an unknown sub-page opens the first one, an unknown page opens home)
    if (known) { const sub = firstSub(a); return make({ page: a, sub, key: sub && pages[`${a}/${sub}`] ? `${a}/${sub}` : a }); }
    const sub = firstSub(home); return make({ page: home, sub, key: pages[`${home}/${sub}`] ? `${home}/${sub}` : home });
  }
  return { resolve, redirect };
}
