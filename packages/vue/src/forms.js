/* Form pieces from @gecko-ui-kit/components (multi-select, combobox, tags, sliders, rating, radio cards,
   subscribe, password, sign-in, signature, uploads, pricing, date and time pickers, wizard, inline edit, mentions,
   money and phone, and the marketplace pieces: inspection pins, photo order, ad booking, boost picker).
   Most are mounted pieces: the vanilla code builds them inside one element; these components pass props in
   as options, keep the v-model value in step through the piece's own set(), and clean up on unmount.
   PasswordToggle and PasswordMeter's field are drawn by Vue; Wizard teleports your step slots into its panels;
   useValidation is a small composable for the red-field pattern (.gk-field.gk-is-bad + hint + shake). */
import { defineComponent, ref, shallowRef, reactive, watch, onMounted, onBeforeUnmount, useId, mergeProps, getCurrentInstance, Teleport } from 'vue';
import * as C from '@gecko-ui-kit/components';
import * as M from '@gecko-ui-kit/motion';
import { h, mounted, inPlace, withDefault, anyProps, B, ANY, same, snap, useModel, modelProps } from './core.js';

/* ---------- helpers ---------- */

const str = (v) => (v == null ? '' : String(v));
/** An object for expose() that forwards to whatever get() returns now (a vanilla handle or a child's ref). */
function live(get) {
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];   // Vue's own marks (__v_skip)
      const x = get(); if (x == null) return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(t, k) { if (k in t) return true; const x = get(); return x != null && k in Object(x); },
  });
}

/* ---------- choosing ---------- */

/**
 * <MultiSelect v-model="ids" :options="people" :max="3" creatable placeholder="Assign to…" />
 * Every option of multiSelect(el, options). @change(values, options, ms), @create(option, ms).
 * ref → { value, selected, set, add, remove, clear, open, close, focus, setOptions, el }.
 * A new v-model value or new `options` are applied in place.
 */
export const MultiSelect = mounted('MultiSelect', withDefault(C.multiSelect), {
  props: { ...anyProps('options', 'placeholder', 'max', 'creatable', 'name', 'words'), closeOnSelect: B, disabled: B, onChange: Function, onCreate: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    options: (ms, v) => { ms.setOptions(v ?? []); },
    value: (ms, v) => { if (v !== undefined && !same(ms.value, (v ?? []).map(String))) ms.set(v ?? []); },
  }),
});

/**
 * <Combobox v-model="country" :options="countries" label="Country" />
 * or :source="(q, { signal }) => $fetch(…)" to ask your server. @change(value, option, cb), @input(text, cb).
 * ref → { value, option, isOpen, set, clear, open, close, focus, setOptions, el }.
 */
export const Combobox = mounted('Combobox', withDefault(C.combobox), {
  props: { ...anyProps('options', 'source', 'placeholder', 'minChars', 'debounce', 'maxResults', 'name', 'label', 'words'), clearable: B, allowCustom: B, disabled: B, onChange: Function, onInput: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    options: (cb, v) => { cb.setOptions(v ?? []); },
    value: (cb, v) => {
      if (v === undefined) return;
      const want = v == null || v === '' ? null : typeof v === 'object' ? str(v.value ?? v.label) : String(v);
      if (cb.value !== want) cb.set(v ?? null);
    },
  }),
});

/**
 * <TagsInput v-model="tags" :suggestions="['design', 'bug']" :max="5" />
 * Every option of tagsInput(el, options). @change(tags, ti). ref → { value, add, remove, clear, set, focus, el }.
 */
export const TagsInput = mounted('TagsInput', withDefault(C.tagsInput), {
  props: { ...anyProps('placeholder', 'suggestions', 'max', 'separators', 'validate', 'transform', 'name', 'words'), unique: B, disabled: B, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (ti, v) => { if (v !== undefined && !same(ti.value, (v ?? []).map(String))) ti.set(v ?? []); },
  }),
});

/* ---------- numbers ---------- */

/**
 * <RangeSlider v-model="price" :min="0" :max="2000" :step="50" label="Price per day" :histogram="bars" />
 * @input(value, rs) while dragging, @change(value, rs) when it settles (v-model follows @change); value = [low, high].
 * ref → { value, set, el }.
 */
