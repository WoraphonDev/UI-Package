/* Liquid tab bar. The bar and a bubble above the active tab are drawn as one liquid (an SVG
   "goo" filter melts shapes that touch into one smooth surface). Picking another tab:
   'dip'   the bubble shrinks back into the bar's top edge, runs along it as a small wave with a
           coloured bead on top, and swells up again at the new tab with a wobble and a splash;
   'glide' the bubble stays up and slides, stretching sideways with droplets trailing behind.
   The active icon rides up into the bubble and turns white. */
import { g } from './core.js';
import { RM, $$, esc } from './util.js';
import { styleAttr } from './csp.js';

let uid = 0;
/**
 * liquidBar(items, { active: 0, label: 'Main', labels: true, goo: true }) → HTML
 * items: [{ label, icon: '<svg…>', href? }] (an href makes the tab a link, otherwise a button).
 * labels: false shows icons only (labels stay for screen readers). goo: false shows the plain shapes.
 */
export const liquidBar = (items, { active = 0, label = 'Main', labels = true, goo = true } = {}) => {
  const id = `gk-lq-goo-${++uid}`;
  const tabs = items.map((it, i) => {
    const tag = it.href ? 'a' : 'button', attrs = it.href ? `href="${esc(it.href)}"` : 'type="button"';
    return `<${tag} class="gk-lq__tab${i === active ? ' gk-is-on' : ''}" ${attrs}${i === active ? ' aria-current="page"' : ''}><span class="gk-lq__ic" aria-hidden="true">${it.icon || ''}</span><span class="gk-lq__lb">${esc(it.label)}</span></${tag}>`;
  }).join('');
  const cls = ['gk-lq', labels ? '' : 'gk-lq--icons', goo ? '' : 'gk-lq--plain'].filter(Boolean).join(' ');
  return `<nav class="${cls}" aria-label="${esc(label)}"${styleAttr(`--gk-lq-goo: url(#${id})`)}>`
    + `<svg class="gk-lq__defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="${id}" x="-10%" y="-90%" width="120%" height="280%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="7"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/></filter></svg>`
    + '<span class="gk-lq__goo" aria-hidden="true"><span class="gk-lq__body"></span><span class="gk-lq__drop"></span><span class="gk-lq__drop"></span><span class="gk-lq__bub"></span></span>'
    + `<span class="gk-lq__dot" aria-hidden="true"></span>${tabs}</nav>`;
};

/**
 * const bar = liquidTabs(el, { mode: 'dip'|'glide', splash: true, onChange(index, tab) })
 * el: a .gk-lq nav from liquidBar(), or a box that holds one.
 * Clicks and the arrow keys pick a tab. Links still navigate; onChange runs first.
 * Returns { el, opts, index, select(i, { animate }), place(), destroy() }.
 */
export const liquidTabs = (el, opts = {}) => {
  el = $$(el)[0];
  const nav = el?.matches('.gk-lq') ? el : el?.querySelector('.gk-lq');
  if (!nav) return null;
  if (nav.__lq) { Object.assign(nav.__lq.opts, opts); return nav.__lq; }
  const o = { mode: 'dip', splash: true, onChange: null, ...opts };
  const tabs = [...nav.querySelectorAll('.gk-lq__tab')];
  const bub = nav.querySelector('.gk-lq__bub'), dot = nav.querySelector('.gk-lq__dot'), drops = [...nav.querySelectorAll('.gk-lq__drop')];
  let index = Math.max(0, tabs.findIndex((t) => t.hasAttribute('aria-current'))), tl = null;

  const icon = (t) => t.querySelector('.gk-lq__ic');
  const cx = (t) => t.offsetLeft + t.offsetWidth / 2;
  /** How far the icon must move up so it sits in the middle of the bubble's coloured dot. */
  const rise = (t) => { const ic = icon(t); return dot.offsetTop + dot.offsetHeight / 2 - (t.offsetTop + ic.offsetTop + ic.offsetHeight / 2); };
  const at = (t, e) => cx(t) - e.offsetWidth / 2;

  /** Put everything on the active tab with no animation (also used on resize). */
  const place = () => {
    const t = tabs[index]; if (!t) return;
    g.set(bub, { x: at(t, bub), y: 0, scale: 1 }); g.set(dot, { x: at(t, dot), y: 0, scale: 1 });
    g.set(drops, { x: at(t, drops[0]), y: 0, scale: 0 });
    tabs.forEach((tb, k) => { tb.classList.toggle('gk-is-on', k === index); g.set(icon(tb), { y: k === index ? rise(tb) : 0 }); });
  };

  const splashAt = (tl, t, time) => {
    if (!o.splash || drops.length < 2) return;
    const x = at(t, drops[0]);
    drops.forEach((d, k) => {
      const side = k ? 1 : -1;
      tl.fromTo(d, { x, y: 4, scale: 0.4 }, { keyframes: { '0%': { x, y: 4, scale: 0.4 }, '45%': { x: x + side * 26, y: -16, scale: 1 }, '100%': { x: x + side * 36, y: 2, scale: 0 }, easeEach: 'sine.inOut' }, duration: 0.6, ease: 'power1.out' }, time + k * 0.03);
    });
  };

  const api = {
    el: nav, opts: o,
    get index() { return index; },
    /** Make tab i the active one and play the liquid move. */
    select(i, { animate = true } = {}) {
      i = Math.max(0, Math.min(tabs.length - 1, i));
      if (i === index) return g.timeline();
      const from = tabs[index], to = tabs[i]; index = i;
      from.removeAttribute('aria-current'); to.setAttribute('aria-current', 'page');
      o.onChange?.(i, to, api);
      tl?.kill(); g.killTweensOf([bub, dot, ...drops, ...tabs.map(icon)]);
      if (!animate || RM()) { place(); return g.timeline(); }

      const dist = Math.abs(cx(to) - cx(from)), travel = Math.min(0.6, 0.3 + dist / 900);
      tl = g.timeline();
      from.classList.remove('gk-is-on');
      tl.to(icon(from), { y: 0, duration: 0.35, ease: 'back.out(2)' }, 0);
      let land;
      if (o.mode === 'glide') {
        // stays up and slides; stretches with the speed, droplets trail and get pulled back in
        tl.to(bub, { x: at(to, bub), duration: travel, ease: 'power3.inOut' }, 0)
          .to(dot, { x: at(to, dot), duration: travel, ease: 'power3.inOut' }, 0)
          .to([bub, dot], { keyframes: { scaleX: [1, 1.3, 0.92, 1], scaleY: [1, 0.82, 1.06, 1] }, duration: travel + 0.3, ease: 'sine.inOut' }, 0);
        drops.forEach((d, k) => {
          tl.fromTo(d, { x: at(from, d), y: 0, scale: 0 }, { x: at(to, d), duration: travel, ease: 'power3.inOut' }, 0.05 + k * 0.06)
            .to(d, { keyframes: { scale: [0, 1 - k * 0.25, 0] }, duration: travel + 0.1, ease: 'none' }, 0.05 + k * 0.06);
        });
        land = travel * 0.75;
      } else {
        // dip: shrink back into the bar's top edge, run along it as a small wave with a bead on top
        // (above the icons, so it never crosses them), then swell up at the new tab
        const surf = 2 - (dot.offsetTop + dot.offsetHeight / 2), B = 0.42, Dt = 0.36;
        tl.to(bub, { y: surf, scale: B, duration: 0.22, ease: 'power2.in' }, 0)
          .to(dot, { y: surf, scale: Dt, duration: 0.22, ease: 'power2.in' }, 0);
        splashAt(tl, from, 0.02);
        tl.to(bub, { x: at(to, bub), duration: travel, ease: 'power2.inOut' }, 0.14)
          .to(dot, { x: at(to, dot), duration: travel, ease: 'power2.inOut' }, 0.14);
        land = 0.14 + travel * 0.8;
        tl.to([bub, dot], { y: 0, duration: 0.55, ease: 'back.out(2.2)' }, land);
        [[bub, B], [dot, Dt]].forEach(([e, s]) => tl.fromTo(e, { scaleX: s, scaleY: s }, { keyframes: { scaleX: [s, 1.14, 0.95, 1], scaleY: [s, 0.86, 1.05, 1] }, duration: 0.6, ease: 'power1.out', immediateRender: false }, land));
        splashAt(tl, to, land + 0.08);
      }
      tl.add(() => to.classList.add('gk-is-on'), land + 0.1)
        .to(icon(to), { y: rise(to), duration: 0.5, ease: 'back.out(2.4)' }, land);
      return tl;
    },
    place,
    destroy() { tl?.kill(); ro.disconnect(); ac.abort(); delete nav.__lq; },
  };

  const ac = new AbortController(), on = { signal: ac.signal };
  tabs.forEach((t, i) => t.addEventListener('click', () => api.select(i), on));
  nav.addEventListener('keydown', (e) => {
    const k = tabs.indexOf(document.activeElement); if (k < 0) return;
    const n = { ArrowLeft: k - 1, ArrowRight: k + 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n == null) return;
    e.preventDefault(); const j = (n + tabs.length) % tabs.length; tabs[j].focus(); api.select(j);
  }, on);
  const ro = new ResizeObserver(() => { if (!tl?.isActive()) place(); });
  ro.observe(nav);
  place();
  nav.__lq = api;
  return api;
};
