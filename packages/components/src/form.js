/* Form: wires a <form> you wrote in HTML (booking, new listing, ID check…). It checks the fields, puts each error
   under its field, makes the send button busy, stops a second click, and sends with your function or with fetch.
   The <form> stays a real form: with no JS (or before JS loads) the browser still checks the required/type/pattern
   attributes and posts it to `action` the normal way. On the server, check the same values with checkValues().

     const f = form('#book', {
       schema: BookingSchema,                    // optional: Zod, Valibot, ArkType… (Standard Schema) or a Zod schema
       checks: { confirm: (v, all) => v !== all.email && 'Emails do not match' },   // optional extra checks
       submit: async (values, { signal }) => api.book(values),   // or 'fetch' (posts to action), or leave out
       onSuccess: (result) => location.assign(`/booked/${result.id}`),
       csrf: { name: '_csrf', value: token },    // optional: a hidden field (+ an X-CSRF-Token header for fetch)
     })

   What is checked, in order: the HTML attributes (required, type="email", minlength, min, max, pattern, step…),
   your checks, then the schema. Field names come from name="…"; a schema path like ['rider', 'phone'] matches
   name="rider.phone". The first message per field is shown.

   submit(values, { form, formData, signal, submitter }) may:
     return anything            → success: onSuccess(result, values)
     return { errors, message } → errors (an object { field: message } or a list of issues) go under the fields,
                                   message at the top (what most server actions answer)
     throw an Error             → its message at the top; error.field = 'email' puts it under that field instead
   With submit: 'fetch' the form is sent to its action (FormData, method from the form, Accept: application/json);
   a JSON answer is the result, a 4xx/5xx with { errors, message } shows them.

   values: one key per name. Several fields with one name, or <select multiple> → a list; a lone checkbox →
   true/false (or its value when it has one, else ''); number and range → a number (empty → undefined);
   files → a File (or a list with multiple). Names with dots stay flat ('rider.phone'): nest them yourself or
   use a schema that does. parse: (formData, form) → values replaces all of this. */
import { g, RM, shake, localized, wordsFor } from '@gecko-ui-kit/motion';

const WORDS = localized('form', {
  required: 'Please fill this in.',
  choose: 'Please choose one.',
  check: 'Please tick this box.',
  email: 'Enter an email address, like name@example.com.',
  url: 'Enter a web address that starts with https://.',
  number: 'Enter a number.',
  minLength: (n) => `Use at least ${n} characters.`,
  maxLength: (n) => `Use ${n} characters or fewer.`,
  min: (n) => `Enter ${n} or more.`,
  max: (n) => `Enter ${n} or less.`,
  step: 'Enter a value in the allowed steps.',
  pattern: 'Check the format.',
  invalid: (n) => (n === 1 ? 'Check the highlighted field.' : `Check the ${n} highlighted fields.`),
  failed: 'Something went wrong. Please try again.',
  offline: 'You seem to be offline. Check the connection and try again.',
});

let uid = 0;
const CONTROLS = 'input, select, textarea';
const skip = (c) => !c.name || c.disabled || /^(submit|button|reset|image)$/.test(c.type);

/** One { field: message } map from a Standard Schema / Zod result, an issues list or a plain map. */
export const issuesToErrors = (x) => {
  const out = {};
  const list = Array.isArray(x) ? x : x?.issues || x?.error?.issues;
  if (Array.isArray(list)) {
    for (const i of list) {
      const key = (i.path || []).map((p) => (typeof p === 'object' && p !== null ? p.key : p)).join('.') || '';
      if (!(key in out)) out[key] = i.message;
    }
    return out;
  }
  if (x && typeof x === 'object') {
    // Zod's flatten(): { formErrors, fieldErrors: { name: [msg] } }
    if (x.fieldErrors) { for (const [k, v] of Object.entries(x.fieldErrors)) if (v?.length) out[k] = v[0]; if (x.formErrors?.length) out[''] = x.formErrors[0]; return out; }
    for (const [k, v] of Object.entries(x)) if (v) out[k] = Array.isArray(v) ? v[0] : String(v);
  }
  return out;
};