export const RangeSlider = mounted('RangeSlider', withDefault(C.rangeSlider), {
  props: { ...anyProps('min', 'max', 'step', 'minGap', 'format', 'parse', 'marks', 'histogram', 'name', 'label', 'words'), inputs: B, disabled: B, onInput: Function, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (rs, v) => { if (Array.isArray(v) && !same(rs.value, v.map(Number))) rs.set(v, { silent: true }); },
  }),
});

/**
 * <Stepper v-model="days" :min="1" :max="30" :unit="(n) => (n === 1 ? 'day' : 'days')" />
 * The digits roll like an odometer. @change(value, st). ref → { value, set, stepBy, setRange, el }.
 * min / max are applied in place (a value outside is pulled in).
 */
export const Stepper = mounted('Stepper', withDefault(C.stepper), {
  props: { ...anyProps('min', 'max', 'step', 'unit', 'prefix', 'format', 'locale', 'size', 'name', 'words'), disabled: B, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    min: (st, _, next) => { st.setRange({ min: next.min ?? -Infinity, max: next.max ?? Infinity }); },
    max: (st, _, next) => { st.setRange({ min: next.min ?? -Infinity, max: next.max ?? Infinity }); },
    value: (st, v) => { if (v != null && Number.isFinite(+v) && +v !== st.value) st.set(+v, { silent: true }); },
  }),
});

/**
 * <Rating v-model="score" :max="5" half :labels="['Bad', …, 'Great']" />
 * Every option of rating(el, options) is a prop. @change(value, handle). ref → { value, set(n), setReadOnly(b), el }.
 * A new v-model value (or `read-only`) is applied in place, without calling @change.
 */
export const Rating = mounted('Rating', withDefault(C.rating), {
  props: { ...anyProps('max', 'icon', 'size', 'labels', 'name', 'words'), half: B, readOnly: B, clearable: B, showValue: B, disabled: B, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    readOnly: (r, v) => { r.setReadOnly(!!v); },
    value: (r, v) => { if (v !== undefined && (+v || 0) !== r.value) r.set(+v || 0, { silent: true }); },
  }),
});

/**
 * <RadioCards v-model="how" label="Delivery" :options="[{ value: 'std', title: 'Standard', desc: '3–5 days', price: 'Free' }, …]" />
 * Real radio buttons drawn as cards. @change(value, option, plan). ref → { value, set, focus, el }.
 */
export const RadioCards = mounted('RadioCards', withDefault(C.radioCards), {
  props: { ...anyProps('label', 'options', 'layout', 'min', 'name', 'words'), hideLabel: B, required: B, disabled: B, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (rc, v) => { if (v !== undefined && str(v) !== rc.value) rc.set(str(v)); },
  }),
});

/**
 * <PricingToggle v-model="period" :plans="plans" @select="(plan, period) => checkout(plan.id, period)" />
 * The period switch rolls every price. @change(periodId, prices), @select(plan, periodId, prices).
 * ref → { period, set(id), el }.
 */
export const PricingToggle = mounted('PricingToggle', withDefault(C.pricingToggle), {
  props: { ...anyProps('periods', 'plans', 'format', 'locale', 'motion', 'words'), strike: B, onChange: Function, onSelect: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (p, v) => { if (v && v !== p.period) p.set(v, { silent: true }); },
  }),
});

/* ---------- dates and times ---------- */

const ymd = (d) => (d instanceof Date ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : d == null || d === '' ? null : String(d).slice(0, 10));
const rangeOf = (v, single) => {
  if (v == null) return { start: null, end: null };
  if (typeof v === 'string' || v instanceof Date) return { start: ymd(v), end: single ? ymd(v) : null };
  return { start: ymd(v.start), end: ymd(v.end ?? (single ? v.start : null)) };
};

/**
 * <DateRange v-model="dates" :min="today" :disabled="booked" />      dates = { start: '2026-12-04', end: '2026-12-07' }
 * mode="single" picks one date. @change({ start, end, count }, dp) — end is null until the end is picked; v-model
 * gets the same object. @invalid(reason, dp). ref → { value, set, clear, go, el }.
 */
export const DateRange = mounted('DateRange', withDefault(C.dateRange), {
  props: { ...anyProps('mode', 'months', 'min', 'max', 'disabled', 'count', 'minDays', 'maxDays', 'presets', 'locale', 'weekStart', 'words'), blockSpan: B, onChange: Function, onInvalid: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (dp, v, next) => {
      if (v === undefined) return;
      const single = next.mode === 'single', want = rangeOf(v, single), now = rangeOf(dp.value, single);
      if (want.start === now.start && want.end === now.end) return;
      if (want.start == null) dp.clear(); else dp.set(single ? want.start : want);
    },
  }),
});

