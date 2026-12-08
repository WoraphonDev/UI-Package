/* Photo upload: drop photos on it, click to browse, or paste. Each photo appears as a tile that flies
   in from where it was dropped and sharpens as it loads. While it uploads, a dark veil drains away
   from the bottom up and a ring counts the percent; when it is done a tick pops and fades. A failed
   upload turns red with a Retry button. Drag tiles to reorder them (the first one is the cover);
   the others slide out of the way. Too big, wrong type or too many: the box shakes and says why.
   You bring the upload function; without one the files are just kept, ready for a form. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, D, $$ } = M;
const MB = 1024 * 1024;
const WORDS = {
  label: 'Photos',
  title: 'Drop photos here',
  browse: 'or click to choose',
  add: 'Add',
  drop: 'Drop to add',
  hint: (o) => [o.maxSize ? `Up to ${o.maxSize} MB each` : '', o.max ? `${o.max} photos max` : ''].filter(Boolean).join(' · '),
  cover: 'Cover',
  remove: 'Remove',
  retry: 'Retry',
  failed: 'Upload failed',
  uploading: 'Uploading',
  waiting: 'Waiting',
  done: 'Uploaded',
  tooBig: (name, mb) => `${name} is larger than ${mb} MB`,
  wrongType: (name) => `${name} is not a supported file`,
  tooMany: (max) => `You can add up to ${max} photos`,
  added: (n) => `${n} ${n === 1 ? 'photo' : 'photos'} added`,
  removed: (name) => `${name} removed`,
  moved: (name, i, n) => `${name} moved to ${i} of ${n}`,
  keys: 'Alt + arrow keys to move, Delete to remove',
};

let seq = 0;
const uid = () => `pu${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Does a file match an accept string like 'image/*,.heic'? */
const accepts = (file, accept) => {
  if (!accept) return true;
  const name = (file.name || '').toLowerCase(), type = (file.type || '').toLowerCase();
  return accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a);
};

/** Make a big photo smaller before it is uploaded (keeps it upright, re-encodes it). */
const shrink = async (file, { max = 2000, quality = 0.85, type } = {}) => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || typeof createImageBitmap !== 'function') return file;
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { return file; }
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const out = type || (file.type === 'image/png' ? 'image/png' : 'image/jpeg');
  if (s === 1 && out === file.type) { bmp.close?.(); return file; }
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  const blob = await new Promise((res) => c.toBlob(res, out, quality));
  if (!blob || (s === 1 && blob.size >= file.size)) return file;
  const ext = out.split('/')[1].replace('jpeg', 'jpg');
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + ext, { type: out, lastModified: file.lastModified });
};

const RING = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="gk-pu__track" cx="22" cy="22" r="19"/><circle class="gk-pu__arc" cx="22" cy="22" r="19" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>';

/**
 * const up = photoUpload(el, {
 *   accept: 'image/*',        // like <input accept>: 'image/jpeg,image/png,.heic'
 *   max: 8,                   // most photos (0 = no limit)
 *   maxSize: 10,              // MB per photo (0 = no limit)
 *   value: [{ url, … }],      // photos that are already uploaded
 *   upload: async (file, { progress, signal, item }) => ({ url }),   // your upload; call progress(0…1)
 *   concurrent: 2,            // uploads at the same time
 *   resize: { max: 2000, quality: 0.85 },   // make big photos smaller first (optional)
 *   cover: true,              // label the first photo "Cover"
 *   sortable: true, readOnly: false, capture: 'environment' (open the camera on phones),
 *   words: { title, browse, hint, … },
 *   onChange(items, up), onReject(file, reason, up), onUploaded(item, up), onError(item, error, up)
 * })
 * up.items · up.value (the results, in order) · up.busy · up.settled() → Promise
 * up.add(files) · up.remove(id) · up.move(id, index) · up.retry(id) · up.clear() · up.open() · up.setValue(list) · up.destroy()
 * Size: --gk-pu-size (112px, smallest tile) · --gk-pu-ratio (1) · --gk-pu-gap (10px).
 */
