/* Pages that load when they are needed, and their data. No window or document here: renderShell uses it on a
   server too.

   pages: {
     today: { head, body },                          // as before: drawn at once
     rent: () => import(<the page's file>),          // a page's code is fetched the first time it opens (or is
                                                     // prefetched); the module's default export is the page
     'rent/:id': {
       load: async (route, { signal }) => (await fetch(`/api/bikes/${route.params.id}`, { signal })).json(),
       head: (sub, app, r) => ({ title: r.data?.name ?? '…' }),   // r.data is what load gave
       body: (sub, app, r) => bikeHTML(r.data),
       skeleton: () => '<div class="gk-skel">…</div>',             // shown when the page opens first and is not ready
     },
   } */

import { isPattern } from './router.js';

/** A page entry that is still a loader (a function that imports the page's file). */
export const isLazy = (p) => typeof p === 'function';

/** The key in pages that draws route r ('rent/:id', 'rent/week', 'rent', '404'), or null. */
export const keyOf = (pages, r) => {
  if (r.notFound || isPattern(r.key)) return r.key in pages ? r.key : null;
  const k = `${r.page}/${r.sub}`;
  return r.sub && k in pages ? k : r.page in pages ? r.page : null;
};

const loading = new Map();   // key → the import in flight, so two prefetches share one fetch

/** The page for route r with its code loaded (the loader's module replaces the loader in pages). */
export async function pageFor(pages, r) {
  const k = keyOf(pages, r); if (k == null) return null;
  const p = pages[k];
  if (!isLazy(p)) return p;
  let job = loading.get(p);
  if (!job) { job = Promise.resolve(p()).then((m) => m?.default ?? m?.page ?? m); loading.set(p, job); }
  try {
    const page = await job;
    if (pages[k] === p) pages[k] = page;   // only when nobody swapped the page in the meantime (setPage)
    return page;
  } finally { loading.delete(p); }
}

/** True when route r needs to wait: its code is not here yet, or its page has load(). */
export const needsWait = (pages, r) => { const k = keyOf(pages, r); const p = k == null ? null : pages[k]; return isLazy(p) || typeof p?.load === 'function'; };

/** Data kept from prefetch and from pages already seen: path → { at, job }. */
export function dataCache(ttl = 30000) {
  const m = new Map();
  const fresh = (e) => e && Date.now() - e.at < ttl;
  return {
    get: (path) => { const e = m.get(path); if (fresh(e)) return e.job; m.delete(path); return null; },
    put: (path, job) => { const e = { at: Date.now(), job }; m.set(path, e); job.catch(() => { if (m.get(path) === e) m.delete(path); }); return job; },
    drop: (path) => (path == null ? m.clear() : m.delete(path)),
  };
}

/** The page's data for route r: load(r, { signal, app, prefetch }) (sync or a Promise). */
export const loadData = (page, r, ctx) => (typeof page?.load === 'function' ? Promise.resolve().then(() => page.load(r, ctx)) : Promise.resolve(undefined));

/** Data put into server HTML for the browser to pick up, in a <script type="application/json">. */
export const dataScript = (data) => `<script type="application/json" data-gk-data>${JSON.stringify(data ?? null).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')}</script>`;