/**
 * <TimePicker v-model="time" look="slots" min="09:00" max="18:00" :disabled="taken" />
 * A wheel (default) or a grid of slots. @change(value, tp) with 'HH:MM'. ref → { value, set, setDisabled, format, el }.
 * `disabled` (the taken times) is applied in place.
 */
export const TimePicker = mounted('TimePicker', withDefault(C.timePicker), {
  props: { ...anyProps('look', 'step', 'min', 'max', 'disabled', 'words'), hour12: B, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    disabled: (tp, v) => { tp.setDisabled(v ?? null); },
    value: (tp, v, next) => {
      if (v === undefined || (v ?? null) === tp.value) return;
      if (v == null && next.look !== 'slots') return;          // the wheel always shows a time
      tp.set(v, { silent: true });
    },
  }),
});

/* ---------- text, email, sign-in ---------- */

/**
 * <SubscribeForm icon="mail" :words="{ button: 'Join' }" @submit="(email) => api.join(email)" />
 * @submit(email, sub) may return a Promise: resolve (a string replaces doneText), reject to show the error.
 * default-value fills the field in to start with. ref → { value, state, setError, reset, el }.
 */
export const SubscribeForm = mounted('SubscribeForm', withDefault(C.subscribeForm), {
  props: { ...anyProps('defaultValue', 'name', 'icon', 'layout', 'validate', 'resetAfter', 'words'), onSubmit: Function },
  update: inPlace({ defaultValue: null }),
});

/**
 * <AuthForm v-model:mode="mode" :fields="{ confirm: true }" @submit="(values, mode) => signIn(values)" />
 * The sign-in / create-account card. `mode` ('in' | 'up') is applied in place; or default-mode. Switching inside
 * sets v-model:mode and calls @mode-change(mode, f). `values` fills the fields in when it mounts.
 * ref → { mode, setMode, values, busy, setError, reset, el }.
 */
export const AuthForm = mounted('AuthForm', withDefault(C.authForm, 'mode', 'defaultMode'), {
  props: { ...anyProps('mode', 'defaultMode', 'fields', 'meter', 'min', 'values', 'validate', 'words'), onSubmit: Function, onModeChange: Function, onForgot: Function, 'onUpdate:mode': Function },
  options: (o, props) => {
    const x = { ...o };
    delete x['onUpdate:mode'];
    x.onModeChange = (m, f) => { props['onUpdate:mode']?.(m); return props.onModeChange?.(m, f); };
    return x;
  },
  update: inPlace({
    defaultMode: null,
    values: null,
    mode: (f, v) => { if (v && f.mode !== v) f.setMode(v); },
  }),
});

const EYE_WORDS = { show: 'Show password', hide: 'Hide password' };
/** The eye with the slash (the same drawing as passwordToggle()). */
const eye = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
  h('path', { d: 'M2.5 12C4.7 8.1 8 6.2 12 6.2s7.3 1.9 9.5 5.8c-2.2 3.9-5.5 5.8-9.5 5.8S4.7 15.9 2.5 12z' }), h('circle', { cx: 12, cy: 12, r: 2.9 }),
  h('path', { class: 'gk-pwm__cut', pathLength: 1, d: 'M4.6 4.2l15.2 15.6' }), h('path', { class: 'gk-pwm__slash', pathLength: 1, d: 'M4.6 4.2l15.2 15.6' }),
]);

/**
 * <PasswordToggle v-model="password" name="password" autocomplete="current-password" @toggle="(shown) => …" />
 * A password field with the show / hide eye inside its right edge (same markup as passwordToggle(input)).
 * v-model (or default-value) is the text; v-model:shown (or default-shown) and @toggle(shown) the eye.
 * Every other attribute (name, placeholder, class, @blur…) goes on the <input>. ref → { input, focus() }.
 */
