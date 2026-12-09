import type * as React from 'react';
import type { IconLike } from './core.js';

type Tone = 'good' | 'warn' | 'bad' | 'accent' | 'plain' | (string & {});
type AvatarTone = 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {});
type SpanAttrs = React.HTMLAttributes<HTMLSpanElement>;

export interface SpinnerProps extends SpanAttrs {
  /** Size in px, or any CSS length ('1.2em' matches the text around it). The ring is 1em across. */
  size?: number | string;
  /** Colour; 'current' takes the text colour. Default 'accent'. */
  tone?: 'accent' | 'ink' | 'muted' | 'good' | 'warn' | 'bad' | 'current';
  /** Seconds per lap (default 1). */
  speed?: number;
  /** The faint full ring behind the comet (default true). */
  track?: boolean;
  /** Text shown next to it; without it a hidden "Loading…" is read by screen readers. */
  label?: React.ReactNode;
  /** The label under the ring instead of beside it. */
  stack?: boolean;
  /** Text for other languages: { loading }. */
  words?: { loading?: string };
  /** Hidden from screen readers (no role, no text), e.g. inside a button that already says "Saving…". */
  decorative?: boolean;
}
/** <Spinner size={36} label="Loading bookings…" stack /> — the orbit loader. */
export const Spinner: React.ForwardRefExoticComponent<SpinnerProps & React.RefAttributes<HTMLSpanElement>>;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'ghost' | 'danger' | (string & {});
  size?: 'sm' | 'lg' | (string & {});
  /** Icon before the label: a name ('check') or any node. */
  icon?: IconLike;
  iconRight?: IconLike;
  /** Full width. */
  block?: boolean;
  /** Leans toward the pointer (mouse only). */
  magnetic?: boolean;
  /** Working: locks the button (disabled, aria-busy) and shows a spinner in place of the icon. */
  busy?: boolean;
  /** Label while busy, e.g. "Saving…" (default: the normal label). */
  busyText?: React.ReactNode;
}
/** <Button variant="primary" icon="check" busy={saving} busyText="Saving…">Save</Button> */
export const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  /** The icon: a name ('bell') or any node. */
  icon: IconLike;
  /** What it does, read by screen readers (aria-label). */
  label: string;
  size?: 'sm' | (string & {});
  /** On/off button (aria-pressed), controlled. */
  pressed?: boolean;
  /** On/off button (aria-pressed), uncontrolled. */
  defaultPressed?: boolean;
  /** Runs when an on/off button is pressed. */
  onChange?: (pressed: boolean, event: React.MouseEvent<HTMLButtonElement>) => void;
}
/** <IconButton icon="bell" label="Notifications" /> */
export const IconButton: React.ForwardRefExoticComponent<IconButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface TagProps extends SpanAttrs {
  /** Colour: good | warn | bad | accent | plain (default). */
  tone?: Tone;
  /** The small dot before the text (default true). */
  dot?: boolean;
  /** An icon instead of the dot. */
  icon?: IconLike;
}
/** <Tag tone="good">Paid</Tag> */
export const Tag: React.ForwardRefExoticComponent<TagProps & React.RefAttributes<HTMLSpanElement>>;

export interface BadgeProps extends SpanAttrs {
  /** 'accent' fills it with the accent colour. */
  tone?: 'accent' | (string & {});
}
/** <Badge tone="accent">3</Badge> */
export const Badge: React.ForwardRefExoticComponent<BadgeProps & React.RefAttributes<HTMLSpanElement>>;

/** A person for Avatar, AvatarGroup and Cell. */
export interface Person {
  /** Full name (the tooltip; initials come from it). */
  name?: string;
  /** Initials to show instead of the ones from name. */
  ini?: string;
  /** Colour: indigo teal rose amber violet green slate sky. */
  tone?: AvatarTone;
}
export interface AvatarProps extends Omit<SpanAttrs, 'title'>, Person {
  size?: 'sm' | 'lg' | (string & {});
  /** A green "online" dot. */
  online?: boolean;
  title?: string;
}
/** <Avatar name="Pim Wong" tone="teal" /> — no name and no ini: an empty "open slot". */
export const Avatar: React.ForwardRefExoticComponent<AvatarProps & React.RefAttributes<HTMLSpanElement>>;

