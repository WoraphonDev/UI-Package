/* Search that opens out of its own icon. A round magnifier button stretches into a field with a
   little overshoot, the magnifier swings like it is looking around, the placeholder types itself
   in and a close × draws its two strokes. Closing runs it backwards and the lens gives a nod.
   Escape clears, then closes; clicking away from an empty field closes it. */
import { g } from './core.js';
import { RM, $$, esc } from './util.js';

const GLASS = `<svg class="gk-xs__ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><g class="gk-xs__glass"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/></g></svg>`;
const CROSS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="gk-xs__x" d="M7 7l10 10" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path class="gk-xs__x" d="M17 7 7 17" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
const LENS = '10.5 10.5';

let uid = 0;
/**
 * searchField({ placeholder: 'Search…', label: 'Search', name: 'q', look: 'outline'|'quiet', size: 'md'|'sm' }) → HTML
 * The markup expandSearch() opens and closes: a <form role="search"> with the icon button, the field and a close button.
 */
export const searchField = ({ placeholder = 'Search…', label = 'Search', name = 'q', look = 'outline', size = 'md' } = {}) => {
  const id = `gk-xs-${++uid}`;
  const cls = ['gk-xs', look === 'quiet' ? 'gk-xs--quiet' : '', size === 'sm' ? 'gk-xs--sm' : ''].filter(Boolean).join(' ');
  return `<form class="${cls}" role="search" data-placeholder="${esc(placeholder)}"><button type="button" class="gk-xs__btn" aria-label="${esc(label)}" aria-expanded="false" aria-controls="${id}">${GLASS}</button><input class="gk-xs__input" id="${id}" type="search" name="${esc(name)}" aria-label="${esc(label)}" autocomplete="off" spellcheck="false" enterkeyhint="search" tabindex="-1"><button type="button" class="gk-xs__close" aria-label="Close search" tabindex="-1">${CROSS}</button></form>`;
};

const editable = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/**
 * const s = expandSearch(el, { width: 260, placeholder, typing: true, autoClose: true, key: '/', onOpen, onClose, onInput, onSearch })
 * el: a .gk-xs form from searchField(), or any box (one is built inside it).
 * width: open width in px, or any CSS width such as '100%'.
 * typing: the placeholder types itself in. autoClose: close when focus leaves an empty field.
 * key: a key that opens it from anywhere on the page (not while typing in another field). It listens on
 *   document and stops the key there, so it wins over a shortcut for the same key on window.
 * onInput(value) runs on every keystroke, onSearch(value) on Enter or a click on the magnifier.
 * Returns { el, input, opts, isOpen, open(), close(), toggle(), clear(), destroy() }.
 */
