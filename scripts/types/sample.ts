/* A TypeScript app using every vanilla package, type-checked by npm run check:types (tsc, strict, never run).
   It goes through node_modules/@gecko-ui-kit/*, so the package.json "types" fields are checked too.
   Lines under @ts-expect-error must stay errors: they show the types catch real mistakes. */
import { icon, ICONS, register, type IconName, iconSprite, setIconMode, getIconMode, iconId, type IconMode } from '@gecko-ui-kit/icons';
import defaultIcon from '@gecko-ui-kit/icons';
import {
  g, RM, D, $$, rise, title, count, tilt, marquee, confetti, odometer, holdConfirm, theme, swap, indicator,
  trackIndicator, typewriter, scrollReveal, binEat, sendOff, expand, pullRefresh,
} from '@gecko-ui-kit/motion';
import {
  btn, card, seg, tabs, av, meter, bindAll, animateBits, enhance, runEnhancers, carousel, combobox, donut, rating,
  dateRange, grid, multiSelect, listingCard, bindListing, likeBtn, bindLikes, otp, bindOtp, toggleGroupHtml, spinner,
  hydrate, island, HYDRATE_NAMES, pageWindow, formatRange, type HydrateName,
} from '@gecko-ui-kit/components';
import { modal, confirm, toast, menu, palette, dropdowns, popover, closeTop, stack, contextMenu, tour, bgTask, shareButton } from '@gecko-ui-kit/overlays';
import { createShell, type Route, type Shell } from '@gecko-ui-kit/shell';

/* icons */
const name: IconName = 'bell';
const svg: string = icon(name, 'big', { size: 20 }) + defaultIcon('check');
register('rocket', '<path d="M4 20 20 4"/>');
const custom: IconName = 'rocket';
const names: string[] = ICONS;
icon(custom);

/* motion */
const box = document.querySelector<HTMLElement>('#box');
const tl: GSAPTimeline = rise('.card', { y: 20, stagger: 0.05 });
title(box, { delay: 0.2 });
count(box, 1234, (v) => '฿' + Math.round(v), { duration: 1 });
const reduced: boolean = RM();
const delay: number = D(0.3);
const els: HTMLElement[] = $$('.row');
g.to(els, { opacity: 1 });
const t = tilt('[data-tilt]', { max: 12, glare: true });
t.reset(); t.destroy();
const strip = marquee('.gk-marquee', { speed: 40, direction: 'right', words: { pause: 'หยุด' } });
strip?.pause();
const party = confetti(box, { count: 80, shapes: ['star'] });
party.stop(); confetti.clear();
odometer(box, 42, { format: { style: 'currency', currency: 'THB' } });
const last = odometer.value(box);
const hold = holdConfirm(document.createElement('button'), { duration: 1, onConfirm: (_b, h) => h.reset() });
if (hold.state === 'done') hold.reset();
await theme('dark', box);
await swap(document.createElement('main'), -1, () => {});
const stopPill: () => void = trackIndicator(document.createElement('span'), () => box, { radius: 'auto' });
indicator(document.createElement('span'), box, { line: true });
typewriter('#what', { phrases: ['websites', 'apps'], caret: 'block' })?.pause();
scrollReveal('.feature', { effect: 'blur', words: true }).show();
binEat(document.createElement('button'), { back: 0 }); binEat.reset(document.createElement('button'));
sendOff(document.createElement('button'), { path: 'loop' });
expand('.bike', '.gk-expand', { fill: (panel, c) => { panel.textContent = c.textContent; } })?.close();
pullRefresh('.list', { onRefresh: () => fetch('/api') })?.refresh();
// @ts-expect-error: not a direction
marquee('.gk-marquee', { direction: 'up' });

