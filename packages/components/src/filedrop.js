/* File drop zone: drop files on it, click it (it is a real button), or paste. While files are
   dragged anywhere over the page the zone lights up; right over it, it lifts and glows. Each file
   becomes a row that slides in (one after another), with an icon for its type (a small preview for
   images), its size and a progress bar that fills smoothly while it uploads. A finished upload pops
   a tick; a failed one shows why with Retry. Files that are too big, of the wrong type or one too
   many get a row that says why, the zone shakes and a screen reader hears it. Removed rows fold
   away. You bring the upload function; without one the files are only listed, ready for a form. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const UP = 'upload';
const KB = 1024, MB = KB * KB, GB = MB * KB;

/** 2400000 → "2.3 MB" */
const fmtSize = (b) => {
  b = Math.max(0, +b || 0);
  const one = (v, u) => `${v >= 10 ? Math.round(v) : Math.round(v * 10) / 10} ${u}`;
  return b < KB ? `${b} B` : b < MB ? one(b / KB, 'KB') : b < GB ? one(b / MB, 'MB') : one(b / GB, 'GB');
};
const WORDS = {
  label: 'Files',
  title: 'Drop files here',
  browse: 'or click to browse',
  compact: 'Drop files or click to browse',
  drop: 'Release to add',
  kinds: { image: 'images', video: 'videos', audio: 'audio' },
  /** x: { types: 'PDF, images', size: '2 MB', maxSize, maxFiles, multiple, accept } */
  hint: (x) => [x.types, x.size && `up to ${x.size} each`, x.multiple && x.maxFiles && `${x.maxFiles} files max`].filter(Boolean).join(' · '),
  queued: 'Waiting',
  uploading: (pct) => `${pct}%`,
  done: 'Uploaded',
  ready: '',
  failed: 'Upload failed',
  cancelled: 'Cancelled',
  retry: 'Retry',
  cancel: 'Cancel upload',
  remove: 'Remove',
  tooBig: (max) => `Too big — the limit is ${max}`,
  wrongType: 'This type of file isn’t allowed',
  tooMany: (n) => `Only ${n} ${n === 1 ? 'file' : 'files'} allowed`,
  added: (n) => `${n} ${n === 1 ? 'file' : 'files'} added`,
  removed: (name) => `${name} removed`,
  uploaded: (name) => `${name} uploaded`,
  problem: (name, why) => `${name}: ${why}`,
  size: fmtSize,
};
const ICONS = { image: 'image', pdf: 'file', sheet: 'table', archive: 'box', media: 'play', doc: 'file' };
let seq = 0;

