'use client';
/* Controls from @gecko-ui-kit/components (segmented, switch, checkbox, tabs, chips, slider, colour, search,
   dropdown, code field) as React components.
   Each one works controlled (value + onChange) or uncontrolled (defaultValue). React owns the state;
   the vanilla motion helpers only animate (thumb, knob, pop). */
import { forwardRef, useRef, useEffect, useState } from 'react';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import * as O from '@gecko-ui-kit/overlays';
import { h, cx, iconNode, useControllable, useIsoLayoutEffect, useLatest } from './core.js';

const assignRef = (ref, el) => { if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; };

/**
 * <Switch checked={on} onChange={setOn} label="Wi-Fi" />   (or defaultChecked)
 * Same markup as sw(on, label): a button with role="switch"; the knob springs across.
 * onChange(checked, event)
 */
export const Switch = forwardRef(function Switch({ checked, defaultChecked = false, onChange, label, className, onClick, ...rest }, ref) {
  const [on, setOn] = useControllable(checked, defaultChecked, onChange);
  const el = useRef(null), first = useRef(true);
  useIsoLayoutEffect(() => { M.switchKnob(el.current, !!on, !first.current); first.current = false; }, [on]);
  return h('button', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, type: 'button', role: 'switch', 'aria-checked': !!on, 'aria-label': label, ...rest,
    className: cx('gk-switch', className),
    onClick: (e) => { onClick?.(e); if (!e.defaultPrevented) setOn(!on, e); },
  }, h('i'));
});

/**
 * <Segmented value={view} onChange={setView} options={[['list', 'List', 'list'], ['grid', 'Grid', 'cards']]} />
 * Same as seg(name, options, value, { size }): the thumb stretches to the pressed button.
 * options: [id, label, icon?, count?] arrays, { value, label, icon, count } objects or plain strings. onChange(value, event)
 */
export const Segmented = forwardRef(function Segmented({ options = [], value, defaultValue, onChange, size, name, className, ...rest }, ref) {
  const list = options.map(normOption);
  const [v, setV] = useControllable(value, defaultValue ?? list[0]?.value, onChange);
  const root = useRef(null), thumb = useRef(null), first = useRef(true);
  const current = () => root.current?.querySelector('button[aria-pressed="true"]');
  useIsoLayoutEffect(() => { M.indicator(thumb.current, current(), { animate: !first.current, radius: 'auto' }); first.current = false; }, [v, list.length]);
  useEffect(() => M.trackIndicator(thumb.current, current, { radius: 'auto' }), []);
  return h('div', { ref: (n) => { root.current = n; assignRef(ref, n); }, role: 'group', 'data-seg': name, ...rest, className: cx('gk-seg', size && 'gk-seg--' + size, className) },
    h('span', { className: 'gk-seg__thumb', ref: thumb }),
    list.map((o) => h('button', {
      key: o.value, type: 'button', 'data-v': o.value, 'aria-pressed': o.value === v, disabled: o.disabled,
      onClick: (e) => { if (o.value === v) return; M.pop(e.currentTarget); setV(o.value, e); },
    }, iconNode(o.icon), o.label, o.count != null && o.count !== '' && h('span', { className: 'gk-seg__count' }, o.count))));
});

/** [id, label, icon] | { value, label, icon, disabled } | 'id' → { value, label, icon, disabled } */
export const normOption = (o) => Array.isArray(o) ? { value: o[0], label: o[1] ?? o[0], icon: o[2], count: o[3] }
  : o && typeof o === 'object' ? { label: o.value, ...o } : { value: o, label: o };

/**
 * <Checkbox checked={done} onChange={setDone} label="Helmet returned" />   (or defaultChecked)
 * Same markup as chk(on, label): a button with role="checkbox" and a tick; it pops when ticked.
 * onChange(checked, event)
 */
export const Checkbox = forwardRef(function Checkbox({ checked, defaultChecked = false, onChange, label, className, onClick, ...rest }, ref) {
  const [on, setOn] = useControllable(checked, defaultChecked, onChange);
  return h('button', {
    ref, type: 'button', role: 'checkbox', 'aria-checked': !!on, 'aria-label': label, ...rest,
    className: cx('gk-check', className),
    onClick: (e) => { onClick?.(e); if (e.defaultPrevented) return; M.pop(e.currentTarget); setOn(!on, e); },
  }, iconNode('check'));
});

