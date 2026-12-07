/* Photo order: the photos of one listing in a grid you arrange. The first photo is the cover (it wears a
   "Cover" badge); any other photo has a "Make cover" button that flies it to the first spot while the rest
   slide along. Drag a photo to a new place (a long press on touch screens) and the others glide out of its
   way. From the keyboard: arrow keys move between photos, Alt + arrows move the photo, or press Enter to
   pick it up, move it with the arrows and Enter again to put it down (Esc puts it back where it was).
   Removing a photo shrinks it away, the gap closes, and an "Undo" chip waits a few seconds to bring it back.
   New photos come from the + tile (a file picker) or by dropping files from the desktop onto the grid; each
   shows a progress bar along its bottom edge while your upload function runs, and a Retry button if it
   fails. Too big, wrong type or too many: the + tile shakes and a short sentence says why.
   The value is [{ id, url, name }] in order, [0] is the cover. Photos still uploading (or failed) are on
   screen but not in the value yet. With reduced motion everything just jumps to its new place. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, D, $$ } = M;
const MB = 1024 * 1024;
const WORDS = {
  label: 'Photos',
  add: 'Add photos',
  empty: 'Add photos. The first one is the cover.',
  hint: (o) => [o.maxSize ? `Up to ${o.maxSize} MB each` : '', o.max ? `${o.max} photos max` : ''].filter(Boolean).join(' · '),
  count: (n, max) => (max ? `${n} / ${max}` : String(n)),
  drop: 'Drop photos to add them',
  cover: 'Cover',
  makeCover: 'Make cover',
  remove: 'Remove',
  removed: 'Photo removed',
  undo: 'Undo',
  retry: 'Retry',
  failed: 'Upload failed',
  uploading: (pct) => `Uploading ${pct}%`,
  uploaded: (name) => `${name} uploaded`,
  tooBig: (name, mb) => `“${name}” is bigger than ${mb} MB. Try a smaller photo.`,
  wrongType: (name) => `“${name}” is not a photo we can use.`,
  tooMany: (max) => `You can add up to ${max} photos.`,
  added: (n) => `${n} ${n === 1 ? 'photo' : 'photos'} added`,
  restored: (name) => `${name} is back`,
  moved: (name, i, n) => `${name}: ${i} of ${n}`,
  nowCover: (name) => `${name} is now the cover`,
  photo: (name, i, n) => `${name}, ${i} of ${n}`,
  keys: 'Arrow keys to look around. Alt + arrows or Enter to move. Delete to remove.',
  grabbed: (name) => `${name} picked up. Arrow keys move it, Enter puts it down, Escape cancels.`,
  dropped: (name, i, n) => `${name} put down at ${i} of ${n}`,
  cancelled: 'Move cancelled',
};
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 3.6 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/></svg>';

let seq = 0;
const uid = () => `ph${Date.now().toString(36)}${(seq++).toString(36)}`;
/** Does a file match an accept string like 'image/*,.heic'? */
const accepts = (file, accept) => {
  if (!accept) return true;
  const name = (file.name || '').toLowerCase(), type = (file.type || '').toLowerCase();
  return accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
};

/**
 * const po = photoOrder(el, {
 *   value: [{ id, url, name }],   // photos already saved, in order ([0] is the cover); other keys are kept
 *   max: 10,                      // most photos (0 = no limit)
 *   accept: 'image/*',            // like <input accept>: 'image/jpeg,image/png,.heic'
 *   maxSize: 10,                  // MB per photo (0 = no limit)
 *   upload: (file, onProgress, { signal }) => Promise<url | { url, id? }>,   // call onProgress(0…1); none = keep the file's local URL
 *   undo: 5000,                   // ms the "Undo" chip waits after a remove (0 = no undo)
 *   cover: true,                  // first photo is the cover (badge + "Make cover" buttons)
 *   words: { add, empty, hint, cover, makeCover, remove, removed, undo, retry, failed, tooBig, wrongType, tooMany, … },
 *   onChange(photos, po), onReject(file, reason: 'type'|'size'|'count', po), onError(photo, error, po),
 * })
 * po.photos (the value) · po.items (all tiles with status) · po.busy
 * po.set(photos) · po.add(files) · po.remove(id) · po.move(id, index) · po.makeCover(id) · po.retry(id)
 * po.undo() · po.open() · po.el · po.destroy()
 * Size: --gk-pord-size (120px, smallest tile) · --gk-pord-ratio (4 / 3) · --gk-pord-gap (10px).
 */
