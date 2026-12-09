/* Inspection pins: mark damage on a picture of the thing being handed over (the side of a bike, a camera, a
   tent). Tap or click the picture and a numbered pin drops onto that spot with a small bounce and a ring that
   spreads out. A panel under the picture lets you pick what it is (scratch, dent… from `kinds`), write a note
   and add a photo. Pins can be dragged to the exact spot, deleted (the other numbers roll to their new values),
   and are listed beside the picture (below it on narrow screens). Positions are kept in % of the picture, so
   pins stay on the same spot at any size. Each pin can belong to a stage ('pickup' or 'return'): on a return
   check the pickup pins show faded and locked, so only new damage stands out. readOnly shows the pins only.
   Keyboard: the picture is focusable, Enter drops a pin in the middle, arrow keys move the selected pin
   (Shift = further), Delete removes it, Escape closes the panel. With reduced motion pins just appear. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized, styleAttr } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from './core.js';
import { imgSrc } from './img.js';
import { clamp, given, uid, speak, takeOver, own } from './util.js';

const KINDS = [
  { id: 'scratch', label: 'Scratch', color: 'var(--gk-hue-amber)' },
  { id: 'dent', label: 'Dent', color: 'var(--gk-hue-rose)' },
  { id: 'crack', label: 'Crack', color: 'var(--gk-hue-violet)' },
  { id: 'missing', label: 'Missing part', color: 'var(--gk-hue-sky)' },
];
const WORDS = localized('inspectPins', {
  label: 'Inspection picture',
  hint: 'Click or tap the picture to mark a spot. Enter adds a mark in the middle, arrow keys move the selected mark, Delete removes it.',
  mark: (n) => `Mark ${n}`, marks: 'Marks', empty: 'No marks yet. Tap the picture where you see damage.', emptyRead: 'No marks.',
  kind: 'Kind', note: 'Note', notePlaceholder: 'What does it look like? How big?',
  photo: 'Add photo', photoChange: 'Change photo', photoRemove: 'Remove photo', photoFailed: "Couldn't add the photo",
  remove: 'Delete', done: 'Done', close: 'Close', earlier: 'Earlier check, locked',
  stages: { pickup: 'Pickup', return: 'Return' },
  added: (n, kind) => `Mark ${n} added: ${kind}.`, removed: (n) => `Mark ${n} deleted.`, moved: (n) => `Mark ${n} moved.`,
  full: 'No more marks can be added.',
});
const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 8h3l1.6-2.2A1.5 1.5 0 0 1 9.8 5h4.4a1.5 1.5 0 0 1 1.2.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const r1 = (v) => Math.round(clamp(v, 0, 100) * 10) / 10;

/**
 * const ins = inspectPins(el, {
 *   image: '/img/scooter-side.jpg', alt: 'Scooter, left side',   // or backdrop: '<svg>…</svg>' | an Element
 *   ratio: '16 / 10',          // box shape for a backdrop (an image keeps its own shape)
 *   value: [{ id, x, y, kind, note, photo, stage }],   // x, y in % of the picture (0–100)
 *   kinds: [{ id: 'scratch', label: 'Scratch', color: '#e39a14' }, …],
 *   stage: 'pickup',           // the check being done now: new pins get this stage
 *   compare: true,             // pins from another stage show faded and locked (false = all editable)
 *   readOnly: false,           // show the pins only (the panel still opens to read them)
 *   photos: true,              // let each pin carry a photo
 *   onPhoto: async (file, pin) => url,   // upload it and return its URL (default: a local object URL)
 *   max: Infinity, list: true, // most pins allowed · show the list of marks
 *   words: { label, hint, mark(n), marks, empty, emptyRead, kind, note, notePlaceholder, photo, photoChange,
 *            photoRemove, photoFailed, remove, done, close, earlier, stages: { pickup, return }, added(n, kind), removed(n), moved(n), full },
 *   onChange(pins), onSelect(pin | null)
 * })
 * ins.value · ins.set(pins) · ins.setItems(pins) · ins.add({ x, y, kind, note }) · ins.remove(id) · ins.select(id | null)
 * ins.update(opts) · ins.picture (the box the pins sit on) · ins.el · ins.destroy()
 */