/** [id, label, count] | { value, label, count, disabled } | 'id' */
const normTab = (o) => Array.isArray(o) ? { value: o[0], label: o[1] ?? o[0], count: o[2] }
  : o && typeof o === 'object' ? { label: o.value, ...o } : { value: o, label: o };

/**
 * <Tabs items={[['all', 'All bookings'], ['late', 'Late', 3]]} value={tab} onChange={setTab} />
 * Same as tabs(items, value, { name }): tab buttons with a line that stretches to the selected one; a count shows as a badge.
 * onChange(value, event)
 */
export const Tabs = forwardRef(function Tabs({ items = [], value, defaultValue, onChange, name = 'tabs', className, ...rest }, ref) {
  const list = items.map(normTab);
  const [v, setV] = useControllable(value, defaultValue ?? list[0]?.value, onChange);
  const root = useRef(null), line = useRef(null), first = useRef(true);
  const current = () => root.current?.querySelector('[aria-selected="true"]');
  useIsoLayoutEffect(() => { M.indicator(line.current, current(), { animate: !first.current, radius: 2, line: true }); first.current = false; }, [v, list.length]);
  useEffect(() => M.trackIndicator(line.current, current, { radius: 2, line: true }), []);
  return h('div', { ref: (n) => { root.current = n; assignRef(ref, n); }, role: 'tablist', 'data-tabs': name, ...rest, className: cx('gk-tabs', className) },
    h('span', { className: 'gk-tabs__line', ref: line }),
    list.map((o) => h('button', {
      key: o.value, type: 'button', role: 'tab', 'data-v': o.value, 'aria-selected': o.value === v, disabled: o.disabled,
      onClick: (e) => { if (o.value !== v) setV(o.value, e); },
    }, o.label, o.count ? h('span', { className: 'gk-badge' }, o.count) : null)));
});

/**
 * <Chips options={[['all', 'All'], ['scooter', 'Scooters', 'moto']]} value={kind} onChange={setKind} />
 * <Chips multi options={…} value={['a', 'b']} onChange={setPicked} />
 * Same as chips(items, value, { name, multi }): pill buttons; one picked, or several with multi. onChange(value | values, event)
 */
export const Chips = forwardRef(function Chips({ options = [], value, defaultValue, onChange, multi = false, name = 'chips', className, ...rest }, ref) {
  const list = options.map(normOption);
  const [v, setV] = useControllable(value, defaultValue ?? (multi ? [] : list[0]?.value), onChange);
  const isOn = (id) => (multi ? (v || []).includes(id) : id === v);
  return h('div', { ref, 'data-chips': name, ...(multi ? { 'data-multi': '' } : null), ...rest, className: cx('gk-chips', className) },
    list.map((o) => h('button', {
      key: o.value, type: 'button', className: 'gk-chip', 'data-v': o.value, 'aria-pressed': isOn(o.value), disabled: o.disabled,
      onClick: (e) => {
        if (multi) { const cur = v || []; M.pop(e.currentTarget); setV(isOn(o.value) ? cur.filter((x) => x !== o.value) : list.map((x) => x.value).filter((x) => x === o.value || cur.includes(x)), e); return; }
        if (o.value === v) return; M.pop(e.currentTarget); setV(o.value, e);
      },
    }, iconNode(o.icon), o.label)));
});

/**
 * <Range min={1} max={14} value={days} onChange={setDays} />
 * Same as range({ min, max, step, value }): a slider with a filled track (it fills up from zero when first shown)
 * and a springy thumb. onChange(value: number, event)
 */
export const Range = forwardRef(function Range({ value, defaultValue, onChange, min = 0, max = 100, step = 1, className, style, ...rest }, ref) {
  const [v, setV] = useControllable(value, defaultValue ?? Math.round((+min + +max) / 2), onChange);
  const el = useRef(null);
  const p = ((+v - +min) / ((+max - +min) || 1)) * 100 + '%';
  useIsoLayoutEffect(() => {
    const r = el.current; if (!r || M.RM()) return;
    const tw = M.g.fromTo(r, { '--gk-p': '0%' }, { '--gk-p': r.style.getPropertyValue('--gk-p'), duration: 0.9, ease: 'expo.out' });
    return () => { tw.kill(); };
  }, []);
  useIsoLayoutEffect(() => { const r = el.current; if (!r) return; M.g.killTweensOf(r); r.style.setProperty('--gk-p', p); }, [p]);
  return h('input', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, type: 'range', min, max, step, ...rest, value: v,
    className: cx('gk-range', className), style: { ...style, '--gk-p': p },
    onChange: (e) => { M.g.killTweensOf(e.currentTarget); setV(+e.currentTarget.value, e); },
  });
});

