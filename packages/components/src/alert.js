/* Alert / banner: a message in the page (not a pop-up) — saved, couldn't save, a warning, a notice
   across the top of the app. It grows open when it first shows while its icon pops in. update()
   changes it in place: the colours cross-fade, the icon spins out and the new one pops in, the old
   text slides up and away while the new text slides in, and the height follows. close() folds it
   away smoothly and empties the element; show() grows it back. shake() nudges it to say "look here".
   With reduced motion it changes at once. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { takeOver, own } from './util.js';

const WORDS = localized('alert', { close: 'Close' });
const TONES = ['info', 'good', 'warn', 'bad'];
const LOOKS = ['soft', 'outline', 'solid', 'banner'];
const ICONS = { info: 'info', good: 'check', warn: 'alert', bad: 'close' };

/**
 * const a = alert(el, {
 *   tone: 'info' | 'good' | 'warn' | 'bad',
 *   title: 'Saved',
 *   body: 'Your changes are live.',   // HTML (trusted), or a Node to put in (kept as it is across update())
 *   icon: 'check',            // default per tone (info · check · alert · close); false for none
 *   look: 'soft' | 'outline' | 'solid' | 'banner',   // banner: a full-width bar
 *   dismissible: false,       // a close button (and Esc while focus is inside)
 *   actions: [{ label: 'Try again', primary: true, run: (a, button) => … }],
 *          // run may return a Promise: the button waits (disabled) until it settles
 *   open: true,               // false: starts closed, show() it later
 *   words: { close },
 *   onClose(a),
 * })
 * a.update({ tone, title, body, icon, actions }) · a.close() → Promise · a.show() → Promise
 * a.shake() · a.open · a.tone · a.el · a.destroy()
 * Screen readers: role="status" for info / good, role="alert" for warn / bad.
 */