export const PasswordToggle = defineComponent({
  name: 'PasswordToggle',
  inheritAttrs: false,
  props: { ...modelProps(), shown: B, defaultShown: B, 'onUpdate:shown': Function, onToggle: Function, words: ANY, id: String },
  setup(props, { attrs, expose }) {
    const [text, setText] = useModel(props, { initial: '', event: null });
    const [on, setOn] = useModel(props, { prop: 'shown', def: 'defaultShown', event: 'onToggle', initial: false });
    const autoId = useId();
    const input = ref(null), btn = ref(null);
    expose({ input, focus: () => input.value?.focus() });
    const lines = () => btn.value?.querySelectorAll('.gk-pwm__cut, .gk-pwm__slash') ?? [];
    onMounted(() => {
      let first = true;
      watch(() => !!on.value, (v) => {
        const l = lines();
        M.g.killTweensOf(l);
        if (first || M.RM()) M.g.set(l, { strokeDashoffset: v ? 0 : 1 });
        else M.g.to(l, { strokeDashoffset: v ? 0 : 1, duration: v ? 0.34 : 0.22, ease: v ? 'power2.out' : 'power2.in' });
        first = false;
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => { if (btn.value) M.g.killTweensOf([btn.value, ...btn.value.querySelectorAll('*')]); });
    return () => {
      const W = { ...EYE_WORDS, ...props.words };
      const inputId = props.id ?? autoId;
      return h('span', { class: 'gk-pwm__wrap' }, [
        h('input', mergeProps({ class: 'gk-input' }, attrs, {
          ref: input, id: inputId, type: on.value ? 'text' : 'password', value: text.value,
          onInput: (e) => setText(e.target.value, e),
        })),
        h('button', {
          ref: btn, type: 'button', class: ['gk-pwm__eye', on.value && 'gk-is-on'], 'aria-controls': inputId, 'aria-label': on.value ? W.hide : W.show,
          onMousedown: (e) => e.preventDefault(),                      // a mouse click keeps the caret in the field
          onClick: () => { M.pop(btn.value); setOn(!on.value); },
        }, [eye()]),
      ]);
    };
  },
});

const METER = ['rules', 'min', 'minScore', 'score', 'reveal', 'list', 'lock', 'words'];
/**
 * <PasswordMeter v-model="pw" reveal :min="10" id="new-password" @change="(s) => (ok = s.valid)" />
 * A password field with the strength meter after it (passwordMeter(input, options)). The meter's options are props;
 * @change({ score, level, valid, rules }, pw) is the meter's. The text: v-model (or default-value), and
 * @value-change(text, event). Every other attribute goes on the <input>.
 * ref → { score, level, valid, rules, check(), reveal(on), input, root }.
 */
export const PasswordMeter = defineComponent({
  name: 'PasswordMeter',
  inheritAttrs: false,
  props: { ...modelProps(), ...anyProps('rules', 'min', 'minScore', 'score', 'words'), reveal: B, list: B, lock: B, onChange: Function, onValueChange: Function },
  setup(props, { attrs, expose }) {
    const [text, setText] = useModel(props, { initial: '', event: 'onValueChange' });
    const input = ref(null), panel = ref(null);
    let pw = null;
    expose(live(() => pw));
    /* what needs a new meter when it changes (functions are always called through the latest props) */
    const opts = () => { const o = {}; for (const k of METER) if (props[k] !== undefined) o[k] = snap(props[k]); if (o.score) o.score = true; return o; };
    const create = () => {
      pw = C.passwordMeter(input.value, {
        ...opts(), panel: panel.value,
        rules: props.rules?.map((r, i) => ({ ...r, test: (v) => !!props.rules?.[i]?.test?.(v) })),
        score: props.score ? (v, met) => props.score(v, met) : null,
        onChange: (s, p) => props.onChange?.(s, p),
      });
    };
    const destroy = () => { const p = pw; pw = null; p?.destroy(); };
    onMounted(() => {
      create();
      watch(opts, (n, o) => { if (!same(n, o)) { destroy(); create(); } }, { deep: true, flush: 'post' });
      watch(() => text.value, () => { pw?.check(); }, { flush: 'post' });     // a value set from code (e.g. cleared)
    });
    onBeforeUnmount(destroy);
    return () => h('span', { style: { display: 'contents' }, 'data-gecko': 'PasswordMeter' }, [
      h('input', mergeProps({ type: 'password', autocomplete: 'new-password', class: 'gk-input' }, attrs, {
        ref: input, value: text.value, onInput: (e) => setText(e.target.value, e),
      })),
      h('span', { ref: panel, style: { display: 'contents' } }),
    ]);
  },
});

/* ---------- drawing and files ---------- */

const SignatureBase = mounted('SignaturePad', (el, o) => {
  const { keep, ...opts } = o;
  const s = C.signaturePad(el, opts);
  const data = keep?.() ?? o.defaultValue;
  if (s && data) s.fromJSON(data);
  return s;
}, {
  props: { ...anyProps('color', 'width', 'defaultValue', 'words', 'keep'), pressure: B, guide: B, tools: B, readOnly: B, onChange: Function, onEnd: Function },
  update: inPlace({
    keep: null,
    defaultValue: (s, v) => { if (v && !same(v.strokes, s.toJSON().strokes)) s.fromJSON(v); },
  }),
});
/**
 * <SignaturePad ref="sig" @change="(empty) => (signed = !empty)" />   later: sig.value.toImage({ background: '#fff' })
 * Every option of signaturePad(el, options). default-value: strokes saved with toJSON() (loaded again when it changes).
 * Changing an option that needs a new pad (read-only, guide…) keeps what was signed.
 * ref → { isEmpty, undo, clear, replay, toJSON, fromJSON, toImage, toSVG, el }.
 */
export const SignaturePad = defineComponent({
  name: 'SignaturePad',
  inheritAttrs: false,
  props: { onChange: Function },
  setup(props, { attrs, expose }) {
    const inner = shallowRef(null);
    let last = null;
    const keep = () => last;
    const change = (empty, sig) => { last = empty ? null : sig.toJSON(); return props.onChange?.(empty, sig); };
    expose(live(() => inner.value));
    return () => h(SignatureBase, { ...attrs, keep, onChange: change, ref: inner });
  },
});

/**
 * <PhotoUpload v-model="bike.photos" :upload="(file, { progress, signal }) => send(file, progress, signal)" :max="8" />
 * Tiles fly in, upload with a draining veil and can be dragged to reorder. v-model (or default-value) = the photos
 * already uploaded ([{ url }]); it gets each photo's upload result, in order, after every change (ref.value).
 * A new v-model value is shown with setValue() unless it equals what the piece holds.
 * @change(items, up), @reject(file, reason, up), @uploaded(item, up), @error(item, error, up).
 * ref → { items, value, busy, settled, add, remove, move, retry, clear, open, setValue, el }.
 */
export const PhotoUpload = mounted('PhotoUpload', withDefault(C.photoUpload), {
  props: { ...anyProps('accept', 'max', 'maxSize', 'upload', 'concurrent', 'resize', 'capture', 'words'), cover: B, sortable: B, readOnly: B, onChange: Function, onReject: Function, onUploaded: Function, onError: Function },
  model: { event: 'onChange', arg: (items, up) => up.value },
  update: inPlace({
    defaultValue: null,
    value: (up, v) => { if (v !== undefined && !same(v ?? [], up.value)) up.setValue(v ?? []); },
  }),
});

/**
 * <FileDrop accept=".pdf,image/*" :max-size="10 * 1024 * 1024" :upload="sendReceipt" @change="(files) => (receipts = files)" />
 * A drop zone with a row per file. @change(files, fd), @error({ id, file, name, reason, message, error }, fd).
 * ref → { files, value, busy, add, remove, retry, cancel, clear, browse, upload, el }.
 */
export const FileDrop = mounted('FileDrop', C.fileDrop, {
  props: { ...anyProps('accept', 'maxSize', 'maxFiles', 'upload', 'concurrent', 'words'), multiple: B, auto: B, compact: B, onChange: Function, onError: Function },
});

/* ---------- wizard ---------- */

const WizardBase = mounted('Wizard', (el, o) => {
  const { onPanels, index, ...opts } = o;
  const wz = C.wizard(el, { ...opts, start: index ?? opts.start });
  onPanels?.(wz ? [...el.querySelectorAll('.gk-wz__panel:not(.gk-wz__fin) > .gk-wz__body')] : []);
  return wz;
}, {
  props: { ...anyProps('steps', 'index', 'start', 'header', 'level', 'label', 'words'), linear: B, onStep: Function, onFinish: Function, onPanels: Function },
  update: inPlace({
    start: null,
    index: (wz, v) => { if (v != null && wz.index !== +v) wz.go(+v); },
  }),
});
/**
 * <Wizard v-model:index="step" :steps="[{ id: 'bike', title: 'Bike' }, { id: 'pay', title: 'Payment', validate }]"
 *         :words="{ finish: 'Book' }" @finish="(values) => book(values)">
 *   <template #bike><BikePicker /></template>
 *   <template #pay="{ index }">…</template>
 * </Wizard>
 * Each step's content is the slot named after its id (or the #step="{ step, index }" slot for every step, or the
 * step's `content` text), teleported into its panel. validate(panel, wz) → true | 'message' | Promise.
 * v-model:index (applied with go(), without checking) or start. @step(index, wz), @finish(values, wz).
 * ref → { index, values, finished, go, next, back, reset, setBusy, el }.
 */
export const Wizard = defineComponent({
  name: 'Wizard',
  inheritAttrs: false,
  props: { steps: { type: Array, default: () => [] }, index: ANY, 'onUpdate:index': Function, onStep: Function },
  setup(props, { attrs, slots, expose }) {
    const inner = shallowRef(null);
    const bodies = shallowRef([]);
    expose(live(() => inner.value));
    const onPanels = (b) => { bodies.value = b; };
    const onStep = (i, wz) => { props['onUpdate:index']?.(i); return props.onStep?.(i, wz); };
    return () => {
      const plain = props.steps.map(({ content, validate, ...s }, i) => ({
        ...s, ...(validate ? { validate: (panel, wz) => props.steps[i]?.validate?.(panel, wz) ?? true } : {}),
      }));
      return [
        h(WizardBase, { ...attrs, key: 'wz', steps: plain, index: props.index, onPanels, onStep, ref: inner }),
        ...bodies.value.map((b, i) => {
          const s = props.steps[i]; if (!b || !s) return null;
          const slot = (s.id != null && slots[s.id]) || slots.step;
          const kids = slot ? slot({ step: s, index: i }) : s.content != null ? String(s.content) : null;
          return kids == null ? null : h(Teleport, { to: b, key: 'p' + String(s.id ?? i) }, Array.isArray(kids) ? kids : [kids]);
        }),
      ];
    };
  },
});

/* ---------- validation (a pattern, not a piece) ---------- */

const okMsg = (m) => (m == null || m === true || m === false || m === '' ? '' : String(m));
/**
 * const v = useValidation({ email: (value) => (/^\S+@\S+\.\S+$/.test(value) ? '' : 'That email looks incomplete.') })
 * <label :class="['field', { 'is-bad': v.errors.email }]"><span>Email</span>
 *   <input class="gk-input" v-bind="v.field('email')" />
 *   <small class="gk-field__hint">{{ v.errors.email || 'We send one email a month.' }}</small></label>
 * <Button @click="v.validate() && send(v.values())">Join</Button>
 * A rule gets (value, values) and returns '' (fine) or the message. validate() marks every bad field, shakes it and
 * returns true when all are fine; with live (default) a red field is checked again on every key.
 * errors is reactive. Call it in setup().
 */
export function useValidation(rules, { live: liveCheck = true, shake = true } = {}) {
  const errors = reactive({});
  const els = {}, cache = {}, shakes = new Set();
  const ruleSet = () => rules || {};
  const valueOf = (k) => { const el = els[k]; return !el ? '' : el.type === 'checkbox' ? el.checked : el.value ?? ''; };
  const values = () => Object.fromEntries(Object.keys(ruleSet()).map((k) => [k, valueOf(k)]));
  const messageOf = (k, all) => { const r = ruleSet()[k]; return r ? okMsg(r(valueOf(k), all)) : ''; };
  const set = (k, m) => { if ((errors[k] || '') === m) return; if (m) errors[k] = m; else delete errors[k]; };
  const check = (k) => { const m = messageOf(k, values()); set(k, m); return !m; };
  const validate = (names) => {
    const all = values(), keys = names ?? Object.keys(ruleSet()), bad = {};
    keys.forEach((k) => { const m = messageOf(k, all); if (m) bad[k] = m; });
    keys.forEach((k) => set(k, bad[k] || ''));
    if (shake) Object.keys(bad).forEach((k) => { if (els[k]) { const tw = M.shake(els[k]); if (tw) shakes.add(tw); } });
    return !Object.keys(bad).length;
  };
  const field = (name) => {
    const c = cache[name] ||= {
      name,
      ref: (el) => { const node = el && el.$el !== undefined ? el.$el : el; if (node) els[name] = node; else delete els[name]; },
      onInput: () => { if (liveCheck && errors[name]) check(name); },
    };
    return { ...c, 'aria-invalid': errors[name] ? true : undefined };
  };
  const setError = (k, m) => set(k, okMsg(m));
  const reset = () => { Object.keys(errors).forEach((k) => delete errors[k]); };
  if (getCurrentInstance()) onBeforeUnmount(() => { shakes.forEach((tw) => tw?.kill?.()); shakes.clear(); });
  return { errors, field, validate, check, setError, reset, values };
}

/* ---------- inline edit, mentions, money and phone ---------- */

/**
 * <InlineEdit v-model="bike.name" :on-save="(v) => api.rename(bike.id, v)" label="Bike name" />
 * Same as inlineEdit(el, options): click the text to change it where it is; Enter saves, Esc cancels. on-save may
 * return a promise (throw, or return false / a message, to refuse). v-model follows @change (after a save).
 * Template ref → { value, editing, edit(), save(), cancel(), set(v), el }.
 */
export const InlineEdit = mounted('InlineEdit', withDefault(C.inlineEdit), {
  tag: 'span',
  props: { ...anyProps('label', 'placeholder', 'blur', 'maxLength', 'validate', 'onSave', 'words'), multiline: B, onChange: Function, onCancel: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (ie, v) => { if (v !== undefined && String(v ?? '') !== ie.value) ie.set(v ?? ''); },
  }),
});

/**
 * <MentionInput v-model="text" :people="team" placeholder="Type @ to mention" @mention="(p) => notify(p.id)" />
 * Same as mentionInput(el, options): typing @ opens a list of people under the caret; picked names become tinted
 * pills. people: a list or (query) => list | Promise<list>. @change(text, mentions), @submit(text, mentions) on ⌘/Ctrl+Enter.
 * Template ref → { value, mentions, set(text), insert(person), focus(), el }.
 */
export const MentionInput = mounted('MentionInput', withDefault(C.mentionInput), {
  props: { ...anyProps('people', 'placeholder', 'label', 'rows', 'maxRows', 'trigger', 'max', 'words'), onChange: Function, onMention: Function, onSubmit: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    people: (mi, v) => { mi.setPeople(v ?? []); },
    value: (mi, v) => { if (v !== undefined && String(v ?? '') !== mi.value) mi.set(v ?? ''); },
  }),
});

/**
 * <MoneyInput v-model="price" currency="฿" label="Price per day" />
 * Same as moneyInput(el, options): commas appear as you type and the caret stays put; leaving fills in the cents.
 * v-model is the number (or null). @change(number | null, text). Template ref → { value, text, set(n), focus(), el }.
 */
export const MoneyInput = mounted('MoneyInput', withDefault(C.moneyInput), {
  props: { ...anyProps('currency', 'decimals', 'locale', 'min', 'max', 'placeholder', 'label', 'size'), after: B, onChange: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (mo, v) => { if (v !== undefined && (v == null ? null : +v) !== mo.value) mo.set(v); },
  }),
});