/* components */
let html: string = btn('Save', { variant: 'primary', icon: 'check' }) + card({ title: 'Hi', body: '…', lift: true });
html += seg('view', [['list', 'List', 'list'], ['grid', 'Grid', 'cards']], 'list') + tabs([['a', 'Overview'], ['b', 'Activity', 3]], 'a');
html += av({ name: 'Ada Lovelace', tone: 'teal' }, 'sm', true) + meter(0.7, 'good') + spinner({ size: '1.2em', tone: 'current' });
html += likeBtn({ kind: 'star', count: 12 }) + otp({ length: 4 }) + toggleGroupHtml({ items: ['a', ['b', 'B', 'bell']], value: 'a' });
html += listingCard({ id: '7', title: 'Honda Click', photos: ['a.jpg'], price: 250, badges: ['instant'] });
const root = document.body;
bindAll(root, { seg: (n, v) => console.log(n, v), otp: (code) => console.log(code) });
animateBits(root);
enhance((r) => console.log(r));
runEnhancers(root);
bindOtp(root, (code, el) => el.dataset.code = code);
const likes = bindLikes(root);
likes.forEach((l) => l.destroy());
const c = carousel('#slides', { perView: { 0: 1, 600: 2 }, autoplay: 4000, onChange: (i: number) => console.log(i) });
if (c) { c.next(); const at: number = c.index; c.destroy(); console.log(at); }
const cb = combobox('#country', { options: ['Thailand', 'Japan'], clearable: true, words: { placeholder: 'ประเทศ' } });
cb?.open();
const d = donut('#sales', { data: [{ label: 'Coffee', value: 2480 }], legend: 'bottom', sort: 'desc' });
d?.select(0);
rating('#stars', { value: 3, half: true })?.set(4);
dateRange('#dates', { months: 2 });
grid('#table', { columns: [{ key: 'name', label: 'Name' }], rows: [] });
multiSelect('#tags', { options: ['a', 'b'] });
bindListing('#card', { onSave: (saved, id) => console.log(saved, id) })?.setSaved(true);
const pages: Array<number | 'gap-l' | 'gap-r'> = pageWindow(20, 6);
formatRange({ start: '2026-12-08', end: '2026-12-12' }, { locale: 'th-TH' });
// @ts-expect-error: carousel options are checked
carousel('#slides', { perView: 1, autoPlay: 4000 });
// @ts-expect-error: a builder needs its label
btn();

/* hydrate */
const piece: HydrateName = 'carousel';
html += island(piece, { rewind: true }, { html: '<img src="a.jpg" alt="">', when: 'visible', id: 'hero' });
html += island('dateRange', { months: 2 }, { when: 'media:(max-width: 760px)' });
const islands = hydrate(document, { with: { hero: { onChange: (i: number) => console.log(i) } }, onError: (err, _el, n) => console.error(n, err) });
await islands.ready;
const hero = islands.get<{ next(): void }>('hero');
hero?.next();
islands.destroy();
const all: HydrateName[] = HYDRATE_NAMES;
// @ts-expect-error: not a time hydrate knows
island('carousel', {}, { when: 'soon' });

/* overlays */
const layer = modal({ title: 'Edit', body: '<p>…</p>', size: 'sm', onMount: (el, close) => el.querySelector('button')?.addEventListener('click', close) });
layer.close();
const ok: boolean = await confirm({ title: 'Delete?', ok: 'Delete', danger: true });
const closeToast: () => void = toast('Saved', { undo: () => {}, icon: 'check' });
menu(root, [{ label: 'Section' }, { icon: 'edit', label: 'Edit', run: () => {} }, '-']);
palette({ search: (q) => [{ label: 'Pages', items: [{ title: q, run: () => {} }] }] });
dropdowns(root).forEach((dd) => dd.sync());
popover(root, (close) => { close(); return '<b>hi</b>'; }, { align: 'end' });
const closed: boolean = closeTop();
const open = stack.length;
contextMenu('#list', [{ label: 'Copy', kbd: '⌘C', run: (el) => console.log(el) }, '-', { section: 'More' }], { longPress: 400 });
tour([{ target: '#a', title: 'Hello', text: 'This is A' }], { start: false })?.start();
const task = bgTask({ title: 'Exporting…', run: async (tk) => { tk.progress(0.5, 'half'); } });
task.minimize();
shareButton('#share', { targets: ['line', 'copy'], native: 'mobile' });
// @ts-expect-error: toast text is required
toast();

