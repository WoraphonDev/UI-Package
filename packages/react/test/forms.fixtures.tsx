import { useRef, useState } from 'react';
import {
  Rating, MultiSelect, Combobox, TagsInput, RangeSlider, Stepper, RadioCards, PricingToggle, DateRange, TimePicker,
  SubscribeForm, AuthForm, PasswordToggle, PasswordMeter, SignaturePad, PhotoUpload, FileDrop, Wizard, useValidation, cx,
  InlineEdit, MentionInput, MoneyInput, PhoneInput, InspectPins, PhotoOrder, AdBooking, BoostPicker, Form,
} from '@gecko-ui-kit/react';
import type { InspectPin, OrderedPhoto, AdPlacement, AdBookingValue, BoostPlan } from '@gecko-ui-kit/react';
import type { InlineEditHandle, MoneyInputHandle, MentionPerson } from '@gecko-ui-kit/react';
import type {
  RatingHandle, MultiSelectHandle, SignaturePadHandle, PhotoUploadHandle, FileDropHandle, WizardHandle, PasswordMeterHandle, Mounted, DateRangeValue,
} from '@gecko-ui-kit/react';
import type { Fixture, Tools } from './fixture';

type Log = (...a: unknown[]) => void;
const last = (t: Tools) => t.logged[t.logged.length - 1];
/** The Date number dateRange uses for a 'YYYY-MM-DD' day (days since 1970). */
const dayN = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const tinyPng = () => new Promise<File>((res) => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 4;
  const x = c.getContext('2d')!; x.fillStyle = '#5b4cf0'; x.fillRect(0, 0, 4, 4);
  c.toBlob((b) => res(new File([b!], 'bike.png', { type: 'image/png' })), 'image/png');
});
const DOT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#5b4cf0"/></svg>');

/* ---------------- Rating ---------------- */
function RatingControlled({ log }: { log: Log }) {
  const [v, setV] = useState(2);
  const [ro, setRo] = useState(false);
  const r = useRef<Mounted<RatingHandle>>(null);
  return <>
    <Rating ref={r} value={v} readOnly={ro} onChange={(n) => { setV(n); log('change', n); }} labels={['Bad', 'Poor', 'Okay', 'Good', 'Great']} />
    <button type="button" className="set5" onClick={() => setV(5)}>5</button>
    <button type="button" className="ro" onClick={() => setRo(true)}>lock</button>
    <button type="button" className="refset" onClick={() => r.current!.set(1)}>ref</button>
    <output className="fx">{v}</output>
  </>;
}

/* ---------------- MultiSelect ---------------- */
const TEAM = [{ value: 'ploy', label: 'Ploy', person: true as const }, { value: 'tom', label: 'Tom', person: true as const }, { value: 'nok', label: 'Nok', person: true as const }];
function MultiControlled({ log }: { log: Log }) {
  const [v, setV] = useState(['ploy']);
  return <>
    <MultiSelect options={TEAM} value={v} onChange={(x) => { setV(x); log(x); }} placeholder="Assign to…" />
    <button type="button" className="only-nok" onClick={() => setV(['nok'])}>nok</button>
    <output className="fx">{v.join(',')}</output>
  </>;
}
function MultiRef() {
  const r = useRef<Mounted<MultiSelectHandle>>(null);
  return <><MultiSelect ref={r} options={['Design', 'Bug', 'Docs']} defaultValue={['Design', 'Bug']} max={2} /><button type="button" className="clear" onClick={() => r.current!.clear()}>clear</button></>;
}

/* ---------------- Combobox / TagsInput ---------------- */
function ComboControlled({ log }: { log: Log }) {
  const [v, setV] = useState<string | null>('th');
  return <>
    <Combobox label="Country" options={[{ value: 'th', label: 'Thailand' }, { value: 'jp', label: 'Japan' }, { value: 'vn', label: 'Vietnam' }]}
      value={v} onChange={(x) => { setV(x); log(x); }} />
    <button type="button" className="jp" onClick={() => setV('jp')}>jp</button>
    <output className="fx">{String(v)}</output>
  </>;
}
function TagsControlled({ log }: { log: Log }) {
  const [v, setV] = useState(['design']);
  return <>
    <TagsInput value={v} onChange={(x) => { setV(x); log(x); }} suggestions={['design', 'mobile', 'bug']} max={4} />
    <button type="button" className="reset" onClick={() => setV(['bug', 'mobile'])}>reset</button>
    <output className="fx">{v.join(',')}</output>
  </>;
}

/* ---------------- numbers ---------------- */
function RangeControlled({ log }: { log: Log }) {
  const [v, setV] = useState<[number, number]>([200, 800]);
  return <>
    <RangeSlider min={0} max={1000} step={50} value={v} onChange={(x) => { setV(x); log(x); }} label="Price per day" />
    <button type="button" className="cheap" onClick={() => setV([0, 300])}>cheap</button>
    <output className="fx">{v.join('-')}</output>
  </>;
}
function StepperControlled({ log }: { log: Log }) {
  const [v, setV] = useState(2);
  const [max, setMax] = useState(10);
  return <>
    <Stepper value={v} min={1} max={max} onChange={(x) => { setV(x); log(x); }} unit={(n) => (n === 1 ? 'day' : 'days')} />
    <button type="button" className="seven" onClick={() => setV(7)}>7</button>
    <button type="button" className="max3" onClick={() => setMax(3)}>max 3</button>
    <output className="fx">{v}</output>
  </>;
}

/* ---------------- choices ---------------- */
const BIKES = [
  { value: 'scoot', title: 'Scooter 125', desc: 'Easy in town', price: '฿350 / day', icon: 'moto' },
  { value: 'big', title: 'Scooter 160', desc: 'For two', price: '฿550 / day', badge: 'Popular' },
  { value: 'city', title: 'City bike', desc: 'Basket and lock', price: '฿100 / day', disabled: true },
];
function RadioControlled({ log }: { log: Log }) {
  const [v, setV] = useState('scoot');
  return <>
    <RadioCards label="Choose a bike" options={BIKES} value={v} onChange={(x, o) => { setV(x); log(x, o.title); }} />
    <button type="button" className="pick-big" onClick={() => setV('big')}>big</button>
    <output className="fx">{v}</output>
  </>;
}
const PLANS = [
  { id: 'free', name: 'Free', price: { month: 0, year: 0 }, features: ['1 bike'], action: 'Start' },
  { id: 'shop', name: 'Shop', price: { month: 390, year: 290 }, featured: true, tag: 'Popular', features: ['20 bikes'], action: 'Choose Shop' },
];
function PricingControlled({ log }: { log: Log }) {
  const [p, setP] = useState('month');
  return <>
    <PricingToggle plans={PLANS} value={p} onChange={(x) => { setP(x); log('period', x); }} onSelect={(plan, period) => log('select', plan.id, period)}
      format={{ style: 'currency', currency: 'THB', maximumFractionDigits: 0 }} locale="th-TH" />
    <button type="button" className="monthly" onClick={() => setP('month')}>month</button>
    <output className="fx">{p}</output>
  </>;
}

