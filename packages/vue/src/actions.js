/* Action buttons and status as Vue components: LikeButton, BellSwitch (BellButton), PayButton, SpeedDial, Typing, CopyButton, CopyField,
   QtyButton, SwipeConfirm, ToggleGroup, FollowButton, ResendButton, BackToTop, GlowButton.

   LikeButton, BellSwitch and PayButton draw the same HTML as the vanilla builders (likeBtn(), bellBtn(),
   payBtn()) with Vue, so they render on the server (Nuxt), then the vanilla code wires that very button for the
   clicks and the little shows. The parts the vanilla code changes later (aria-pressed, the count, the
   "On / Off" line…) are drawn once from the first value and never redrawn by Vue, so the two never fight;
   value changes go through the handle (set(), setCount()). SpeedDial and Typing are mounted pieces. */
import { defineComponent, ref, computed, watch, onMounted, onUpdated, onBeforeUnmount, nextTick, useId, normalizeClass, unref } from 'vue';
import * as C from '@gecko-ui-kit/components';
import * as M from '@gecko-ui-kit/motion';
import { h, B, ANY, anyProps, iconNode, Icon, mounted, wired, useMotion, changedOnly, same, snap, modelProps } from './core.js';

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

/* ------------------------------------------------------------------ QtyButton */
/* What a prop that is taken away goes back to (the vanilla defaults). */
const back = (patch, defaults) => { for (const k in patch) if (patch[k] === undefined && k in defaults) patch[k] = defaults[k]; return patch; };

/**
 * <QtyButton v-model="qty" :max="5" item="Helmet" :format="(n) => `${n}`" @change="(n) => cart.set('helmet', n)" />
 * Same markup as qtyBtn(options) (drawn on the server), wired by qtyButton(): "Add" stretches open into − 1 +, the
 * number rolls, at the lowest amount − is a bin that folds it back to "Add", at max + gives a small nudge.
 * v-model = the amount (min = not added; or default-value). Every other prop changes in place.
 * @change(n, handle). Template ref → { value, open, set(n), stepBy(±1), el }.
 */
export const QtyButton = wired('QtyButton', {
  props: { ...anyProps('min', 'max', 'step', 'start', 'label', 'icon', 'item', 'size', 'variant', 'format', 'words'), block: B, bin: B, disabled: B, onChange: Function },
  build: C.qtyBtn,
  bind: C.qtyButton,
  model: { key: 'value', read: (q) => q.value, write: (q, v) => q.set(v == null ? q.opts.min : +v) },
  update: (q, patch) => { q.update(back(patch, { bin: true, disabled: false, block: false, min: 0, max: Infinity, step: 1, start: null })); return true; },
});

/* ------------------------------------------------------------------ SwipeConfirm */
const SWC_DEFAULTS = { label: '', resetAfter: 0, threshold: 0.9, tone: 'accent', disabled: false, haptic: true, words: null };
/**
 * <SwipeConfirm label="Slide to return the bike" tone="good" :on-confirm="() => api.returnBike(id)" @cancel="(p) => …" />
 * Same as swipeConfirm(el, options): drag the handle to the end (or hold Space / press → on it); a promise from
 * on-confirm shows a spinner, then "Confirmed" with a tick; if it fails the track shakes and the handle springs back.
 * reset-after (ms, 0 = stays confirmed), threshold (0.9), tone ('accent' | 'good' | 'bad' | 'warn'), disabled,
 * haptic, words. Every prop changes in place. Template ref → { state, progress, confirm(), reset(), el }.
 */
export const SwipeConfirm = mounted('SwipeConfirm', C.swipeConfirm, {
  props: { ...anyProps('label', 'resetAfter', 'threshold', 'tone', 'words'), disabled: B, haptic: B, onConfirm: Function, onCancel: Function },
  update(s, next, prev) {
    const patch = {};
    for (const k of new Set([...Object.keys(next), ...Object.keys(prev)])) if (typeof next[k] !== 'function' && !same(next[k], prev[k])) patch[k] = next[k];
    s.update(back(patch, SWC_DEFAULTS));
    return true;
  },
});

