/* Card expand: tap a card and it grows into its detail view. The card's surface swells from where the card
   sits to the size of the panel, while the page behind dims. Parts that both have — a photo, a name, a price,
   marked with the same data-expand="…" — fly from their spot on the card to their spot in the panel, and the
   rest of the panel's content rises in as the surface settles. Closing plays it the other way and the card
   is back in its place. The panel is a dialog: focus moves into it, Tab stays inside, Esc / the backdrop /
   any [data-close] closes it and focus goes back to the card. With reduced motion it simply appears and goes. */
import { g } from './core.js';
import { D, RM, $$ } from './util.js';

const MEDIA = /^(IMG|VIDEO|CANVAS|SVG|PICTURE)$/i;
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const INNER = 'a,button,input,select,textarea,label,summary,[role="button"],[contenteditable]';
/* Computed styles copied onto the flying copies, so they keep their look outside their own page section. */
const LOOK = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'color', 'textAlign', 'textTransform',
  'whiteSpace', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'borderTopLeftRadius',
  'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius', 'objectFit', 'objectPosition', 'paddingTop', 'paddingRight',
  'paddingBottom', 'paddingLeft', 'boxSizing', 'display', 'alignItems', 'justifyContent', 'gap', 'boxShadow', 'fill', 'stroke'];

/**
 * expand(cards, panel, options) → { open(card), close(), toggle(card), isOpen, card, panel, set(options), refresh(), destroy() }
 * cards: a selector, elements, or a function that returns them (asked again on every click).
 *
 *   <button class="bike"><img data-expand="photo" src="click.jpg" alt=""><b data-expand="name">Click 125</b></button>
 *   <div class="gk-expand" hidden aria-label="Bike details">
 *     <img data-expand="photo" alt=""><h3 data-expand="name"></h3>
 *     <p>…</p>
 *     <button data-close aria-label="Close">✕</button>
 *   </div>
 *   expand('.bike', '.gk-expand', { fill: (panel, card) => { … put this card's details in the panel … } })
 *
 * Options:
 *   fill(panel, card)   called just before it opens: put the card's details into the panel (one panel, many cards);
 *                       may return a promise, and it opens once that settles
 *   trigger: true       a click (or Enter / Space) on a card opens it; false = call open(card) yourself
 *   duration: 0.6       seconds to open; closing takes 0.8 of it
 *   ease: 'expo.out'    how the surface grows
 *   shared: true        parts with the same data-expand="…" in the card and the panel fly between them
 *   content: null       what rises in once it has opened (selector inside the panel); default the panel's children
 *   backdrop: true      dim the page behind; a click on it closes
 *   lock: true          the page behind does not scroll while it is open
 *   onOpen(card) · onClose(card)       when it starts to open / close
 *   onOpened(card) · onClosed(card)    when the animation has finished
 * Look: the panel gets .gk-expand (a centred sheet; full screen on phones). Backdrop: .gk-expand-backdrop.
 */
