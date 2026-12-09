/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref, h } from 'vue';
import {
  Button, Spinner, Img, IconSprite, IconButton, Tag, Badge, Avatar, AvatarGroup, Cell, CardHead, Card, Kpi, Empty, Table,
  Meter, Ring, Steps, Bars, Field, Input, Textarea, type TableColumn,
} from '@gecko-ui-kit/vue';

const fav = ref(false), email = ref(''), note = ref(''), days = ref(2);
type Booking = { id: number; bike: string; days: number };
const rows: Booking[] = [{ id: 1, bike: 'Scooter 125', days: 3 }];
const columns: TableColumn<Booking>[] = [{ key: 'bike', title: 'Bike' }, { key: 'days', title: 'Days', align: 'right', render: (r) => `${r.days} d` }];

export const uses = [
  <Button variant="primary" icon="check" busy busyText="Saving…">Save</Button>,
  <Spinner size="1.2em" tone="current" decorative />,
  <Img src="/a.jpg" alt="" width={400} height={300} priority sizes="100vw" />,
  <IconSprite names={['pin', 'star']} />,
  <IconButton icon="bell" label="Notifications" size="sm" onClick={(e: MouseEvent) => e.preventDefault()} />,
  <IconButton icon="heart" label="Favourite" pressed={fav.value} onUpdate:pressed={(v: boolean) => (fav.value = v)} onChange={(on, e) => e.preventDefault()} />,
  <Tag tone="good" dot={false} icon="clock">Paid</Tag>,
  <Badge tone="accent">3</Badge>,
  <Avatar name="Pim Wong" tone="teal" size="lg" online />,
  <AvatarGroup people={[{ id: 1, name: 'Pim Wong', tone: 'teal' }, { name: 'Tom Lee' }]} max={4} />,
  <Cell name="Tom Lee" tone="rose" sub="Mechanic" online />,
  <CardHead title="Today" sub="12 bookings" right="3 late" />,
  <Card title="Today" sub="12 bookings" flush lift class="mine">Body</Card>,
  <Kpi label="Revenue" value={48250} sub="This month" tone="good" />,
  <Empty icon="search" title="No bikes match" body="Try a shorter word." />,
  <Table columns={columns} rows={rows} rowKey={(r: Booking) => r.id} slideRows wrap={false} v-slots={{ cell: ({ row, value }: { row: Booking; value: unknown }) => `${row.bike}: ${value}`, foot: () => h('tr') }} />,
  <Meter value={0.7} tone="good" delay={0} />,
  <Ring value={0.72} size={80} stroke={8} label="72%" />,
  <Steps labels={['Bike', 'Dates', 'Pay']} now={1} />,
  <Bars values={[12, 30, 22]} labels={['Mon', 'Tue', 'Wed']} max={40} showValues format={(v) => `${v} h`} height="12rem" />,
  <Field label="Email" hint="We only use it for reminders." invalid><Input type="email" /></Field>,
  <Input modelValue={email.value} onUpdate:modelValue={(v) => (email.value = String(v))} modelModifiers={{ trim: true }} size="sm" placeholder="you@shop.com" onChange={(e: Event) => e.target} />,
  <Input type="number" modelValue={days.value} onUpdate:modelValue={(v) => (days.value = +v)} min={1} />,
  <Textarea modelValue={note.value} onUpdate:modelValue={(v: string) => (note.value = v)} autoGrow={6} rows={2} />,
  // @ts-expect-error value must be a number
  <Meter value="full" />,
  // @ts-expect-error people must be an array
  <AvatarGroup people="Pim" />,
  // @ts-expect-error autoGrow is lines or true
  <Textarea autoGrow="tall" />,
];
