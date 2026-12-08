/* Background task: a small card in the corner for a job that keeps running while you go on working
   ("Exporting report…", "Uploading 40 photos", "Building the invoice PDF"). It shows a bar (a real percent, or a
   sliding stripe when you cannot tell how far it is), a line under it ("12 of 40 pages · about 2 min left";
   the time left is worked out from the speed so far) and Cancel.
   The minimise button shrinks the card into a small pill in the corner (a ring + a short label) and the pill
   grows back into the card when clicked; the card's surface itself shrinks and grows, so you see where it went.
   Several tasks stack up in the corner, the newest nearest the edge.
   When it finishes, the icon turns into a tick that draws itself, the title says "Done" and an action button
   can appear ("Open file" → onAction); it then hides by itself after a while, but not while the pointer is on
   it or a button in it has focus. When it fails, it turns red, says why and offers Retry.
   Give it `run: async (task) => {…}` and it finishes or fails on its own when the promise settles.
   Screen readers hear when it starts, every quarter of the way (not more than every few seconds), and when it is
   done or fails. With reduced motion nothing slides or spins: the bar and ring just show where it is. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '@gecko-ui-kit/components';

const { g, RM, D } = M;
const WORDS = {
  region: 'Background tasks',
  working: 'Working…',
  cancel: 'Cancel',
  minimize: 'Minimise',
  close: 'Close',
  show: (title, state) => `${title}, ${state}. Show details`,
  done: 'Done',
  failed: 'Something went wrong',
  failedShort: 'Failed',
  retry: 'Retry',
  left: (t) => `About ${t} left`,
  sec: (n) => `${n} s`,
  min: (n) => `${n} min`,
  hour: (h, m) => `${h} h ${m} min`,
  sayStart: (title) => `${title} started`,
  sayAt: (title, pct) => `${title}: ${pct}%`,
  sayDone: (title) => `${title}: done`,
  sayFailed: (title, why) => `${title} failed${why ? `: ${why}` : ''}`,
};
const TICK = '<svg class="gk-bgt__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/></svg>';
const RING_R = 9, RING_LEN = 2 * Math.PI * RING_R;
const RING = `<svg class="gk-bgt__ring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${RING_R}" class="gk-bgt__rbg"/>`
  + `<circle cx="12" cy="12" r="${RING_R}" class="gk-bgt__rfg" stroke-dasharray="${RING_LEN}" stroke-dashoffset="${RING_LEN}"/></svg>`;

/* one stack per corner, inside the overlay layer host */
const stackOf = (place) => {
  let h = document.getElementById('gk-layers');
  if (!h) { h = document.createElement('div'); h.id = 'gk-layers'; document.body.appendChild(h); }
  let s = h.querySelector(`.gk-bgts--${place}`);
  if (!s) {
    s = document.createElement('div');
    s.className = `gk-bgts gk-bgts--${place}`;
    s.setAttribute('role', 'region'); s.setAttribute('aria-label', WORDS.region);
    h.appendChild(s);
  }
  return s;
};
let srEl = null;
const announce = (t) => {
  if (!t) return;
  if (!srEl || !srEl.isConnected) {
    srEl = document.createElement('span');
    srEl.className = 'gk-bgts__sr'; srEl.setAttribute('aria-live', 'polite'); srEl.setAttribute('role', 'status');
    document.body.appendChild(srEl);
  }
  srEl.textContent = '';
  setTimeout(() => { srEl.textContent = t; }, 60);
};

