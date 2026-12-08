'use client';
/* Helpers for mounted() pieces: how props become the vanilla options (value / defaultValue, days, title) and how
   changed props are applied in place (spec.update). Not part of the public API (index.js does not export this
   file), so they may change between versions. */
import { createElement as h, forwardRef } from 'react';
import { same } from './core.js';

/* ---------- options ---------- */

/** 'YYYY-MM-DD' of a local Date. */
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** A Date made on every render (today={new Date()}) is the same day, so it is not new data: pass the day instead. */
export const dayProps = (o, keys) => { const r = { ...o }; keys.forEach((k) => { if (r[k] instanceof Date) r[k] = ymd(r[k]); }); return r; };

/**
 * Mount with the prop `key` (controlled) or else `from` as the vanilla option `as`:
 *   withDefault(C.rating)                              value / defaultValue → value
 *   withDefault(C.checklist, 'items')                  value / defaultValue → items
 *   withDefault(C.authForm, 'mode', 'mode', 'defaultMode')   mode / defaultMode → mode
 * An undefined value is left out, so the piece keeps its own default.
 */
export const withDefault = (mount, as = 'value', key = 'value', from = 'defaultValue') => (el, o) => {
  const { [key]: value, [from]: fallback, ...r } = o;
  const v = value !== undefined ? value : fallback;
  return mount(el, v !== undefined ? { ...r, [as]: v } : r);
};

/* `title` is a host prop in core (it would land on the element as a tooltip); pieces whose own option is called
   title get it through titled() under another name and takeTitle() gives it back before the vanilla code sees it. */
export const TITLE = '__geckoTitle';
export const titled = (name, Inner) => {
  const C = forwardRef(function Titled({ title, ...rest }, ref) { return h(Inner, { ...rest, [TITLE]: title, ref }); });
  C.displayName = name;
  return C;
};
export const takeTitle = (o) => { const { [TITLE]: t, ...r } = o; if (t !== undefined) r.title = t; return r; };

/* ---------- updates in place ---------- */

/** The props that changed since the last mount or update, for pieces with their own update(partial).
    null when a prop was taken away (the piece keeps old options in update(), so it mounts again). */
export const changes = (next, prev) => {
  const out = {};
  for (const k of new Set([...Object.keys(next), ...Object.keys(prev)])) {
    if (same(next[k], prev[k])) continue;
    if (!(k in next)) return null;
    out[k] = next[k];
  }
  return out;
};
/** Does the piece already hold this list? Every key the app gave must match (the piece may fill in defaults,
    and ids may come back as strings), so passing back what onChange gave never redraws anything. */
export const covers = (want, have) => Array.isArray(want) && Array.isArray(have) && want.length === have.length
  && want.every((w, i) => {
    const x = have[i];
    if (!w || typeof w !== 'object' || !x) return same(w, x);
    return Object.keys(w).every((k) => w[k] === undefined || (w[k] !== null && typeof w[k] === 'object' ? same(w[k], x[k]) || (Array.isArray(w[k]) && same(w[k].map(String), (x[k] || []).map(String))) : String(w[k]) === String(x[k])));
  });

/** An update for mounted(): apply changed props through the handle's own methods, in the order of `map`.
    map: { prop: (handle, value, next, prev, el) => false | void } — null means "nothing to do" (e.g. defaultValue).
    Any other prop that changed (or a method that returns false) mounts the piece again. */
export const inPlace = (map) => (hd, next, prev, el) => {
  const changed = [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => !same(next[k], prev[k]));
  if (!changed.every((k) => k in map)) return false;
  for (const k of Object.keys(map)) if (changed.includes(k) && map[k] && map[k](hd, next[k], next, prev, el) === false) return false;
  return true;
};
/** An update that sends changed props to the piece's update(partial) and a new value to `apply(handle, value)`. */
export const viaUpdate = (apply) => (hd, next, prev) => {
  const ch = changes(next, prev); if (!ch) return false;
  const has = 'value' in ch && ch.value !== undefined, v = ch.value;
  delete ch.value; delete ch.defaultValue;
  if (Object.keys(ch).length) hd.update(ch);
  if (has && apply) apply(hd, v);
  return true;
};
/** titled() for a piece with its own update: the update works on the real names. */
export const titledUpdate = (fn) => (hd, next, prev, el) => fn(hd, takeTitle(next), takeTitle(prev), el);