export const photoUpload = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { accept: 'image/*', max: 8, maxSize: 10, value: [], upload: null, concurrent: 2, resize: null, cover: true, sortable: true, readOnly: false, capture: null, onChange: null, onReject: null, onUploaded: null, onError: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const hint = typeof W.hint === 'function' ? W.hint(o) : W.hint;

  el.innerHTML = `<div class="gk-pu${o.cover ? ' gk-pu--cover' : ''}${o.readOnly ? ' gk-is-readonly' : ''}">`
    + `<input class="gk-pu__input" type="file" tabindex="-1" aria-hidden="true"${o.accept ? ` accept="${esc(o.accept)}"` : ''}${o.max === 1 ? '' : ' multiple'}${o.capture ? ` capture="${esc(o.capture)}"` : ''}>`
    + `<ul class="gk-pu__grid" role="list" aria-label="${esc(W.label)}" data-drop="${esc(W.drop)}">`
    + (o.readOnly ? '' : `<li class="gk-pu__add"><button type="button" class="gk-pu__pick"><span class="gk-pu__ico">${icon('image')}</span>`
      + `<span class="gk-pu__big"><b>${esc(W.title)}</b><small>${esc(W.browse)}</small>${hint ? `<small class="gk-pu__hint">${esc(hint)}</small>` : ''}</span>`
      + `<span class="gk-pu__small"><b>${esc(W.add)}</b><small class="gk-pu__count"></small></span></button></li>`)
    + `</ul><p class="gk-pu__msg" role="alert"></p><span class="gk-pu__sr" role="status"></span></div>`;
  const root = el.firstElementChild, grid = root.querySelector('.gk-pu__grid'), input = root.querySelector('.gk-pu__input');
  const addLi = root.querySelector('.gk-pu__add'), pick = root.querySelector('.gk-pu__pick');

  /** @type {{ id, name, size, type, file, src, status, progress, result, error, el, ac, own }[]} */
  let items = [];
  let msgT = null, active = 0, waiters = [], dead = false;
  const say = (t) => { root.querySelector('.gk-pu__sr').textContent = t; };
  const tiles = () => [...grid.querySelectorAll(':scope > .gk-pu__tile')];
  const byId = (id) => items.find((x) => x.id === id);
  const pub = (x) => ({ id: x.id, name: x.name, size: x.size, type: x.type, file: x.file, url: x.src, status: x.status, progress: x.progress, result: x.result, error: x.error });

  /** Move things in the grid, then slide every tile from where it was to where it is now. */
  const flip = (mutate, skip) => {
    const els = [...grid.children];
    const before = new Map(els.map((x) => [x, x.getBoundingClientRect()]));
    mutate();
    if (RM()) return;
    before.forEach((r, x) => {
      if (x === skip || !x.isConnected || x.classList.contains('gk-is-gone')) return;
      const n = x.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) g.fromTo(x, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.38, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
    });
  };

  const room = () => (o.max ? o.max - items.length : Infinity);
  const shape = () => {
    root.classList.toggle('gk-is-empty', !items.length);
    root.classList.toggle('gk-is-full', !!o.max && items.length >= o.max);
    const c = root.querySelector('.gk-pu__count'); if (c) c.textContent = o.max ? `${items.length} / ${o.max}` : '';
    tiles().forEach((t, i) => {
      const x = byId(t.dataset.id); if (!x) return;
      const st = { queued: W.waiting, uploading: `${W.uploading} ${Math.round(x.progress * 100)}%`, error: W.failed, done: '' }[x.status];
      t.setAttribute('aria-label', [x.name, `${i + 1} / ${items.length}`, o.cover && i === 0 ? W.cover : '', st].filter(Boolean).join(', '));
    });
  };
  const changed = () => { shape(); o.onChange?.(items.map(pub), api); };

  const tell = (text) => {
    const m = root.querySelector('.gk-pu__msg'); m.textContent = text; clearTimeout(msgT);
    if (!RM()) { M.shake(addLi && !root.classList.contains('gk-is-full') ? addLi : grid); g.fromTo(m, { y: -4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25 }); }
    msgT = setTimeout(() => { m.textContent = ''; }, 4500);
  };

  /* ---------- tiles ---------- */
  const tileHTML = (x) => `<li class="gk-pu__tile" data-id="${x.id}" role="listitem"${o.readOnly ? '' : ` tabindex="0" title="${esc(W.keys)}"`}>`
    + `<img class="gk-pu__img" alt="" draggable="false" decoding="async"><span class="gk-pu__veil"></span>`
    + `<span class="gk-pu__state"><span class="gk-pu__ring">${RING}<b>0%</b></span><span class="gk-pu__tick">${icon('check')}</span>`
    + `<span class="gk-pu__err">${icon('alert')}<small>${esc(W.failed)}</small><button type="button" class="gk-pu__retry">${esc(W.retry)}</button></span></span>`
    + `<span class="gk-pu__badge">${esc(W.cover)}</span>`
    + (o.readOnly ? '' : `<button type="button" class="gk-pu__x" aria-label="${esc(W.remove)}: ${esc(x.name)}" title="${esc(W.remove)}">${icon('close')}</button>`)
    + '</li>';

  const build = (x) => {
    const t = document.createElement('template'); t.innerHTML = tileHTML(x);
    const li = t.content.firstElementChild; x.el = li;
    const img = li.querySelector('.gk-pu__img');
    img.addEventListener('load', () => {
      li.classList.remove('gk-is-broken');
      if (!RM()) g.fromTo(img, { opacity: 0, scale: 1.08, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power2.out', clearProps: 'filter,transform' });
    }, { once: true });
    img.addEventListener('error', () => { li.classList.add('gk-is-broken'); li.dataset.ext = (x.name.split('.').pop() || '').slice(0, 4).toUpperCase(); }, { once: true });
    img.src = x.src || '';
    paint(x, true);
    return li;
  };

  /** Show an item's state on its tile. */
  const paint = (x, quiet = false) => {
    const li = x.el; if (!li) return;
    ['queued', 'uploading', 'done', 'error'].forEach((s) => li.classList.toggle(`gk-is-${s}`, x.status === s));
    const pct = Math.round(x.progress * 100);
    li.querySelector('.gk-pu__ring b').textContent = `${pct}%`;
    const arc = li.querySelector('.gk-pu__arc'), veil = li.querySelector('.gk-pu__veil');
    const v = x.status === 'uploading' ? x.progress : x.status === 'queued' ? 0 : 1;
    x.vt?.kill(); x.vt = null;
    if (quiet || RM()) { arc.setAttribute('stroke-dashoffset', String(1 - v)); veil.style.clipPath = x.status === 'error' ? '' : `inset(0 0 ${v * 100}% 0)`; return; }
    g.to(arc, { attr: { 'stroke-dashoffset': 1 - v }, duration: 0.3, ease: 'power2.out', overwrite: true });
    if (x.status === 'error') { veil.style.clipPath = ''; return; }   // the whole tile turns red
    const p = { v: parseFloat((veil.style.clipPath.match(/([\d.]+)%\)/) || [])[1] || 0) / 100 };
    x.vt = g.to(p, { v, duration: 0.3, ease: 'power2.out', onUpdate: () => { veil.style.clipPath = `inset(0 0 ${p.v * 100}% 0)`; } });
  };

  /* ---------- uploads ---------- */
  const settle = () => { if (!api.busy) { const w = waiters; waiters = []; w.forEach((f) => f(api.value)); } };
  const pump = () => {
    if (dead || !o.upload) return;
    while (active < Math.max(1, o.concurrent)) {
      const x = items.find((i) => i.status === 'queued' && i.ready);
      if (!x) break;
      send(x);
    }
    settle();
  };
  const send = async (x) => {
    active++; x.status = 'uploading'; x.progress = 0; x.error = null; paint(x); shape();
    const ac = new AbortController(); x.ac = ac;
    try {
      const result = await o.upload(x.file, { signal: ac.signal, item: pub(x), progress: (p) => { if (ac.signal.aborted || x.status !== 'uploading') return; x.progress = Math.max(0, Math.min(1, +p || 0)); paint(x); shape(); } });
      if (ac.signal.aborted) return;
      x.status = 'done'; x.progress = 1; x.result = result; paint(x);
      if (!RM() && x.el) { const tk = x.el.querySelector('.gk-pu__tick'); g.timeline().fromTo(tk, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.2)' }).to(tk, { scale: 0.8, opacity: 0, duration: 0.3, ease: 'power2.in', delay: 0.6 }); }
      say(`${x.name}: ${W.done}`); o.onUploaded?.(pub(x), api); changed();
    } catch (err) {
      if (ac.signal.aborted) return;
      x.status = 'error'; x.error = err; paint(x);
      if (x.el && !RM()) M.shake(x.el);
      say(`${x.name}: ${W.failed}`); o.onError?.(pub(x), err, api); changed();
    } finally {
      active--; x.ac = null; pump();
    }
  };

  /* ---------- adding & removing ---------- */
  const fresh = (file) => ({ id: uid(), name: file.name || 'photo', size: file.size, type: file.type, file, src: URL.createObjectURL(file), own: true, status: o.upload ? 'queued' : 'done', progress: 0, result: o.upload ? null : file, error: null, ready: !o.resize });

  const insert = (list, from) => {
    if (!list.length) return;
    const wasEmpty = !items.length;
    list.forEach((x) => build(x));
    const before = addLi?.getBoundingClientRect();
    flip(() => { list.forEach((x) => grid.insertBefore(x.el, addLi || null)); items.push(...list); shape(); }, addLi);
    if (RM()) return;
    list.forEach((x, i) => {
      if (from) {                                              // fly in from where they were dropped
        const r = x.el.getBoundingClientRect();
        g.fromTo(x.el, { x: from.x - (r.left + r.width / 2), y: from.y - (r.top + r.height / 2), scale: 0.3, rotation: (i % 2 ? 1 : -1) * 8, opacity: 0 }, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.6, delay: i * 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
      } else g.fromTo(x.el, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, delay: i * 0.05, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
    });
    if (addLi && wasEmpty) g.fromTo(addLi, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.1, ease: 'power3.out', clearProps: 'transform,opacity' });
    else if (addLi && before) { const n = addLi.getBoundingClientRect(); if (Math.abs(before.left - n.left) + Math.abs(before.top - n.top) > 1) g.fromTo(addLi, { x: before.left - n.left, y: before.top - n.top }, { x: 0, y: 0, duration: 0.38, ease: 'power3.out', clearProps: 'transform' }); }
  };

  const drop = (x) => { x.ac?.abort(); x.vt?.kill(); if (x.own) setTimeout(() => URL.revokeObjectURL(x.src), 1000); };

  const api = {
    el: root, opts: o,
    get items() { return items.map(pub); },
    /** What to save: each photo's upload result (or the File when there is no upload function), in order. */
    get value() { return items.filter((x) => x.status === 'done').map((x) => x.result); },
    get busy() { return items.some((x) => x.status === 'queued' || x.status === 'uploading'); },
    /** Resolves with value once nothing is waiting or uploading (failed ones are left out). */
    settled() { return api.busy ? new Promise((r) => waiters.push(r)) : Promise.resolve(api.value); },
    /** Add files (a FileList or array). from: { x, y } on screen, where they fly in from. */
    add(files, from = null) {
      const ok = [];
      for (const f of [...(files || [])]) {
        if (!(f instanceof Blob)) continue;
        const name = f.name || 'photo';
        if (!accepts(f, o.accept)) { tell(W.wrongType(name)); o.onReject?.(f, 'type', api); continue; }
        if (o.maxSize && f.size > o.maxSize * MB) { tell(W.tooBig(name, o.maxSize)); o.onReject?.(f, 'size', api); continue; }
        if (ok.length >= room()) { tell(W.tooMany(o.max)); o.onReject?.(f, 'count', api); continue; }
        ok.push(fresh(f));
      }
      if (!ok.length) return [];
      insert(ok, from);
      say(W.added(ok.length));
      changed();
      ok.forEach(async (x) => {
        if (o.resize) {
          const f = await shrink(x.file, o.resize === true ? {} : o.resize).catch(() => x.file);
          if (!byId(x.id)) return;
          x.file = f; x.size = f.size; x.type = f.type; if (!o.upload) x.result = f;
          x.ready = true;
        }
        pump();
      });
      if (!o.resize) pump();
      return ok.map(pub);
    },
    remove(id) {
      const x = byId(id); if (!x) return api;
      const i = items.indexOf(x), wasFull = root.classList.contains('gk-is-full');
      items.splice(i, 1); drop(x);
      const li = x.el, next = tiles()[tiles().indexOf(li) + 1] || tiles()[tiles().indexOf(li) - 1] || pick;
      if (li?.contains(document.activeElement)) next?.focus({ preventScroll: true });
      say(W.removed(x.name));
      const gone = () => { flip(() => { li?.remove(); shape(); }); if (wasFull && addLi && !RM()) g.fromTo(addLi, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }); };
      if (li && !RM()) { li.classList.add('gk-is-gone'); g.to(li, { scale: 0.5, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: gone }); }
      else gone();
      changed(); pump();
      return api;
    },
    /** Put a photo at a new place (0 = first, the cover). */
    move(id, index) {
      const x = byId(id); if (!x) return api;
      const from = items.indexOf(x); index = Math.max(0, Math.min(items.length - 1, index));
      if (from === index) return api;
      const cover0 = items[0];
      items.splice(from, 1); items.splice(index, 0, x);
      flip(() => grid.insertBefore(x.el, items[index + 1]?.el || addLi || null));
      if (o.cover && items[0] !== cover0 && !RM()) M.pop(items[0].el.querySelector('.gk-pu__badge'));
      say(W.moved(x.name, index + 1, items.length)); changed();
      return api;
    },
    retry(id) {
      const x = byId(id); if (!x || x.status !== 'error') return api;
      x.status = 'queued'; x.progress = 0; x.ready = true; paint(x); shape(); pump();
      return api;
    },
    clear() { items.forEach(drop); items = []; tiles().forEach((t) => t.remove()); shape(); changed(); settle(); return api; },
    /** Open the file picker. */
    open() { if (!o.readOnly) input.click(); return api; },
    /** Show photos that are already uploaded: [{ url, name?, …anything }] (kept as each one's result). */
    setValue(list = []) {
      items.forEach(drop); tiles().forEach((t) => t.remove()); items = [];
      const xs = list.map((v) => { const url = typeof v === 'string' ? v : v.url; return { id: uid(), name: (typeof v === 'object' && v.name) || decodeURIComponent((url || '').split('/').pop().split('?')[0]) || 'photo', size: 0, type: '', file: null, src: url, own: false, status: 'done', progress: 1, result: v, error: null, ready: true }; });
      xs.forEach((x) => { build(x); grid.insertBefore(x.el, addLi || null); });
      items = xs; shape();
      return api;
    },
    destroy() {
      dead = true; clearTimeout(msgT); ac.abort();
      const w = waiters, value = api.value; waiters = []; w.forEach((f) => f(value));   // nothing more will finish
      items.forEach(drop); items = []; el.innerHTML = '';
    },
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  pick?.addEventListener('click', () => api.open(), on);
  input.addEventListener('change', () => { api.add(input.files); input.value = ''; }, on);

  // drag files in from the desktop
  let depth = 0;
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  root.addEventListener('dragenter', (e) => { if (o.readOnly || !hasFiles(e)) return; e.preventDefault(); depth++; root.classList.add('gk-is-over'); }, on);
  root.addEventListener('dragover', (e) => { if (o.readOnly || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = root.classList.contains('gk-is-full') ? 'none' : 'copy'; }, on);
  root.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; root.classList.remove('gk-is-over'); } }, on);
  root.addEventListener('drop', (e) => {
    if (o.readOnly || !hasFiles(e)) return;
    e.preventDefault(); depth = 0; root.classList.remove('gk-is-over');
    api.add(e.dataTransfer.files, { x: e.clientX, y: e.clientY });
  }, on);
  // paste a screenshot or copied image while the box has focus
  root.addEventListener('paste', (e) => {
    if (o.readOnly) return;
    const fs = [...(e.clipboardData?.files || [])]; if (!fs.length) return;
    e.preventDefault(); api.add(fs);
  }, on);

  root.addEventListener('click', (e) => {
    const t = e.target.closest('.gk-pu__tile'); if (!t) return;
    if (e.target.closest('.gk-pu__x')) api.remove(t.dataset.id);
    else if (e.target.closest('.gk-pu__retry')) api.retry(t.dataset.id);
  }, on);

  root.addEventListener('keydown', (e) => {
    const t = e.target.closest?.('.gk-pu__tile'); if (!t || e.target !== t || o.readOnly) return;
    const i = items.indexOf(byId(t.dataset.id)), list = tiles();
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); api.remove(t.dataset.id); return; }
    const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!dir && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : i + dir;
    if ((e.altKey || e.ctrlKey || e.metaKey) && o.sortable) { api.move(t.dataset.id, to); t.focus({ preventScroll: true }); }
    else list[Math.max(0, Math.min(list.length - 1, to))]?.focus();
  }, on);

  /* ---------- drag to reorder ---------- */
  let d = null;
  const lift = () => {
    d.on = true; d.el.classList.add('gk-is-lift'); root.classList.add('gk-is-sorting');
    if (d.touch) navigator.vibrate?.(8);
    if (!RM()) g.to(d.el, { scale: 1.07, rotation: d.tilt, duration: 0.2, ease: 'power2.out' });
  };
  const follow = (cx, cy) => {
    const gr = grid.getBoundingClientRect();
    const px = cx - gr.left, py = cy - gr.top;
    // the tile under the pointer, by layout position (ignores tiles that are still sliding)
    const over = tiles().find((t) => t !== d.el && px >= t.offsetLeft && px <= t.offsetLeft + t.offsetWidth && py >= t.offsetTop && py <= t.offsetTop + t.offsetHeight);
    if (over) {
      const from = items.indexOf(byId(d.el.dataset.id)), to = items.indexOf(byId(over.dataset.id));
      const x = items[from]; items.splice(from, 1); items.splice(to, 0, x);
      flip(() => grid.insertBefore(d.el, items[to + 1]?.el || addLi || null), d.el);
    }
    g.set(d.el, { x: px - d.gx - d.el.offsetLeft, y: py - d.gy - d.el.offsetTop });
  };
  const endDrag = (cancelled) => {
    const x = d; d = null;
    clearTimeout(x.timer);
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel);
    if (!x.on) return;
    x.el.classList.remove('gk-is-lift'); root.classList.remove('gk-is-sorting');
    if (cancelled) {
      const now = items.indexOf(byId(x.el.dataset.id));
      if (now !== x.from) { const it = items.splice(now, 1)[0]; items.splice(x.from, 0, it); flip(() => grid.insertBefore(x.el, items[x.from + 1]?.el || addLi || null), x.el); }
    }
    if (RM()) g.set(x.el, { clearProps: 'transform' });
    else g.to(x.el, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(1.6)', clearProps: 'transform' });
    const at = items.indexOf(byId(x.el.dataset.id));
    if (!cancelled && at !== x.from) {
      if (o.cover && (at === 0 || x.from === 0) && !RM()) M.pop(items[0].el.querySelector('.gk-pu__badge'));
      say(W.moved(byId(x.el.dataset.id).name, at + 1, items.length)); changed();
    }
  };
  const onMove = (e) => {
    if (!d || e.pointerId !== d.pid) return;
    const dist = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
    if (!d.on) {
      if (d.touch) { if (dist > 8) endDrag(true); return; }   // a swipe before the long-press: let the page scroll
      if (dist < 5) return;
      lift();
    }
    e.preventDefault();
    follow(e.clientX, e.clientY);
  };
  const onUp = (e) => { if (d && e.pointerId === d.pid) endDrag(false); };
  const onCancel = (e) => { if (d && e.pointerId === d.pid) endDrag(true); };
  grid.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('.gk-pu__tile');
    if (!t || !o.sortable || o.readOnly || e.button > 0 || d || e.target.closest('button') || items.length < 2) return;
    const r = t.getBoundingClientRect();
    d = { el: t, pid: e.pointerId, sx: e.clientX, sy: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top, on: false, touch: e.pointerType === 'touch', from: items.indexOf(byId(t.dataset.id)), tilt: (Math.random() < 0.5 ? -1 : 1) * 2 };
    if (d.touch) d.timer = setTimeout(() => { if (d && !d.on) lift(); }, 320);
    addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel);
  }, on);
  // while a finger holds a tile, the page must not scroll
  grid.addEventListener('touchmove', (e) => { if (d?.on) e.preventDefault(); }, { passive: false, signal: ac.signal });
  grid.addEventListener('contextmenu', (e) => { if (e.target.closest('.gk-pu__tile')) e.preventDefault(); }, on);
  ac.signal.addEventListener('abort', () => { if (d) endDrag(true); });

  if (o.value?.length) api.setValue(o.value); else shape();
  return api;
};
