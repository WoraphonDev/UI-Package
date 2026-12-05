/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { Switch, Segmented, Checkbox, Tabs, Chips, Range, Swatch, SearchBox, Select, Otp, normOption } from '@gecko-ui-kit/vue';

const done = ref(false), tab = ref('all'), kind = ref('all'), shifts = ref<string[]>([]), days = ref(3), colour = ref('#5b4cf0'), q = ref(''), bike = ref('ebike'), code = ref('');
normOption(['a', 'A']).value.toUpperCase();

export const uses = [
  <Switch defaultValue label="Lights" />,
  <Segmented options={['list', 'grid']} defaultValue="grid" size="sm" />,
  <Checkbox modelValue={done.value} onUpdate:modelValue={(v: boolean) => (done.value = v)} label="Helmet returned" onChange={(v, e) => e.preventDefault()} />,
  <Tabs modelValue={tab.value} onUpdate:modelValue={(v: string) => (tab.value = v)} items={[['all', 'All'], ['late', 'Late', 3], { value: 'done', label: 'Done' }]} name="bookings" onChange={(v) => v.toUpperCase()} />,
  <Chips modelValue={kind.value} onUpdate:modelValue={(v: string) => (kind.value = v)} options={[['all', 'All'], ['scooter', 'Scooters', 'moto']]} />,
  <Chips multi modelValue={shifts.value} onUpdate:modelValue={(v: string[]) => (shifts.value = v)} options={['morning', 'day']} onChange={(vs) => vs.join()} />,
  <Range modelValue={days.value} onUpdate:modelValue={(v: number) => (days.value = v)} min={1} max={14} step={1} onChange={(v) => v.toFixed()} aria-label="Days" />,
  <Swatch modelValue={colour.value} onUpdate:modelValue={(v: string) => (colour.value = v)} aria-label="Label colour" />,
  <SearchBox modelValue={q.value} onUpdate:modelValue={(v: string) => (q.value = v)} placeholder="Search bikes…" size="sm" name="q" onSearch={(text, e) => e.key + text} class="grow" />,
  <Select modelValue={bike.value} onUpdate:modelValue={(v: string) => (bike.value = v)} name="bike" options={[{ group: 'Motor', options: [['scooter', 'Scooter 125', 'moto']] }, ['ebike', 'E-bike']]} onChange={(v, e) => e.type + v} />,
  <Otp modelValue={code.value} onUpdate:modelValue={(v: string) => (code.value = v)} length={6} split letters mask label="Invite code" onComplete={async (c, el) => c === '123456' && !!el} />,
  // @ts-expect-error min must be a number
  <Range min="one" />,
  // @ts-expect-error a multi Chips value is an array
  <Chips multi modelValue="morning" options={['morning']} />,
  // @ts-expect-error onSearch gets text first
  <SearchBox onSearch={(n: number) => n} />,
];