/** Does a file match an accept string like '.pdf,image/*'? */
const accepts = (file, accept) => {
  if (!accept) return true;
  const name = (file.name || '').toLowerCase(), type = (file.type || '').toLowerCase();
  return accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a);
};
/** '.pdf,image/*' → 'PDF, images' (for the hint). */
const typesText = (accept, kinds) => {
  const out = [...new Set(String(accept || '').split(',').map((a) => a.trim().toLowerCase()).filter(Boolean).map((a) => {
    if (a.startsWith('.')) return a.slice(1).toUpperCase();
    const [major, minor] = a.split('/');
    if (minor === '*') return kinds[major] || major;
    return (minor || major).replace(/^x-/, '').split(/[.+-]/)[0].toUpperCase();
  }))].join(', ');
  return out.charAt(0).toUpperCase() + out.slice(1);
};
const kindOf = (f) => {
  const t = (f.type || '').toLowerCase(), ext = ((f.name || '').split('.').pop() || '').toLowerCase();
  if (t.startsWith('image/')) return 'image';
  if (t === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (/sheet|excel|csv/.test(t) || /^(xlsx?|csv|ods|numbers)$/.test(ext)) return 'sheet';
  if (/zip|compressed|tar|rar|7z/.test(t) || /^(zip|rar|7z|tar|gz)$/.test(ext)) return 'archive';
  if (t.startsWith('video/') || t.startsWith('audio/')) return 'media';
  return 'doc';
};

/**
 * const fd = fileDrop(el, {
 *   accept: '.pdf,image/*',   // like <input accept> ('' = anything)
 *   multiple: true,           // false: one file; a new one replaces it
 *   maxSize: 10 * 1024 * 1024,   // bytes per file (0 = no limit)
 *   maxFiles: 0,              // most files (0 = no limit)
 *   upload: async (file, { progress, signal, id }) => result,   // call progress(0…1); without it files are only listed
 *   auto: true,               // start uploading as files are added (false: call fd.upload())
 *   concurrent: 3,            // uploads at the same time
 *   compact: false,           // a slim one-line zone
 *   words: { title, browse, compact, drop, hint, kinds, queued, uploading, done, ready, failed, cancelled,
 *            retry, cancel, remove, tooBig, wrongType, tooMany, added, removed, uploaded, problem, size },
 *   onChange(files, fd), onError({ id, file, name, reason, message, error }, fd)
 *          // reason: 'type' | 'size' | 'count' | 'upload'
 * })
 * fd.files → [{ id, file, name, size, type, status: 'queued'|'uploading'|'done'|'error', progress, error, reason, result }]
 * fd.value (results of finished uploads, or the File objects when there is no upload) · fd.busy
 * fd.add(files) · fd.remove(id) · fd.retry(id) · fd.cancel(id) · fd.clear() · fd.browse() · fd.upload() → Promise · fd.destroy()
 */
export const fileDrop = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { accept: '', multiple: true, maxSize: 0, maxFiles: 0, upload: null, auto: true, concurrent: 3, compact: false, words: null, onChange: null, onError: null, ...opts };
  const W = { ...WORDS, ...o.words, kinds: { ...WORDS.kinds, ...o.words?.kinds } };
  const id = `gk-fd${++seq}`;
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const hintText = typeof W.hint === 'function'
    ? W.hint({ types: typesText(o.accept, W.kinds), size: o.maxSize ? W.size(o.maxSize) : '', maxSize: o.maxSize, maxFiles: o.multiple ? o.maxFiles : 1, multiple: o.multiple, accept: o.accept })
    : W.hint;

  el.innerHTML = `<div class="gk-fd${o.compact ? ' gk-fd--compact' : ''}${o.upload ? '' : ' gk-fd--local'}">`
    + `<input class="gk-fd__input" type="file" tabindex="-1" aria-hidden="true"${o.accept ? ` accept="${esc(o.accept)}"` : ''}${o.multiple ? ' multiple' : ''}>`
    + `<button type="button" class="gk-fd__zone"><span class="gk-fd__ico">${icon(UP)}</span>`
    + `<span class="gk-fd__words"><span class="gk-fd__txt"><b class="gk-fd__title">${esc(o.compact ? W.compact : W.title)}</b>${o.compact ? '' : `<span class="gk-fd__browse">${esc(W.browse)}</span>`}`
    + `${hintText ? `<small class="gk-fd__hint">${esc(hintText)}</small>` : ''}</span>`
    + `<span class="gk-fd__drop" aria-hidden="true">${esc(W.drop)}</span></span></button>`
    + `<ul class="gk-fd__list" role="list" aria-label="${esc(W.label)}"></ul>`
    + '<span class="gk-fd__sr" role="status"></span></div>';
  const root = el.firstElementChild, zone = root.querySelector('.gk-fd__zone'), input = root.querySelector('.gk-fd__input');
  const list = root.querySelector('.gk-fd__list'), ico = root.querySelector('.gk-fd__ico'), sr = root.querySelector('.gk-fd__sr');

  /** @type {{ id, file, name, size, type, kind, status, progress, error, reason, result, url, el, ac, go, err }[]} */
  let items = [];
  let active = 0, waiters = [], depth = 0, pageT = 0, sayT = 0, made = 0;
  const say = (t) => { clearTimeout(sayT); sr.textContent = ''; sayT = setTimeout(() => { sr.textContent = t; }, 30); };
  const byId = (x) => items.find((i) => i.id === x);
  const pub = (x) => ({ id: x.id, file: x.file, name: x.name, size: x.size, type: x.type, status: x.status, progress: x.progress, error: x.error, reason: x.reason, result: x.result });
  const counted = () => items.filter((x) => !['type', 'size', 'count'].includes(x.reason)).length;
  const changed = () => { root.classList.toggle('gk-has-files', items.length > 0); o.onChange?.(items.map(pub), api); };

  /* ---------- rows ---------- */
  const rowHTML = (x) => {
    const ext = (x.name.includes('.') ? x.name.split('.').pop() : '').slice(0, 4).toUpperCase();
    const n = esc(x.name);
    return `<li class="gk-fd__row" data-id="${x.id}"><div class="gk-fd__card">`
      + `<span class="gk-fd__thumb gk-fd__thumb--${x.kind}">${x.url ? `<img alt="" src="${esc(x.url)}" decoding="async">` : `${icon(ICONS[x.kind])}${ext ? `<b class="gk-fd__ext">${esc(ext)}</b>` : ''}`}</span>`
      + `<span class="gk-fd__meta"><span class="gk-fd__name" title="${n}">${n}</span>`
      + `<span class="gk-fd__sub"><span class="gk-fd__size">${esc(W.size(x.size))}</span><span class="gk-fd__state"></span></span>`
      + `<span class="gk-fd__bar" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></span></span>`
      + `<span class="gk-fd__acts"><span class="gk-fd__ok" aria-hidden="true">${icon('check')}</span>`
      + `<button type="button" class="gk-fd__btn gk-fd__retry" data-act="retry" aria-label="${esc(W.retry)}: ${n}" title="${esc(W.retry)}">${icon('refresh')}</button>`
      + `<button type="button" class="gk-fd__btn gk-fd__cancel" data-act="cancel" aria-label="${esc(W.cancel)}: ${n}" title="${esc(W.cancel)}">${icon('close')}</button>`
      + `<button type="button" class="gk-fd__btn gk-fd__remove" data-act="remove" aria-label="${esc(W.remove)}: ${n}" title="${esc(W.remove)}">${icon('trash')}</button>`
      + '</span></div></li>';
  };
  const build = (x) => {
    const t = document.createElement('template'); t.innerHTML = rowHTML(x);
    const li = t.content.firstElementChild; x.el = li;
    const img = li.querySelector('.gk-fd__thumb img');
    if (img) {
      img.addEventListener('load', () => { if (!RM()) g.fromTo(img, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,transform' }); }, { once: true, signal: ac.signal });
      img.addEventListener('error', () => { img.parentElement.innerHTML = icon(ICONS[x.kind]); }, { once: true, signal: ac.signal });   // a type the browser can't show
    }
    paint(x, true);
    return li;
  };

  /** Show an item's state on its row; the bar eases to the new progress. */
  const paint = (x, quiet = false) => {
    const li = x.el; if (!li) return;
    ['queued', 'uploading', 'done', 'error'].forEach((s) => li.classList.toggle(`gk-is-${s}`, x.status === s));
    li.classList.toggle('gk-is-rejected', ['type', 'size', 'count'].includes(x.reason));
    const pct = Math.round(x.progress * 100);
    li.querySelector('.gk-fd__state').textContent = x.status === 'queued' ? W.queued : x.status === 'uploading' ? W.uploading(pct)
      : x.status === 'error' ? x.error : o.upload ? W.done : W.ready;
    const bar = li.querySelector('.gk-fd__bar'), fill = bar.firstElementChild;
    bar.setAttribute('aria-valuenow', String(pct));
    const v = x.status === 'done' ? 1 : x.progress;
    if (quiet || RM()) { g.killTweensOf(fill); g.set(fill, { scaleX: v }); return; }
    g.to(fill, { scaleX: v, duration: 0.45, ease: 'power2.out', overwrite: true });
  };

  /** New rows open up and slide in, one after another. */
  const enter = (lis) => {
    if (RM() || !lis.length) return;
    lis.forEach((li, i) => {
      const h = li.offsetHeight, mt = parseFloat(getComputedStyle(li).marginTop) || 0;
      g.fromTo(li, { height: 0, marginTop: 0, overflow: 'hidden' }, { height: h, marginTop: mt, duration: 0.34, delay: i * 0.06, ease: 'power3.out', clearProps: 'height,marginTop,overflow' });
      g.fromTo(li.firstElementChild, { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, delay: i * 0.06 + 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
    });
  };
  /** A row folds away, then leaves the page. */
  const leave = (li, delay = 0) => {
    if (!li) return;
    li.classList.add('gk-is-gone');
    if (RM()) { li.remove(); return; }
    g.killTweensOf([li, li.firstElementChild]);
    li.style.overflow = 'hidden';
    g.to(li.firstElementChild, { x: 18, opacity: 0, duration: 0.22, delay, ease: 'power2.in' });
    g.to(li, { height: 0, marginTop: 0, duration: 0.3, delay: delay + 0.1, ease: 'power2.inOut', onComplete: () => li.remove() });
  };

  /** Focus the first button that shows in a row. */
  const focusIn = (li) => {
    const b = li && [...li.querySelectorAll('.gk-fd__btn')].find((x) => x.offsetParent);
    b?.focus({ preventScroll: true });
    return !!b;
  };

  /* ---------- uploads ---------- */
  const settle = () => { if (!api.busy) { const w = waiters; waiters = []; w.forEach((f) => f(api.value)); } };
  const pump = () => {
    if (o.upload) {
      while (active < Math.max(1, o.concurrent)) {
        const x = items.find((i) => i.status === 'queued' && (o.auto || i.go));
        if (!x) break;
        send(x);
      }
    }
    settle();
  };
  const send = async (x) => {
    active++;
    x.status = 'uploading'; x.progress = 0; x.error = null; x.reason = null; x.err = null; paint(x);
    const c = new AbortController(); x.ac = c;
    try {
      const result = await o.upload(x.file, { signal: c.signal, id: x.id, progress: (p) => {
        if (c.signal.aborted || x.status !== 'uploading') return;
        x.progress = Math.max(0, Math.min(1, +p || 0)); paint(x);
      } });
      if (c.signal.aborted) return;
      x.status = 'done'; x.progress = 1; x.result = result; paint(x);
      if (!RM() && x.el) g.fromTo(x.el.querySelector('.gk-fd__ok'), { scale: 0, rotation: -35 }, { scale: 1, rotation: 0, duration: 0.5, delay: 0.25, ease: 'back.out(2.6)', clearProps: 'transform' });
      say(W.uploaded(x.name)); changed();
    } catch (err) {
      if (c.signal.aborted) return;
      x.status = 'error'; x.reason = 'upload'; x.error = W.failed; x.err = err; paint(x);
      if (x.el) M.shake(x.el.firstElementChild);
      say(W.problem(x.name, W.failed));
      o.onError?.({ id: x.id, file: x.file, name: x.name, reason: 'upload', message: W.failed, error: err }, api);
      changed();
    } finally {
      active--; if (x.ac === c) x.ac = null; pump();
    }
  };

  /* ---------- adding & removing ---------- */
  const drop = (x) => { x.ac?.abort(); x.ac = null; if (x.url) { const u = x.url; x.url = null; setTimeout(() => URL.revokeObjectURL(u), 500); } };
  const take = (x) => {      // out of the list (no row animation)
    const i = items.indexOf(x); if (i < 0) return;
    items.splice(i, 1); drop(x);
  };

  const api = {
    el: root, opts: o,
    get files() { return items.map(pub); },
    /** What to save: each finished upload's result (or the File when there is no upload function), in order. */
    get value() { return items.filter((x) => x.status === 'done').map((x) => (o.upload ? x.result : x.file)); },
    get busy() { return items.some((x) => x.status === 'uploading' || (x.status === 'queued' && (o.auto || x.go))); },
    /** Add files (a FileList or an array of File). Returns the rows added (rejected ones included). */
    add(files) {
      let fs = [...(files || [])].filter((f) => f instanceof Blob);
      if (!fs.length) return [];
      let shake = false;
      const problems = [];
      if (!o.multiple) {
        if (fs.length > 1) { problems.push(W.tooMany(1)); shake = true; }
        fs = fs.slice(0, 1);
        if (accepts(fs[0], o.accept) && !(o.maxSize && fs[0].size > o.maxSize)) [...items].forEach((x) => { take(x); leave(x.el); });   // the new one replaces the old
      }
      let room = o.maxFiles && o.multiple ? o.maxFiles - counted() : Infinity;
      const fresh = fs.map((f) => {
        const name = f.name || 'file';
        let reason = null;
        if (!accepts(f, o.accept)) reason = 'type';
        else if (o.maxSize && f.size > o.maxSize) reason = 'size';
        else if (room <= 0) reason = 'count';
        else room--;
        const kind = kindOf(f);
        const error = reason === 'type' ? W.wrongType : reason === 'size' ? W.tooBig(W.size(o.maxSize)) : reason === 'count' ? W.tooMany(o.maxFiles) : null;
        return { id: `${id}-${(++made).toString(36)}`, file: f, name, size: f.size, type: f.type, kind, status: reason ? 'error' : o.upload ? 'queued' : 'done', progress: reason || o.upload ? 0 : 1,
          error, reason, result: null, url: !reason && kind === 'image' && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(f) : null, el: null, ac: null, go: false };
      });
      fresh.forEach((x) => build(x));
      items.push(...fresh);
      list.append(...fresh.map((x) => x.el));
      enter(fresh.map((x) => x.el));
      const bad = fresh.filter((x) => x.reason);
      bad.forEach((x) => problems.push(W.problem(x.name, x.error)));
      if (bad.length) shake = true;
      if (shake) M.shake(zone);
      const good = fresh.length - bad.length;
      say([good ? W.added(good) : '', ...problems].filter(Boolean).join('. '));
      bad.forEach((x) => o.onError?.({ id: x.id, file: x.file, name: x.name, reason: x.reason, message: x.error, error: null }, api));
      changed();
      pump();
      return fresh.map(pub);
    },
    remove(fid) {
      const x = byId(fid); if (!x) return api;
      const at = items.indexOf(x);
      const hadFocus = x.el?.contains(document.activeElement);
      take(x);
      if (hadFocus && !focusIn(items[at]?.el || items[at - 1]?.el)) zone.focus({ preventScroll: true });
      leave(x.el);
      say(W.removed(x.name)); changed(); pump();
      return api;
    },
    /** Try a failed or cancelled upload again. */
    retry(fid) {
      const x = byId(fid);
      if (!x || !o.upload || x.status !== 'error' || !['upload', 'cancelled'].includes(x.reason)) return api;
      x.status = 'queued'; x.progress = 0; x.error = null; x.reason = null; x.go = true; paint(x); changed(); pump();
      return api;
    },
    /** Stop an upload; the row stays with Retry. */
    cancel(fid) {
      const x = byId(fid);
      if (!x || (x.status !== 'uploading' && x.status !== 'queued')) return api;
      x.ac?.abort(); x.ac = null;
      x.status = 'error'; x.reason = 'cancelled'; x.error = W.cancelled; paint(x);
      say(W.problem(x.name, W.cancelled)); changed(); pump();
      return api;
    },
    clear() {
      if (!items.length) return api;
      const gone = [...items];
      items = [];
      gone.forEach((x, i) => { drop(x); leave(x.el, i * 0.03); });
      changed(); settle();
      return api;
    },
    /** Open the file picker. */
    browse() { input.click(); return api; },
    /** Start the uploads that are waiting (for auto: false). Resolves with value when nothing is left to send. */
    upload() {
      items.forEach((x) => { if (x.status === 'queued') x.go = true; });
      pump();
      return api.busy ? new Promise((r) => waiters.push(r)) : Promise.resolve(api.value);
    },
    destroy() {
      ac.abort(); clearTimeout(pageT); clearTimeout(sayT);
      items.forEach(drop);
      g.killTweensOf([zone, ico, ...root.querySelectorAll('.gk-fd__row, .gk-fd__card, .gk-fd__bar i, .gk-fd__ok, .gk-fd__thumb img')]);
      items = []; waiters = [];
      el.innerHTML = '';
    },
  };

  /* ---------- events ---------- */
  on(zone, 'click', () => api.browse());
  on(input, 'change', () => { api.add(input.files); input.value = ''; });
  on(list, 'click', (e) => {
    const b = e.target.closest('.gk-fd__btn'), row = e.target.closest('.gk-fd__row');
    if (!b || !row) return;
    const act = b.dataset.act;
    if (act === 'remove') { api.remove(row.dataset.id); return; }
    if (act === 'retry') api.retry(row.dataset.id); else if (act === 'cancel') api.cancel(row.dataset.id);
    focusIn(row);                                  // the button pressed has gone: keep the focus in the row
  });

  // dragging files: anywhere over the page lights the zone; over the box it lifts and glows
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  const lift = (up) => {
    root.classList.toggle('gk-is-over', up);
    if (RM()) return;
    g.to(zone, { y: up ? -3 : 0, scale: up ? 1.012 : 1, duration: up ? 0.35 : 0.25, ease: up ? 'back.out(2)' : 'power2.out', overwrite: 'auto' });
    g.to(ico, { y: up ? -5 : 0, scale: up ? 1.12 : 1, duration: up ? 0.4 : 0.25, ease: up ? 'back.out(2.4)' : 'power2.out', overwrite: 'auto' });
  };
  const pageOff = () => { clearTimeout(pageT); root.classList.remove('gk-is-page'); if (depth) { depth = 0; lift(false); } };
  // dragover keeps firing while a drag is over the page, so a short timer notices when it has left
  on(document, 'dragover', (e) => { if (!hasFiles(e)) return; root.classList.add('gk-is-page'); clearTimeout(pageT); pageT = setTimeout(pageOff, 260); });
  on(document, 'drop', pageOff);
  on(root, 'dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); if (++depth === 1) lift(true); });
  on(root, 'dragover', (e) => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  on(root, 'dragleave', () => { if (depth > 0 && --depth === 0) lift(false); });
  on(root, 'drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault(); depth = 0; lift(false); pageOff();
    api.add(e.dataTransfer.files);
  });
  // paste files (a screenshot, files copied in a file manager) while the zone or a row has focus
  on(root, 'paste', (e) => {
    const fs = [...(e.clipboardData?.files || [])];
    if (!fs.length) return;
    e.preventDefault(); api.add(fs);
  });

  return api;
};