/**
 * <Swatch value={colour} onChange={setColour} aria-label="Label colour" />
 * Same as swatch(value): a colour picker drawn as a round swatch; it pops when a colour is picked.
 * onChange(value: '#rrggbb', event) runs while the colour changes.
 */
export const Swatch = forwardRef(function Swatch({ value, defaultValue = '#5b4cf0', onChange, className, ...rest }, ref) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const el = useRef(null);
  useEffect(() => { const s = el.current; const pop = () => M.pop(s); s.addEventListener('change', pop); return () => s.removeEventListener('change', pop); }, []);
  return h('input', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, type: 'color', ...rest, value: v,
    className: cx('gk-swatch', className), onChange: (e) => setV(e.currentTarget.value, e),
  });
});

/**
 * <SearchBox placeholder="Search bikes…" value={q} onChange={setQ} onSearch={run} />
 * Same as searchbox(placeholder): a field with a magnifying glass. onSearch(text, event) runs on Enter
 * (an empty box shakes instead). className / style go on the <label>; every other prop goes on the <input>. ref → the <input>.
 */
export const SearchBox = forwardRef(function SearchBox({ placeholder = 'Search…', value, defaultValue = '', onChange, onSearch, onKeyDown, size, className, style, ...rest }, ref) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const box = useRef(null);
  return h('label', { ref: box, className: cx('gk-searchbox', className), style },
    iconNode('search'),
    h('input', {
      ref, 'aria-label': placeholder, ...rest, placeholder, value: v ?? '',
      className: cx('gk-input', size && 'gk-input--' + size),
      onChange: (e) => setV(e.currentTarget.value, e),
      onKeyDown: (e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.key !== 'Enter' || !onSearch) return;
        const text = e.currentTarget.value.trim();
        if (text) onSearch(text, e); else M.shake(box.current);
      },
    }));
});

/* ---------------- dropdown (Select) ---------------- */
const normSelect = (o) => (o && typeof o === 'object' && !Array.isArray(o) && Array.isArray(o.options) ? { group: o.group ?? o.label, options: o.options.map(normOption) } : normOption(o));
const firstValue = (list) => { for (const o of list) { if (o.options) { const f = o.options.find((x) => !x.disabled); if (f) return f.value; } else if (!o.disabled) return o.value; } return ''; };

/**
 * <Select options={[['scooter', 'Scooter 125', 'moto'], ['ebike', 'E-bike', 'bike']]} value={bike} onChange={setBike} />
 * A real <select class="gk-input"> (forms, FormData and labels keep working) that dropdown() from
 * @gecko-ui-kit/overlays turns into the animated dropdown: the list pops out of the button, a highlight follows
 * the mouse and ↑ ↓, and the chosen text rolls in. Options: [value, label, icon?], { value, label, icon, disabled },
 * 'value', or a group { group: 'Bikes', options: [...] }. onChange(value, event). ref → the <select>.
 */
export const Select = forwardRef(function Select({ options = [], value, defaultValue, onChange, size, className, tabIndex, ...rest }, ref) {
  const list = options.map(normSelect);
  const [v, setV] = useControllable(value, defaultValue ?? firstValue(list), onChange);
  const sel = useRef(null), dd = useRef(null);
  const [up, setUp] = useState(false);
  useIsoLayoutEffect(() => {
    dd.current = O.dropdown(sel.current, { size }); setUp(!!dd.current);
    return () => { dd.current?.close(); };
  }, []);
  useIsoLayoutEffect(() => { dd.current?.sync(); });
  const opt = (o) => h('option', { key: o.value, value: o.value, disabled: o.disabled, 'data-icon': typeof o.icon === 'string' ? o.icon : undefined }, o.label);
  return h('span', { className: 'gk-dd-host', style: { display: 'contents' } },
    h('select', {
      ref: (n) => { sel.current = n; assignRef(ref, n); }, ...rest, value: v ?? '',
      tabIndex: up ? -1 : tabIndex, 'aria-hidden': up || undefined,
      className: cx('gk-input', size && 'gk-input--' + size, up && 'gk-dd__native', className),
      onChange: (e) => setV(e.currentTarget.value, e),
    }, list.map((o, i) => (o.options ? h('optgroup', { key: 'g' + i, label: o.group }, o.options.map(opt)) : opt(o)))));
});

