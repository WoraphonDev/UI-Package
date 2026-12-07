import type { VNodeChild } from 'vue';
import type { GeckoComponent, ModelProps, IconLike, DefaultSlot } from './core.js';

/** 'accent' | 'good' | 'warn' | 'bad', a palette name ('rose', 'teal', 'amber'…) or any CSS colour. */
export type ActionTone = 'accent' | 'good' | 'warn' | 'bad' | 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {});

/* ---------- LikeButton ---------- */
export interface LikeHandle {
  readonly el: HTMLButtonElement;
  readonly pressed: boolean;
  /** The number shown (null when there is no count). */
  readonly count: number | null;
  /** Turn it on or off (counts ±1 like a click). silent (default true) skips onChange. */
  set(pressed: boolean, options?: { silent?: boolean; animate?: boolean }): LikeHandle;
  /** As if clicked: calls onChange. */
  toggle(): LikeHandle;
  /** Roll the number to n (for example from the server). */
  setCount(n: number, animate?: boolean): LikeHandle;
}
export interface LikeButtonProps extends ModelProps<boolean> {
  /** 'heart' (default) | 'star' | 'bookmark'. */
  kind?: 'heart' | 'star' | 'bookmark';
  /** A number shows a rolling count (leave it out for none). A new value rolls to it; v-model:count keeps yours in step. */
  count?: number | null;
  'onUpdate:count'?: (count: number) => void;
  /** The text (default per kind: Like / Star / Save). With iconOnly it is the aria-label. */
  label?: string;
  /** The text while on (bookmark: Saved). */
  onLabel?: string;
  /** A round icon button; the label (and count) become its aria-label. */
  iconOnly?: boolean;
  size?: '' | 'sm' | 'lg';
  /** The "on" colour. */
  tone?: ActionTone;
  /** Writes the count (default toLocaleString). */
  format?: (n: number) => string;
  words?: { like?: string; star?: string; save?: string; saved?: string; withCount?: (label: string, count: string) => string };
  /** It was clicked. Return a promise: if it fails, the button (and v-model) goes back and shakes. */
  onChange?: (pressed: boolean, count: number | null, handle: LikeHandle) => unknown;
}
/** <LikeButton kind="heart" v-model="liked" :count="128" @change="(on) => api.like(id, on)" /> — template ref → LikeHandle */
export const LikeButton: GeckoComponent<LikeButtonProps>;

/* ---------- BellSwitch ---------- */
export interface BellHandle {
  readonly el: HTMLButtonElement;
  readonly on: boolean;
  /** Switch it on or off. silent (default true) skips onChange. */
  set(on: boolean, options?: { silent?: boolean; animate?: boolean }): BellHandle;
  /** As if clicked: calls onChange. */
  toggle(): BellHandle;
  /** Ring the bell again (something new came in). */
  ring(): unknown;
}
export interface BellSwitchProps extends ModelProps<boolean> {
  /** The visible name (default words.label, "Notifications"), or the #label slot. With iconOnly it is the aria-label. */
  label?: string;
  /** Only the round bell. */
  iconOnly?: boolean;
  /** The "on" colour. */
  tone?: ActionTone;
  words?: { label?: string; on?: string; off?: string };
  /** It was switched. Return a promise: if it fails, it (and v-model) switches back and shakes. */
  onChange?: (on: boolean, handle: BellHandle) => unknown;
}
/** <BellSwitch v-model="alerts" label="Booking alerts" @change="save" /> — template ref → BellHandle */
export const BellSwitch: GeckoComponent<BellSwitchProps, { label?: () => VNodeChild }>;
/** The same component as BellSwitch. */
export const BellButton: typeof BellSwitch;

/* ---------- PayButton ---------- */
export interface PayHandle {
  readonly el: HTMLButtonElement;
  readonly state: 'idle' | 'busy' | 'done' | 'failed';
  /** Start paying, as if pressed. Resolves true (paid) or false (failed). */
  pay(): Promise<boolean>;
  /** Back to the start. */
  reset(): PayHandle;
}
export interface PayButtonProps {
  /** The idle text (default words.label, "Pay now"), or the #label / default slot. */
  label?: string;
  /** 'dark' (default) | 'primary'. */
  variant?: 'dark' | 'primary' | (string & {});
  /** 'lg' (default) | '' | 'sm'. */
  size?: 'lg' | '' | 'sm';
  /** Fill the row. */
  block?: boolean;
  /** Before the label: an icon name or a component ('card' by default, '' = none). */
  icon?: IconLike;
  /** The card swiping through the slot (default true). */
  card?: boolean;
  /** Seconds "Processing" shows at least (default 1.4). */
  minBusy?: number;
  /** Seconds before it returns to the start after paying (default 3; 0 = stays "Paid"). */
  back?: number;
  words?: { label?: string; busy?: string; done?: string; retry?: string; sayBusy?: string; sayDone?: string; sayFail?: string | ((error: unknown) => string) };
  /** Runs while busy: resolve = paid; throw, reject or return false = failed. */
  onPay?: (handle: PayHandle) => unknown;
  /** Paid: gets what onPay resolved with. */
  onDone?: (result: unknown, handle: PayHandle) => void;
  /** Failed: gets the error. */
  onFail?: (error: unknown, handle: PayHandle) => void;
}
/** <PayButton block @pay="() => checkout(cart)">Pay <b>฿700</b></PayButton> — template ref → PayHandle */
export const PayButton: GeckoComponent<PayButtonProps, DefaultSlot & { label?: () => VNodeChild }>;

