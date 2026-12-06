/* Controls from @gecko-ui-kit/components (segmented, switch, checkbox, tabs, chips, slider, colour, search,
   dropdown, code field) as Vue components.
   Each one works with v-model or on its own (defaultValue). Vue owns the state; the vanilla motion helpers
   only animate (thumb, knob, pop). */
import { defineComponent, ref, computed, watch, nextTick, mergeProps, onMounted, onUpdated, onBeforeUnmount } from 'vue';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import * as O from '@gecko-ui-kit/overlays';
import { h, B, iconNode, useModel, modelProps } from './core.js';

/**
 * <Switch v-model="on" label="Wi-Fi" />   (or default-value)
 * Same markup as sw(on, label): a button with role="switch"; the knob springs across.
 * @change(checked, event)
 */
export const Switch = defineComponent({
  name: 'Switch',
  props: { ...modelProps(), label: String, onChange: Function, onClick: Function },
  setup(props) {
    const [on, set] = useModel(props, { initial: false });
    const el = ref(null);
    onMounted(() => {
      let first = true;
      watch(() => !!on.value, (v) => { M.switchKnob(el.value, v, !first); first = false; }, { immediate: true, flush: 'post' });
    });
    return () => h('button', {
      ref: el, type: 'button', role: 'switch', 'aria-checked': String(!!on.value), 'aria-label': props.label, class: 'gk-switch',
      onClick: (e) => { props.onClick?.(e); if (!e.defaultPrevented) set(!on.value, e); },
    }, [h('i')]);
  },
});

/** [id, label, icon] | { value, label, icon, disabled } | 'id' → { value, label, icon, disabled } */
export const normOption = (o) => Array.isArray(o) ? { value: o[0], label: o[1] ?? o[0], icon: o[2], count: o[3] }
  : o && typeof o === 'object' ? { label: o.value, ...o } : { value: o, label: o };

/**
 * <Segmented v-model="view" :options="[['list', 'List', 'list'], ['grid', 'Grid', 'cards']]" />
 * Same as seg(name, options, value, { size }): the thumb stretches to the pressed button.
 * options: [id, label, icon?, count?] arrays, { value, label, icon, count } objects or plain strings. @change(value, event)
 */
export const Segmented = defineComponent({
  name: 'Segmented',
  props: { ...modelProps(), options: { type: Array, default: () => [] }, size: String, name: String, onChange: Function },
  setup(props) {
    const list = computed(() => props.options.map(normOption));
    const [v, set] = useModel(props, { initial: list.value[0]?.value });
    const root = ref(null), thumb = ref(null);
    const current = () => root.value?.querySelector('button[aria-pressed="true"]');
    let untrack = null;
    onMounted(() => {
      let first = true;
      watch([v, () => list.value.length], () => { M.indicator(thumb.value, current(), { animate: !first, radius: 'auto' }); first = false; }, { immediate: true, flush: 'post' });
      untrack = M.trackIndicator(thumb.value, current, { radius: 'auto' });
    });
    onBeforeUnmount(() => { untrack?.(); untrack = null; });
    return () => h('div', { ref: root, role: 'group', 'data-seg': props.name, class: ['gk-seg', props.size && 'gk-seg--' + props.size] }, [
      h('span', { class: 'gk-seg__thumb', ref: thumb }),
      ...list.value.map((o) => h('button', {
        key: o.value, type: 'button', 'data-v': o.value, 'aria-pressed': String(o.value === v.value), disabled: o.disabled || undefined,
        onClick: (e) => { if (o.value === v.value) return; M.pop(e.currentTarget); set(o.value, e); },
      }, [iconNode(o.icon), o.label, o.count != null && o.count !== '' ? h('span', { class: 'gk-seg__count' }, String(o.count)) : null])),
    ]);
  },
});

/**
 * <Checkbox v-model="done" label="Helmet returned" />   (or default-value)
 * Same markup as chk(on, label): a button with role="checkbox" and a tick; it pops when ticked.
 * @change(checked, event)
 */
