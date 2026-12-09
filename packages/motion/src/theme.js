/* Theme switch with a circular reveal that grows from the button (View Transitions API).
   Falls back to an instant switch where the API is missing or motion is reduced. */
import { RM } from './util.js';

/* Before 0.8.1 the default key was "tandem:theme": read it once as a fallback, so a saved choice is not lost. */
const LEGACY = { 'gecko:theme': 'tandem:theme' };
const readSaved = (key) => { const v = localStorage.getItem(key); return v ?? (LEGACY[key] ? localStorage.getItem(LEGACY[key]) : null); };

export const getTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** theme('dark', buttonEl, { storageKey: 'theme', duration: 450 }) */
export const theme = (next, from, { storageKey = 'gecko:theme', duration = 450, easing = 'cubic-bezier(.65,0,.35,1)' } = {}) => {
  const root = document.documentElement;
  if (getTheme() === next) return Promise.resolve();
  const apply = () => {
    root.dataset.theme = next;
    try { if (storageKey) localStorage.setItem(storageKey, next); } catch {}
    window.dispatchEvent(new CustomEvent('gk:themechange', { detail: next }));
  };
  if (!document.startViewTransition || RM()) { apply(); return Promise.resolve(); }
  const r = from?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth - 40, y = r ? r.top + r.height / 2 : 40;
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('gk-is-theming'); // scopes the ::view-transition rule in motion.css to this switch only
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration, easing, pseudoElement: '::view-transition-new(root)' });
  }).catch(() => {});
  return vt.finished.catch(() => {}).finally(() => root.classList.remove('gk-is-theming'));
};
export const toggleTheme = (from, opts) => theme(getTheme() === 'dark' ? 'light' : 'dark', from, opts);
/** Apply the saved theme on load (call early to avoid a flash). */
export const restoreTheme = (storageKey = 'gecko:theme') => { try { const t = readSaved(storageKey); if (t) document.documentElement.dataset.theme = t; } catch {} };
