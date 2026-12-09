/* Mention input: a text box where typing @ opens a list of people right under the spot you are typing. The list
   pops out of the caret, keeps narrowing as you type more of the name, and the arrow keys move a soft highlight
   through it. Enter, Tab or a click puts "@Pim Wong " into the text; the name then sits on a tinted pill that
   glows once as it lands, and it stays tinted wherever it is in the text. Esc closes the list. people can be a
   list or a function (query) → list (or a promise of one), so it can ask your server. onChange gets the text and
   who is mentioned in it. It is a real <textarea> (role="combobox" with a listbox), so it works with screen
   readers, autofill and spell check. With reduced motion the list just appears. */
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc, av } from './core.js';
import { clamp, uid, takeOver, own } from './util.js';

const WORDS = localized('mentionInput', { none: 'No one found', label: 'Message' });

/**
 * const m = mentionInput(el, {
 *   people: [{ id, name, sub, tone, ini }],   // or (query) => list | Promise<list>
 *   value: '',
 *   placeholder: 'Write a comment… type @ to mention',
 *   label: 'Comment',          // the box's name for screen readers
 *   rows: 3,                   // starting height in lines (it grows to maxRows)
 *   maxRows: 8,
 *   trigger: '@',
 *   max: 6,                    // most names in the list
 *   onChange(text, mentions), onMention(person), onSubmit(text, mentions) (⌘ / Ctrl + Enter),
 *   words: { none, label },
 * })
 * m.value · m.mentions · m.set(text) · m.insert(person) · m.focus() · m.close() · m.setPeople(list) (or m.setItems(list)) · m.el · m.destroy()
 */
