/* @gecko-ui-kit/components — HTML builders + behaviours.
   Builders return HTML strings (drop them into innerHTML). After inserting, call bindAll(root)
   to wire up segmented controls, switches, checkboxes, tabs and hover effects, and
   animateBits(root) to play meters, rings, steps and count-ups. */
import { icon } from '@gecko-ui-kit/icons';
import * as M from '@gecko-ui-kit/motion';

const { $$ } = M;
export const esc = M.esc;
const attrs = (a) => (a ? ' ' + a : '');

/* ---------------- builders ---------------- */
/** btn('Save', { variant: 'primary'|'dark'|'ghost', size: 'sm', icon: 'check', block, magnetic, attrs }) */
export const btn = (label, { variant = '', size = '', icon: ic, iconRight, block = false, magnetic = false, cls = '', type = 'button', attrs: a = '' } = {}) =>
  `<button type="${type}" class="btn ${variant ? 'btn--' + variant : ''} ${size ? 'btn--' + size : ''} ${block ? 'btn--block' : ''} ${magnetic ? 'magnetic' : ''} ${cls}"${attrs(a)}>${ic ? icon(ic) : ''}${label ? `<span>${label}</span>` : ''}${iconRight ? icon(iconRight) : ''}</button>`;
export const iconBtn = (ic, label, { size = '', cls = '', attrs: a = '' } = {}) =>
  `<button type="button" class="iconbtn ${size ? 'iconbtn--' + size : ''} ${cls}" aria-label="${esc(label)}"${attrs(a)}>${icon(ic)}</button>`;
/** tag('Active', 'good'|'warn'|'bad'|'accent'|'plain', dot = true) */
export const tag = (txt, tone = 'plain', dot = true) => `<span class="tag tag--${tone}">${dot ? '<i></i>' : ''}${esc(txt)}</span>`;
export const badge = (n, tone = '') => `<span class="badge ${tone ? 'badge--' + tone : ''}">${n}</span>`;
/** av({ name, ini, tone }, 'sm'|'lg', online) — tone: indigo teal rose amber violet green slate sky */
export const av = (p, size = '', online = false) => p
  ? `<span class="av av--${p.tone || 'indigo'} ${size ? 'av--' + size : ''}" title="${esc(p.name)}">${esc(p.ini ?? initials(p.name))}${online ? '<i class="av__on"></i>' : ''}</span>`
  : `<span class="av av--open ${size ? 'av--' + size : ''}">${icon('plus')}</span>`;
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export const avs = (people, max = 4) => `<span class="avs">${people.slice(0, max).map((p) => av(p, 'sm')).join('')}${people.length > max ? `<span class="av av--sm av--more">+${people.length - max}</span>` : ''}</span>`;
export const cell = (p, sub) => `<span class="cell">${av(p)}<span class="cell__text"><b>${esc(p?.name ?? '')}</b>${sub !== undefined ? `<small>${esc(sub)}</small>` : ''}</span></span>`;
/** card({ title, sub, right, body, flush, lift }) */
export const card = ({ title, sub = '', right = '', body = '', flush = false, lift = false, cls = '' } = {}) =>
  `<section class="card ${flush ? 'card--flush' : ''} ${cls}"${lift ? ' data-lift' : ''}>${title ? chead(title, sub, right) : ''}${body}</section>`;