export const Checkbox = defineComponent({
  name: 'Checkbox',
  props: { ...modelProps(), label: String, onChange: Function, onClick: Function },
  setup(props) {
    const [on, set] = useModel(props, { initial: false });
    return () => h('button', {
      type: 'button', role: 'checkbox', 'aria-checked': String(!!on.value), 'aria-label': props.label, class: 'gk-check',
      onClick: (e) => { props.onClick?.(e); if (e.defaultPrevented) return; M.pop(e.currentTarget); set(!on.value, e); },
    }, [iconNode('check')]);
  },
});

/** [id, label, count] | { value, label, count, disabled } | 'id' */
const normTab = (o) => Array.isArray(o) ? { value: o[0], label: o[1] ?? o[0], count: o[2] }
  : o && typeof o === 'object' ? { label: o.value, ...o } : { value: o, label: o };

/**
 * <Tabs v-model="tab" :items="[['all', 'All bookings'], ['late', 'Late', 3]]" />
 * Same as tabs(items, value, { name }): tab buttons with a line that stretches to the selected one; a count shows as a badge.
 * @change(value, event)
 */
export const Tabs = defineComponent({
  name: 'Tabs',
  props: { ...modelProps(), items: { type: Array, default: () => [] }, name: { type: String, default: 'tabs' }, onChange: Function },
  setup(props) {
    const list = computed(() => props.items.map(normTab));
    const [v, set] = useModel(props, { initial: list.value[0]?.value });
    const root = ref(null), line = ref(null);
    const current = () => root.value?.querySelector('[aria-selected="true"]');
    let untrack = null;
    onMounted(() => {
      let first = true;
      watch([v, () => list.value.length], () => { M.indicator(line.value, current(), { animate: !first, radius: 2, line: true }); first = false; }, { immediate: true, flush: 'post' });
      untrack = M.trackIndicator(line.value, current, { radius: 2, line: true });
    });
    onBeforeUnmount(() => { untrack?.(); untrack = null; });
    return () => h('div', { ref: root, role: 'tablist', 'data-tabs': props.name, class: 'gk-tabs' }, [
      h('span', { class: 'gk-tabs__line', ref: line }),
      ...list.value.map((o) => h('button', {
        key: o.value, type: 'button', role: 'tab', 'data-v': o.value, 'aria-selected': String(o.value === v.value), disabled: o.disabled || undefined,
        onClick: (e) => { if (o.value !== v.value) set(o.value, e); },
      }, [o.label, o.count ? h('span', { class: 'gk-badge' }, o.count) : null])),
    ]);
  },
});

/**
 * <Chips v-model="kind" :options="[['all', 'All'], ['scooter', 'Scooters', 'moto']]" />
 * <Chips v-model="picked" multi :options="…" />           (an array of values)
 * Same as chips(items, value, { name, multi }): pill buttons; one picked, or several with multi. @change(value | values, event)
 */
export const Chips = defineComponent({
  name: 'Chips',
  props: { ...modelProps(), options: { type: Array, default: () => [] }, multi: B, name: { type: String, default: 'chips' }, onChange: Function },
  setup(props) {
    const list = computed(() => props.options.map(normOption));
    const [v, set] = useModel(props, { initial: props.multi ? [] : list.value[0]?.value });
    const isOn = (id) => (props.multi ? (v.value || []).includes(id) : id === v.value);
    return () => h('div', { 'data-chips': props.name, 'data-multi': props.multi ? '' : undefined, class: 'gk-chips' }, list.value.map((o) => h('button', {
      key: o.value, type: 'button', class: 'gk-chip', 'data-v': o.value, 'aria-pressed': String(isOn(o.value)), disabled: o.disabled || undefined,
      onClick: (e) => {
        if (props.multi) {
          const cur = v.value || []; M.pop(e.currentTarget);
          set(isOn(o.value) ? cur.filter((x) => x !== o.value) : list.value.map((x) => x.value).filter((x) => x === o.value || cur.includes(x)), e);
          return;
        }
        if (o.value === v.value) return; M.pop(e.currentTarget); set(o.value, e);
      },
    }, [iconNode(o.icon), o.label])));
  },
});

