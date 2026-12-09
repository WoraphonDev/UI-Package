import type { VNodeChild } from 'vue';
import type { GeckoComponent, IconLike, DefaultSlot, ModelProps } from './core.js';

type Tone = 'good' | 'warn' | 'bad' | 'accent' | 'plain' | (string & {});
type AvatarTone = 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {});
type Slot<P = {}> = (props: P) => VNodeChild;

export interface SpinnerProps {
  /** px (number) or any CSS length; the loader is 1em, so it follows the text size by default. */
  size?: number | string;
  tone?: 'accent' | 'ink' | 'muted' | 'good' | 'warn' | 'bad' | 'current';
  /** Seconds per turn (1). */
  speed?: number | string;
  /** The faint ring behind the arc (true). */
  track?: boolean;
  /** Text beside (or under, with stack) the loader. */
  label?: string;
  stack?: boolean;
  words?: { loading?: string };
  /** Hide it from screen readers (inside a busy button). */
  decorative?: boolean;
}
/** <Spinner :size="28" label="Loading bookings…" /> */
export const Spinner: GeckoComponent<SpinnerProps>;

export interface ButtonProps {
  variant?: 'primary' | 'ghost' | 'danger' | 'soft' | (string & {});
  size?: 'sm' | 'lg' | (string & {});
  /** An icon before the label. */
  icon?: IconLike;
  /** An icon after the label. */
  iconRight?: IconLike;
  /** Full width. */
  block?: boolean;
  /** Leans toward the pointer. */
  magnetic?: boolean;
  /** Locks the button and shows a spinner. */
  busy?: boolean;
  /** The label while busy. */
  busyText?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}
/** <Button variant="primary" icon="check" @click="save">Save</Button> */
export const Button: GeckoComponent<ButtonProps, DefaultSlot>;