/**
 * const task = bgTask({
 *   title: 'Exporting report…',
 *   sub: '',               // the line under the bar ('12 of 40 pages'); progress(n, sub) changes it
 *   progress: null,        // 0…1, or null for "can't tell" (a sliding stripe)
 *   icon: 'download',      // an icon name from @gecko-ui-kit/icons
 *   place: 'end',          // 'end' (bottom right) | 'start' (bottom left)
 *   minimized: false,      // start as the small pill
 *   maxCards: 3,           // open cards in one corner (2 on narrow screens); older running ones become pills (0 = no limit)
 *   short: '',             // the pill's label while it has no percent ('' = words.working)
 *   eta: true,             // add "About 2 min left" from the speed so far
 *   cancel: true,          // show Cancel while it runs
 *   action: '',            // the button shown when done ('Open file'); done({ action }) can set it too
 *   doneTitle: '',         // the title when done ('' = words.done, "Done")
 *   doneSub: undefined,    // the line when done (default: the title without its "…", e.g. "Exporting report")
 *   autoHide: 6000,        // ms a finished card stays (0 = until closed); it waits while hovered or focused
 *   run: async (task) => {},   // optional: resolves → done(), throws → fail(error.message); task.signal aborts on Cancel
 *   words: { region, working, cancel, minimize, close, show(title, state), done, failed, failedShort, retry, left(t),
 *            sec(n), min(n), hour(h, m), sayStart(title), sayAt(title, pct), sayDone(title), sayFailed(title, why) },
 *   onCancel(task), onAction(task), onRetry(task), onDone(task), onFail(message, task), onClose(task),
 * })
 * task.progress(0.4, '16 of 40 pages') · task.progress(null) (back to "can't tell") · task.done({ title, sub, action, onAction })
 * task.fail(message) · task.minimize() · task.expand() · task.close() · task.status ('running' | 'done' | 'error' | 'closed')
 * task.value (0…1 or null) · task.minimized · task.signal · task.el · task.destroy() (removes it at once, no callbacks)
 */