/**
 * <Range v-model="days" :min="1" :max="14" />
 * Same as range({ min, max, step, value }): a slider with a filled track (it fills up from zero when first shown)
 * and a springy thumb. v-model is a number. @change(value, event) runs while it moves.
 */
export const Range = defineComponent({
  name: 'Range',
  props: { ...modelProps(), min: { type: [Number, String], default: 0 }, max: { type: [Number, String], default: 100 }, step: { type: [Number, String], default: 1 }, onChange: Function },
  setup(props) {
    const [v, set] = useModel(props, { initial: Math.round((+props.min + +props.max) / 2) });
    const el = ref(null);
    const p = computed(() => ((+v.value - +props.min) / ((+props.max - +props.min) || 1)) * 100 + '%');
    let tw = null;
    onMounted(() => {
      const r = el.value;
      if (!M.RM()) tw = M.g.fromTo(r, { '--gk-p': '0%' }, { '--gk-p': p.value, duration: 0.9, ease: 'expo.out' });
      watch(p, (x) => { M.g.killTweensOf(r); tw = null; r.style.setProperty('--gk-p', x); }, { flush: 'post' });
    });
    onBeforeUnmount(() => { tw?.kill(); tw = null; });
    return () => h('input', {
      ref: el, type: 'range', min: props.min, max: props.max, step: props.step, value: v.value,
      class: 'gk-range', style: { '--gk-p': p.value },
      onInput: (e) => { M.g.killTweensOf(e.currentTarget); set(+e.currentTarget.value, e); },
    });
  },
});

/**
 * <Swatch v-model="colour" aria-label="Label colour" />
 * Same as swatch(value): a colour picker drawn as a round swatch; it pops when a colour is picked.
 * @change(value: '#rrggbb', event) runs while the colour changes.
 */
export const Swatch = defineComponent({
  name: 'Swatch',
  props: { ...modelProps(), onChange: Function },
  setup(props) {
    const [v, set] = useModel(props, { initial: '#5b4cf0' });
    return () => h('input', {
      type: 'color', value: v.value, class: 'gk-swatch',
      onInput: (e) => set(e.currentTarget.value, e),
      onChange: (e) => M.pop(e.currentTarget),   // the native "picked" event
    });
  },
});

/* Typing with an IME (Thai, Japanese…) sends input events mid-word: wait until the word is done, like v-model does. */
const composing = {
  onCompositionstart: (e) => { e.target.composing = true; },
  onCompositionend: (e) => { if (!e.target.composing) return; e.target.composing = false; e.target.dispatchEvent(new Event('input', { bubbles: true })); },
};

/**
 * <SearchBox v-model="q" placeholder="Search bikes…" @search="run" />
 * Same as searchbox(placeholder): a field with a magnifying glass. @search(text, event) runs on Enter
 * (an empty box shakes instead); @change(value, event) as it is typed. class / style go on the <label>;
 * every other attribute and listener goes on the <input>.
 */
export const SearchBox = defineComponent({
  name: 'SearchBox',
  inheritAttrs: false,
  props: { ...modelProps(), placeholder: { type: String, default: 'Search…' }, size: String, onChange: Function, onSearch: Function },
  setup(props, { attrs }) {
    const [v, set] = useModel(props, { initial: '' });
    const box = ref(null);
    return () => {
      const { class: cls, style, ...rest } = attrs;
      return h('label', { ref: box, class: ['gk-searchbox', cls], style }, [
        iconNode('search'),
        h('input', mergeProps({ 'aria-label': props.placeholder }, rest, {
          placeholder: props.placeholder, value: v.value ?? '', class: ['gk-input', props.size && 'gk-input--' + props.size], ...composing,
          onInput: (e) => { if (!e.target.composing) set(e.currentTarget.value, e); },
          onKeydown: (e) => {
            if (e.defaultPrevented || e.key !== 'Enter' || !props.onSearch || e.isComposing) return;
            const text = e.currentTarget.value.trim();
            if (text) props.onSearch(text, e); else M.shake(box.value);
          },
        })),
      ]);
    };
  },
});