/**
 * Check values against a schema (Standard Schema: Zod 3.24+, Valibot, ArkType…; or older Zod with safeParseAsync)
 * and checks { field: (value, values) → message | '' | false }. Same rules on the server and in the browser.
 * → { ok, value, errors: { field: message } }   ('' is an error for the whole form)
 */
export const checkValues = async (values, { schema, checks } = {}) => {
  const errors = {};
  for (const [k, fn] of Object.entries(checks || {})) {
    const m = await fn(values[k], values);
    if (m && !errors[k]) errors[k] = String(m);
  }
  let value = values;
  if (schema) {
    let res;
    if (schema['~standard']?.validate) res = await schema['~standard'].validate(values);
    else if (typeof schema.safeParseAsync === 'function') { const r = await schema.safeParseAsync(values); res = r.success ? { value: r.data } : { issues: r.error.issues }; }
    else if (typeof schema === 'function') { const m = await schema(values); res = m && typeof m === 'object' ? { issues: Object.entries(issuesToErrors(m)).map(([k, message]) => ({ path: k ? [k] : [], message })) } : {}; }
    if (res?.issues?.length) { for (const [k, m] of Object.entries(issuesToErrors(res.issues))) if (!(k in errors)) errors[k] = m; }
    else if (res && 'value' in res) value = res.value;
  }
  return { ok: !Object.keys(errors).length, value, errors };
};

/**
 * form(el, { schema, checks, submit, onSuccess, onError, csrf, parse, reset, validateOn, words }) → handle
 * handle: { el, values(), validate(), setErrors(map, message), clear(), submit(), set(options), busy, destroy() }
 */