/* ------------------------------------------------------------------ ToggleGroup */
/**
 * <ToggleGroup v-model="days" multiple :items="[['mon', 'Mon'], ['tue', 'Tue'], …]" label="Repeat on" />
 * Same markup as toggleGroupHtml(options), wired by toggleGroup(): joined buttons that stay pressed. One at a time:
 * a highlight slides to the pressed one; multiple: each turns on and off and pressed neighbours join into a band.
 * v-model = an id (or null), or an array of ids when multiple. items: { id, label, icon, disabled } | [id, label, icon]
 * | ids. allow-empty, icon-only, size, block, label, disabled, words. A new `multiple` draws it again; the rest
 * changes in place. @change(value, handle, id). Template ref → { value, set(value), toggle(id), el }.
 */
export const ToggleGroup = wired('ToggleGroup', {
  props: { ...anyProps('items', 'size', 'label', 'words'), multiple: B, allowEmpty: B, iconOnly: B, block: B, disabled: B, onChange: Function },
  build: C.toggleGroupHtml,
  bind: C.toggleGroup,
  model: { key: 'value', read: (t) => t.value, write: (t, v) => t.set(v ?? null) },
  update(t, patch) {
    if ('multiple' in patch) return false;
    t.update(back(patch, { items: [], iconOnly: false, block: false, disabled: false, size: '', label: '' }));
    return true;
  },
});

/* ------------------------------------------------------------------ FollowButton */
/**
 * <FollowButton v-model="following" v-model:count="followers" name="Chiang Mai Rentals" @change="(on) => api.follow(shop.id, on)" />
 * Same markup as followBtn(options), wired by followButton(): + spins into a drawn tick and "Follow" rolls to
 * "Following"; pointing at it again offers "Unfollow". v-model = following (or default-value), as on LikeButton.
 * count: a number shows a rolling count (a new value rolls to it; v-model:count keeps yours in step).
 * @change(following, count, handle): return a promise and the button (and v-model) goes back with a shake if it
 * fails. name, size, variant ('primary' | 'dark' | 'soft'), block, format, words change in place.
 * Template ref → { following, count, set, toggle, setCount, el }.
 */
export const FollowButton = wired('FollowButton', {
  props: { ...anyProps('count', 'name', 'size', 'variant', 'format', 'words'), block: B, onChange: Function, 'onUpdate:count': Function },
  build: C.followBtn,
  bind: C.followButton,
  model: {
    key: 'following', read: (f) => f.following, write: (f, v) => f.set(!!v),
    sync: (props, f) => { if (f && f.count != null) props['onUpdate:count']?.(f.count); },
  },
  update(f, patch, next, prev) {
    if ('count' in patch) {
      if ((next.count == null) !== (prev.count == null)) return false;   // a count shown or taken away: draw it again
      const n = Math.max(0, Math.round(+next.count || 0));
      if (f.count !== n) f.setCount(n);
      delete patch.count;
    }
    if (Object.keys(patch).length) f.update(back(patch, { variant: 'primary', size: '', block: false }));
    return true;
  },
});

/* ------------------------------------------------------------------ ResendButton */
/**
 * <ResendButton :seconds="30" start-counting :on-resend="() => api.sendCode(phone)" @ready="…" />
 * Same markup as resendBtn(options), wired by resendButton(): after a send it rests ("Resend in 0:30", the digits
 * roll down, a line drains), then it can be pressed again. A promise from on-resend shows "Sending…"; if it fails
 * the button shakes and is ready at once. variant ('link' | '' | 'ghost' | 'primary' | 'dark'), size, icon, block,
 * label, words. seconds / label / words apply from the next wait; a new variant / size / icon / block draws it again;
 * start-counting only counts when it is first drawn. @ready(handle), @tick(remaining, handle).
 * It sits in a <span style="display: contents"> of its own (its screen-reader status goes next to the button).
 * Template ref → { state, remaining, start(seconds?), reset(), resend(), el }.
 */
export const ResendButton = wired('ResendButton', {
  wrap: 'span',
  props: { ...anyProps('label', 'seconds', 'variant', 'size', 'icon', 'words'), startCounting: B, block: B, onResend: Function, onReady: Function, onTick: Function },
  build: C.resendBtn,
  bind: C.resendButton,
  update(r, patch) {
    if (['variant', 'size', 'icon', 'block'].some((k) => k in patch)) return false;
    delete patch.startCounting;
    if (Object.keys(patch).length) r.update(patch);
    return true;
  },
});

/* ------------------------------------------------------------------ BackToTop */
const BTT_DEFAULTS = { offset: 400, side: 'right', bottom: 24, inset: 24, size: '', ring: true, variant: 'card', label: '', words: null, focusTo: null };
/** An element, a template ref or a component → its element (selectors and anything else as they are). */
const derefEl = (x) => { x = unref(x); return x && typeof x === 'object' && '$el' in x ? x.$el : x; };