/* ---------- SpeedDial ---------- */
export interface SpeedDialAction {
  id?: string;
  label: string;
  /** An icon name or an <svg> string. */
  icon?: string;
  /** Called when this action is picked (before onSelect). */
  onClick?: (action: SpeedDialAction, dial: SpeedDialHandle) => void;
  [key: string]: unknown;
}
export interface SpeedDialHandle {
  readonly el: HTMLElement;
  readonly isOpen: boolean;
  readonly actions: SpeedDialAction[];
  /** Fan the actions out. focus: move the focus to the nearest action. */
  open(options?: { focus?: boolean }): SpeedDialHandle;
  /** Fold them away. focus: give the focus back to the button. */
  close(options?: { focus?: boolean }): SpeedDialHandle;
  toggle(): SpeedDialHandle;
  /** New actions (closes first). */
  setActions(actions: SpeedDialAction[]): SpeedDialHandle;
  destroy(): void;
}
export interface SpeedDialProps {
  actions: SpeedDialAction[];
  /** Where the actions fan out (default 'up'). */
  direction?: 'up' | 'down';
  /** Which edge the button sits on (default 'right'); labels point inwards. */
  side?: 'right' | 'left';
  /** false = icons only (default true). */
  labels?: boolean;
  /** Pinned to the corner of the screen (--gk-sd-x / --gk-sd-y set the gap). */
  fixed?: boolean;
  /** The main button's icon (default 'plus'; it turns into an ×). */
  icon?: string;
  /** label names the main button; actions names the list. */
  words?: { label?: string; actions?: string };
  /** An action was picked. */
  onSelect?: (action: SpeedDialAction, dial: SpeedDialHandle) => void;
  /** It opened or closed. */
  onToggle?: (open: boolean, dial: SpeedDialHandle) => void;
}
/** <SpeedDial :actions="[{ id: 'booking', label: 'New booking', icon: 'calendar' }]" @select="(a) => …" /> — template ref → SpeedDialHandle */
export const SpeedDial: GeckoComponent<SpeedDialProps>;

/* ---------- Typing ---------- */
export interface TypingHandle {
  readonly el: HTMLElement;
  readonly visible: boolean;
  /** The text it says now ("Pim is typing…"). */
  readonly text: string;
  readonly root: HTMLElement;
  show(names?: string | string[]): TypingHandle;
  hide(): TypingHandle;
  toggle(on?: boolean): TypingHandle;
  /** Change who is typing. */
  set(names: string | string[]): TypingHandle;
  destroy(): void;
}
export interface TypingProps {
  /** Shown or hidden (default false); changes animate in place. */
  visible?: boolean;
  /** Who is typing: 'Pim' or ['Pim', 'Mali'] (empty = no name). */
  names?: string | string[];
  /** The text beside the bubble (default true; screen readers hear it either way). */
  text?: boolean;
  /** false: only the dots, for inside a list row or a button. */
  bubble?: boolean;
  size?: '' | 'sm' | 'lg';
  /** Colour of the dots (default 'muted'). */
  tone?: 'muted' | 'accent' | 'ink';
  /** The row closes up when hidden (default true). */
  collapse?: boolean;
  words?: { anon?: string; one?: (name: string) => string; two?: (a: string, b: string) => string; many?: (names: string[]) => string };
}
/** <Typing :visible="typing" :names="['Pim']" /> — template ref → TypingHandle */
export const Typing: GeckoComponent<TypingProps>;

/* ---------- CopyButton ---------- */
export interface CopyButtonHandle {
  /** Copy now (as if pressed); true when it worked. */
  copy(): Promise<boolean>;
  readonly state: 'idle' | 'done' | 'failed';
  readonly el: HTMLButtonElement;
}
export interface CopyButtonProps {
  /** What goes to the clipboard: a string, or a function that returns it when pressed. */
  text?: string | (() => string);
  /** The word on it (default 'Copy'); with iconOnly, its accessible name. */
  label?: string;
  /** A round icon button. */
  iconOnly?: boolean;
  size?: '' | 'sm';
  /** '' (soft, default) | 'ghost' | 'primary'. */
  variant?: '' | 'ghost' | 'primary';
  /** ms before it rolls back to "Copy" (1600; 0 = stays "Copied"). */
  reset?: number;
  words?: { copy?: string; copied?: string; failed?: string; announce?: string; label?: string };
  onCopy?: (text: string) => void;
  onError?: (text: string) => void;
}
/** <CopyButton :text="code" /> — template ref → CopyButtonHandle */
export const CopyButton: GeckoComponent<CopyButtonProps>;
export interface CopyFieldProps {
  text?: string;
  /** The button's name (default 'Copy'). */
  label?: string;
  /** Monospaced digits (default true). */
  mono?: boolean;
  words?: CopyButtonProps['words'];
  onCopy?: (text: string) => void;
}
/** <CopyField text="123-4-56789-0" /> */
export const CopyField: GeckoComponent<CopyFieldProps>;

export {};