export const alert = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { tone: 'info', title: '', body: '', icon: null, look: 'soft', dismissible: false, actions: null, open: true, words: null, onClose: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const look = LOOKS.includes(o.look) ? o.look : 'soft';
  const s = { tone: TONES.includes(o.tone) ? o.tone : 'info', title: o.title ?? '', body: o.body ?? '', icon: o.icon, actions: o.actions || [] };
  let open = false, closing = false, tl = null;

  el.innerHTML = '';
  const root = document.createElement('div');
  root.className = `gk-al gk-al--${look}`;
  root.innerHTML = '<div class="gk-al__box"><span class="gk-al__ic" aria-hidden="true"></span>'
    + '<div class="gk-al__txt" aria-atomic="true"><strong class="gk-al__title"></strong><div class="gk-al__body"></div></div>'
    + '<div class="gk-al__acts"></div>'
    + `${o.dismissible ? `<button type="button" class="gk-al__x" aria-label="${esc(W.close)}">${icon('close')}</button>` : ''}</div>`;
  const box = root.firstElementChild, ic = box.querySelector('.gk-al__ic'), txt = box.querySelector('.gk-al__txt'),
    title = txt.firstElementChild, body = txt.lastElementChild, acts = box.querySelector('.gk-al__acts'), xb = box.querySelector('.gk-al__x');

  /* ---------- painting ---------- */
  const iconName = () => (s.icon === false ? null : s.icon || ICONS[s.tone]);
  const paintTone = () => {
    TONES.forEach((t) => root.classList.toggle(`gk-al--${t}`, t === s.tone));
    root.classList.toggle('gk-al--still', RM());   // no colour cross-fade with reduced motion
    const loud = s.tone === 'warn' || s.tone === 'bad';
    txt.setAttribute('role', loud ? 'alert' : 'status');
    txt.setAttribute('aria-live', loud ? 'assertive' : 'polite');
  };
  const paintIcon = () => {
    const n = iconName();
    if ((ic.dataset.i || '') === (n || '')) return;
    ic.dataset.i = n || ''; ic.innerHTML = n ? icon(n) : ''; ic.hidden = !n;
    root.classList.toggle('gk-al--noicon', !n);
  };
  const paintText = () => {
    title.textContent = s.title; title.hidden = !s.title;
    if (s.body?.nodeType) { if (body.childNodes.length !== 1 || body.firstChild !== s.body) body.replaceChildren(s.body); }
    else body.innerHTML = s.body;
    body.hidden = !s.body;
  };
  const paintActs = () => {
    acts.innerHTML = s.actions.map((a, i) => `<button type="button" class="gk-btn gk-btn--sm gk-al__act${a.primary ? ' gk-al__act--primary' : ''}" data-i="${i}">${esc(a.label)}</button>`).join('');
    acts.hidden = !s.actions.length;
  };
  paintTone(); paintIcon(); paintText(); paintActs();

  /* ---------- motion ---------- */
  /** Finish what is still running (an update or the first grow) before the next change. */
  const settle = () => { if (tl && !closing) { const t = tl; t.progress(1); if (tl === t) tl = null; } };
  const tidy = () => { root.classList.remove('gk-is-moving'); g.set([root, box, ic, txt], { clearProps: 'height,opacity,transform' }); };

  const show = () => {
    if (open && !closing) return Promise.resolve();
    const fresh = !root.isConnected;
    tl?.kill(); tl = null;
    if (fresh) el.replaceChildren(root);
    open = true; closing = false;
    paintTone();
    if (RM()) { tidy(); return Promise.resolve(); }
    const h0 = fresh ? 0 : root.offsetHeight;
    root.classList.add('gk-is-moving');
    return new Promise((resolve) => {
      tl = g.timeline({ onComplete: () => { tl = null; root.classList.remove('gk-is-moving'); resolve(); } });
      tl.fromTo(root, { height: h0 }, { height: 'auto', duration: 0.5, ease: 'power3.out', clearProps: 'height' }, 0);
      if (fresh) {
        tl.fromTo(box, { opacity: 0, y: look === 'banner' ? -10 : -6, scale: look === 'banner' ? 1 : 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'opacity,transform' }, 0.04)
          .fromTo([txt, acts], { opacity: 0, x: 8 }, { opacity: 1, x: 0, duration: 0.42, stagger: 0.06, ease: 'power3.out', clearProps: 'opacity,transform' }, 0.12);
        if (!ic.hidden) tl.fromTo(ic, { scale: 0.3, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(3)', clearProps: 'transform' }, 0.14);
      } else tl.to(box, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out', clearProps: 'opacity,transform' }, 0);
    });
  };

  const close = () => {
    if (!open) return Promise.resolve();
    tl?.kill(); tl = null;
    open = false; closing = true;
    return new Promise((resolve) => {
      const end = () => {
        tl = null; closing = false; tidy();
        el.replaceChildren();
        resolve(); o.onClose?.(api);
      };
      if (RM() || !root.isConnected) { end(); return; }
      root.classList.add('gk-is-moving');
      tl = g.timeline({ onComplete: end });
      tl.to(box, { opacity: 0, y: look === 'banner' ? -10 : -4, scale: look === 'banner' ? 1 : 0.98, duration: 0.24, ease: 'power2.in' }, 0)
        .fromTo(root, { height: root.offsetHeight }, { height: 0, duration: 0.38, ease: 'power3.inOut' }, 0.06);
    });
  };

  const update = (next = {}) => {
    const before = { ...s }, prevIcon = iconName();
    if (TONES.includes(next.tone)) s.tone = next.tone;
    if ('title' in next) s.title = next.title ?? '';
    if ('body' in next) s.body = next.body ?? '';
    if ('icon' in next) s.icon = next.icon;
    if ('actions' in next) s.actions = next.actions || [];
    const toneCh = s.tone !== before.tone, textCh = s.title !== before.title || s.body !== before.body,
      actCh = 'actions' in next, iconCh = iconName() !== prevIcon;
    if (!toneCh && !textCh && !actCh && !iconCh) return api;
    if (!open || closing || RM()) { paintTone(); paintIcon(); paintText(); if (actCh) paintActs(); return api; }
    settle();
    const h0 = root.offsetHeight;
    let ghost = null;
    if (textCh) {   // the old text, left where it was, slides up and away
      ghost = txt.cloneNode(true);
      ghost.removeAttribute('role'); ghost.removeAttribute('aria-live'); ghost.setAttribute('aria-hidden', 'true');
      ghost.className = 'gk-al__txt gk-al__ghost';
      ghost.style.cssText = `left:${txt.offsetLeft}px;top:${txt.offsetTop}px;width:${txt.offsetWidth}px`;
    }
    paintTone();   // colours cross-fade (CSS transitions)
    paintText(); if (actCh) paintActs();
    if (ghost) box.append(ghost);
    const h1 = root.offsetHeight, OUT = 0.15;
    root.classList.add('gk-is-moving');
    tl = g.timeline({ onComplete: () => { tl = null; ghost?.remove(); root.classList.remove('gk-is-moving'); if (ic.hidden) g.set(ic, { clearProps: 'transform,opacity' }); } });
    if (Math.abs(h1 - h0) > 1) tl.fromTo(root, { height: h0 }, { height: h1, duration: 0.42, ease: 'power3.inOut', clearProps: 'height' }, 0);
    if (ghost) {
      tl.to(ghost, { opacity: 0, y: -10, duration: 0.2, ease: 'power2.in' }, 0)
        .fromTo(txt, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', clearProps: 'opacity,transform' }, 0.1);
    }
    if (actCh && acts.children.length) tl.fromTo(acts.children, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.36, stagger: 0.05, ease: 'power3.out', clearProps: 'opacity,transform' }, 0.16);
    if (iconCh) {
      const had = !ic.hidden;
      if (had) tl.to(ic, { scale: 0.4, rotation: -25, opacity: 0, duration: OUT, ease: 'power2.in' }, 0);
      tl.add(paintIcon, had ? OUT : 0);
      if (iconName()) tl.fromTo(ic, { scale: 0.4, rotation: 25, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.55, ease: 'back.out(3)', immediateRender: false, clearProps: 'transform,opacity' }, had ? OUT : 0);
    } else if (toneCh && !ic.hidden) tl.fromTo(ic, { scale: 0.7 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' }, 0);
    tl.to({}, { duration: 0.01 }, 0);   // never an empty timeline
    return api;
  };

  const shake = () => {
    if (!open || closing || RM()) return api;
    settle();
    M.shake(box);
    if (!ic.hidden) g.fromTo(ic, { rotation: -18, scale: 1.12 }, { rotation: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)', clearProps: 'transform' });
    return api;
  };

  /* ---------- events ---------- */
  on(acts, 'click', async (e) => {
    const b = e.target.closest('.gk-al__act'); if (!b) return;
    const a = s.actions[+b.dataset.i]; if (!a?.run) return;
    const r = a.run(api, b);
    if (r && typeof r.then === 'function') {
      b.disabled = true; b.setAttribute('aria-busy', 'true');
      try { await r; } finally { b.disabled = false; b.removeAttribute('aria-busy'); }
    }
  });
  if (xb) {
    on(xb, 'click', () => close());
    on(root, 'keydown', (e) => { if (e.key === 'Escape' && open && !closing) { e.stopPropagation(); close(); } });
  }

  const api = {
    root,
    el: root,
    get open() { return open; },
    get tone() { return s.tone; },
    update,
    close,
    show,
    shake,
    destroy() {
      ac.abort(); tl?.kill(); tl = null;
      g.killTweensOf([root, box, ic, txt, acts, ...acts.children]);
      el.innerHTML = '';
    },
  };
  if (o.open !== false) show();
  return own(el, api);
};
