/* Forms → Form: check & send. form() on a <form> written in plain HTML. The booking words are demo data only. */
import { C, O, esc, codeBlock } from '../../kit.js';
import th from '../../../packages/components/locales/th.js';

const T = {
  en: {
    name: 'Full name', email: 'Email', phone: 'Phone', days: 'Days', bike: 'Bike', agree: 'I have a driving licence for this bike',
    send: 'Book now', bikes: [['', 'Choose a bike'], ['scoot', 'Scooter 125'], ['cb500x', 'Honda CB500X']],
    phoneHint: '10 digits, like 0812345678', taken: 'This email already has a booking on these days.', full: 'That bike is fully booked. Try another date.',
    down: 'Could not reach the server. Please try again.', done: (n) => `Booked for ${n}!`,
  },
  th: {
    name: 'ชื่อ-นามสกุล', email: 'อีเมล', phone: 'เบอร์โทร', days: 'จำนวนวัน', bike: 'รถ', agree: 'ฉันมีใบขับขี่สำหรับรถคันนี้',
    send: 'จองเลย', bikes: [['', 'เลือกรถ'], ['scoot', 'สกูตเตอร์ 125'], ['cb500x', 'Honda CB500X']],
    phoneHint: '10 หลัก เช่น 0812345678', taken: 'อีเมลนี้มีการจองในวันเดียวกันแล้ว', full: 'รถคันนี้ถูกจองเต็มแล้ว ลองวันอื่นนะ',
    down: 'ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่', done: (n) => `จองให้คุณ${n}แล้ว!`,
  },
};

const formHtml = (c) => {
  const t = T[c.lang];
  return `<form class="fm-demo" action="/api/bookings" method="post">
  <label class="gk-field"><span>${t.name}</span><input class="gk-input" name="name" required minlength="2" autocomplete="name"></label>
  <label class="gk-field"><span>${t.email}</span><input class="gk-input" name="email" type="email" required autocomplete="email"></label>
  <div class="fm-demo__row">
    <label class="gk-field"><span>${t.phone}</span><input class="gk-input" name="phone" type="tel" inputmode="numeric" pattern="0[0-9]{9}" title="${t.phoneHint}" required autocomplete="tel"></label>
    <label class="gk-field"><span>${t.days}</span><input class="gk-input" name="days" type="number" min="1" max="30" value="3" required></label>
  </div>
  <label class="gk-field"><span>${t.bike}</span><select class="gk-input" name="bike" required>${t.bikes.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label>
  <label class="gk-form__tick"><input type="checkbox" name="licence" required> <span>${t.agree}</span></label>
  <button class="gk-btn gk-btn--primary fm-demo__go">${t.send}</button>
</form>`;
};

/* What the pretend server answers, picked with the "Server answers" control. */
const fakeServer = (c) => async (values, { signal }) => {
  const t = T[c.lang];
  await new Promise((ok, no) => { const id = setTimeout(ok, 1100); signal.addEventListener('abort', () => { clearTimeout(id); no(new DOMException('aborted', 'AbortError')); }); });
  if (c.answer === 'field') return { errors: { email: t.taken } };
  if (c.answer === 'top') return { ok: false, message: t.full };
  if (c.answer === 'down') throw new Error(t.down);
  return { id: 'BK-2048', name: values.name };
};

/* A tiny schema in the Standard Schema shape, so the demo needs no Zod download (the code shows Zod). */
const demoSchema = (c) => ({
  '~standard': {
    validate: (v) => (v.bike === 'cb500x' && v.days > 14
      ? { issues: [{ path: ['days'], message: c.lang === 'th' ? 'CB500X จองได้ไม่เกิน 14 วัน' : 'The CB500X can be booked for 14 days at most.' }] }
      : { value: { ...v, name: v.name.trim() } }),
  },
});