export const photoOrder = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { value: [], max: 10, accept: 'image/*', maxSize: 10, upload: null, undo: 5000, cover: true, onChange: null, onReject: null, onError: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const hint = typeof W.hint === 'function' ? W.hint(o) : W.hint;
  const keysId = uid();

  el.innerHTML = `<div class="gk-pord${o.cover ? ' gk-pord--cover' : ''}">`
    + `<input class="gk-pord__input" type="file" multiple tabindex="-1" aria-hidden="true"${o.accept ? ` accept="${esc(o.accept)}"` : ''}>`
    + `<span id="${keysId}" class="gk-pord__sr">${esc(W.keys)}</span>`
    + `<ul class="gk-pord__grid" role="list" aria-label="${esc(W.label)}" data-drop="${esc(W.drop)}">`
    + `<li class="gk-pord__add"><button type="button" class="gk-pord__pick"><span class="gk-pord__plus">${icon('plus')}</span>`
    + `<span class="gk-pord__addtx"><b>${esc(W.add)}</b><small class="gk-pord__count"></small></span>`
    + `<span class="gk-pord__emptytx"><b>${esc(W.add)}</b><small>${esc(W.empty)}</small>${hint ? `<small class="gk-pord__hint">${esc(hint)}</small>` : ''}</span></button></li>`
    + '</ul><div class="gk-pord__foot"><p class="gk-pord__msg" role="alert"></p>'
    + `<div class="gk-pord__chip" hidden><span>${esc(W.removed)}</span><button type="button" class="gk-pord__undo">${icon('refresh')}${esc(W.undo)}</button><i class="gk-pord__drain"></i></div>`
    + '</div><span class="gk-pord__sr" role="status"></span></div>';
  const root = el.firstElementChild, grid = root.querySelector('.gk-pord__grid'), input = root.querySelector('.gk-pord__input');
  const addLi = root.querySelector('.gk-pord__add'), pick = root.querySelector('.gk-pord__pick');
  const msg = root.querySelector('.gk-pord__msg'), chip = root.querySelector('.gk-pord__chip'), drain = chip.querySelector('.gk-pord__drain');
  const sr = root.querySelector('[role="status"]');

  /** @type {{ id, name, url, data, file, own, status: 'done'|'uploading'|'error', progress, el, ac }[]} */
  let items = [];
  let gone = null;           // the last removed photo, while its Undo chip shows: { x, index, timer }
  let focusId = null;        // the tile that holds the tab stop
  let grab = null;           // keyboard move mode: { id, from }
  let msgT = 0, dead = false;
  const say = (t) => { sr.textContent = ''; requestAnimationFrame(() => { sr.textContent = t; }); };
  const byId = (id) => items.find((x) => x.id === id);
  const tiles = () => [...grid.querySelectorAll(':scope > .gk-pord__tile')];
  const pub = (x) => ({ ...x.data, id: x.id, url: x.url, name: x.name });
  const photos = () => items.filter((x) => x.status === 'done').map(pub);
  const changed = () => { shape(); o.onChange?.(photos(), api); };

  /** Change the grid, then slide every tile from where it was to where it is now. */
  const flip = (mutate, { skip = null, fly = null } = {}) => {
    const els = [...grid.children], before = new Map(els.map((x) => [x, x.getBoundingClientRect()]));
    mutate();
    if (RM()) return;
    before.forEach((r, x) => {
      if (x === skip || !x.isConnected || x.classList.contains('gk-is-gone')) return;
      const n = x.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      if (x === fly) {   // the photo going to the cover spot rises over the others on its way
        x.classList.add('gk-is-fly');
        g.fromTo(x, { x: dx, y: dy, scale: 1 }, { x: 0, y: 0, keyframes: { scale: [1, 1.1, 1] }, duration: 0.6, ease: 'power3.inOut', overwrite: 'auto', clearProps: 'transform', onComplete: () => x.classList.remove('gk-is-fly') });
      } else g.fromTo(x, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.42, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
    });
  };

  /* ---------- tiles ---------- */
  const tileHTML = (x) => `<li class="gk-pord__tile" data-id="${esc(x.id)}" tabindex="-1" aria-describedby="${keysId}">`
    + '<img class="gk-pord__img" alt="" draggable="false" decoding="async"><span class="gk-pord__shade"></span>'
    + `<span class="gk-pord__num" aria-hidden="true"></span><span class="gk-pord__badge" aria-hidden="true">${STAR}${esc(W.cover)}</span>`
    + '<span class="gk-pord__tools">'
    + (o.cover ? `<button type="button" class="gk-pord__tool gk-pord__cv" tabindex="-1" title="${esc(W.makeCover)}" aria-label="${esc(W.makeCover)}: ${esc(x.name)}">${STAR}</button>` : '')
    + `<button type="button" class="gk-pord__tool gk-pord__rm" tabindex="-1" title="${esc(W.remove)}" aria-label="${esc(W.remove)}: ${esc(x.name)}">${icon('trash')}</button></span>`
    + '<span class="gk-pord__bar" aria-hidden="true"><i></i></span>'
    + `<span class="gk-pord__err">${icon('alert')}<small>${esc(W.failed)}</small><button type="button" class="gk-pord__retry" tabindex="-1">${esc(W.retry)}</button></span>`
    + '</li>';
  const build = (x) => {
    const t = document.createElement('template'); t.innerHTML = tileHTML(x);
    const li = t.content.firstElementChild; x.el = li;
    const img = li.querySelector('img');
    img.addEventListener('load', () => {
      if (!RM()) g.fromTo(img, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out', clearProps: 'transform,opacity' });
    }, { once: true });
    img.src = x.preview || x.url || '';
    paint(x, true);
    return li;
  };
  /** Show an item's upload state on its tile. */
  const paint = (x, quiet = false) => {
    const li = x.el; if (!li) return;
    ['uploading', 'done', 'error'].forEach((s) => li.classList.toggle(`gk-is-${s}`, x.status === s));
    const bar = li.querySelector('.gk-pord__bar i');
    g.killTweensOf(bar);
    const v = x.status === 'uploading' ? Math.max(0.04, x.progress) : 1;
    if (quiet || RM()) { g.set(bar, { scaleX: x.status === 'error' ? 0 : v }); return; }
    g.to(bar, { scaleX: v, duration: 0.3, ease: 'power2.out' });
  };
  const shape = () => {
    const n = items.length;
    root.classList.toggle('gk-is-empty', !n);
    root.classList.toggle('gk-is-full', !!o.max && n >= o.max);
    root.querySelector('.gk-pord__count').textContent = W.count(n, o.max);
    tiles().forEach((t, i) => {
      const x = byId(t.dataset.id); if (!x) return;
      t.classList.toggle('gk-is-cover', o.cover && i === 0);
      t.querySelector('.gk-pord__num').textContent = String(i + 1);
      const st = x.status === 'uploading' ? W.uploading(Math.round(x.progress * 100)) : x.status === 'error' ? W.failed : '';
      t.setAttribute('aria-label', [W.photo(x.name, i + 1, n), o.cover && i === 0 ? W.cover : '', st].filter(Boolean).join(', '));
    });
    rove();
  };
  /** One tab stop for the grid: the current tile and its buttons; the others wait for the arrow keys. */
  const rove = () => {
    const list = tiles();
    if (!list.some((t) => t.dataset.id === focusId)) focusId = list[0]?.dataset.id ?? null;
    list.forEach((t) => {
      const on = t.dataset.id === focusId;
      t.tabIndex = on ? 0 : -1;
      t.querySelectorAll('button').forEach((b) => { b.tabIndex = on ? 0 : -1; });
    });
  };
  const focusTile = (t) => { if (!t) return; focusId = t.dataset.id; rove(); t.focus({ preventScroll: false }); };

  const tell = (text) => {
    clearTimeout(msgT);
    msg.innerHTML = `${icon('alert')}<span>${esc(text)}</span>`;
    if (!RM()) { M.shake(root.classList.contains('gk-is-full') ? grid : addLi); g.fromTo(msg, { y: -4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }); }
    msgT = setTimeout(() => { msg.textContent = ''; }, 5000);
  };

  /* ---------- uploads ---------- */
  const send = async (x) => {
    if (!o.upload) return;
    x.ac?.abort();
    const ac = new AbortController(); x.ac = ac;
    x.status = 'uploading'; x.progress = 0; paint(x); shape();
    try {
      const res = await o.upload(x.file, (p) => {
        if (ac.signal.aborted || x.status !== 'uploading') return;
        x.progress = Math.max(0, Math.min(1, +p || 0)); paint(x);
        x.el?.setAttribute('aria-label', W.photo(x.name, items.indexOf(x) + 1, items.length) + ', ' + W.uploading(Math.round(x.progress * 100)));
      }, { signal: ac.signal });
      if (ac.signal.aborted || dead) return;
      const url = typeof res === 'string' ? res : res?.url;
      if (res && typeof res === 'object' && res.id != null) {
        if (focusId === x.id) focusId = String(res.id);
        x.id = String(res.id); if (x.el) x.el.dataset.id = x.id;
      }
      if (url) x.url = url;
      x.status = 'done'; x.progress = 1; paint(x);
      if (x.el && !RM()) g.fromTo(x.el.querySelector('.gk-pord__bar'), { opacity: 1 }, { opacity: 0, duration: 0.4, delay: 0.35, clearProps: 'opacity' });
      say(W.uploaded(x.name)); changed();
    } catch (err) {
      if (ac.signal.aborted || dead) return;
      x.status = 'error'; paint(x); shape();
      if (x.el && !RM()) M.shake(x.el);
      say(`${x.name}: ${W.failed}`); o.onError?.(pub(x), err, api);
    } finally { if (x.ac === ac) x.ac = null; }
  };
  const forget = (x) => { x.ac?.abort(); x.ac = null; if (x.own) { const u = x.preview; setTimeout(() => URL.revokeObjectURL(u), 1000); } };

  /* ---------- removing & undo ---------- */
  const settle = () => {   // the Undo chip runs out: the removed photo is gone for good
    if (!gone) return;
    clearTimeout(gone.timer); forget(gone.x); gone = null;
    g.killTweensOf([chip, drain]);
    if (RM()) { chip.hidden = true; return; }
    g.to(chip, { y: 8, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => { chip.hidden = true; g.set(chip, { clearProps: 'all' }); } });
  };
  const showChip = () => {
    g.killTweensOf([chip, drain]);
    chip.hidden = false; g.set(chip, { clearProps: 'all' });
    if (RM()) { g.set(drain, { scaleX: 0 }); return; }
    g.fromTo(chip, { y: 10, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
    g.fromTo(drain, { scaleX: 1 }, { scaleX: 0, duration: o.undo / 1000, ease: 'none' });
  };

  const api = {
    el: root, opts: o,
    /** The value: uploaded photos in order, [0] is the cover. */
    get photos() { return photos(); },
    /** Every tile, with its upload state: { id, url, name, status, progress }. */
    get items() { return items.map((x) => ({ ...pub(x), status: x.status, progress: x.progress })); },
    get busy() { return items.some((x) => x.status === 'uploading'); },
    /** Add files (a FileList or an array). Returns the ones that were let in. */
    add(files) {
      const ok = [];
      for (const f of [...(files || [])]) {
        if (!(f instanceof Blob)) continue;
        const name = f.name || 'photo';
        if (!accepts(f, o.accept)) { tell(W.wrongType(name)); o.onReject?.(f, 'type', api); continue; }
        if (o.maxSize && f.size > o.maxSize * MB) { tell(W.tooBig(name, o.maxSize)); o.onReject?.(f, 'size', api); continue; }
        if (o.max && items.length + ok.length >= o.max) { tell(W.tooMany(o.max)); o.onReject?.(f, 'count', api); break; }
        const preview = URL.createObjectURL(f);
        ok.push({ id: uid(), name, file: f, own: true, preview, url: o.upload ? '' : preview, data: {}, status: o.upload ? 'uploading' : 'done', progress: 0 });
      }
      if (!ok.length) return [];
      ok.forEach(build);
      flip(() => { ok.forEach((x) => grid.insertBefore(x.el, addLi)); items.push(...ok); shape(); }, { skip: null });
      if (!RM()) ok.forEach((x, i) => g.fromTo(x.el, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, delay: i * 0.06, ease: 'back.out(1.7)', clearProps: 'transform,opacity' }));
      say(W.added(ok.length));
      if (o.upload) { shape(); ok.forEach(send); } else changed();
      return ok.map(pub);
    },
    remove(id) {
      const x = byId(id); if (!x) return api;
      settle();
      const index = items.indexOf(x), li = x.el;
      const list = tiles(), at = list.indexOf(li);
      const next = list[at + 1] || list[at - 1];
      const hadFocus = root.contains(document.activeElement);
      items.splice(index, 1);
      if (o.undo > 0) { gone = { x, index, timer: setTimeout(settle, o.undo) }; showChip(); } else forget(x);
      const out = () => { if (items.includes(x)) return; flip(() => { li.remove(); li.classList.remove('gk-is-gone'); g.set(li, { clearProps: 'all' }); shape(); }); };
      if (RM()) out();
      else { li.classList.add('gk-is-gone'); g.to(li, { scale: 0.4, opacity: 0, duration: 0.26, ease: 'power2.in', onComplete: out }); }
      if (hadFocus) { if (next) focusTile(next); else pick.focus(); }
      if (index === 0 && items[0] && o.cover && !RM()) setTimeout(() => M.pop(items[0]?.el?.querySelector('.gk-pord__badge')), 300);
      say(o.undo > 0 ? W.removed : `${W.removed}: ${x.name}`);
      if (x.status === 'done') changed(); else shape();
      return api;
    },
    /** Bring back the photo removed last (while its chip shows). */
    undo() {
      if (!gone) return api;
      const { x, index } = gone; clearTimeout(gone.timer); gone = null;
      g.killTweensOf([chip, drain]);
      if (RM()) chip.hidden = true;
      else g.to(chip, { y: 8, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => { chip.hidden = true; g.set(chip, { clearProps: 'all' }); } });
      if (o.max && items.length >= o.max) { forget(x); tell(W.tooMany(o.max)); return api; }
      const at = Math.min(index, items.length);
      g.killTweensOf(x.el); x.el.classList.remove('gk-is-gone'); g.set(x.el, { clearProps: 'all' });
      flip(() => { grid.insertBefore(x.el, items[at]?.el || addLi); items.splice(at, 0, x); shape(); }, { skip: x.el });
      if (!RM()) g.fromTo(x.el, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
      focusTile(x.el);
      say(W.restored(x.name));
      if (x.status === 'done') changed(); else shape();
      return api;
    },
    /** Put a photo at a new place (0 = first, the cover). */
    move(id, index, { announce = true } = {}) {
      const x = byId(id); if (!x) return api;
      const from = items.indexOf(x); index = Math.max(0, Math.min(items.length - 1, index));
      if (from === index) return api;
      const cover0 = items[0];
      items.splice(from, 1); items.splice(index, 0, x);
      flip(() => { grid.insertBefore(x.el, items[index + 1]?.el || addLi); shape(); }, { fly: index === 0 && from > 1 ? x.el : null });
      if (o.cover && items[0] !== cover0 && !RM()) setTimeout(() => M.pop(items[0].el.querySelector('.gk-pord__badge')), index === 0 ? 380 : 120);
      if (announce) say(index === 0 && o.cover ? W.nowCover(x.name) : W.moved(x.name, index + 1, items.length));
      changed();
      return api;
    },
    /** Make a photo the cover: it flies to the first spot. */
    makeCover(id) { return api.move(id, 0); },
    retry(id) { const x = byId(id); if (x && x.status === 'error' && x.file) send(x); return api; },
    /** Open the file picker. */
    open() { input.click(); return api; },
    /** Replace the uploaded photos with a new list (the ones still uploading stay, after them). Same list: nothing happens. */
    set(list = []) {
      const want = (list || []).map((p) => (typeof p === 'string' ? { url: p } : p)).filter(Boolean);
      const now = photos();
      if (want.length === now.length && want.every((p, i) => p.id != null && String(p.id) === now[i].id && p.url === now[i].url && (p.name ?? now[i].name) === now[i].name)) {
        want.forEach((p, i) => { byId(now[i].id).data = { ...p }; });
        return api;
      }
      settle();
      const keep = items.filter((x) => x.status !== 'done');
      const next = want.map((p) => {
        const id = p.id != null ? String(p.id) : uid();
        const name = p.name || decodeURIComponent(String(p.url || '').split('/').pop().split('?')[0]).slice(0, 60) || 'photo';
        let x = byId(id);
        if (x && x.status === 'done') {
          if (x.url !== p.url) { if (x.own) forget(x); x.own = false; x.preview = null; x.url = p.url; x.el.querySelector('img').src = p.url; }
          x.name = name; x.data = { ...p };
        } else x = { id, name, url: p.url, preview: null, file: null, own: false, data: { ...p }, status: 'done', progress: 1 };
        return x;
      });
      const all = [...next, ...keep];
      const fresh = all.filter((x) => !x.el);
      fresh.forEach(build);
      items.filter((x) => !all.includes(x)).forEach((x) => { forget(x); x.el?.remove(); });
      flip(() => { all.forEach((x) => grid.insertBefore(x.el, addLi)); items = all; shape(); });
      if (!RM() && fresh.length < all.length) fresh.forEach((x, i) => g.fromTo(x.el, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, delay: i * 0.04, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }));
      return api;
    },
    destroy() {
      dead = true; ac.abort(); clearTimeout(msgT);
      if (gone) { clearTimeout(gone.timer); forget(gone.x); gone = null; }
      if (drag) { clearTimeout(drag.timer); drag = null; }
      items.forEach(forget);
      g.killTweensOf([chip, drain, msg, grid, addLi, ...root.querySelectorAll('.gk-pord__tile, .gk-pord__tile *')]);
      el.innerHTML = '';
    },
  };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  pick.addEventListener('click', () => api.open(), on);
  input.addEventListener('change', () => { api.add(input.files); input.value = ''; }, on);
  chip.querySelector('.gk-pord__undo').addEventListener('click', () => api.undo(), on);
  grid.addEventListener('click', (e) => {
    const t = e.target.closest('.gk-pord__tile'); if (!t) return;
    const id = t.dataset.id;
    if (e.target.closest('.gk-pord__rm')) api.remove(id);
    else if (e.target.closest('.gk-pord__cv')) { api.makeCover(id); focusTile(t); }
    else if (e.target.closest('.gk-pord__retry')) api.retry(id);
  }, on);
  grid.addEventListener('focusin', (e) => {
    const t = e.target.closest('.gk-pord__tile');
    if (t && t.dataset.id !== focusId) { focusId = t.dataset.id; rove(); }
  }, on);
  grid.addEventListener('focusout', (e) => {
    if (grab && !grid.contains(e.relatedTarget)) { const t = byId(grab.id)?.el; t?.classList.remove('gk-is-grabbed'); grab = null; }
  }, on);

  // drag files in from the desktop
  let depth = 0;
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  root.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); depth++; root.classList.add('gk-is-over'); }, on);
  root.addEventListener('dragover', (e) => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = root.classList.contains('gk-is-full') ? 'none' : 'copy'; }, on);
  root.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; root.classList.remove('gk-is-over'); } }, on);
  root.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault(); depth = 0; root.classList.remove('gk-is-over');
    api.add(e.dataTransfer.files);
  }, on);

  /* keyboard: arrows look around, Alt + arrows move, Enter picks up / puts down, Esc cancels, Delete removes */
  const cols = () => {
    const list = tiles(); if (!list.length) return 1;
    const top = list[0].offsetTop; let n = 0;
    for (const t of list) { if (t.offsetTop !== top) break; n++; }
    return Math.max(1, n);
  };
  root.addEventListener('keydown', (e) => {
    const t = e.target.closest?.('.gk-pord__tile');
    if (!t || e.target !== t) return;
    const x = byId(t.dataset.id); if (!x) return;
    const i = items.indexOf(x), n = items.length;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (grab) { t.classList.remove('gk-is-grabbed'); say(W.dropped(x.name, i + 1, n)); grab = null; }
      else { grab = { id: x.id, from: i }; t.classList.add('gk-is-grabbed'); if (!RM()) g.fromTo(t, { scale: 1 }, { keyframes: { scale: [1, 1.05, 1] }, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }); say(W.grabbed(x.name)); }
      return;
    }
    if (e.key === 'Escape' && grab) {
      e.preventDefault(); e.stopPropagation();
      const from = grab.from; grab = null; t.classList.remove('gk-is-grabbed');
      if (from !== i) api.move(x.id, from, { announce: false });
      t.focus(); say(W.cancelled); return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); grab = null; api.remove(x.id); return; }
    const c = cols();
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -c, ArrowDown: c }[e.key];
    if (step == null && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : Math.max(0, Math.min(n - 1, i + step));
    if (grab || e.altKey) { api.move(x.id, to); t.focus({ preventScroll: true }); }
    else focusTile(tiles()[to]);
  }, on);

  /* ---------- drag to reorder (mouse at once, touch after a long press) ---------- */
  let drag = null;
  const lift = () => {
    drag.on = true; drag.el.classList.add('gk-is-lift'); root.classList.add('gk-is-sorting');
    if (drag.touch) navigator.vibrate?.(8);
    if (!RM()) g.to(drag.el, { scale: 1.06, rotation: drag.tilt, duration: 0.2, ease: 'power2.out' });
  };
  const follow = (cx, cy) => {
    const gr = grid.getBoundingClientRect(), px = cx - gr.left, py = cy - gr.top;
    const over = tiles().find((t) => t !== drag.el && px >= t.offsetLeft && px <= t.offsetLeft + t.offsetWidth && py >= t.offsetTop && py <= t.offsetTop + t.offsetHeight);
    if (over) {
      const from = items.indexOf(byId(drag.el.dataset.id)), to = items.indexOf(byId(over.dataset.id));
      const x = items.splice(from, 1)[0]; items.splice(to, 0, x);
      flip(() => { grid.insertBefore(drag.el, items[to + 1]?.el || addLi); shape(); }, { skip: drag.el });
    }
    g.set(drag.el, { x: px - drag.gx - drag.el.offsetLeft, y: py - drag.gy - drag.el.offsetTop });
  };
  const endDrag = (cancel) => {
    const d = drag; drag = null; if (!d) return;
    clearTimeout(d.timer);
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel);
    if (!d.on) return;
    d.el.classList.remove('gk-is-lift'); root.classList.remove('gk-is-sorting');
    const x = byId(d.el.dataset.id);
    if (cancel && x) {
      const now = items.indexOf(x);
      if (now !== d.from) { items.splice(now, 1); items.splice(d.from, 0, x); flip(() => { grid.insertBefore(d.el, items[d.from + 1]?.el || addLi); shape(); }, { skip: d.el }); }
    }
    if (RM()) g.set(d.el, { clearProps: 'transform' });
    else g.to(d.el, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(1.6)', clearProps: 'transform' });
    const at = x ? items.indexOf(x) : -1;
    if (!cancel && x && at !== d.from) {
      if (o.cover && (at === 0 || d.from === 0) && !RM()) setTimeout(() => M.pop(items[0]?.el?.querySelector('.gk-pord__badge')), 200);
      say(at === 0 && o.cover ? W.nowCover(x.name) : W.moved(x.name, at + 1, items.length)); changed();
    }
  };
  const onMove = (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const dist = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
    if (!drag.on) {
      if (drag.touch) { if (dist > 8) endDrag(true); return; }   // a swipe before the long press: let the page scroll
      if (dist < 5) return;
      lift();
    }
    e.preventDefault();
    follow(e.clientX, e.clientY);
  };
  const onUp = (e) => { if (drag && e.pointerId === drag.pid) endDrag(false); };
  const onCancel = (e) => { if (drag && e.pointerId === drag.pid) endDrag(true); };
  grid.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('.gk-pord__tile');
    if (!t || e.button > 0 || drag || e.target.closest('button') || items.length < 2) return;
    const r = t.getBoundingClientRect();
    drag = { el: t, pid: e.pointerId, sx: e.clientX, sy: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top, on: false, touch: e.pointerType === 'touch', from: items.indexOf(byId(t.dataset.id)), tilt: (Math.random() < 0.5 ? -1 : 1) * 2 };
    if (drag.touch) drag.timer = setTimeout(() => { if (drag && !drag.on) lift(); }, 320);
    addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel);
  }, on);
  grid.addEventListener('touchmove', (e) => { if (drag?.on) e.preventDefault(); }, { passive: false, signal: ac.signal });
  grid.addEventListener('contextmenu', (e) => { if (e.target.closest('.gk-pord__tile')) e.preventDefault(); }, on);
  ac.signal.addEventListener('abort', () => { if (drag) endDrag(true); });

  if (o.value?.length) {
    api.set(o.value);
    if (!RM()) g.fromTo(tiles(), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: D(0.4), stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' });
  } else shape();
  return api;
};