export const form = (el, opts = {}) => {
  el = typeof el === 'string' ? document.querySelector(el) : el;
  if (!el) return null;
  let o = { validateOn: 'blur', ...opts };
  const W = wordsFor('form', WORDS, opts.words);
  const id = `gk-form-${++uid}`;
  let busy = false, pending = false, passing = false, tried = false, dead = false, ctrl = null;
  const shown = new Map();                                   // field name → error element
  const touched = new Set();
  const offs = [];
  const on = (t, ev, fn, x) => { t.addEventListener(ev, fn, x); offs.push(() => t.removeEventListener(ev, fn, x)); };

  el.classList.add('gk-form');
  el.noValidate = true;                                      // our messages instead of the browser's bubbles (only with JS)
  if (el.tagName === 'FORM') el.setAttribute('novalidate', '');

  /* the box at the top: form-wide errors and "check the 2 highlighted fields" */
  let box = el.querySelector(':scope > .gk-form__err');
  if (!box) { box = document.createElement('div'); box.className = 'gk-form__err'; box.hidden = true; el.prepend(box); }
  box.id ||= `${id}-err`;
  box.setAttribute('role', 'alert');

  /* CSRF: a hidden field, so the plain (no-fetch) post carries it too */
  let csrfInput = null;
  const csrfOf = () => { const c = o.csrf; if (!c) return null; return { name: c.name || '_csrf', value: typeof c.value === 'function' ? c.value() : c.value, header: c.header ?? 'X-CSRF-Token' }; };
  const placeCsrf = () => {
    const c = csrfOf(); if (!c) return;
    csrfInput ||= el.querySelector(`input[type="hidden"][name="${CSS.escape(c.name)}"]`);
    if (!csrfInput) { csrfInput = document.createElement('input'); csrfInput.type = 'hidden'; csrfInput.name = c.name; csrfInput.dataset.gkCsrf = ''; el.append(csrfInput); }
    csrfInput.value = c.value ?? '';
  };
  placeCsrf();

  const controls = () => [...(el.elements || el.querySelectorAll(CONTROLS))].filter((c) => c.matches?.(CONTROLS) && !skip(c));
  const byName = (name) => controls().filter((c) => c.name === name);

  /* ---------- values ---------- */
  const values = () => {
    if (o.parse) return o.parse(new FormData(el), el);
    const out = {}, seen = new Map();
    for (const c of controls()) { const list = seen.get(c.name) || []; list.push(c); seen.set(c.name, list); }
    for (const [name, list] of seen) {
      const first = list[0];
      if (first.type === 'checkbox') {
        if (list.length === 1 && !first.hasAttribute('value')) out[name] = first.checked;
        else if (list.length === 1) out[name] = first.checked ? first.value : '';
        else out[name] = list.filter((c) => c.checked).map((c) => c.value);
      } else if (first.type === 'radio') out[name] = list.find((c) => c.checked)?.value ?? '';
      else if (first.type === 'file') { const f = list.flatMap((c) => [...(c.files || [])]); out[name] = list.length > 1 || first.multiple ? f : f[0]; }
      else if (first.tagName === 'SELECT' && first.multiple) out[name] = [...first.selectedOptions].map((x) => x.value);
      else if (first.type === 'number' || first.type === 'range') {
        const nums = list.map((c) => (c.value === '' ? undefined : Number(c.value)));
        out[name] = list.length > 1 ? nums : nums[0];
      } else out[name] = list.length > 1 ? list.map((c) => c.value) : first.value;
    }
    const c = csrfOf(); if (c) delete out[c.name];
    return out;
  };

  /* ---------- the browser's own checks, in our words ---------- */
  const nativeError = (c) => {
    const v = c.validity; if (!v || v.valid) return '';
    const n = (a) => c.getAttribute(a);
    if (v.valueMissing) return c.type === 'checkbox' ? W.check : c.type === 'radio' || c.tagName === 'SELECT' ? W.choose : W.required;
    if (v.typeMismatch) return c.type === 'email' ? W.email : c.type === 'url' ? W.url : W.pattern;
    if (v.badInput) return W.number;
    if (v.tooShort) return W.minLength(+n('minlength'));
    if (v.tooLong) return W.maxLength(+n('maxlength'));
    if (v.rangeUnderflow) return W.min(n('min'));
    if (v.rangeOverflow) return W.max(n('max'));
    if (v.stepMismatch) return W.step;
    if (v.patternMismatch) return n('title') || W.pattern;
    return c.validationMessage || W.pattern;
  };
  const nativeErrors = () => {
    const out = {};
    for (const c of controls()) if (!(c.name in out)) { const m = nativeError(c); if (m) out[c.name] = m; }
    return out;
  };

  /* ---------- showing errors ---------- */
  const holder = (name) => {
    const list = byName(name); if (!list.length) return null;
    const first = list[0];
    if (list.length > 1 || first.type === 'radio') return first.closest('fieldset, [role="radiogroup"], [role="group"], .gk-field') || first.parentElement;
    return first.closest('.gk-field') || first.parentElement;
  };
  const describe = (c, eid, add) => {
    const ids = (c.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== eid);
    if (add) ids.push(eid);
    if (ids.length) c.setAttribute('aria-describedby', ids.join(' ')); else c.removeAttribute('aria-describedby');
  };
  const setOne = (name, text) => {
    const list = byName(name); if (!list.length) return false;
    const h = holder(name);
    let e = shown.get(name);
    if (text) {
      if (!e) {
        e = document.createElement('small');
        e.className = 'gk-field__hint gk-field__err';
        e.id = `${id}-${name.replace(/[^\w-]/g, '_')}-err`;
        // inside a field wrapper: at its end; a bare <label> around a tick (a row): just after it, on its own line
        if (h && h.tagName === 'LABEL' && !h.classList.contains('gk-field')) h.after(e); else (h || el).append(e);
        shown.set(name, e);
        if (!RM()) g.fromTo(e, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
      e.textContent = text;
      h?.classList.add('gk-is-bad');
      list.forEach((c) => { c.setAttribute('aria-invalid', 'true'); describe(c, e.id, true); });
    } else {
      list.forEach((c) => { c.removeAttribute('aria-invalid'); if (e) describe(c, e.id, false); });
      h?.classList.remove('gk-is-bad');
      if (e) { e.remove(); shown.delete(name); }
    }
    return true;
  };
  const setTop = (text) => {
    box.textContent = text || '';
    if (text && box.hidden) { box.hidden = false; if (!RM()) g.fromTo(box, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' }); }
    else if (!text) box.hidden = true;
  };
  const clear = () => { [...shown.keys()].forEach((k) => setOne(k, '')); setTop(''); };
  /** Show errors: { field: message } (or a list of issues); message goes to the top. Unknown fields go to the top. */
  const setErrors = (errs, message = '') => {
    const map = issuesToErrors(errs);
    const loose = [];
    for (const name of [...shown.keys()]) if (!(name in map)) setOne(name, '');
    for (const [k, m] of Object.entries(map)) if (!k || !setOne(k, m)) loose.push(m);
    const n = Object.keys(map).length - loose.length;
    setTop(message || loose[0] || (n ? W.invalid(n) : ''));
    return n + loose.length;
  };

  /* ---------- checking ---------- */
  const check = async () => {
    const v = values();
    const nat = nativeErrors();
    const res = await checkValues(v, { schema: o.schema, checks: o.checks });
    const errors = { ...res.errors, ...nat };              // the field's own attributes speak first
    return { ok: !Object.keys(errors).length, value: res.ok && !Object.keys(nat).length ? res.value : v, errors };
  };
  const validate = async () => {
    const r = await check();
    if (dead) return r;
    setErrors(r.errors);
    return r;
  };
  /* one field, after it was touched: show, change or clear only that field's message */
  const recheck = async (name, { show }) => {
    if (!name || busy) return;
    const r = await check();
    if (dead) return;
    const m = r.errors[name];
    if (m && (show || shown.has(name))) setOne(name, m);
    else if (!m) setOne(name, '');
    if (!shown.size && !box.hidden && box.dataset.kind === 'fields') setTop('');
  };

  const focusFirst = () => {
    const first = controls().find((c) => c.getAttribute('aria-invalid') === 'true');
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView?.({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); }
    else box.scrollIntoView?.({ block: 'nearest' });
  };

  /* ---------- busy ---------- */
  const buttons = () => [...el.querySelectorAll('button:not([type="button"]):not([type="reset"]), input[type="submit"]')];
  const setBusy = (on, submitter) => {
    busy = on;
    el.classList.toggle('gk-is-busy', on);
    el.setAttribute('aria-busy', String(on));
    buttons().forEach((b) => {
      if (on) { b.dataset.gkWas = b.getAttribute('aria-disabled') ?? ''; b.setAttribute('aria-disabled', 'true'); }
      else { if (b.dataset.gkWas) b.setAttribute('aria-disabled', b.dataset.gkWas); else b.removeAttribute('aria-disabled'); delete b.dataset.gkWas; b.classList.remove('gk-is-busy'); }
    });
    if (on) (submitter && buttons().includes(submitter) ? submitter : buttons()[0])?.classList.add('gk-is-busy');
  };

  /* ---------- sending ---------- */
  const viaFetch = async (v, { signal, formData }) => {
    const method = (el.getAttribute('method') || 'POST').toUpperCase();
    const c = csrfOf();
    const headers = { Accept: 'application/json' };
    if (c && c.header) headers[c.header] = c.value ?? '';
    let url = el.getAttribute('action') || location.href, body = formData;
    if (method === 'GET') { const u = new URL(url, location.href); for (const [k, x] of formData) if (typeof x === 'string') u.searchParams.append(k, x); url = u.href; body = undefined; }
    const res = await fetch(url, { method, body, headers, signal, credentials: 'same-origin' });
    const data = /json/.test(res.headers.get('content-type') || '') ? await res.json().catch(() => null) : null;
    if (!res.ok) { if (data && (data.errors || data.message)) return { errors: data.errors || {}, message: data.message || '' }; throw new Error(W.failed); }
    return data ?? { ok: true, status: res.status };
  };

  /* one send at a time: the lock goes on at the first press, before the (maybe slow) checks */
  const send = async (submitter) => {
    if (busy || pending) return false;
    pending = true;
    try { return await sendNow(submitter); } finally { pending = false; }
  };
  const sendNow = async (submitter) => {
    tried = true;
    const r = await validate();
    if (dead) return false;
    if (!r.ok) {
      box.dataset.kind = 'fields';
      focusFirst();
      shake(submitter || buttons()[0]);
      o.onInvalid?.(r.errors);
      return false;
    }
    box.dataset.kind = '';
    if (!o.submit) {                                         // no function: let the browser post the form as usual
      passing = true;
      try { el.requestSubmit ? el.requestSubmit(submitter && buttons().includes(submitter) ? submitter : undefined) : el.submit(); } finally { passing = false; }
      return true;
    }
    placeCsrf();
    const formData = new FormData(el, submitter && buttons().includes(submitter) ? submitter : undefined);
    ctrl = new AbortController();
    setBusy(true, submitter);
    let out, ok = true;
    try {
      out = o.submit === 'fetch' || o.submit === true
        ? await viaFetch(r.value, { signal: ctrl.signal, formData })
        : await o.submit(r.value, { form: el, formData, signal: ctrl.signal, submitter });
      if (out && typeof out === 'object' && !Array.isArray(out) && (out.errors && Object.keys(issuesToErrors(out.errors)).length || (out.ok === false && out.message))) {
        ok = false;
        const n = setErrors(out.errors || {}, out.message || '');
        box.dataset.kind = out.message ? '' : 'fields';
        if (n) focusFirst();
        o.onError?.(out, r.value);
      } else if (out === false) { ok = false; setTop(W.failed); o.onError?.(new Error(W.failed), r.value); }
    } catch (err) {
      ok = false;
      if (dead || err?.name === 'AbortError') return false;
      const msg = typeof navigator !== 'undefined' && navigator.onLine === false ? W.offline : err?.message || W.failed;
      if (err?.field && setOne(err.field, msg)) { box.dataset.kind = 'fields'; setTop(W.invalid(1)); focusFirst(); }
      else setTop(msg);
      o.onError?.(err, r.value);
    } finally {
      ctrl = null;
      if (!dead) setBusy(false);
    }
    if (dead) return ok;
    if (ok) {
      clear(); tried = false; touched.clear();
      if (o.reset) el.reset();
      o.onSuccess?.(out, r.value);
    } else shake(submitter || buttons()[0]);
    return ok;
  };

  /* ---------- events ---------- */
  on(el, 'submit', (e) => {
    if (passing) return;                                     // our own requestSubmit after a good check
    e.preventDefault();
    send(e.submitter);
  });
  const nameOf = (t) => (t?.matches?.(CONTROLS) && !skip(t) ? t.name : '');
  on(el, 'input', (e) => { const n = nameOf(e.target); if (!n) return; touched.add(n); if (o.validateOn === 'input' || shown.has(n)) recheck(n, { show: o.validateOn === 'input' }); });
  on(el, 'change', (e) => { const n = nameOf(e.target); if (!n) return; touched.add(n); if (/^(checkbox|radio|file)$/.test(e.target.type) || e.target.tagName === 'SELECT') recheck(n, { show: tried || o.validateOn !== 'submit' }); });
  on(el, 'focusout', (e) => { const n = nameOf(e.target); if (!n || o.validateOn === 'submit') return; if (touched.has(n) || tried) recheck(n, { show: true }); });
  on(el, 'reset', () => { setTimeout(() => { if (!dead) { clear(); tried = false; touched.clear(); placeCsrf(); } }); });

  return {
    el,
    values,
    validate,
    setErrors,
    clear,
    submit: () => send(),
    /** Change options in place (schema, checks, csrf, functions…); errors on screen stay. */
    set(next) { o = { ...o, ...next }; placeCsrf(); },
    get busy() { return busy; },
    destroy() {
      dead = true;
      ctrl?.abort();
      offs.forEach((f) => f());
      clear();
      box.remove();
      csrfInput?.dataset.gkCsrf !== undefined && csrfInput.remove();
      el.classList.remove('gk-form', 'gk-is-busy');
      el.removeAttribute('aria-busy');
      if (opts.keepNovalidate !== true) { el.noValidate = false; el.removeAttribute('novalidate'); }
    },
  };
};

