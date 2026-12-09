/* Drag & drop: pointer drag (mouse immediate, touch long-press) + elastic landing */
import { g } from './core.js';
import { RM, $$ } from './util.js';

/** Animate el from an old rect to where it is now, then squash like it landed. */
export const landFrom = (el, rect, { squash = true, rotate = 0 } = {}) => {
  if (!el || !rect || RM()) return g.timeline();
  const n = el.getBoundingClientRect();
  const tl = g.timeline();
  tl.fromTo(el, { x: rect.left - n.left, y: rect.top - n.top, rotation: rotate }, { x: 0, y: 0, rotation: 0, duration: 0.42, ease: 'power3.out' });
  if (squash) tl.fromTo(el, { scaleY: 0.8, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
  else tl.fromTo(el, { scale: 1.04 }, { scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }, 0);
  return tl;
};

/**
 * Start a drag from a pointerdown event.
 * el.addEventListener('pointerdown', e => drag(el, e, {
 *   targets: '.lane',                          // drop zones (get .gk-is-target while hovered)
 *   onDrop: (zone, rect) => { zone.append(el); landFrom(el, rect); }, // return false to snap back
 *   onClick: () => openDetails(),               // a press without moving
 * }))
 */
export const drag = (el, e, { lift = { scale: 1.04, rotation: 1.5 }, targets = '.drop', onStart, onMove, onDrop, onCancel, onClick } = {}) => {
  if (e.button > 0) return;
  const sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch';
  let started = false, armed = !touch, over = null, dx = 0, dy = 0;
  const start = () => {
    if (started) return; started = true;
    el.classList.add('gk-is-drag'); document.body.classList.add('gk-is-dragging');
    if (touch && navigator.vibrate) navigator.vibrate(8);
    g.to(el, { ...lift, duration: 0.22, ease: 'power2.out' }); onStart?.();
  };
  const lp = touch ? g.delayedCall(0.32, () => { armed = true; start(); }) : null;
  const move = (ev) => {
    dx = ev.clientX - sx; dy = ev.clientY - sy;
    if (!started) { if (!armed) { if (Math.hypot(dx, dy) > 8) { lp?.kill(); end(); } return; } if (Math.hypot(dx, dy) < 5) return; start(); }
    ev.preventDefault();
    g.set(el, { x: dx, y: dy });
    el.style.pointerEvents = 'none';
    const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(targets) ?? null;
    el.style.pointerEvents = '';
    if (t !== over) { over?.classList.remove('gk-is-target'); over = t; over?.classList.add('gk-is-target'); }
    onMove?.(dx, dy, over, ev);
  };
  const back = () => g.to(el, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.8)', clearProps: 'transform' });
  const end = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel);
    el.classList.remove('gk-is-drag'); document.body.classList.remove('gk-is-dragging'); over?.classList.remove('gk-is-target');
  };
  const up = () => {
    lp?.kill(); end();
    if (!started) { if (Math.hypot(dx, dy) < 6) onClick?.(); return; }
    const rect = el.getBoundingClientRect();
    const ok = over ? onDrop?.(over, rect, { dx, dy }) : false;
    if (ok === false || !over) { back(); onCancel?.(); }
  };
  const cancel = () => { lp?.kill(); end(); back(); onCancel?.(); };
  addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
  return { back };
};

/** Make every child matching `items` inside `root` draggable between `zones`. Moves the DOM node.
    Returns { destroy() } (stops listening). */
export const sortable = (root, { items = '[data-drag]', zones = '[data-drop]', onChange } = {}) => {
  root = $$(root)[0];
  const ac = new AbortController();
  if (!root) return { destroy: () => ac.abort() };
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(items); if (!el || !root.contains(el) || e.target.closest('button, input, a')) return;
    drag(el, e, { targets: zones, onDrop: (zone, rect) => {
      if (zone === el.parentElement) return false;
      g.set(el, { clearProps: 'transform' }); zone.appendChild(el); landFrom(el, rect); onChange?.(el, zone); return true;
    } });
  }, { signal: ac.signal });
  return { destroy: () => ac.abort() };
};
