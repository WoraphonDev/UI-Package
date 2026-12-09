/* Cookie banner: asks once which cookies a visitor allows, then remembers the answer.
   It slides up from the bottom edge (as a full-width bar, or as a card in a corner) with three
   equal choices: Reject all, Accept all and Settings. Settings opens per-type switches below the
   text — “Necessary” is always on and locked, every other type starts OFF until the person turns
   it on (privacy-friendly: nothing optional is allowed by default). The choice is saved in
   localStorage under storageKey (default 'gecko:consent') with a version, so the banner stays away
   on later visits until you raise the version. onChange gets the choices so you only load
   analytics or marketing scripts that are allowed; open() brings the banner back (for a “Cookie
   settings” link in your footer).
   It is not a blocking modal: the page stays usable. When it shows by itself it does not steal
   focus, but it is placed first in the page so Tab reaches it first; open() from a button moves
   focus into it and gives it back when a choice is made. Esc closes the settings part. With reduced
   motion it appears and goes at once. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { esc, sw, bindSwitches } from '@gecko-ui-kit/components';

const WORDS = localized('cookieBanner', {
  label: 'Cookie choices',
  title: 'We use cookies',
  text: 'Some cookies keep this site working. With your OK we would also use cookies to understand how the site is used and to show you relevant offers.',
  accept: 'Accept all', reject: 'Reject all', settings: 'Settings', save: 'Save my choices',
  always: 'Always on', policy: 'Privacy policy',
});
const CATS = [
  { id: 'necessary', label: 'Necessary', text: 'Sign-in, security and remembering this choice.', required: true },
  { id: 'analytics', label: 'Analytics', text: 'Counts visits and clicks so the pages can get better.' },
  { id: 'marketing', label: 'Marketing', text: 'Shows offers that match what you looked at.' },
];
const read = (key) => { try { return key ? JSON.parse(localStorage.getItem(key) || 'null') : null; } catch { return null; } };

/**
 * const cookies = cookieBanner({
 *   categories: [                // default: necessary (locked on), analytics, marketing
 *     { id: 'necessary', label: 'Necessary', text: '…', required: true },   // required = always on, locked
 *     { id: 'analytics', label: 'Analytics', text: '…' },                   // others start OFF
 *   ],
 *   storageKey: 'gecko:consent', // where the choice is saved ('' = not saved, ask every time)
 *   version: 1,                  // raise it when the categories change: everyone is asked again
 *   show: 'auto',                // 'auto' = show when there is no saved choice · false = only on open()
 *   position: 'bottom',          // 'bottom' (full-width bar) · 'start' / 'end' (a card in the bottom-left / -right corner)
 *   mount: document.body,        // any other element: the banner sits along its bottom edge instead of the window's
 *   policy: '',                  // link to your privacy policy (adds a link after the text)
 *   words: { label, title, text, accept, reject, settings, save, always, policy },
 *   onChange: (choices, info) => {},   // choices: { necessary: true, analytics: false, … }
 * })                                    // info: { action: 'accept' | 'reject' | 'save', at }
 * cookies.choices (the saved choice or null) · cookies.allowed('analytics') · cookies.open({ settings: true })
 * cookies.close() · cookies.reset() (forget the saved choice) · cookies.visible · cookies.el · cookies.destroy()
 */
