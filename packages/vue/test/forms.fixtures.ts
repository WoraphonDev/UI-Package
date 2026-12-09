import { ref } from 'vue';
import { useValidation } from '@gecko-ui-kit/vue';
import type { Fixture, Tools } from './fixture';

const last = (t: Tools) => t.logged[t.logged.length - 1];
/** The Date number dateRange uses for a 'YYYY-MM-DD' day (days since 1970). */
const dayN = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const tinyPng = () => new Promise<File>((res) => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 4;
  const x = c.getContext('2d')!; x.fillStyle = '#5b4cf0'; x.fillRect(0, 0, 4, 4);
  c.toBlob((b) => res(new File([b!], 'bike.png', { type: 'image/png' })), 'image/png');
});
const DOT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#5b4cf0"/></svg>');
const TEAM = [{ value: 'ploy', label: 'Ploy', person: true }, { value: 'tom', label: 'Tom', person: true }, { value: 'nok', label: 'Nok', person: true }];
const BIKES = [
  { value: 'scoot', title: 'Scooter 125', desc: 'Easy in town', price: '฿350 / day', icon: 'moto' },
  { value: 'big', title: 'Scooter 160', desc: 'For two', price: '฿550 / day', badge: 'Popular' },
  { value: 'city', title: 'City bike', desc: 'Basket and lock', price: '฿100 / day', disabled: true },
];
const PLANS = [
  { id: 'free', name: 'Free', price: { month: 0, year: 0 }, features: ['1 bike'], action: 'Start' },
  { id: 'shop', name: 'Shop', price: { month: 390, year: 290 }, featured: true, tag: 'Popular', features: ['20 bikes'], action: 'Choose Shop' },
];
const SIG = { v: 1, ratio: 0.33, strokes: [[[100, 150, 3, 0], [300, 120, 3, 40], [500, 180, 3, 80], [700, 140, 3, 120]]] as [number, number, number, number][][] };

const setField = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => { el.value = v; el.setSelectionRange(v.length, v.length); el.dispatchEvent(new Event('input', { bubbles: true })); };

const bookingSchema = { '~standard': { validate: (v: any) => (Number(v.days) > 14 ? { issues: [{ path: ['days'], message: '14 days at most' }] } : { value: v }) } };