export const mentionInput = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { people: [], value: '', placeholder: '', label: '', rows: 3, maxRows: 8, trigger: '@', max: 6, onChange: null, onMention: null, onSubmit: null, words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const id = uid('gk-mention-');
  el.innerHTML = `<div class="gk-mention"><div class="gk-mention__box"><div class="gk-mention__back" aria-hidden="true"></div>`
    + `<textarea class="gk-input gk-mention__input" rows="${+o.rows || 1}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}" aria-label="${esc(o.label || W.label)}" placeholder="${esc(o.placeholder)}"></textarea></div>`
    + `<ul class="gk-mention__list" id="${id}" role="listbox" aria-label="${esc(o.label || W.label)}" hidden></ul></div>`;
  const root = el.firstElementChild, back = root.querySelector('.gk-mention__back'), ta = root.querySelector('textarea'), list = root.querySelector('ul');
  ta.value = String(o.value ?? '');

  let known = new Map();            // name → person, everyone we have seen
  let items = [], active = 0, q = null, ask = 0, dead = false, landed = '';
  const remember = (ps) => ps.forEach((p) => p?.name && known.set(p.name, p));
  if (Array.isArray(o.people)) remember(o.people);

  const T = o.trigger;
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mentioned = () => {
    const names = [...known.keys()].sort((a, b) => b.length - a.length);
    const out = [], seen = new Set();
    if (!names.length) return out;
    const re = new RegExp(`(^|\\s)${reEsc(T)}(${names.map(reEsc).join('|')})(?=$|[\\s.,!?;:)'"])`, 'g');
    for (const m of ta.value.matchAll(re)) if (!seen.has(m[2])) { seen.add(m[2]); out.push(known.get(m[2])); }
    return out;
  };
  /* the tinted pills: the same text behind the textarea, with marks */
  const paintBack = () => {
    const names = [...known.keys()].sort((a, b) => b.length - a.length);
    let html = esc(ta.value);
    if (names.length) {
      const re = new RegExp(`(^|\\s)${reEsc(esc(T))}(${names.map((n) => reEsc(esc(n))).join('|')})(?=$|[\\s.,!?;:)'"]|&#39;|&quot;)`, 'g');
      html = html.replace(re, (all, pre, name) => `${pre}<mark class="gk-mention__tag" data-name="${name}">${esc(T)}${name}</mark>`);
    }
    back.innerHTML = html + '\n';
    back.scrollTop = ta.scrollTop;
    if (landed) {
      const mk = [...back.querySelectorAll('mark')].find((x) => x.dataset.name === esc(landed));
      landed = '';
      if (mk && !RM()) g.fromTo(mk, { boxShadow: '0 0 0 6px var(--gk-accent-soft)' }, { boxShadow: '0 0 0 0px var(--gk-accent-soft)', duration: 0.7, ease: 'power2.out', clearProps: 'boxShadow' });
    }
  };
  const grow = () => {
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 20, pad = ta.offsetHeight - ta.clientHeight + parseFloat(getComputedStyle(ta).paddingTop) + parseFloat(getComputedStyle(ta).paddingBottom);
    ta.style.height = 'auto';
    const max = lh * (+o.maxRows || 8) + pad;
    ta.style.height = Math.min(ta.scrollHeight + (ta.offsetHeight - ta.clientHeight), max) + 'px';
    ta.style.overflowY = ta.scrollHeight + (ta.offsetHeight - ta.clientHeight) > max ? 'auto' : 'hidden';
  };

  /* where the caret is, in px inside the box (a marker in the back copy) */
  const caretXY = (at) => {
    back.innerHTML = esc(ta.value.slice(0, at)) + '<span class="gk-mention__caret">​</span>' + esc(ta.value.slice(at)) + '\n';
    back.scrollTop = ta.scrollTop;
    const mk = back.querySelector('.gk-mention__caret'), b = root.querySelector('.gk-mention__box').getBoundingClientRect(), r = mk.getBoundingClientRect();
    const xy = { x: r.left - b.left, y: r.bottom - b.top };
    paintBack();
    return xy;
  };
  const queryAt = () => {
    const at = ta.selectionStart;
    if (at !== ta.selectionEnd) return null;
    const before = ta.value.slice(0, at);
    const i = before.lastIndexOf(T);
    if (i < 0 || (i > 0 && !/\s/.test(before[i - 1]))) return null;
    const qq = before.slice(i + T.length);
    if (qq.length > 30 || /\n/.test(qq) || /\s\s/.test(qq) || qq.split(' ').length > 3) return null;
    return { start: i, text: qq };
  };

  const close = () => {
    if (list.hidden) return;
    q = null; items = [];
    list.hidden = true; list.innerHTML = '';
    ta.setAttribute('aria-expanded', 'false'); ta.removeAttribute('aria-activedescendant');
  };
  const mark = () => {
    [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    const cur = list.children[active];
    if (cur && cur.id) { ta.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView?.({ block: 'nearest' }); }
  };
  const draw = (found, fresh) => {
    items = found.slice(0, +o.max || 6);
    active = Math.min(active, Math.max(0, items.length - 1));
    list.innerHTML = items.length
      ? items.map((p, i) => `<li role="option" id="${id}-${i}" aria-selected="${i === active}" class="gk-mention__item">${av({ name: p.name, ini: p.ini, tone: p.tone || 'indigo' }, 'sm')}<span><b>${esc(p.name)}</b>${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</span></li>`).join('')
      : `<li class="gk-mention__none" role="option" aria-disabled="true" aria-selected="false">${esc(W.none)}</li>`;
    const opening = list.hidden;
    list.hidden = false; ta.setAttribute('aria-expanded', 'true');
    mark();
    if (opening || fresh) {
      const { x, y } = caretXY(q.start);
      const w = list.offsetWidth, boxW = root.offsetWidth;
      list.style.left = clamp(x - 14, 0, boxW - w) + 'px';
      list.style.top = y + 6 + 'px';
      if (!RM()) {
        g.fromTo(list, { opacity: 0, scale: 0.92, y: -6, transformOrigin: `${Math.max(12, x - parseFloat(list.style.left))}px 0px` }, { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
        g.fromTo(list.children, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.03, delay: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
    }
  };
  const look = async () => {
    const hit = queryAt();
    if (!hit) { close(); return; }
    const fresh = !q || q.start !== hit.start;
    q = hit;
    if (fresh) active = 0;
    const n = ++ask;
    let found;
    if (typeof o.people === 'function') {
      try { found = await o.people(hit.text); } catch { found = []; }
      if (n !== ask || dead || !q) return;
      found = Array.isArray(found) ? found : [];
      remember(found);
    } else {
      const s = hit.text.toLowerCase();
      found = (o.people || []).filter((p) => p.name.toLowerCase().includes(s) || (p.sub || '').toLowerCase().includes(s))
        .sort((a, b) => (b.name.toLowerCase().startsWith(s) ? 1 : 0) - (a.name.toLowerCase().startsWith(s) ? 1 : 0));
    }
    draw(found, fresh);
  };

  const changed = () => o.onChange?.(ta.value, mentioned());
  const insert = (p) => {
    if (!p) return api;
    remember([p]);
    const hit = q || { start: ta.selectionStart, text: '' };
    const before = ta.value.slice(0, hit.start), after = ta.value.slice(hit.start + T.length + hit.text.length);
    const pad = hit === q ? '' : (before && !/\s$/.test(before) ? ' ' : '');
    const put = `${pad}${T}${p.name} `;
    ta.value = before + put + after.replace(/^ /, '');
    const at = (before + put).length;
    ta.setSelectionRange(at, at);
    close();
    landed = p.name;
    paintBack(); grow();
    o.onMention?.(p);
    changed();
    ta.focus();
    return api;
  };

  const key = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && o.onSubmit) { e.preventDefault(); o.onSubmit(ta.value, mentioned()); return; }
    if (list.hidden || !items.length) { if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); close(); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      mark();
    } else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); insert(items[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  };
  const input = () => { paintBack(); grow(); look(); changed(); };
  const sync = () => { back.scrollTop = ta.scrollTop; };
  const pick = (e) => {
    const li = e.target.closest('li[role="option"]:not([aria-disabled])');
    if (!li) return;
    e.preventDefault();
    insert(items[[...list.children].indexOf(li)]);
  };
  const hover = (e) => {
    const li = e.target.closest('li[role="option"]:not([aria-disabled])');
    if (!li) return;
    const i = [...list.children].indexOf(li);
    if (i !== active) { active = i; mark(); }
  };
  const blur = () => setTimeout(() => { if (!dead && document.activeElement !== ta) close(); }, 0);
  ta.addEventListener('input', input);
  ta.addEventListener('keydown', key);
  ta.addEventListener('scroll', sync);
  ta.addEventListener('click', look);
  ta.addEventListener('blur', blur);
  list.addEventListener('pointerdown', pick);
  list.addEventListener('pointermove', hover);
  paintBack();
  requestAnimationFrame(() => { if (!dead) grow(); });

  const api = {
    el: root,
    get value() { return ta.value; },
    get mentions() { return mentioned(); },
    set(text) { ta.value = String(text ?? ''); close(); paintBack(); grow(); return api; },
    setPeople(ps) { o.people = ps; if (Array.isArray(ps)) remember(ps); paintBack(); return api; },
    setItems: (ps) => api.setPeople(ps),
    insert, close,
    focus() { ta.focus(); return api; },
    destroy() { dead = true; g.killTweensOf([list, ...list.children]); el.innerHTML = ''; },
  };
  return own(el, api);
};
