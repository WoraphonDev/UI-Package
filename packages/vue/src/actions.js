/* Action buttons and status as Vue components: LikeButton, BellSwitch (BellButton), PayButton, SpeedDial, Typing, CopyButton, CopyField.

   LikeButton, BellSwitch and PayButton draw the same HTML as the vanilla builders (likeBtn(), bellBtn(),
   payBtn()) with Vue, so they render on the server (Nuxt), then the vanilla code wires that very button for the
   clicks and the little shows. The parts the vanilla code changes later (aria-pressed, the count, the
   "On / Off" line…) are drawn once from the first value and never redrawn by Vue, so the two never fight;
   value changes go through the handle (set(), setCount()). SpeedDial and Typing are mounted pieces. */
import { defineComponent, ref, computed, watch, onMounted, onUpdated, onBeforeUnmount, nextTick, useId, normalizeClass } from 'vue';
import * as C from '@gecko-ui-kit/components';
import * as M from '@gecko-ui-kit/motion';
import { h, B, ANY, anyProps, iconNode, Icon, mounted, changedOnly, same, snap, modelProps } from './core.js';

/* A value for expose() that stays the same object and forwards to the live vanilla handle (its methods and `el`). */
function handleOf(cur) {
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];   // Vue's own marks (__v_skip)
      const x = cur.current; if (!x) return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(t, k) { if (k in t) return true; const x = cur.current; return !!x && k in x; },
  });
}

const TONES = { accent: 'var(--gk-accent)', good: 'var(--gk-good)', warn: 'var(--gk-warn)', bad: 'var(--gk-bad)' };
const HUES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
const toColor = (t) => (!t ? '' : TONES[t] || (HUES.includes(t) ? `var(--gk-hue-${t})` : String(t)));
const wordsKey = (w) => JSON.stringify(snap(w) || {});   // the text words (functions are read live or ignored)
const isThenable = (r) => !!r && typeof r.then === 'function';
/* After a promise from onChange fails, the vanilla piece switches back: tell v-model about it too. */
const onFail = (r, fn) => { if (isThenable(r)) Promise.resolve(r).catch(() => Promise.resolve().then(fn)); };

/* ------------------------------------------------------------------ LikeButton */
const LK_WORDS = { like: 'Like', star: 'Star', save: 'Save', saved: 'Saved', withCount: (label, count) => `${label}, ${count}` };
const LK_KINDS = ['heart', 'star', 'bookmark'];
const lkPath = {};   // the outline of each kind, read from likeBtn() so it never drifts from the vanilla one
const lkShape = (kind) => (lkPath[kind] ??= /<path d="([^"]+)"/.exec(C.likeBtn({ kind, iconOnly: true }))?.[1] ?? '');
const lkSvg = (kind) => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [h('path', { d: lkShape(kind) })]);
const lkCount = (n) => Math.max(0, Math.round(+n || 0));

/**
 * <LikeButton kind="heart" v-model="liked" v-model:count="likes" @change="(on) => api.like(bike.id, on)" />
 * Same markup as likeBtn(options), wired by likeButton(): the heart / star pops with a burst, the bookmark fills,
 * the count rolls. v-model = pressed (or default-value without v-model); v-model:count keeps your number in step.
 * @change(pressed, count, handle): return a promise and the button goes back (with a shake) if it fails, and so do
 * v-model and v-model:count. A new `count` rolls to it. Template ref → { pressed, count, set, toggle, setCount, el }.
 */