export function bgTask(opts = {}) {
  const o = { title: '', sub: '', progress: null, icon: 'download', place: 'end', minimized: false, maxCards: 3, short: '', eta: true, cancel: true,
    action: '', doneTitle: '', doneSub: undefined, autoHide: 6000, run: null, words: null, onCancel: null, onAction: null, onRetry: null, onDone: null, onFail: null, onClose: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const place = o.place === 'start' ? 'start' : 'end';
  const stack = stackOf(place);

  const el = document.createElement('div');
  el.className = 'gk-bgt';
  el.setAttribute('role', 'group');
  el.innerHTML = '<div class="gk-bgt__card">'
    + '<span class="gk-bgt__ico" aria-hidden="true"></span>'
    + '<div class="gk-bgt__main"><div class="gk-bgt__top"><b class="gk-bgt__title"></b><span class="gk-bgt__pct"></span></div>'
    + '<span class="gk-bgt__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></span>'
    + '<small class="gk-bgt__sub"></small>'
    + '<div class="gk-bgt__acts">'
    + `<button type="button" class="gk-btn gk-btn--sm gk-btn--ghost gk-bgt__btn" data-a="cancel">${esc(W.cancel)}</button>`
    + `<button type="button" class="gk-btn gk-btn--sm gk-bgt__btn" data-a="retry">${icon('refresh')}${esc(W.retry)}</button>`
    + '<button type="button" class="gk-btn gk-btn--sm gk-btn--primary gk-bgt__btn" data-a="action"></button>'
    + '</div></div>'
    + '<div class="gk-bgt__corner">'
    + `<button type="button" class="gk-bgt__x" data-a="min" aria-label="${esc(W.minimize)}">${icon('minus')}</button>`
    + `<button type="button" class="gk-bgt__x" data-a="close" aria-label="${esc(W.close)}">${icon('close')}</button>`
    + '</div></div>'
    + `<button type="button" class="gk-bgt__pill" aria-expanded="false">${RING}<span class="gk-bgt__pmark" aria-hidden="true"></span><span class="gk-bgt__plabel"></span></button>`;
  const q = (s) => el.querySelector(s);
  const card = q('.gk-bgt__card'), pill = q('.gk-bgt__pill');
  const T = { ico: q('.gk-bgt__ico'), title: q('.gk-bgt__title'), pct: q('.gk-bgt__pct'), bar: q('.gk-bgt__bar'), sub: q('.gk-bgt__sub'),
    cancel: q('[data-a="cancel"]'), retry: q('[data-a="retry"]'), action: q('[data-a="action"]'), min: q('[data-a="min"]'), close: q('[data-a="close"]'),
    rfg: q('.gk-bgt__rfg'), plabel: q('.gk-bgt__plabel'), pmark: q('.gk-bgt__pmark') };
  const fill = T.bar.firstElementChild;

  let status = 'running', value = null, sub = o.sub || '', title = o.title || W.working, minimized = !!o.minimized, dead = false;
  let actionLabel = o.action || '', onAction = o.onAction, ctrl = null, hideT = 0, hideLeft = 0, hideAt = 0, held = false;
  let t0 = 0, p0 = 0, etaText = '', etaAt = 0, lastSay = 0, lastQuarter = 0;

  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const fmtLeft = (ms) => {
    const s = Math.max(1, Math.round(ms / 1000));
    if (s < 60) return W.sec(s < 10 ? s : Math.round(s / 5) * 5);
    const m = Math.round(s / 60);
    return m < 60 ? W.min(m) : W.hour(Math.floor(m / 60), m % 60);
  };
  const stateText = () => (status === 'done' ? W.done : status === 'error' ? W.failedShort : value == null ? (o.short || W.working) : `${Math.round(value * 100)}%`);

  /* ---------- drawing ---------- */
  const setIcon = () => {
    T.ico.classList.toggle('gk-is-good', status === 'done');
    T.ico.classList.toggle('gk-is-bad', status === 'error');
    T.ico.innerHTML = status === 'done' ? TICK : icon(status === 'error' ? 'alert' : o.icon || 'download');
    T.pmark.innerHTML = status === 'done' ? TICK : status === 'error' ? icon('alert') : '';
  };
  const drawTick = () => {
    if (RM()) return;
    el.querySelectorAll('.gk-bgt__tick path').forEach((p) => g.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out', delay: 0.1 }));
    g.fromTo(T.ico, { scale: 0.6 }, { scale: 1, duration: 0.55, ease: 'back.out(2.6)', clearProps: 'transform' });
  };
  const paint = (animate = true) => {
    el.dataset.s = status;
    el.classList.toggle('gk-is-still', RM());
    el.setAttribute('aria-label', title);
    if (T.title.textContent !== title) T.title.textContent = title;
    const indet = status === 'running' && value == null;
    T.bar.classList.toggle('gk-is-indet', indet);
    T.pct.textContent = status === 'running' && value != null ? `${Math.round(value * 100)}%` : '';
    T.bar.setAttribute('aria-label', title);
    if (indet) { T.bar.removeAttribute('aria-valuenow'); g.killTweensOf(fill); g.set(fill, { scaleX: 1 }); }
    else {
      const f = status === 'running' ? value : 1;
      T.bar.setAttribute('aria-valuenow', String(Math.round(f * 100)));
      g.to(fill, { scaleX: f, duration: animate ? D(0.45) : 0, ease: 'power2.out', overwrite: true });
    }
    const line = [sub, status === 'running' && o.eta ? etaText : ''].filter(Boolean).join(' · ');
    if (T.sub.textContent !== line) T.sub.textContent = line;
    T.sub.hidden = !line;
    T.cancel.hidden = !(status === 'running' && o.cancel);
    T.retry.hidden = !(status === 'error' && (o.run || o.onRetry));
    T.action.hidden = !(status === 'done' && actionLabel);
    if (actionLabel && T.action.textContent !== actionLabel) T.action.textContent = actionLabel;
    T.close.hidden = status === 'running';
    q('.gk-bgt__acts').hidden = T.cancel.hidden && T.retry.hidden && T.action.hidden;
    // the pill
    T.plabel.textContent = stateText();
    pill.setAttribute('aria-label', W.show(title, stateText()));
    pill.classList.toggle('gk-is-indet', indet);
    const rf = indet ? 0.28 : status === 'running' ? value : 1;
    g.to(T.rfg, { attr: { 'stroke-dashoffset': RING_LEN * (1 - rf) }, duration: animate ? D(0.45) : 0, ease: 'power2.out', overwrite: true });
  };
  const updateEta = (v) => {
    if (!o.eta || v == null) { etaText = ''; return; }
    const t = now();
    if (!t0 || v < p0) { t0 = t; p0 = v; etaText = ''; return; }
    const dv = v - p0, dt = t - t0;
    if (dt < 1500 || dv < 0.02 || v >= 1) { if (v >= 1) etaText = ''; return; }
    if (t - etaAt < 900 && etaText) return;   // change the text at most about once a second
    etaAt = t;
    etaText = W.left(fmtLeft((dt / dv) * (1 - v)));
  };

  /* ---------- card ↔ pill ---------- */
  const morph = (toPill, focus) => {
    if (minimized === toPill && el.classList.contains('gk-is-min') === toPill) return;
    minimized = toPill;
    const a = el.getBoundingClientRect();
    el.classList.toggle('gk-is-min', toPill);
    card.hidden = toPill; pill.hidden = !toPill;
    pill.setAttribute('aria-expanded', String(!toPill));
    if (focus) (toPill ? pill : T.min).focus({ preventScroll: true });
    if (RM() || !el.isConnected || !a.width) return;
    const b = el.getBoundingClientRect();
    g.killTweensOf(el);
    g.fromTo(el, { width: a.width, height: a.height }, { width: b.width, height: b.height, duration: 0.42, ease: 'power3.inOut', clearProps: 'width,height' });
    g.fromTo(toPill ? pill : card, { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.16, ease: 'power1.out', clearProps: 'opacity' });
  };

  /* ---------- auto hide (paused while hovered / focused) ---------- */
  const clearHide = () => { clearTimeout(hideT); hideT = 0; };
  const armHide = (ms) => {
    clearHide();
    if (!ms || status !== 'done') return;
    hideLeft = ms; hideAt = Date.now();
    if (!held) hideT = setTimeout(() => api.close(), ms);
  };
  const hold = () => { if (held) return; held = true; if (hideT) { clearHide(); hideLeft = Math.max(1500, hideLeft - (Date.now() - hideAt)); } };
  const letGo = () => { if (!held) return; held = false; if (status === 'done' && hideLeft) armHide(Math.max(1500, hideLeft)); };
  const onEnter = () => hold();
  const onLeave = () => { if (!el.contains(document.activeElement)) letGo(); };
  const onFocusIn = () => hold();
  const onFocusOut = (e) => { if (!el.contains(e.relatedTarget) && !el.matches(':hover')) letGo(); };

  /* ---------- clicks ---------- */
  const onClick = (e) => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b === pill) { api.expand(true); return; }
    const a = b.dataset.a;
    if (a === 'min') api.minimize(true);
    else if (a === 'close') api.close();
    else if (a === 'cancel') { ctrl?.abort(); o.onCancel?.(api); api.close(true); }
    else if (a === 'retry') {
      M.pop(b);
      o.onRetry?.(api);
      if (o.run) { status = 'running'; value = null; sub = o.sub || ''; title = o.title || W.working; t0 = 0; etaText = ''; lastQuarter = 0; setIcon(); paint(); go(); }
    } else if (a === 'action') { onAction?.(api); api.close(); }
  };
  el.addEventListener('click', onClick);
  el.addEventListener('pointerenter', onEnter);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('focusin', onFocusIn);
  el.addEventListener('focusout', onFocusOut);

  const go = () => {
    if (!o.run) return;
    ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const mine = ctrl;
    let job;
    try { job = Promise.resolve(o.run(api)); } catch (err) { job = Promise.reject(err); }   // starts at once, so task.signal is there from the first line
    job.then(
      () => { if (!dead && ctrl === mine && status === 'running') api.done(); },
      (err) => { if (dead || ctrl !== mine || mine?.signal.aborted || status !== 'running') return; api.fail(typeof err === 'string' ? err : err?.message || ''); },
    );
  };

  const remove = () => {
    dead = true; clearHide();
    [el, fill, T.rfg, T.ico, card, pill, ...el.querySelectorAll('.gk-bgt__tick path')].forEach((x) => g.killTweensOf(x));
    el.removeEventListener('click', onClick);
    el.removeEventListener('pointerenter', onEnter); el.removeEventListener('pointerleave', onLeave);
    el.removeEventListener('focusin', onFocusIn); el.removeEventListener('focusout', onFocusOut);
    el.remove();
    if (!stack.children.length) stack.remove();
  };

  const api = {
    el,
    get status() { return status; },
    get value() { return value; },
    get minimized() { return minimized; },
    get signal() { return ctrl?.signal; },
    progress(n, text) {
      if (status !== 'running') return api;
      value = n == null ? null : Math.max(0, Math.min(1, +n || 0));
      if (text !== undefined) sub = text || '';
      updateEta(value);
      paint();
      // say it every quarter, but not more often than every 8 s
      if (value != null) {
        const qn = Math.floor(value * 4);
        if (qn > lastQuarter && qn < 4) { lastQuarter = qn; if (Date.now() - lastSay > 8000) { lastSay = Date.now(); announce(W.sayAt(title, qn * 25)); } }
      }
      return api;
    },
    done(d = {}) {
      if (status === 'closed' || dead) return api;
      ctrl = null;
      status = 'done'; value = 1;
      title = d.title || o.doneTitle || W.done;
      // without a new line, the card keeps saying what finished ("Exporting report")
      sub = d.sub !== undefined ? d.sub : o.doneSub !== undefined ? o.doneSub : (o.title || '').replace(/(…|\.\.\.)\s*$/, '');
      if (d.action !== undefined) actionLabel = d.action;
      if (d.onAction) onAction = d.onAction;
      etaText = '';
      setIcon(); paint(); drawTick();
      announce(W.sayDone(o.title || title));
      o.onDone?.(api);
      armHide(d.autoHide ?? o.autoHide);
      return api;
    },
    fail(message = '') {
      if (status === 'closed' || dead) return api;
      ctrl = null;
      status = 'error';
      sub = message || W.failed;
      etaText = '';
      setIcon(); paint();
      if (!RM()) M.shake(minimized ? pill : card);
      announce(W.sayFailed(o.title || title, message));
      o.onFail?.(message, api);
      return api;
    },
    minimize(focus = false) { if (!dead) morph(true, focus); return api; },
    expand(focus = false) { if (!dead) morph(false, focus); return api; },
    close(cancelled = false) {
      if (dead || status === 'closed') return api;
      const was = status;
      status = 'closed'; clearHide();
      if (was === 'running' && !cancelled) ctrl?.abort();
      o.onClose?.(api);
      if (RM()) { remove(); return api; }
      g.killTweensOf(el);
      g.to(el, { height: 0, opacity: 0, scale: 0.94, marginTop: -8, paddingTop: 0, paddingBottom: 0, borderWidth: 0, duration: 0.32, ease: 'power2.in', onComplete: remove });
      return api;
    },
    destroy() { if (!dead) { ctrl?.abort(); remove(); } },
  };

  // first look
  if (o.progress != null) value = Math.max(0, Math.min(1, +o.progress || 0));
  setIcon();
  el.classList.toggle('gk-is-min', minimized);
  card.hidden = minimized; pill.hidden = !minimized;
  pill.setAttribute('aria-expanded', String(!minimized));
  g.set(fill, { scaleX: 0, transformOrigin: '0 50%' });
  stack.appendChild(el);
  paint(false);
  if (value != null) { updateEta(value); g.fromTo(fill, { scaleX: 0 }, { scaleX: value, duration: D(0.5), ease: 'power2.out' }); }
  if (!RM()) g.fromTo(el, { height: 0, opacity: 0, y: 14, scale: 0.96 }, { height: 'auto', opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity,transform' });
  announce(W.sayStart(title));
  // too many open cards in this corner: the oldest running ones shrink to pills
  if (o.maxCards > 0) {
    const max = innerWidth <= 560 ? Math.min(2, o.maxCards) : o.maxCards;
    const open = [...stack.children].filter((x) => x !== el && x.__bgt && !x.__bgt.minimized && x.__bgt.status === 'running');
    const extra = open.length + (minimized ? 0 : 1) - max;
    open.slice(0, Math.max(0, extra)).forEach((x) => x.__bgt.minimize());
  }
  el.__bgt = api;
  go();
  return api;
}