export const inspectPins = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { kinds: KINDS, stage: 'pickup', compare: true, readOnly: false, photos: true, max: Infinity, list: true, ratio: '16 / 10', ...given(opts) };
  let W = { ...WORDS, ...o.words, stages: { ...WORDS.stages, ...o.words?.stages } };
  const made = new Set();                       // object URLs this component made (freed when their photo goes)
  const clean = (p) => ({ id: String(p.id ?? uid('pin')), x: r1(+p.x || 0), y: r1(+p.y || 0), kind: p.kind ?? o.kinds[0]?.id, note: p.note ?? '', photo: p.photo ?? '', stage: p.stage ?? o.stage });
  let pins = (o.value || []).map(clean);
  let sel = null, lastKind = null, drag = null, eatClick = false, dead = false;
  const hid = uid('gk-ip-h');
  const out = () => pins.map((p) => ({ ...p }));
  const kindOf = (id) => o.kinds.find((k) => k.id === id) || { id, label: id ?? '', color: 'var(--gk-accent)' };
  const byId = (id) => pins.find((p) => p.id === String(id));
  const numOf = (p) => pins.indexOf(p) + 1;
  const locked = (p) => o.readOnly || (o.compare && p.stage !== o.stage);
  const old = (p) => o.compare && p.stage !== o.stage;
  const free = (url) => { if (url && made.has(url)) { URL.revokeObjectURL(url); made.delete(url); } };
  const change = () => o.onChange?.(out(), api);

  let root, pic, layer, panel, list, sr;
  const say = (t) => speak(sr, t);

  /* ---------- drawing ---------- */
  const build = () => {
    const bg = o.image ? `<img class="gk-ip__img" ${imgSrc(o.image, { sizes: '(max-width: 760px) 100vw, 760px' })} alt="${esc(o.alt ?? '')}" draggable="false">` : `<div class="gk-ip__bg">${typeof o.backdrop === 'string' ? o.backdrop : ''}</div>`;
    el.innerHTML = `<div class="gk-ip${o.readOnly ? ' gk-ip--ro' : ''}${o.list ? '' : ' gk-ip--nolist'}"><div class="gk-ip__wrap"><div class="gk-ip__main">`
      + `<div class="gk-ip__pic${o.image ? '' : ' gk-ip__pic--box'}" tabindex="0" role="group" aria-label="${esc(W.label)}"${o.readOnly ? '' : ` aria-describedby="${hid}"`}${o.image ? '' : `${styleAttr(`aspect-ratio:${esc(String(o.ratio))}`)}`}>${bg}<div class="gk-ip__layer"></div></div>`
      + `<div class="gk-ip__panel" hidden></div></div>`
      + (o.list ? `<div class="gk-ip__side"><div class="gk-ip__lhead"><b>${esc(W.marks)}</b><span class="gk-ip__count">0</span></div><ol class="gk-ip__list"></ol><p class="gk-ip__empty">${esc(o.readOnly ? W.emptyRead : W.empty)}</p></div>` : '')
      + `</div><span class="gk-ip__sr" id="${hid}">${esc(o.readOnly ? '' : W.hint)}</span><span class="gk-ip__sr" role="status"></span></div>`;
    root = el.firstElementChild; pic = root.querySelector('.gk-ip__pic'); layer = root.querySelector('.gk-ip__layer');
    panel = root.querySelector('.gk-ip__panel'); list = root.querySelector('.gk-ip__list'); sr = root.querySelector('[role="status"]');
    if (o.backdrop && typeof o.backdrop !== 'string' && o.backdrop.nodeType) root.querySelector('.gk-ip__bg').append(o.backdrop);
    pins.forEach((p) => layer.append(pinEl(p)));
    drawList(); paint();
  };
  const pinEl = (p) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gk-ip__pin'; b.dataset.id = p.id;
    b.innerHTML = '<span class="gk-ip__num"><span></span></span>';
    return b;
  };
  const pinOf = (id) => layer.querySelector(`.gk-ip__pin[data-id="${CSS.escape(String(id))}"]`);
  const nameOf = (p) => `${W.mark(numOf(p))}: ${kindOf(p.kind).label}${p.note ? `, ${p.note}` : ''}${old(p) ? ` (${W.stages[p.stage] ?? p.stage})` : ''}`;
  /** A number that rolls when it changes (old one up and out, new one up from below). */
  const setNum = (box, n, animate) => {
    const cur = box.lastElementChild, t = String(n);
    if (cur && cur.textContent === t) return;
    if (!animate || RM() || !cur?.textContent) { box.innerHTML = `<span>${t}</span>`; return; }
    [...box.children].slice(0, -1).forEach((x) => x.remove());
    const nx = document.createElement('span'); nx.textContent = t; box.append(nx);
    g.to(cur, { yPercent: -90, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => cur.remove() });
    g.fromTo(nx, { yPercent: 90, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'back.out(2)', delay: 0.08, clearProps: 'transform,opacity' });
  };
  /** Put every pin where its data says (position, colour, number, state). */
  const paint = (animateNums = false) => {
    pins.forEach((p) => {
      const b = pinOf(p.id); if (!b) return;
      b.style.setProperty('--x', `${p.x}%`); b.style.setProperty('--y', `${p.y}%`); b.style.setProperty('--c', kindOf(p.kind).color);
      b.classList.toggle('gk-is-sel', sel === p.id); b.classList.toggle('gk-is-old', old(p)); b.classList.toggle('gk-is-locked', locked(p));
      b.setAttribute('aria-label', nameOf(p)); b.setAttribute('aria-pressed', sel === p.id);
      setNum(b.firstElementChild, numOf(p), animateNums);
    });
    pic.classList.toggle('gk-is-full', pins.filter((p) => !old(p)).length >= o.max);
  };
  const thumb = (url) => (url ? `<img src="${esc(url)}" alt="">` : '');
  const drawList = (animate = false) => {
    if (!list) return;
    const count = root.querySelector('.gk-ip__count');
    const before = count.textContent;
    count.textContent = pins.length;
    if (animate && before !== String(pins.length)) M.pop(count);
    root.querySelector('.gk-ip__empty').hidden = pins.length > 0;
    const have = new Map($$('li', list).map((li) => [li.dataset.id, li]));
    pins.forEach((p, i) => {
      let li = have.get(p.id);
      const fresh = !li;
      if (fresh) { li = document.createElement('li'); li.dataset.id = p.id; li.innerHTML = '<button type="button" class="gk-ip__item"><span class="gk-ip__badge"><span class="gk-ip__num"><span></span></span></span><span class="gk-ip__itxt"><b></b><small></small></span><span class="gk-ip__ithumb"></span></button>'; }
      const k = kindOf(p.kind), btn = li.firstElementChild;
      btn.style.setProperty('--c', k.color);
      btn.classList.toggle('gk-is-sel', sel === p.id); btn.classList.toggle('gk-is-old', old(p));
      btn.setAttribute('aria-pressed', sel === p.id);
      btn.querySelector('b').textContent = k.label;
      btn.querySelector('small').textContent = [old(p) || (o.compare && pins.some((x) => x.stage !== p.stage)) ? W.stages[p.stage] ?? p.stage : '', p.note].filter(Boolean).join(' · ') || '—';
      const th = btn.querySelector('.gk-ip__ithumb'); if (th.dataset.u !== p.photo) { th.dataset.u = p.photo; th.innerHTML = thumb(p.photo); }
      setNum(btn.querySelector('.gk-ip__num'), i + 1, animate);
      if (list.children[i] !== li) list.insertBefore(li, list.children[i] || null);
      if (fresh && animate && !RM()) g.fromTo(li, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'height,opacity' });
      have.delete(p.id);
    });
    have.forEach((li) => {
      if (!animate || RM()) { li.remove(); return; }
      li.dataset.id = ''; li.style.pointerEvents = 'none';
      g.to(li, { height: 0, opacity: 0, marginTop: 0, marginBottom: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => li.remove() });
    });
  };

  /* ---------- the panel ---------- */
  const drawPanel = () => {
    const p = byId(sel);
    if (!p) return;
    const k = kindOf(p.kind), lk = locked(p);
    panel.style.setProperty('--ax', `${clamp(p.x, 4, 96)}%`);
    panel.style.setProperty('--c', k.color);
    panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', W.mark(numOf(p)));
    const stage = o.compare && pins.some((x) => x.stage !== p.stage) ? `<span class="gk-tag gk-tag--plain">${esc(W.stages[p.stage] ?? p.stage)}</span>` : '';
    const photo = p.photo ? `<span class="gk-ip__photo"><img src="${esc(p.photo)}" alt="">${lk ? '' : `<button type="button" class="gk-ip__unphoto" data-act="unphoto" aria-label="${esc(W.photoRemove)}">${X}</button>`}</span>` : '';
    panel.innerHTML = `<div class="gk-ip__ptop"><span class="gk-ip__badge"><span class="gk-ip__num"><span>${numOf(p)}</span></span></span><b>${esc(W.mark(numOf(p)))}</b>${stage}`
      + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-ip__x" data-act="close" aria-label="${esc(W.close)}">${X}</button></div>`
      + (lk
        ? `<p class="gk-ip__read"><span class="gk-ip__kind gk-is-on"${styleAttr(`--c:${esc(k.color)}`)}><i></i>${esc(k.label)}</span>${old(p) && !o.readOnly ? `<small>${esc(W.earlier)}</small>` : ''}</p>${p.note ? `<p class="gk-ip__rnote">${esc(p.note)}</p>` : ''}${photo}`
        : `<div class="gk-ip__kinds" role="radiogroup" aria-label="${esc(W.kind)}">${o.kinds.map((x) => `<button type="button" role="radio" class="gk-ip__kind${x.id === p.kind ? ' gk-is-on' : ''}" aria-checked="${x.id === p.kind}" tabindex="${x.id === p.kind ? 0 : -1}" data-kind="${esc(x.id)}"${styleAttr(`--c:${esc(x.color)}`)}><i></i>${esc(x.label)}</button>`).join('')}</div>`
          + `<label class="gk-ip__field"><span class="gk-ip__sr">${esc(W.note)}</span><textarea class="gk-input gk-ip__note" rows="2" placeholder="${esc(W.notePlaceholder)}">${esc(p.note)}</textarea></label>`
          + `<div class="gk-ip__pfoot">${o.photos ? `${photo}<button type="button" class="gk-btn gk-btn--sm" data-act="photo">${CAM}<span>${esc(p.photo ? W.photoChange : W.photo)}</span></button><input type="file" accept="image/*" hidden>` : ''}`
          + `<span class="gk-ip__acts"><button type="button" class="gk-btn gk-btn--sm gk-btn--ghost gk-ip__del" data-act="remove">${icon('minus')}<span>${esc(W.remove)}</span></button><button type="button" class="gk-btn gk-btn--sm gk-btn--primary" data-act="close">${esc(W.done)}</button></span></div>`);
  };
  const openPanel = (animate = true) => {
    const was = !panel.hidden;
    drawPanel();
    if (was) { if (animate && !RM()) g.fromTo(panel.children, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', stagger: 0.02, clearProps: 'transform,opacity' }); return; }
    panel.hidden = false;
    if (animate && !RM()) g.fromTo(panel, { height: 0, opacity: 0, y: -6 }, { height: 'auto', opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', clearProps: 'height,opacity,transform' });
  };
  const closePanel = (animate = true) => {
    if (panel.hidden) return;
    g.killTweensOf(panel);
    if (!animate || RM()) { panel.hidden = true; panel.innerHTML = ''; return; }
    g.to(panel, { height: 0, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => { panel.hidden = true; panel.innerHTML = ''; g.set(panel, { clearProps: 'height,opacity' }); } });
  };
  const focusIn = () => (panel.querySelector('.gk-ip__kind.gk-is-on') || panel.querySelector('textarea') || panel.querySelector('[data-act="close"]'))?.focus();
  const select = (id, { focusPanel = false, animate = true } = {}) => {
    const p = id == null ? null : byId(id);
    const next = p ? p.id : null;
    if (next === sel && p) { if (focusPanel) focusIn(); return; }
    sel = next;
    paint(); drawList();
    if (p) {
      openPanel(animate);
      const b = pinOf(p.id);
      if (b && animate && !RM()) g.fromTo(b, { scale: 1.25 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
      if (focusPanel) focusIn();
    } else closePanel(animate);
    o.onSelect?.(p ? { ...p } : null, api);
  };

  /* ---------- changing pins ---------- */
  const drop = (b) => {
    if (RM()) return;
    g.fromTo(b, { y: -34, scale: 0.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'bounce.out', clearProps: 'transform,opacity' });
    const ring = document.createElement('i');
    ring.className = 'gk-ip__ring'; ring.style.cssText = b.style.cssText;
    layer.insertBefore(ring, b);
    g.fromTo(ring, { scale: 0.3, opacity: 0.7 }, { scale: 2.8, opacity: 0, duration: 0.75, delay: 0.32, ease: 'power2.out', onComplete: () => ring.remove() });
  };
  const add = (pt, { quiet = false } = {}) => {
    if (o.readOnly || pins.filter((p) => !old(p)).length >= o.max) { say(W.full); if (pic) M.shake(pic); return null; }
    const p = clean({ kind: lastKind ?? o.kinds[0]?.id, ...pt, stage: pt.stage ?? o.stage, id: pt.id ?? uid('pin') });
    pins.push(p);
    const b = pinEl(p); layer.append(b);
    paint(); drawList(true); drop(b);
    if (!quiet) say(W.added(numOf(p), kindOf(p.kind).label));
    select(p.id);
    change();
    return { ...p };
  };
  const remove = (id) => {
    const p = byId(id); if (!p) return api;
    const n = numOf(p);
    pins = pins.filter((x) => x !== p);
    free(p.photo);
    const b = pinOf(p.id);
    if (b) { b.dataset.id = ''; if (RM()) b.remove(); else g.to(b, { scale: 0, opacity: 0, duration: 0.25, ease: 'back.in(2)', onComplete: () => b.remove() }); }
    if (sel === p.id) { sel = null; closePanel(); o.onSelect?.(null, api); }
    paint(true); drawList(true);
    say(W.removed(n));
    change();
    return api;
  };
  const patch = (p, next, redraw = true) => {
    Object.assign(p, next);
    paint(); drawList();
    if (redraw) drawPanel();
    change();
  };
  const nudge = (p, dx, dy) => {
    if (locked(p)) return;
    p.x = r1(p.x + dx); p.y = r1(p.y + dy);
    paint(); drawPanel(); change();
    say(W.moved(numOf(p)));
  };
  /** Pointer position → % of the picture. */
  const at = (e) => { const r = pic.getBoundingClientRect(); return { x: r1(((e.clientX - r.left) / r.width) * 100), y: r1(((e.clientY - r.top) / r.height) * 100) }; };

  /* ---------- events ---------- */
  const ac = new AbortController(), on = { signal: ac.signal };
  const wire = () => {
    el.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.gk-ip__pin'), p = b && byId(b.dataset.id);
      if (!p || e.button > 0 || locked(p)) return;
      drag = { b, p, x0: e.clientX, y0: e.clientY, pid: e.pointerId, live: false };
      eatClick = false;
    }, on);
    el.addEventListener('click', (e) => {
      if (eatClick) { eatClick = false; return; }
      const t = e.target;
      const b = t.closest('.gk-ip__pin');
      if (b) { select(b.dataset.id === sel ? null : b.dataset.id, { focusPanel: e.detail === 0 }); return; }
      const item = t.closest('.gk-ip__item');
      if (item) { const id = item.parentElement.dataset.id; if (id) { select(id); const pb = pinOf(id); if (pb && !RM()) g.fromTo(pb, { scale: 1.35 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .45)', clearProps: 'transform' }); } return; }
      const k = t.closest('.gk-ip__kind[data-kind]');
      if (k) { const p = byId(sel); if (p && !locked(p)) { lastKind = k.dataset.kind; patch(p, { kind: k.dataset.kind }); panel.querySelector(`[data-kind="${CSS.escape(lastKind)}"]`)?.focus(); M.pop(panel.querySelector(`[data-kind="${CSS.escape(lastKind)}"] i`)); } return; }
      const act = t.closest('[data-act]')?.dataset.act;
      if (act === 'close') { const id = sel; select(null); pinOf(id)?.focus(); return; }
      if (act === 'remove') { const id = sel; const i = pins.findIndex((x) => x.id === id); remove(id); (pinOf(pins[Math.min(i, pins.length - 1)]?.id) || pic).focus(); return; }
      if (act === 'photo') { panel.querySelector('input[type=file]')?.click(); return; }
      if (act === 'unphoto') { const p = byId(sel); if (p) { free(p.photo); patch(p, { photo: '' }); panel.querySelector('[data-act="photo"]')?.focus(); } return; }
      if (t.closest('.gk-ip__layer') || t === pic || t.closest('.gk-ip__bg') || t.classList.contains('gk-ip__img')) {
        if (o.readOnly) { select(null); return; }
        add(at(e));
      }
    }, on);
    el.addEventListener('input', (e) => {
      if (!e.target.classList.contains('gk-ip__note')) return;
      const p = byId(sel); if (p) patch(p, { note: e.target.value }, false);
    }, on);
    el.addEventListener('change', async (e) => {
      const inp = e.target;
      if (inp.type !== 'file' || !inp.files?.[0]) return;
      const p = byId(sel), file = inp.files[0]; inp.value = '';
      if (!p) return;
      const btn = panel.querySelector('[data-act="photo"]');
      btn?.classList.add('gk-is-busy');
      try {
        let url = o.onPhoto ? await o.onPhoto(file, { ...p }) : null;
        if (!url && !o.onPhoto) { url = URL.createObjectURL(file); made.add(url); }
        if (dead || !url) return;
        free(p.photo);
        patch(p, { photo: url }, sel === p.id);
        const ph = panel.querySelector('.gk-ip__photo');
        if (ph && !RM()) g.fromTo(ph, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'transform,opacity' });
      } catch { M.shake(btn); say(W.photoFailed); } finally { btn?.classList.remove('gk-is-busy'); }
    }, on);
    el.addEventListener('keydown', (e) => {
      const onPin = e.target.closest('.gk-ip__pin'), onPic = e.target === pic;
      const kind = e.target.closest('.gk-ip__kind[data-kind]');
      if (kind && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {   // roving radio group
        e.preventDefault();
        const all = $$('.gk-ip__kind[data-kind]', panel), i = all.indexOf(kind), d = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
        all[(i + d + all.length) % all.length].click();
        return;
      }
      if (e.key === 'Escape' && sel) { e.preventDefault(); const id = sel; select(null); (pinOf(id) || pic).focus(); return; }
      if (!onPin && !onPic) return;
      const p = onPin ? byId(onPin.dataset.id) : byId(sel);
      if (onPic && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        let x = 50, y = 50;
        while (pins.some((q) => Math.abs(q.x - x) < 2 && Math.abs(q.y - y) < 2) && x < 90) { x += 5; y += 3; }
        add({ x, y });
        pinOf(sel)?.focus();
        return;
      }
      if (!p) return;
      const step = e.shiftKey ? 5 : 1;
      const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (mv) { e.preventDefault(); nudge(p, ...mv); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && !locked(p)) {
        e.preventDefault();
        const i = pins.indexOf(p); remove(p.id);
        (pinOf(pins[Math.min(i, pins.length - 1)]?.id) || pic).focus();
      }
    }, on);
    const hl = (e) => {
      const item = e.target.closest?.('.gk-ip__item'); const id = e.type === 'pointerover' || e.type === 'focusin' ? item?.parentElement.dataset.id : null;
      $$('.gk-ip__pin', layer).forEach((b) => b.classList.toggle('gk-is-hl', !!id && b.dataset.id === id));
    };
    el.addEventListener('pointerover', hl, on); el.addEventListener('pointerout', hl, on);
    el.addEventListener('focusin', hl, on); el.addEventListener('focusout', hl, on);
  };
  addEventListener('pointermove', (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    if (!st.live) {
      if (Math.hypot(e.clientX - st.x0, e.clientY - st.y0) < 4) return;
      st.live = true; eatClick = true; st.b.classList.add('gk-is-drag');
      try { st.b.setPointerCapture(st.pid); } catch { /* fine */ }
    }
    e.preventDefault();
    const pt = at(e);
    st.p.x = pt.x; st.p.y = pt.y;
    st.b.style.setProperty('--x', `${pt.x}%`); st.b.style.setProperty('--y', `${pt.y}%`);
    if (sel === st.p.id) panel.style.setProperty('--ax', `${clamp(pt.x, 4, 96)}%`);
  }, on);
  const up = (e) => {
    const st = drag; if (!st || e.pointerId !== st.pid) return;
    drag = null;
    if (!st.live) return;
    st.b.classList.remove('gk-is-drag');
    if (!RM()) g.fromTo(st.b, { scale: 1.2 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
    paint(); drawList(); change();
    say(W.moved(numOf(st.p)));
    setTimeout(() => { eatClick = false; }, 0);
  };
  addEventListener('pointerup', up, on);
  addEventListener('pointercancel', up, on);

  const api = {
    get el() { return root; },
    get picture() { return pic; },
    get value() { return out(); },
    /** New pins (e.g. from the app's state). Pins that are still there stay put; new ones drop in. */
    set(list2) {
      const next = (list2 || []).map(clean), ids = new Set(next.map((p) => p.id));
      pins.filter((p) => !ids.has(p.id)).forEach((p) => { const b = pinOf(p.id); if (b) b.remove(); });
      const known = new Set(pins.map((p) => p.id));
      pins = next;
      pins.forEach((p) => { if (!known.has(p.id)) { const b = pinEl(p); layer.append(b); drop(b); } });
      if (sel && !byId(sel)) { sel = null; closePanel(false); }
      paint(true); drawList(true);
      if (sel && !panel.contains(document.activeElement)) drawPanel();
      return api;
    },
    setItems(list) { return api.set(list); },
    add: (pt = {}) => add({ x: 50, y: 50, ...pt }),
    remove,
    select: (id) => { select(id); return api; },
    /** Change options (image, backdrop, kinds, stage, compare, readOnly, photos, max, list, words…) and redraw. */
    update(next = {}) {
      o = { ...o, ...given(next) };
      W = { ...WORDS, ...o.words, stages: { ...WORDS.stages, ...o.words?.stages } };
      if (next.value) pins = next.value.map(clean);
      if (sel && !byId(sel)) sel = null;
      build();
      if (sel) openPanel(false);
      return api;
    },
    destroy() { dead = true; ac.abort(); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },   // photo URLs stay valid: the app may still show them
  };
  build();
  wire();
  return own(el, api);
};
