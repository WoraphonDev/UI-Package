/* Upload queue: one panel that looks after many uploads at once, wherever the files came from (a drop zone,
   a file picker, a camera, a sync). It is not a drop zone: you hand it files with add() and your own upload
   function, and it runs them a few at a time (`parallel`), the rest wait as "Queued".
   The header sums it up, "Uploading 3 of 8 · 45%", with one bar for everything, how much is done, the speed and
   the time left, and buttons to pause all / resume all and cancel all. Each row shows an icon for the file type,
   the name, the size, its own bar and speed, and its own pause / resume, retry (when it failed) and remove.
   New rows open up into the list; a finished row pops a tick and then folds away into a "5 done" group at the
   bottom (open it to see them); the header's arrow folds the whole list so only the summary stays.
   Pausing stops the upload (its signal aborts) and frees the slot; resuming starts it again and tells your
   upload function how far it had got (resumeFrom), so it can carry on if your server allows that.
   Screen readers hear when a file is done or fails and when everything is finished, not every percent.
   With reduced motion rows appear and fold without movement. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, D, $$ } = M;
const KB = 1024, MB = KB * KB, GB = MB * KB;

/** 2400000 → "2.3 MB" */
const fmtBytes = (b) => {
  b = Math.max(0, +b || 0);
  const one = (v, u) => `${v >= 10 ? Math.round(v) : Math.round(v * 10) / 10} ${u}`;
  return b < KB ? `${Math.round(b)} B` : b < MB ? one(b / KB, 'KB') : b < GB ? one(b / MB, 'MB') : one(b / GB, 'GB');
};
/** ms → "40 s" / "2 min" / "1 h 5 min", in the words given */
const fmtLeft = (ms, W) => {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return W.sec(s < 10 ? s : Math.round(s / 5) * 5);
  const m = Math.round(s / 60);
  return m < 60 ? W.min(m) : W.hour(Math.floor(m / 60), m % 60);
};
const WORDS = {
  label: 'Uploads',
  empty: 'No uploads yet',
  uploading: (k, n, pct) => `Uploading ${k} of ${n} · ${pct}%`,
  paused: (done, n) => `Paused · ${done} of ${n} done`,
  allDone: (n) => `${n} ${n === 1 ? 'upload' : 'uploads'} complete`,
  someFailed: (done, failed) => `${done} uploaded · ${failed} failed`,
  sizes: (done, total) => `${done} of ${total}`,
  left: (t) => `${t} left`,
  sec: (n) => `${n} s`,
  min: (n) => `${n} min`,
  hour: (h, m) => `${h} h ${m} min`,
  speed: (s) => `${s}/s`,
  queued: 'Queued',
  pausedRow: 'Paused',
  done: 'Uploaded',
  failed: 'Failed',
  total: 'All uploads',
  pauseAll: 'Pause all',
  resumeAll: 'Resume all',
  cancelAll: 'Cancel all',
  collapse: 'Hide the list',
  expand: 'Show the list',
  pause: (name) => `Pause ${name}`,
  resume: (name) => `Resume ${name}`,
  retry: (name) => `Retry ${name}`,
  remove: (name) => `Remove ${name}`,
  doneGroup: (n) => `${n} done`,
  sayDone: (name) => `${name} uploaded`,
  sayFailed: (name, why) => `${name} failed${why ? `: ${why}` : ''}`,
  sayAll: (n) => `All ${n} uploads finished`,
  sayAdded: (n) => `${n} ${n === 1 ? 'file' : 'files'} added to the queue`,
};
const KIND_ICON = { image: 'image', pdf: 'file', sheet: 'table', archive: 'box', media: 'play', doc: 'file' };
const kindOf = (f) => {
  const t = (f.type || '').toLowerCase(), ext = ((f.name || '').split('.').pop() || '').toLowerCase();
  if (t.startsWith('image/') || /^(jpe?g|png|gif|webp|heic|svg|avif)$/.test(ext)) return 'image';
  if (t === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (/sheet|excel|csv/.test(t) || /^(xlsx?|csv|ods|numbers)$/.test(ext)) return 'sheet';
  if (/zip|compressed|tar|rar|7z/.test(t) || /^(zip|rar|7z|tar|gz)$/.test(ext)) return 'archive';
  if (t.startsWith('video/') || t.startsWith('audio/') || /^(mp4|mov|webm|mp3|wav|m4a)$/.test(ext)) return 'media';
  return 'doc';
};
const OPEN = ['queued', 'uploading', 'paused'];
let seq = 0;

/**
 * const q = uploadQueue(el, {
 *   upload: (file, { progress, signal, id, resumeFrom, attempt }) => Promise,
 *                        // call progress(0…1) or progress(loadedBytes, totalBytes); stop when signal aborts
 *                        // (pause, remove, cancel); resumeFrom is how far it got before a pause (0…1).
 *                        // Without upload, nothing runs: drive rows yourself with q.progress / q.done / q.fail.
 *   parallel: 2,         // uploads at the same time; the rest wait as "Queued"
 *   fold: true,          // finished rows fold into a "5 done" group
 *   foldDelay: 1200,     // ms a finished row stays in the list first
 *   collapsed: false,    // start with the list folded (only the header)
 *   format: (bytes) => '2.4 MB',   // sizes and speeds
 *   words: { label, empty, uploading(k, n, pct), paused(done, n), allDone(n), someFailed(done, failed), sizes(done, total),
 *            left(t), sec(n), min(n), hour(h, m), speed(s), queued, pausedRow, done, failed, total, pauseAll, resumeAll, cancelAll, collapse, expand,
 *            pause(name), resume(name), retry(name), remove(name), doneGroup(n), sayDone(name), sayFailed(name, why),
 *            sayAll(n), sayAdded(n) },
 *   onChange(items, q),  // an item was added, removed or changed status (not on every percent)
 *   onProgress(items, { pct, done, total, speed, left }, q),   // at most once a frame while bytes move
 *   onDone(items, q),    // nothing is queued, uploading or paused any more
 *   onError(item, error, q),
 * })
 * q.add(files | [{ name, size, type }]) → the new items · q.value / q.items → [{ id, name, size, type, kind, status, progress, error, result, file }]
 *   status: 'queued' | 'uploading' | 'paused' | 'done' | 'error'
 * q.pause(id) · q.resume(id) · q.retry(id) · q.remove(id) · q.pauseAll() · q.resumeAll() · q.cancelAll() · q.clearDone()
 * q.progress(id, f) · q.done(id, result) · q.fail(id, message) (drive a row by hand) · q.collapse(on) · q.busy · q.el · q.destroy()
 */
export const uploadQueue = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  let o = { upload: null, parallel: 2, fold: true, foldDelay: 1200, collapsed: false, format: fmtBytes, words: null,
    onChange: null, onProgress: null, onDone: null, onError: null, ...opts };
  let W = { ...WORDS, ...o.words };
  const fmt = (n) => (o.format || fmtBytes)(n);
  const items = [];
  let dead = false, raf = 0, collapsed = !!o.collapsed, groupOpen = false, wasBusy = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) fn(); }, ms); timers.add(t); return t; };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  el.innerHTML = `<section class="gk-upq${collapsed ? ' gk-is-collapsed' : ''}" aria-label="${esc(W.label)}" tabindex="-1">`
    + '<div class="gk-upq__head"><span class="gk-upq__hico" aria-hidden="true"></span>'
    + '<div class="gk-upq__htext"><b class="gk-upq__title"></b><small class="gk-upq__meta"></small></div>'
    + '<div class="gk-upq__hbtns">'
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-upq__hbtn" data-a="toggleAll"></button>`
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-upq__hbtn" data-a="cancelAll" aria-label="${esc(W.cancelAll)}" data-tip="${esc(W.cancelAll)}">${icon('close')}</button>`
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-upq__hbtn gk-upq__fold" data-a="collapse" aria-expanded="${!collapsed}">${icon('down')}</button>`
    + '</div></div>'
    + `<span class="gk-upq__total" role="progressbar" aria-label="${esc(W.total)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></span>`
    + `<div class="gk-upq__body"${collapsed ? ' hidden' : ''}><ul class="gk-upq__list" role="list"></ul>`
    + '<div class="gk-upq__group" hidden><button type="button" class="gk-upq__gbtn" aria-expanded="false"><span class="gk-upq__gico" aria-hidden="true">' + icon('check') + '</span><span class="gk-upq__gtext"></span>' + icon('down') + '</button>'
    + '<ul class="gk-upq__glist" role="list" hidden></ul></div></div>'
    + '<span class="gk-upq__sr" aria-live="polite"></span></section>';
  const root = el.firstElementChild;
  const $ = (s) => root.querySelector(s);
  const head = { ico: $('.gk-upq__hico'), title: $('.gk-upq__title'), meta: $('.gk-upq__meta'), toggle: $('[data-a="toggleAll"]'), cancel: $('[data-a="cancelAll"]'), fold: $('[data-a="collapse"]') };
  const total = $('.gk-upq__total'), totalFill = total.firstElementChild;
  const body = $('.gk-upq__body'), list = $('.gk-upq__list'), group = $('.gk-upq__group'), gbtn = $('.gk-upq__gbtn'), glist = $('.gk-upq__glist'), sr = $('.gk-upq__sr');
  g.set(totalFill, { scaleX: 0, transformOrigin: '0 50%' });

  const say = (t) => { sr.textContent = ''; later(() => { sr.textContent = t; }, 60); };
  const find = (id) => items.find((x) => x.id === id);
  const view = (it) => ({ id: it.id, name: it.name, size: it.size, type: it.type, kind: it.kind, status: it.status, progress: it.progress, error: it.error, result: it.result, file: it.file });
  const snapshot = () => items.map(view);
  const changed = () => o.onChange?.(snapshot(), api);

  /* ---------- totals ---------- */
  const sums = () => {
    let size = 0, done = 0, speed = 0, nDone = 0, nFail = 0, nOpen = 0, nRun = 0, nPaused = 0;
    items.forEach((it) => {
      size += it.size; done += it.status === 'done' ? it.size : it.size * it.progress;
      if (it.status === 'uploading') { speed += it.speed || 0; nRun++; }
      if (it.status === 'done') nDone++;
      if (it.status === 'error') nFail++;
      if (it.status === 'paused') nPaused++;
      if (OPEN.includes(it.status)) nOpen++;
    });
    const pct = size ? Math.min(100, Math.floor((done / size) * 100)) : items.length && nOpen === 0 ? 100 : 0;
    const left = nRun && speed > 0 ? ((size - done) / speed) * 1000 : 0;
    return { size, done, speed, pct, left, nDone, nFail, nOpen, nRun, nPaused, n: items.length };
  };

  /* ---------- header ---------- */
  const paintHead = () => {
    const s = sums();
    let title, tone = '', ic = 'upload';
    if (!s.n) { title = W.empty; }
    else if (s.nOpen && s.nPaused === s.nOpen) { title = W.paused(s.nDone, s.n); tone = 'paused'; ic = 'pause'; }
    else if (s.nOpen) { title = W.uploading(Math.min(s.n, s.nDone + s.nFail + 1), s.n, s.pct); }
    else if (s.nFail) { title = W.someFailed(s.nDone, s.nFail); tone = 'warn'; ic = 'alert'; }
    else { title = W.allDone(s.nDone); tone = 'good'; ic = 'check'; }
    if (head.title.textContent !== title) head.title.textContent = title;
    const bits = !s.n ? [] : [W.sizes(fmt(s.done), fmt(s.size)), s.nRun && s.speed > 0 ? W.speed(fmt(s.speed)) : '', s.left > 0 ? W.left(fmtLeft(s.left, W)) : ''].filter(Boolean);
    const meta = bits.join(' · ');
    if (head.meta.textContent !== meta) head.meta.innerHTML = bits.map((b) => `<span>${esc(b)}</span>`).join(' · ');   // each bit stays on one line
    head.meta.hidden = !meta;
    if (root.dataset.tone !== tone) {
      root.dataset.tone = tone;
      head.ico.innerHTML = icon(ic);
      if (tone === 'good' || tone === 'warn') M.pop(head.ico);
    }
    // pause all / resume all
    const anyRun = items.some((it) => it.status === 'queued' || it.status === 'uploading');
    const anyPaused = items.some((it) => it.status === 'paused');
    head.toggle.hidden = !anyRun && !anyPaused;
    const mode = anyRun ? 'pause' : 'resume';
    if (head.toggle.dataset.mode !== mode) {
      head.toggle.dataset.mode = mode;
      head.toggle.innerHTML = icon(mode === 'pause' ? 'pause' : 'play');
      const lab = mode === 'pause' ? W.pauseAll : W.resumeAll;
      head.toggle.setAttribute('aria-label', lab); head.toggle.dataset.tip = lab;
    }
    head.cancel.hidden = !items.some((it) => OPEN.includes(it.status) || it.status === 'error');
    const fl = collapsed ? W.expand : W.collapse;
    head.fold.setAttribute('aria-label', fl); head.fold.dataset.tip = fl;
    head.fold.hidden = !s.n;
    total.setAttribute('aria-valuenow', String(s.pct));
    total.hidden = !s.n;
    g.to(totalFill, { scaleX: s.pct / 100, duration: D(0.4), ease: 'power2.out', overwrite: true });
    // the done group
    const folded = items.filter((it) => it.folded).length;
    group.hidden = !folded;
    $('.gk-upq__gtext').textContent = W.doneGroup(folded);
    return s;
  };

  /* ---------- rows ---------- */
  const rowHTML = (it) => `<li class="gk-upq__row" data-id="${esc(it.id)}">`
    + `<span class="gk-upq__ico gk-upq__ico--${it.kind}" aria-hidden="true">${icon(KIND_ICON[it.kind] || 'file')}</span>`
    + '<div class="gk-upq__info"><div class="gk-upq__line">'
    + `<span class="gk-upq__name" title="${esc(it.name)}">${esc(it.name)}</span><span class="gk-upq__pct"></span></div>`
    + `<span class="gk-upq__bar" role="progressbar" aria-label="${esc(it.name)}" aria-valuemin="0" aria-valuemax="100"><i></i></span>`
    + '<small class="gk-upq__sub"></small></div>'
    + '<div class="gk-upq__acts">'
    + '<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-upq__btn" data-a="toggle"></button>'
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-upq__btn" data-a="retry" aria-label="${esc(W.retry(it.name))}">${icon('refresh')}</button>`
    + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-upq__btn" data-a="remove" aria-label="${esc(W.remove(it.name))}">${icon('close')}</button>`
    + '</div></li>';
  const paintRow = (it) => {
    const r = it.row; if (!r) return;
    if (r.dataset.s !== it.status) {
      const was = r.dataset.s;
      r.dataset.s = it.status;
      const tg = r.querySelector('[data-a="toggle"]');
      const canToggle = it.status === 'queued' || it.status === 'uploading' || it.status === 'paused';
      tg.hidden = !canToggle;
      if (canToggle) {
        const paused = it.status === 'paused';
        tg.innerHTML = icon(paused ? 'play' : 'pause');
        tg.setAttribute('aria-label', paused ? W.resume(it.name) : W.pause(it.name));
      }
      const rt = r.querySelector('[data-a="retry"]');
      rt.hidden = it.status !== 'error';
      rt.setAttribute('aria-label', W.retry(it.name));
      r.querySelector('[data-a="remove"]').setAttribute('aria-label', W.remove(it.name));
      // focus was on a button that just went away: keep it in the row
      const act = document.activeElement;
      if (act && r.contains(act) && act.hidden) r.querySelector('.gk-upq__btn:not([hidden])')?.focus({ preventScroll: true });
      const ico = r.querySelector('.gk-upq__ico');
      if (it.status === 'done') { ico.innerHTML = icon('check'); if (was) M.pop(ico); }
      else if (it.status === 'error') { ico.innerHTML = icon('alert'); if (was) M.shake(r.querySelector('.gk-upq__info')); }
      else if (was === 'done' || was === 'error') ico.innerHTML = icon(KIND_ICON[it.kind] || 'file');
    }
    const pct = Math.floor(it.progress * 100);
    const pctText = it.status === 'uploading' || it.status === 'paused' ? `${pct}%` : '';
    const pe = r.querySelector('.gk-upq__pct'); if (pe.textContent !== pctText) pe.textContent = pctText;
    const sub = it.status === 'uploading' ? [fmt(it.size), it.speed > 0 ? W.speed(fmt(it.speed)) : ''].filter(Boolean).join(' · ')
      : it.status === 'queued' ? `${fmt(it.size)} · ${W.queued}`
      : it.status === 'paused' ? `${W.sizes(fmt(it.size * it.progress), fmt(it.size))} · ${W.pausedRow}`
      : it.status === 'done' ? `${fmt(it.size)} · ${W.done}`
      : `${W.failed}${it.error ? ` · ${it.error}` : ''}`;
    const se = r.querySelector('.gk-upq__sub'); if (se.textContent !== sub) se.textContent = sub;
    const bar = r.querySelector('.gk-upq__bar');
    bar.setAttribute('aria-valuenow', String(it.status === 'done' ? 100 : pct));
    const f = it.status === 'done' ? 1 : it.progress;
    if (r.__f !== f) { r.__f = f; g.to(bar.firstElementChild, { scaleX: f, duration: D(0.3), ease: 'power2.out', overwrite: true }); }
  };
  const openRow = (r, into) => {
    into.append(r);
    if (RM()) return;
    g.fromTo(r, { height: 0, opacity: 0, y: -6 }, { height: 'auto', opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity,transform' });
  };
  const closeRow = (r, then) => {
    g.killTweensOf(r);
    if (RM() || !r.isConnected || !r.offsetHeight) { then(); return; }
    g.to(r, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, duration: 0.32, ease: 'power2.inOut', onComplete: then });
  };
  const makeRow = (it) => {
    const tmp = document.createElement('ul'); tmp.innerHTML = rowHTML(it);
    const r = tmp.firstElementChild;
    g.set(r.querySelector('.gk-upq__bar i'), { scaleX: it.progress, transformOrigin: '0 50%' });
    r.__f = it.progress;
    it.row = r; paintRow(it);
    return r;
  };

  /* ---------- repaint, at most once a frame ---------- */
  const dirty = new Set();
  let headDirty = false;
  const flush = () => {
    raf = 0;
    dirty.forEach((it) => paintRow(it)); dirty.clear();
    if (headDirty) {
      headDirty = false;
      const s = paintHead();
      o.onProgress?.(snapshot(), { pct: s.pct, done: s.done, total: s.size, speed: s.speed, left: s.left }, api);
    }
  };
  const schedule = (it) => {
    if (it) dirty.add(it);
    headDirty = true;
    if (!raf && !dead) raf = typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(flush) : setTimeout(flush, 16);
  };
  const paintNow = (it) => { if (it) paintRow(it); paintHead(); };

  /* ---------- running ---------- */
  const setStatus = (it, s) => { it.status = s; paintNow(it); changed(); checkIdle(); };
  const checkIdle = () => {
    const busy = items.some((it) => OPEN.includes(it.status));
    if (wasBusy && !busy && items.length) {
      const s = sums();
      if (!s.nOpen) { say(W.sayAll(s.n)); o.onDone?.(snapshot(), api); }
    }
    wasBusy = busy;
  };
  const pump = () => {
    if (dead || !o.upload) return;
    let running = items.filter((it) => it.status === 'uploading').length;
    for (const it of items) {
      if (running >= Math.max(1, +o.parallel || 1)) break;
      if (it.status === 'queued') { run(it); running++; }
    }
  };
  const run = (it) => {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : { signal: { aborted: false }, abort() { this.signal.aborted = true; } };
    it.ctrl = ctrl; it.attempt = (it.attempt || 0) + 1; it.speed = 0; it.error = '';
    it.lastT = now(); it.lastB = it.size * it.progress;
    const from = it.progress;
    setStatus(it, 'uploading');
    const progress = (a, b) => {
      if (it.ctrl !== ctrl || dead || it.status !== 'uploading') return;
      let f = b ? a / b : +a;
      f = Math.max(0, Math.min(1, f || 0));
      it.progress = f;
      const t = now(), dt = t - it.lastT, bytes = it.size * f;
      if (dt >= 250) {
        const inst = Math.max(0, ((bytes - it.lastB) / dt) * 1000);
        it.speed = it.speed ? it.speed * 0.65 + inst * 0.35 : inst;
        it.lastT = t; it.lastB = bytes;
      }
      schedule(it);
    };
    Promise.resolve()
      .then(() => o.upload(it.file || view(it), { progress, signal: ctrl.signal, id: it.id, resumeFrom: from, attempt: it.attempt }))
      .then((res) => { if (it.ctrl === ctrl && !dead) finishOk(it, res); },
        (err) => { if (it.ctrl !== ctrl || dead || ctrl.signal.aborted) return; finishFail(it, err); });
  };
  const finishOk = (it, res) => {
    it.ctrl = null; it.progress = 1; it.speed = 0; it.result = res;
    setStatus(it, 'done');
    say(W.sayDone(it.name));
    if (o.fold) later(() => foldRow(it), o.foldDelay);
    pump();
  };
  const finishFail = (it, err) => {
    it.ctrl = null; it.speed = 0;
    it.error = typeof err === 'string' ? err : err?.message || '';
    setStatus(it, 'error');
    say(W.sayFailed(it.name, it.error));
    o.onError?.(view(it), err, api);
    pump();
  };
  const stop = (it) => { if (it.ctrl) { const c = it.ctrl; it.ctrl = null; try { c.abort(); } catch { /* already */ } } it.speed = 0; };
  const foldRow = (it) => {
    if (!items.includes(it) || it.status !== 'done' || it.folded || !it.row) return;
    it.folded = true;
    const r = it.row;
    closeRow(r, () => {
      if (dead) return;
      g.set(r, { clearProps: 'all' });
      glist.append(r);
      paintHead();
      M.pop($('.gk-upq__gico'));
    });
  };
  const removeItem = (it, quiet) => {
    const i = items.indexOf(it); if (i < 0) return;
    stop(it); items.splice(i, 1);
    const r = it.row; it.row = null; dirty.delete(it);
    const next = r && (r.nextElementSibling || r.previousElementSibling);
    const hadFocus = r && r.contains(document.activeElement);
    const gone = () => { r?.remove(); paintHead(); };
    if (r) closeRow(r, gone); else gone();
    if (hadFocus) (next?.querySelector('.gk-upq__btn:not([hidden])') || (!head.fold.hidden && items.length ? head.fold : root)).focus({ preventScroll: true });
    paintHead();
    if (!quiet) { changed(); checkIdle(); pump(); }
  };

  /* ---------- clicks ---------- */
  const onClick = (e) => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b === gbtn) { setGroup(!groupOpen); return; }
    const a = b.dataset.a;
    if (a === 'toggleAll') { M.pop(b); b.dataset.mode === 'pause' ? api.pauseAll() : api.resumeAll(); return; }
    if (a === 'cancelAll') { api.cancelAll(); return; }
    if (a === 'collapse') { api.collapse(!collapsed); return; }
    const id = b.closest('.gk-upq__row')?.dataset.id; if (!id) return;
    const it = find(id); if (!it) return;
    if (a === 'toggle') { M.pop(b); it.status === 'paused' ? api.resume(id) : api.pause(id); }
    else if (a === 'retry') { M.pop(b); api.retry(id); }
    else if (a === 'remove') api.remove(id);
  };
  root.addEventListener('click', onClick);

  const setGroup = (on) => {
    groupOpen = on;
    gbtn.setAttribute('aria-expanded', String(on));
    g.killTweensOf(glist);
    if (on) {
      glist.hidden = false;
      if (!RM()) g.fromTo(glist, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'height,opacity' });
    } else if (RM()) glist.hidden = true;
    else g.to(glist, { height: 0, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => { glist.hidden = true; g.set(glist, { clearProps: 'height,opacity' }); } });
    g.to(gbtn.lastElementChild, { rotation: on ? 180 : 0, duration: D(0.3), ease: 'power2.out' });
  };

  const api = {
    el: root,
    get value() { return snapshot(); },
    get items() { return snapshot(); },
    get busy() { return items.some((it) => it.status === 'queued' || it.status === 'uploading'); },
    add(files) {
      const arr = files == null ? [] : typeof files.length === 'number' && !(typeof files === 'string') ? Array.from(files) : [files];
      const added = arr.filter(Boolean).map((f) => {
        const it = { id: f.id != null ? String(f.id) : `upq${++seq}`, file: typeof File !== 'undefined' && f instanceof File ? f : f.file || null,
          name: f.name || 'file', size: Math.max(0, +f.size || 0), type: f.type || '', status: 'queued', progress: 0, error: '', result: undefined };
        it.kind = kindOf(it);
        items.push(it);
        openRow(makeRow(it), list);
        return it;
      });
      if (!added.length) return [];
      if (!RM()) g.from(added.map((it) => it.row.querySelector('.gk-upq__ico')), { scale: 0.6, duration: 0.45, ease: 'back.out(2.2)', stagger: 0.04, clearProps: 'transform' });
      wasBusy = true;
      paintHead(); say(W.sayAdded(added.length)); changed();
      pump();
      return added.map(view);
    },
    pause(id) { const it = find(id); if (!it || !(it.status === 'uploading' || it.status === 'queued')) return api; stop(it); setStatus(it, 'paused'); pump(); return api; },
    resume(id) { const it = find(id); if (!it || it.status !== 'paused') return api; setStatus(it, 'queued'); pump(); return api; },
    retry(id) { const it = find(id); if (!it || it.status !== 'error') return api; it.error = ''; it.progress = 0; it.row && (it.row.__f = -1); setStatus(it, 'queued'); pump(); return api; },
    remove(id) { const it = find(id); if (it) removeItem(it); return api; },
    pauseAll() {
      const list2 = items.filter((it) => it.status === 'uploading' || it.status === 'queued');
      list2.forEach((it) => { stop(it); it.status = 'paused'; paintRow(it); });
      if (list2.length) { paintHead(); changed(); }
      return api;
    },
    resumeAll() {
      const list2 = items.filter((it) => it.status === 'paused');
      list2.forEach((it) => { it.status = 'queued'; paintRow(it); });
      if (list2.length) { paintHead(); changed(); pump(); }
      return api;
    },
    cancelAll() {
      const list2 = items.filter((it) => OPEN.includes(it.status) || it.status === 'error');
      list2.forEach((it) => removeItem(it, true));
      if (list2.length) { changed(); checkIdle(); }
      return api;
    },
    clearDone() { items.filter((it) => it.status === 'done').forEach((it) => removeItem(it, true)); changed(); return api; },
    /* drive a row by hand (when there is no upload function, or the upload runs somewhere else) */
    progress(id, f) {
      const it = find(id); if (!it || it.status === 'done') return api;
      if (it.status !== 'uploading') { it.status = 'uploading'; it.lastT = now(); it.lastB = it.size * it.progress; paintRow(it); changed(); }
      const t = now(), dt = t - (it.lastT || t); f = Math.max(0, Math.min(1, +f || 0));
      if (dt >= 250) { const inst = Math.max(0, ((it.size * f - it.lastB) / dt) * 1000); it.speed = it.speed ? it.speed * 0.65 + inst * 0.35 : inst; it.lastT = t; it.lastB = it.size * f; }
      it.progress = f; schedule(it); return api;
    },
    done(id, result) { const it = find(id); if (it && it.status !== 'done') { stop(it); finishOk(it, result); } return api; },
    fail(id, message) { const it = find(id); if (it && it.status !== 'done') { stop(it); finishFail(it, message || ''); } return api; },
    collapse(on = true) {
      collapsed = !!on;
      root.classList.toggle('gk-is-collapsed', collapsed);
      head.fold.setAttribute('aria-expanded', String(!collapsed));
      g.to(head.fold.querySelector('svg'), { rotation: collapsed ? -90 : 0, duration: D(0.3), ease: 'power2.out' });
      g.killTweensOf(body);
      if (!collapsed) {
        body.hidden = false;
        if (!RM()) g.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'height,opacity' });
      } else if (RM()) body.hidden = true;
      else g.to(body, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => { body.hidden = true; g.set(body, { clearProps: 'height,opacity' }); } });
      paintHead();
      return api;
    },
    update(next = {}) {
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words };
      items.forEach((it) => { if (it.row) { it.row.dataset.s = ''; paintRow(it); } });
      paintHead(); pump();
      return api;
    },
    destroy() {
      dead = true;
      items.forEach(stop);
      timers.forEach(clearTimeout); timers.clear();
      if (raf) (typeof cancelAnimationFrame !== 'undefined' ? cancelAnimationFrame : clearTimeout)(raf);
      root.querySelectorAll('*').forEach((x) => g.killTweensOf(x));
      root.removeEventListener('click', onClick);
      el.innerHTML = '';
    },
  };
  if (collapsed) g.set(head.fold.querySelector('svg'), { rotation: -90 });
  paintHead();
  if (o.items || o.value) api.add(o.items || o.value);
  return api;
};