/* shell */
const app: Shell = createShell({
  mount: '#app',
  router: 'history',
  base: '/app',
  brand: { name: 'Acme', icon: 'logo' },
  nav: [{ label: 'Main', items: [{ id: 'home', label: 'Home', icon: 'home', subs: [['a', 'Overview'], ['b', 'Activity']] }] }],
  pages: {
    home: { head: (sub) => ({ title: 'Home', sub }), body: (_sub, _app, route) => `<p>${route.query.get('q') ?? ''}</p>` },
    'rent/:id': { body: (_s, _a, r) => `<h2>${r.params.id}</h2>`, mount: (el) => { el.dataset.ready = '1'; } },
    404: { body: () => '<p>Not found</p>' },
    error: { body: (err) => `<pre>${String(err)}</pre>` },
  },
  redirects: { 'old/:id': 'rent/:id' },
  beforeEach: async (to: Route) => (to.page === 'admin' ? 'login' : true),
  top: { bell: { count: 3, onClick: (_b, a) => a.setBell(0) }, primary: { label: 'New', run: () => {} } },
  words: { search: 'ค้นหา', more: 'เพิ่มเติม' },
});
app.go('rent/cb500x?from=today', { replace: true });
const off = app.on('route', (r, prev) => console.log(r.path, prev?.path));
off();
app.on('error', (err, r) => console.error(err, r.key));
const where: Route = app.route();
app.el.view.scrollTo(0, 0);
// @ts-expect-error: not a router mode
createShell({ router: 'memory' });

// shared words: one switch for every built-in text
import { setLocale, getLocale, addWords, wordsFor, onLocale } from '@gecko-ui-kit/motion';
import th from '@gecko-ui-kit/components/locales/th.js';
import overlaysTh from '@gecko-ui-kit/overlays/locales/th.js';
setLocale('th', th, overlaysTh);
const intl: string | undefined = getLocale();
addWords({ carousel: { next: 'ถัดไป' } });
const w: { next: string } = wordsFor('carousel', { next: 'Next' });
const stopLocale: () => void = onLocale((lang) => console.log(lang)); stopLocale();
// @ts-expect-error: a dictionary is piece → words, not a string
setLocale('th', 'th');

// SEO: head tags on the server, in the browser, and per shell page
import { metaTags, setMeta, jsonLd, schema, type Meta } from '@gecko-ui-kit/components';
const product = schema.product({ title: 'Honda CB500X', photos: ['/a.jpg'], price: 650, currency: 'THB', unit: 'day', rating: 4.8, reviews: 12 });
const meta: Meta = { title: 'Honda CB500X', siteName: 'Shop', image: { src: '/a.jpg', width: 1200, height: 630 }, noindex: false, jsonld: [product, schema.breadcrumbs([['Home', '/'], ['Bikes']])] };
const headHtml: string = metaTags(meta) + jsonLd(schema.faq([['Helmet?', 'Yes']]));
setMeta({ ...meta, alternates: { th: '/th/rent/7', 'x-default': '/rent/7' } });
createShell({ meta: { description: 'Rent nearby' }, pages: { 'rent/:id': { meta: (r) => ({ canonical: 'https://ex.com' + r.path, jsonld: product }) } } });
// @ts-expect-error: the sharing picture is a string or { src }, not a number
setMeta({ image: 42 });

// shell drawn on a server, then taken over; hot reload of one page
import { renderShell, type ShellRender } from '@gecko-ui-kit/shell';
const drawn: ShellRender = renderShell({ router: 'history', base: '/app', pages: { home: { body: (s, a) => String(a.server) } } }, new URL('https://ex.com/app/rent/7'));
const drawnHtml: string = drawn.html + drawn.head + (drawn.redirect ?? '') + drawn.status + drawn.route.key;
app.setPage('home', { head: () => ({ title: 'Home' }), body: () => '<p>v2</p>' });
// @ts-expect-error: the url is a string or a URL
renderShell({}, 42);

// pages that load: lazy code, load() data, prefetch, view transitions, lifecycle events
import { renderShellAsync, type LoadContext } from '@gecko-ui-kit/shell';
const lazyApp: Shell = createShell({
  prefetch: 'visible', prefetchTime: 20000, viewTransitions: true, skeleton: (r) => `<p>${r.path}</p>`,
  pages: {
    fleet: async () => ({ default: { head: () => ({ title: 'Fleet' }), body: () => '<p>lazy</p>' } }),
    'rent/:id': {
      load: async (r: Route, ctx: LoadContext) => (await fetch('/api/' + r.params.id, { signal: ctx.signal })).json() as Promise<{ name: string }>,
      head: (s, a, r) => ({ title: r.data?.name ?? '…' }),
      body: (s, a, r) => (r.loadError ? 'x' : `<img data-gk-transition="photo" alt="">`),
      skeleton: () => '<div class="gk-sk"></div>',
    },
  },
});
lazyApp.on('before-leave', (next, cur) => next.path + cur.path);
lazyApp.on('after-enter', (r) => r.data);
const pf: Promise<void> = lazyApp.prefetch('rent/7', { data: false });
renderShellAsync({ pages: {} }, '/app/rent/7').then((d) => d.status === 500);
// @ts-expect-error: prefetch is one of the named modes
createShell({ prefetch: 'always' });