export const expandSearch = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let box = el.matches('.gk-xs') ? el : el.querySelector('.gk-xs');
  if (!box) { el.insertAdjacentHTML('beforeend', searchField(opts)); box = el.lastElementChild; }
  if (box.__xs) { Object.assign(box.__xs.opts, opts); return box.__xs; }
  const o = { width: 260, placeholder: box.dataset.placeholder || 'Search…', typing: true, autoClose: true, key: '', ...opts };

  const btn = box.querySelector('.gk-xs__btn'), input = box.querySelector('.gk-xs__input'), shut = box.querySelector('.gk-xs__close');
  const glass = box.querySelector('.gk-xs__glass'), xs = [...box.querySelectorAll('.gk-xs__x')];
  let isOpen = false, tl = null, typer = null, w0 = 0;
  const target = () => (typeof o.width === 'number' ? `${o.width}px` : o.width);
  const stop = () => { tl?.kill(); typer?.kill(); tl = typer = null; };

  const typeIn = () => {
    const ph = o.placeholder;
    if (!o.typing || RM()) { input.placeholder = ph; return; }
    const p = { n: 0 }; input.placeholder = '';
    typer = g.to(p, { n: ph.length, duration: Math.min(1, ph.length * 0.045), ease: 'none', delay: 0.2, onUpdate: () => { input.placeholder = ph.slice(0, Math.round(p.n)); } });
  };

  const api = {
    el: box, input, opts: o,
    get isOpen() { return isOpen; },
    /** Stretch into a field and put the cursor in it. */
    open() {
      if (isOpen) { input.focus(); return g.timeline(); }
      stop(); isOpen = true;
      if (!box.classList.contains('gk-is-closing')) w0 = box.offsetWidth;
      box.classList.remove('gk-is-closing'); box.classList.add('gk-is-open');
      btn.setAttribute('aria-expanded', 'true'); input.tabIndex = 0; shut.tabIndex = 0;
      input.focus({ preventScroll: true });        // straight away, so phones show the keyboard
      typeIn(); o.onOpen?.(api);
      if (RM()) { g.set(box, { width: target() }); g.set(xs, { attr: { 'stroke-dashoffset': 0 } }); return g.timeline(); }
      tl = g.timeline()
        .to(box, { scale: 0.94, duration: 0.09, ease: 'power2.out' })
        .to(box, { width: target(), scale: 1, duration: 0.6, ease: 'back.out(1.5)' })
        .to(glass, { keyframes: { rotation: [0, -30, 14, -5, 0] }, svgOrigin: LENS, duration: 0.8, ease: 'power1.inOut' }, 0.05)
        .fromTo(input, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out', clearProps: 'opacity,transform' }, 0.2)
        .to(xs, { attr: { 'stroke-dashoffset': 0 }, duration: 0.24, stagger: 0.09, ease: 'power2.out' }, 0.38);
      return tl;
    },
    /** Shrink back to the round button. */
    close() {
      if (!isOpen) return g.timeline();
      stop(); isOpen = false;
      const hadFocus = box.contains(document.activeElement);
      btn.setAttribute('aria-expanded', 'false'); input.tabIndex = -1; shut.tabIndex = -1;
      box.classList.add('gk-is-closing');
      const end = () => {
        box.classList.remove('gk-is-open', 'gk-is-closing'); input.placeholder = '';
        g.set(box, { clearProps: 'width,transform' }); g.set(input, { clearProps: 'opacity,transform' });
        if (hadFocus && !isOpen) btn.focus({ preventScroll: true });
        o.onClose?.(api);
      };
      if (RM()) { g.set(xs, { attr: { 'stroke-dashoffset': 1 } }); end(); return g.timeline(); }
      tl = g.timeline({ onComplete: end })
        .to(xs, { attr: { 'stroke-dashoffset': 1 }, duration: 0.16, stagger: 0.05, ease: 'power2.in' })
        .to(input, { opacity: 0, x: -8, duration: 0.18, ease: 'power2.in' }, 0)
        .to(box, { width: w0, duration: 0.45, ease: 'power3.inOut' }, 0.08)
        .to(glass, { keyframes: { scale: [1, 0.78, 1.1, 1] }, svgOrigin: LENS, duration: 0.45, ease: 'power2.out' }, 0.38);
      return tl;
    },
    toggle() { return isOpen ? api.close() : api.open(); },
    /** Empty the field (the text slides away) and tell onInput. */
    clear() {
      if (!input.value) return api;
      const done = () => { input.value = ''; o.onInput?.('', api); };
      if (RM()) done(); else g.to(input, { opacity: 0, x: 10, duration: 0.15, ease: 'power2.in', onComplete: () => { done(); g.fromTo(input, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.2, clearProps: 'opacity,transform' }); } });
      return api;
    },
    destroy() { stop(); ac.abort(); delete box.__xs; },
  };

  const search = () => {
    o.onSearch?.(input.value, api);
    if (!RM()) g.fromTo(glass, { scale: 1 }, { keyframes: { scale: [1, 1.25, 1] }, svgOrigin: LENS, duration: 0.35, ease: 'power2.out' });
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  btn.addEventListener('click', () => { if (!isOpen) api.open(); else if (input.value.trim()) search(); else api.close(); }, on);
  shut.addEventListener('click', () => { if (input.value) { input.value = ''; o.onInput?.('', api); } api.close(); }, on);
  box.addEventListener('submit', (e) => { e.preventDefault(); search(); }, on);
  input.addEventListener('input', () => o.onInput?.(input.value, api), on);
  box.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    e.preventDefault(); e.stopPropagation();
    if (input.value) api.clear(); else api.close();
  }, on);
  box.addEventListener('focusout', (e) => {
    if (o.autoClose && isOpen && !input.value && !box.contains(e.relatedTarget)) api.close();
  }, on);
  document.addEventListener('keydown', (e) => {
    if (!o.key || e.key !== o.key || e.metaKey || e.ctrlKey || e.altKey || editable(e.target) || !box.isConnected) return;
    e.preventDefault(); e.stopPropagation();   // the key is ours: don't let a page-wide shortcut on window take it too
    api.open();
  }, on);

  box.__xs = api;
  return api;
};
