import type { VNodeChild } from 'vue';
import type { GeckoComponent, ModelProps, IconLike, DefaultSlot, OpenProps } from './core.js';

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
  /** The same as setActions (the name every list piece shares). */
  setItems(actions: SpeedDialAction[]): SpeedDialHandle;
  destroy(): void;
}
export interface SpeedDialProps extends OpenProps {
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

/* ---------- QtyButton ---------- */
export interface QtyHandle {
  readonly el: HTMLElement;
  readonly value: number;
  /** True when it is open (above min). */
  readonly open: boolean;
  /** Set the amount (min folds it back to "Add"). silent (default true) skips onChange. */
  set(n: number, options?: { silent?: boolean; animate?: boolean }): QtyHandle;
  /** One step up (+1) or down (−1), as if pressed (calls onChange). */
  stepBy(d?: number): QtyHandle;
}
export interface QtyButtonProps extends ModelProps<number> {
  /** Lowest amount (0); at it the button shows "Add". */
  min?: number;
  /** Most allowed (Infinity); + gives a small nudge there. */
  max?: number;
  step?: number;
  /** What "Add" puts in (min + step). */
  start?: number;
  /** The word on it (default words.add, "Add"). */
  label?: string;
  /** Icon before the word ('plus'; '' = none). */
  icon?: string;
  /** Names it for screen readers: "Add Helmet". */
  item?: string;
  size?: '' | 'sm' | 'lg';
  variant?: 'primary' | 'dark' | 'soft';
  block?: boolean;
  /** At the lowest amount the − is a bin (default true). */
  bin?: boolean;
  disabled?: boolean;
  /** The number's text (default toLocaleString). */
  format?: (n: number) => string;
  words?: { add?: string; less?: string; more?: string; remove?: string; label?: string; addItem?: (item: string) => string; itemLabel?: (item: string) => string; count?: (n: string) => string; removed?: string; max?: (n: string) => string };
  onChange?: (n: number, handle: QtyHandle) => void;
}
/** <QtyButton v-model="qty" :max="5" item="Helmet" /> — template ref → QtyHandle */
export const QtyButton: GeckoComponent<QtyButtonProps>;

/* ---------- SwipeConfirm ---------- */
export interface SwipeConfirmHandle {
  readonly el: HTMLElement;
  readonly state: 'idle' | 'busy' | 'done';
  /** 0 – 1. */
  readonly progress: number;
  /** Finish now, as if dragged to the end (runs onConfirm). */
  confirm(): unknown;
  /** Back to the start. */
  reset(): SwipeConfirmHandle;
}
export interface SwipeConfirmProps {
  /** The words in the track and the handle's name (default words.label, "Slide to confirm"). */
  label?: string;
  /** Runs at the end: a promise shows a spinner; throw, reject or return false = failed (shake, springs back). */
  onConfirm?: (handle: SwipeConfirmHandle) => unknown;
  /** Let go too early. */
  onCancel?: (progress: number, handle: SwipeConfirmHandle) => void;
  /** ms after "Confirmed" before it goes back by itself (0 = stays). */
  resetAfter?: number;
  /** Let go past this share of the way and it finishes (0.9). */
  threshold?: number;
  tone?: 'accent' | 'good' | 'bad' | 'warn';
  disabled?: boolean;
  /** Small buzzes on phones (default true). */
  haptic?: boolean;
  words?: { label?: string; busy?: string; done?: string; failed?: string; hint?: string; value?: (pct: number) => string };
}
/** <SwipeConfirm label="Slide to return" :on-confirm="returnBike" /> — template ref → SwipeConfirmHandle */
export const SwipeConfirm: GeckoComponent<SwipeConfirmProps>;

/* ---------- ToggleGroup ---------- */
export type ToggleItem = string | [id: string, label?: string, icon?: string, disabled?: boolean] | { id: string; label?: string; icon?: string; disabled?: boolean };
export interface ToggleGroupHandle {
  readonly el: HTMLElement;
  readonly value: string | string[] | null;
  /** Press exactly these. silent (default true) skips onChange. */
  set(value: string | string[] | null, options?: { silent?: boolean; animate?: boolean }): ToggleGroupHandle;
  /** Press or let go of one, as a click would (calls onChange). */
  toggle(id: string): ToggleGroupHandle;
}
export interface ToggleGroupProps extends ModelProps<string | string[] | null> {
  items: ToggleItem[];
  /** Each button turns on and off by itself; v-model is then an array of ids. */
  multiple?: boolean;
  /** May the last pressed one be let go? (default: yes when multiple). */
  allowEmpty?: boolean;
  /** Only the icons; the labels become aria-label + title. */
  iconOnly?: boolean;
  size?: '' | 'sm' | 'lg';
  block?: boolean;
  /** The group's name for screen readers (words.label, "Options"). */
  label?: string;
  disabled?: boolean;
  words?: { label?: string };
  onChange?: (value: string | string[] | null, handle: ToggleGroupHandle, id: string | null) => void;
}
/** <ToggleGroup v-model="days" multiple :items="days" /> — template ref → ToggleGroupHandle */
export const ToggleGroup: GeckoComponent<ToggleGroupProps>;

/* ---------- FollowButton ---------- */
export interface FollowHandle {
  readonly el: HTMLButtonElement;
  readonly following: boolean;
  readonly count: number | null;
  /** Turn it on or off (counts ±1 like a click). silent (default true) skips onChange. */
  set(on: boolean, options?: { silent?: boolean; animate?: boolean }): FollowHandle;
  /** As if clicked: calls onChange. */
  toggle(): FollowHandle;
  /** Roll the count to n. */
  setCount(n: number, animate?: boolean): FollowHandle;
}
export interface FollowButtonProps extends ModelProps<boolean> {
  /** A number shows a rolling count (leave it out for none). v-model:count keeps yours in step. */
  count?: number | null;
  'onUpdate:count'?: (count: number) => void;
  /** Who is followed, for screen readers ("Follow Chiang Mai Rentals"). */
  name?: string;
  size?: '' | 'sm' | 'lg';
  /** The look while off. */
  variant?: 'primary' | 'dark' | 'soft';
  block?: boolean;
  format?: (n: number) => string;
  words?: { follow?: string; following?: string; unfollow?: string; name?: (who: string) => string; count?: (n: string) => string };
  /** It was pressed. Return a promise: if it fails, the button (and v-model) goes back and shakes. */
  onChange?: (following: boolean, count: number | null, handle: FollowHandle) => unknown;
}
/** <FollowButton v-model="following" :count="1280" name="Chiang Mai Rentals" /> — template ref → FollowHandle */
export const FollowButton: GeckoComponent<FollowButtonProps>;

/* ---------- ResendButton ---------- */
export interface ResendHandle {
  readonly el: HTMLButtonElement;
  readonly state: 'ready' | 'busy' | 'counting';
  /** Whole seconds left while it waits (0 otherwise). */
  readonly remaining: number;
  /** Start resting now (default `seconds`). */
  start(seconds?: number): unknown;
  /** Stop waiting, ready at once. */
  reset(): ResendHandle;
  /** As if pressed (only when ready). Resolves true when a code was sent. */
  resend(): Promise<boolean>;
}
export interface ResendButtonProps {
  /** Seconds it rests after each send (30). */
  seconds?: number;
  /** It starts resting when first drawn (the first code was just sent). */
  startCounting?: boolean;
  /** The ready text (words.label, "Resend code"). */
  label?: string;
  /** 'link' (default, plain accent text) | '' | 'ghost' | 'primary' | 'dark'. */
  variant?: 'link' | '' | 'ghost' | 'primary' | 'dark';
  size?: '' | 'sm' | 'lg';
  /** Icon before the label ('refresh'; '' = none). */
  icon?: string;
  block?: boolean;
  words?: { label?: string; wait?: string; busy?: string; time?: (s: number) => string; sayWait?: (s: number) => string; sayReady?: string; saySent?: string; sayFail?: string };
  /** Send a new code: resolve = sent (it rests); throw, reject or return false = failed (shake, ready again). */
  onResend?: (handle: ResendHandle) => unknown;
  /** The wait is over. */
  onReady?: (handle: ResendHandle) => void;
  /** Every whole second while it waits. */
  onTick?: (remaining: number, handle: ResendHandle) => void;
}
/** <ResendButton :seconds="30" start-counting :on-resend="send" /> — template ref → ResendHandle */
export const ResendButton: GeckoComponent<ResendButtonProps>;

/* ---------- BackToTop ---------- */
export interface BackToTopHandle {
  readonly el: HTMLButtonElement;
  readonly visible: boolean;
  /** How far down, 0 – 1. */
  readonly progress: number;
  show(): unknown;
  hide(): unknown;
  /** Glide back to the top. */
  toTop(): unknown;
}
type ElementLike = HTMLElement | string | { $el: Element } | null;
export interface BackToTopProps {
  /** A scrolling box (element, template ref or selector); left out = the window. null waits for it. */
  target?: ElementLike;
  /** Where the button element goes. */
  container?: ElementLike;
  /** px scrolled before it shows (400). */
  offset?: number;
  side?: 'right' | 'left';
  /** px from the bottom / the side (24). */
  bottom?: number;
  inset?: number;
  size?: '' | 'sm' | 'lg';
  variant?: 'card' | 'dark' | 'primary';
  /** The ring that fills as you scroll (default true). */
  ring?: boolean;
  /** Its name (words.label, "Back to top"). */
  label?: string;
  words?: { label?: string };
  /** What gets the focus after the trip up (default the box, or main / h1). */
  focusTo?: ElementLike;
  /** The trip up has finished. */
  onTop?: (handle: BackToTopHandle) => void;
}
/** <BackToTop :target="list" /> — template ref → BackToTopHandle */
export const BackToTop: GeckoComponent<BackToTopProps>;

/* ---------- GlowButton ---------- */
export interface GlowButtonProps {
  /** The text (or the default slot). */
  label?: string;
  /** A calm turning band of colours instead of the streak. */
  soft?: boolean;
  /** Lit but not moving. */
  still?: boolean;
  variant?: '' | 'primary' | 'dark' | 'ghost' | 'danger';
  size?: '' | 'sm' | 'lg';
  icon?: IconLike;
  iconRight?: IconLike;
  block?: boolean;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  /** The streak turns to face a nearby pointer (mouse / trackpad). */
  follow?: boolean;
  /** px around the button where the pointer counts as near (120). */
  reach?: number;
  /** The halo flashes on each press. */
  pulse?: boolean;
}
/** <GlowButton variant="primary" follow>Book now</GlowButton> */
export const GlowButton: GeckoComponent<GlowButtonProps, DefaultSlot>;

export {};