export function cookieBanner(opts = {}) {
  const o = { categories: CATS, storageKey: 'gecko:consent', version: 1, show: 'auto', position: 'bottom', mount: null, policy: '', words: null, onChange: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const cats = (o.categories || CATS).filter((c) => c && c.id != null).map((c) => ({ ...c, id: String(c.id), required: !!c.required }));
  const mount = (o.mount && $$(o.mount)[0]) || document.body;
  const fixed = mount === document.body || mount === document.documentElement;
  const pos = ['start', 'end'].includes(o.position) ? o.position : 'bottom';
  const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
  const uid = `gk-ck${Math.random().toString(36).slice(2, 8)}`;

  /* ---------- saved choice ---------- */
  const saved = () => { const s = read(o.storageKey); return s && s.v === o.version && s.choices ? s : null; };
  let current = saved();

  /* ---------- build ---------- */
  const el = document.createElement('section');
  el.className = `gk-cookie gk-cookie--${pos}${fixed ? ' gk-cookie--fixed' : ''}`;
  el.setAttribute('aria-label', W.label);
  el.tabIndex = -1;
  el.hidden = true;
  el.innerHTML = `<div class="gk-cookie__main"><div class="gk-cookie__copy"><p class="gk-cookie__title">${esc(W.title)}</p>`
    + `<p class="gk-cookie__text">${esc(W.text)}${o.policy ? ` <a href="${esc(o.policy)}">${esc(W.policy)}</a>` : ''}</p></div>`
    + `<div class="gk-cookie__acts"><button type="button" class="gk-btn gk-btn--dark" data-act="reject">${esc(W.reject)}</button>`
    + `<button type="button" class="gk-btn gk-btn--dark" data-act="accept">${esc(W.accept)}</button>`
    + `<button type="button" class="gk-btn gk-btn--ghost gk-cookie__more" data-act="more" aria-expanded="false" aria-controls="${uid}-s">${esc(W.settings)}</button></div></div>`
    + `<div class="gk-cookie__settings" id="${uid}-s" hidden><ul class="gk-cookie__cats">${cats.map((c, i) => `<li class="gk-cookie__cat">`
      + `<span class="gk-cookie__cattext"><b id="${uid}-c${i}">${esc(c.label ?? c.id)}</b>${c.text ? `<small id="${uid}-d${i}">${esc(c.text)}</small>` : ''}</span>`
      + `${c.required ? `<span class="gk-cookie__always">${esc(W.always)}</span>` : ''}`
      + sw(c.required, '', `data-cat="${esc(c.id)}" aria-labelledby="${uid}-c${i}"${c.text ? ` aria-describedby="${uid}-d${i}"` : ''}${c.required ? ' disabled' : ''}`)
      + '</li>').join('')}</ul>`
    + `<div class="gk-cookie__save"><button type="button" class="gk-btn gk-btn--primary" data-act="save">${esc(W.save)}</button></div></div>`;
  let madeRelative = false;
  if (fixed) document.body.prepend(el);   // first in the page, so Tab reaches it first
  else {
    if (getComputedStyle(mount).position === 'static') { mount.style.position = 'relative'; madeRelative = true; }
    mount.prepend(el);
  }
  const panel = el.querySelector('.gk-cookie__settings'), moreBtn = el.querySelector('[data-act="more"]');
  const switches = $$('.gk-switch[data-cat]', el);
  bindSwitches(el);

  /* ---------- settings part ---------- */
  const fillSwitches = () => switches.forEach((b) => {
    const c = cats.find((x) => x.id === b.dataset.cat);
    const v = c.required || !!current?.choices?.[c.id];   // nothing optional is on until the person turns it on
    b.setAttribute('aria-checked', String(v));
    M.switchKnob(b, v, false);
  });
  const isOpen = () => moreBtn.getAttribute('aria-expanded') === 'true';
  const setSettings = (open, animate = true) => {
    if (open === isOpen()) return;
    moreBtn.setAttribute('aria-expanded', String(open));
    g.killTweensOf([panel, ...panel.querySelectorAll('.gk-cookie__cat, .gk-cookie__save')]);
    if (RM() || !animate) { panel.hidden = !open; g.set(panel, { clearProps: 'height,opacity' }); return; }
    if (open) {
      panel.hidden = false;
      g.fromTo(panel, { height: 0, opacity: 0 }, { height: panel.scrollHeight, opacity: 1, duration: 0.45, ease: 'power3.inOut', clearProps: 'height,opacity' });
      g.fromTo(panel.querySelectorAll('.gk-cookie__cat, .gk-cookie__save'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, delay: 0.12, ease: 'power3.out', clearProps: 'opacity,transform' });
    } else {
      g.to(panel, { height: 0, opacity: 0, duration: 0.32, ease: 'power3.inOut', onComplete: () => { panel.hidden = true; g.set(panel, { clearProps: 'height,opacity' }); } });
    }
  };

  /* ---------- show / hide ---------- */
  let shown = false, opener = null;
  const hiddenY = () => (pos === 'bottom' ? el.offsetHeight + 32 : el.offsetHeight + 40);
  const open = ({ settings = false, focus = true } = {}) => {
    if (!api) return api;
    fillSwitches();
    setSettings(settings, false);
    if (focus) opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    if (!shown) {
      shown = true;
      el.hidden = false;
      g.killTweensOf(el);
      if (RM()) g.set(el, { clearProps: 'transform,opacity' });
      else g.fromTo(el, { y: hiddenY(), opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', clearProps: 'transform,opacity' });
    }
    if (focus) el.focus({ preventScroll: true });
    return api;
  };
  const close = () => {
    if (!shown) return api;
    shown = false;
    const back = opener && document.contains(opener) ? opener : null;
    opener = null;
    // only move focus if it was inside the banner (otherwise leave the person where they are)
    if (el.contains(document.activeElement)) (back || (fixed ? document.body : mount)).focus?.({ preventScroll: true });
    g.killTweensOf(el);
    if (RM()) { el.hidden = true; return api; }
    g.to(el, { y: hiddenY(), opacity: 0, duration: 0.4, ease: 'power3.in', onComplete: () => { if (!shown) { el.hidden = true; g.set(el, { clearProps: 'transform,opacity' }); } } });
    return api;
  };

  /* ---------- choosing ---------- */
  const choose = (action) => {
    const choices = {};
    cats.forEach((c) => {
      const b = switches.find((x) => x.dataset.cat === c.id);
      choices[c.id] = c.required || (action === 'accept' ? true : action === 'reject' ? false : b?.getAttribute('aria-checked') === 'true');
    });
    const at = Date.now();
    current = { v: o.version, at, choices };
    if (o.storageKey) try { localStorage.setItem(o.storageKey, JSON.stringify(current)); } catch {}
    close();
    o.onChange?.({ ...choices }, { action, at });
  };
  on(el, 'click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    if (act === 'more') { const now = !isOpen(); setSettings(now); if (now) switches.find((b) => !b.disabled)?.focus({ preventScroll: true }); return; }
    M.pop(e.target.closest('button'));
    choose(act);
  });
  on(el, 'keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); setSettings(false); moreBtn.focus({ preventScroll: true }); } });

  let api = {
    el,
    /** The saved choice — { necessary: true, analytics: false, … } — or null if none yet. */
    get choices() { return current ? { ...current.choices } : null; },
    get visible() { return shown; },
    allowed: (id) => !!current?.choices?.[id] || !!cats.find((c) => c.id === id && c.required),
    open, close,
    reset() { current = null; if (o.storageKey) try { localStorage.removeItem(o.storageKey); } catch {} return api; },
    destroy() {
      ac.abort(); g.killTweensOf([el, panel, ...el.querySelectorAll('*')]);
      el.remove();
      if (madeRelative) mount.style.position = '';
      api = null;
    },
  };
  if (o.show === 'auto' && !current) open({ focus: false });
  return api;
}