/* ---------------- dropdown (Select) ---------------- */
const normSelect = (o) => (o && typeof o === 'object' && !Array.isArray(o) && Array.isArray(o.options) ? { group: o.group ?? o.label, options: o.options.map(normOption) } : normOption(o));
const firstValue = (list) => { for (const o of list) { if (o.options) { const f = o.options.find((x) => !x.disabled); if (f) return f.value; } else if (!o.disabled) return o.value; } return ''; };

/**
 * <Select v-model="bike" :options="[['scooter', 'Scooter 125', 'moto'], ['ebike', 'E-bike', 'bike']]" />
 * A real <select class="gk-input"> (forms, FormData and labels keep working) that dropdown() from
 * @gecko-ui-kit/overlays turns into the animated dropdown: the list pops out of the button, a highlight follows
 * the mouse and ↑ ↓, and the chosen text rolls in. Options: [value, label, icon?], { value, label, icon, disabled },
 * 'value', or a group { group: 'Bikes', options: [...] }. @change(value, event). Attributes (name, disabled,
 * aria-label…) go on the <select>; the template ref's $el holds it ($el.querySelector('select')).
 */
export const Select = defineComponent({
  name: 'Select',
  inheritAttrs: false,
  props: { ...modelProps(), options: { type: Array, default: () => [] }, size: String, onChange: Function },
  setup(props, { attrs }) {
    const list = computed(() => props.options.map(normSelect));
    const [v, set] = useModel(props, { initial: firstValue(list.value) });
    const sel = ref(null), up = ref(false);
    let dd = null;
    // the <select> shows the v-model value, also when the app did not take a pick
    const show = () => {
      const s = sel.value; if (!s) return;
      const want = String(v.value ?? '');
      if (s.value !== want) {
        s.value = want;
        // the pick is already rolling in: drop it, so the kept value snaps back instead of rolling over it
        const val = dd?.button.querySelector('.gk-dd__val');
        if (val) { M.g.killTweensOf([...val.children]); val.replaceChildren(); delete val.dataset.t; }
      }
      dd?.sync();
    };
    onMounted(() => { dd = O.dropdown(sel.value, { size: props.size }); up.value = !!dd; });
    onUpdated(show);
    onBeforeUnmount(() => { dd?.close(); dd = null; });
    const opt = (o) => h('option', { key: o.value, value: o.value, selected: String(o.value) === String(v.value ?? ''), disabled: o.disabled || undefined, 'data-icon': typeof o.icon === 'string' ? o.icon : undefined }, o.label);
    return () => {
      const { class: cls, tabindex, ...rest } = attrs;
      return h('span', { class: 'gk-dd-host', style: HOST }, [
        h('select', {
          ...rest, ref: sel, tabindex: up.value ? -1 : tabindex, 'aria-hidden': up.value ? 'true' : undefined,
          class: ['gk-input', props.size && 'gk-input--' + props.size, up.value && 'gk-dd__native', cls],
          onChange: (e) => { set(e.currentTarget.value, e); nextTick(show); },
        }, list.value.map((o, i) => (o.options ? h('optgroup', { key: 'g' + i, label: o.group }, o.options.map(opt)) : opt(o)))),
      ]);
    };
  },
});
const HOST = { display: 'contents' };

/* ---------------- code field (Otp) ---------------- */
const cleanCode = (s, letters) => (letters ? String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '') : String(s ?? '').replace(/\D/g, ''));
const ANSWER = { true: 'good', good: 'good', false: 'bad', bad: 'bad' };