/**
 * <PhoneInput v-model="phone" prefix="+66" />
 * Same as phoneInput(el, options): digits fall into their groups (081-234-5678) and a tick pops in when complete.
 * v-model is the digits. pattern: '###-###-####' or (digits) => pattern. @change(digits, text), @complete(digits).
 * Template ref → { value, text, complete, set(digits), focus(), el }.
 */
export const PhoneInput = mounted('PhoneInput', withDefault(C.phoneInput), {
  props: { ...anyProps('pattern', 'prefix', 'placeholder', 'label', 'size'), onChange: Function, onComplete: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (ph, v) => { if (v !== undefined && String(v ?? '').replace(/\D/g, '') !== ph.value) ph.set(v ?? ''); },
  }),
});

/* ---------- marketplace: inspection pins, photo order, ad booking, boost ---------- */

/* Changed options applied in place: the v-model value (option `key`) with put(handle, value) when it differs from
   what the piece holds, every other changed option with handle.update({ …changed }). A prop that was taken away
   mounts the piece again (so its own default comes back). */
const valueOr = (key, put) => (hd, next, prev) => {
  const ks = [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => k !== 'defaultValue' && !same(next[k], prev[k]));
  if (ks.some((k) => next[k] === undefined)) return false;
  const patch = Object.fromEntries(ks.filter((k) => k !== key).map((k) => [k, next[k]]));
  if (Object.keys(patch).length) hd.update(patch);
  if (ks.includes(key)) put(hd, next[key]);
  return true;
};

