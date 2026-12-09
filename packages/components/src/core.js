/* @gecko-ui-kit/components — the small builders and binders every piece uses (btn, seg, card, esc, bindSeg…).
   Pieces import them from here, not from ../index.js, so a bundler can put each piece in its own file
   (hydrate() loads them one by one). index.js re-exports everything in this file. */
import { icon } from '@gecko-ui-kit/icons';
import * as M from '@gecko-ui-kit/motion';
import { $$, wordsFor, styleAttr } from '@gecko-ui-kit/motion';

export const esc = M.esc;
const attrs = (a) => (a ? ' ' + a : '');

/* ---------------- builders ---------------- */
/** btn('Save', { variant: 'primary'|'dark'|'ghost', size: 'sm', icon: 'check', block, magnetic, attrs }) */
export const btn = (label, { variant = '', size = '', icon: ic, iconRight, block = false, magnetic = false, cls = '', type = 'button', attrs: a = '' } = {}) =>
  `<button type="${type}" class="gk-btn ${variant ? 'gk-btn--' + variant : ''} ${size ? 'gk-btn--' + size : ''} ${block ? 'gk-btn--block' : ''} ${magnetic ? 'gk-magnetic' : ''} ${cls}"${attrs(a)}>${ic ? icon(ic) : ''}${label ? `<span>${label}</span>` : ''}${iconRight ? icon(iconRight) : ''}</button>`;
export const iconBtn = (ic, label, { size = '', cls = '', attrs: a = '' } = {}) =>
  `<button type="button" class="gk-iconbtn ${size ? 'gk-iconbtn--' + size : ''} ${cls}" aria-label="${esc(label)}"${attrs(a)}>${icon(ic)}</button>`;
/** tag('Active', 'good'|'warn'|'bad'|'accent'|'plain', dot = true) */
export const tag = (txt, tone = 'plain', dot = true) => `<span class="gk-tag gk-tag--${tone}">${dot ? '<i></i>' : ''}${esc(txt)}</span>`;
export const badge = (n, tone = '') => `<span class="gk-badge ${tone ? 'gk-badge--' + tone : ''}">${n}</span>`;
/** av({ name, ini, tone }, 'sm'|'lg', online) — tone: indigo teal rose amber violet green slate sky */
export const av = (p, size = '', online = false) => p
  ? `<span class="gk-av gk-av--${p.tone || 'indigo'} ${size ? 'gk-av--' + size : ''}" title="${esc(p.name)}">${esc(p.ini ?? initials(p.name))}${online ? '<i class="gk-av__on"></i>' : ''}</span>`
  : `<span class="gk-av gk-av--open ${size ? 'gk-av--' + size : ''}">${icon('plus')}</span>`;
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export const avs = (people, max = 4) => `<span class="gk-avs">${people.slice(0, max).map((p) => av(p, 'sm')).join('')}${people.length > max ? `<span class="gk-av gk-av--sm gk-av--more">+${people.length - max}</span>` : ''}</span>`;
export const cell = (p, sub) => `<span class="gk-cell">${av(p)}<span class="gk-cell__text"><b>${esc(p?.name ?? '')}</b>${sub !== undefined ? `<small>${esc(sub)}</small>` : ''}</span></span>`;
/** card({ title, sub, right, body, flush, lift }) */
export const card = ({ title, sub = '', right = '', body = '', flush = false, lift = false, cls = '' } = {}) =>
  `<section class="gk-card ${flush ? 'gk-card--flush' : ''} ${cls}"${lift ? ' data-lift' : ''}>${title ? chead(title, sub, right) : ''}${body}</section>`;