/* ---------------- code field (Otp) ---------------- */
const cleanCode = (s, letters) => (letters ? String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '') : String(s ?? '').replace(/\D/g, ''));
const ANSWER = { true: 'good', good: 'good', false: 'bad', bad: 'bad' };

/**
 * <Otp length={6} split onComplete={async (code) => await verify(code)} />
 * Same as otp({ length, split, mask, letters, label, name }) wired by bindOtp: one box per character, typing moves on,
 * Backspace goes back, paste / the phone's code autofill fills every box. onComplete(code, el) runs when the last box
 * is filled; return (or resolve) true / 'good' to play the green wave (and gather into a tick), false / 'bad' to shake
 * and clear. onChange(code) runs as it is typed; value / defaultValue fill the boxes. ref → the .gk-otp element
 * (otpState / otpClear from @gecko-ui-kit/components work on it).
 */
export const Otp = forwardRef(function Otp({ length = 6, split = false, mask = false, letters = false, label = 'Verification code', name = '', value, defaultValue, onChange, onComplete, gather = true, clear = true, disabled, autoFocus, className, ...rest }, ref) {
  const el = useRef(null), last = useRef(''), cb = useLatest({ onChange, onComplete, gather, clear });
  const write = (code) => {
    const box = el.current; if (!box) return;
    const chars = [...cleanCode(code, letters)];
    box.querySelectorAll('.gk-otp__box').forEach((b, i) => { b.value = chars[i] ?? ''; b.classList.toggle('gk-is-filled', !!b.value); });
    last.current = C.otpValue(box);
  };
  useIsoLayoutEffect(() => {
    const box = el.current;
    if (value === undefined && defaultValue) write(defaultValue);
    let alive = true, tl = null;
    const report = () => { if (!alive) return; const code = C.otpValue(box); if (code !== last.current) { last.current = code; cb.current.onChange?.(code); } };
    const done = (code, node) => {
      report();
      Promise.resolve(cb.current.onComplete?.(code, node)).then((res) => {
        const state = ANSWER[String(res)]; if (!alive || !state) return;
        tl = C.otpState(node, state, { gather: cb.current.gather, clear: cb.current.clear });
        tl.eventCallback('onComplete', report);
      });
    };
    C.bindOtp(box, done);
    const evs = ['input', 'paste', 'keydown'];
    evs.forEach((t) => box.addEventListener(t, report));
    if (autoFocus) box.querySelector('.gk-otp__box')?.focus();
    return () => {
      alive = false; tl?.kill();
      const i = box.__otpDone?.indexOf(done); if (i > -1) box.__otpDone.splice(i, 1);
      evs.forEach((t) => box.removeEventListener(t, report));
    };
  }, []);
  useIsoLayoutEffect(() => { if (value !== undefined && cleanCode(value, letters) !== C.otpValue(el.current)) write(value); }, [value]);
  const half = split ? Math.ceil(length / 2) : -1;
  const boxes = [];
  for (let i = 0; i < length; i++) {
    if (i === half) boxes.push(h('span', { key: 'dash', className: 'gk-otp__dash', 'aria-hidden': true }));
    boxes.push(h('input', {
      key: i, className: 'gk-otp__box', type: mask ? 'password' : 'text', inputMode: letters ? 'text' : 'numeric', pattern: letters ? undefined : '[0-9]*',
      autoComplete: i === 0 ? 'one-time-code' : 'off', autoCapitalize: 'characters', spellCheck: false, disabled,
      'aria-label': `${label}, ${i + 1} of ${length}`,
    }));
  }
  return h('div', {
    ref: (n) => { el.current = n; assignRef(ref, n); }, role: 'group', 'aria-label': label, 'data-otp': name || 'code', 'data-len': length,
    ...(letters ? { 'data-letters': '' } : null), ...rest, className: cx('gk-otp', letters && 'gk-otp--letters', className),
  }, boxes, h('span', { className: 'gk-otp__done', 'aria-hidden': true },
    h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }, h('path', { d: 'M5.5 12.5l4 4L18.5 7.5' }))));
});