/**
 * <InspectPins v-model="pins" image="/img/scooter-side.jpg" alt="Scooter, left side" stage="return" />
 * Same as inspectPins(el, options): tap the picture to drop a numbered pin (kind, note, photo), drag it, list beside.
 * v-model = the pins [{ id, x, y, kind, note, photo, stage }] (x, y in % of the picture); a new value is applied with
 * set() (pins still there stay put, new ones drop in). Other props are applied with update().
 * @change(pins, ins), @select(pin | null, ins), on-photo(file, pin) → URL | Promise.
 * Template ref → { value, picture, set, add, remove, select, update, el }.
 */
export const InspectPins = mounted('InspectPins', withDefault(C.inspectPins), {
  props: { ...anyProps('image', 'alt', 'backdrop', 'ratio', 'kinds', 'stage', 'onPhoto', 'max', 'words'), compare: B, readOnly: B, photos: B, list: B, onChange: Function, onSelect: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (ip, v) => { if (!same(v ?? [], ip.value)) ip.set(v ?? []); }),
});

/**
 * <PhotoOrder v-model="listing.photos" :upload="(file, progress, { signal }) => api.upload(file, progress, signal)" :max="12" />
 * Same as photoOrder(el, options): drag (or Alt + arrows) to reorder, the first is the cover, remove with Undo,
 * a progress bar per upload and Retry. v-model = the uploaded photos in order [{ id, url, name }] (tiles still
 * uploading are not in it yet); a new value is applied with set(). @change(photos, po), @reject(file, reason, po),
 * @error(photo, error, po). Template ref → { photos, items, busy, set, add, remove, undo, move, makeCover, retry, open, el }.
 */
