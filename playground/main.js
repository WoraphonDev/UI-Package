/* Playground — built with @gecko-ui-kit/shell itself, so the menu you click is the library's sidebar. */
import { createShell } from '@gecko-ui-kit/shell';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import * as kit from './kit.js';
import { SECTIONS } from './nav.js';
import start from './pages/start.js';
import foundations from './pages/foundations.js';
import foundationsFormat from './pages/foundations-format.js';
import motion from './pages/motion.js';
import buttons from './pages/components/buttons.js';
import forms from './pages/components/forms.js';
import pickers from './pages/components/pickers.js';
import data from './pages/components/data.js';
import progress from './pages/components/progress.js';
import market from './pages/components/market.js';
import overlays from './pages/overlays.js';
import layout from './pages/layout.js';

const DEFS = { start, foundations: { ...foundations, ...foundationsFormat }, motion, buttons, forms, pickers, data, progress, market, overlays, layout };

const groups = [];
for (const s of SECTIONS) {
  let grp = groups.find((x) => x.label === s.group);
  if (!grp) groups.push((grp = { label: s.group, items: [] }));
  grp.items.push({ id: s.id, label: s.label, icon: s.icon, blurb: s.blurb, subs: s.subs, tabs: false });
}

const soon = (label) => ({ title: label, lead: 'This page is on its way.', examples: [{ title: 'Coming soon', body: C.empty('sparkle', 'Not written yet', 'Add a definition in playground/pages.') }] });
const pages = {};
let leave = null;   // the cleanup of the page on screen, run before the next one is drawn
for (const s of SECTIONS) for (const [id, label] of s.subs) {
  const def = DEFS[s.id]?.[id] ?? soon(label);
  pages[`${s.id}/${id}`] = {
    head: () => ({ eyebrow: s.label, title: def.title || label, sub: def.lead || '' }),
    body: () => kit.body(def),
    mount: (el) => { leave?.(); leave = kit.mount(el, def); },
  };
}

const speed = C.seg('speed', [['0.4', 'Slow'], ['1', '1×'], ['2', 'Fast']], '1', { size: '' });

const app = createShell({
  mount: '#app',
  storageKey: 'tandem-pg',
  brand: { name: 'Gecko UI Kit', sub: 'Motion & components', icon: 'logo', href: '#/start/intro' },
  nav: groups,
  crumbsRoot: 'Playground',
  titleSuffix: ' · Gecko UI Kit',
  top: { search: { placeholder: 'Search components…' }, html: `<div class="pg-speed" data-tip="Animation speed">${speed}</div>` },
  pages,
  tabbar: ['start', 'motion', 'forms', 'overlays'],
});

C.bindSeg(app.el.top, (k, v) => { if (k === 'speed') M.speed(+v); });
window.app = app;
