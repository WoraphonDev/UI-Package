/* Loading bar: the thin line along the top of the page while something loads. It waits a moment
   first, so loads that finish quickly never show it. Then it slides in to a small start and creeps
   forward on its own: big steps at first, smaller and smaller ones the closer it gets to the end,
   so it never gets there by itself. On done it shoots to the end and fades away; on fail it turns
   red (--gk-bad), runs to the end, holds a beat and fades. A soft glow rides on its leading edge.
   Loads can overlap: every start() needs its done(), and the bar only finishes when the last one
   is done. With reduced motion the bar still shows progress, but jumps instead of gliding. */
import * as M from '@gecko-ui-kit/motion';

const { g, RM, $$ } = M;
const WORDS = { label: 'Page loading', loading: 'Loading…', done: '', failed: 'Loading failed' };
const CAP = 0.94;   // trickling never goes past this

/**
 * const bar = loadingBar({
 *   mount: document.body,     // element or selector. body = fixed along the top of the window;
 *                             // any other element = along its top edge (made position: relative if it is static)
 *   height: 3,                // px (or any CSS length)
 *   color: '',                // any CSS colour; '' = var(--gk-accent)
 *   trickle: true,            // creep forward on its own. A number sets the speed (0.5 slower, 2 faster); false = off
 *   delay: 150,               // ms to wait before showing; loads done sooner never show the bar
 *   label: '',                // shortcut for words.label
 *   words: { label, loading, done, failed },   // label: the progress bar's name; the others are announced
 * })                                            // politely ('' = say nothing)
 * bar.start() · bar.done() · bar.done(true) (finish even if other loads still run) · bar.fail()
 * bar.set(0..1) · bar.inc(n) (both start the bar if it isn't running) · bar.value · bar.loads · bar.active
 * bar.el · bar.destroy()
 */