export const expand = (cards, panel, opts = {}) => {
  panel = $$(panel)[0];
  const none = { open() {}, close() {}, toggle() {}, isOpen: false, card: null, panel, destroy() {} };
  if (!panel) return none;
  const o = { fill: null, trigger: true, duration: 0.6, ease: 'expo.out', shared: true, content: null, backdrop: true, lock: true, ...opts };
  const sel = typeof cards === 'string' ? cards : null;
  const list = () => (sel ? $$(sel) : typeof cards === 'function' ? [...(cards() || [])] : $$(cards));

  const added = { cls: !panel.classList.contains('gk-expand'), role: !panel.hasAttribute('role'), modal: !panel.hasAttribute('aria-modal'), tab: !panel.hasAttribute('tabindex') };
  panel.classList.add('gk-expand');
  if (added.role) panel.setAttribute('role', 'dialog');
  if (added.modal) panel.setAttribute('aria-modal', 'true');
  if (added.tab) panel.tabIndex = -1;
  if (!panel.classList.contains('gk-is-open')) panel.hidden = true;

  /* cards that are not buttons or links become keyboard-reachable buttons */
  const marked = new Set();
  const prep = () => {
    if (!o.trigger) return;
    list().forEach((c) => {
      if (marked.has(c)) return;
      marked.add(c);
      c.setAttribute('aria-haspopup', 'dialog');
      c.setAttribute('aria-expanded', 'false');
      if (!c.matches('a[href],button') && !c.hasAttribute('tabindex')) { c.tabIndex = 0; c.dataset.gkExpandTab = ''; if (!c.hasAttribute('role')) { c.setAttribute('role', 'button'); c.dataset.gkExpandRole = ''; } }
    });
  };
  prep();

  let cur = null, phase = 'closed', tl = null, back = null, fly = null, before = null, lockState = null;

  const lock = () => {
    if (!o.lock || lockState) return;
    const de = document.documentElement, sw = innerWidth - de.clientWidth;
    lockState = { o: de.style.overflow, p: de.style.paddingRight };
    de.style.overflow = 'hidden';
    if (sw > 0) de.style.paddingRight = `calc(${getComputedStyle(de).paddingRight} + ${sw}px)`;
  };
  const unlock = () => {
    if (!lockState) return;
    const de = document.documentElement;
    de.style.overflow = lockState.o; de.style.paddingRight = lockState.p; lockState = null;
  };
  const backdrop = () => {
    if (!o.backdrop) return null;
    if (!back) { back = document.createElement('div'); back.className = 'gk-expand-backdrop'; back.setAttribute('aria-hidden', 'true'); back.addEventListener('click', () => close()); }
    if (!back.isConnected) panel.before(back);
    return back;
  };
  const layer = () => { if (!fly) { fly = document.createElement('div'); fly.className = 'gk-expand-fly'; fly.setAttribute('aria-hidden', 'true'); } document.body.append(fly); return fly; };

  /* a copy of an element, drawn over the page at its spot on screen */
  const ghost = (el, r) => {
    const cs = getComputedStyle(el), c = el.cloneNode(true);
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    LOOK.forEach((k) => { c.style[k] = cs[k]; });
    if (cs.display === 'inline') c.style.display = 'inline-block';
    Object.assign(c.style, { position: 'absolute', margin: '0', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, maxWidth: 'none', maxHeight: 'none', transform: 'none', opacity: '1', visibility: 'visible' });
    if (MEDIA.test(el.tagName) && cs.objectFit === 'fill') c.style.objectFit = 'cover';
    layer().append(c);
    return c;
  };
  const isBox = (el) => MEDIA.test(el.tagName) || el.hasAttribute('data-expand-box') || getComputedStyle(el).backgroundImage !== 'none';
  const pairs = (card) => {
    if (!o.shared) return [];
    return $$('[data-expand]', panel).map((to) => {
      const from = $$('[data-expand]', card).find((f) => f.dataset.expand === to.dataset.expand);
      return from && from.getClientRects().length && to.getClientRects().length ? { from, to, F: from.getBoundingClientRect(), T: to.getBoundingClientRect() } : null;
    }).filter(Boolean);
  };
  const kids = () => (o.content ? $$(o.content, panel) : [...panel.children]).filter((k) => !k.classList.contains('gk-expand-fly'));
  const radius = (el) => getComputedStyle(el).borderTopLeftRadius;

  /* fly every shared part between card and panel (rects measured by pairs() before anything moved); `toPanel` says which way */
  const flyParts = (t, list, toPanel, at, dur, ease) => {
    list.forEach(({ from, to, F, T: P }) => {
      const src = toPanel ? from : to, dst = toPanel ? to : from;
      const S = toPanel ? F : P, T = toPanel ? P : F;
      src.style.visibility = 'hidden'; dst.style.visibility = 'hidden';
      if (isBox(to)) {
        const c = ghost(to, S);
        g.set(c, { borderRadius: radius(src) });
        t.to(c, { left: T.left, top: T.top, width: T.width, height: T.height, borderRadius: radius(dst), duration: dur, ease }, at);
      } else {
        const fs = parseFloat(getComputedStyle(src).fontSize) || S.height, ft = parseFloat(getComputedStyle(dst).fontSize) || T.height;
        const k = ft / fs || 1;
        const a = ghost(src, S), b = ghost(dst, T);
        g.set([a, b], { transformOrigin: '0 0' });
        g.set(b, { x: S.left - T.left, y: S.top - T.top, scale: 1 / k, opacity: 0 });
        t.to(a, { x: T.left - S.left, y: T.top - S.top, scale: k, duration: dur, ease }, at)
          .to(a, { opacity: 0, duration: dur * 0.45, ease: 'power1.out' }, at)
          .to(b, { x: 0, y: 0, scale: 1, duration: dur, ease }, at)
          .to(b, { opacity: 1, duration: dur * 0.45, ease: 'power1.in' }, at);
      }
    });
  };
  const box = (r) => ({ left: r.left, top: r.top, width: r.width, height: r.height });
  const FREE = { position: 'fixed', boxSizing: 'border-box', right: 'auto', bottom: 'auto', margin: 0, maxWidth: 'none', maxHeight: 'none', minWidth: 0, minHeight: 0, transform: 'none', overflow: 'hidden' };
  let own = '';   // the panel's own inline style, put back after each animation
  const tidy = (list) => {
    list.forEach(({ from, to }) => { from.style.visibility = ''; to.style.visibility = ''; });
    fly?.replaceChildren(); fly?.remove();
  };

  /* ---- keyboard while open ---- */
  const onKey = (e) => {
    if (phase === 'closed' || phase === 'closing') return;
    if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = $$(FOCUSABLE, panel).filter((x) => x.getClientRects().length);
    if (!f.length) { e.preventDefault(); panel.focus({ preventScroll: true }); return; }
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const onPanelClick = (e) => { if (e.target.closest('[data-close]') && panel.contains(e.target.closest('[data-close]'))) close(); };
  panel.addEventListener('click', onPanelClick);

  /* snap whatever is playing to its end */
  const finish = () => { const t = tl; if (t) { tl = null; t.progress(1); t.kill(); } };

  let waiting = null;   // the card whose fill() promise is still running
  function open(card) {
    card = $$(card)[0];
    if (!card) return null;
    waiting = null;
    if (phase === 'opening' || phase === 'open') { if (card === cur) return tl; finish(); if (phase === 'open') { close(); finish(); } }
    else if (phase === 'closing') finish();
    const r = o.fill?.(panel, card);
    if (r && typeof r.then === 'function') {   // fill() may return a promise (e.g. Vue's nextTick): open once it settles
      waiting = card;
      const go = () => { if (waiting === card) { waiting = null; play(card); } };
      r.then(go, go);
      return null;
    }
    return play(card);
  }

  function play(card) {
    cur = card; phase = 'opening';
    before = document.activeElement;
    o.onOpen?.(card);
    card.setAttribute('aria-expanded', 'true');
    lock();
    const bd = backdrop();
    panel.hidden = false; panel.classList.add('gk-is-open'); panel.scrollTop = 0;
    own = panel.style.cssText;

    const done = () => {
      phase = 'open'; tl = null;
      panel.style.cssText = own;
      card.classList.add('gk-expand-src');
      g.set(card, { clearProps: 'opacity' });
      if (!panel.contains(document.activeElement)) (panel.querySelector('[autofocus]') || panel).focus({ preventScroll: true });
      o.onOpened?.(card);
    };
    document.addEventListener('keydown', onKey);

    if (RM()) { if (bd) g.set(bd, { opacity: 1 }); done(); return null; }

    const P = panel.getBoundingClientRect(), C = card.getBoundingClientRect();
    const pr = radius(panel), shadow = getComputedStyle(panel).boxShadow;
    const list = pairs(card), content = kids();
    const d = o.duration, t = g.timeline({ onComplete: () => { tidy(list); if (content.length) g.set(content, { clearProps: 'opacity,transform' }); done(); } });
    tl = t;
    g.set(panel, { ...FREE, ...box(C), borderRadius: radius(card), opacity: 0, boxShadow: 'none' });
    if (content.length) g.set(content, { opacity: 0 });
    if (bd) t.fromTo(bd, { opacity: 0 }, { opacity: 1, duration: d * 0.6, ease: 'power1.out' }, 0);
    t.to(card, { opacity: 0, duration: d * 0.22, ease: 'power1.out' }, 0)
      .to(panel, { opacity: 1, duration: d * 0.22, ease: 'power1.out' }, 0)
      .to(panel, { ...box(P), borderRadius: pr, duration: d, ease: o.ease }, 0)
      .set(panel, { boxShadow: shadow }, d * 0.3);
    if (content.length) t.fromTo(content, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: d * 0.6, stagger: Math.min(0.05, d * 0.3 / Math.max(content.length, 1)), ease: 'power3.out' }, d * 0.38);
    flyParts(t, list, true, 0, d, o.ease);
    return t;
  }

  function close() {
    waiting = null;
    if (phase === 'closed' || phase === 'closing') return tl;
    if (phase === 'opening') finish();
    const card = cur; phase = 'closing';
    own = panel.style.cssText;
    o.onClose?.(card);
    card.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey);
    const bd = back?.isConnected ? back : null;
    const done = () => {
      phase = 'closed'; tl = null; cur = null;
      panel.hidden = true; panel.classList.remove('gk-is-open');
      panel.style.cssText = own;
      const k = kids(); if (k.length) g.set(k, { clearProps: 'opacity,transform' });
      card.classList.remove('gk-expand-src'); g.set(card, { clearProps: 'opacity' });
      bd?.remove(); unlock();
      const back2 = card.isConnected ? card : before;
      if (panel.contains(document.activeElement) || document.activeElement === document.body) back2?.focus?.({ preventScroll: true });
      o.onClosed?.(card);
    };
    if (RM() || !card.isConnected || !card.getClientRects().length) { done(); return null; }

    const P = panel.getBoundingClientRect();
    card.classList.remove('gk-expand-src');
    g.set(card, { opacity: 0 });
    const C = card.getBoundingClientRect();
    const list = pairs(card), content = kids();
    const d = o.duration * 0.8, t = g.timeline({ onComplete: () => { tidy(list); done(); } });
    tl = t;
    g.set(panel, { ...FREE, ...box(P) });
    if (content.length) t.to(content, { opacity: 0, y: 8, duration: Math.min(0.14, d * 0.3), ease: 'power1.in' }, 0);
    t.set(panel, { boxShadow: 'none' }, d * 0.6)
      .to(panel, { ...box(C), borderRadius: radius(card), duration: d, ease: 'power3.inOut' }, 0.04)
      .to(panel, { opacity: 0, duration: d * 0.25, ease: 'power1.in' }, 0.04 + d * 0.75)
      .to(card, { opacity: 1, duration: d * 0.25, ease: 'power1.out' }, 0.04 + d * 0.75);
    if (bd) t.to(bd, { opacity: 0, duration: d * 0.7, ease: 'power1.in' }, 0.04 + d * 0.3);
    flyParts(t, list, false, 0.04, d, 'power3.inOut');
    return t;
  }

  /* ---- cards open on click / Enter / Space ---- */
  const cardOf = (e) => {
    if (!o.trigger) return null;
    const c = [...list()].find((x) => x.contains(e.target));
    if (!c) return null;
    const inner = e.target.closest(INNER);
    return inner && inner !== c && c.contains(inner) ? null : c;
  };
  const onClick = (e) => {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const c = cardOf(e); if (!c) return;
    e.preventDefault(); prep(); open(c);
  };
  const onCardKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const c = cardOf(e); if (!c || e.target !== c || !c.hasAttribute('data-gk-expand-tab')) return;
    e.preventDefault(); open(c);
  };
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onCardKey);

  return {
    open, close,
    toggle: (card) => (phase === 'open' || phase === 'opening' ? close() : open(card)),
    get isOpen() { return phase === 'open' || phase === 'opening'; },
    get card() { return cur; },
    panel,
    /** Change options while it is in use (they apply from the next open / close). */
    set: (next) => { Object.assign(o, next); prep(); },
    /** Look for new cards (when cards were given as a selector, new ones are found on their own when clicked). */
    refresh: prep,
    destroy() {
      if (phase !== 'closed') { finish(); const was = o.duration; o.duration = 0; close(); finish(); o.duration = was; }
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onCardKey);
      document.removeEventListener('keydown', onKey);
      panel.removeEventListener('click', onPanelClick);
      back?.remove(); fly?.remove(); unlock();
      if (added.cls) panel.classList.remove('gk-expand');
      if (added.role) panel.removeAttribute('role');
      if (added.modal) panel.removeAttribute('aria-modal');
      if (added.tab) panel.removeAttribute('tabindex');
      marked.forEach((c) => {
        c.removeAttribute('aria-haspopup'); c.removeAttribute('aria-expanded');
        if ('gkExpandTab' in c.dataset) { c.removeAttribute('tabindex'); delete c.dataset.gkExpandTab; }
        if ('gkExpandRole' in c.dataset) { c.removeAttribute('role'); delete c.dataset.gkExpandRole; }
      });
    },
  };
};
