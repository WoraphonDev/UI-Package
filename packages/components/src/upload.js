/* Photo upload: drop photos on it, click to browse, or paste. Each photo appears as a tile that flies
   in from where it was dropped and sharpens as it loads. While it uploads, a dark veil drains away
   from the bottom up and a ring counts the percent; when it is done a tick pops and fades. A failed
   upload turns red with a Retry button. Drag tiles to reorder them (the first one is the cover);
   the others slide out of the way. Too big, wrong type or too many: the box shakes and says why.
   You bring the upload function; without one the files are just kept, ready for a form. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { MB, uid, speak, flipMove, clamp, takeOver, own } from './util.js';
import { accepts, teller, fileDrop, sortDrag } from './sortgrid.js';

const WORDS = localized('photoUpload', {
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
});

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
  takeOver(el);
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
  let active = 0, waiters = [], dead = false;
  const say = (t) => speak(root.querySelector('.gk-pu__sr'), t);
  const tiles = () => [...grid.querySelectorAll(':scope > .gk-pu__tile')];
  const byId = (id) => items.find((x) => x.id === id);
  const pub = (x) => ({ id: x.id, name: x.name, size: x.size, type: x.type, file: x.file, url: x.src, status: x.status, progress: x.progress, result: x.result, error: x.error });

  /** Move things in the grid, then slide every tile from where it was to where it is now. */
  const flip = (mutate, skip = null) => flipMove([...grid.children].filter((x) => !x.classList.contains('gk-is-gone')), mutate, { skip, duration: 0.38 });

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

  const tell = teller(root.querySelector('.gk-pu__msg'), () => (addLi && !root.classList.contains('gk-is-full') ? addLi : grid), { ms: 4500 });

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
      const result = await o.upload(x.file, { signal: ac.signal, item: pub(x), progress: (p) => { if (ac.signal.aborted || x.status !== 'uploading') return; x.progress = clamp(+p || 0, 0, 1); paint(x); shape(); } });
      if (ac.signal.aborted) return;
      x.status = 'done'; x.progress = 1; x.result = result; paint(x);
      if (!RM() && x.el) { const tk = x.el.querySelector('.gk-pu__tick'); g.timeline().fromTo(tk, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.2)' }).to(tk, { scale: 0.8, opacity: 0, duration: 0.3, ease: 'power2.in', delay: 0.6 }); }
      say(`${x.name}: ${W.done}`); o.onUploaded?.(pub(x), api); changed();
    } catch (err) {
      if (ac.signal.aborted) return;
      x.status = 'error'; x.error = err; paint(x);
      M.shake(x.el);
      say(`${x.name}: ${W.failed}`); o.onError?.(pub(x), err, api); changed();
    } finally {
      active--; x.ac = null; pump();
    }
  };

  /* ---------- adding & removing ---------- */
  const fresh = (file) => ({ id: uid('pu'), name: file.name || 'photo', size: file.size, type: file.type, file, src: URL.createObjectURL(file), own: true, status: o.upload ? 'queued' : 'done', progress: 0, result: o.upload ? null : file, error: null, ready: !o.resize });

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
      const from = items.indexOf(x); index = clamp(index, 0, items.length - 1);
      if (from === index) return api;
      const cover0 = items[0];
      items.splice(from, 1); items.splice(index, 0, x);
      flip(() => grid.insertBefore(x.el, items[index + 1]?.el || addLi || null));
      if (o.cover && items[0] !== cover0) M.pop(items[0].el.querySelector('.gk-pu__badge'));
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
      const xs = list.map((v) => { const url = typeof v === 'string' ? v : v.url; return { id: uid('pu'), name: (typeof v === 'object' && v.name) || decodeURIComponent((url || '').split('/').pop().split('?')[0]) || 'photo', size: 0, type: '', file: null, src: url, own: false, status: 'done', progress: 1, result: v, error: null, ready: true }; });
      xs.forEach((x) => { build(x); grid.insertBefore(x.el, addLi || null); });
      items = xs; shape();
      return api;
    },
    destroy() {
      dead = true; tell.stop(); ac.abort();
      const w = waiters, value = api.value; waiters = []; w.forEach((f) => f(value));   // nothing more will finish
      items.forEach(drop); items = []; el.innerHTML = '';
    },
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  pick?.addEventListener('click', () => api.open(), on);
  input.addEventListener('change', () => { api.add(input.files); input.value = ''; }, on);

  // drag files in from the desktop
  fileDrop(root, { signal: ac.signal, off: () => o.readOnly, onFiles: (files, e) => api.add(files, { x: e.clientX, y: e.clientY }) });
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
  sortDrag(grid, {
    root, tile: '.gk-pu__tile', tiles, scale: 1.07, signal: ac.signal,
    can: () => o.sortable && !o.readOnly && items.length >= 2,
    index: (t) => items.indexOf(byId(t.dataset.id)),
    moveTo: (t, to) => {
      const x = byId(t.dataset.id), from = items.indexOf(x);
      items.splice(from, 1); items.splice(to, 0, x);
      flip(() => grid.insertBefore(t, items[to + 1]?.el || addLi || null), t);
    },
    onDrop: (t, from, at) => {
      if (o.cover && (at === 0 || from === 0)) M.pop(items[0].el.querySelector('.gk-pu__badge'));
      say(W.moved(byId(t.dataset.id).name, at + 1, items.length)); changed();
    },
  });

  if (o.value?.length) api.setValue(o.value); else shape();
  return own(el, api);
};
