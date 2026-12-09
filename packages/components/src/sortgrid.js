/* Pieces the photo grids share (photoOrder and photoUpload): the accept check for files, the short "why not"
   message under the grid, dropping files from the desktop onto it, and dragging tiles to a new place
   (mouse at once, touch after a long press). Internal: import them from './sortgrid.js' inside src/. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM } from '@gecko-ui-kit/motion';


/** Does a file match an accept string like 'image/*,.heic'? */
export const accepts = (file, accept) => {
  if (!accept) return true;
  const name = (file.name || '').toLowerCase(), type = (file.type || '').toLowerCase();
  return accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
};

/**
 * const tell = teller(msg, () => elementToShake, { ms, ease, render(msg, text) })
 * tell(text): write text in msg (render; default: as plain text), shake the element, fade the line in, and
 * empty it after ms. tell.stop() clears the timer (call it on destroy).
 */
export const teller = (msg, shakeEl, { ms = 5000, ease, render = (m, t) => { m.textContent = t; } } = {}) => {
  let timer = 0;
  const tell = (text) => {
    clearTimeout(timer);
    render(msg, text);
    M.shake(shakeEl());
    if (!RM()) g.fromTo(msg, { y: -4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ...(ease ? { ease } : {}) });
    timer = setTimeout(() => { msg.textContent = ''; }, ms);
  };
  tell.stop = () => clearTimeout(timer);
  return tell;
};

/**
 * fileDrop(root, { signal, off: () => false, onFiles(files, e) })
 * Files dragged in from the desktop: root gets .gk-is-over while they hover it (.gk-is-full shows "none"),
 * and onFiles runs when they are dropped. off() true = ignore them (read-only).
 */
export const fileDrop = (root, { signal, off = () => false, onFiles }) => {
  const on = { signal };
  let depth = 0;
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  root.addEventListener('dragenter', (e) => { if (off() || !hasFiles(e)) return; e.preventDefault(); depth++; root.classList.add('gk-is-over'); }, on);
  root.addEventListener('dragover', (e) => { if (off() || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = root.classList.contains('gk-is-full') ? 'none' : 'copy'; }, on);
  root.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; root.classList.remove('gk-is-over'); } }, on);
  root.addEventListener('drop', (e) => {
    if (off() || !hasFiles(e)) return;
    e.preventDefault(); depth = 0; root.classList.remove('gk-is-over');
    onFiles(e.dataTransfer.files, e);
  }, on);
};

/**
 * sortDrag(grid, {
 *   root,                    // gets .gk-is-sorting while a tile is lifted
 *   tile: '.gk-pord__tile',  // the tiles' selector
 *   tiles: () => [...],      // the tiles in grid order
 *   scale: 1.06,             // how much the lifted tile grows
 *   can: () => true,         // may a tile be picked up now (e.g. 2 or more tiles, not read-only)
 *   index: (tile) => n,      // the tile's place in the list (-1 when it is not in it)
 *   moveTo: (tile, to) => {},          // put the tile at place `to` (in the list and the grid, with FLIP)
 *   onDrop: (tile, from, to) => {},    // it was put down at a new place
 *   signal,                  // abort = stop listening (a drag going on is cancelled)
 * })
 * Mouse: the tile lifts after it moves 5px. Touch: after a 320ms long press (a swipe before that scrolls).
 * A pointercancel (or the signal aborting) puts the tile back where it was.
 */
export const sortDrag = (grid, { root, tile, tiles, scale = 1.06, can = () => true, index, moveTo, onDrop, signal }) => {
  const on = { signal };
  let drag = null;
  const lift = () => {
    drag.on = true; drag.el.classList.add('gk-is-lift'); root.classList.add('gk-is-sorting');
    if (drag.touch) navigator.vibrate?.(8);
    if (!RM()) g.to(drag.el, { scale, rotation: drag.tilt, duration: 0.2, ease: 'power2.out' });
  };
  const follow = (cx, cy) => {
    const gr = grid.getBoundingClientRect(), px = cx - gr.left, py = cy - gr.top;
    // the tile under the pointer, by layout position (ignores tiles that are still sliding)
    const over = tiles().find((t) => t !== drag.el && px >= t.offsetLeft && px <= t.offsetLeft + t.offsetWidth && py >= t.offsetTop && py <= t.offsetTop + t.offsetHeight);
    if (over) {
      const to = index(over);
      if (to >= 0 && index(drag.el) >= 0) moveTo(drag.el, to);
    }
    g.set(drag.el, { x: px - drag.gx - drag.el.offsetLeft, y: py - drag.gy - drag.el.offsetTop });
  };
  const endDrag = (cancel) => {
    const d = drag; drag = null; if (!d) return;
    clearTimeout(d.timer);
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel);
    if (!d.on) return;
    d.el.classList.remove('gk-is-lift'); root.classList.remove('gk-is-sorting');
    if (cancel) {
      const now = index(d.el);
      if (now >= 0 && now !== d.from) moveTo(d.el, d.from);
    }
    if (RM()) g.set(d.el, { clearProps: 'transform' });
    else g.to(d.el, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(1.6)', clearProps: 'transform' });
    const at = index(d.el);
    if (!cancel && at >= 0 && at !== d.from) onDrop(d.el, d.from, at);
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
    const t = e.target.closest(tile);
    if (!t || e.button > 0 || drag || e.target.closest('button') || !can()) return;
    const r = t.getBoundingClientRect();
    drag = { el: t, pid: e.pointerId, sx: e.clientX, sy: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top, on: false, touch: e.pointerType === 'touch', from: index(t), tilt: (Math.random() < 0.5 ? -1 : 1) * 2 };
    if (drag.touch) drag.timer = setTimeout(() => { if (drag && !drag.on) lift(); }, 320);
    addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel);
  }, on);
  // while a finger holds a tile, the page must not scroll
  grid.addEventListener('touchmove', (e) => { if (drag?.on) e.preventDefault(); }, { passive: false, signal });
  grid.addEventListener('contextmenu', (e) => { if (e.target.closest(tile)) e.preventDefault(); }, on);
  signal.addEventListener('abort', () => { if (drag) endDrag(true); });
};