export const PhotoOrder = mounted('PhotoOrder', withDefault(C.photoOrder), {
  props: { ...anyProps('max', 'accept', 'maxSize', 'upload', 'undo', 'words'), cover: B, onChange: Function, onReject: Function, onError: Function },
  model: { event: 'onChange' },
  update: inPlace({
    defaultValue: null,
    value: (po, v) => { if (v !== undefined && !same(v ?? [], po.photos)) po.set(v ?? []); },
  }),
});

const adbSame = (a, b) => ['placement', 'from', 'to'].every((k) => String(a?.[k] ?? '') === String(b?.[k] ?? ''));
/**
 * <AdBooking v-model="booking" :placements="spots" :booked="(id) => api.soldDays(id)" :format="baht" @book="pay" />
 * Same as adBooking(el, options): pick a spot on the small page map, then days on the calendar (sold-out and
 * "1 left" days marked); the total rolls. v-model = { placement, from, to } ('YYYY-MM-DD' or null), applied with
 * set(); other props redraw with update() and keep the value. @change(value, { days, total, placement }),
 * @book({ placement, from, to, days, total }) may return a promise (false / reject = failed).
 * Template ref → { value, total, days, set, update, refresh, go, el }.
 */
export const AdBooking = mounted('AdBooking', withDefault(C.adBooking), {
  props: { ...anyProps('placements', 'booked', 'capacity', 'minDays', 'maxDays', 'min', 'max', 'locale', 'weekStart', 'format', 'words'), onChange: Function, onBook: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (ab, v) => { if (!adbSame(v, ab.value)) ab.set(v ?? null); }),
});

/**
 * <BoostPicker v-model="plan" :plans="plans" :listing="{ title: bike.name, photos: bike.photos, price: bike.price }" :on-buy="(p) => api.boost(bike.id, p.id)" />
 * Same as boostPicker(el, options): package cards with a stretchy rim on the choice, start / end dates, a pay
 * button and a live preview of the listing card. v-model = the chosen plan id (null = none), applied with set()
 * (no @change). Other props: update() (the same plans or listing again change nothing).
 * @change(id, plan, boost), on-buy(plan, boost) → may return a promise. Template ref → { value, plan, card, set, setStart, update, el }.
 */
export const BoostPicker = mounted('BoostPicker', withDefault(C.boostPicker), {
  props: { ...anyProps('plans', 'listing', 'start', 'format', 'locale', 'formatDate', 'words'), onChange: Function, onBuy: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (bo, v) => { if (String(v ?? '') !== String(bo.value ?? '')) bo.set(v ?? null, { silent: true }); }),
});