/**
 * <Otp v-model="code" :length="6" split @complete="verify" />
 * Same as otp({ length, split, mask, letters, label, name }) wired by bindOtp: one box per character, typing moves on,
 * Backspace goes back, paste / the phone's code autofill fills every box. @complete(code, el) runs when the last box
 * is filled; return (or resolve) true / 'good' to play the green wave (and gather into a tick), false / 'bad' to shake
 * and clear. v-model / @change(code) follow the code as it is typed; a new v-model value is written into the boxes.
 * The template ref's $el is the .gk-otp element (otpState / otpClear from @gecko-ui-kit/components work on it).
 */
export const Otp = defineComponent({
  name: 'Otp',
  props: {
    ...modelProps(), length: { type: Number, default: 6 }, split: B, mask: B, letters: B, label: { type: String, default: 'Verification code' }, name: { type: String, default: '' },
    onChange: Function, onComplete: Function, gather: { type: Boolean, default: true }, clear: { type: Boolean, default: true }, disabled: B, autofocus: B,
  },
  setup(props) {
    const el = ref(null);
    let last = '', alive = false, tl = null, done = null;
    const evs = ['input', 'paste', 'keydown'];
    const write = (code) => {
      const box = el.value; if (!box) return;
      const chars = [...cleanCode(code, props.letters)];
      box.querySelectorAll('.gk-otp__box').forEach((b, i) => { b.value = chars[i] ?? ''; b.classList.toggle('gk-is-filled', !!b.value); });
      last = C.otpValue(box);
    };
    const report = () => {
      if (!alive) return;
      const code = C.otpValue(el.value);
      if (code !== last) { last = code; props['onUpdate:modelValue']?.(code); props.onChange?.(code); }
    };
    onMounted(() => {
      const box = el.value;
      alive = true;
      const first = props.modelValue !== undefined ? props.modelValue : props.defaultValue;
      if (first) write(first);
      done = (code, node) => {
        report();
        Promise.resolve(props.onComplete?.(code, node)).then((res) => {
          const state = ANSWER[String(res)]; if (!alive || !state) return;
          tl = C.otpState(node, state, { gather: props.gather, clear: props.clear });
          tl.eventCallback('onComplete', report);
        });
      };
      C.bindOtp(box, done);
      evs.forEach((t) => box.addEventListener(t, report));
      if (props.autofocus) box.querySelector('.gk-otp__box')?.focus();
      watch(() => props.modelValue, (v) => { if (v !== undefined && cleanCode(v, props.letters) !== C.otpValue(box)) write(v); }, { flush: 'post' });
    });
    onBeforeUnmount(() => {
      const box = el.value;
      alive = false; tl?.kill(); tl = null;
      const i = box?.__otpDone?.indexOf(done); if (i > -1) box.__otpDone.splice(i, 1);
      evs.forEach((t) => box?.removeEventListener(t, report));
    });
    return () => {
      const { length, split, mask, letters, label } = props;
      const half = split ? Math.ceil(length / 2) : -1;
      const boxes = [];
      for (let i = 0; i < length; i++) {
        if (i === half) boxes.push(h('span', { key: 'dash', class: 'gk-otp__dash', 'aria-hidden': 'true' }));
        boxes.push(h('input', {
          key: i, class: 'gk-otp__box', type: mask ? 'password' : 'text', inputmode: letters ? 'text' : 'numeric', pattern: letters ? undefined : '[0-9]*',
          autocomplete: i === 0 ? 'one-time-code' : 'off', autocapitalize: 'characters', spellcheck: 'false', disabled: props.disabled || undefined,
          'aria-label': `${label}, ${i + 1} of ${length}`,
        }));
      }
      return h('div', {
        ref: el, role: 'group', 'aria-label': label, 'data-otp': props.name || 'code', 'data-len': length,
        'data-letters': letters ? '' : undefined, class: ['gk-otp', letters && 'gk-otp--letters'],
      }, [...boxes, h('span', { class: 'gk-otp__done', 'aria-hidden': 'true' }, [
        h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M5.5 12.5l4 4L18.5 7.5' })]),
      ])]);
    };
  },
});