export const LikeButton = defineComponent({
  name: 'LikeButton',
  props: {
    ...modelProps(), kind: String, count: ANY, label: String, onLabel: String, iconOnly: B, size: { type: String, default: '' },
    tone: String, format: Function, words: ANY, onChange: Function, 'onUpdate:count': Function,
  },
  setup(props, { expose }) {
    const btn = ref(null), cur = { current: null };
    const proxy = handleOf(cur);
    expose(proxy);
    const controlled = () => props.modelValue !== undefined;
    const view = computed(() => {
      const k = LK_KINDS.includes(props.kind) ? props.kind : 'heart';
      const W = { ...LK_WORDS, ...snap(props.words) };
      const L = props.label ?? (k === 'bookmark' ? W.save : k === 'star' ? W.star : W.like);
      const OL = props.onLabel ?? (k === 'bookmark' ? W.saved : '');
      const hasCount = props.count != null && props.count !== '';
      const iconOnly = !!props.iconOnly;
      return { k, W, L, OL, hasCount, iconOnly, swap: !iconOnly && !!OL && OL !== L, shape: JSON.stringify([k, L, OL, iconOnly, hasCount, wordsKey(props.words)]) };
    });
    const fmt = (n) => (props.format ? String(props.format(n)) : n.toLocaleString());

    /* what Vue draws for the parts likeButton() changes later: the first value, kept until the shape changes */
    let s = null;
    const keep = () => {
      const v = view.value;
      if (s && s.shape === v.shape) return s;
      const x = cur.current;
      const on = controlled() ? !!props.modelValue : x ? x.pressed : !!props.defaultValue;
      const n = v.hasCount ? (x?.count ?? lkCount(props.count)) : null;
      return (s = { shape: v.shape, on, n, num: n == null ? '' : fmt(n), aria: n == null ? v.L : v.W.withCount(v.L, fmt(n)) });
    };

    /* keep the vanilla state in step with the props (also after a click the parent did not take) */
    const sync = () => {
      const x = cur.current; if (!x) return;
      if (controlled() && x.pressed !== !!props.modelValue) x.set(!!props.modelValue, { silent: true });
    };
    const wire = () => {
      const x = C.likeButton(btn.value, {
        words: snap(props.words),
        format: (n) => fmt(n),
        onChange: (on, n) => {
          props['onUpdate:modelValue']?.(on);
          if (n != null) props['onUpdate:count']?.(n);
          const r = props.onChange?.(on, n, proxy);
          onFail(r, () => {   // the button went back: so does v-model
            if (cur.current !== x || x.pressed === on) return;
            props['onUpdate:modelValue']?.(x.pressed);
            if (x.count != null) props['onUpdate:count']?.(x.count);
          });
          // v-model that did not take the new value (the parent keeps it): show the parent's value again
          if (controlled()) nextTick(() => { if (cur.current === x && controlled() && !!props.modelValue !== on && x.pressed === on) sync(); });
          return r;
        },
      });
      cur.current = x;
    };
    const unwire = () => { const x = cur.current; cur.current = null; x?.destroy(); };

    onMounted(() => {
      wire();
      watch(() => [view.value.shape, props.modelValue, snap(props.count)], ([shape, , n], [pshape, , pn]) => {
        if (shape !== pshape) { unwire(); wire(); }
        sync();
        const x = cur.current;
        if (x && view.value.hasCount && !same(n, pn) && x.count !== lkCount(n)) x.setCount(lkCount(n));
      }, { flush: 'post' });
    });
    onBeforeUnmount(unwire);

    return () => {
      const { k, L, OL, hasCount, iconOnly, swap, shape } = view.value;
      const st = keep();
      const c = toColor(props.tone);
      return h('button', {
        key: shape, ref: btn, type: 'button',
        class: ['gk-lk', 'gk-lk--' + k, iconOnly && 'gk-lk--icon', props.size && 'gk-lk--' + props.size],
        'aria-pressed': String(st.on), 'data-kind': k, 'data-label': L, 'data-on-label': OL || undefined, 'data-count': hasCount ? st.n : undefined,
        style: c ? { '--gk-lk-c': c } : undefined,
        ...(iconOnly ? { 'aria-label': st.aria } : null),
      }, [
        h('span', { class: 'gk-lk__icon', 'aria-hidden': 'true' }, [
          k === 'bookmark' ? null : h('span', { class: 'gk-lk__ring' }),
          h('span', { class: 'gk-lk__bits' }, Array.from({ length: k === 'bookmark' ? 4 : 8 }, () => h('i'))),
          h('span', { class: 'gk-lk__glyph' }, [h('span', { class: 'gk-lk__line' }, [lkSvg(k)]), h('span', { class: 'gk-lk__solid' }, [lkSvg(k)])]),
        ].filter(Boolean)),
        ...(iconOnly ? [] : [
          swap ? h('span', { class: 'gk-lk__sr' }, L) : null,
          h('span', { class: 'gk-lk__label', 'aria-hidden': swap ? 'true' : undefined }, st.on && swap ? OL : L),
          hasCount ? h('span', { class: 'gk-lk__count' }, [h('span', { class: 'gk-lk__num' }, st.num)]) : null,
        ].filter(Boolean)),
      ]);
    };
  },
});

/* ------------------------------------------------------------------ BellSwitch */
const NB_WORDS = { label: 'Notifications', on: 'On', off: 'Off' };
const nbSvg = {};   // the bell drawing from bellBtn(), on and off (library geometry, no app data)
const bellSvg = (on) => (nbSvg[on] ??= /<svg[\s\S]*<\/svg>/.exec(C.bellBtn({ on, iconOnly: true }))?.[0] ?? '');

