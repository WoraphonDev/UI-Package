'use client';
/* Form pieces from @gecko-ui-kit/components (multi-select, combobox, tags, sliders, rating, radio cards,
   subscribe, password, sign-in, signature, uploads, pricing, date and time pickers, wizard, inline edit, mentions,
   money and phone, and the marketplace pieces: inspection pins, photo order, ad booking, boost picker).
   Most are mounted pieces: the vanilla code builds them inside one element; these components pass props in
   as options, keep `value` in step through the piece's own set(), and clean up on unmount.
   PasswordToggle is drawn by React; Wizard draws your React step content into its panels through portals;
   useValidation is a small hook for the red-field pattern (.gk-field.gk-is-bad + hint + shake). */
import { forwardRef, useId, useRef, useState, useCallback, useImperativeHandle, Fragment } from 'react';
import { createPortal } from 'react-dom';
import * as C from '@gecko-ui-kit/components';
import * as M from '@gecko-ui-kit/motion';
import { h, cx, mounted, same, useLatest, useControllable, useIsoLayoutEffect } from './core.js';

/* ---------- helpers ---------- */

/** An update for mounted(): apply changed props through the handle's own methods, in the order of `map`.
    map: { prop: (handle, value, next, prev) => false | void } — null means "nothing to do" (e.g. defaultValue).
    Any other prop that changed mounts the piece again. */
const inPlace = (map) => (hd, next, prev, el) => {
  const changed = [...new Set([...Object.keys(next), ...Object.keys(prev)])].filter((k) => !same(next[k], prev[k]));
  if (!changed.every((k) => k in map)) return false;
  for (const k of Object.keys(map)) if (changed.includes(k) && map[k] && map[k](hd, next[k], next, prev, el) === false) return false;
  return true;
};
/** Mount with `value` (controlled) or else `defaultValue` as the vanilla `value` option. */
const withDefault = (mount, key = 'value', from = 'defaultValue') => (el, o) => {
  const x = { ...o }; delete x[from];
  if (x[key] === undefined) { delete x[key]; if (o[from] !== undefined) x[key] = o[from]; }   // undefined would hide the piece's own default
  return mount(el, x);
};
/** A ref value that forwards to whatever the current handle is (stays the same object). */
function liveHandle(cur, extra = {}) {
  return new Proxy({}, {
    get(_, k) {
      if (k in extra) return extra[k]();
      const x = cur.current; if (!x) return undefined;
      const v = x[k]; return typeof v === 'function' ? v.bind(x) : v;
    },
    has(_, k) { return k in extra || (!!cur.current && k in cur.current); },
  });
}
const str = (v) => (v == null ? '' : String(v));

/* ---------- choosing ---------- */

/**
 * <MultiSelect options={people} value={ids} onChange={setIds} max={3} creatable placeholder="Assign to…" />
 * Every option of multiSelect(el, options). onChange(values, options, ms). ref → { value, selected, set, add, remove,
 * clear, open, close, focus, setOptions, el }. Changing `value` or `options` updates it in place.
 */
export const MultiSelect = mounted('MultiSelect', withDefault(C.multiSelect), {
  update: inPlace({
    defaultValue: null,
    options: (ms, v) => { ms.setOptions(v ?? []); },
    value: (ms, v) => { if (v !== undefined && !same(ms.value, (v ?? []).map(String))) ms.set(v ?? []); },
  }),
});

/**
 * <Combobox options={countries} value={country} onChange={(v) => setCountry(v)} label="Country" />
 * or source={async (q, { signal }) => fetch(…)} to ask your server. onChange(value, option, cb), onInput(text, cb).
 * ref → { value, option, isOpen, set, clear, open, close, focus, setOptions, el }.
 */