const answerCode = {
  ok: "return api.book(values)                        // anything → onSuccess",
  field: "return { errors: { email: 'Already booked' } }   // shown under the email field",
  top: "return { ok: false, message: 'Fully booked' }   // shown in the box at the top",
  down: "throw new Error('Could not reach the server')   // shown at the top; the button shakes",
};

export const formPage = {
  title: 'Form: check & send',
  lead: 'Wire a <code>&lt;form&gt;</code> you wrote in plain HTML. <code>form()</code> checks every field (the HTML attributes you already use, your own checks, or a Zod / Valibot schema), puts each message <b>under its field</b>, makes the button busy and <b>sends only once</b> however often people press it. Without JS the same form still works: the browser checks it and posts it the normal way.',
  examples: [
    {
      title: 'A booking form',
      desc: 'Press "Book now" with empty fields, then fix them: a message goes away as soon as its field is right. Pick what the pretend server answers.',
      stage: { height: 520, center: true },
      controls: [
        { type: 'seg', key: 'answer', label: 'Server answers', options: [['ok', 'OK'], ['field', 'Field error'], ['top', 'Form error'], ['down', 'Fails']], value: 'ok' },
        { type: 'seg', key: 'when', label: 'Show a message', options: [['blur', 'After leaving a field'], ['input', 'While typing'], ['submit', 'On send']], value: 'blur' },
        { type: 'switch', key: 'schema', label: 'Schema (CB500X: 14 days max)', value: true },
        { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
      ],
      html: (c) => formHtml(c),
      mount: (stage, c) => {
        const t = T[c.lang];
        const f = C.form(stage.querySelector('form'), {
          schema: c.schema ? demoSchema(c) : undefined,
          validateOn: c.when,
          submit: fakeServer(c),
          onSuccess: (r) => O.toast(t.done(r.name), { tone: 'good' }),
          reset: true,
          words: c.lang === 'th' ? th.form : undefined,   // the page itself stays English; this demo speaks Thai
        });
        return () => f.destroy();
      },
      code: (c) => [
        { label: 'JS', lang: 'js', code: `import { form } from '@gecko-ui-kit/components'${c.schema ? "\nimport { z } from 'zod'" : ''}
${c.schema ? `
const Booking = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  phone: z.string().regex(/^0\\d{9}$/),
  days: z.number().int().min(1).max(30),
  bike: z.enum(['scoot', 'cb500x']),
  licence: z.literal(true),
}).refine((b) => b.bike !== 'cb500x' || b.days <= 14, { path: ['days'], message: 'The CB500X can be booked for 14 days at most.' })
` : ''}
form('#book', {${c.schema ? '\n  schema: Booking,                               // checked after the HTML attributes' : ''}${c.when !== 'blur' ? `\n  validateOn: '${c.when}',` : ''}
  submit: async (values, { signal }) => {
    ${answerCode[c.answer]}
  },
  onSuccess: (booking) => toast(\`Booked for \${booking.name}!\`),
  reset: true,${c.lang === 'th' ? "\n  // Thai messages come from setLocale('th', th) (components/locales/th.js)" : ''}
})` },
        { label: 'HTML', lang: 'html', code: formHtml(c).replace(/<option/g, '\n    <option').replace(/<\/select>/, '\n  </select>').replace(/ class="fm-demo(__row|__go)?"/g, '').replace('<form action', '<form id="book" action') },
        { label: 'React', lang: 'jsx', code: `import { Form } from '@gecko-ui-kit/react'

<Form action="/api/bookings" method="post"${c.schema ? ' schema={Booking}' : ''}${c.when !== 'blur' ? ` validateOn="${c.when}"` : ''}
  submit={(values, { signal }) => bookAction(values)}   // a Next.js server action works here
  onSuccess={(b) => toast(\`Booked for \${b.name}!\`)} reset>
  <label className="gk-field"><span>Full name</span><input className="gk-input" name="name" required minLength={2} /></label>
  …
  <button className="gk-btn gk-btn--primary">Book now</button>
</Form>` },
        { label: 'Vue', lang: 'html', code: `<script setup>
import { Form } from '@gecko-ui-kit/vue'
</script>

<Form action="/api/bookings" method="post"${c.schema ? ' :schema="Booking"' : ''}${c.when !== 'blur' ? ` validate-on="${c.when}"` : ''}
  :submit="(values) => $fetch('/api/bookings', { method: 'POST', body: values })"
  @success="(b) => toast(\`Booked for \${b.name}!\`)" reset>
  <label class="gk-field"><span>Full name</span><input class="gk-input" name="name" required minlength="2"></label>
  …
  <button class="gk-btn gk-btn--primary">Book now</button>
</Form>` },
      ],
    },
    {
      title: 'The same rules on the server',
      body: `<p>People can turn JS off or post to your address straight away, so check again on the server. <code>checkValues()</code> runs the same schema and checks and answers in the shape <code>form()</code> shows.</p>
${codeBlock(`// Astro: src/pages/api/bookings.ts (or a Next.js server action, a Nuxt server route…)
import { checkValues } from '@gecko-ui-kit/components'

export async function POST({ request }) {
  const values = Object.fromEntries(await request.formData())
  values.days = Number(values.days); values.licence = values.licence === 'on'
  const { ok, value, errors } = await checkValues(values, { schema: Booking })
  if (!ok) return Response.json({ errors }, { status: 422 })      // form() puts them under the fields
  return Response.json(await db.bookings.create(value))
}`)}
<p>With <code>submit: 'fetch'</code> the form posts itself to its <code>action</code> and shows that answer, no function needed. <code>csrf: { name: '_csrf', value: token }</code> adds the token as a hidden field (so the plain post has it too) and as an <code>X-CSRF-Token</code> header.</p>`,
    },
  ],
  api: [
    ['form(el, { schema, checks, submit, onSuccess, onError, onInvalid, csrf, parse, reset, validateOn, words })', 'Wires the form. Checks run in order: HTML attributes (<code>required</code>, <code>type="email"</code>, <code>minlength</code>, <code>min</code>/<code>max</code>, <code>pattern</code>…), <code>checks</code>, then <code>schema</code>. The first message per field shows.'],
    ['schema', 'Anything with Standard Schema (Zod 3.24+, Valibot, ArkType), an older Zod schema, or <code>(values) → { field: message }</code>. A path like <code>[\'rider\', \'phone\']</code> matches <code>name="rider.phone"</code>.'],
    ['submit(values, { signal, formData, form, submitter })', 'Return anything for success; <code>{ errors, message }</code> to show the server\'s errors; throw an Error (<code>error.field</code> marks a field). <code>\'fetch\'</code> posts to the action. Left out: the browser posts the form once it checks out.'],
    ['values', 'One key per <code>name</code>: a lone checkbox → true/false, several with one name → a list, number → a number, files → File. <code>parse(formData)</code> to build them yourself.'],
    ['handle', '<code>values()</code> · <code>validate()</code> · <code>setErrors(map, message)</code> · <code>clear()</code> · <code>submit()</code> · <code>set(options)</code> · <code>busy</code> · <code>destroy()</code>'],
    ['checkValues(values, { schema, checks })', 'The same checks anywhere (a server): <code>{ ok, value, errors }</code>.'],
    ['words', 'required, choose, check, email, url, number, minLength(n), maxLength(n), min(n), max(n), step, pattern, invalid(n), failed, offline. Thai, Chinese and Russian come with <code>setLocale()</code>.'],
  ],
  notes: '<p>Each message is linked to its field with <code>aria-describedby</code> and the field gets <code>aria-invalid</code>, so a screen reader reads the reason with the field. On a failed send the first wrong field gets focus and the box at the top (<code>role="alert"</code>) says how many to check. The busy form has <code>aria-busy</code>; the button keeps its size while the spinner turns, and with reduced motion nothing slides or shakes.</p>',
};