// images: one loader for every photo of the kit
import { img, imgSet, imgPreload, setImageLoader, loaders, listingGrid as feedOf } from '@gecko-ui-kit/components';
setImageLoader(loaders.cloudflare({ zone: 'https://img.example.com' }));
setImageLoader(({ src, width, quality }) => `${src}?w=${width}&q=${quality ?? 75}`);
const photo: string = img({ src: '/a.jpg', alt: '', width: 800, height: 600, priority: true, placeholder: '#eee' }) + imgPreload('/a.jpg');
const files: string = imgSet('/a.jpg', { widths: [400, 800] }).srcset;
feedOf('#feed', { priority: 2, card: { sizes: '400px' } });
// @ts-expect-error: fit takes a CSS object-fit word
img({ src: '/a.jpg', fit: 'stretch' });

/* icon sprite */
setIconMode('sprite', { url: '/icons.svg' });
const iconMode: IconMode = getIconMode();
const sprite: string = iconSprite(['search', 'heart']) + iconSprite() + iconId('search');
setIconMode('inline');
// @ts-expect-error: mode is 'inline' or 'sprite'
setIconMode('symbols');

// emails: one object → html + text
import { email, EMAIL_THEME } from '@gecko-ui-kit/components';
const mail: { html: string; text: string } = email({
  title: 'Booking confirmed', lang: 'th', theme: { accent: EMAIL_THEME.good },
  blocks: ['Hi', { rows: [['Bike', 'CB500X'], ['Days', 3]] }, { total: ['Total', '฿1,950'] }, { button: { label: 'View', href: 'https://x.y' } }, { divider: true }],
});
// @ts-expect-error: a button needs an href
email({ blocks: [{ button: { label: 'View' } }] });

// format + safe HTML
import { format, html as safeHtml, raw, isSafeHtml, card as cardOf, type Html } from '@gecko-ui-kit/components';
const when: string = format.date('2026-12-09', { calendar: 'gregory', style: 'long' }) + format.relative(Date.now(), { now: '2026-12-01' })
  + format.money(1290, { currency: 'THB', decimals: 0 }) + format.duration({ hours: 2, minutes: 30 }, { style: 'short' }) + format.range('2026-12-09', '2026-12-12')
  + format.list(['a', 'b'], { type: 'disjunction' }) + format.percent(0.25) + format.bytes(10) + format.time(new Date(), { seconds: true }) + format.number(3, { compact: true });
const safe: Html = safeHtml`<b>${'<i>'}</b>${raw('<hr>')}${[1, 2].map((n) => safeHtml`<li>${n}</li>`)}`;
const safeCard: string = cardOf({ title: safe, body: 'plain <p>' }) + String(isSafeHtml(safe));
// @ts-expect-error: format.date takes a style it knows
format.date('2026-12-09', { style: 'huge' });

// forms: checks, errors under fields, one send at a time
import { form, checkValues } from '@gecko-ui-kit/components';
type Booking = { name: string; email: string; days: number };
const booking = form<Booking, { id: string }>('#book', {
  checks: { days: (v) => v > 30 && 'Book 30 days or fewer' },
  schema: { '~standard': { validate: (v: unknown) => ({ value: v }) } },
  submit: async (values, { signal }) => { void signal; return { id: values.name }; },
  onSuccess: (r) => r.id,
  csrf: { value: () => 'token' },
});
booking?.setErrors({ email: 'Taken' }, 'Fix the email');
const checked: Promise<boolean> = checkValues({ a: 1 }, { checks: { a: (v) => !v && 'Need a' } }).then((r) => r.ok);
// @ts-expect-error: submit is a function, 'fetch' or true
form('#f', { submit: 'post' });