export function loadingBar(opts = {}) {
  const o = { mount: null, height: 3, color: '', trickle: true, delay: 150, label: '', words: null, ...opts };
  const W = { ...WORDS, ...(o.label ? { label: o.label } : null), ...o.words };
  const mount = (o.mount && $$(o.mount)[0]) || document.body;
  const fixed = mount === document.body || mount === document.documentElement;
  const speed = o.trickle === true ? 1 : Math.max(0, +o.trickle || 0);

  const bar = document.createElement('div');
  bar.className = `gk-lbar${fixed ? ' gk-lbar--fixed' : ''}`;
  bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', W.label);
  bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', '0');
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<div class="gk-lbar__fill"><span class="gk-lbar__tip"></span></div>';
  if (o.height !== 3 && o.height != null) bar.style.setProperty('--gk-lbar-h', typeof o.height === 'number' ? `${o.height}px` : o.height);
  if (o.color) bar.style.setProperty('--gk-lbar-c', o.color);
  const sr = document.createElement('span');
  sr.className = 'gk-lbar__sr'; sr.setAttribute('role', 'status'); sr.setAttribute('aria-live', 'polite');
  let madeRelative = false;
  if (!fixed && getComputedStyle(mount).position === 'static') { mount.style.position = 'relative'; madeRelative = true; }
  mount.append(bar, sr);
  const fill = bar.firstElementChild;
  g.set(fill, { xPercent: -100 }); g.set(bar, { opacity: 0 });

  let v = 0, loads = 0, phase = 'idle', shown = false, dead = false;   // phase: idle | run | end
  let showT = 0, trickT = 0, sayT = 0, fin = null;

  const say = (t) => { if (!t) return; clearTimeout(sayT); sr.textContent = ''; sayT = setTimeout(() => { sr.textContent = t; }, 60); };
  const draw = (duration = 0.45, ease = 'power2.out') => {
    bar.setAttribute('aria-valuenow', String(Math.round(v * 100)));
    g.killTweensOf(fill);
    if (RM() || !duration) g.set(fill, { xPercent: (v - 1) * 100 });
    else g.to(fill, { xPercent: (v - 1) * 100, duration, ease });
  };
  const tick = () => {
    clearTimeout(trickT);
    if (!speed) return;
    trickT = setTimeout(() => {
      if (phase !== 'run' || !shown) return;
      v += (CAP - v) * (0.04 + Math.random() * 0.1);   // the closer it gets, the smaller the step
      draw(0.6); tick();
    }, (260 + Math.random() * 380) / speed);
  };
  const appear = () => {
    clearTimeout(showT); showT = 0;
    if (shown) return;
    shown = true;
    bar.removeAttribute('aria-hidden'); bar.classList.add('gk-is-on');
    g.killTweensOf(bar);
    if (RM()) g.set(bar, { opacity: 1 }); else g.to(bar, { opacity: 1, duration: 0.15, ease: 'power1.out' });
    say(W.loading);
  };
  /** show it now and get it moving */
  const begin = () => {
    appear();
    if (phase !== 'run') return;
    if (v < 0.08) { v = 0.08 + Math.random() * 0.05; draw(0.5, 'power3.out'); }
    tick();
  };
  const reset = () => {
    clearTimeout(showT); clearTimeout(trickT); fin?.kill(); fin = null;
    phase = 'idle'; shown = false; loads = 0; v = 0;
    g.killTweensOf([fill, bar]); g.set(fill, { xPercent: -100 }); g.set(bar, { opacity: 0 });
    bar.classList.remove('gk-is-on', 'gk-is-bad'); bar.setAttribute('aria-hidden', 'true'); bar.setAttribute('aria-valuenow', '0');
  };
  /** run to the end, then fade (bad = the red “failed” look, held a little longer) */
  const finish = (bad) => {
    clearTimeout(trickT);
    if (!shown && !bad) { reset(); return; }        // finished before the delay was up: never shown
    clearTimeout(showT);
    phase = 'end'; loads = 0; v = 1;
    if (!shown) { shown = true; bar.classList.add('gk-is-on'); bar.removeAttribute('aria-hidden'); g.killTweensOf(bar); g.set(bar, { opacity: 1 }); }
    bar.classList.toggle('gk-is-bad', !!bad);
    bar.setAttribute('aria-valuenow', '100');
    say(bad ? W.failed : W.done);
    g.killTweensOf([fill, bar]); fin?.kill();
    const rm = RM();
    fin = g.timeline({ onComplete: reset })
      .to(fill, { xPercent: 0, duration: rm ? 0 : bad ? 0.45 : 0.3, ease: 'power2.out' })
      .to(bar, { opacity: 0, duration: rm ? 0 : 0.35, ease: 'power1.out' }, `+=${bad ? 0.8 : 0.15}`);
  };
  /** set / inc on an idle bar start a load that done() then finishes */
  const wake = () => {
    if (phase === 'run') return;
    if (phase === 'end') reset();
    phase = 'run'; loads = Math.max(loads, 1);
    appear();
  };

  const api = {
    el: bar,
    start() {
      if (dead) return api;
      if (phase === 'run') { loads += 1; return api; }
      if (phase === 'end') {                       // a new load while the last one is fading: go again from the start
        fin?.kill(); fin = null; g.killTweensOf([fill, bar]);
        bar.classList.remove('gk-is-bad'); g.set(bar, { opacity: 1 });
        v = 0; g.set(fill, { xPercent: -100 });
      } else { v = 0; g.set(fill, { xPercent: -100 }); }
      phase = 'run'; loads = 1;
      if (shown || !(o.delay > 0)) begin(); else showT = setTimeout(begin, o.delay);
      return api;
    },
    done(all = false) {
      if (dead || phase !== 'run') return api;
      loads = all ? 0 : Math.max(0, loads - 1);
      if (loads > 0) {                            // one of several loads is in: a step forward
        v = Math.min(CAP, v + (CAP - v) * 0.3);
        if (shown) draw();
        return api;
      }
      finish(false);
      return api;
    },
    fail() {
      if (dead) return api;
      finish(true);
      return api;
    },
    set(n) {
      if (dead) return api;
      n = Math.max(0, Math.min(1, +n || 0));
      if (n >= 1) { if (phase === 'run' || shown) { wake(); finish(false); } return api; }
      wake(); v = n; draw(); tick();
      return api;
    },
    inc(n) {
      if (dead) return api;
      wake();
      v = n == null ? Math.min(CAP, v + (CAP - v) * (0.1 + Math.random() * 0.1)) : Math.min(0.99, v + Math.max(0, +n || 0));
      draw(); tick();
      return api;
    },
    get value() { return v; },
    get loads() { return phase === 'run' ? loads : 0; },
    get active() { return phase === 'run'; },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(showT); clearTimeout(trickT); clearTimeout(sayT); fin?.kill();
      g.killTweensOf([fill, bar]);
      bar.remove(); sr.remove();
      if (madeRelative) mount.style.position = '';
    },
  };
  return api;
}