/* ---------------- dates and times ---------------- */
function DateControlled({ log }: { log: Log }) {
  const [v, setV] = useState<{ start: string | null; end: string | null }>({ start: '2026-12-04', end: '2026-12-07' });
  return <>
    <DateRange value={v} onChange={(x: DateRangeValue) => { setV({ start: x.start, end: x.end }); log(x); }} min="2026-12-01" max="2027-01-31" disabled={['2026-12-24']} />
    <button type="button" className="new-year" onClick={() => setV({ start: '2026-12-29', end: '2026-12-31' })}>ny</button>
    <output className="fx">{`${v.start}/${v.end}`}</output>
  </>;
}
function TimeControlled({ log }: { log: Log }) {
  const [v, setV] = useState<string | null>('10:00');
  const [taken, setTaken] = useState(['12:00']);
  return <>
    <TimePicker look="slots" min="09:00" max="13:00" value={v} disabled={taken} onChange={(x) => { setV(x); log(x); }} />
    <button type="button" className="eleven" onClick={() => setV('11:00')}>11</button>
    <button type="button" className="take" onClick={() => setTaken(['12:00', '12:30'])}>take</button>
    <output className="fx">{String(v)}</output>
  </>;
}

/* ---------------- email, sign-in, passwords ---------------- */
function AuthControlled({ log }: { log: Log }) {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  return <>
    <AuthForm mode={mode} onModeChange={(m) => { setMode(m); log('mode', m); }} fields={{ confirm: true }} onSubmit={(v) => { log('submit', v.email); return 'Signed in.'; }} />
    <button type="button" className="to-in" onClick={() => setMode('in')}>in</button>
    <output className="fx">{mode}</output>
  </>;
}
function MeterControlled({ log }: { log: Log }) {
  const [pw, setPw] = useState('');
  const r = useRef<PasswordMeterHandle>(null);
  return <div className="gk-field">
    <label htmlFor="fx-pw">New password</label>
    <PasswordMeter ref={r} id="fx-pw" value={pw} onValueChange={setPw} reveal min={10} placeholder="At least 10 characters"
      onChange={(s) => log(s.level, s.valid)} />
    <button type="button" className="wipe" onClick={() => setPw('')}>wipe</button>
    <button type="button" className="lvl" onClick={() => log('ref', r.current!.level)}>lvl</button>
  </div>;
}

/* ---------------- signature, uploads ---------------- */
const SIG = { v: 1, ratio: 0.33, strokes: [[[100, 150, 3, 0], [300, 120, 3, 40], [500, 180, 3, 80], [700, 140, 3, 120]]] as [number, number, number, number][][] };
function SignatureDemo({ log }: { log: Log }) {
  const r = useRef<Mounted<SignaturePadHandle>>(null);
  const [ro, setRo] = useState(false);
  return <>
    <SignaturePad ref={r} readOnly={ro} onChange={(empty) => log('empty', empty)} words={{ hint: 'Sign here' }} style={{ maxWidth: 420 }} />
    <button type="button" className="load" onClick={() => r.current!.fromJSON(SIG)}>load</button>
    <button type="button" className="lock" onClick={() => setRo(true)}>lock</button>
  </>;
}
function PhotoDemo({ log }: { log: Log }) {
  const r = useRef<Mounted<PhotoUploadHandle>>(null);
  const [v, setV] = useState([{ url: DOT, name: 'front.svg' }]);
  return <div style={{ padding: 8 }}>   {/* the drop outline reaches 5px outside the grid */}
    <PhotoUpload ref={r} value={v} max={4} onChange={(items) => log('items', items.length)}
      upload={(file, { progress }) => new Promise((ok) => { progress(0.5); setTimeout(() => ok({ url: DOT, name: file.name }), 60); })} />
    <button type="button" className="two" onClick={() => setV([{ url: DOT, name: 'a.svg' }, { url: DOT, name: 'b.svg' }])}>two</button>
  </div>;
}
function FileDemo({ log }: { log: Log }) {
  const r = useRef<Mounted<FileDropHandle>>(null);
  return <>
    <FileDrop ref={r} accept=".pdf,.txt,image/*" maxSize={1024 * 1024} compact onChange={(fs) => log(fs.map((f) => f.status).join())}
      upload={(file, { progress }) => new Promise((ok) => { progress(1); setTimeout(() => ok({ id: file.name }), 40); })} />
    <button type="button" className="add" onClick={() => r.current!.add([new File(['receipt'], 'receipt.txt', { type: 'text/plain' }), new File(['x'], 'virus.exe', { type: 'application/x-msdownload' })])}>add</button>
  </>;
}

/* ---------------- wizard ---------------- */
function WizardDemo({ log }: { log: Log }) {
  const r = useRef<Mounted<WizardHandle>>(null);
  const [days, setDays] = useState(2);
  return <div style={{ padding: 8 }}>   {/* the step buttons reach 4px outside the header */}
    <Wizard ref={r} onStep={(i) => log('step', i)} onFinish={(values) => { log('finish', values); return true; }} words={{ finish: 'Book' }}
      steps={[
        { id: 'who', title: 'Rider', sub: 'Who rides', content: <div className="gk-field"><label htmlFor="fx-wz-name">Name</label><input className="gk-input fx-wz-name" id="fx-wz-name" name="rider" required /></div> },
        { id: 'days', title: 'Days', content: <p className="fx-wz-days">Days: <b>{days}</b> <button type="button" className="more-days" onClick={() => setDays(days + 1)}>+</button></p>,
          validate: () => (days >= 3 ? true : 'Book at least 3 days.') },
        { id: 'done', title: 'Check', content: <p className="fx-wz-check">All set</p>, optional: true },
      ]} />
  </div>;
}
function WizardIndex({ log }: { log: Log }) {
  const [i, setI] = useState(0);
  return <>
    <Wizard header="bar" index={i} onStep={(n) => { setI(n); log(n); }} steps={[{ title: 'One', content: <p className="one">1</p> }, { title: 'Two', content: <p className="two">2</p> }]} />
    <button type="button" className="go2" onClick={() => setI(1)}>go</button>
  </>;
}