export default [
  {
    name: 'Form · checks, server errors, one send',
    template: `<Form action="/api/bookings" method="post" class="fx-form" :schema="schema" :submit="send" @success="(r) => log('done', r.id)">
      <label class="gk-field"><span>Name</span><input class="gk-input" name="name" required minlength="2"></label>
      <label class="gk-field"><span>Email</span><input class="gk-input" name="email" type="email" required></label>
      <label class="gk-field"><span>Days</span><input class="gk-input" name="days" type="number" min="1" max="30" value="3"></label>
      <button class="gk-btn gk-btn--primary">Book</button>
    </Form>`,
    setup: (t: { log: Tools['log'] }) => {
      let n = 0;
      return { schema: bookingSchema, send: async (v: any) => { n += 1; t.log('send', v.name, v.days); await new Promise((r) => setTimeout(r, 120)); return n === 1 ? { errors: { email: 'Already booked' } } : { id: 'BK-1' }; } };
    },
    async check(root, t) {
      const form = t.$<HTMLFormElement>('form.fx-form');
      if (!form || !form.classList.contains('gk-form')) return 'form() did not wire the <form>';
      const go = t.$<HTMLButtonElement>('form.fx-form button')!;
      await t.click(go); await t.sleep(80);
      if (t.$$('.gk-field__err').length !== 2 || t.logged.some((x) => x[0] === 'send')) return 'an empty form was sent or messages missing';
      await t.type('[name="name"]', 'Pim'); await t.type('[name="email"]', 'pim@example.com');
      const days = t.$<HTMLInputElement>('[name="days"]')!; days.value = '20'; days.dispatchEvent(new Event('input', { bubbles: true }));
      await t.click(go); await t.sleep(80);
      if (t.$('[id$="days-err"]')?.textContent !== '14 days at most') return 'schema message missing';
      days.value = '5'; days.dispatchEvent(new Event('input', { bubbles: true })); await t.sleep(40);
      go.click(); go.click(); go.click(); await t.sleep(400);
      if (t.logged.filter((x) => x[0] === 'send').length !== 1) return 'three presses sent more than once';
      if (t.$('[id$="email-err"]')?.textContent !== 'Already booked') return 'the server error is not under the email field';
      await t.click(go); await t.sleep(400);
      if (last(t)?.[0] !== 'done' || last(t)?.[1] !== 'BK-1') return '@success not called';
    },
  },
  /* ---------------- Rating ---------------- */
  {
    name: 'Rating · v-model',
    template: `<Rating ref="r" v-model="score" :max="5" :read-only="ro" :labels="['Bad', 'Poor', 'Okay', 'Good', 'Great']" show-value class="mine" @change="(v) => log('change', v)" /><b id="out">{{ score }}</b>`,
    setup: () => ({ score: ref(2), ro: ref(false), r: ref<any>(null) }),
    async check(root, t) {
      const rt = t.$('.gk-rt');
      if (!rt || !t.$('[data-gecko="Rating"] > div.mine')) return 'not mounted / class not on the element';
      if (t.$$('.gk-rt__stars > .gk-rt__s').length !== 5 || !t.$('.gk-rt__word')) return 'markup differs from rating()';
      const btn = t.$$<HTMLElement>('.gk-rt button, .gk-rt [role="radio"]')[3];
      if (btn) { await t.click(btn); await t.tick(); if (t.$('#out')!.textContent !== '4') return 'v-model after click: ' + t.$('#out')!.textContent; }
      t.state.score.value = 1; await t.tick();
      if (t.$('.gk-rt') !== rt) return 'remounted on a value change';
      if (t.state.r.value?.value !== 1) return 'handle value: ' + t.state.r.value?.value;
      if (!(t.state.r.value?.el instanceof HTMLElement)) return 'handle .el';
      if (t.logged.some((l) => l[1] === 1)) return 'change fired for a v-model change';
      t.state.r.value.set(3); await t.tick();
      if (last(t)?.[1] !== 3 || t.$('#out')!.textContent !== '3') return 'ref.set() did not call @change / v-model with 3';
      t.state.ro.value = true; await t.tick();
      if (t.$('.gk-rt') !== rt) return 'remounted on read-only';
    },
  },
  {
    name: 'Rating · read-only, no v-model',
    template: `<Rating :default-value="4.3" read-only />`,
    check(root, t) { if (!t.$('.gk-rt')) return 'not mounted'; },
  },

  /* ---------------- MultiSelect ---------------- */
  {
    name: 'MultiSelect · v-model',
    template: `<MultiSelect v-model="ids" :options="team" placeholder="Assign to…" @change="(v) => log(v)" /><output class="fx">{{ ids.join(',') }}</output>`,
    setup: () => ({ ids: ref(['ploy']), team: TEAM }),
    async check(root, t) {
      const ms = t.$('.gk-ms');
      if (!ms || !t.$('.gk-ms .gk-ms__field .gk-ms__input[role="combobox"]') || !t.$('.gk-ms .gk-ms__list[role="listbox"]')) return 'markup differs from multiSelect()';
      if (t.$$('.gk-ms__chip').length !== 1) return 'value not shown as one chip';
      const input = t.$('.gk-ms__input')!;
      input.focus();
      await t.key(input, 'ArrowDown'); await t.key(input, 'ArrowDown'); await t.key(input, 'Enter'); await t.sleep(120);
      if (!t.logged.length || (t.logged[0][0] as string[]).length !== 2) return 'Enter did not add a pick: ' + JSON.stringify(t.logged);
      await t.tick();
      if (t.$('output.fx')!.textContent !== (t.logged[0][0] as string[]).join(',')) return 'v-model not updated';
      t.state.ids.value = ['nok']; await t.sleep(500);
      if (t.$('.gk-ms') !== ms) return 'remounted on a value change';
      const chips = t.$$('.gk-ms__chip:not(.gk-is-gone)');
      if (chips.length !== 1 || chips[0].dataset.v !== 'nok') return 'value change not applied in place';
      if (t.logged.length !== 1) return 'a v-model change called @change';
    },
  },
  {
    name: 'MultiSelect · default-value, ref',
    template: `<MultiSelect ref="r" :options="['Design', 'Bug', 'Docs']" :default-value="['Design', 'Bug']" :max="2" />`,
    setup: () => ({ r: ref<any>(null) }),
    async check(root, t) {
      if (t.$$('.gk-ms__chip').length !== 2 || !t.$('.gk-ms.gk-is-full')) return 'default-value / max not applied';
      t.state.r.value.clear(); await t.sleep(600);
      if (t.$$('.gk-ms__chip:not(.gk-is-gone)').length) return 'ref.clear() did not clear';
    },
  },

  /* ---------------- Combobox / TagsInput ---------------- */
  {
    name: 'Combobox · v-model',
    template: `<Combobox v-model="country" label="Country" :options="[{ value: 'th', label: 'Thailand' }, { value: 'jp', label: 'Japan' }, { value: 'vn', label: 'Vietnam' }]" @change="(v) => log(v)" /><output class="fx">{{ String(country) }}</output>`,
    setup: () => ({ country: ref<string | null>('th') }),
    async check(root, t) {
      const cb = t.$('.gk-cb'), input = t.$<HTMLInputElement>('.gk-cb__input[role="combobox"]');
      if (!cb || !input || !t.$('.gk-cb__label')) return 'markup differs from combobox()';
      if (input.value !== 'Thailand') return 'value not shown: ' + input.value;
      input.focus(); input.value = '';
      await t.type(input, 'Viet'); await t.sleep(250);
      await t.key(input, 'ArrowDown'); await t.key(input, 'Enter'); await t.sleep(200);
      if (last(t)?.[0] !== 'vn') return 'typing + Enter did not pick Vietnam: ' + JSON.stringify(t.logged);
      if (t.$('output.fx')!.textContent !== 'vn') return 'v-model not updated';
      t.state.country.value = 'jp'; await t.sleep(150);
      if (t.$('.gk-cb') !== cb) return 'remounted on a value change';
      if (input.value !== 'Japan') return 'value change not applied: ' + input.value;
    },
  },
  {
    name: 'TagsInput · v-model',
    template: `<TagsInput v-model="tags" :suggestions="['design', 'mobile', 'bug']" :max="4" @change="(v) => log(v)" /><output class="fx">{{ tags.join(',') }}</output>`,
    setup: () => ({ tags: ref(['design']) }),
    async check(root, t) {
      const ti = t.$('.gk-ti'), input = t.$<HTMLInputElement>('.gk-ti__input');
      if (!ti || !input || t.$$('.gk-ti__tag').length !== 1 || !t.$('.gk-ti__count')) return 'markup differs from tagsInput()';
      await t.type(input, 'helmet,'); await t.sleep(150);
      if (JSON.stringify(last(t)?.[0]) !== '["design","helmet"]') return 'comma did not add a tag: ' + JSON.stringify(t.logged);
      if (t.$$('.gk-ti__tag:not(.gk-is-gone)').length !== 2 || t.$('output.fx')!.textContent !== 'design,helmet') return 'tag not drawn / v-model not updated';
      t.state.tags.value = ['bug', 'mobile']; await t.sleep(100);
      if (t.$('.gk-ti') !== ti) return 'remounted on a value change';
      if (t.$$('.gk-ti__tag .gk-ti__text').map((x) => x.textContent).join() !== 'bug,mobile') return 'value change not applied in place';
      if (t.logged.length !== 1) return 'a v-model change called @change';
    },
  },

  /* ---------------- numbers ---------------- */
  {
    name: 'RangeSlider · v-model',
    template: `<RangeSlider v-model="price" :min="0" :max="1000" :step="50" label="Price per day" @change="(v) => log(v)" /><output class="fx">{{ price.join('-') }}</output>`,
    setup: () => ({ price: ref([200, 800]) }),
    async check(root, t) {
      const thumbs = t.$$('.gk-rs__thumb[role="slider"]');
      if (thumbs.length !== 2) return 'markup differs from rangeSlider()';
      await t.key(thumbs[1], 'ArrowRight'); await t.sleep(120);
      if (t.$('output.fx')!.textContent !== '200-850') return 'ArrowRight did not move the high thumb: ' + t.$('output.fx')!.textContent;
      t.state.price.value = [0, 300]; await t.sleep(600);
      if (t.$$('.gk-rs__thumb')[1] !== thumbs[1]) return 'remounted on a value change';
      if (thumbs[1].getAttribute('aria-valuenow') !== '300') return 'value change not applied: ' + thumbs[1].getAttribute('aria-valuenow');
      if (t.logged.length !== 1) return 'a v-model change called @change';
    },
  },
  {
    name: 'Stepper · v-model, min/max',
    template: `<Stepper v-model="days" :min="1" :max="max" :unit="(n) => (n === 1 ? 'day' : 'days')" @change="(v) => log(v)" /><output class="fx">{{ days }}</output>`,
    setup: () => ({ days: ref(2), max: ref(10) }),
    async check(root, t) {
      const val = t.$('.gk-st .gk-st__val[role="spinbutton"]');
      if (!val || t.$$('.gk-st__btn').length !== 2) return 'markup differs from stepper()';
      await t.click(t.$$('.gk-st__btn')[1]); await t.sleep(80);
      if (t.$('output.fx')!.textContent !== '3' || last(t)?.[0] !== 3) return '+ did not step up';
      t.state.days.value = 7; await t.sleep(80);
      if (t.$('.gk-st__val') !== val || val.getAttribute('aria-valuenow') !== '7') return 'value change not applied in place';
      if (t.logged.length !== 1) return 'a v-model change called @change';
      t.state.max.value = 3; await t.sleep(80);
      if (t.$('.gk-st__val') !== val) return 'remounted on a max change';
      if (val.getAttribute('aria-valuenow') !== '3' || t.$('output.fx')!.textContent !== '3') return 'max change did not pull the value in';
    },
  },

  /* ---------------- choices ---------------- */
  {
    name: 'RadioCards · v-model',
    template: `<RadioCards v-model="bike" label="Choose a bike" :options="bikes" @change="(v, o) => log(v, o.title)" /><output class="fx">{{ bike }}</output>`,
    setup: () => ({ bike: ref('scoot'), bikes: BIKES }),
    async check(root, t) {
      const fs = t.$('fieldset.gk-rcards[role="radiogroup"]');
      const inputs = t.$$<HTMLInputElement>('.gk-rcard input[type="radio"]');
      if (!fs || inputs.length !== 3 || !t.$('legend.gk-rcards__legend') || !t.$('.gk-rcard__badge')) return 'markup differs from radioCards()';
      if (!inputs[0].checked || !inputs[2].disabled) return 'value / disabled not applied';
      await t.click(inputs[1]); await t.tick();
      if (last(t)?.[0] !== 'big' || last(t)?.[1] !== 'Scooter 160' || t.$('output.fx')!.textContent !== 'big') return 'click did not call @change(value, option) / v-model';
      await t.click(inputs[0]); await t.tick();
      const n = t.logged.length;
      t.state.bike.value = 'big'; await t.sleep(60);
      if (t.$('fieldset.gk-rcards') !== fs || !inputs[1].checked) return 'value change not applied in place';
      if (t.logged.length !== n) return 'a v-model change called @change';
    },
  },
  {
    name: 'PricingToggle · v-model',
    template: `<PricingToggle v-model="period" :plans="plans" @change="(p) => log('period', p)" @select="(plan, p) => log('select', plan.id, p)"
      :format="{ style: 'currency', currency: 'THB', maximumFractionDigits: 0 }" locale="th-TH" /><output class="fx">{{ period }}</output>`,
    setup: () => ({ period: ref('month'), plans: PLANS }),
    async check(root, t) {
      const sw = t.$('.gk-pricing .gk-pricing__switch');
      if (!sw || t.$$('.gk-pricing__plan').length !== 2 || !t.$('.gk-pricing__plan.gk-is-featured .gk-pricing__tag')) return 'markup differs from pricingToggle()';
      await t.click('.gk-pricing__switch [data-v="year"]'); await t.tick();
      if (t.$('output.fx')!.textContent !== 'year') return 'switch did not change the period';
      await t.click('.gk-pricing__go[data-plan="1"]');
      if (JSON.stringify(last(t)) !== '["select","shop","year"]') return '@select(plan, period) wrong: ' + JSON.stringify(last(t));
      const n = t.logged.length;
      t.state.period.value = 'month'; await t.sleep(80);
      if (t.$('.gk-pricing__switch') !== sw || sw.querySelector('[aria-pressed="true"]')?.getAttribute('data-v') !== 'month') return 'value change not applied in place';
      if (t.logged.length !== n) return 'a v-model change called @change';
    },
  },

  /* ---------------- dates and times ---------------- */
  {
    name: 'DateRange · v-model',
    template: `<DateRange v-model="dates" min="2026-12-01" max="2027-01-31" :disabled="['2026-12-24']" @change="(x) => log(x)" /><output class="fx">{{ dates.start }}/{{ dates.end }}</output>`,
    setup: () => ({ dates: ref<any>({ start: '2026-12-04', end: '2026-12-07' }) }),
    async check(root, t) {
      const cal = t.$('[data-gecko="DateRange"] > *');
      if (!cal || !t.$('.gk-rp__d')) return 'markup differs from dateRange()';
      const day = (s: string) => t.$<HTMLButtonElement>(`.gk-rp__d[data-n="${dayN(s)}"]`);
      if (!day('2026-12-04')?.className.includes('is-')) return 'value not painted';
      await t.click(day('2026-12-10')); await t.tick();
      if ((last(t)?.[0] as any)?.start !== '2026-12-10' || (last(t)?.[0] as any)?.end !== null) return 'first click did not start a range';
      await t.click(day('2026-12-12')); await t.tick();
      if (t.$('output.fx')!.textContent !== '2026-12-10/2026-12-12' || (last(t)?.[0] as any)?.count !== 3) return 'second click did not end the range';
      const n = t.logged.length;
      t.state.dates.value = { start: '2026-12-29', end: '2026-12-31' }; await t.sleep(150);
      if (t.$('[data-gecko="DateRange"] > *') !== cal) return 'remounted on a value change';
      if (!day('2026-12-30')?.className.includes('is-')) return 'value change not painted';
      if (t.logged.length !== n) return 'a v-model change called @change';
    },
  },
  {
    name: 'DateRange · single, default-value',
    template: `<DateRange mode="single" default-value="2027-02-14" @change="(v) => log(v.start)" />`,
    async check(root, t) {
      await t.click(t.$(`.gk-rp__d[data-n="${dayN('2027-02-20')}"]`)); await t.sleep(60);
      if (last(t)?.[0] !== '2027-02-20') return 'single pick did not call @change';
    },
  },
  {
    name: 'TimePicker · slots, v-model',
    template: `<TimePicker v-model="time" look="slots" min="09:00" max="13:00" :disabled="taken" @change="(v) => log(v)" /><output class="fx">{{ String(time) }}</output>`,
    setup: () => ({ time: ref<string | null>('10:00'), taken: ref(['12:00']) }),
    async check(root, t) {
      const tp = t.$('.gk-tp.gk-tp--slots');
      const slot = (s: string) => { const [hh, mm] = s.split(':').map(Number); return t.$<HTMLButtonElement>(`.gk-tp__slot[data-t="${hh * 60 + mm}"]`)!; };
      if (!tp || !slot('09:00')) return 'markup differs from timePicker()';
      if (slot('10:00').getAttribute('aria-pressed') !== 'true' || !slot('12:00').disabled) return 'value / disabled not applied';
      await t.click(slot('09:30')); await t.tick();
      if (last(t)?.[0] !== '09:30' || t.$('output.fx')!.textContent !== '09:30') return 'click did not pick 09:30';
      const n = t.logged.length;
      t.state.time.value = '11:00'; await t.sleep(80);
      if (t.$('.gk-tp') !== tp || slot('11:00').getAttribute('aria-pressed') !== 'true') return 'value change not applied in place';
      if (t.logged.length !== n) return 'a v-model change called @change';
      t.state.taken.value = ['12:00', '12:30']; await t.sleep(80);
      if (t.$('.gk-tp') !== tp || !slot('12:30').disabled) return 'disabled change not applied in place';
    },
  },
  {
    name: 'TimePicker · wheel',
    template: `<TimePicker default-value="14:30" />`,
    check: (root, t) => (t.$$('.gk-tp.gk-tp--wheel .gk-tp__col[role="spinbutton"]').length === 2 ? '' : 'markup differs from timePicker() wheel'),
  },

  /* ---------------- email, sign-in, passwords ---------------- */
  {
    name: 'SubscribeForm',
    template: `<SubscribeForm icon="mail" :words="{ button: 'Join' }" @submit="join" />`,
    setup: ({ log }) => ({ join: (email: string) => { log(email); return new Promise((ok) => setTimeout(() => ok('Welcome!'), 50)); } }),
    async check(root, t) {
      const form = t.$<HTMLFormElement>('form.gk-subscribe'), input = t.$<HTMLInputElement>('.gk-subscribe__input');
      if (!form || !input || !t.$('.gk-subscribe__ic') || t.$('.gk-subscribe__go-text')!.textContent !== 'Join') return 'markup differs from subscribeForm()';
      await t.type(input, 'ploy@'); form.requestSubmit(); await t.sleep(80);
      const state = () => form.dataset.state as string;
      if (state() !== 'bad' || t.logged.length) return 'a bad email was sent';
      await t.type(input, 'example.com'); form.requestSubmit(); await t.sleep(300);
      if (last(t)?.[0] !== 'ploy@example.com') return '@submit not called with the email';
      if (state() !== 'done') return 'did not show the thanks: ' + state();
    },
  },
  {
    name: 'AuthForm · v-model:mode',
    template: `<AuthForm v-model:mode="mode" @mode-change="(m) => log('mode', m)" :fields="{ confirm: true }" @submit="(v) => { log('submit', v.email); return 'Signed in.'; }" /><output class="fx">{{ mode }}</output>`,
    setup: () => ({ mode: ref('in') }),
    async check(root, t) {
      const form = t.$<HTMLFormElement>('form.gk-auth');
      if (!form || !t.$('.gk-auth__switch.gk-seg') || !t.$('.gk-auth [name="email"]') || !t.$('.gk-auth .gk-pwm__eye')) return 'markup differs from authForm()';
      await t.click('.gk-auth__switch [data-v="up"]'); await t.tick();
      const mode = () => form.dataset.mode as string;
      if (last(t)?.[1] !== 'up' || mode() !== 'up' || t.$('output.fx')!.textContent !== 'up') return 'switch did not change the mode';
      t.state.mode.value = 'in'; await t.sleep(80);
      if (t.$('form.gk-auth') !== form || mode() !== 'in') return 'mode change not applied in place';
      form.requestSubmit(); await t.sleep(80);
      if (!t.$('.gk-auth .gk-field.gk-is-bad') || t.logged.some((x) => x[0] === 'submit')) return 'an empty form was sent';
      await t.type('.gk-auth [name="email"]', 'nok@example.com'); await t.type('.gk-auth [name="password"]', 'kettle-2024');
      form.requestSubmit(); await t.sleep(120);
      if (!t.logged.some((x) => x[0] === 'submit' && x[1] === 'nok@example.com')) return '@submit not called';
    },
  },
  {
    name: 'PasswordToggle · v-model',
    template: `<PasswordToggle ref="r" v-model="pw" name="password" autocomplete="current-password" class="wide" @toggle="(s) => log(s)" /><output class="fx">{{ pw }}</output>`,
    setup: () => ({ pw: ref('kettle-2024'), r: ref<any>(null) }),
    async check(root, t) {
      const input = t.$<HTMLInputElement>('.gk-pwm__wrap > input.gk-input.wide[name="password"][autocomplete="current-password"]'), eye = t.$('.gk-pwm__wrap > button.gk-pwm__eye');
      if (!input || !eye || !eye.querySelector('.gk-pwm__slash')) return 'markup differs from passwordToggle()';
      if (input.value !== 'kettle-2024') return 'v-model not in the field';
      if (input.type !== 'password' || !input.id || eye.getAttribute('aria-controls') !== input.id) return 'should start hidden and point at the input';
      await t.click(eye); await t.tick();
      if ((input.type as string) !== 'text' || last(t)?.[0] !== true || !eye.classList.contains('gk-is-on') || eye.getAttribute('aria-label') !== 'Hide password') return 'click did not show the letters';
      if (t.$('.gk-pwm__wrap > input') !== input) return 'input replaced';
      await t.type(input, '!'); await t.tick();
      if (t.$('output.fx')!.textContent !== 'kettle-2024!') return 'typing did not update v-model';
      t.state.pw.value = ''; await t.tick();
      if ((input.value as string) !== '') return 'a v-model change did not reach the field';
      if (t.state.r.value?.input !== input) return 'ref.input';
    },
  },
  {
    name: 'PasswordToggle · default-shown',
    template: `<PasswordToggle default-value="secret" default-shown :words="{ hide: 'Hide it' }" />`,
    async check(root, t) {
      const input = t.$<HTMLInputElement>('.gk-pwm__wrap > input')!, eye = t.$('.gk-pwm__eye')!;
      if (input.type !== 'text' || input.value !== 'secret' || eye.getAttribute('aria-label') !== 'Hide it') return 'default-value / default-shown / words';
      await t.click(eye); await t.tick();
      if ((input.type as string) !== 'password' || input.value !== 'secret') return 'does not toggle on its own';
    },
  },
  {
    name: 'PasswordMeter · v-model',
    template: `<div class="gk-field"><label for="fx-pw">New password</label>
      <PasswordMeter ref="r" id="fx-pw" v-model="pw" reveal :min="10" placeholder="At least 10 characters" @change="(s) => log(s.level, s.valid)" /></div>`,
    setup: () => ({ pw: ref(''), r: ref<any>(null) }),
    async check(root, t) {
      const input = t.$<HTMLInputElement>('#fx-pw');
      if (!input || input.placeholder !== 'At least 10 characters' || !t.$('.gk-pwm[data-level="empty"]') || t.$$('.gk-pwm__rule').length !== 4 || !t.$('.gk-pwm__wrap > .gk-pwm__eye')) return 'markup differs from passwordMeter()';
      await t.type(input, 'Blue-kettle-42'); await t.sleep(120);
      if (last(t)?.[0] !== 'strong' || last(t)?.[1] !== true) return 'typing did not reach strong: ' + JSON.stringify(t.logged);
      if (t.state.pw.value !== 'Blue-kettle-42') return 'v-model not updated: ' + t.state.pw.value;
      if (t.state.r.value?.level !== 'strong') return 'ref.level wrong: ' + t.state.r.value?.level;
      t.state.pw.value = ''; await t.sleep(80);
      if (input.value !== '' || !t.$('.gk-pwm[data-level="empty"]')) return 'clearing the value did not reset the meter';
    },
  },

  /* ---------------- signature, uploads ---------------- */
  {
    name: 'SignaturePad',
    template: `<SignaturePad ref="r" :read-only="ro" :words="{ hint: 'Sign here' }" style="max-width: 420px" @change="(empty) => log('empty', empty)" />`,
    setup: () => ({ ro: ref(false), r: ref<any>(null) }),
    async check(root, t) {
      if (!t.$('.gk-sig canvas.gk-sig__pad') || !t.$('.gk-sig .gk-sig__guide') || t.$$('.gk-sig .gk-sig__tool').length !== 2) return 'markup differs from signaturePad()';
      if (!t.$<HTMLElement>('[data-gecko="SignaturePad"] > *')?.style.maxWidth) return 'style not on the element';
      t.state.r.value.fromJSON(SIG); await t.sleep(60);
      if (JSON.stringify(last(t)) !== '["empty",false]' || !t.$('.gk-sig.gk-is-signed')) return 'fromJSON did not sign it';
      if (t.state.r.value.isEmpty !== false) return 'ref.isEmpty';
      t.state.ro.value = true; await t.sleep(60);
      if (!t.$('.gk-sig.gk-is-readonly')) return 'read-only not applied';
      if (!t.$('.gk-sig.gk-is-signed')) return 'the signature was lost when read-only changed';
    },
  },
  {
    name: 'PhotoUpload · v-model',
    template: `<div style="padding: 8px"><PhotoUpload ref="r" v-model="photos" :max="4" :upload="upload" @change="(items) => log('items', items.length)" /></div>`,
    setup: () => ({
      photos: ref<any[]>([{ url: DOT, name: 'front.svg' }]), r: ref<any>(null),
      upload: (file: File, { progress }: { progress: (f: number) => void }) => new Promise((ok) => { progress(0.5); setTimeout(() => ok({ url: DOT, name: file.name }), 60); }),
    }),
    async check(root, t) {
      const pu = t.$('.gk-pu');
      if (!pu || !t.$('.gk-pu__grid .gk-pu__add') || t.$$('.gk-pu__tile').length !== 1) return 'markup differs from photoUpload() / value not shown';
      t.state.photos.value = [{ url: DOT, name: 'a.svg' }, { url: DOT, name: 'b.svg' }]; await t.sleep(80);
      if (t.$('.gk-pu') !== pu || t.$$('.gk-pu__tile').length !== 2) return 'value change not applied in place';
      const file = await tinyPng();
      const input = t.$<HTMLInputElement>('.gk-pu__input')!;
      const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change'));
      await t.sleep(400);
      if (t.$('.gk-pu') !== pu || t.$$('.gk-pu__tile').length !== 3) return 'adding a file did not add a tile';
      if (!t.logged.some((x) => x[0] === 'items' && x[1] === 3)) return '@change not called with 3 items';
      if (t.state.photos.value.length !== 3 || t.state.photos.value[2]?.name !== 'bike.png') return 'v-model did not get the upload result: ' + JSON.stringify(t.state.photos.value);
    },
  },
  {
    name: 'FileDrop',
    template: `<FileDrop ref="r" accept=".pdf,.txt,image/*" :max-size="1024 * 1024" compact :upload="upload" @change="(fs) => log(fs.map((f) => f.status).join())" />`,
    setup: () => ({ r: ref<any>(null), upload: (file: File, { progress }: { progress: (f: number) => void }) => new Promise((ok) => { progress(1); setTimeout(() => ok({ id: file.name }), 40); }) }),
    async check(root, t) {
      if (!t.$('button.gk-fd__zone')) return 'markup differs from fileDrop()';
      t.state.r.value.add([new File(['receipt'], 'receipt.txt', { type: 'text/plain' }), new File(['x'], 'virus.exe', { type: 'application/x-msdownload' })]);
      await t.sleep(500);
      if (t.$$('.gk-fd__row').length !== 2) return 'rows not added';
      if (!t.logged.some((x) => String(x[0]).startsWith('done,error'))) return 'upload / reject not reported: ' + JSON.stringify(t.logged);
    },
  },

  /* ---------------- wizard ---------------- */
  {
    name: 'Wizard · step slots',
    template: `<div style="padding: 8px">
      <Wizard ref="r" :steps="steps" :words="{ finish: 'Book' }" @step="(i) => log('step', i)" @finish="(values) => { log('finish', values); return true; }">
        <template #who><div class="gk-field"><label for="fx-wz-name">Name</label><input class="gk-input fx-wz-name" id="fx-wz-name" name="rider" required /></div></template>
        <template #days><p class="fx-wz-days">Days: <b>{{ days }}</b> <button type="button" class="more-days" @click="days++">+</button></p></template>
        <template #done><p class="fx-wz-check">All set</p></template>
      </Wizard></div>`,
    setup: () => {
      const days = ref(2);
      return {
        days, r: ref<any>(null),
        steps: [
          { id: 'who', title: 'Rider', sub: 'Who rides' },
          { id: 'days', title: 'Days', validate: () => (days.value >= 3 ? true : 'Book at least 3 days.') },
          { id: 'done', title: 'Check', optional: true },
        ],
      };
    },
    async check(root, t) {
      if (!t.$('.gk-wz.gk-wz--steps') || t.$$('.gk-wz__step').length !== 3) return 'markup differs from wizard()';
      if (!t.$('.gk-wz__panel[data-i="0"] .gk-wz__body .fx-wz-name') || !t.$('.gk-wz__panel[data-i="1"] .gk-wz__body .fx-wz-days') || !t.$('.gk-wz__panel[data-i="2"] .gk-wz__body .fx-wz-check')) return 'slot content not inside the panels';
      await t.click('.gk-wz__next'); await t.sleep(200);
      if (t.logged.length || !t.$('.gk-wz__panel[data-i="0"] .gk-wz__err')!.textContent) return 'an empty required field passed';
      await t.type('.fx-wz-name', 'Somchai'); await t.click('.gk-wz__next'); await t.sleep(700);
      if (JSON.stringify(last(t)) !== '["step",1]') return 'Next did not move to step 2';
      await t.click('.gk-wz__next'); await t.sleep(200);
      if (!t.$('.gk-wz__panel[data-i="1"] .gk-wz__err')!.textContent!.includes('3 days')) return 'validate() message not shown';
      await t.click('.more-days'); await t.tick();
      if (t.$('.fx-wz-days b')!.textContent !== '3') return 'Vue state inside a panel did not update';
      await t.click('.gk-wz__next'); await t.sleep(700);
      if (JSON.stringify(last(t)) !== '["step",2]') return 'validate() used an old value';
      if (t.state.r.value?.index !== 2) return 'ref.index: ' + t.state.r.value?.index;
      await t.click('.gk-wz__next'); await t.sleep(700);
      const fin = t.logged.find((x) => x[0] === 'finish');
      if (!fin || (fin[1] as any).rider !== 'Somchai') return '@finish not called with the values';
      if (t.$<HTMLElement>('.gk-wz__fin')!.hidden) return 'finish panel not shown';
    },
  },
  {
    name: 'Wizard · v-model:index, #step slot',
    template: `<div style="padding: 8px"><Wizard header="bar" v-model:index="i" :steps="[{ title: 'One' }, { title: 'Two' }]" @step="(n) => log(n)">
      <template #step="{ step, index }"><p :class="'fx-p' + index">{{ step.title }}</p></template></Wizard></div><output class="fx">{{ i }}</output>`,
    setup: () => ({ i: ref(0) }),
    async check(root, t) {
      const wz = t.$('.gk-wz.gk-wz--bar');
      if (!wz) return 'bar header missing';
      if (t.$('.gk-wz__panel[data-i="1"] .gk-wz__body .fx-p1')?.textContent !== 'Two') return '#step slot not inside the panel';
      await t.click('.gk-wz__next'); await t.sleep(700);
      if (t.$('output.fx')!.textContent !== '1' || JSON.stringify(t.logged) !== '[[1]]') return 'Next did not set v-model:index: ' + JSON.stringify(t.logged);
      t.state.i.value = 0; await t.sleep(700);
      if (t.$('.gk-wz') !== wz || t.$<HTMLElement>('.gk-wz__panel[data-i="0"]')!.hidden) return 'index change not applied in place';
    },
  },

  /* ---------------- validation ---------------- */
  {
    name: 'useValidation',
    template: `<div class="cp-form">
      <label :class="['gk-field', { 'gk-is-bad': v.errors.name }]"><span>Name</span><input class="gk-input fx-name" v-bind="v.field('name')" /><small class="gk-field__hint">{{ v.errors.name || 'So we know what to call you.' }}</small></label>
      <label :class="['gk-field', { 'gk-is-bad': v.errors.email }]"><span>Email</span><input class="gk-input fx-email" type="email" v-bind="v.field('email')" /><small class="gk-field__hint">{{ v.errors.email || 'One email when we launch.' }}</small></label>
      <button type="button" class="gk-btn gk-btn--primary fx-join" @click="log(v.validate(), v.values())">Join</button></div>`,
    setup: () => ({
      v: useValidation({
        name: (x: string) => (x.trim() ? '' : 'Please type your name.'),
        email: (x: string) => (!x.trim() ? 'Please type your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'That email looks incomplete.'),
      }),
    }),
    async check(root, t) {
      await t.click('.fx-join'); await t.tick();
      if (last(t)?.[0] !== false || t.$$('.gk-field.gk-is-bad').length !== 2) return 'empty fields not marked';
      if (t.$('.fx-email')!.getAttribute('aria-invalid') !== 'true' || t.$('.fx-email')!.getAttribute('name') !== 'email') return 'aria-invalid / name missing';
      if (!t.$('.gk-field.gk-is-bad .gk-field__hint')!.textContent!.includes('Please type')) return 'message not shown';
      await t.type('.fx-name', 'Ploy'); await t.tick();
      if (t.$$('.gk-field.gk-is-bad').length !== 1) return 'live check did not clear the fixed field';
      await t.type('.fx-email', 'ploy@example.com');
      await t.click('.fx-join'); await t.tick();
      if (last(t)?.[0] !== true || (last(t)?.[1] as any)?.email !== 'ploy@example.com') return 'valid form not accepted';
      if (t.$$('.gk-field.gk-is-bad').length || t.$('.fx-email')!.hasAttribute('aria-invalid')) return 'marks not cleared';
    },
  },
  {
    name: 'InlineEdit · v-model',
    template: `<InlineEdit v-model="name" label="Bike name" :validate="(v) => (v.trim() ? '' : 'Needs a name')" class="mine" @change="(v) => log(v)" /><output>{{ name }}</output>`,
    setup: () => ({ name: ref('Honda Click 160') }),
    async check(root, t) {
      const v = t.$('button.gk-inline__view')!;
      if (!t.$('.mine > .gk-inline') || !v || t.$('.gk-inline__text')!.textContent !== 'Honda Click 160') return 'view markup wrong';
      await t.click(v); await t.sleep(400);
      const inp = t.$<HTMLInputElement>('.gk-inline__input')!;
      if (!t.$('.gk-inline')!.classList.contains('gk-is-editing')) return 'click did not start editing';
      setField(inp, '   '); await t.key(inp, 'Enter'); await t.sleep(400);
      if (!/Needs a name/.test(t.$('.gk-inline__msg')!.textContent || '')) return 'validate message not shown';
      setField(inp, 'Honda PCX'); await t.key(inp, 'Enter'); await t.sleep(500); await t.tick();
      if (t.$('output')!.textContent !== 'Honda PCX') return 'save did not reach v-model: ' + t.$('output')!.textContent;
      t.state.name.value = 'Yamaha NMAX'; await t.tick(); await t.sleep(50);
      if (t.$('.gk-inline__text')!.textContent !== 'Yamaha NMAX') return 'a new v-model did not show';
      if (t.logged.length !== 1) return 'change fired for a v-model change: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'MentionInput · v-model',
    template: `<MentionInput v-model="text" :people="team" @change="(x, m) => log(x, m.map((p) => p.id).join())" /><output>{{ text }}</output>`,
    setup: () => ({ text: ref(''), team: [{ id: 'u1', name: 'Pim Wong' }, { id: 'u2', name: 'Mali Chan' }] }),
    async check(root, t) {
      const ta = t.$<HTMLTextAreaElement>('textarea.gk-mention__input')!;
      if (!ta || ta.getAttribute('role') !== 'combobox') return 'markup wrong';
      ta.focus(); setField(ta, 'Ask @ma'); await t.sleep(250);
      if (!/Mali/.test(t.$('.gk-mention__item')?.textContent || '')) return 'the list did not filter to Mali';
      await t.key(ta, 'Enter'); await t.sleep(300); await t.tick();
      if (!/^Ask @Mali Chan\s$/.test(t.$('output')!.textContent || '')) return 'v-model: ' + JSON.stringify(t.$('output')!.textContent);
      if (t.logged[t.logged.length - 1]?.[1] !== 'u2') return 'mentions not reported';
      t.state.text.value = 'Hello'; await t.tick();
      if (ta.value !== 'Hello') return 'a new v-model did not show';
    },
  },
  {
    name: 'MoneyInput · v-model',
    template: `<MoneyInput v-model="price" :max="100000" @change="(n) => log(n)" /><output>{{ price }}</output>`,
    setup: () => ({ price: ref<number | null>(250) }),
    async check(root, t) {
      const inp = t.$<HTMLInputElement>('input.gk-money__input')!;
      const val = () => inp.value;
      if (!inp || val() !== '250.00') return 'first value wrong: ' + val();
      inp.focus(); setField(inp, '1234567.8'); await t.sleep(50);
      if (val() !== '1,234,567.8') return 'not grouped while typing: ' + val();
      inp.blur(); await t.sleep(400); await t.tick();
      if (val() !== '100,000.00' || t.$('output')!.textContent !== '100000') return 'max not kept on blur: ' + val() + ' / ' + t.$('output')!.textContent;
      t.state.price.value = 1500; await t.tick();
      if (val() !== '1,500.00') return 'a new v-model did not show: ' + val();
    },
  },
  {
    name: 'PhoneInput · v-model',
    template: `<PhoneInput v-model="phone" prefix="+66" @complete="(d) => log('done', d)" /><output>{{ phone }}</output>`,
    setup: () => ({ phone: ref('') }),
    async check(root, t) {
      const inp = t.$<HTMLInputElement>('input.gk-phone__input')!;
      if (!inp || t.$('.gk-phone__prefix')!.textContent !== '+66') return 'markup wrong';
      inp.focus(); setField(inp, '0812345678'); await t.sleep(400); await t.tick();
      if (inp.value !== '081-234-5678' || t.$('output')!.textContent !== '0812345678') return 'not shaped / v-model: ' + inp.value + ' ' + t.$('output')!.textContent;
      if (!t.logged.some((x) => x[0] === 'done')) return 'complete not emitted';
    },
  },
  /* ---------- marketplace ---------- */
  {
    name: 'InspectPins · v-model, add from the keyboard',
    template: `<InspectPins v-model="pins" :backdrop="side" ratio="16 / 10" stage="return" class="check" @change="(p) => log(p.length)" /><output>{{ pins.length }}</output>`,
    setup: () => ({
      side: '<svg viewBox="0 0 160 100"><rect width="160" height="100" rx="12" fill="#e7e9f0"/><circle cx="40" cy="80" r="16" fill="#9aa0b0"/><circle cx="122" cy="80" r="16" fill="#9aa0b0"/></svg>',
      pins: ref<any[]>([{ id: 'p1', x: 30, y: 40, kind: 'scratch', note: 'Left mirror', stage: 'pickup' }]),
    }),
    async check(root, t) {
      const box = t.$('.check > .gk-ip');
      if (!box || t.$$('.gk-ip__pin').length !== 1) return 'first pin not drawn';
      const pic = t.$<HTMLElement>('.gk-ip__pic')!;
      pic.focus(); await t.key(pic, 'Enter'); await t.sleep(300); await t.tick();
      if (t.$$('.gk-ip__pin').length !== 2 || t.$('output')!.textContent !== '2') return 'Enter did not add a pin to v-model: ' + t.$('output')!.textContent;
      const added = t.state.pins.value[1];
      if (added.stage !== 'return' || Math.round(added.x) !== 50) return 'new pin wrong: ' + JSON.stringify(added);
      const dent = t.$<HTMLElement>('.gk-ip__kind[data-kind="dent"]');
      if (!dent) return 'no kind picker for the new pin';
      await t.click(dent); await t.tick();
      if (t.state.pins.value[1].kind !== 'dent') return 'kind did not reach v-model: ' + t.state.pins.value[1].kind;
      const n = t.logged.length;
      t.state.pins.value = [t.state.pins.value[0]]; await t.tick(); await t.sleep(300);
      if (t.$$('.gk-ip__pin').length !== 1) return 'a new v-model did not remove the pin';
      if (t.$('.check > .gk-ip') !== box) return 'mounted again for a v-model change';
      if (t.logged.length !== n) return 'change fired for a v-model change: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'PhotoOrder · v-model, make cover',
    template: `<PhotoOrder v-model="photos" :max="6" :undo="0" @change="(p) => log(p.map((x) => x.id).join())" /><output>{{ photos.map((x) => x.id).join() }}</output>`,
    setup: () => ({ photos: ref<any[]>([{ id: 'front', url: DOT, name: 'Front' }, { id: 'side', url: DOT, name: 'Side' }, { id: 'seat', url: DOT, name: 'Seat' }]) }),
    async check(root, t) {
      const grid = t.$('.gk-pord__grid');
      if (!grid || t.$$('.gk-pord__tile').length !== 3) return 'tiles not drawn: ' + t.$$('.gk-pord__tile').length;
      const seat = t.$$('.gk-pord__tile')[2];
      await t.click(seat.querySelector<HTMLElement>('.gk-pord__cv')); await t.sleep(600); await t.tick();
      if (t.$('output')!.textContent !== 'seat,front,side') return 'make cover did not reach v-model: ' + t.$('output')!.textContent;
      t.state.photos.value = [t.state.photos.value[1], t.state.photos.value[2]]; await t.tick(); await t.sleep(600);
      if (t.$$('.gk-pord__tile').length !== 2) return 'a new v-model did not take a tile away: ' + t.$$('.gk-pord__tile').length;
      if (t.$('.gk-pord__grid') !== grid) return 'mounted again for a v-model change';
      if (t.logged.length !== 1) return 'change fired for a v-model change: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'AdBooking · v-model, pick days',
    template: `<AdBooking v-model="booking" :placements="spots" :booked="{ top: ['2030-03-12'] }" min="2030-03-01" :format="(n) => '฿' + n" @change="(v, info) => log(info.days, info.total)" />
      <output>{{ booking && booking.placement }} {{ booking && booking.from }} {{ booking && booking.to }}</output>`,
    setup: () => ({
      spots: [{ id: 'top', label: 'Top banner', price: 300, area: 'top', size: '728 × 90' }, { id: 'side', label: 'Sidebar', price: 120, area: 'side' }],
      booking: ref<any>({ placement: 'side', from: '2030-03-04', to: '2030-03-05' }),
    }),
    async check(root, t) {
      await t.sleep(300);
      const cal = t.$('.gk-adb__cal');
      if (!cal || !t.$('.gk-adb__zone[data-id="side"][aria-pressed="true"]')) return 'first value not shown';
      if (!t.$(`.gk-adb__d[data-n="${dayN('2030-03-04')}"].gk-is-s`)) return 'start day not marked';
      await t.click('.gk-adb__zone[data-id="top"]'); await t.sleep(200);
      await t.click(`.gk-adb__d[data-n="${dayN('2030-03-14')}"]`); await t.sleep(100);
      await t.click(`.gk-adb__d[data-n="${dayN('2030-03-16')}"]`); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent!.trim() !== 'top 2030-03-14 2030-03-16') return 'picks did not reach v-model: ' + t.$('output')!.textContent;
      const lastLog = t.logged[t.logged.length - 1];
      if (lastLog?.[0] !== 3 || lastLog?.[1] !== 900) return 'days / total wrong: ' + JSON.stringify(lastLog);
      const n = t.logged.length;
      if (!t.$(`.gk-adb__d[data-n="${dayN('2030-03-12')}"].gk-is-sold`)) return 'sold day not marked';
      t.state.booking.value = { placement: 'side', from: '2030-03-20', to: '2030-03-21' }; await t.tick(); await t.sleep(300);
      if (!t.$('.gk-adb__zone[data-id="side"][aria-pressed="true"]') || !t.$(`.gk-adb__d[data-n="${dayN('2030-03-21')}"].gk-is-e`)) return 'a new v-model did not show';
      if (t.$('.gk-adb__cal') !== cal) return 'mounted again for a v-model change';
      if (t.logged.length !== n) return 'change fired for a v-model change';
    },
  },
  {
    name: 'BoostPicker · v-model, buy',
    template: `<BoostPicker v-model="plan" :plans="plans" :listing="{ title: 'Honda Click 125', price: 350, photos: [dot], rating: 4.8, reviews: 12 }" start="2030-03-01"
        :format="(n) => '฿' + n" :on-buy="buy" /><output>{{ plan }}</output>`,
    setup: ({ log }) => ({
      dot: DOT, plan: ref<any>(null),
      buy: (p: { id: string }) => { log('buy', p.id); return new Promise((ok) => setTimeout(ok, 100)); },
      plans: [{ id: '3d', days: 3, price: 49 }, { id: '7d', days: 7, price: 99, tag: 'Popular', reach: 3 }, { id: '30d', days: 30, price: 299, reach: 5 }],
    }),
    async check(root, t) {
      await t.sleep(200);
      if (t.$$('.gk-bo__plan').length !== 3 || t.$('.gk-bo__plan[aria-checked="true"]')) return 'plans wrong';
      if (!t.$('.gk-bo .gk-lst')) return 'no preview card';
      await t.click('.gk-bo__plan[data-id="7d"]'); await t.sleep(400); await t.tick();
      if (t.$('output')!.textContent !== '7d') return 'pick did not reach v-model: ' + t.$('output')!.textContent;
      if (!t.$('.gk-bo .gk-lst.gk-lst--promoted')) return 'preview not promoted';
      await t.click('.gk-bo__buy'); await t.sleep(400);
      if (!t.logged.some((x) => x[0] === 'buy' && x[1] === '7d')) return 'on-buy not called: ' + JSON.stringify(t.logged);
      if (t.$('.gk-bo__say')!.textContent !== 'Boosted' || t.$('.gk-bo__say')!.classList.contains('gk-is-error')) return 'buy did not finish: ' + t.$('.gk-bo__say')!.textContent;
      t.state.plan.value = '30d'; await t.tick(); await t.sleep(300);
      if (t.$('.gk-bo__plan[data-id="30d"]')!.getAttribute('aria-checked') !== 'true') return 'a new v-model did not choose';
    },
  },
] satisfies Fixture[];
