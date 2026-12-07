/* Share button: on a phone it opens the phone's own share sheet (navigator.share); elsewhere a small panel pops out
   of the button with round buttons for LINE, Facebook, X and email that pop in one after another, and the link with
   a "Copy link" button under them. Copying turns the link icon into a tick that draws itself and "Copy link" rolls
   up to "Copied". Each target opens its share page in a new tab (email opens the mail app). Which targets show and
   in what order is up to you, and you can add your own. The marks are plain, original glyphs (no brand logos).
   shareBtn() writes the button, shareButton() wires one, bindShares(root) wires every [data-share] inside root.
   Arrow keys move between the targets; Esc closes. With reduced motion it just appears. */
import * as M from '@gecko-ui-kit/motion';
import { esc, writeClipboard } from '@gecko-ui-kit/components';
import { popover } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  share: 'Share', title: 'Share',
  line: 'LINE', facebook: 'Facebook', x: 'X', email: 'Email',
  copy: 'Copy link', copied: 'Copied', failed: "Couldn't copy", announce: 'Link copied',
};
const svg = (body, fill = false) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
/* simple original glyphs: a speech bubble, an "f" in a circle, an X in a square, an envelope, a chain link */
export const SHARE_GLYPHS = {
  share: svg('<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.7 10.7 6.6-3.9M8.7 13.3l6.6 3.9"/>'),
  line: svg('<path d="M12 4.5c-4.7 0-8.5 3-8.5 6.8 0 3.3 2.9 6.1 6.9 6.7l-.4 2.5 3.6-2.5c3.8-.4 6.9-3.2 6.9-6.7 0-3.8-3.8-6.8-8.5-6.8Z"/><path d="M8.5 10h7M8.5 13h4.5"/>'),
  facebook: svg('<circle cx="12" cy="12" r="8.5"/><path d="M13.2 20.4V12.2c0-1.9.7-2.9 2.6-2.9h.9M10.6 13.4h5"/>'),
  x: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8.3 7.8 15.9 16.4M15.7 7.8 8.5 16.4" />'),
  email: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>'),
  copy: svg('<path d="M10.2 13.8a3.6 3.6 0 0 0 5.1 0l3-3a3.6 3.6 0 0 0-5.1-5.1l-1 1"/><path d="M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-3 3a3.6 3.6 0 0 0 5.1 5.1l1-1"/>'),
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/></svg>',
};
const enc = encodeURIComponent;
/** Where each built-in target goes. d = { url, title, text } */
export const SHARE_TARGETS = {
  line: (d) => `https://social-plugins.line.me/lineit/share?url=${enc(d.url)}`,
  facebook: (d) => `https://www.facebook.com/sharer/sharer.php?u=${enc(d.url)}`,
  x: (d) => `https://x.com/intent/tweet?url=${enc(d.url)}${d.text || d.title ? `&text=${enc(d.text || d.title)}` : ''}`,
  email: (d) => `mailto:?subject=${enc(d.title || '')}&body=${enc([d.text, d.url].filter(Boolean).join('\n\n'))}`,
};
const DEFAULT_TARGETS = ['line', 'facebook', 'x', 'email', 'copy'];

/**
 * shareBtn({ url, title, text, label, iconOnly, variant, size, words, cls }) → HTML string
 * A button with the share glyph; bindAll / bindShares wires it (url, title and text ride on data-share-* attributes).
 * variant: '' | 'primary' | 'ghost'. iconOnly: a round icon button (the label becomes its aria-label).
 */
export const shareBtn = (opts = {}) => {
  const W = { ...WORDS, ...opts.words };
  const label = opts.label || W.share;
  const data = ['url', 'title', 'text'].map((k) => (opts[k] ? ` data-share-${k}="${esc(opts[k])}"` : '')).join('');
  if (opts.iconOnly) return `<button type="button" class="gk-iconbtn${opts.size ? ` gk-iconbtn--${esc(opts.size)}` : ''} gk-share-btn${opts.cls ? ' ' + esc(opts.cls) : ''}" data-share aria-label="${esc(label)}" aria-haspopup="dialog" aria-expanded="false"${data}>${SHARE_GLYPHS.share}</button>`;
  return `<button type="button" class="gk-btn${opts.variant ? ` gk-btn--${esc(opts.variant)}` : ''}${opts.size ? ` gk-btn--${esc(opts.size)}` : ''} gk-share-btn${opts.cls ? ' ' + esc(opts.cls) : ''}" data-share aria-haspopup="dialog" aria-expanded="false"${data}>${SHARE_GLYPHS.share}<span>${esc(label)}</span></button>`;
};

/* one polite status for every share panel */
let live = null;
const say = (t) => {
  if (!live || !live.isConnected) {
    live = document.createElement('span'); live.className = 'gk-share-live';
    live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); document.body.append(live);
  }
  live.textContent = ''; requestAnimationFrame(() => { live.textContent = t; });
};