/**
 * <BellSwitch v-model="alerts" label="Booking alerts" @change="(on) => saveSetting('booking-alerts', on)" />
 * Same markup as bellBtn(options), wired by bellSwitch(): on rings the bell, off draws a slash across it.
 * v-model = on (or default-value). @change(on, handle): return a promise and it switches back (with a shake) if it
 * fails, v-model too. label: text, or the #label slot. Template ref → { on, set, toggle, ring, el }: ring() when
 * something new comes in. BellButton is the same component.
 */
export const BellSwitch = defineComponent({
  name: 'BellSwitch',
  props: { ...modelProps(), label: String, iconOnly: B, tone: String, words: ANY, onChange: Function },
  setup(props, { slots, expose }) {
    const id = useId();
    const btn = ref(null), cur = { current: null };
    const proxy = handleOf(cur);
    expose(proxy);
    const controlled = () => props.modelValue !== undefined;
    const W = computed(() => ({ ...NB_WORDS, ...snap(props.words) }));
    const shape = computed(() => JSON.stringify([!!props.iconOnly, W.value.on, W.value.off]));

    let s = null;
    const keep = () => {
      if (s && s.shape === shape.value) return s;
      const on = controlled() ? !!props.modelValue : cur.current ? cur.current.on : !!props.defaultValue;
      return (s = { shape: shape.value, on });
    };
    const sync = () => {
      const x = cur.current;
      if (x && controlled() && x.on !== !!props.modelValue) x.set(!!props.modelValue, { silent: true });
    };
    const wire = () => {
      const x = C.bellSwitch(btn.value, {
        words: snap(props.words),
        onChange: (v) => {
          props['onUpdate:modelValue']?.(v);
          const r = props.onChange?.(v, proxy);
          onFail(r, () => { if (cur.current === x && x.on !== v) props['onUpdate:modelValue']?.(x.on); });
          if (controlled()) nextTick(() => { if (cur.current === x && controlled() && !!props.modelValue !== v && x.on === v) sync(); });
          return r;
        },
      });
      cur.current = x;
    };
    const unwire = () => { const x = cur.current; cur.current = null; x?.destroy(); };

    onMounted(() => {
      wire();
      watch(() => [shape.value, props.modelValue], ([sh], [psh]) => {
        if (sh !== psh) { unwire(); wire(); }
        sync();
      }, { flush: 'post' });
    });
    onBeforeUnmount(unwire);

    return () => {
      const w = W.value, st = keep(), iconOnly = !!props.iconOnly;
      const c = toColor(props.tone);
      const name = props.label ?? w.label;
      return h('button', {
        key: st.shape, ref: btn, type: 'button', role: 'switch',
        class: ['gk-nbell', iconOnly && 'gk-nbell--icon'],
        'aria-checked': String(st.on),
        ...(iconOnly ? { 'aria-label': name } : { 'aria-labelledby': id }),
        'data-on-text': w.on, 'data-off-text': w.off,
        style: c ? { '--gk-nb-c': c } : undefined,
      }, [
        h('span', { class: 'gk-nbell__icon', innerHTML: bellSvg(st.on) }),
        iconOnly ? null : h('span', { class: 'gk-nbell__text' }, [
          h('b', { class: 'gk-nbell__label', id }, slots.label ? slots.label() : name),
          h('small', { class: 'gk-nbell__state', 'aria-hidden': 'true' }, [h('span', null, st.on ? w.on : w.off)]),
        ]),
      ].filter(Boolean));
    };
  },
});
/** The same component as BellSwitch, under the name of the vanilla builder bellBtn(). */
export const BellButton = BellSwitch;

/* ------------------------------------------------------------------ PayButton */
const PAY_WORDS = { label: 'Pay now', busy: 'Processing', done: 'Paid', retry: 'Try again' };
const PAY_STATES = ['gk-is-busy', 'gk-is-done', 'gk-is-failed'];

/**
 * <PayButton block @pay="() => checkout(cart)" @done="(receipt) => show(receipt)" @fail="(e) => …">Pay <b>฿{{ total }}</b></PayButton>
 * Same markup as payBtn(options), wired by payButton(): press it and a card swipes through, "Processing", then
 * "Paid" with a tick (onPay resolved) or red "Try again" (onPay threw, rejected or returned false).
 * The label: the `label` text, the #label slot or the default slot. Template ref → { state, pay(), reset(), el }.
 */
