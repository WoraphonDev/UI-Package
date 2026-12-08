import type * as React from 'react';
import type { HostProps, Mounted, IconLike } from './core.js';

type ActionButtonAttrs = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'defaultValue' | 'type'>;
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
export interface LikeButtonProps extends ActionButtonAttrs {
  /** 'heart' (default) | 'star' | 'bookmark'. */
  kind?: 'heart' | 'star' | 'bookmark';
  /** Controlled: on or off. Keep it in step from onChange. */
  pressed?: boolean;
  /** Uncontrolled: on at the start. */
  defaultPressed?: boolean;
  /** A number shows a rolling count (leave it out for none). A new value rolls to it. */
  count?: number | null;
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
  /** It was clicked. Return a promise: if it fails, the button goes back and shakes (controlled: set your state back too). */
  onChange?: (pressed: boolean, count: number | null, handle: Mounted<LikeHandle>) => unknown;
}
/** <LikeButton kind="heart" count={128} onChange={(on) => api.like(id, on)} /> */
export const LikeButton: React.ForwardRefExoticComponent<LikeButtonProps & React.RefAttributes<Mounted<LikeHandle>>>;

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
export interface BellSwitchProps extends ActionButtonAttrs {
  /** Controlled: on or off. */
  on?: boolean;
  /** Uncontrolled: on at the start. */
  defaultOn?: boolean;
  /** The visible name (default words.label, "Notifications"). A string when iconOnly (it becomes the aria-label). */
  label?: React.ReactNode;
  /** Only the round bell. */
  iconOnly?: boolean;
  /** The "on" colour. */
  tone?: ActionTone;
  words?: { label?: string; on?: string; off?: string };
  /** It was switched. Return a promise: if it fails, it switches back and shakes. */
  onChange?: (on: boolean, handle: Mounted<BellHandle>) => unknown;
}
/** <BellSwitch label="Booking alerts" defaultOn onChange={save} /> */
export const BellSwitch: React.ForwardRefExoticComponent<BellSwitchProps & React.RefAttributes<Mounted<BellHandle>>>;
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
export interface PayButtonProps extends ActionButtonAttrs {
  /** The idle text, any React node (default words.label, "Pay now"). */
  label?: React.ReactNode;
  /** 'dark' (default) | 'primary'. */
  variant?: 'dark' | 'primary' | (string & {});
  /** 'lg' (default) | '' | 'sm'. */
  size?: 'lg' | '' | 'sm';
  /** Fill the row. */
  block?: boolean;
  /** Before the label: an icon name or a node ('card' by default, '' = none). */
  icon?: IconLike;
  /** The card swiping through the slot (default true). */
  card?: boolean;
  /** Seconds "Processing" shows at least (default 1.4). */
  minBusy?: number;
  /** Seconds before it returns to the start after paying (default 3; 0 = stays "Paid"). */
  back?: number;
  words?: { label?: string; busy?: string; done?: string; retry?: string; sayBusy?: string; sayDone?: string; sayFail?: string | ((error: unknown) => string) };
  /** Runs while busy: resolve = paid; throw, reject or return false = failed. */
  onPay?: (handle: Mounted<PayHandle>) => unknown;
  /** Paid: gets what onPay resolved with. */
  onDone?: (result: unknown, handle: Mounted<PayHandle>) => void;
  /** Failed: gets the error. */
  onFail?: (error: unknown, handle: Mounted<PayHandle>) => void;
}
/** <PayButton label="Pay ฿700" block onPay={() => checkout(cart)} /> */
export const PayButton: React.ForwardRefExoticComponent<PayButtonProps & React.RefAttributes<Mounted<PayHandle>>>;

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
  /** The piece's element (the name every handle shares). */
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
export interface SpeedDialProps extends HostProps {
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
  /** The same, after onToggle (one name for every piece that opens). */
  onOpenChange?: (open: boolean) => void;
}
/** <SpeedDial actions={[{ id: 'booking', label: 'New booking', icon: 'calendar' }]} onSelect={(a) => …} /> */
export const SpeedDial: React.ForwardRefExoticComponent<SpeedDialProps & React.RefAttributes<Mounted<SpeedDialHandle>>>;