/* ---------------- validation ---------------- */
function ValidationDemo({ log }: { log: Log }) {
  const v = useValidation({
    name: (x: string) => (x.trim() ? '' : 'Please type your name.'),
    email: (x: string) => (!x.trim() ? 'Please type your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'That email looks incomplete.'),
  });
  return <div className="cp-form">
    <label className={cx('gk-field', v.errors.name && 'gk-is-bad')}><span>Name</span><input className="gk-input fx-name" {...v.field('name')} /><small className="gk-field__hint">{v.errors.name || 'So we know what to call you.'}</small></label>
    <label className={cx('gk-field', v.errors.email && 'gk-is-bad')}><span>Email</span><input className="gk-input fx-email" type="email" {...v.field('email')} /><small className="gk-field__hint">{v.errors.email || 'One email when we launch.'}</small></label>
    <button type="button" className="gk-btn gk-btn--primary fx-join" onClick={() => log(v.validate(), v.values())}>Join</button>
  </div>;
}

const MENTION_TEAM: MentionPerson[] = [{ id: 'u1', name: 'Pim Wong', sub: 'Design' }, { id: 'u2', name: 'Mali Chan', sub: 'Front desk' }, { id: 'u3', name: 'Ton Sri', sub: 'Mechanic' }];
const setField = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => { el.value = v; el.setSelectionRange(v.length, v.length); el.dispatchEvent(new Event('input', { bubbles: true })); };
function ControlledInline({ log }: { log: (...a: unknown[]) => void }) {
  const [name, setName] = useState('Honda Click 160');
  const r = useRef<Mounted<InlineEditHandle>>(null);
  return <>
    <InlineEdit ref={r} value={name} label="Bike name" validate={(v) => (v.trim() ? '' : 'Needs a name')} onChange={(v) => { setName(v); log(v); }} className="mine" />
    <button type="button" className="server" onClick={() => setName('Yamaha NMAX')}>server</button>
    <output>{name}</output>
  </>;
}
function ControlledMoney({ log }: { log: (...a: unknown[]) => void }) {
  const [n, setN] = useState<number | null>(250);
  const r = useRef<Mounted<MoneyInputHandle>>(null);
  return <>
    <MoneyInput ref={r} value={n} max={100000} onChange={(v) => { setN(v); log(v); }} />
    <button type="button" className="server" onClick={() => setN(1500)}>server</button>
    <output>{String(n)}</output>
  </>;
}

/* ---------- marketplace: inspection pins, photo order, ad booking, boost picker ---------- */
const SCOOTER = '<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="100" fill="#eef0f6"/><circle cx="40" cy="72" r="16" fill="none" stroke="#889" stroke-width="5"/><circle cx="122" cy="72" r="16" fill="none" stroke="#889" stroke-width="5"/><path d="M40 72h40l20-34h22" fill="none" stroke="#556" stroke-width="6" stroke-linecap="round"/></svg>';
function PinsControlled({ log }: { log: Log }) {
  const [pins, setPins] = useState<InspectPin[]>([
    { id: 'p1', x: 30, y: 40, kind: 'scratch', note: 'Left mirror', stage: 'pickup' },
    { id: 'p2', x: 70, y: 62, kind: 'dent', note: '', stage: 'pickup' },
  ]);
  return <>
    <InspectPins backdrop={SCOOTER} ratio="16 / 10" stage="pickup" photos={false} value={pins} onChange={(p) => { setPins(p); log(p.length); }} />
    <button type="button" className="server" onClick={() => setPins([{ id: 'p9', x: 50, y: 20, kind: 'crack', note: 'Screen', stage: 'pickup' }])}>server</button>
    <output>{pins.map((p) => p.id).join(',')}</output>
  </>;
}
const PHOTO = (fill: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${fill}"/></svg>`)}`;
const BIKE_PHOTOS: OrderedPhoto[] = [
  { id: 'front', url: PHOTO('#5b4cf0'), name: 'Front' },
  { id: 'side', url: PHOTO('#0f9f9a'), name: 'Side' },
  { id: 'seat', url: PHOTO('#e39a14'), name: 'Seat' },
];
function PhotosControlled({ log }: { log: Log }) {
  const [photos, setPhotos] = useState<OrderedPhoto[]>(BIKE_PHOTOS);
  return <>
    <PhotoOrder value={photos} undo={0} onChange={(p) => { setPhotos(p); log(p.map((x) => x.id).join()); }} />
    <button type="button" className="server" onClick={() => setPhotos([BIKE_PHOTOS[2], BIKE_PHOTOS[0]])}>server</button>
    <output>{photos.map((p) => p.id).join(',')}</output>
  </>;
}
/** 'YYYY-MM-DD' n days from today, so the fixture never runs into the past. */
const dayAhead = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const SPOTS: AdPlacement[] = [
  { id: 'top', label: 'Header banner', price: 1200, size: '728 × 90', area: 'top' },
  { id: 'side', label: 'Side box', price: 600, size: '300 × 250', area: 'side', capacity: 2 },
  { id: 'feed', label: 'In the feed', price: 450, area: 'feed' },
];
function BookingControlled({ log }: { log: Log }) {
  const [v, setV] = useState<Partial<AdBookingValue> | null>({ placement: 'top', from: dayAhead(3), to: dayAhead(5) });
  return <>
    <AdBooking placements={SPOTS} booked={{ top: [dayAhead(12)] }} min={new Date()} format={(n) => '฿' + n.toLocaleString('en-US')} value={v}
      onChange={(x) => { setV(x); log(x.placement, x.from, x.to); }} onBook={(b) => { log('book', b.days); }} />
    <button type="button" className="server" onClick={() => setV({ placement: 'feed', from: dayAhead(7), to: dayAhead(8) })}>server</button>
    <output>{v ? `${v.placement}:${v.from}:${v.to}` : ''}</output>
  </>;
}
const BOOST_PLANS: BoostPlan[] = [
  { id: '3d', days: 3, price: 49, note: 'Top of search' },
  { id: '7d', days: 7, price: 99, note: 'Top of search + home page', tag: 'Popular', reach: 3 },
  { id: '30d', days: 30, price: 299, note: 'Everything, all month', tag: 'Best value', reach: 5 },
];
function BoostControlled({ log }: { log: Log }) {
  const [plan, setPlan] = useState<string | number | null>('3d');
  return <>
    <BoostPicker plans={BOOST_PLANS} value={plan} start={new Date()} format={(n) => '฿' + n}
      listing={{ title: 'Honda Click 125', price: 320, photos: [PHOTO('#5b4cf0')], rating: 4.8, reviews: 56, format: (n) => '฿' + n }}
      onChange={(id) => { setPlan(id); log(id); }} onBuy={(p) => { log('buy', p.id); }} />
    <button type="button" className="server" onClick={() => setPlan('30d')}>server</button>
    <output>{String(plan)}</output>
  </>;
}

/* A schema in the Standard Schema shape (what Zod 3.24+ / Valibot give), so the test needs no Zod. */
const bookingSchema = { '~standard': { validate: (v: any) => (Number(v.days) > 14 ? { issues: [{ path: ['days'], message: '14 days at most' }] } : { value: { ...v, days: Number(v.days) } }) } };
function BookingForm({ log }: { log: Log }) {
  const [, setN] = useState(0);
  const sent = useRef(0);
  return <Form action="/api/bookings" method="post" className="fx-form" schema={bookingSchema}
    checks={{ email: (v: string) => v.endsWith('@test.invalid') && 'Use a real address' }}
    submit={async (values: any) => {
      sent.current += 1; log('send', values.name, values.days, values.licence);
      await new Promise((r) => setTimeout(r, 120));
      return sent.current === 1 ? { errors: { email: 'Already booked' } } : { id: 'BK-1' };
    }}
    onSuccess={(r: any) => { log('done', r.id); setN((n) => n + 1); }}>
    <label className="gk-field"><span>Name</span><input className="gk-input" name="name" required minLength={2} /></label>
    <label className="gk-field"><span>Email</span><input className="gk-input" name="email" type="email" required /></label>
    <label className="gk-field"><span>Days</span><input className="gk-input" name="days" type="number" min={1} max={30} defaultValue={3} /></label>
    <label className="gk-form__tick"><input type="checkbox" name="licence" required /> <span>Licence</span></label>
    <button className="gk-btn gk-btn--primary">Book</button>
  </Form>;
}

export default [
  {
    name: 'Form · checks, server errors, one send',
    render: ({ log }) => <BookingForm log={log} />,
    check: async (root, t) => {
      const form = t.$<HTMLFormElement>('form.fx-form');
      if (!form || !form.classList.contains('gk-form') || !form.noValidate) return 'form() did not wire the <form>';
      const go = t.$<HTMLButtonElement>('form.fx-form button')!;
      await t.click(go); await t.sleep(80);
      const errs = t.$$('.gk-field__err').map((e) => e.textContent);
      if (errs.length !== 3 || t.logged.some((x) => x[0] === 'send')) return 'empty form: ' + JSON.stringify(errs);
      if (!t.$('.gk-form__err:not([hidden])') || t.$('[name="name"]')!.getAttribute('aria-invalid') !== 'true') return 'no top box / aria-invalid';
      await t.type('[name="name"]', 'Pim'); await t.type('[name="email"]', 'pim@test.invalid');
      (t.$<HTMLInputElement>('[name="licence"]')!).click();
      const days = t.$<HTMLInputElement>('[name="days"]')!; days.value = '20'; days.dispatchEvent(new Event('input', { bubbles: true }));
      await t.click(go); await t.sleep(80);
      if (t.$('[id$="email-err"]')?.textContent !== 'Use a real address' || t.$('[id$="days-err"]')?.textContent !== '14 days at most') return 'checks / schema messages missing';
      const email = t.$<HTMLInputElement>('[name="email"]')!; email.value = 'pim@example.com'; email.dispatchEvent(new Event('input', { bubbles: true }));
      days.value = '5'; days.dispatchEvent(new Event('input', { bubbles: true })); await t.sleep(40);
      go.click(); go.click(); go.click(); await t.sleep(400);
      if (t.logged.filter((x) => x[0] === 'send').length !== 1) return 'three presses sent ' + t.logged.filter((x) => x[0] === 'send').length + ' times';
      if (t.$('[id$="email-err"]')?.textContent !== 'Already booked') return 'the server error is not under the email field';
      await t.click(go); await t.sleep(400);
      const send = t.logged.filter((x) => x[0] === 'send').at(-1);
      if (send?.[2] !== 5 || send?.[3] !== true) return 'values: ' + JSON.stringify(send);
      if (last(t)?.[0] !== 'done' || t.$('.gk-field__err')) return 'onSuccess not called or errors left';
      if (!t.$('form.fx-form.gk-form')) return 'a re-render dropped the wiring';
    },
  },
  {
    name: 'Rating · controlled',
    render: ({ log }) => <RatingControlled log={log} />,
    check: async (root, t) => {
      const el = t.$('[data-gecko="Rating"] > *');
      if (!el) return 'nothing mounted';
      if (t.$$('[data-gecko="Rating"] .gk-rt__stars > .gk-rt__s').length !== 5 || !t.$('[data-gecko="Rating"] .gk-rt__word')) return 'markup differs from rating()';
      await t.click('.set5'); await t.sleep(100);
      if (t.$('output.fx')!.textContent !== '5') return 'state did not change';
      if (t.logged.length) return 'a value from props called onChange';
      if (t.$('[data-gecko="Rating"] > *') !== el) return 'remounted on a value change';
      await t.click('.refset'); await t.sleep(80);
      if (last(t)?.[1] !== 1) return 'ref.set() did not call onChange with 1';
      await t.click('.ro'); await t.sleep(80);
      if (t.$('[data-gecko="Rating"] > *') !== el) return 'remounted on readOnly';
    },
  },
  { name: 'Rating · read-only', render: () => <Rating defaultValue={4.3} readOnly className="mine" />, check: (r, t) => (t.$('.mine') ? '' : 'className not applied') },
  {
    name: 'MultiSelect · controlled',
    render: ({ log }) => <MultiControlled log={log} />,
    check: async (root, t) => {
      const ms = t.$('.gk-ms');
      if (!ms || !t.$('.gk-ms .gk-ms__field .gk-ms__input[role="combobox"]') || !t.$('.gk-ms .gk-ms__list[role="listbox"]')) return 'markup differs from multiSelect()';
      if (t.$$('.gk-ms__chip').length !== 1) return 'value not shown as one chip';
      const input = t.$('.gk-ms__input')!;
      input.focus();
      await t.key(input, 'ArrowDown'); await t.key(input, 'ArrowDown'); await t.key(input, 'Enter'); await t.sleep(120);
      if (!t.logged.length || (t.logged[0][0] as string[]).length !== 2) return 'Enter did not add a pick: ' + JSON.stringify(t.logged);
      if (t.$('output.fx')!.textContent !== t.logged[0][0]!.toString()) return 'onChange value not kept';
      await t.click('.only-nok'); await t.sleep(500);
      if (t.$('.gk-ms') !== ms) return 'remounted on a value change';
      const chips = t.$$('.gk-ms__chip:not(.gk-is-gone)');
      if (chips.length !== 1 || chips[0].dataset.v !== 'nok') return 'value change not applied in place';
    },
  },
  {
    name: 'MultiSelect · uncontrolled, ref',
    render: () => <MultiRef />,
    check: async (root, t) => {
      if (t.$$('.gk-ms__chip').length !== 2 || !t.$('.gk-ms.gk-is-full')) return 'defaultValue / max not applied';
      await t.click('.clear'); await t.sleep(600);
      if (t.$$('.gk-ms__chip:not(.gk-is-gone)').length) return 'ref.clear() did not clear';
    },
  },
  {
    name: 'Combobox · controlled',
    render: ({ log }) => <ComboControlled log={log} />,
    check: async (root, t) => {
      const cb = t.$('.gk-cb'), input = t.$<HTMLInputElement>('.gk-cb__input[role="combobox"]');
      if (!cb || !input || !t.$('.gk-cb__label')) return 'markup differs from combobox()';
      if (input.value !== 'Thailand') return 'value not shown: ' + input.value;
      input.focus(); input.value = '';
      await t.type(input, 'Viet'); await t.sleep(250);
      await t.key(input, 'ArrowDown'); await t.key(input, 'Enter'); await t.sleep(200);
      if (last(t)?.[0] !== 'vn') return 'typing + Enter did not pick Vietnam: ' + JSON.stringify(t.logged);
      await t.click('.jp'); await t.sleep(150);
      if (t.$('.gk-cb') !== cb) return 'remounted on a value change';
      if (input.value !== 'Japan') return 'value change not applied: ' + input.value;
    },
  },
  {
    name: 'TagsInput · controlled',
    render: ({ log }) => <TagsControlled log={log} />,
    check: async (root, t) => {
      const ti = t.$('.gk-ti'), input = t.$<HTMLInputElement>('.gk-ti__input');
      if (!ti || !input || t.$$('.gk-ti__tag').length !== 1 || !t.$('.gk-ti__count')) return 'markup differs from tagsInput()';
      await t.type(input, 'helmet,'); await t.sleep(150);
      if (JSON.stringify(last(t)?.[0]) !== '["design","helmet"]') return 'comma did not add a tag: ' + JSON.stringify(t.logged);
      if (t.$$('.gk-ti__tag:not(.gk-is-gone)').length !== 2) return 'tag not drawn';
      await t.click('.reset'); await t.sleep(100);
      if (t.$('.gk-ti') !== ti) return 'remounted on a value change';
      if (t.$$('.gk-ti__tag .gk-ti__text').map((x) => x.textContent).join() !== 'bug,mobile') return 'value change not applied in place';
      if (t.logged.length !== 1) return 'a value from props called onChange';
    },
  },
  {
    name: 'RangeSlider · controlled',
    render: ({ log }) => <RangeControlled log={log} />,
    check: async (root, t) => {
      const thumbs = t.$$('.gk-rs__thumb[role="slider"]');
      if (thumbs.length !== 2) return 'markup differs from rangeSlider()';
      await t.key(thumbs[1], 'ArrowRight'); await t.sleep(120);
      if (t.$('output.fx')!.textContent !== '200-850') return 'ArrowRight did not move the high thumb: ' + t.$('output.fx')!.textContent;
      await t.click('.cheap'); await t.sleep(600);
      if (t.$$('.gk-rs__thumb')[1] !== thumbs[1]) return 'remounted on a value change';
      if (thumbs[1].getAttribute('aria-valuenow') !== '300') return 'value change not applied: ' + thumbs[1].getAttribute('aria-valuenow');
      if (t.logged.length !== 1) return 'a value from props called onChange';
    },
  },
  {
    name: 'Stepper · controlled',
    render: ({ log }) => <StepperControlled log={log} />,
    check: async (root, t) => {
      const val = t.$('.gk-st .gk-st__val[role="spinbutton"]');
      if (!val || t.$$('.gk-st__btn').length !== 2) return 'markup differs from stepper()';
      await t.click(t.$$('.gk-st__btn')[1]); await t.sleep(80);
      if (t.$('output.fx')!.textContent !== '3' || last(t)?.[0] !== 3) return '+ did not step up';
      await t.click('.seven'); await t.sleep(80);
      if (t.$('.gk-st__val') !== val || val.getAttribute('aria-valuenow') !== '7') return 'value change not applied in place';
      if (t.logged.length !== 1) return 'a value from props called onChange';
      await t.click('.max3'); await t.sleep(80);
      if (val.getAttribute('aria-valuenow') !== '3' || t.$('output.fx')!.textContent !== '3') return 'max change did not pull the value in';
    },
  },
  {
    name: 'RadioCards · controlled',
    render: ({ log }) => <RadioControlled log={log} />,
    check: async (root, t) => {
      const fs = t.$('fieldset.gk-rcards[role="radiogroup"]');
      const inputs = t.$$<HTMLInputElement>('.gk-rcard input[type="radio"]');
      if (!fs || inputs.length !== 3 || !t.$('legend.gk-rcards__legend') || !t.$('.gk-rcard__badge')) return 'markup differs from radioCards()';
      if (!inputs[0].checked || !inputs[2].disabled) return 'value / disabled not applied';
      await t.click(inputs[1]); await t.sleep(60);
      if (last(t)?.[0] !== 'big' || last(t)?.[1] !== 'Scooter 160') return 'click did not call onChange(value, option)';
      inputs[0].click(); await t.sleep(60);
      const n = t.logged.length;
      await t.click('.pick-big'); await t.sleep(60);
      if (t.$('fieldset.gk-rcards') !== fs || !inputs[1].checked) return 'value change not applied in place';
      if (t.logged.length !== n) return 'a value from props called onChange';
    },
  },
  {
    name: 'PricingToggle · controlled',
    render: ({ log }) => <PricingControlled log={log} />,
    check: async (root, t) => {
      const sw = t.$('.gk-pricing .gk-pricing__switch');
      if (!sw || t.$$('.gk-pricing__plan').length !== 2 || !t.$('.gk-pricing__plan.gk-is-featured .gk-pricing__tag')) return 'markup differs from pricingToggle()';
      await t.click('.gk-pricing__switch [data-v="year"]'); await t.sleep(80);
      if (t.$('output.fx')!.textContent !== 'year') return 'switch did not change the period';
      await t.click('.gk-pricing__go[data-plan="1"]');
      if (JSON.stringify(last(t)) !== '["select","shop","year"]') return 'onSelect(plan, period) wrong: ' + JSON.stringify(last(t));
      const n = t.logged.length;
      await t.click('.monthly'); await t.sleep(80);
      if (t.$('.gk-pricing__switch') !== sw || sw.querySelector('[aria-pressed="true"]')?.getAttribute('data-v') !== 'month') return 'value change not applied in place';
      if (t.logged.length !== n) return 'a value from props called onChange';
    },
  },
  {
    name: 'DateRange · controlled',
    render: ({ log }) => <DateControlled log={log} />,
    check: async (root, t) => {
      const cal = t.$('[data-gecko="DateRange"] > *');
      if (!cal || !t.$('.gk-rp__d')) return 'markup differs from dateRange()';
      const day = (s: string) => t.$<HTMLButtonElement>(`.gk-rp__d[data-n="${dayN(s)}"]`);
      if (!day('2026-12-04')?.className.includes('is-')) return 'value not painted';
      await t.click(day('2026-12-10')); await t.sleep(60);
      if ((last(t)?.[0] as any)?.start !== '2026-12-10' || (last(t)?.[0] as any)?.end !== null) return 'first click did not start a range';
      await t.click(day('2026-12-12')); await t.sleep(60);
      if (t.$('output.fx')!.textContent !== '2026-12-10/2026-12-12' || (last(t)?.[0] as any)?.count !== 3) return 'second click did not end the range';
      const n = t.logged.length;
      await t.click('.new-year'); await t.sleep(150);
      if (t.$('[data-gecko="DateRange"] > *') !== cal) return 'remounted on a value change';
      if (!day('2026-12-30')?.className.includes('is-')) return 'value change not painted';
      if (t.logged.length !== n) return 'a value from props called onChange';
    },
  },
  {
    name: 'DateRange · single, uncontrolled',
    render: ({ log }) => <DateRange mode="single" defaultValue="2027-02-14" onChange={(v) => log(v.start)} />,
    check: async (root, t) => {
      await t.click(t.$(`.gk-rp__d[data-n="${dayN('2027-02-20')}"]`)); await t.sleep(60);
      if (last(t)?.[0] !== '2027-02-20') return 'single pick did not call onChange';
    },
  },
  {
    name: 'TimePicker · slots, controlled',
    render: ({ log }) => <TimeControlled log={log} />,
    check: async (root, t) => {
      const tp = t.$('.gk-tp.gk-tp--slots');
      const slot = (s: string) => { const [hh, mm] = s.split(':').map(Number); return t.$<HTMLButtonElement>(`.gk-tp__slot[data-t="${hh * 60 + mm}"]`)!; };
      if (!tp || !slot('09:00')) return 'markup differs from timePicker()';
      if (slot('10:00').getAttribute('aria-pressed') !== 'true' || !slot('12:00').disabled) return 'value / disabled not applied';
      await t.click(slot('09:30')); await t.sleep(60);
      if (last(t)?.[0] !== '09:30' || t.$('output.fx')!.textContent !== '09:30') return 'click did not pick 09:30';
      const n = t.logged.length;
      await t.click('.eleven'); await t.sleep(80);
      if (t.$('.gk-tp') !== tp || slot('11:00').getAttribute('aria-pressed') !== 'true') return 'value change not applied in place';
      if (t.logged.length !== n) return 'a value from props called onChange';
      await t.click('.take'); await t.sleep(80);
      if (!slot('12:30').disabled) return 'disabled change not applied';
    },
  },
  {
    name: 'TimePicker · wheel',
    render: () => <TimePicker defaultValue="14:30" />,
    check: (root, t) => (t.$$('.gk-tp.gk-tp--wheel .gk-tp__col[role="spinbutton"]').length === 2 ? '' : 'markup differs from timePicker() wheel'),
  },
  {
    name: 'SubscribeForm',
    render: ({ log }) => <SubscribeForm icon="mail" words={{ button: 'Join' }} onSubmit={(email) => { log(email); return new Promise((ok) => setTimeout(() => ok('Welcome!'), 50)); }} />,
    check: async (root, t) => {
      const form = t.$<HTMLFormElement>('form.gk-subscribe'), input = t.$<HTMLInputElement>('.gk-subscribe__input');
      if (!form || !input || !t.$('.gk-subscribe__ic') || t.$('.gk-subscribe__go-text')!.textContent !== 'Join') return 'markup differs from subscribeForm()';
      await t.type(input, 'ploy@'); form.requestSubmit(); await t.sleep(80);
      const state = () => form.dataset.state as string;
      if (state() !== 'bad' || t.logged.length) return 'a bad email was sent';
      await t.type(input, 'example.com'); form.requestSubmit(); await t.sleep(300);
      if (last(t)?.[0] !== 'ploy@example.com') return 'onSubmit not called with the email';
      if (state() !== 'done') return 'did not show the thanks: ' + state();
    },
  },
  {
    name: 'AuthForm · controlled mode',
    render: ({ log }) => <AuthControlled log={log} />,
    check: async (root, t) => {
      const form = t.$<HTMLFormElement>('form.gk-auth');
      if (!form || !t.$('.gk-auth__switch.gk-seg') || !t.$('.gk-auth [name="email"]') || !t.$('.gk-auth .gk-pwm__eye')) return 'markup differs from authForm()';
      await t.click('.gk-auth__switch [data-v="up"]'); await t.sleep(80);
      const mode = () => form.dataset.mode as string;
      if (last(t)?.[1] !== 'up' || mode() !== 'up' || t.$('output.fx')!.textContent !== 'up') return 'switch did not change the mode';
      await t.click('.to-in'); await t.sleep(80);
      if (t.$('form.gk-auth') !== form || mode() !== 'in') return 'mode change not applied in place';
      form.requestSubmit(); await t.sleep(80);
      if (!t.$('.gk-auth .gk-field.gk-is-bad') || t.logged.some((x) => x[0] === 'submit')) return 'an empty form was sent';
      await t.type('.gk-auth [name="email"]', 'nok@example.com'); await t.type('.gk-auth [name="password"]', 'kettle-2024');
      form.requestSubmit(); await t.sleep(120);
      if (!t.logged.some((x) => x[0] === 'submit' && x[1] === 'nok@example.com')) return 'onSubmit not called';
    },
  },
  {
    name: 'PasswordToggle',
    render: ({ log }) => <PasswordToggle name="password" defaultValue="kettle-2024" autoComplete="current-password" onToggle={(s) => log(s)} />,
    check: async (root, t) => {
      const input = t.$<HTMLInputElement>('.gk-pwm__wrap > input.gk-input[name="password"]'), eye = t.$('.gk-pwm__wrap > button.gk-pwm__eye');
      if (!input || !eye || !eye.querySelector('.gk-pwm__slash')) return 'markup differs from passwordToggle()';
      if (input.type !== 'password' || eye.getAttribute('aria-controls') !== input.id) return 'should start hidden and point at the input';
      await t.click(eye); await t.sleep(60);
      if ((input.type as string) !== 'text' || last(t)?.[0] !== true || !eye.classList.contains('gk-is-on') || eye.getAttribute('aria-label') !== 'Hide password') return 'click did not show the letters';
    },
  },
  {
    name: 'PasswordMeter · controlled',
    render: ({ log }) => <MeterControlled log={log} />,
    check: async (root, t) => {
      const input = t.$<HTMLInputElement>('#fx-pw');
      if (!input || !t.$('.gk-pwm[data-level="empty"]') || t.$$('.gk-pwm__rule').length !== 4 || !t.$('.gk-pwm__wrap > .gk-pwm__eye')) return 'markup differs from passwordMeter()';
      await t.type(input, 'Blue-kettle-42'); await t.sleep(120);
      if (last(t)?.[0] !== 'strong' || last(t)?.[1] !== true) return 'typing did not reach strong: ' + JSON.stringify(t.logged);
      await t.click('.lvl');
      if (JSON.stringify(last(t)) !== '["ref","strong"]') return 'ref.level wrong';
      await t.click('.wipe'); await t.sleep(80);
      if (input.value !== '' || !t.$('.gk-pwm[data-level="empty"]')) return 'clearing the value did not reset the meter';
    },
  },
  {
    name: 'SignaturePad',
    render: ({ log }) => <SignatureDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.gk-sig canvas.gk-sig__pad') || !t.$('.gk-sig .gk-sig__guide') || t.$$('.gk-sig .gk-sig__tool').length !== 2) return 'markup differs from signaturePad()';
      await t.click('.load'); await t.sleep(60);
      if (JSON.stringify(last(t)) !== '["empty",false]' || !t.$('.gk-sig.gk-is-signed')) return 'fromJSON did not sign it';
      await t.click('.lock'); await t.sleep(60);
      if (!t.$('.gk-sig.gk-is-readonly')) return 'readOnly not applied';
      if (!t.$('.gk-sig.gk-is-signed')) return 'the signature was lost when readOnly changed';
    },
  },
  {
    name: 'PhotoUpload · value',
    render: ({ log }) => <PhotoDemo log={log} />,
    check: async (root, t) => {
      const pu = t.$('.gk-pu');
      if (!pu || !t.$('.gk-pu__grid .gk-pu__add') || t.$$('.gk-pu__tile').length !== 1) return 'markup differs from photoUpload() / value not shown';
      await t.click('.two'); await t.sleep(80);
      if (t.$('.gk-pu') !== pu || t.$$('.gk-pu__tile').length !== 2) return 'value change not applied in place';
      const file = await tinyPng();
      const input = t.$<HTMLInputElement>('.gk-pu__input')!;
      const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change'));
      await t.sleep(400);
      if (t.$$('.gk-pu__tile').length !== 3) return 'adding a file did not add a tile';
      if (!t.logged.some((x) => x[0] === 'items' && x[1] === 3)) return 'onChange not called with 3 items';
    },
  },
  {
    name: 'FileDrop',
    render: ({ log }) => <FileDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('button.gk-fd__zone')) return 'markup differs from fileDrop()';
      await t.click('.add'); await t.sleep(500);
      if (t.$$('.gk-fd__row').length !== 2) return 'rows not added';
      if (!t.logged.some((x) => String(x[0]).startsWith('done,error') || x[0] === 'done,error')) return 'upload / reject not reported: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Wizard · React steps',
    render: ({ log }) => <WizardDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.gk-wz.gk-wz--steps') || t.$$('.gk-wz__step').length !== 3) return 'markup differs from wizard()';
      if (!t.$('.gk-wz__panel[data-i="0"] .gk-wz__body .fx-wz-name') || !t.$('.gk-wz__panel[data-i="1"] .gk-wz__body .fx-wz-days')) return 'React content not inside the panels';
      await t.click('.gk-wz__next'); await t.sleep(200);
      if (t.logged.length || !t.$('.gk-wz__panel[data-i="0"] .gk-wz__err')!.textContent) return 'an empty required field passed';
      await t.type('.fx-wz-name', 'Somchai'); await t.click('.gk-wz__next'); await t.sleep(700);
      if (JSON.stringify(last(t)) !== '["step",1]') return 'Next did not move to step 2';
      await t.click('.gk-wz__next'); await t.sleep(200);
      if (!t.$('.gk-wz__panel[data-i="1"] .gk-wz__err')!.textContent.includes('3 days')) return 'validate() message not shown';
      await t.click('.more-days'); await t.sleep(30);
      if (t.$('.fx-wz-days b')!.textContent !== '3') return 'React state inside a panel did not update';
      await t.click('.gk-wz__next'); await t.sleep(700);
      if (JSON.stringify(last(t)) !== '["step",2]') return 'validate() used an old closure';
      await t.click('.gk-wz__next'); await t.sleep(700);
      const fin = t.logged.find((x) => x[0] === 'finish');
      if (!fin || (fin[1] as any).rider !== 'Somchai') return 'onFinish not called with the values';
      if (t.$('.gk-wz__fin')!.hidden) return 'finish panel not shown';
    },
  },
  {
    name: 'Wizard · controlled index',
    render: ({ log }) => <WizardIndex log={log} />,
    check: async (root, t) => {
      const wz = t.$('.gk-wz.gk-wz--bar');
      if (!wz) return 'bar header missing';
      await t.click('.go2'); await t.sleep(700);
      if (t.$('.gk-wz') !== wz || t.$('.gk-wz__panel[data-i="1"]')!.hidden) return 'index change not applied in place';
    },
  },
  {
    name: 'useValidation',
    render: ({ log }) => <ValidationDemo log={log} />,
    check: async (root, t) => {
      await t.click('.fx-join'); await t.sleep(60);
      if (last(t)?.[0] !== false || t.$$('.gk-field.gk-is-bad').length !== 2) return 'empty fields not marked';
      if (t.$('.fx-email')!.getAttribute('aria-invalid') !== 'true') return 'aria-invalid missing';
      await t.type('.fx-name', 'Ploy'); await t.sleep(30);
      if (t.$$('.gk-field.gk-is-bad').length !== 1) return 'live check did not clear the fixed field';
      await t.type('.fx-email', 'ploy@example.com');
      await t.click('.fx-join'); await t.sleep(30);
      if (last(t)?.[0] !== true || (last(t)?.[1] as any)?.email !== 'ploy@example.com') return 'valid form not accepted';
    },
  },
  {
    name: 'InlineEdit · controlled',
    render: ({ log }) => <ControlledInline log={log} />,
    check: async (root, t) => {
      const v = t.$('button.gk-inline__view')!;
      if (!t.$('.mine > .gk-inline') || !v || t.$('.gk-inline__text')!.textContent !== 'Honda Click 160') return 'view markup wrong';
      await t.click(v); await t.sleep(400);
      const inp = t.$<HTMLInputElement>('.gk-inline__input')!;
      if (!t.$('.gk-inline')!.classList.contains('gk-is-editing') || document.activeElement !== inp) return 'click did not start editing';
      setField(inp, '   '); await t.key(inp, 'Enter'); await t.sleep(400);
      if (!/Needs a name/.test(t.$('.gk-inline__msg')!.textContent || '')) return 'validate message not shown';
      if (t.logged.length) return 'refused text was saved';
      setField(inp, 'Honda PCX'); await t.key(inp, 'Enter'); await t.sleep(500);
      if (t.$('output')!.textContent !== 'Honda PCX' || t.$('.gk-inline__text')!.textContent !== 'Honda PCX') return 'save did not reach state: ' + t.$('output')!.textContent;
      await t.click('.server'); await t.sleep(100);
      if (t.$('.gk-inline__text')!.textContent !== 'Yamaha NMAX') return 'a new value did not show';
      if (t.logged.length !== 1) return 'onChange fired for a prop change';
      await t.click(t.$('button.gk-inline__view')!); await t.sleep(300);
      setField(t.$<HTMLInputElement>('.gk-inline__input')!, 'nope'); await t.key('.gk-inline__input', 'Escape'); await t.sleep(400);
      if (t.$('.gk-inline__text')!.textContent !== 'Yamaha NMAX') return 'Escape did not cancel';
    },
  },
  {
    name: 'MentionInput · @ list and mentions',
    render: ({ log }) => <MentionInput people={MENTION_TEAM} defaultValue="" placeholder="Write a note" onChange={(text, m) => log(text, m.map((x) => x.id).join())} />,
    check: async (root, t) => {
      const ta = t.$<HTMLTextAreaElement>('textarea.gk-mention__input')!;
      if (!ta || ta.getAttribute('role') !== 'combobox' || !t.$('.gk-mention__back')) return 'markup wrong';
      ta.focus(); setField(ta, 'Ask @ma'); await t.sleep(250);
      const items = t.$$('.gk-mention__item');
      if (!items.length || !/Mali/.test(items[0].textContent || '')) return 'the list did not filter to Mali: ' + items.length;
      if (ta.getAttribute('aria-expanded') !== 'true') return 'aria-expanded not true';
      await t.key(ta, 'Enter'); await t.sleep(300);
      if (!/^Ask @Mali Chan\s$/.test(ta.value)) return 'Enter did not insert the name: ' + JSON.stringify(ta.value);
      if (!t.$('mark.gk-mention__tag')) return 'no pill drawn';
      const last = t.logged[t.logged.length - 1];
      if (last?.[1] !== 'u2') return 'mentions not reported: ' + JSON.stringify(last);
    },
  },
  {
    name: 'MoneyInput · controlled',
    render: ({ log }) => <ControlledMoney log={log} />,
    check: async (root, t) => {
      const inp = t.$<HTMLInputElement>('input.gk-money__input')!;
      const val = () => inp.value;
      if (!inp || !t.$('.gk-money__sign') || val() !== '250.00') return 'markup / first value wrong: ' + val();
      inp.focus(); setField(inp, '1234567.8'); await t.sleep(50);
      if (val() !== '1,234,567.8') return 'not grouped while typing: ' + val();
      inp.blur(); await t.sleep(400);
      if (val() !== '100,000.00' || t.$('output')!.textContent !== '100000') return 'max not kept on blur: ' + val() + ' / ' + t.$('output')!.textContent;
      await t.click('.server'); await t.sleep(100);
      if (val() !== '1,500.00') return 'a new value did not show: ' + val();
    },
  },
  {
    name: 'PhoneInput · pattern and complete',
    render: ({ log }) => <PhoneInput prefix="+66" onChange={(d) => log('change', d)} onComplete={(d) => log('done', d)} />,
    check: async (root, t) => {
      const inp = t.$<HTMLInputElement>('input.gk-phone__input')!;
      if (!inp || t.$('.gk-phone__prefix')!.textContent !== '+66') return 'markup wrong';
      inp.focus(); setField(inp, '0812345678'); await t.sleep(400);
      if (inp.value !== '081-234-5678') return 'not shaped: ' + inp.value;
      if (!t.$('.gk-phone')!.classList.contains('gk-is-full')) return 'not marked complete';
      if (!t.logged.some((x) => x[0] === 'done' && x[1] === '0812345678')) return 'onComplete: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'InspectPins · controlled',
    render: ({ log }) => <PinsControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="InspectPins"] > *');
      if (!box || !t.$('.gk-ip .gk-ip__pic')) return 'markup differs from inspectPins()';
      if (t.$$('.gk-ip__pin').length !== 2) return 'pins: ' + t.$$('.gk-ip__pin').length;
      if (t.$$('.gk-ip__list > li').length !== 2) return 'the list does not show the pins';
      await t.key('.gk-ip__pic', 'Enter'); await t.sleep(400);
      if (t.$$('.gk-ip__pin').length !== 3 || t.logged[0]?.[0] !== 3) return 'Enter did not drop a pin: ' + JSON.stringify(t.logged);
      if (!/^p1,p2,/.test(t.$('output')!.textContent || '')) return 'new pin not in state: ' + t.$('output')!.textContent;
      await t.key('.gk-ip__pic', 'Escape'); await t.sleep(300);
      const n = t.logged.length;
      await t.click('.server'); await t.sleep(500);
      if (t.$$('.gk-ip__pin').length !== 1 || !t.$('.gk-ip__pin[data-id="p9"]')) return 'a new value was not applied: ' + t.$$('.gk-ip__pin').length;
      if (t.$('[data-gecko="InspectPins"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onChange';
    },
  },
  {
    name: 'PhotoOrder · controlled',
    render: ({ log }) => <PhotosControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="PhotoOrder"] > *');
      const ids = () => t.$$('.gk-pord__tile').map((x) => x.dataset.id).join();
      if (!box || !t.$('.gk-pord .gk-pord__add')) return 'markup differs from photoOrder()';
      if (ids() !== 'front,side,seat') return 'tiles: ' + ids();
      const cv = t.$$('.gk-pord__tile')[2].querySelector<HTMLElement>('.gk-pord__cv');
      if (!cv) return 'no Make cover button';
      await t.click(cv); await t.sleep(700);
      if (t.logged[0]?.[0] !== 'seat,front,side' || t.$('output')!.textContent !== 'seat,front,side') return 'Make cover did not reach state: ' + JSON.stringify(t.logged);
      if (ids() !== 'seat,front,side') return 'tiles not moved: ' + ids();
      const n = t.logged.length;
      await t.click('.server'); await t.sleep(700);
      if (ids() !== 'seat,front') return 'a new value was not applied: ' + ids();
      if (t.$('[data-gecko="PhotoOrder"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onChange';
    },
  },
  {
    name: 'AdBooking · controlled',
    render: ({ log }) => <BookingControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="AdBooking"] > *');
      if (!box || t.$$('.gk-adb__zone').length !== 3) return 'markup differs from adBooking()';
      const on = () => t.$('.gk-adb__zone[aria-pressed="true"]')?.dataset.id;
      if (on() !== 'top') return 'value spot not chosen: ' + on();
      await t.click('.gk-adb__zone[data-id="side"]'); await t.sleep(300);
      if (t.logged[0]?.[0] !== 'side' || !/^side:/.test(t.$('output')!.textContent || '')) return 'picking a spot did not reach state: ' + JSON.stringify(t.logged);
      const n = t.logged.length;
      await t.click('.server'); await t.sleep(400);
      if (on() !== 'feed') return 'a new value was not applied: ' + on();
      if (t.$('[data-gecko="AdBooking"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onChange: ' + JSON.stringify(t.logged.slice(n));
    },
  },
  {
    name: 'BoostPicker · controlled',
    render: ({ log }) => <BoostControlled log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="BoostPicker"] > *');
      if (!box || t.$$('.gk-bo__plan').length !== 3) return 'markup differs from boostPicker()';
      const on = () => t.$('.gk-bo__plan[aria-checked="true"]')?.dataset.id;
      if (on() !== '3d') return 'value plan not chosen: ' + on();
      if (!t.$('.gk-bo .gk-lst')) return 'no listing preview';
      await t.click('.gk-bo__plan[data-id="7d"]'); await t.sleep(300);
      if (t.logged[0]?.[0] !== '7d' || t.$('output')!.textContent !== '7d') return 'picking a plan did not reach state: ' + JSON.stringify(t.logged);
      const n = t.logged.length;
      await t.click('.server'); await t.sleep(400);
      if (on() !== '30d') return 'a new value was not applied: ' + on();
      if (t.$('[data-gecko="BoostPicker"] > *') !== box) return 'remounted on a value change';
      if (t.logged.length !== n) return 'a value from props called onChange';
      await t.click('.gk-bo__buy'); await t.sleep(300);
      if (t.logged.at(-1)?.[0] !== 'buy' || t.logged.at(-1)?.[1] !== '30d') return 'onBuy: ' + JSON.stringify(t.logged.at(-1));
    },
  },
] satisfies Fixture[];