export const PayButton = defineComponent({
  name: 'PayButton',
  props: {
    label: String, variant: { type: String, default: 'dark' }, size: { type: String, default: 'lg' }, block: B,
    icon: { type: null, default: 'card' }, card: { type: Boolean, default: true }, minBusy: { type: Number, default: 1.4 }, back: { type: Number, default: 3 },
    words: ANY, onPay: Function, onDone: Function, onFail: Function,
  },
  setup(props, { slots, attrs, expose }) {
    const btn = ref(null), cur = { current: null };
    const proxy = handleOf(cur);
    expose(proxy);
    const W = computed(() => ({ ...PAY_WORDS, ...snap(props.words) }));
    const cls = () => normalizeClass(['gk-btn', props.variant && 'gk-btn--' + props.variant, props.size && 'gk-btn--' + props.size, props.block && 'gk-btn--block', 'gk-pay']);

    /* the vanilla code's state classes (is-busy…), put back after Vue wrote a new class list */
    const states = () => {
      const x = cur.current, b = btn.value; if (!x || !b) return;
      PAY_STATES.forEach((c) => b.classList.toggle(c, c === 'gk-is-' + (x.state === 'failed' ? 'failed' : x.state)));
      b.classList.toggle('gk-is-still', x.state === 'busy' && M.RM());
    };
    const wire = () => {
      cur.current = C.payButton(btn.value, {
        words: snap(props.words), card: props.card, minBusy: props.minBusy, back: props.back,
        onPay: () => props.onPay?.(proxy),
        onDone: (r) => props.onDone?.(r, proxy),
        onFail: (e) => props.onFail?.(e, proxy),
      });
    };
    const unwire = () => { const x = cur.current; cur.current = null; x?.destroy(); };
    let lastCls = null;

    onMounted(() => {
      wire();
      lastCls = normalizeClass([cls(), attrs.class]);
      watch(() => wordsKey(props.words), () => { unwire(); wire(); states(); }, { flush: 'post' });
      watch(() => [props.card, props.minBusy, props.back], ([card, minBusy, back]) => { const x = cur.current; if (x) Object.assign(x.opts, { card, minBusy, back }); });
    });
    onUpdated(() => {
      const now = normalizeClass([cls(), attrs.class]);
      if (now !== lastCls) { lastCls = now; states(); }
    });
    onBeforeUnmount(unwire);

    return () => {
      const w = W.value;
      const label = slots.label ? slots.label() : slots.default ? slots.default() : props.label ?? w.label;
      return h('button', { ref: btn, type: 'button', class: cls() }, [
        h('span', { class: 'gk-pay__face gk-pay__idle' }, [iconNode(props.icon || null), h('span', { class: 'gk-pay__label' }, label)].filter(Boolean)),
        h('span', { class: 'gk-pay__face gk-pay__busy', 'aria-hidden': 'true' }, [h('span', null, w.busy), h('span', { class: 'gk-pay__dots' }, [h('i'), h('i'), h('i')])]),
        h('span', { class: 'gk-pay__face gk-pay__done', 'aria-hidden': 'true' }, [
          h('svg', { class: 'gk-pay__tick', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
            [h('path', { d: 'm5 12.5 4.5 4.5L19 7.5', pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1 })]),
          h('span', null, w.done),
        ]),
        h('span', { class: 'gk-pay__face gk-pay__fail', 'aria-hidden': 'true' }, [h(Icon, { name: 'alert' }), h('span', null, w.retry)]),
        h('span', { class: 'gk-pay__slot', 'aria-hidden': 'true' }, [h('i')]),
        h('span', { class: 'gk-pay__card', 'aria-hidden': 'true' }),
      ]);
    };
  },
});

/* ------------------------------------------------------------------ SpeedDial */
/**
 * <SpeedDial :actions="[{ id: 'booking', label: 'New booking', icon: 'calendar' }, …]" @select="(a) => go(a.id)" />
 * Same as speedDial(el, options): the + turns into an × and the actions spring out. New `actions` are swapped in
 * place (setActions). @select(action, handle), @toggle(open, handle).
 * Template ref → { isOpen, open(), close(), toggle(), setActions(list), el }.
 */
export const SpeedDial = mounted('SpeedDial', C.speedDial, {
  props: { ...anyProps('actions', 'direction', 'side', 'icon', 'words'), labels: B, fixed: B, onSelect: Function, onToggle: Function },
  update(d, next, prev) {
    if (changedOnly(next, prev, ['actions'])) { d.setActions(next.actions || []); return true; }
    return false;
  },
});

/* ------------------------------------------------------------------ Typing */
/**
 * <Typing :visible="othersTyping" :names="['Pim']" />
 * Same as typing(el, options): three bouncing dots in a bubble with "Pim is typing…". `visible` shows / hides it
 * (the row opens and closes), `names` changes who, both in place.
 * Template ref → { visible, text, show(), hide(), set(), el }.
 */
export const Typing = mounted('Typing', C.typing, {
  props: { ...anyProps('names', 'size', 'tone', 'words'), visible: B, text: B, bubble: B, collapse: B },
  update(t, next, prev) {
    if (!changedOnly(next, prev, ['visible', 'names'])) return false;
    if (!same(next.names, prev.names)) t.set(next.names ?? []);
    if (!!next.visible !== t.visible) (next.visible ? t.show() : t.hide());
    return true;
  },
});

/* ------------------------------------------------------------------ CopyButton */
const CP_WORDS = { copy: 'Copy', copied: 'Copied', failed: "Couldn't copy", announce: 'Copied to clipboard', label: 'Copy' };
const cpFace = () => h('span', { class: 'gk-copy__icon', 'aria-hidden': 'true' }, [
  h('span', { class: 'gk-copy__a' }, [h(Icon, { name: 'copy' })]),
  h('span', { class: 'gk-copy__b' }, [h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [h('path', { d: 'm5 12.5 4.5 4.5L19 7.5', pathLength: 1 })])]),
]);