/**
 * const sh = shareButton(button, {
 *   url: location.href,            // string or () => string (default: the page, when opened)
 *   title: '', text: '',           // string or () => string
 *   targets: ['line', 'facebook', 'x', 'email', 'copy'],   // order and choice; also your own:
 *            // { id: 'wa', label: 'WhatsApp', href: (d) => 'https://…' + encodeURIComponent(d.url), icon: '<svg…>' }
 *   native: 'mobile',              // the device's share sheet: 'mobile' (touch screens that have it) | true (wherever
 *                                  // the browser has it) | false (always the panel)
 *   align: 'start' | 'center' | 'end',
 *   reset: 1600,                   // ms before "Copied" rolls back
 *   words: { share, title, line, facebook, x, email, copy, copied, failed, announce },
 *   onShare(target, sh),           // 'line' | 'facebook' | 'x' | 'email' | 'copy' | 'native' | your id
 *   onOpen(panelEl), onClose(),
 * })
 * sh.open({ native }) · sh.close() · sh.isOpen · sh.update(opts) · sh.el · sh.destroy()
 */
export const shareButton = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  if (el.__gkShare) { el.__gkShare.update(opts); return el.__gkShare; }
  let o = { url: null, title: null, text: null, targets: DEFAULT_TARGETS, native: 'mobile', align: 'start', reset: 1600, words: null, onShare: null, onOpen: null, onClose: null, ...opts };
  const W = () => ({ ...WORDS, ...o.words });
  let made = false;
  if (!el.innerHTML.trim()) {                      // an empty button you wrote yourself: give it the face
    made = true;
    el.classList.add('gk-btn', 'gk-share-btn');
    el.innerHTML = `${SHARE_GLYPHS.share}<span>${esc(W().share)}</span>`;
  }
  el.setAttribute('aria-haspopup', 'dialog');
  el.setAttribute('aria-expanded', 'false');
  const read = (v, attr) => String((typeof v === 'function' ? v() : v) ?? el.dataset[attr] ?? '');
  const data = () => ({
    url: read(o.url, 'shareUrl') || (typeof location !== 'undefined' ? location.href : ''),
    title: read(o.title, 'shareTitle') || (typeof document !== 'undefined' ? document.title : ''),
    text: read(o.text, 'shareText'),
  });
  let layer = null, timer = 0;

  const useNative = (force) => {
    const want = force ?? o.native;
    if (!want || typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
    if (want === 'mobile') return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    return true;
  };
  const targets = () => (o.targets || DEFAULT_TARGETS).map((t) => (typeof t === 'string' ? { id: t } : t)).filter((t) => t && t.id);
  const labelOf = (t) => t.label || W()[t.id] || t.id;
  const hrefOf = (t, d) => (typeof t.href === 'function' ? t.href(d) : t.href) || SHARE_TARGETS[t.id]?.(d) || '';
  const host = (u) => { try { const x = new URL(u); return (x.host + x.pathname + x.search).replace(/\/$/, ''); } catch { return u; } };

  const panelHTML = (d) => {
    const list = targets(), links = list.filter((t) => t.id !== 'copy'), copy = list.some((t) => t.id === 'copy');
    return `<div class="gk-share"><div class="gk-share__head"><b>${esc(W().title)}</b>${d.title ? `<small>${esc(d.title)}</small>` : ''}</div>`
      + (links.length ? `<div class="gk-share__targets">${links.map((t) => {
        const href = hrefOf(t, d), mail = /^mailto:/i.test(href);
        return `<a class="gk-share__t gk-share__t--${esc(t.id)}" data-t="${esc(t.id)}" href="${esc(href)}"${mail ? '' : ' target="_blank" rel="noopener noreferrer"'}>`
          + `<span class="gk-share__ico">${t.icon || SHARE_GLYPHS[t.id] || SHARE_GLYPHS.share}</span><span class="gk-share__lbl">${esc(labelOf(t))}</span></a>`;
      }).join('')}</div>` : '')
      + (copy ? `<div class="gk-share__link"><span class="gk-share__url" title="${esc(d.url)}">${esc(host(d.url))}</span>`
        + `<button type="button" class="gk-share__copy" data-t="copy"><span class="gk-share__ci" aria-hidden="true"><span class="gk-share__ca">${SHARE_GLYPHS.copy}</span><span class="gk-share__cb">${SHARE_GLYPHS.tick}</span></span>`
        + `<span class="gk-share__cw"><span>${esc(W().copy)}</span></span></button></div>` : '')
      + '</div>';
  };

  /* the word rolls up to the new one */
  const roll = (box, text) => {
    const old = box.firstElementChild;
    if (old && old.textContent === text) return;
    if (RM() || !old) { box.innerHTML = `<span>${esc(text)}</span>`; return; }
    g.killTweensOf([box, ...box.children]);
    [...box.children].slice(0, -1).forEach((s) => s.remove());
    const w0 = box.offsetWidth, next = document.createElement('span'); next.textContent = text; box.append(next);
    const w1 = next.offsetWidth;
    g.fromTo(box, { width: w0 }, { width: w1, duration: 0.3, ease: 'power3.out', clearProps: 'width' });
    g.to(old, { yPercent: -100, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => old.remove() });
    g.fromTo(next, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, delay: 0.05, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  };
  const copyState = (b, st) => {
    b.classList.toggle('gk-is-done', st === 'done'); b.classList.toggle('gk-is-failed', st === 'failed');
    roll(b.querySelector('.gk-share__cw'), st === 'done' ? W().copied : st === 'failed' ? W().failed : W().copy);
    if (st === 'done' && !RM()) M.pop(b);   // the link icon tips away and the tick draws itself in CSS
  };
  const doCopy = async (b, d) => {
    clearTimeout(timer);
    const ok = await writeClipboard(d.url);
    if (!b.isConnected) return;
    copyState(b, ok ? 'done' : 'failed');
    say(ok ? W().announce : W().failed);
    if (ok) o.onShare?.('copy', api); else if (!RM()) M.shake(b);
    timer = setTimeout(() => { if (b.isConnected) copyState(b, 'idle'); }, o.reset);
  };

  const openPanel = () => {
    if (layer && !layer.closing) return layer;
    const d = data();
    layer = popover(el, panelHTML(d), {
      align: o.align, label: W().title, className: 'gk-pop--share', bind: false,
      onMount: (pop, close) => {
        const ts = [...pop.querySelectorAll('.gk-share__t, .gk-share__copy')];
        if (!RM()) {
          g.fromTo(pop.querySelectorAll('.gk-share__ico'), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(2.4)', stagger: 0.045, delay: 0.05, clearProps: 'transform,opacity' });
          g.fromTo(pop.querySelectorAll('.gk-share__lbl'), { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', stagger: 0.045, delay: 0.1, clearProps: 'transform,opacity' });
          g.fromTo(pop.querySelector('.gk-share__link'), { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, delay: 0.16, ease: 'power3.out', clearProps: 'transform,opacity' });
        }
        pop.addEventListener('click', (e) => {
          const c = e.target.closest('.gk-share__copy'); if (c) { doCopy(c, d); return; }
          const t = e.target.closest('.gk-share__t'); if (!t) return;
          o.onShare?.(t.dataset.t, api);
          setTimeout(close, 60);
        });
        pop.addEventListener('keydown', (e) => {
          const i = ts.indexOf(document.activeElement); if (i < 0) return;
          const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (k) { e.preventDefault(); ts[(i + k + ts.length) % ts.length].focus(); }
          else if (e.key === 'Home') { e.preventDefault(); ts[0].focus(); }
          else if (e.key === 'End') { e.preventDefault(); ts[ts.length - 1].focus(); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); el.focus({ preventScroll: true }); }
          else if (e.key === 'Tab' && ((e.shiftKey && i === 0) || (!e.shiftKey && i === ts.length - 1))) close();
        });
        o.onOpen?.(pop);
      },
      onClose: () => { clearTimeout(timer); layer = null; o.onClose?.(); },
    });
    return layer;
  };
  const open = async ({ native } = {}) => {
    if (useNative(native)) {
      const d = data();
      try { await navigator.share({ url: d.url, title: d.title || undefined, text: d.text || undefined }); o.onShare?.('native', api); return; }
      catch (err) { if (err?.name === 'AbortError') return; }   // closed by the person: nothing to do
    }
    openPanel();
  };
  const close = () => { layer?.close(); };
  const click = (e) => { e.preventDefault(); if (layer && !layer.closing) close(); else { if (!RM()) M.pop(el); open(); } };
  el.addEventListener('click', click);

  const api = {
    el,
    open(x) { open(x); return api; },
    close() { close(); return api; },
    get isOpen() { return !!layer && !layer.closing; },
    update(next = {}) { o = { ...o, ...next }; return api; },
    destroy() {
      clearTimeout(timer); close(); el.removeEventListener('click', click);
      el.removeAttribute('aria-haspopup'); el.removeAttribute('aria-expanded');
      if (made) { el.innerHTML = ''; el.classList.remove('gk-btn', 'gk-share-btn'); }
      delete el.__gkShare;
    },
  };
  el.__gkShare = api;
  return api;
};

/** Wire every [data-share] button inside root (bindAll does this once overlays is loaded). */
export const bindShares = (root) => $$(root?.matches?.('[data-share]') ? [root] : $$('[data-share]', root)).forEach((b) => { if (!b.__gkShare) shareButton(b); });