export const chead = (title, sub, right = '') => `<div class="chead"><div class="chead__text"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${right ? `<div class="chead__right">${right}</div>` : ''}</div>`;
export const kpi = (label, value, sub = '', cls = '') => `<div class="kpi ${cls}"><small>${label}</small><b>${value}</b>${sub ? `<span class="kpi__sub">${sub}</span>` : ''}</div>`;
/** A number that counts up when animateBits/countAll runs: num(1234, '฿', '', 0) */
export const num = (v, pre = '', suf = '', dec = 0) => `<span data-count="${v}" data-pre="${esc(pre)}" data-suf="${esc(suf)}" data-dec="${dec}">${esc(pre)}0${esc(suf)}</span>`;
/** seg('view', [['list','List','list'], ['grid','Grid','cards']], 'list') */
export const seg = (name, opts, value, { size = '' } = {}) => `<div class="seg ${size ? 'seg--' + size : ''}" data-seg="${esc(name)}" role="group"><span class="seg__thumb"></span>${opts.map((o) => { const [id, label, ic] = Array.isArray(o) ? o : [o, o]; return `<button type="button" data-v="${esc(id)}" aria-pressed="${id === value}">${ic ? icon(ic) : ''}${esc(label)}</button>`; }).join('')}</div>`;
export const sw = (on, label = '', a = '') => `<button type="button" class="switch" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}"${attrs(a)}><i></i></button>`;
export const chk = (on, label = '', a = '') => `<button type="button" class="check" role="checkbox" aria-checked="${!!on}" aria-label="${esc(label)}"${attrs(a)}>${icon('check')}</button>`;
/** meter(0.7, 'good'|'warn'|'bad') — fills when animateBits runs */
export const meter = (f, tone = '') => `<span class="meter ${tone ? 'is-' + tone : ''}"><i data-f="${f}" style="transform:scaleX(0)"></i></span>`;
export const ring = (f, size = 56, stroke = 6, label = '') => { const r = (size - stroke) / 2, len = 2 * Math.PI * r; return `<span class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring__bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring__fg" data-len="${len}" data-f="${f}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></svg><b>${label}</b></span>`; };
export const steps = (labels, now) => `<ol class="steps">${labels.map((l, i) => `<li class="${i < now ? 'is-done' : i === now ? 'is-now' : ''}"><span class="steps__dot">${icon('check')}</span>${i < labels.length - 1 ? '<span class="steps__bar"><i class="steps__fill" style="transform:scaleX(0)"></i></span>' : ''}<small>${esc(l)}</small></li>`).join('')}</ol>`;
export const empty = (ic, title, body = '', action = '') => `<div class="empty"><span class="empty__icon">${icon(ic)}</span><b>${title}</b>${body ? `<p>${body}</p>` : ''}${action}</div>`;
/** tabs([['a','Overview'], ['b','Activity', 3]], 'a') — buttons; bindTabs makes the line follow */
export const tabs = (items, value, { name = 'tabs' } = {}) => `<div class="tabs" role="tablist" data-tabs="${esc(name)}"><span class="tabs__line"></span>${items.map(([id, label, count]) => `<button type="button" role="tab" data-v="${esc(id)}" aria-selected="${id === value}">${esc(label)}${count ? badge(count) : ''}</button>`).join('')}</div>`;
export const chips = (items, value, { name = 'chips', multi = false } = {}) => `<div class="chips" data-chips="${esc(name)}"${multi ? ' data-multi' : ''}>${items.map((o) => { const [id, label, ic] = Array.isArray(o) ? o : [o, o]; const on = multi ? (value || []).includes(id) : id === value; return `<button type="button" class="chip" data-v="${esc(id)}" aria-pressed="${on}">${ic ? icon(ic) : ''}${esc(label)}</button>`; }).join('')}</div>`;
export const field = (label, control, hint = '') => `<label class="field"><span>${label}</span>${control}${hint ? `<small class="field__hint">${hint}</small>` : ''}</label>`;
export const input = ({ value = '', placeholder = '', type = 'text', a = '' } = {}) => `<input class="input" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}"${attrs(a)}>`;
export const select = (opts, v = '', a = '') => `<select class="input"${attrs(a)}>${opts.map((o) => { const [id, label] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(id)}" ${id === v ? 'selected' : ''}>${esc(label)}</option>`; }).join('')}</select>`;
/** Slider: range({ min, max, step, value, a }) — filled track, springy thumb (bindRanges keeps the fill in step). */
export const range = ({ min = 0, max = 100, step = 1, value = 50, a = '' } = {}) => `<input type="range" class="range" min="${min}" max="${max}" step="${step}" value="${value}"${attrs(a)}>`;
/** Colour picker drawn as a round swatch. */
export const swatch = (value = '#5b4cf0', a = '') => `<input type="color" class="swatch" value="${esc(value)}"${attrs(a)}>`;
export const searchbox = (placeholder = 'Search…') => `<label class="searchbox">${icon('search')}<input class="input" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></label>`;

/* ---------------- behaviours ---------------- */
/* Each binder wires an element once, but every call may add its own onChange,
   so a page can listen to a control that the app shell has already wired. */
const hook = (el, fn) => { const first = !el.__on; el.__on ||= []; if (fn && !el.__on.includes(fn)) el.__on.push(fn); return first; };
const fire = (el, ...args) => el.__on.forEach((fn) => fn(...args));
/** Segmented control: stretchy thumb follows the pressed button. onChange(name, value, button) */
export const bindSeg = (root, onChange) => $$(root.matches?.('.seg') ? [root] : $$('.seg', root)).forEach((s) => {
  if (!hook(s, onChange)) return;
  const th = s.querySelector('.seg__thumb'); const cur = () => s.querySelector('[aria-pressed="true"]');
  M.indicator(th, cur(), { animate: false, radius: 99 }); M.trackIndicator(th, cur, { radius: 99 });
  s.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    s.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    M.pop(b); M.indicator(th, b, { radius: 99 }); fire(s, s.dataset.seg, b.dataset.v, b);
  });
});
/** Tabs: the underline stretches to the selected tab. onChange(name, value, button) */
export const bindTabs = (root, onChange) => $$(root.matches?.('.tabs') ? [root] : $$('.tabs[data-tabs]', root)).forEach((t) => {
  if (!hook(t, onChange)) return;
  const line = t.querySelector('.tabs__line'); const cur = () => t.querySelector('[aria-selected="true"], [aria-current="page"]');
  M.indicator(line, cur(), { animate: false, radius: 2, line: true }); M.trackIndicator(line, cur, { radius: 2, line: true });
  t.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b || b.getAttribute('aria-selected') === 'true') return;
    t.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-selected', x === b));
    M.indicator(line, b, { radius: 2, line: true }); fire(t, t.dataset.tabs, b.dataset.v, b);
  });
});
export const bindChips = (root, onChange) => $$('.chips[data-chips]', root).forEach((c) => {
  if (!hook(c, onChange)) return; const multi = c.hasAttribute('data-multi');
  c.addEventListener('click', (e) => {
    const b = e.target.closest('.chip[data-v]'); if (!b) return;
    if (multi) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    else { if (b.getAttribute('aria-pressed') === 'true') return; c.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    M.pop(b); fire(c, c.dataset.chips, multi ? $$('.chip[aria-pressed="true"]', c).map((x) => x.dataset.v) : b.dataset.v, b);
  });
});
export const bindSwitches = (root, onChange) => $$(root.matches?.('.switch') ? [root] : $$('.switch', root)).forEach((b) => {
  if (!hook(b, onChange)) return; M.switchKnob(b, b.getAttribute('aria-checked') === 'true', false);
  b.addEventListener('click', () => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); M.switchKnob(b, on); fire(b, b, on); });
});
export const bindChecks = (root, onChange) => $$(root.matches?.('.check') ? [root] : $$('.check', root)).forEach((b) => {
  if (!hook(b, onChange)) return;
  b.addEventListener('click', (e) => { e.stopPropagation(); const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); M.pop(b); fire(b, b, on); });
});
/** Play meters, rings, steps and count-ups inside root. */
export const animateBits = (root) => {
  $$('.meter > i', root).forEach((i, k) => M.meter(i, +i.dataset.f, 0.15 + k * 0.03));
  $$('.ring__fg', root).forEach((c) => M.ring(c, +c.dataset.f));
  $$('.steps', root).forEach((s) => M.steps(s, $$('li.is-done', s).length, -1));
  M.countAll(root);
};
/** Sliders: keep the filled part of the track in step with the value; it fills up from zero when first shown. */
const rangeP = (r) => { const min = +r.min || 0, max = r.max === '' ? 100 : +r.max; return ((+r.value - min) / ((max - min) || 1)) * 100; };
export const bindRanges = (root) => $$(root.matches?.('.range') ? [root] : $$('.range', root)).forEach((r) => {
  if (r.__rng) return; r.__rng = true;
  const set = () => { M.g.killTweensOf(r); r.style.setProperty('--p', rangeP(r) + '%'); };
  r.addEventListener('input', set);
  if (M.RM()) set(); else M.g.fromTo(r, { '--p': '0%' }, { '--p': rangeP(r) + '%', duration: 0.9, ease: 'expo.out' });
  r.__sync = set;
});
/** Colour swatches give a small pop when a colour is picked. */
export const bindSwatches = (root) => $$(root.matches?.('.swatch') ? [root] : $$('.swatch', root)).forEach((s) => {
  if (s.__swt) return; s.__swt = true;
  s.addEventListener('change', () => M.pop(s));
});
/** Extra binders other packages plug in (e.g. @gecko-ui-kit/overlays upgrades <select> into an animated dropdown). */
export const enhancers = [];
export const enhance = (fn) => { if (!enhancers.includes(fn)) enhancers.push(fn); };
/** Wire everything inside root. handlers: { seg, tabs, chips, sw, chk, otp } */
export const bindAll = (root, h = {}) => { bindSeg(root, h.seg); bindTabs(root, h.tabs); bindChips(root, h.chips); bindSwitches(root, h.sw); bindChecks(root, h.chk); _bindOtp(root, h.otp); bindRanges(root); bindSwatches(root); M.lift(root); M.magnetic(root); enhancers.forEach((fn) => fn(root)); };

export { icon };
/** Data grid: search, filter, sort, pages and edit-in-place. See src/grid.js. */
export { grid } from './src/grid.js';
/** Booking timeline: rows × days, bars you drag, stretch and undo. See src/timeline.js. */
export { timeline } from './src/timeline.js';
/** Swipe actions: slide a list row to show buttons behind it; a long swipe runs the edge one. See src/swipe.js. */
export { swipeItem, swipeActions } from './src/swipe.js';
/** Date range picker: a month calendar for one date or a start and an end. See src/daterange.js. */
export { dateRange, formatRange } from './src/daterange.js';
/** Kanban board: drag cards between columns and up and down, with limits and keyboard moves. See src/kanban.js. */
export { kanban } from './src/kanban.js';
/** Signature pad: sign with a finger, pen or mouse; undo, clear, replay, PNG/SVG/JSON. See src/signature.js. */
export { signaturePad } from './src/signature.js';

export { photoUpload } from './src/upload.js';

export { multiSelect } from './src/multiselect.js';

export { timePicker, formatTime } from './src/timepicker.js';

export { stepper } from './src/stepper.js';
/** Notification feed: grouped by day, unread dots, mark all as read, new ones slide in, row buttons. See src/notifications.js. */
export { notifications } from './src/notifications.js';
/** Accordion: headings that open to show more; one or many open, find-in-page, filter with highlights. See src/accordion.js. */
export { accordion } from './src/accordion.js';
/** Rating: pick or show a score with stars or hearts; halves, hover preview, drag on touch, partial fill read-only. See src/rating.js. */
export { rating } from './src/rating.js';
/** Carousel: swipe, drag or step through slides; stretchy dots that fill with autoplay; peek and focus looks. See src/carousel.js. */
export { carousel } from './src/carousel.js';
/** Tree view: nested items that open and close; stretchy selection, tri-state checkboxes, lazy branches, filter. See src/tree.js. */
export { tree } from './src/tree.js';
/** Range slider: two thumbs on one track; drag either, press the track or drag the middle; optional histogram, marks and number boxes. See src/rangeslider.js. */
export { rangeSlider } from './src/rangeslider.js';
/** Tags input: type or paste words and each becomes a tag; suggestions, max, no repeats, validate. See src/tagsinput.js. */
export { tagsInput } from './src/tagsinput.js';
/** Pagination: page numbers or “Page 3 of 24”, a stretchy current-page highlight, “21–30 of 240” and a page-size list. See src/pagination.js. */
export { pagination, pageWindow } from './src/pagination.js';
/** Breadcrumbs: the path to the current page; long paths fold into “…”, a new path slides in like a route change. See src/breadcrumbs.js. */
export { breadcrumbs } from './src/breadcrumbs.js';
/** combobox(el, { options | source, value, clearable, allowCustom, minChars, … }) — type to search, pick one; ARIA 1.2 combobox with a stretchy highlight. */
export { combobox } from './src/combobox.js';
/** fileDrop(el, { accept, multiple, maxSize, maxFiles, upload, auto, compact, … }) — a drop zone with a row per file, progress, retry and reasons. */
export { fileDrop } from './src/filedrop.js';
/** Skeleton: grey placeholders (list, cards, text, table or your own data-sk markup) with one shared shimmer; reveal() cross-fades into the content. See src/skeleton.js. */
export { skeleton, skeletonHtml } from './src/skeleton.js';
/** Alert / banner: a message in the page (info, good, warn, bad); grows open, update() changes it in place, close() folds it away. See src/alert.js. */
export { alert } from './src/alert.js';
/** Line / area chart: lines draw in, crosshair + tooltip snap to points, legend toggles rescale, update() morphs. See src/linechart.js. */
export { lineChart } from './src/linechart.js';
/** Virtual list: thousands of rows with only the visible ones in the page; fixed or measured rows, listbox keys, smooth scrollTo. See src/virtuallist.js. */
export { virtualList } from './src/virtuallist.js';
/** Month calendar: events as chips and bars across days, “+2 more”, drag to another day, sliding months. See src/calendar.js. */
export { calendar } from './src/calendar.js';
/** Wizard: a form in steps; panels slide, the progress line fills, Next checks each step (async too), a success panel draws its tick. See src/wizard.js. */
export { wizard } from './src/wizard.js';
/** Donut chart: slices draw in one by one, hover / focus lifts a slice and shows its share in the middle, set() morphs. See src/donut.js. */
export { donut } from './src/donut.js';
/** Goal gauge: half-circle dial, the arc fills, the needle swings with an overshoot and the number counts; set() swings from where it is. See src/gauge.js. */
export { gauge } from './src/gauge.js';
/** Password strength: bars that fill and change colour, rules that tick off, a padlock that clicks shut; passwordToggle is the show / hide eye. See src/password.js. */
export { passwordMeter, passwordToggle } from './src/password.js';
/** Sign in / create account card: sliding switch, fields that grow in for sign-up, strength meter, rolling submit label, checks + shake, busy spinner. See src/authform.js. */
export { authForm } from './src/authform.js';
/** spinner({ size, tone, speed, track, label, stack, words, decorative }) — orbit loader HTML: a comet with a glowing head circles a ring (pure CSS, breathes under reduced motion). See src/spinner.js. */
export { spinner } from './src/spinner.js';
/** Calendar heatmap: busy days as shaded squares (weeks × weekdays), a gliding hover card, grid keys, set() re-shades in a ripple. See src/heatmap.js. */
export { heatmap } from './src/heatmap.js';
/** Leaderboard: ranked rows with bars; set() glides rows to their new ranks, counts numbers, flashes climbers (“▲2”). See src/leaderboard.js. */
export { leaderboard } from './src/leaderboard.js';
/** Code field (one-time code / PIN). See src/otp.js. */
export { otp, bindOtp, otpState, otpClear, otpValue } from './src/otp.js';
import { bindOtp as _bindOtp } from './src/otp.js';
/** Radio cards: a radio group drawn as cards (title, description, price, icon, badge); the picked one rings and its tick pops in; arrow keys like native radios. See src/radiocards.js. */
export { radioCards } from './src/radiocards.js';
/** Pricing toggle: plan cards under a billing-period switch; prices roll (odometer) or count to the new period, old price crossed out, “Save 20%” badge. See src/pricing.js. */
export { pricingToggle } from './src/pricing.js';
/** Email subscribe: floating-label email field + button; checks as you type, shakes when wrong, busy spinner, then the button grows into the thank-you message. See src/subscribe.js. */
export { subscribeForm } from './src/subscribe.js';

/** Activity timeline: events on a line that draws down, rows rise in; add() pushes a new one in at the top. See src/activity.js. */
export { activity } from './src/activity.js';

/** Typing indicator: three bouncing dots in a bubble with optional “Name is typing…”, soft pop in and out. See src/typing.js. */
export { typing } from './src/typing.js';

/** Before / after: two pictures with a divider you drag (or move with the keys) to wipe between them. See src/beforeafter.js. */
export { beforeAfter } from './src/beforeafter.js';
/** Like & bookmark: an aria-pressed icon button (heart, star or bookmark) that pops and bursts when it turns on, with a rolling count; bindAll wires .lk buttons. See src/like.js. */
export { likeBtn, likeButton, bindLikes } from './src/like.js';
/** Notification bell: a role="switch" that rings the bell when turned on and draws a slash across it when off. See src/bell.js. */
export { bellBtn, bellSwitch, bindBells } from './src/bell.js';
/** Pay button: the busy-state button for checkout — a card swipes through, "Processing", then "Paid" with a tick (or "Try again"), announced. See src/pay.js. */
export { payBtn, payButton } from './src/pay.js';
/** Speed dial: a floating + button that fans out labelled actions (aria-expanded, Escape / outside click, arrow keys). See src/speeddial.js. */
export { speedDial } from './src/speeddial.js';
import { bindLikes as _bindLikes } from './src/like.js';
import { bindBells as _bindBells } from './src/bell.js';
enhance(_bindLikes);
enhance(_bindBells);
