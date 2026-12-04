/* Theme switch with a circular reveal that grows from the button (View Transitions API).
   Falls back to an instant switch where the API is missing or motion is reduced. */
import { RM } from './core.js';

export const getTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** theme('dark', buttonEl, { storageKey: 'theme', duration: 450 }) */
export const theme = (next, from, { storageKey = 'tandem:theme', duration = 450, easing = 'cubic-bezier(.65,0,.35,1)' } = {}) => {
  const root = document.documentElement;
  if (getTheme() === next) return Promise.resolve();
  const apply = () => {
    root.dataset.theme = next;
    try { if (storageKey) localStorage.setItem(storageKey, next); } catch {}
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  };
  if (!document.startViewTransition || RM()) { apply(); return Promise.resolve(); }
  const r = from?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth - 40, y = r ? r.top + r.height / 2 : 40;
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration, easing, pseudoElement: '::view-transition-new(root)' });
  }).catch(() => {});
  return vt.finished.catch(() => {});
};
export const toggleTheme = (from, opts) => theme(getTheme() === 'dark' ? 'light' : 'dark', from, opts);
/** Apply the saved theme on load (call early to avoid a flash). */
export const restoreTheme = (storageKey = 'tandem:theme') => { try { const t = localStorage.getItem(storageKey); if (t) document.documentElement.dataset.theme = t; } catch {} };