export { drawnHtml, when, safeCard, mail, iconMode, sprite, photo, files, headHtml, intl, w, svg, names, tl, reduced, delay, stopPill, last, html, pages, all, ok, closeToast, closed, open, where };

// hydrate() alone (no package index, no GSAP at the start); controls wired when the browser is quiet
import { hydrate as hydrateAlone, island as islandAlone, type Islands as IslandsAlone } from '@gecko-ui-kit/components/hydrate';
const quiet: IslandsAlone = hydrateAlone(document, { bind: 'idle' });
const islandHtml: string = islandAlone('carousel', { rewind: true }, { when: 'visible' });
// @ts-expect-error: bind is true, false or 'idle'
hydrateAlone(document, { bind: 'later' });
// keep a piece built while the others are taken down (Astro's transition:persist)
quiet.destroy((el) => !!el.closest('[data-astro-transition-persist]'));

// @gecko-ui-kit/astro: the integration for astro.config, the browser part, and the props of its components
import gecko, { themeScript, type JsonOptions, type IslandProps } from '@gecko-ui-kit/astro';
import { start } from '@gecko-ui-kit/astro/client';
import type { CarouselOptions } from '@gecko-ui-kit/components';
const integration: { name: string } = gecko({ locales: ['th'], theme: { storageKey: 'shop' }, bind: 'idle', css: ['tokens', 'components'] });
// @ts-expect-error: Gecko has no words for French
gecko({ locales: ['fr'] });
const headScript: string = themeScript();
const astroApp = start({ words: { th: () => Promise.all([import('@gecko-ui-kit/components/locales/th.js')]).then((ms) => ms.map((m) => m.default)) }, with: { pics: { onChange: (i: number) => console.log(i) } } });
astroApp.islands().forEach((h) => h.destroy());
const carouselProps: JsonOptions<CarouselOptions> & IslandProps = { rewind: true, perView: 2, when: 'visible' };
// @ts-expect-error: a function cannot be an option of an Astro component (it is not JSON)
const badProps: JsonOptions<CarouselOptions> = { onChange: () => {} };
export { integration, headScript, carouselProps, badProps };

// strict Content-Security-Policy mode
import { strictCsp, isStrictCsp, styleAttr, applyCss, strictCspScript } from '@gecko-ui-kit/motion';
strictCsp();
const strictOn: boolean = isStrictCsp();
const sizeAttr: string = styleAttr('width:40px');
applyCss(document.body);
const cspHead: string = strictCspScript();
gecko({ csp: true });
export { strictOn, sizeAttr, cspHead };

// @gecko-ui-kit/testing: tests with motion off, mount and settle
import { setupGecko, mount, settle, finishMotion, cleanup, type Mounted } from '@gecko-ui-kit/testing';
const undoSetup: () => void = setupGecko({ motion: false, visible: true });
const mountedBox: Mounted = mount('<div data-gk="rating"></div>', { with: { r: { onChange: (v: number) => v } } });
void settle({ rounds: 3 }).then(() => { mountedBox.el.querySelector('[role="radio"]'); finishMotion(); cleanup(); undoSetup(); });
// @ts-expect-error mount needs HTML or an element
mount(42);

// @gecko-ui-kit/devtools: the dev panel and its findings as data
import { devtools, panel, scan, contrast, parseColor, nameOf, type Issue } from '@gecko-ui-kit/devtools';
const dev = devtools({ open: true });
const found = scan(document, { contrast: false });
const firstIssue: Issue | undefined = found.issues[0];
const kind: 'name' | 'alt' | 'label' | 'contrast' | undefined = firstIssue?.kind;
const ratio: number = contrast([0, 0, 0], parseColor('rgb(255, 255, 255)') ?? [255, 255, 255]);
panel(document.createElement('div').attachShadow({ mode: 'open' }), { inline: true }).refresh().islands.map((p) => p.state);
nameOf(document.body); dev.destroy();
// @ts-expect-error a state that does not exist
const badState: typeof found.islands[number]['state'] = 'sleeping';

// @gecko-ui-kit/create-app: make a project from a script
import { create, TEMPLATES, packageName } from '@gecko-ui-kit/create-app';
void create({ dir: packageName('My Shop'), template: 'astro' }).then((r) => r.dir);
Object.keys(TEMPLATES);
// @ts-expect-error no such template
void create({ dir: 'x', template: 'svelte' });
void kind; void ratio; void badState;