export interface AvatarGroupProps extends SpanAttrs {
  /** The people; an id (or the name) keys each one. */
  people: (Person & { id?: string | number })[];
  /** How many to show before "+N" (default 4). */
  max?: number;
}
/** <AvatarGroup people={team} max={4} /> */
export const AvatarGroup: React.ForwardRefExoticComponent<AvatarGroupProps & React.RefAttributes<HTMLSpanElement>>;

export interface CellProps extends SpanAttrs, Person {
  /** The small line under the name (role, email…). */
  sub?: React.ReactNode;
  online?: boolean;
}
/** <Cell name="Pim Wong" tone="teal" sub="Mechanic" /> */
export const Cell: React.ForwardRefExoticComponent<CellProps & React.RefAttributes<HTMLSpanElement>>;

export interface CardHeadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  sub?: React.ReactNode;
  /** Things on the right: buttons, chips… */
  right?: React.ReactNode;
}
/** <CardHead title="Today" sub="12 bookings" right={…} /> */
export const CardHead: React.ForwardRefExoticComponent<CardHeadProps & React.RefAttributes<HTMLDivElement>>;

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Heading; the head row shows only when it is set. */
  title?: React.ReactNode;
  /** Small line under the title. */
  sub?: React.ReactNode;
  /** Things on the right of the head: buttons, chips… */
  right?: React.ReactNode;
  /** No padding, so a table or list reaches the edges. */
  flush?: boolean;
  /** Rises a little when the mouse is over it. */
  lift?: boolean;
}
/** <Card title="Today" sub="12 bookings" lift>…</Card> */
export const Card: React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLElement>>;

export interface KpiProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Small caption on top. */
  label: React.ReactNode;
  /** The big number. */
  value: React.ReactNode;
  /** Small line under it. */
  sub?: React.ReactNode;
  /** accent: tinted tile; good / bad: coloured number. */
  tone?: 'accent' | 'good' | 'bad' | (string & {});
}
/** <Kpi label="Revenue" value="฿48,250" sub="This month" /> */
export const Kpi: React.ForwardRefExoticComponent<KpiProps & React.RefAttributes<HTMLDivElement>>;

export interface EmptyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Icon name or node (default 'inbox'). */
  icon?: IconLike;
  title: React.ReactNode;
  body?: React.ReactNode;
  /** A button or link under the text. */
  action?: React.ReactNode;
}
/** <Empty icon="search" title="No bikes match" body="Try a shorter word." action={…} /> */
export const Empty: React.ForwardRefExoticComponent<EmptyProps & React.RefAttributes<HTMLDivElement>>;

export interface TableColumn<R = any> {
  /** Field of the row to show (and the React key of the column). */
  key: string;
  /** Column title (default: key). */
  title?: React.ReactNode;
  /** 'right' for numbers. */
  align?: 'left' | 'right';
  /** Draw the cell yourself. */
  render?: (row: R, index: number) => React.ReactNode;
  className?: string;
}
export interface TableProps<R = any> extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Columns; with rows, the table draws its own head and body. Leave out to write <thead>/<tbody> as children. */
  columns?: TableColumn<R>[];
  rows?: R[];
  /** A field name or function giving each row a stable key (default 'id'). */
  rowKey?: string | ((row: R, index: number) => React.Key);
  /** Rows for a <tfoot> (e.g. a total row). */
  foot?: React.ReactNode;
  /** Wrap in .gk-table-wrap so it scrolls sideways on small screens (default true). */
  wrap?: boolean;
  /** Rows slide in when they first appear (also rows added later). */
  slideRows?: boolean;
}
/** <Table columns={[{ key: 'bike', title: 'Bike' }]} rows={bookings} /> */
export const Table: React.ForwardRefExoticComponent<TableProps & React.RefAttributes<HTMLTableElement>>;