export interface IconButtonProps {
  /** The icon: a name ('bell'), a component or a VNode. */
  icon: IconLike;
  /** What it does, read by screen readers (aria-label). */
  label: string;
  size?: 'sm' | (string & {});
  /** On/off button (aria-pressed); use v-model:pressed. */
  pressed?: boolean;
  /** On/off button that keeps its own state, starting here. */
  defaultPressed?: boolean;
  'onUpdate:pressed'?: (pressed: boolean) => void;
  /** Runs when an on/off button is pressed. */
  onChange?: (pressed: boolean, event: MouseEvent) => void;
  /** Runs first; call event.preventDefault() to keep the pressed state as it is. */
  onClick?: (event: MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}
/** <IconButton icon="bell" label="Notifications" />, <IconButton icon="heart" label="Favourite" v-model:pressed="fav" /> */
export const IconButton: GeckoComponent<IconButtonProps, DefaultSlot>;

export interface TagProps {
  /** Colour: good | warn | bad | accent | plain (default). */
  tone?: Tone;
  /** The small dot before the text (default true). */
  dot?: boolean;
  /** An icon instead of the dot. */
  icon?: IconLike;
}
/** <Tag tone="good">Paid</Tag> */
export const Tag: GeckoComponent<TagProps, DefaultSlot>;

export interface BadgeProps {
  /** 'accent' fills it with the accent colour. */
  tone?: 'accent' | (string & {});
}
/** <Badge tone="accent">3</Badge> */
export const Badge: GeckoComponent<BadgeProps, DefaultSlot>;

/** A person for Avatar, AvatarGroup and Cell. */
export interface Person {
  /** Full name (the tooltip; initials come from it). */
  name?: string;
  /** Initials to show instead of the ones from name. */
  ini?: string;
  /** Colour: indigo teal rose amber violet green slate sky. */
  tone?: AvatarTone;
}
export interface AvatarProps extends Person {
  size?: 'sm' | 'lg' | (string & {});
  /** A green "online" dot. */
  online?: boolean;
}
/** <Avatar name="Pim Wong" tone="teal" /> — no name and no ini: an empty "open slot". */
export const Avatar: GeckoComponent<AvatarProps>;

export interface AvatarGroupProps {
  /** The people; an id (or the name) keys each one. */
  people: (Person & { id?: string | number })[];
  /** How many to show before "+N" (default 4). */
  max?: number;
}
/** <AvatarGroup :people="team" :max="4" /> */
export const AvatarGroup: GeckoComponent<AvatarGroupProps>;

export interface CellProps extends Person {
  /** The small line under the name (role, email…), or the #sub slot. */
  sub?: string | number;
  online?: boolean;
}
/** <Cell name="Pim Wong" tone="teal" sub="Mechanic" /> */
export const Cell: GeckoComponent<CellProps, { sub?: Slot }>;

export interface CardHeadProps {
  /** The heading (or the #title slot). */
  title?: string | number;
  /** Small line under the title (or #sub). */
  sub?: string | number;
  /** Text on the right; use the #right slot for buttons, chips… */
  right?: string | number;
}
type HeadSlots = { title?: Slot; sub?: Slot; right?: Slot };
/** <CardHead title="Today" sub="12 bookings"><template #right>…</template></CardHead> */
export const CardHead: GeckoComponent<CardHeadProps, HeadSlots>;

export interface CardProps extends CardHeadProps {
  /** No padding, so a table or list reaches the edges. */
  flush?: boolean;
  /** Rises a little when the mouse is over it. */
  lift?: boolean;
}
/** <Card title="Today" sub="12 bookings" lift>…</Card> — the head shows when there is a title (prop or #title). */
export const Card: GeckoComponent<CardProps, HeadSlots & DefaultSlot>;

export interface KpiProps {
  /** Small caption on top (or #label). */
  label?: string | number;
  /** The big number (or #value). */
  value?: string | number;
  /** Small line under it (or #sub). */
  sub?: string | number;
  /** accent: tinted tile; good / bad: coloured number. */
  tone?: 'accent' | 'good' | 'bad' | (string & {});
}
/** <Kpi label="Revenue" value="฿48,250" sub="This month" /> */
export const Kpi: GeckoComponent<KpiProps, { label?: Slot; value?: Slot; sub?: Slot }>;

export interface EmptyProps {
  /** Icon name, component or VNode (default 'inbox'). */
  icon?: IconLike;
  /** The heading (or #title). */
  title?: string;
  /** A line of text under it (or #body). */
  body?: string;
  /** Content under the text, e.g. a button (or #action). */
  action?: VNodeChild;
}
/** <Empty icon="search" title="No bikes match" body="Try a shorter word."><template #action>…</template></Empty> */
export const Empty: GeckoComponent<EmptyProps, { title?: Slot; body?: Slot; action?: Slot } & DefaultSlot>;

export interface TableColumn<R = any> {
  /** Field of the row to show (and the key of the column; #cell-<key> / #head-<key> slots use it). */
  key: string;
  /** Column title (default: key). */
  title?: string;
  /** 'right' for numbers. */
  align?: 'left' | 'right';
  /** Draw the cell from code (a slot is usually nicer): text or a VNode, never HTML. */
  render?: (row: R, index: number) => VNodeChild;
  /** Class on the column's <th> and <td>s. */
  class?: string;
}
/** What a #cell / #cell-<key> slot gets. */
export interface TableCellSlotProps<R = any> {
  row: R;
  column: TableColumn<R>;
  /** row[column.key] */
  value: any;
  index: number;
}
export interface TableProps<R = any> {
  /** Columns; with rows, the table draws its own head and body. Leave out to write <thead>/<tbody> in the default slot. */
  columns?: TableColumn<R>[];
  rows?: R[];
  /** A field name or function giving each row a stable key (default 'id'). */
  rowKey?: string | ((row: R, index: number) => string | number);
  /** Wrap in .gk-table-wrap so it scrolls sideways on small screens (default true). */
  wrap?: boolean;
  /** Rows slide in when they first appear (also rows added later). */
  slideRows?: boolean;
}
export type TableSlots = {
  /** Your own <thead> / <tbody> (without columns). */
  default?: () => VNodeChild;
  /** Any cell; when it renders nothing, the plain value shows. */
  cell?: Slot<TableCellSlotProps>;
  /** Any column title. */
  head?: Slot<{ column: TableColumn }>;
  /** <tr>s for a <tfoot> (e.g. a total row). */
  foot?: () => VNodeChild;
} & { [cell: `cell-${string}`]: Slot<TableCellSlotProps> | undefined } & { [head: `head-${string}`]: Slot<{ column: TableColumn }> | undefined };
/** <Table :columns="[{ key: 'bike', title: 'Bike' }]" :rows="bookings"><template #cell-bike="{ row }">…</template></Table> */
export const Table: GeckoComponent<TableProps, TableSlots>;

export interface MeterProps {
  /** How full, 0 to 1. */
  value: number;
  tone?: 'good' | 'warn' | 'bad' | (string & {});
  /** Seconds before it starts filling the first time (default 0.15). */
  delay?: number;
}
/** <Meter :value="0.7" tone="good" /> */
export const Meter: GeckoComponent<MeterProps>;

export interface RingProps {
  /** How full, 0 to 1. */
  value: number;
  /** Width and height in px (default 56). */
  size?: number;
  /** Line thickness in px (default 6). */
  stroke?: number;
  /** In the middle, e.g. "72%" (or the #label slot). */
  label?: string | number;
}
/** <Ring :value="0.72" label="72%" /> */
export const Ring: GeckoComponent<RingProps, { label?: Slot }>;

export interface StepsProps {
  labels: (string | number)[];
  /** The current step, from 0; steps before it are done. */
  now: number;
}
/** <Steps :labels="['Bike', 'Dates', 'Pay']" :now="1" /> */
export const Steps: GeckoComponent<StepsProps, { label?: Slot<{ label: string | number; index: number }> }>;

export interface BarsProps {
  values: number[];
  /** The value of a full-height bar (default: the biggest value). */
  max?: number;
  /** A caption under each bar. */
  labels?: (string | number)[];
  /** The number above each bar. */
  showValues?: boolean;
  /** How a shown value is written (default: as is). */
  format?: (value: number, index: number) => VNodeChild;
  /** The tallest bar in full accent, the others lighter (default true). */
  highlightTop?: boolean;
  /** Chart height (default 210 px): px or any CSS length. */
  height?: number | string;
  /** What screen readers hear (default: the labels and values). */
  label?: string;
}
/** <Bars :values="[12, 30, 22]" :labels="['Mon', 'Tue', 'Wed']" show-values /> */
export const Bars: GeckoComponent<BarsProps>;

export interface FieldProps {
  /** The title above the control (or #label). */
  label?: string;
  /** A small line under the control (or #hint). */
  hint?: string;
  /** Red border and red hint. */
  invalid?: boolean;
}
/** <Field label="Email" hint="…"><Input v-model="email" type="email" /></Field> */
export const Field: GeckoComponent<FieldProps, { label?: Slot; hint?: Slot } & DefaultSlot>;

/** Attributes of a text box that fall through to the <input> / <textarea>. */
export interface TextBoxAttrs {
  placeholder?: string;
  name?: string;
  autocomplete?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  maxlength?: number | string;
  minlength?: number | string;
  autofocus?: boolean;
  inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
  /** The native input event (v-model already follows it). */
  onInput?: (event: Event) => void;
  /** The native change event (when the box is left after a change). */
  onChange?: (event: Event) => void;
  onKeyup?: (event: KeyboardEvent) => void;
}
/** v-model modifiers, as on a native input: v-model.trim, .number, .lazy. */
export interface TextModelProps<T> extends ModelProps<T> {
  modelModifiers?: { trim?: boolean; number?: boolean; lazy?: boolean };
}
export interface InputProps extends TextModelProps<string | number>, TextBoxAttrs {
  /** 'sm': 34px tall. */
  size?: 'sm' | (string & {});
  /** Default 'text'. */
  type?: string;
  pattern?: string;
  min?: number | string;
  max?: number | string;
  step?: number | string;
}
/** <Input v-model="email" type="email" placeholder="you@shop.com" /> */
export const Input: GeckoComponent<InputProps>;

export interface TextareaProps extends TextModelProps<string>, TextBoxAttrs {
  /** Grows with each line up to this many lines (true = 6), then scrolls. */
  autoGrow?: boolean | number;
  size?: 'sm' | (string & {});
  rows?: number | string;
}
/** <Textarea v-model="note" :rows="2" :auto-grow="6" /> */
export const Textarea: GeckoComponent<TextareaProps>;

export {};

export interface ImgProps {
  src: string;
  /** '' marks a decorative image. */
  alt?: string;
  /** The file's size in pixels: keeps its space before it loads. */
  width?: number | string;
  height?: number | string;
  /** '4/3' when width and height come from CSS. */
  ratio?: string | number;
  /** How wide it shows, e.g. '(max-width: 640px) 100vw, 400px'. */
  sizes?: string;
  /** The files to offer when an image loader is set. */
  widths?: number[];
  /** The page's main photo: load at once, high priority. */
  priority?: boolean;
  /** A colour or a tiny picture (data: URL) shown until the photo arrives. */
  placeholder?: string;
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  quality?: number;
  /** Per image; default: the one from setImageLoader(). null turns it off. */
  loader?: ((args: { src: string; width: number; quality?: number }) => string) | null;
}
/** <Img src="/a.jpg" alt="" :width="800" :height="600" priority /> — img(): keeps its space, lazy, srcset with a loader. */
export const Img: GeckoComponent<ImgProps>;

export interface IconSpriteProps {
  /** Only these icons (smaller); leave out for every icon, including ones added with register(). */
  names?: readonly string[];
}
/** <IconSprite :names="['search', 'pin']" /> once in the page: the shared icons for setIconMode('sprite') (from @gecko-ui-kit/icons). */
export const IconSprite: GeckoComponent<IconSpriteProps>;