export const Combobox = mounted('Combobox', withDefault(C.combobox), {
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
 * <TagsInput value={tags} onChange={setTags} suggestions={['design', 'bug']} max={5} />
 * Every option of tagsInput(el, options). onChange(tags, ti). ref → { value, add, remove, clear, set, focus, el }.
 */
export const TagsInput = mounted('TagsInput', withDefault(C.tagsInput), {
  update: inPlace({
    defaultValue: null,
    value: (ti, v) => { if (v !== undefined && !same(ti.value, (v ?? []).map(String))) ti.set(v ?? []); },
  }),
});

/* ---------- numbers ---------- */

/**
 * <RangeSlider min={0} max={2000} step={50} value={price} onChange={setPrice} label="Price per day" histogram={bars} />
 * onInput(value, rs) while dragging, onChange(value, rs) when it settles; value = [low, high]. ref → { value, set, el }.
 */
export const RangeSlider = mounted('RangeSlider', withDefault(C.rangeSlider), {
  update: inPlace({
    defaultValue: null,
    value: (rs, v) => { if (Array.isArray(v) && !same(rs.value, v.map(Number))) rs.set(v, { silent: true }); },
  }),
});

/**
 * <Stepper value={days} onChange={setDays} min={1} max={30} unit={(n) => (n === 1 ? 'day' : 'days')} />
 * The digits roll like an odometer. onChange(value, st). ref → { value, set, stepBy, setRange, el }.
 */
export const Stepper = mounted('Stepper', withDefault(C.stepper), {
  update: inPlace({
    defaultValue: null,
    min: (st, _, next) => { st.setRange({ min: next.min ?? -Infinity, max: next.max ?? Infinity }); },
    max: (st, _, next) => { st.setRange({ min: next.min ?? -Infinity, max: next.max ?? Infinity }); },
    value: (st, v) => { if (v != null && Number.isFinite(+v) && +v !== st.value) st.set(+v, { silent: true }); },
  }),
});

/**
 * <Rating value={score} onChange={setScore} max={5} half labels={['Bad', …, 'Great']} />
 * Every option of rating(el, options) is a prop. onChange(value, handle). ref → { value, set(n), setReadOnly(b), el }.
 * A new `value` (or `readOnly`) is applied in place, without calling onChange.
 */
export const Rating = mounted('Rating', withDefault(C.rating), {
  update: inPlace({
    defaultValue: null,
    readOnly: (r, v) => { r.setReadOnly(!!v); },
    value: (r, v) => { if (v !== undefined && (+v || 0) !== r.value) r.set(+v || 0, { silent: true }); },
  }),
});

/**
 * <RadioCards label="Delivery" value={how} onChange={setHow} options={[{ value: 'std', title: 'Standard', desc: '3–5 days', price: 'Free' }, …]} />
 * Real radio buttons drawn as cards. onChange(value, option, plan). ref → { value, set, focus, el }.
 */
export const RadioCards = mounted('RadioCards', withDefault(C.radioCards), {
  update: inPlace({
    defaultValue: null,
    value: (rc, v) => { if (v !== undefined && str(v) !== rc.value) rc.set(str(v)); },
  }),
});

/**
 * <PricingToggle plans={plans} value={period} onChange={setPeriod} onSelect={(plan, period) => checkout(plan.id, period)} />
 * The period switch rolls every price. onChange(periodId, prices), onSelect(plan, periodId, prices).
 * ref → { period, set(id), el }.
 */
export const PricingToggle = mounted('PricingToggle', withDefault(C.pricingToggle), {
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
 * <DateRange value={{ start: '2026-12-04', end: '2026-12-07' }} onChange={(r) => setDates(r)} min={today} disabled={booked} />
 * mode="single" picks one date. onChange({ start, end, count }, dp) — end is null until the end is picked.
 * onInvalid(reason, dp). ref → { value, set, clear, go, el }.
 */
export const DateRange = mounted('DateRange', withDefault(C.dateRange), {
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
 * <TimePicker look="slots" value={time} onChange={setTime} min="09:00" max="18:00" disabled={taken} />
 * A wheel (default) or a grid of slots. onChange(value, tp) with 'HH:MM'. ref → { value, set, setDisabled, format, el }.
 */
export const TimePicker = mounted('TimePicker', withDefault(C.timePicker), {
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
 * <SubscribeForm icon="mail" onSubmit={(email) => api.join(email)} words={{ button: 'Join' }} />
 * onSubmit(email, sub) may return a Promise: resolve (a string replaces doneText), reject to show the error.
 * defaultValue fills the field in to start with. ref → { value, state, setError, reset, el }.
 */
export const SubscribeForm = mounted('SubscribeForm', withDefault(C.subscribeForm), {
  update: inPlace({ defaultValue: null }),
});

/**
 * <AuthForm mode={mode} onModeChange={setMode} onSubmit={(values, mode) => signIn(values)} fields={{ confirm: true }} />
 * The sign-in / create-account card. `mode` ('in' | 'up') is applied in place; or defaultMode.
 * `values` fills the fields in when it mounts. ref → { mode, setMode, values, busy, setError, reset, el }.
 */
export const AuthForm = mounted('AuthForm', withDefault(C.authForm, 'mode', 'defaultMode'), {
  update: inPlace({
    defaultMode: null,
    values: null,
    mode: (f, v) => { if (v && f.mode !== v) f.setMode(v); },
  }),
});

/** The eye with the slash (the same drawing as passwordToggle()). */
const EYE = h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
  h('path', { d: 'M2.5 12C4.7 8.1 8 6.2 12 6.2s7.3 1.9 9.5 5.8c-2.2 3.9-5.5 5.8-9.5 5.8S4.7 15.9 2.5 12z' }), h('circle', { cx: 12, cy: 12, r: 2.9 }),
  h('path', { className: 'gk-pwm__cut', pathLength: 1, d: 'M4.6 4.2l15.2 15.6' }), h('path', { className: 'gk-pwm__slash', pathLength: 1, d: 'M4.6 4.2l15.2 15.6' }));
const EYE_WORDS = { show: 'Show password', hide: 'Hide password' };

/**
 * <PasswordToggle name="password" autoComplete="current-password" onToggle={(shown) => …} />
 * A password field with the show / hide eye inside its right edge (same markup as passwordToggle(input)).
 * shown / defaultShown / onToggle(shown). Every other prop goes on the <input>; ref → the <input>.
 */
export const PasswordToggle = forwardRef(function PasswordToggle({ shown, defaultShown = false, onToggle, words, id, className, ...rest }, ref) {
  const [on, setOn] = useControllable(shown, defaultShown, onToggle);
  const autoId = useId(), inputId = id ?? autoId;
  const W = { ...EYE_WORDS, ...words };
  const btn = useRef(null), first = useRef(true);
  useIsoLayoutEffect(() => {
    const lines = btn.current.querySelectorAll('.gk-pwm__cut, .gk-pwm__slash');
    M.g.killTweensOf(lines);
    if (first.current || M.RM()) M.g.set(lines, { strokeDashoffset: on ? 0 : 1 });
    else M.g.to(lines, { strokeDashoffset: on ? 0 : 1, duration: on ? 0.34 : 0.22, ease: on ? 'power2.out' : 'power2.in' });
    first.current = false;
  }, [on]);
  useIsoLayoutEffect(() => () => M.g.killTweensOf(btn.current?.querySelectorAll('*') ?? []), []);
  return h('span', { className: 'gk-pwm__wrap' },
    h('input', { ref, id: inputId, ...rest, type: on ? 'text' : 'password', className: cx('gk-input', className) }),
    h('button', {
      ref: btn, type: 'button', className: cx('gk-pwm__eye', on && 'gk-is-on'), 'aria-controls': inputId, 'aria-label': on ? W.hide : W.show,
      onMouseDown: (e) => e.preventDefault(),                      // a mouse click keeps the caret in the field
      onClick: () => { M.pop(btn.current); setOn(!on); },
    }, EYE));
});

const METER = ['rules', 'min', 'minScore', 'score', 'reveal', 'list', 'lock', 'words'];
/**
 * <PasswordMeter value={pw} onValueChange={setPw} reveal onChange={(s) => setOk(s.valid)} id="new-password" />
 * A password field with the strength meter after it (passwordMeter(input, options)). The meter's options are props;
 * onChange({ score, level, valid, rules }, pw) is the meter's. The text: value / defaultValue / onValueChange(text, event).
 * Every other prop goes on the <input>. ref → { score, level, valid, rules, check(), reveal(on), input, root }.
 */
export const PasswordMeter = forwardRef(function PasswordMeter(props, ref) {
  const { onChange, value, defaultValue, onValueChange, className, ...rest } = props;
  const opts = {}, inputProps = {};
  for (const k in rest) (METER.includes(k) ? opts : inputProps)[k] = rest[k];
  const input = useRef(null), panel = useRef(null), cur = useRef(null);
  const latest = useLatest({ ...opts, onChange });
  /* what needs a new meter when it changes (functions are always called through the latest props) */
  const key = { ...opts, score: !!opts.score, rules: opts.rules?.map(({ test, ...r }) => r) };
  const stable = useRef(key); if (!same(stable.current, key)) stable.current = key;
  const proxy = useRef(null); if (!proxy.current) proxy.current = liveHandle(cur);
  useImperativeHandle(ref, () => proxy.current, []);
  useIsoLayoutEffect(() => {
    const o = latest.current;
    const pw = C.passwordMeter(input.current, {
      ...stable.current, panel: panel.current,
      rules: o.rules?.map((r, i) => ({ ...r, test: (v) => !!latest.current.rules?.[i]?.test?.(v) })),
      score: o.score ? (v, met) => latest.current.score(v, met) : null,
      onChange: (s, p) => latest.current.onChange?.(s, p),
    });
    cur.current = pw;
    return () => { cur.current = null; pw?.destroy(); };
  }, [stable.current]);
  useIsoLayoutEffect(() => { cur.current?.check(); }, [value]);         // a value set from code (e.g. cleared)
  return h('span', { style: { display: 'contents' }, 'data-gecko': 'PasswordMeter' },
    h('input', {
      ref: input, type: 'password', autoComplete: 'new-password', ...inputProps, className: cx('gk-input', className),
      ...(value !== undefined ? { value } : { defaultValue }),
      onChange: (e) => onValueChange?.(e.target.value, e),
    }),
    h('span', { ref: panel, style: { display: 'contents' }, suppressHydrationWarning: true }));
});

/* ---------- drawing and files ---------- */

const SignatureBase = mounted('SignaturePad', (el, o) => {
  const s = C.signaturePad(el, o);
  const data = o.keep?.() ?? o.defaultValue;
  if (s && data) s.fromJSON(data);
  return s;
}, {
  update: inPlace({
    keep: null,
    defaultValue: (s, v) => { if (v && !same(v.strokes, s.toJSON().strokes)) s.fromJSON(v); },
  }),
});
/**
 * <SignaturePad onChange={(empty) => setSigned(!empty)} ref={sig} />   later: sig.current.toImage({ background: '#fff' })
 * Every option of signaturePad(el, options). defaultValue: strokes saved with toJSON() (loaded again when it changes).
 * Changing an option that needs a new pad (readOnly, guide…) keeps what was signed.
 * ref → { isEmpty, undo, clear, replay, toJSON, fromJSON, toImage, toSVG, el }.
 */
export const SignaturePad = forwardRef(function SignaturePad({ onChange, ...props }, ref) {
  const last = useRef(null), cb = useLatest(onChange);
  const keep = useCallback(() => last.current, []);
  const change = useCallback((empty, sig) => { last.current = empty ? null : sig.toJSON(); cb.current?.(empty, sig); }, []);
  return h(SignatureBase, { ...props, onChange: change, keep, ref });
});

/**
 * <PhotoUpload upload={(file, { progress, signal }) => send(file, progress, signal)} max={8} defaultValue={bike.photos} />
 * Tiles fly in, upload with a draining veil and can be dragged to reorder. value / defaultValue = photos already
 * uploaded ([{ url }]); a new `value` is shown with setValue() unless it equals what the piece holds.
 * onChange(items, up), onReject(file, reason, up), onUploaded(item, up), onError(item, error, up).
 * ref → { items, value, busy, settled, add, remove, move, retry, clear, open, setValue, el }.
 */
export const PhotoUpload = mounted('PhotoUpload', withDefault(C.photoUpload), {
  update: inPlace({
    defaultValue: null,
    value: (up, v) => { if (v !== undefined && !same(v ?? [], up.value)) up.setValue(v ?? []); },
  }),
});

/**
 * <FileDrop accept=".pdf,image/*" maxSize={10 * 1024 * 1024} upload={sendReceipt} onChange={(files) => setFiles(files)} />
 * A drop zone with a row per file. onChange(files, fd), onError({ id, file, name, reason, message, error }, fd).
 * ref → { files, value, busy, add, remove, retry, cancel, clear, browse, upload, el }.
 */
export const FileDrop = mounted('FileDrop', C.fileDrop);

/* ---------- wizard ---------- */

const WizardBase = mounted('Wizard', (el, o) => {
  const wz = C.wizard(el, { ...o, start: o.index ?? o.start });
  o.onPanels?.(wz ? [...wz.el.querySelectorAll('.gk-wz__panel:not(.gk-wz__fin) > .gk-wz__body')] : []);
  return wz;
}, {
  update: inPlace({
    start: null,
    index: (wz, v) => { if (v != null && wz.index !== +v) wz.go(+v); },
  }),
});
/**
 * <Wizard steps={[{ id: 'bike', title: 'Bike', content: <BikeStep /> }, { id: 'pay', title: 'Payment', content: <Pay />, validate }]}
 *         onFinish={(values) => book(values)} words={{ finish: 'Book' }} />
 * Each step's `content` is any React node, drawn into its panel. validate(panel, wz) → true | 'message' | Promise.
 * index (controlled step, applied with go()) or start. onStep(index, wz), onFinish(values, wz).
 * ref → { index, values, finished, go, next, back, reset, setBusy, el }.
 */
export const Wizard = forwardRef(function Wizard({ steps = [], ...props }, ref) {
  const [bodies, setBodies] = useState([]);
  const latest = useLatest(steps);
  const plain = steps.map(({ content, validate, ...s }, i) => ({
    ...s, ...(validate ? { validate: (panel, wz) => latest.current[i]?.validate?.(panel, wz) ?? true } : {}),
  }));
  return h(Fragment, null,
    h(WizardBase, { ...props, steps: plain, onPanels: setBodies, ref }),
    bodies.map((b, i) => (b && steps[i]?.content != null ? createPortal(steps[i].content, b, String(steps[i].id ?? i)) : null)));
});

/* ---------- validation (a pattern, not a piece) ---------- */

const okMsg = (m) => (m == null || m === true || m === false || m === '' ? '' : String(m));
/**
 * const v = useValidation({ email: (value) => (/^\S+@\S+\.\S+$/.test(value) ? '' : 'That email looks incomplete.') })
 * <label className={cx('field', v.errors.email && 'is-bad')}><span>Email</span>
 *   <input className="gk-input" {...v.field('email')} />
 *   <small className="gk-field__hint">{v.errors.email || 'We send one email a month.'}</small></label>
 * <Button onClick={() => v.validate() && send(v.values())}>Join</Button>
 * A rule gets (value, values) and returns '' (fine) or the message. validate() marks every bad field, shakes it and
 * returns true when all are fine; with live (default) a red field is checked again on every key.
 */
export function useValidation(rules, { live = true, shake = true } = {}) {
  const [errors, setErrors] = useState({});
  const els = useRef({}), cache = useRef({});
  const latest = useLatest({ rules, live, shake, errors });
  const valueOf = (k) => { const el = els.current[k]; return !el ? '' : el.type === 'checkbox' ? el.checked : el.value ?? ''; };
  const values = useCallback(() => Object.fromEntries(Object.keys(latest.current.rules || {}).map((k) => [k, valueOf(k)])), []);
  const messageOf = (k, all) => { const r = latest.current.rules?.[k]; return r ? okMsg(r(valueOf(k), all)) : ''; };
  const set = (k, m) => setErrors((e) => { if ((e[k] || '') === m) return e; const n = { ...e }; if (m) n[k] = m; else delete n[k]; return n; });
  const check = useCallback((k) => { const m = messageOf(k, values()); set(k, m); return !m; }, []);
  const validate = useCallback((names) => {
    const all = values(), keys = names ?? Object.keys(latest.current.rules || {}), bad = {};
    keys.forEach((k) => { const m = messageOf(k, all); if (m) bad[k] = m; });
    setErrors((e) => { const n = { ...e }; keys.forEach((k) => { if (bad[k]) n[k] = bad[k]; else delete n[k]; }); return n; });
    if (latest.current.shake) Object.keys(bad).forEach((k) => els.current[k] && M.shake(els.current[k]));
    return !Object.keys(bad).length;
  }, []);
  const field = (name) => {
    const c = cache.current[name] ||= {
      name,
      ref: (el) => { if (el) els.current[name] = el; else if (els.current[name]) delete els.current[name]; },
      onInput: () => { if (latest.current.live && latest.current.errors[name]) check(name); },
    };
    return { ...c, 'aria-invalid': errors[name] ? true : undefined };
  };
  const setError = useCallback((k, m) => set(k, okMsg(m)), []);
  const reset = useCallback(() => setErrors({}), []);
  return { errors, field, validate, check, setError, reset, values };
}

/* ---------- inline edit, mentions, money and phone ---------- */

/**
 * <InlineEdit value={bike.name} onSave={(v) => api.rename(bike.id, v)} onChange={setName} label="Bike name" />
 * Same as inlineEdit(el, options): click the text to change it where it is; Enter saves, Esc cancels. onSave may
 * return a promise (throw, or return false / a message, to refuse). onChange(value) after a save.
 * A new `value` is shown in place. ref → { value, editing, edit(), save(), cancel(), set(v), el }.
 */
export const InlineEdit = mounted('InlineEdit', withDefault(C.inlineEdit), {
  tag: 'span',
  update: inPlace({
    defaultValue: null,
    value: (ie, v) => { if (v !== undefined && String(v ?? '') !== ie.value) ie.set(v ?? ''); },
  }),
});

/**
 * <MentionInput people={team} value={text} onChange={(text, mentions) => setText(text)} placeholder="Type @ to mention" />
 * Same as mentionInput(el, options): typing @ opens a list of people under the caret; picked names become tinted
 * pills. people: a list or (query) => list | Promise<list>. onMention(person), onSubmit(text, mentions) on ⌘/Ctrl+Enter.
 * ref → { value, mentions, set(text), insert(person), focus(), el }.
 */
export const MentionInput = mounted('MentionInput', withDefault(C.mentionInput), {
  update: inPlace({
    defaultValue: null,
    people: (mi, v) => { mi.setPeople(v ?? []); },
    value: (mi, v) => { if (v !== undefined && String(v ?? '') !== mi.value) mi.set(v ?? ''); },
  }),
});

/**
 * <MoneyInput value={price} onChange={(n) => setPrice(n)} currency="฿" label="Price per day" />
 * Same as moneyInput(el, options): commas appear as you type and the caret stays put; leaving fills in the cents.
 * onChange(number | null, text). ref → { value, text, set(n), focus(), el }.
 */
export const MoneyInput = mounted('MoneyInput', withDefault(C.moneyInput), {
  update: inPlace({
    defaultValue: null,
    value: (mo, v) => { if (v !== undefined && (v == null ? null : +v) !== mo.value) mo.set(v); },
  }),
});

/**
 * <PhoneInput value={phone} onChange={(digits) => setPhone(digits)} prefix="+66" />
 * Same as phoneInput(el, options): digits fall into their groups (081-234-5678) and a tick pops in when complete.
 * pattern: '###-###-####' or (digits) => pattern. onChange(digits, text), onComplete(digits).
 * ref → { value, text, complete, set(digits), focus(), el }.
 */
export const PhoneInput = mounted('PhoneInput', withDefault(C.phoneInput), {
  update: inPlace({
    defaultValue: null,
    value: (ph, v) => { if (v !== undefined && String(v ?? '').replace(/\D/g, '') !== ph.value) ph.set(v ?? ''); },
  }),
});

/* ---------- marketplace: inspection pins, photo order, ad booking, boost picker ---------- */

/** The props that changed since the last mount or update, for pieces with their own update(partial).
    null when a prop was taken away (the piece keeps old options in update(), so it mounts again). */
const changes = (next, prev) => {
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
const covers = (want, have) => Array.isArray(want) && Array.isArray(have) && want.length === have.length
  && want.every((w, i) => {
    const x = have[i];
    if (!w || typeof w !== 'object' || !x) return same(w, x);
    return Object.keys(w).every((k) => w[k] === undefined || (w[k] !== null && typeof w[k] === 'object' ? same(w[k], x[k]) || (Array.isArray(w[k]) && same(w[k].map(String), (x[k] || []).map(String))) : String(w[k]) === String(x[k])));
  });
/** A Date made on every render (min={new Date()}) is the same day, so it is not new data: pass the day instead. */
const dayProps = (o, keys) => {
  const r = { ...o };
  keys.forEach((k) => { if (r[k] instanceof Date) r[k] = ymd(r[k]); });
  return r;
};
/** Take the value (and defaultValue) out of the changes: { rest, has, value }. */
const takeValue = (ch) => {
  const { value, defaultValue, ...rest } = ch;
  return { rest, has: 'value' in ch && value !== undefined, value };
};

/**
 * <InspectPins image="/img/scooter-side.jpg" alt="Scooter, left side" value={pins} onChange={setPins} stage="return" />
 * Same as inspectPins(el, options): tap the picture to drop a numbered damage pin (kind, note, photo), drag it, list beside.
 * value: [{ id, x, y, kind, note, photo, stage }] (x, y in % of the picture). A new `value` is applied in place
 * (pins that stay keep their place, new ones drop in); other props redraw it and keep the pins.
 * onChange(pins, ins), onSelect(pin | null, ins), onPhoto(file, pin) → URL. ref → { value, set, add, remove, select, picture, el }.
 */
export const InspectPins = mounted('InspectPins', withDefault(C.inspectPins), {
  update(ins, next, prev) {
    const ch = changes(next, prev); if (!ch) return false;
    const { rest, has, value } = takeValue(ch);
    if (Object.keys(rest).length) ins.update(rest);
    if (has && !covers(value || [], ins.value)) ins.set(value || []);
    return true;
  },
});

/**
 * <PhotoOrder value={photos} onChange={setPhotos} upload={(file, progress) => api.upload(file, progress)} max={10} />
 * Same as photoOrder(el, options): drag (or Alt + arrows) to reorder, the first photo is the cover, remove with Undo,
 * add from the + tile or by dropping files, with an upload bar and Retry per photo.
 * value: [{ id, url, name }] in order; a new `value` is applied in place (the same list does nothing).
 * onChange(photos, po), onReject(file, reason, po), onError(photo, error, po).
 * ref → { photos, items, busy, set, add, remove, move, makeCover, retry, undo, open, el }.
 */
export const PhotoOrder = mounted('PhotoOrder', withDefault(C.photoOrder), {
  update: inPlace({
    defaultValue: null,
    value: (po, v) => { if (v !== undefined) po.set(v || []); },
  }),
});

const abValue = (v) => ({ placement: v?.placement ?? null, from: ymd(v?.from), to: ymd(v?.to) });
/**
 * <AdBooking placements={spots} booked={(id) => api.soldDays(id)} value={booking} onChange={setBooking} onBook={(b) => api.book(b)} />
 * Same as adBooking(el, options): pick a spot on a small page map, then the days on a calendar (sold-out days are
 * struck through), and the total rolls. value: { placement, from, to } ('YYYY-MM-DD'); a new `value` is applied in
 * place; other props redraw it and keep the value. onChange(value, { days, total, placement }), onBook(booking).
 * ref → { value, total, days, set, refresh, go, el }.
 */
export const AdBooking = mounted('AdBooking', withDefault(C.adBooking), {
  options: (o) => dayProps(o, ['min', 'max']),
  update(ab, next, prev) {
    const ch = changes(next, prev); if (!ch) return false;
    const { rest, has, value } = takeValue(ch);
    if (Object.keys(rest).length) ab.update(rest);
    if (has && !same(abValue(value), abValue(ab.value))) ab.set(value);
    return true;
  },
});

/**
 * <BoostPicker plans={plans} listing={listing} value={plan} onChange={(id) => setPlan(id)} onBuy={(plan) => api.boost(plan)} />
 * Same as boostPicker(el, options): package cards with a stretchy rim on the chosen one, start / end dates, a pay button
 * and a live listing preview that gains its Promoted tag. value: the chosen plan id; a new `value` moves the rim.
 * onChange(id, plan, bp) (people only), onBuy(plan, bp) may return a promise. ref → { value, plan, card, set, setStart, el }.
 */
export const BoostPicker = mounted('BoostPicker', withDefault(C.boostPicker), {
  options: (o) => dayProps(o, ['start']),
  update(bp, next, prev) {
    const ch = changes(next, prev); if (!ch) return false;
    delete ch.defaultValue;
    if ('value' in ch && (ch.value === undefined || str(ch.value) === str(bp.value))) delete ch.value;
    if (Object.keys(ch).length) bp.update(ch);
    return true;
  },
});