export interface MeterProps extends SpanAttrs {
  /** How full, 0 to 1. */
  value: number;
  tone?: 'good' | 'warn' | 'bad' | (string & {});
  /** Seconds before it starts filling the first time (default 0.15). */
  delay?: number;
}
/** <Meter value={0.7} tone="good" /> */
export const Meter: React.ForwardRefExoticComponent<MeterProps & React.RefAttributes<HTMLSpanElement>>;

export interface RingProps extends SpanAttrs {
  /** How full, 0 to 1. */
  value: number;
  /** Width and height in px (default 56). */
  size?: number;
  /** Line thickness in px (default 6). */
  stroke?: number;
  /** In the middle, e.g. "72%". */
  label?: React.ReactNode;
}
/** <Ring value={0.72} label="72%" /> */
export const Ring: React.ForwardRefExoticComponent<RingProps & React.RefAttributes<HTMLSpanElement>>;

export interface StepsProps extends React.OlHTMLAttributes<HTMLOListElement> {
  labels: React.ReactNode[];
  /** The current step, from 0; steps before it are done. */
  now: number;
}
/** <Steps labels={['Bike', 'Dates', 'Pay']} now={1} /> */
export const Steps: React.ForwardRefExoticComponent<StepsProps & React.RefAttributes<HTMLOListElement>>;

export interface BarsProps extends React.HTMLAttributes<HTMLDivElement> {
  values: number[];
  /** The value of a full-height bar (default: the biggest value). */
  max?: number;
  /** A caption under each bar. */
  labels?: React.ReactNode[];
  /** The number above each bar. */
  showValues?: boolean;
  /** How a shown value is written (default: as is). */
  format?: (value: number, index: number) => React.ReactNode;
  /** The tallest bar in full accent, the others lighter (default true). */
  highlightTop?: boolean;
  /** Chart height (default 210 px). */
  height?: number | string;
  /** What screen readers hear (default: the labels and values). */
  label?: string;
}
/** <Bars values={[12, 30, 22]} labels={['Mon', 'Tue', 'Wed']} showValues /> */
export const Bars: React.ForwardRefExoticComponent<BarsProps & React.RefAttributes<HTMLDivElement>>;

export interface FieldProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** The title above the control. */
  label: React.ReactNode;
  /** A small line under the control. */
  hint?: React.ReactNode;
  /** Red border and red hint. */
  invalid?: boolean;
}
/** <Field label="Email" hint="…"><Input type="email" /></Field> */
export const Field: React.ForwardRefExoticComponent<FieldProps & React.RefAttributes<HTMLLabelElement>>;

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** 'sm': 34px tall. */
  size?: 'sm' | (string & {});
}
/** <Input type="email" placeholder="you@shop.com" /> */
export const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Grows with each line up to this many lines (true = 6), then scrolls. */
  autoGrow?: boolean | number;
  size?: 'sm' | (string & {});
}
/** <Textarea rows={2} autoGrow={6} /> */
export const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>;

export {};

export interface ImgProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height' | 'placeholder' | 'src'> {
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
/** <Img src="/a.jpg" alt="" width={800} height={600} priority /> — img(): keeps its space, lazy, srcset with a loader. */
export const Img: React.ForwardRefExoticComponent<ImgProps & React.RefAttributes<HTMLImageElement>>;

export interface IconSpriteProps {
  /** Only these icons (smaller); leave out for every icon, including ones added with register(). */
  names?: readonly string[];
}
/** <IconSprite names={['search', 'pin']} /> once in the page: the shared icons for setIconMode('sprite') (from @gecko-ui-kit/icons). */
export function IconSprite(props: IconSpriteProps): React.ReactElement;