/* ---------- Typing ---------- */
export interface TypingHandle {
  readonly visible: boolean;
  /** The text it says now ("Pim is typing…"). */
  readonly text: string;
  readonly root: HTMLElement;
  /** The piece's element: the name every handle shares (root is the older name). */
  readonly el: HTMLElement;
  show(names?: string | string[]): TypingHandle;
  hide(): TypingHandle;
  toggle(on?: boolean): TypingHandle;
  /** Change who is typing. */
  set(names: string | string[]): TypingHandle;
  destroy(): void;
}
export interface TypingProps extends HostProps {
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
/** <Typing visible={typing} names={['Pim']} /> */
export const Typing: React.ForwardRefExoticComponent<TypingProps & React.RefAttributes<Mounted<TypingHandle>>>;

/* ---------- CopyButton ---------- */
export interface CopyButtonHandle {
  /** Copy now (as if pressed); true when it worked. */
  copy(): Promise<boolean>;
  readonly state: 'idle' | 'done' | 'failed';
  readonly el: HTMLButtonElement;
}
export interface CopyButtonProps extends Omit<ActionButtonAttrs, 'onCopy' | 'onError'> {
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
/** <CopyButton text={code} /> — the icon turns into a tick and "Copy" rolls to "Copied". */
export const CopyButton: React.ForwardRefExoticComponent<CopyButtonProps & React.RefAttributes<CopyButtonHandle>>;
export interface CopyFieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onCopy'> {
  text?: string;
  /** The button's name (default 'Copy'). */
  label?: string;
  /** Monospaced digits (default true). */
  mono?: boolean;
  words?: CopyButtonProps['words'];
  onCopy?: (text: string) => void;
}
/** <CopyField text="123-4-56789-0" /> — the text in a box with a copy button at its end. */
export const CopyField: React.ForwardRefExoticComponent<CopyFieldProps & React.RefAttributes<CopyButtonHandle>>;

/* ---------- markup pieces: shared ---------- */
/** Attributes that go on the piece's root element (drawn into the builder's HTML). */
export interface MarkupAttrs {
  className?: string;
  /** Extra class names (the same as className). */
  cls?: string;
  id?: string;
  title?: string;
  role?: string;
  [attr: `aria-${string}`]: string | number | boolean | undefined;
  [attr: `data-${string}`]: string | number | boolean | undefined;
}

/* ---------- QtyButton ---------- */
export interface QtyHandle {
  readonly el: HTMLElement;
  /** The amount now. */
  readonly value: number;
  /** Open (more than min) or folded into "Add". */
  readonly open: boolean;
  /** Set the amount (min folds it back). silent (default true) skips onChange. */
  set(n: number, options?: { silent?: boolean; animate?: boolean }): QtyHandle;
  /** One step up (+1) or down (−1), as if pressed (calls onChange). */
  stepBy(direction?: number): QtyHandle;
}
export interface QtyButtonProps extends MarkupAttrs {
  /** Controlled amount (min = not added, shows "Add"). Keep it in step from onChange. */
  value?: number;
  /** Uncontrolled: the amount at the start (default min). */
  defaultValue?: number;
  /** Lowest amount (default 0). */
  min?: number;
  /** Highest amount (default no limit); the + nudges at it. */
  max?: number;
  /** Step (default 1). */
  step?: number;
  /** What "Add" puts in (default min + step). */
  start?: number;
  /** The word on the button (default words.add, "Add"). */
  label?: string;
  /** Icon before the word (default 'plus'; '' = none). */
  icon?: string;
  /** Names it for screen readers: "Add Helmet", "Helmet, quantity". */
  item?: string;
  size?: '' | 'sm' | 'lg';
  /** 'primary' (default) | 'dark' | 'soft'. */
  variant?: 'primary' | 'dark' | 'soft';
  /** Fill the row. */
  block?: boolean;
  /** At the lowest amount the − is a bin (default true). */
  bin?: boolean;
  disabled?: boolean;
  /** The number's text (default toLocaleString). */
  format?: (n: number) => string;
  words?: { add?: string; less?: string; more?: string; remove?: string; label?: string; addItem?: (item: string) => string; itemLabel?: (item: string) => string; count?: (n: string) => string; removed?: string; max?: (n: string) => string };
  /** The amount changed by a press or a key. */
  onChange?: (value: number, handle: Mounted<QtyHandle>) => void;
}
/** <QtyButton item="Helmet" max={3} value={qty} onChange={setQty} /> — "Add" stretches open into − 1 +. */
export const QtyButton: React.ForwardRefExoticComponent<QtyButtonProps & React.RefAttributes<Mounted<QtyHandle>>>;

/* ---------- SwipeConfirm ---------- */
export interface SwipeConfirmHandle {
  readonly state: 'idle' | 'busy' | 'done';
  /** How far the handle is (0–1). */
  readonly progress: number;
  /** Finish now, as if dragged to the end (runs onConfirm). */
  confirm(): SwipeConfirmHandle;
  /** Back to the start. */
  reset(): SwipeConfirmHandle;
  destroy(): void;
}
export interface SwipeConfirmProps extends HostProps {
  /** The words in the track and the handle's name (default words.label, "Slide to confirm"). */
  label?: string;
  /** Runs at the end: return a promise for the spinner; throw, reject or return false = failed (it shakes and springs back). */
  onConfirm?: (handle: SwipeConfirmHandle) => unknown;
  /** Let go too early. */
  onCancel?: (progress: number, handle: SwipeConfirmHandle) => void;
  /** ms after "Confirmed" before it goes back by itself (default 0 = stays). */
  resetAfter?: number;
  /** Let go past this share of the way and it finishes the trip (default 0.9). */
  threshold?: number;
  tone?: 'accent' | 'good' | 'bad' | 'warn';
  disabled?: boolean;
  /** Small buzzes on phones that support it (default true). */
  haptic?: boolean;
  words?: { label?: string; busy?: string; done?: string; failed?: string; hint?: string; value?: (pct: number) => string };
}
/** <SwipeConfirm label="Slide to return the bike" onConfirm={() => api.returnBike(id)} /> */
export const SwipeConfirm: React.ForwardRefExoticComponent<SwipeConfirmProps & React.RefAttributes<Mounted<SwipeConfirmHandle>>>;

/* ---------- ToggleGroup ---------- */
export type ToggleGroupItem = string | [id: string, label?: string, icon?: string, disabled?: boolean] | { id: string; label?: string; icon?: string; disabled?: boolean };
export interface ToggleGroupHandle {
  readonly el: HTMLElement;
  /** The pressed id (or null), or the array of pressed ids with multiple (in item order). */
  readonly value: string | null | string[];
  /** Press exactly these. silent (default true) skips onChange. */
  set(value: string | null | string[], options?: { silent?: boolean; animate?: boolean }): ToggleGroupHandle;
  /** Press or let go of one button, as a click would (calls onChange). */
  toggle(id: string): ToggleGroupHandle;
}
export interface ToggleGroupProps extends MarkupAttrs {
  items: ToggleGroupItem[];
  /** Controlled: an id or null; an array of ids with multiple. */
  value?: string | null | string[];
  /** Uncontrolled: pressed at the start. */
  defaultValue?: string | null | string[];
  /** Each button turns on and off by itself (default false: one at a time). */
  multiple?: boolean;
  /** May the last pressed one be let go? (default: yes with multiple, no without). */
  allowEmpty?: boolean;
  /** Only the icons; the labels become aria-label and title. */
  iconOnly?: boolean;
  size?: '' | 'sm' | 'lg';
  /** Fill the row; the buttons share the width. */
  block?: boolean;
  /** The group's name for screen readers (default words.label, "Options"). */
  label?: string;
  disabled?: boolean;
  words?: { label?: string };
  /** A press changed it: the new value, the handle, and the id of the button pressed. */
  onChange?: (value: any, handle: Mounted<ToggleGroupHandle>, id: string | null) => void;
}
/** <ToggleGroup items={days} multiple value={picked} onChange={setPicked} /> */
export const ToggleGroup: React.ForwardRefExoticComponent<ToggleGroupProps & React.RefAttributes<Mounted<ToggleGroupHandle>>>;

/* ---------- FollowButton ---------- */
export interface FollowHandle {
  readonly el: HTMLButtonElement;
  readonly following: boolean;
  /** The number shown (null when there is no count). */
  readonly count: number | null;
  /** Turn it on or off (the count moves ±1 like a click). silent (default true) skips onChange. */
  set(following: boolean, options?: { silent?: boolean; animate?: boolean }): FollowHandle;
  /** As if clicked: calls onChange. */
  toggle(): FollowHandle;
  /** Roll the number to n (for example from the server). */
  setCount(n: number, animate?: boolean): FollowHandle;
}
export interface FollowButtonProps extends MarkupAttrs {
  /** Controlled: following or not. Keep it in step from onChange. */
  following?: boolean;
  /** Uncontrolled: following at the start. */
  defaultFollowing?: boolean;
  /** A number shows a rolling count after the word (leave it out for none). A new value rolls to it. */
  count?: number | null;
  /** Who is followed, for screen readers ("Follow Chiang Mai Rentals"). */
  name?: string;
  size?: '' | 'sm' | 'lg';
  /** The look while off: 'primary' (default) | 'dark' | 'soft'. */
  variant?: 'primary' | 'dark' | 'soft';
  block?: boolean;
  /** Writes the count (default toLocaleString). */
  format?: (n: number) => string;
  words?: { follow?: string; following?: string; unfollow?: string; name?: (who: string) => string; count?: (n: string) => string };
  /** It was clicked. Return a promise: if it fails, the button goes back and shakes (controlled: set your state back too). */
  onChange?: (following: boolean, count: number | null, handle: Mounted<FollowHandle>) => unknown;
}
/** <FollowButton name={shop.name} count={shop.followers} onChange={(on) => api.follow(shop.id, on)} /> */
export const FollowButton: React.ForwardRefExoticComponent<FollowButtonProps & React.RefAttributes<Mounted<FollowHandle>>>;

/* ---------- ResendButton ---------- */
export interface ResendHandle {
  readonly el: HTMLButtonElement;
  readonly state: 'ready' | 'busy' | 'counting';
  /** Whole seconds left while it waits (0 otherwise). */
  readonly remaining: number;
  /** Start resting for seconds (default the seconds prop), e.g. right after the first code was sent. */
  start(seconds?: number): ResendHandle;
  /** Stop the wait (or a send that is still running) and make it ready at once. */
  reset(): ResendHandle;
  /** Do what a press does (only when ready). Resolves to true when a code was sent. */
  resend(): Promise<boolean>;
}
export interface ResendButtonProps extends MarkupAttrs {
  /** How long it rests after each send (default 30). Changes apply from the next wait. */
  seconds?: number;
  /** It starts resting on mount (the first code was just sent). */
  startCounting?: boolean;
  /** The ready text (default words.label, "Resend code"). */
  label?: string;
  /** 'link' (default: plain accent text) | '' | 'ghost' | 'primary' | 'dark'. */
  variant?: 'link' | '' | 'ghost' | 'primary' | 'dark';
  size?: '' | 'sm' | 'lg';
  /** Icon before the label (default 'refresh'; '' = none). */
  icon?: string;
  block?: boolean;
  /** wait: 'Resend in {time}' ({time} is where the rolling digits go); time(s) writes the time ('0:30'). */
  words?: { label?: string; wait?: string; busy?: string; time?: (s: number) => string; sayWait?: (s: number) => string; sayReady?: string; saySent?: string; sayFail?: string };
  /** Send a new code: resolve = sent (the wait starts); throw, reject or return false = failed (it shakes). */
  onResend?: (handle: Mounted<ResendHandle>) => unknown;
  /** The wait is over. */
  onReady?: (handle: Mounted<ResendHandle>) => void;
  /** Every whole second while it waits. */
  onTick?: (remaining: number, handle: Mounted<ResendHandle>) => void;
}
/** <ResendButton seconds={30} startCounting onResend={() => api.sendOtp(phone)} /> */
export const ResendButton: React.ForwardRefExoticComponent<ResendButtonProps & React.RefAttributes<Mounted<ResendHandle>>>;

/* ---------- BackToTop ---------- */
export interface BackToTopHandle {
  /** The floating button. */
  readonly el: HTMLButtonElement;
  readonly visible: boolean;
  /** How far down (0 → 1). */
  readonly progress: number;
  show(): BackToTopHandle;
  hide(): BackToTopHandle;
  /** The trip back up (a jump with reduced motion). */
  toTop(): BackToTopHandle;
}
type ElementLike = Element | string | React.RefObject<Element | null>;
export interface BackToTopProps {
  /** The scrolling box (an element, a ref or a selector); the window when left out. Its parent should be position: relative. */
  target?: ElementLike | Window | null;
  /** Where the button element goes (default: <body>, or right after the box). */
  container?: ElementLike | null;
  /** px scrolled before it shows (default 400). */
  offset?: number;
  side?: 'right' | 'left';
  /** px from the bottom (default 24). */
  bottom?: number;
  /** px from the side (default 24). */
  inset?: number;
  /** '' (48px, default) | 'sm' (40px) | 'lg' (56px). */
  size?: '' | 'sm' | 'lg';
  /** 'card' (default) | 'dark' | 'primary'. */
  variant?: 'card' | 'dark' | 'primary';
  /** The ring that fills as you scroll (default true). */
  ring?: boolean;
  /** Its name (default words.label, "Back to top"). */
  label?: string;
  words?: { label?: string };
  /** What gets the focus after the trip up, if the button had it (default the box, or main / h1). */
  focusTo?: ElementLike | null;
  /** The trip up has finished. */
  onTop?: (handle: BackToTopHandle) => void;
}
/** <BackToTop /> for the page, <BackToTop target={boxRef} /> for a scrolling box. Renders nothing itself. */
export const BackToTop: React.ForwardRefExoticComponent<BackToTopProps & React.RefAttributes<BackToTopHandle>>;

/* ---------- GlowButton ---------- */
export interface GlowHandle {
  readonly el: HTMLButtonElement | null;
  /** Flash the halo once (needs follow or pulse). */
  pulse(): void;
}
export interface GlowButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** '' | 'primary' | 'dark' | 'ghost' (any .gk-btn variant). */
  variant?: '' | 'primary' | 'dark' | 'ghost' | 'danger' | (string & {});
  size?: '' | 'sm' | 'lg';
  /** Before the label: an icon name or a node. */
  icon?: IconLike;
  /** After the label. */
  iconRight?: IconLike;
  block?: boolean;
  /** The calm look: a slow band of colours all round with a faint halo. */
  soft?: boolean;
  /** Lit but not moving. */
  still?: boolean;
  /** The streak turns to face a nearby pointer (mouse / trackpad only). */
  follow?: boolean;
  /** px around the button where the pointer counts as near (default 120). */
  reach?: number;
  /** The halo flashes once on each press. */
  pulse?: boolean;
  type?: 'button' | 'submit' | 'reset';
}
/** <GlowButton variant="primary" icon="sparkle">Book now</GlowButton> */
export const GlowButton: React.ForwardRefExoticComponent<GlowButtonProps & React.RefAttributes<GlowHandle>>;

export {};