/**
 * <div ref="list" class="scroller">…</div>  <BackToTop :target="list" side="left" @top="…" />
 * Same as backToTop(options): a round button with an up arrow that springs up once you have scrolled past `offset`
 * (a ring around it fills as you read) and glides back to the top when pressed. Without `target` it is fixed in a
 * corner of the window; with a scrolling box (an element, a template ref or a selector) it sits over that box's
 * corner (the box's parent should be position: relative). target null (a template ref not filled yet) waits.
 * The component draws nothing itself: the vanilla code puts its own button on the page and takes it away on unmount.
 * offset, side, bottom, inset, size, variant ('card' | 'dark' | 'primary'), ring, label, words, focus-to change in
 * place; a new target / container makes a new button. @top(handle). Template ref → { visible, progress, show(), hide(), toTop(), el }.
 */
export const BackToTop = defineComponent({
  name: 'BackToTop',
  props: { target: ANY, container: ANY, ...anyProps('offset', 'side', 'bottom', 'inset', 'size', 'variant', 'label', 'words', 'focusTo'), ring: B, onTop: Function },
  setup(props, { expose }) {
    const cur = { current: null };
    expose(handleOf(cur));
    const KEYS = Object.keys(BTT_DEFAULTS);
    const options = () => { const o = {}; for (const k of KEYS) { const v = k === 'focusTo' ? derefEl(props[k]) : snap(props[k]); if (v !== undefined) o[k] = v; } return o; };
    let last = {}, place = [];
    const start = () => {
      const target = derefEl(props.target), container = derefEl(props.container);
      place = [target, container];
      if (target === null) return;   // a template ref not filled yet: wait for it
      last = options();
      cur.current = C.backToTop({ ...last, ...(target !== undefined ? { target } : null), ...(container != null ? { container } : null), onTop: (x) => props.onTop?.(x) });
    };
    const end = () => { const x = cur.current; cur.current = null; x?.destroy(); };
    onMounted(() => {
      start();
      watch(() => [derefEl(props.target), derefEl(props.container)], ([t, c]) => { if (t !== place[0] || c !== place[1]) { end(); start(); } }, { flush: 'post' });
      watch(() => options(), (o) => {
        const x = cur.current; if (!x || same(o, last)) return;
        const patch = {};
        for (const k of new Set([...Object.keys(o), ...Object.keys(last)])) if (!same(o[k], last[k])) patch[k] = o[k] === undefined ? BTT_DEFAULTS[k] : o[k];
        last = o;
        x.update(patch);
      }, { deep: true, flush: 'post' });
    });
    onBeforeUnmount(end);
    return () => null;
  },
});

/* ------------------------------------------------------------------ GlowButton */
/**
 * <GlowButton variant="primary" size="lg" icon="sparkle" follow @click="book">Book now</GlowButton>
 * Same markup as glowBtn(label, options): a .gk-btn with a streak of light running round its edge (CSS only) and a
 * halo on hover. soft: a calm turning band instead · still: lit but not moving. follow: the streak turns to face a
 * nearby pointer (reach, px, default 120) · pulse: the halo flashes on each press; either one runs glow() on it.
 * The label: the default slot or `label`. variant, size, icon, icon-right, block, type, disabled as on Button.
 * Any other attribute and listener goes on the <button>.
 */
export const GlowButton = defineComponent({
  name: 'GlowButton',
  props: { label: String, soft: B, still: B, variant: String, size: String, icon: ANY, iconRight: ANY, block: B, type: { type: String, default: 'button' }, disabled: B, follow: B, reach: Number, pulse: B },
  setup(props, { slots }) {
    const el = useMotion((n, o) => (o.follow || o.pulse ? C.glow(n, o) : undefined),
      () => ({ follow: !!props.follow, pulse: !!props.pulse, ...(props.reach != null ? { reach: props.reach } : null) }));
    return () => {
      const label = slots.default ? slots.default() : props.label;
      return h('button', {
        ref: el, type: props.type, disabled: props.disabled || undefined,
        class: ['gk-btn', props.variant && 'gk-btn--' + props.variant, props.size && 'gk-btn--' + props.size, props.block && 'gk-btn--block',
          props.soft ? 'gk-btn--glow-soft' : 'gk-btn--glow', props.still && 'gk-is-still'],
      }, [iconNode(props.icon), label != null && label !== '' ? h('span', null, label) : null, iconNode(props.iconRight)]);
    };
  },
});