export const chead = (title, sub, right = '') => `<div class="gk-chead"><div class="gk-chead__text"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${right ? `<div class="gk-chead__right">${right}</div>` : ''}</div>`;
export const kpi = (label, value, sub = '', cls = '') => `<div class="gk-kpi ${cls}"><small>${label}</small><b>${value}</b>${sub ? `<span class="gk-kpi__sub">${sub}</span>` : ''}</div>`;
/** A number that counts up when animateBits/countAll runs: num(1234, '฿', '', 0) */
export const num = (v, pre = '', suf = '', dec = 0) => `<span data-count="${v}" data-pre="${esc(pre)}" data-suf="${esc(suf)}" data-dec="${dec}">${esc(pre)}0${esc(suf)}</span>`;
/** seg('view', [['list','List','list'], ['grid','Grid','cards']], 'list') · options [id, label, icon?, count?]: count shows after the label */
export const seg = (name, opts, value, { size = '' } = {}) => `<div class="gk-seg ${size ? 'gk-seg--' + size : ''}" data-seg="${esc(name)}" role="group"><span class="gk-seg__thumb"></span>${opts.map((o) => { const [id, label, ic, count] = Array.isArray(o) ? o : [o, o]; return `<button type="button" data-v="${esc(id)}" aria-pressed="${id === value}">${ic ? icon(ic) : ''}${esc(label)}${count != null && count !== '' ? `<span class="gk-seg__count">${esc(count)}</span>` : ''}</button>`; }).join('')}</div>`;
export const sw = (on, label = '', a = '') => `<button type="button" class="gk-switch" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}"${attrs(a)}><i></i></button>`;
export const chk = (on, label = '', a = '') => `<button type="button" class="gk-check" role="checkbox" aria-checked="${!!on}" aria-label="${esc(label)}"${attrs(a)}>${icon('check')}</button>`;
/** meter(0.7, 'good'|'warn'|'bad') — fills when animateBits runs */
export const meter = (f, tone = '') => `<span class="gk-meter ${tone ? 'gk-is-' + tone : ''}"><i data-f="${f}"${styleAttr(`transform:scaleX(0)`)}></i></span>`;
export const ring = (f, size = 56, stroke = 6, label = '') => { const r = (size - stroke) / 2, len = 2 * Math.PI * r; return `<span class="gk-ring"${styleAttr(`width:${size}px;height:${size}px`)}><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="gk-ring__bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="gk-ring__fg" data-len="${len}" data-f="${f}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></svg><b>${label}</b></span>`; };
export const steps = (labels, now) => `<ol class="gk-steps">${labels.map((l, i) => `<li class="${i < now ? 'gk-is-done' : i === now ? 'gk-is-now' : ''}"><span class="gk-steps__dot">${icon('check')}</span>${i < labels.length - 1 ? '<span class="gk-steps__bar"><i class="gk-steps__fill"${styleAttr(`transform:scaleX(0)`)}></i></span>' : ''}<small>${esc(l)}</small></li>`).join('')}</ol>`;
export const empty = (ic, title, body = '', action = '') => `<div class="gk-empty"><span class="gk-empty__icon">${icon(ic)}</span><b>${title}</b>${body ? `<p>${body}</p>` : ''}${action}</div>`;
/** tabs([['a','Overview'], ['b','Activity', 3]], 'a') — buttons; bindTabs makes the line follow */
export const tabs = (items, value, { name = 'tabs' } = {}) => `<div class="gk-tabs" role="tablist" data-tabs="${esc(name)}"><span class="gk-tabs__line"></span>${items.map(([id, label, count]) => `<button type="button" role="tab" data-v="${esc(id)}" aria-selected="${id === value}">${esc(label)}${count ? badge(count) : ''}</button>`).join('')}</div>`;
export const chips = (items, value, { name = 'chips', multi = false } = {}) => `<div class="gk-chips" data-chips="${esc(name)}"${multi ? ' data-multi' : ''}>${items.map((o) => { const [id, label, ic] = Array.isArray(o) ? o : [o, o]; const on = multi ? (value || []).includes(id) : id === value; return `<button type="button" class="gk-chip" data-v="${esc(id)}" aria-pressed="${on}">${ic ? icon(ic) : ''}${esc(label)}</button>`; }).join('')}</div>`;
export const field = (label, control, hint = '') => `<label class="gk-field"><span>${label}</span>${control}${hint ? `<small class="gk-field__hint">${hint}</small>` : ''}</label>`;
export const input = ({ value = '', placeholder = '', type = 'text', a = '' } = {}) => `<input class="gk-input" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}"${attrs(a)}>`;
export const select = (opts, v = '', a = '') => `<select class="gk-input"${attrs(a)}>${opts.map((o) => { const [id, label] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(id)}" ${id === v ? 'selected' : ''}>${esc(label)}</option>`; }).join('')}</select>`;
/** Slider: range({ min, max, step, value, a }) — filled track, springy thumb (bindRanges keeps the fill in step). */
export const range = ({ min = 0, max = 100, step = 1, value = 50, a = '' } = {}) => `<input type="range" class="gk-range" min="${min}" max="${max}" step="${step}" value="${value}"${attrs(a)}>`;
/** Colour picker drawn as a round swatch. */
export const swatch = (value = '#5b4cf0', a = '') => `<input type="color" class="gk-swatch" value="${esc(value)}"${attrs(a)}>`;
export const searchbox = (placeholder = wordsFor('searchbox', { placeholder: 'Search…' }).placeholder) => `<label class="gk-searchbox">${icon('search')}<input class="gk-input" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></label>`;

/* ---------------- behaviours ---------------- */
/* Each binder wires an element once, but every call may add its own onChange,
   so a page can listen to a control that the app shell has already wired. */
const hook = (el, fn) => { const first = !el.__on; el.__on ||= []; if (fn && !el.__on.includes(fn)) el.__on.push(fn); return first; };
const fire = (el, ...args) => el.__on.forEach((fn) => fn(...args));
/** Segmented control: stretchy thumb follows the pressed button. onChange(name, value, button) */
export const bindSeg = (root, onChange) => $$(root.matches?.('.gk-seg') ? [root] : $$('.gk-seg', root)).forEach((s) => {
  if (!hook(s, onChange)) return;
  const th = s.querySelector('.gk-seg__thumb'); const cur = () => s.querySelector('[aria-pressed="true"]');
  M.indicator(th, cur(), { animate: false, radius: 'auto' }); M.trackIndicator(th, cur, { radius: 'auto' });
  s.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    s.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    M.pop(b); M.indicator(th, b, { radius: 'auto' }); fire(s, s.dataset.seg, b.dataset.v, b);
  });
});
/** Tabs: the underline stretches to the selected tab. onChange(name, value, button) */
export const bindTabs = (root, onChange) => $$(root.matches?.('.gk-tabs') ? [root] : $$('.gk-tabs[data-tabs]', root)).forEach((t) => {
  if (!hook(t, onChange)) return;
  const line = t.querySelector('.gk-tabs__line'); const cur = () => t.querySelector('[aria-selected="true"], [aria-current="page"]');
  M.indicator(line, cur(), { animate: false, radius: 2, line: true }); M.trackIndicator(line, cur, { radius: 2, line: true });
  t.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b || b.getAttribute('aria-selected') === 'true') return;
    t.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-selected', x === b));
    M.indicator(line, b, { radius: 2, line: true }); fire(t, t.dataset.tabs, b.dataset.v, b);
  });
});
export const bindChips = (root, onChange) => $$('.gk-chips[data-chips]', root).forEach((c) => {
  if (!hook(c, onChange)) return; const multi = c.hasAttribute('data-multi');
  c.addEventListener('click', (e) => {
    const b = e.target.closest('.gk-chip[data-v]'); if (!b) return;
    if (multi) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    else { if (b.getAttribute('aria-pressed') === 'true') return; c.querySelectorAll('.gk-chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    M.pop(b); fire(c, c.dataset.chips, multi ? $$('.gk-chip[aria-pressed="true"]', c).map((x) => x.dataset.v) : b.dataset.v, b);
  });
});
export const bindSwitches = (root, onChange) => $$(root.matches?.('.gk-switch') ? [root] : $$('.gk-switch', root)).forEach((b) => {
  if (!hook(b, onChange)) return; M.switchKnob(b, b.getAttribute('aria-checked') === 'true', false);
  b.addEventListener('click', () => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); M.switchKnob(b, on); fire(b, b, on); });
});
export const bindChecks = (root, onChange) => $$(root.matches?.('.gk-check') ? [root] : $$('.gk-check', root)).forEach((b) => {
  if (!hook(b, onChange)) return;
  b.addEventListener('click', (e) => { e.stopPropagation(); const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); M.pop(b); fire(b, b, on); });
});
/** Play meters, rings, steps and count-ups inside root. */
export const animateBits = (root) => {
  $$('.gk-meter > i', root).forEach((i, k) => M.meter(i, +i.dataset.f, 0.15 + k * 0.03));
  $$('.gk-ring__fg', root).forEach((c) => M.ring(c, +c.dataset.f));
  $$('.gk-steps', root).forEach((s) => M.steps(s, $$('li.gk-is-done', s).length, -1));
  M.countAll(root);
};
/** Sliders: keep the filled part of the track in step with the value; it fills up from zero when first shown. */
const rangeP = (r) => { const min = +r.min || 0, max = r.max === '' ? 100 : +r.max; return ((+r.value - min) / ((max - min) || 1)) * 100; };
export const bindRanges = (root) => $$(root.matches?.('.gk-range') ? [root] : $$('.gk-range', root)).forEach((r) => {
  if (r.__rng) return; r.__rng = true;
  const set = () => { M.g.killTweensOf(r); r.style.setProperty('--gk-p', rangeP(r) + '%'); };
  r.addEventListener('input', set);
  if (M.RM()) set(); else M.g.fromTo(r, { '--gk-p': '0%' }, { '--gk-p': rangeP(r) + '%', duration: 0.9, ease: 'expo.out' });
  r.__sync = set;
});
/** Colour swatches give a small pop when a colour is picked. */
export const bindSwatches = (root) => $$(root.matches?.('.gk-swatch') ? [root] : $$('.gk-swatch', root)).forEach((s) => {
  if (s.__swt) return; s.__swt = true;
  s.addEventListener('change', () => M.pop(s));
});

export { icon };
