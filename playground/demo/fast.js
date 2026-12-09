/* Trips: a small made-up app for the playground's Layout → Faster pages. It shows pages that load their code on
   demand, fetch their data first (from a pretend server that answers after ?delay ms, or fails with ?fail=1),
   prefetch on hover, and a cover photo that grows into the next page (View Transitions). */
import { createShell } from '@gecko-ui-kit/shell';
import { esc } from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';

const q = new URLSearchParams(location.search);
const DELAY = Math.max(0, +(q.get('delay') ?? 900) || 0);
const FAIL = q.get('fail') === '1';
const GROW = q.get('vt') !== '0';
const PREFETCH = q.get('prefetch') === 'off' ? false : q.get('prefetch') === 'visible' ? 'visible' : 'hover';

/* what happened, for the playground's log under the demo */
const say = (text) => window.demo?.onLog?.(text);

/* ---------------- made-up data ---------------- */
const PLACES = [
  { id: 'lake', name: 'Lakeside cabin', where: 'Pine valley', price: 1900, hue: 200 },
  { id: 'loft', name: 'Old town loft', where: 'River quarter', price: 2400, hue: 20 },
  { id: 'dune', name: 'Dune house', where: 'South coast', price: 3100, hue: 70 },
  { id: 'moss', name: 'Moss garden room', where: 'Hill town', price: 1500, hue: 140 },
  { id: 'peak', name: 'Peak hut', where: 'North ridge', price: 1200, hue: 260 },
  { id: 'reef', name: 'Reef bungalow', where: 'Island bay', price: 4200, hue: 180 },
];
const byId = (id) => PLACES.find((p) => p.id === id);
const cover = (p, big = false) => `<div class="fd-cover${big ? ' fd-cover--big' : ''}" style="--h:${p.hue}"${GROW ? ` data-gk-transition="place-${p.id}"` : ''}></div>`;

/** A pretend server: answers after DELAY ms (or fails), and stops when the signal says the visitor left. */
function server(id, { signal, prefetch }) {
  const p = byId(id);
  say(`${prefetch ? 'Prefetch' : 'Open'}: asking the server for “${p?.name ?? id}”`);
  return new Promise((ok, no) => {
    const t = setTimeout(() => {
      if (FAIL || !p) { say('The server did not answer'); no(new Error('The server did not answer')); return; }
      say(`Data for “${p.name}” arrived (${DELAY} ms)`);
      ok({ ...p, about: `A quiet place in ${p.where}. Sleeps four, with a kitchen, fast wifi and a view worth waking up for.` });
    }, DELAY);
    signal.addEventListener('abort', () => { clearTimeout(t); say('Cancelled: you left before it arrived'); no(new DOMException('Left', 'AbortError')); });
  });
}

/* ---------------- pages ---------------- */
const pages = {
  places: {
    head: () => ({ title: 'Places', sub: 'Point at a card: its data is fetched before you click.' }),
    body: () => `<div class="fd-grid">${PLACES.map((p) => `<a class="gk-card fd-card" href="#/place/${p.id}">${cover(p)}<b>${esc(p.name)}</b><small>${esc(p.where)}</small></a>`).join('')}</div>`,
  },
  'place/:id': {
    load: (route, ctx) => server(route.params.id, ctx),
    head: (sub, app, r) => ({ title: r.data?.name ?? 'Place', sub: r.data ? esc(r.data.where) : '' }),
    body: (sub, app, r) => `<div class="gk-card fd-detail">${cover(r.data, true)}
      <div class="fd-facts">${C.tag(C.format.money(r.data.price, { currency: 'THB', decimals: 0 }) + ' / night', 'accent')}<a class="gk-btn gk-btn--ghost" href="#/places">Back to places</a></div>
      <p class="fd-about">${esc(r.data.about)}</p></div>`,
  },
  saved: () => { say('Saved: fetching the page’s own code'); return import('./fast-saved.js'); },
};

const app = createShell({
  mount: '#app',
  storageKey: 'gecko-fast-demo',
  railBreakpoint: 0, intro: false, shortcuts: false,
  brand: { name: 'Trips', sub: 'Faster pages demo', icon: 'logo' },
  nav: [{ label: 'Browse', items: [
    { id: 'places', label: 'Places', icon: 'pin' },
    { id: 'saved', label: 'Saved', icon: 'heart' },
  ] }],
  pages,
  home: 'places',
  prefetch: PREFETCH,
  titleSuffix: ' · Trips',
  top: { search: false },
});
app.on('after-enter', (r) => say(`Page shown: ${r.path}`));
app.on('error', (err) => say(`Could not load: ${err.message}`));
window.demo = { app };
