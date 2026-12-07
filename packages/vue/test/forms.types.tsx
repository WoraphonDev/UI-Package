/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import {
  MultiSelect, Combobox, TagsInput, RangeSlider, Stepper, RadioCards, PricingToggle, DateRange, TimePicker, SubscribeForm,
  AuthForm, PasswordToggle, PasswordMeter, SignaturePad, PhotoUpload, FileDrop, Wizard, useValidation, InlineEdit, MentionInput, MoneyInput, PhoneInput,
  type InlineEditHandle, type MentionInputHandle, type MoneyInputHandle, type PhoneInputHandle,
  type MultiSelectHandle, type SignaturePadHandle, type WizardHandle, type PasswordMeterHandle, type DateRangeValue, type AuthMode,
} from '@gecko-ui-kit/vue';

const ids = ref(['ploy']), country = ref<string | null>('th'), tags = ref(['bug']), price = ref<[number, number]>([0, 500]);
const days = ref(2), how = ref('std'), period = ref('month'), time = ref<string | null>('10:00'), mode = ref<AuthMode>('in');
const pw = ref(''), photos = ref<any[]>([]), step = ref(0);
const ms = ref<MultiSelectHandle>(); ms.value?.set(['tom']).open();
const sig = ref<SignaturePadHandle>(); sig.value?.toImage({ background: '#fff' });
const wz = ref<WizardHandle>(); wz.value?.next().then((ok) => ok);
const meter = ref<PasswordMeterHandle>(); meter.value?.check().valid;
const v = useValidation({ email: (x: string) => (x ? '' : 'Enter your email.'), name: (x: string) => (x ? '' : 'Name?') });
v.validate(['email']); v.setError('name', 'Taken'); const err: string | undefined = v.errors.email; v.field('email').name;

const bikeName = ref('Honda'), note = ref(''), cost = ref<number | null>(250), tel = ref('');
const ie = ref<InlineEditHandle>(); ie.value?.edit().cancel(); ie.value?.save().then((ok: boolean) => ok);
const mi = ref<MentionInputHandle>(); mi.value?.insert({ id: 1, name: 'Pim' }).focus(); mi.value?.mentions.map((p) => p.name);
const mo = ref<MoneyInputHandle>(); mo.value?.set(10).focus();
const ph = ref<PhoneInputHandle>(); ph.value?.set('081').complete;
export const uses = [
  <MultiSelect modelValue={ids.value} onUpdate:modelValue={(x: string[]) => (ids.value = x)} options={[{ value: 'ploy', label: 'Ploy', person: true }, 'Tom']} max={3} creatable onChange={(vals, opts, h) => h.close()} />,
  <Combobox modelValue={country.value} onUpdate:modelValue={(x: string | null) => (country.value = x)} options={['Thailand']} label="Country" onInput={(text, cb) => cb.open()} />,
  <Combobox source={async (q, { signal }) => (signal.aborted ? [] : [q])} defaultValue={{ value: 'c1', label: 'Ploy' }} />,
  <TagsInput modelValue={tags.value} onUpdate:modelValue={(x: string[]) => (tags.value = x)} suggestions={['design']} max={5} validate={(t) => t.length > 1 || 'Too short'} />,
  <RangeSlider modelValue={price.value} onUpdate:modelValue={(x: [number, number]) => (price.value = x)} min={0} max={2000} step={50} histogram={[1, 2]} onInput={([lo, hi]) => lo + hi} />,
  <Stepper modelValue={days.value} onUpdate:modelValue={(x: number) => (days.value = x)} min={1} max={30} unit={(n) => (n === 1 ? 'day' : 'days')} onChange={(n, st) => st.stepBy(1)} />,
  <RadioCards modelValue={how.value} onUpdate:modelValue={(x: string) => (how.value = x)} label="Delivery" options={[{ value: 'std', title: 'Standard', price: 'Free' }]} onChange={(x, o) => o.title} />,
  <PricingToggle modelValue={period.value} onUpdate:modelValue={(x: string) => (period.value = x)} plans={[{ id: 'shop', name: 'Shop', price: { month: 390, year: 290 } }]} onSelect={(plan, p) => plan.name + p} />,
  <DateRange modelValue={{ start: '2026-12-04', end: null }} onUpdate:modelValue={(r: DateRangeValue) => r.count} min={new Date()} disabled={['2026-12-24']} onInvalid={(reason) => reason === 'blocked'} />,
  <TimePicker modelValue={time.value} onUpdate:modelValue={(x: string | null) => (time.value = x)} look="slots" min="09:00" disabled={['12:00']} hour12 />,
  <SubscribeForm icon="mail" words={{ button: 'Join' }} onSubmit={async (email, sub) => { sub.setError(''); return email; }} />,
  <AuthForm mode={mode.value} onUpdate:mode={(m: AuthMode) => (mode.value = m)} fields={{ confirm: true, forgot: true }} onSubmit={(vals, m) => vals.email + m} onForgot={(email) => email} />,
  <PasswordToggle modelValue={pw.value} onUpdate:modelValue={(x: string) => (pw.value = x)} shown={false} onUpdate:shown={(s: boolean) => s} name="password" autocomplete="current-password" onToggle={(s) => !s} />,
  <PasswordMeter modelValue={pw.value} onUpdate:modelValue={(x: string) => (pw.value = x)} reveal min={10} id="pw" placeholder="Password" onChange={(s, p) => s.valid && p.score} />,
  <SignaturePad readOnly={false} width={[1, 3]} words={{ hint: 'Sign here' }} onChange={(empty, s) => empty || s.toJSON()} onEnd={(s) => s.isEmpty} />,
  <PhotoUpload modelValue={photos.value} onUpdate:modelValue={(x: any[]) => (photos.value = x)} max={8} upload={async (file, { progress }) => { progress(1); return { url: file.name }; }} onReject={(f, reason) => reason} />,
  <FileDrop accept=".pdf" maxSize={1024} compact upload={async (file) => file.name} onError={(p, fd) => p.reason === 'size' && fd.clear()} />,
  <Wizard index={step.value} onUpdate:index={(i: number) => (step.value = i)} steps={[{ id: 'bike', title: 'Bike', validate: () => true }, { title: 'Pay', content: 'Pay at the desk' }]} header="bar" onFinish={(values, w) => w.setBusy(false)} />,
  // @ts-expect-error max must be a number
  <MultiSelect max="three" />,
  // @ts-expect-error look is 'wheel' or 'slots'
  <TimePicker look="grid" />,
  // @ts-expect-error steps is required
  <Wizard />,
  <InlineEdit modelValue={bikeName.value} onUpdate:modelValue={(v: string) => (bikeName.value = v)} label="Bike name" multiline blur="cancel" maxLength={40} validate={(v) => (v ? '' : 'Needs a name')} onSave={(v) => fetch('/api/' + v)} />,
  <MentionInput modelValue={note.value} onUpdate:modelValue={(v: string) => (note.value = v)} people={(q) => Promise.resolve([{ name: q }])} rows={2} trigger="@" onSubmit={(text, m) => m.length} />,
  <MoneyInput modelValue={cost.value} onUpdate:modelValue={(v: number | null) => (cost.value = v)} currency="$" after decimals={0} min={0} max={9999} />,
  <PhoneInput modelValue={tel.value} onUpdate:modelValue={(v: string) => (tel.value = v)} pattern={(d) => (d.startsWith('02') ? '##-###-####' : '###-###-####')} prefix="+66" onComplete={(d) => d} />,
  // @ts-expect-error decimals is a number
  <MoneyInput decimals="2" />,
];
export { err };