/**
 * <CopyButton :text="booking.code" />      <CopyButton :text="link" icon-only label="Copy link" size="sm" />
 * Same as copyBtn() + copyButton(): the copy icon turns into a drawn tick and "Copy" rolls to "Copied", then back.
 * text: a string or () => string. @copy(text), @error(text). Template ref → { copy(), state, el }.
 */
export const CopyButton = defineComponent({
  name: 'CopyButton',
  props: { text: { type: [String, Function], default: '' }, label: String, iconOnly: B, size: String, variant: String, reset: { type: Number, default: 1600 }, words: Object, onCopy: Function, onError: Function },
  setup(props, { expose }) {
    const btn = ref(null);
    let cur = null;
    expose(new Proxy({}, {
      get(_, k) { if (k === 'el') return btn.value; const x = cur; if (!x) return undefined; const v = x[k]; return typeof v === 'function' ? v.bind(x) : v; },
      has(_, k) { return k === 'el' || (!!cur && k in cur); },
    }));
    const start = () => {
      cur = C.copyButton(btn.value, {
        reset: props.reset, words: snap(props.words),
        text: () => (typeof props.text === 'function' ? props.text() : props.text),
        onCopy: (t) => props.onCopy?.(t), onError: (t) => props.onError?.(t),
      });
    };
    const stop = () => { const x = cur; cur = null; x?.destroy(); };
    onMounted(() => { start(); watch(() => [props.reset, wordsKey(props.words)], () => { stop(); start(); }); });
    onBeforeUnmount(stop);
    return () => {
      const W = { ...CP_WORDS, ...snap(props.words) };
      const L = props.label ?? (props.iconOnly ? W.label : W.copy);
      return h('button', {
        ref: btn, type: 'button',
        class: ['gk-copy', props.iconOnly && 'gk-copy--icon', props.size && 'gk-copy--' + props.size, props.variant && 'gk-copy--' + props.variant],
        'data-copy': typeof props.text === 'string' ? props.text : undefined,
        ...(props.iconOnly ? { 'aria-label': L } : {}),
      }, [cpFace(), props.iconOnly ? null : h('span', { class: 'gk-copy__label' }, [h('span', null, L)])]);
    };
  },
});

/**
 * <CopyField text="123-4-56789-0" />
 * The text in a quiet box with a copy icon button at its end (copyField()). mono (true): monospaced digits.
 */
export const CopyField = defineComponent({
  name: 'CopyField',
  props: { text: { type: String, default: '' }, label: String, mono: { type: Boolean, default: true }, words: Object, onCopy: Function },
  setup(props) {
    return () => h('div', { class: ['gk-copyfield', props.mono && 'gk-copyfield--mono'] }, [
      h('span', { class: 'gk-copyfield__text' }, props.text),
      h(CopyButton, { text: props.text, iconOnly: true, size: 'sm', label: props.label ?? { ...CP_WORDS, ...snap(props.words) }.label, words: props.words, onCopy: props.onCopy }),
    ]);
  },
});
