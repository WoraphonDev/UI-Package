import type { VNodeChild } from 'vue';
import type { GeckoComponent, ModelProps, DateLike } from './core.js';
import type { ListingCardOptions, ListingCardHandle } from './data.js';

/** Attributes that go on the <input> of PasswordToggle / PasswordMeter (any other attribute works too). */
export interface PasswordInputAttrs {
  id?: string;
  name?: string;
  placeholder?: string;
  autocomplete?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  minlength?: number | string;
  maxlength?: number | string;
  autofocus?: boolean;
  form?: string;
  onInput?: (event: Event) => void;
  onBlur?: (event: FocusEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  onKeydown?: (event: KeyboardEvent) => void;
}

/* ---------------- MultiSelect ---------------- */
/** An option: a plain string or an object. */
export type MultiSelectOption = string | {
  value?: string; label?: string; sub?: string; group?: string;
  /** Show an avatar: true (from the label) or { name, ini, tone }. */
  person?: true | { name: string; ini?: string; tone?: string };
  /** A colour dot: a hue name ('teal') or any CSS colour. */
  color?: string;
  icon?: string;
  disabled?: boolean;
};
export interface MultiSelectOptionObject { value: string; label: string; sub?: string; group?: string; person?: true | { name: string; ini?: string; tone?: string }; color?: string; icon?: string; disabled?: boolean; created?: boolean }
export interface MultiSelectHandle {
  readonly value: string[];
  readonly selected: MultiSelectOptionObject[];
  readonly isOpen: boolean;
  /** Replace the selection (no @change). */
  set(values: string[]): MultiSelectHandle;
  add(value: string): MultiSelectHandle;
  remove(value: string): MultiSelectHandle;
  clear(): MultiSelectHandle;
  open(): MultiSelectHandle;
  close(): MultiSelectHandle;
  focus(): MultiSelectHandle;
  setOptions(options: MultiSelectOption[]): MultiSelectHandle;
  /** The same as setOptions (the name every list piece shares). */
  setItems(options: MultiSelectOption[]): MultiSelectHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface MultiSelectProps extends ModelProps<string[]> {
  options?: MultiSelectOption[];
  placeholder?: string;
  /** Most you can pick (0 = no limit). */
  max?: number;
  /** Offer to create what was typed: true, or (text) => option | Promise<option>. */
  creatable?: boolean | ((text: string) => MultiSelectOption | null | Promise<MultiSelectOption | null>);
  /** Close the list after each pick. */
  closeOnSelect?: boolean;
  /** Adds hidden inputs with this name, so a plain <form> sends the values. */
  name?: string;
  disabled?: boolean;
  words?: { placeholder?: string; more?: string; empty?: string; create?: (text: string) => string; remove?: string; clear?: string; added?: (label: string) => string; removed?: (label: string) => string; max?: (n: number) => string; count?: (n: number) => string };
  onChange?: (values: string[], options: MultiSelectOptionObject[], ms: MultiSelectHandle) => void;
  onCreate?: (option: MultiSelectOptionObject, ms: MultiSelectHandle) => void;
}
/** <MultiSelect v-model="ids" :options="people" /> — template ref → MultiSelectHandle */
export const MultiSelect: GeckoComponent<MultiSelectProps>;

/* ---------------- Combobox ---------------- */
export type ComboboxOption = string | { value?: string; label?: string; sub?: string; icon?: string; group?: string; disabled?: boolean };
export interface ComboboxOptionObject { value: string; label: string; sub?: string; icon?: string; group?: string; disabled?: boolean; custom?: boolean }
export interface ComboboxHandle {
  /** The picked value, or null. */
  readonly value: string | null;
  /** The picked option (custom text has custom: true), or null. */
  readonly option: ComboboxOptionObject | null;
  readonly isOpen: boolean;
  /** Pick a value (or { value, label }) without calling @change; null clears. */
  set(value: string | { value: string; label?: string } | null): ComboboxHandle;
  clear(): ComboboxHandle;
  open(): ComboboxHandle;
  close(): ComboboxHandle;
  focus(): ComboboxHandle;
  setOptions(options: ComboboxOption[]): ComboboxHandle;
  /** The same as setOptions (the name every list piece shares). */
  setItems(options: ComboboxOption[]): ComboboxHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface ComboboxProps {
  /** The pick (v-model): a value, or { value, label } with a source. Gets the picked value (or null). */
  modelValue?: string | { value: string; label?: string } | null;
  /** The pick at the start when there is no v-model. */
  defaultValue?: string | { value: string; label?: string } | null;
  'onUpdate:modelValue'?: (value: string | null) => void;
  options?: ComboboxOption[];
  /** Ask your server instead of options. */
  source?: (query: string, ctx: { signal: AbortSignal }) => Promise<ComboboxOption[]> | ComboboxOption[];
  placeholder?: string;
  /** An × button; Escape on a closed list clears (default true). */
  clearable?: boolean;
  /** Enter (or leaving the field) keeps the typed text as the value. */
  allowCustom?: boolean;
  /** Letters needed before the list (or the source) is asked. */
  minChars?: number;
  /** ms to wait after typing before calling source (150). */
  debounce?: number;
  /** Rows shown at most (50; 0 = all). */
  maxResults?: number;
  /** A hidden input with this name, so a plain <form> sends the value. */
  name?: string;
  disabled?: boolean;
  /** A visible label (else the placeholder names the field). */
  label?: string;
  words?: Record<string, string | ((...a: any[]) => string)>;
  onChange?: (value: string | null, option: ComboboxOptionObject | null, cb: ComboboxHandle) => void;
  onInput?: (text: string, cb: ComboboxHandle) => void;
}
/** <Combobox v-model="country" :options="countries" /> — template ref → ComboboxHandle */
export const Combobox: GeckoComponent<ComboboxProps>;

/* ---------------- TagsInput ---------------- */
export interface TagsInputHandle {
  readonly value: string[];
  /** Add a tag (through transform, unique, max and validate); true when added. */
  add(text: string): boolean;
  /** Remove a tag by its text or index. */
  remove(tag: string | number): boolean;
  clear(): TagsInputHandle;
  /** Replace every tag (no @change). */
  set(tags: string[]): TagsInputHandle;
  focus(): TagsInputHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface TagsInputProps extends ModelProps<string[]> {
  placeholder?: string;
  /** A short list under the field, narrowed as you type. */
  suggestions?: string[];
  /** Most tags (0 = no limit); a counter shows n/max. */
  max?: number;
  /** No repeats (ignores case and accents; default true). */
  unique?: boolean;
  /** Characters or the keys 'Enter' / 'Tab' that make a tag (default [',', 'Enter']). */
  separators?: string[];
  /** true, or a message to refuse the text (false shows words.invalid). */
  validate?: (text: string) => true | false | string;
  /** Runs before the checks, e.g. (t) => t.toLowerCase(). */
  transform?: (text: string) => string;
  /** A hidden input with the tags joined by commas. */
  name?: string;
  disabled?: boolean;
  words?: { label?: string; placeholder?: string; hint?: string; remove?: (t: string) => string; added?: (t: string) => string; removed?: (t: string) => string; duplicate?: (t: string) => string; invalid?: (t: string) => string; max?: (n: number) => string; count?: (n: number, max: number) => string; suggestions?: string };
  onChange?: (tags: string[], ti: TagsInputHandle) => void;
}
/** <TagsInput v-model="tags" /> — template ref → TagsInputHandle */
export const TagsInput: GeckoComponent<TagsInputProps>;

/* ---------------- RangeSlider ---------------- */
export interface RangeSliderHandle {
  readonly value: [number, number];
  /** Go to [low, high] (snapped, inside the limits); @change runs unless { silent: true }. */
  set(value: [number, number], opts?: { silent?: boolean }): RangeSliderHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface RangeSliderProps extends ModelProps<[number, number]> {
  min?: number;
  max?: number;
  step?: number;
  /** The least the two may be apart. */
  minGap?: number;
  /** Text for the bubble, aria-valuetext, marks and inputs. */
  format?: (value: number) => string;
  /** Reads the number inputs. */
  parse?: (text: string) => number;
  /** Ticks + labels under the track (a number: every n). */
  marks?: number[] | number;
  /** Bars behind the track, spread evenly from min to max. */
  histogram?: number[];
  /** Two number boxes under the track. */
  inputs?: boolean;
  /** Two hidden inputs: name_min and name_max. */
  name?: string;
  /** A heading with the range written out next to it. */
  label?: string;
  disabled?: boolean;
  words?: { min?: string; max?: string; to?: string; range?: string };
  /** Every change while dragging. */
  onInput?: (value: [number, number], rs: RangeSliderHandle) => void;
  /** When a drag ends, a key is pressed or a box is committed (v-model follows this). */
  onChange?: (value: [number, number], rs: RangeSliderHandle) => void;
}
/** <RangeSlider v-model="price" :min="0" :max="2000" /> — template ref → RangeSliderHandle */
export const RangeSlider: GeckoComponent<RangeSliderProps>;

/* ---------------- Stepper ---------------- */
export interface StepperHandle {
  readonly value: number;
  /** Go to a number (clamped and snapped); @change runs unless { silent: true }. */
  set(value: number, opts?: { silent?: boolean }): StepperHandle;
  /** One step up (1) or down (-1); false at the limit. */
  stepBy(dir: 1 | -1): boolean;
  setRange(range: { min?: number; max?: number }): StepperHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface StepperProps extends ModelProps<number> {
  /** Applied in place (a value outside is pulled in). */
  min?: number;
  max?: number;
  /** 0.5 shows one decimal, 0.25 two. */
  step?: number;
  /** After the number: 'days' or (n) => (n === 1 ? 'day' : 'days'). */
  unit?: string | ((n: number) => string);
  /** Before the number, e.g. '฿'. */
  prefix?: string;
  /** Default: grouped digits for the locale (1,250). */
  format?: (n: number) => string;
  locale?: string;
  size?: '' | 'sm' | 'lg';
  /** A hidden input, so a plain <form> sends the value. */
  name?: string;
  disabled?: boolean;
  words?: { label?: string; less?: string; more?: string; min?: (n: string) => string; max?: (n: string) => string };
  onChange?: (value: number, st: StepperHandle) => void;
}
/** <Stepper v-model="days" :min="1" :max="30" /> — template ref → StepperHandle */
export const Stepper: GeckoComponent<StepperProps>;

/* ---------------- Rating ---------------- */
export interface RatingHandle {
  readonly value: number;
  /** Go to a score; onChange runs unless { silent: true }. */
  set(value: number, opts?: { silent?: boolean }): void;
  setReadOnly(readOnly: boolean): void;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface RatingProps extends ModelProps<number> {
  max?: number;
  /** Pick in halves (3.5). */
  half?: boolean;
  /** Show a score; any number fills partly (4.3). */
  readOnly?: boolean;
  /** Picking the same score again clears it (default true). */
  clearable?: boolean;
  icon?: 'star' | 'heart' | (string & {});
  size?: '' | 'sm' | 'lg';
  /** A word beside the stars for each score. */
  labels?: string[] | null;
  /** The number beside the stars. */
  showValue?: boolean;
  /** A hidden input with this name, so a plain <form> sends the score. */
  name?: string;
  disabled?: boolean;
  words?: { label?: string; of?: (value: number, max: number) => string; none?: string; cleared?: string };
  onChange?: (value: number, handle: RatingHandle) => void;
}
/** <Rating v-model="score" :max="5" half /> — template ref → RatingHandle */
export const Rating: GeckoComponent<RatingProps>;

/* ---------------- RadioCards ---------------- */
export interface RadioCardOption { value: string; title?: string; desc?: string; price?: string | number; icon?: string; badge?: string; disabled?: boolean }
export interface RadioCardsHandle {
  readonly value: string;
  /** Pick from code (no @change unless { silent: false }); '' clears. */
  set(value: string, opts?: { silent?: boolean }): RadioCardsHandle;
  focus(): void;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface RadioCardsProps extends ModelProps<string> {
  /** The group name (a <legend>). */
  label?: string;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  options: (RadioCardOption | string)[];
  /** list: one card per row; grid: side by side. */
  layout?: 'list' | 'grid';
  /** grid only: the narrowest a card gets, in px (160). */
  min?: number;
  /** The radios' name (sent with a form). */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  words?: { group?: string };
  onChange?: (value: string, option: RadioCardOption, plan: RadioCardsHandle) => void;
}
/** <RadioCards v-model="how" :options="[…]" /> — template ref → RadioCardsHandle */
export const RadioCards: GeckoComponent<RadioCardsProps>;

/* ---------------- PricingToggle ---------------- */
export interface PricingPeriod { id: string; label: string; per?: string; badge?: string }
export interface PricingPlan {
  id?: string; name: string; desc?: string;
  /** { month: 12, year: 9 }, one number, or a string ('Free', 'Custom'). */
  price?: Record<string, number | string> | number | string;
  /** A line under the price, per period or (periodId, plan) => text. */
  note?: Record<string, string> | string | ((periodId: string, plan: PricingPlan) => string);
  features?: string[];
  /** The button's label (no action: no button). */
  action?: string;
  featured?: boolean;
  /** A small tag beside the name ('Popular'). */
  tag?: string;
}
export interface PricingToggleHandle {
  readonly period: string;
  /** Show another period's prices; @change runs unless { silent: true }. */
  set(periodId: string, opts?: { silent?: boolean }): boolean;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface PricingToggleProps extends ModelProps<string> {
  periods?: PricingPeriod[];
  plans: PricingPlan[];
  /** Intl.NumberFormat options, or (value, periodId, plan) => text. */
  format?: Intl.NumberFormatOptions | ((value: number, periodId: string, plan: PricingPlan) => string);
  locale?: string;
  /** Roll digit by digit or count to the new number. */
  motion?: 'roll' | 'count';
  /** Show the first period's higher price crossed out (default true). */
  strike?: boolean;
  words?: { label?: string; showing?: (periodLabel: string) => string; was?: string; features?: (planName: string) => string };
  onChange?: (periodId: string, prices: PricingToggleHandle) => void;
  /** A plan's action button was pressed. */
  onSelect?: (plan: PricingPlan, periodId: string, prices: PricingToggleHandle) => void;
}
/** <PricingToggle v-model="period" :plans="plans" /> — template ref → PricingToggleHandle */
export const PricingToggle: GeckoComponent<PricingToggleProps>;

/* ---------------- DateRange ---------------- */
export interface DateRangeValue { start: string | null; end: string | null; count: number | null }
export interface DateRangeHandle {
  readonly value: DateRangeValue;
  /** Pick from code (no @change); null clears. */
  set(value: { start: DateLike; end?: DateLike | null } | DateLike | null, opts?: { animate?: boolean }): DateRangeHandle;
  clear(): DateRangeHandle;
  /** Show another month: a date, or +1 / -1. */
  go(where: DateLike | number): DateRangeHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
/** What v-model / default-value take: { start, end } (end may be null), or one date in single mode. */
export type DateRangeInput = { start: DateLike | null; end?: DateLike | null; count?: number | null } | DateLike | null;
export interface DateRangeProps {
  /** The pick (v-model). Gets { start, end, count } back. */
  modelValue?: DateRangeInput;
  defaultValue?: DateRangeInput;
  'onUpdate:modelValue'?: (value: DateRangeValue) => void;
  mode?: 'range' | 'single';
  /** Two months side by side (drops to one when narrow). */
  months?: 1 | 2;
  min?: DateLike;
  max?: DateLike;
  /** Days that cannot be picked: dates, { start, end } spans, or (date) => true. */
  disabled?: (DateLike | { start: DateLike; end: DateLike })[] | ((date: string) => boolean);
  /** 4–7 Dec = 4 days, or 3 nights. */
  count?: 'days' | 'nights';
  minDays?: number;
  /** 0 = no limit. */
  maxDays?: number;
  /** A range may not run across a day that is not free (default true). */
  blockSpan?: boolean;
  presets?: ({ label: string; days: number } | { label: string; start: DateLike; end: DateLike })[];
  locale?: string;
  /** 1 = Monday, 0 = Sunday. */
  weekStart?: number;
  words?: Record<string, string | ((...a: any[]) => string)>;
  onChange?: (value: DateRangeValue, dp: DateRangeHandle) => void;
  onInvalid?: (reason: 'blocked' | 'short' | 'long' | 'off', dp: DateRangeHandle) => void;
}
/** <DateRange v-model="dates" /> — template ref → DateRangeHandle */
export const DateRange: GeckoComponent<DateRangeProps>;

/* ---------------- TimePicker ---------------- */
export interface TimePickerHandle {
  /** 'HH:MM' (24-hour), or null when nothing is picked (slots). */
  readonly value: string | null;
  set(time: string | null, opts?: { silent?: boolean }): TimePickerHandle;
  /** Change which times are taken. */
  setDisabled(disabled: string[] | ((time: string) => boolean) | null): TimePickerHandle;
  /** '14:30' or '2:30 PM' with hour12. */
  format(time?: string): string;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface TimePickerProps extends ModelProps<string | null> {
  look?: 'wheel' | 'slots';
  /** Minutes between choices (wheel 5, slots 30). */
  step?: number;
  min?: string;
  max?: string;
  /** Times that can't be picked (applied in place when it changes). */
  disabled?: string[] | ((time: string) => boolean) | null;
  /** Show 2:30 PM (the value stays 24-hour). */
  hour12?: boolean;
  words?: Record<string, string | ((...a: any[]) => string)>;
  onChange?: (value: string | null, tp: TimePickerHandle) => void;
}
/** <TimePicker v-model="time" look="slots" /> — template ref → TimePickerHandle */
export const TimePicker: GeckoComponent<TimePickerProps>;

/* ---------------- SubscribeForm ---------------- */
export interface SubscribeFormHandle {
  readonly value: string;
  readonly state: 'idle' | 'bad' | 'busy' | 'done';
  /** Show your own message under the field (red); '' clears it. */
  setError(text: string): void;
  /** Back to an empty field (also after success). */
  reset(): void;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface SubscribeFormProps {
  /** The email in the field at the start. */
  defaultValue?: string;
  /** The input's name ('email'). */
  name?: string;
  /** An icon inside the field on the left, e.g. 'mail'. */
  icon?: string;
  /** Button beside the field (wraps under it when narrow) or always under it. */
  layout?: 'row' | 'stack';
  /** Your own extra check: return a message to refuse the address. */
  validate?: (email: string) => string | null | undefined;
  /** ms after success before the empty form comes back (0 = stay thanked). */
  resetAfter?: number;
  words?: { label?: string; button?: string; hint?: string; missing?: string; bad?: string; busy?: string; done?: string; doneText?: string; failed?: string };
  /** Resolve (a string replaces doneText); reject or throw to show the error. */
  onSubmit?: (email: string, sub: SubscribeFormHandle) => unknown | Promise<unknown>;
}
/** <SubscribeForm @submit="join" /> — template ref → SubscribeFormHandle */
export const SubscribeForm: GeckoComponent<SubscribeFormProps>;

/* ---------------- AuthForm ---------------- */
export type AuthMode = 'in' | 'up';
export interface AuthValues { name?: string; email: string; password: string; remember?: boolean }
export interface PasswordRule { id?: string; test: (value: string) => boolean; label: string }
export interface PasswordMeterOptions {
  /** Default: length (min), upper + lower, number, symbol. */
  rules?: PasswordRule[] | null;
  /** Length for the default first rule (8). */
  min?: number;
  /** valid needs this score (0–4; 3 = “okay”). */
  minScore?: number;
  /** Your own scoring 0–4; met = [true, false, …] in rule order. */
  score?: ((value: string, met: boolean[]) => number) | null;
  /** The rules checklist (default true). */
  list?: boolean;
  /** The padlock that clicks shut when strong (default true). */
  lock?: boolean;
  words?: Record<string, string | ((...a: any[]) => string)>;
}
export interface AuthFormHandle {
  readonly mode: AuthMode;
  setMode(mode: AuthMode): boolean;
  readonly values: AuthValues;
  readonly busy: boolean;
  /** Mark a field red with a message ('' clears). */
  setError(field: 'name' | 'email' | 'password' | 'confirm', message: string): void;
  reset(): void;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface AuthFormProps {
  /** Sign in or create account (v-model:mode; applied in place). */
  mode?: AuthMode;
  'onUpdate:mode'?: (mode: AuthMode) => void;
  /** The mode at the start when there is no v-model:mode. */
  defaultMode?: AuthMode;
  /** forgot: true (a button → @forgot) or a URL. */
  fields?: { name?: boolean; confirm?: boolean; remember?: boolean; forgot?: boolean | string };
  /** Strength meter on sign-up; or passwordMeter options. */
  meter?: boolean | PasswordMeterOptions;
  /** Shortest password on sign-up when meter is false. */
  min?: number;
  /** Fill the fields in when it mounts. */
  values?: { name?: string; email?: string; remember?: boolean };
  /** Your own extra checks: { email: 'message' }. */
  validate?: (values: AuthValues, mode: AuthMode) => Partial<Record<'name' | 'email' | 'password' | 'confirm', string>> | null | undefined;
  words?: Record<string, unknown>;
  /** Reject (or throw) to show an error; Error.field = 'email' marks that field. Resolve a string to show it. */
  onSubmit?: (values: AuthValues, mode: AuthMode, f: AuthFormHandle) => unknown | Promise<unknown>;
  onModeChange?: (mode: AuthMode, f: AuthFormHandle) => void;
  onForgot?: (email: string, f: AuthFormHandle) => void;
}
/** <AuthForm v-model:mode="mode" @submit="signIn" /> — template ref → AuthFormHandle */
export const AuthForm: GeckoComponent<AuthFormProps>;

/* ---------------- PasswordToggle / PasswordMeter ---------------- */
export interface PasswordToggleProps extends ModelProps<string>, PasswordInputAttrs {
  /** Letters visible (v-model:shown). */
  shown?: boolean;
  'onUpdate:shown'?: (shown: boolean) => void;
  /** Letters visible at the start when there is no v-model:shown. */
  defaultShown?: boolean;
  onToggle?: (shown: boolean) => void;
  words?: { show?: string; hide?: string };
}
/** What a template ref on PasswordToggle gives you. */
export interface PasswordToggleHandle {
  /** The <input> (a ref, unwrapped). */
  readonly input: HTMLInputElement | null;
  focus(): void;
}
/** <PasswordToggle v-model="password" name="password" autocomplete="current-password" /> */
export const PasswordToggle: GeckoComponent<PasswordToggleProps>;

export interface PasswordState { score: number; level: 'empty' | 'tooWeak' | 'weak' | 'okay' | 'strong'; valid: boolean; rules: Record<string, boolean> }
export interface PasswordMeterHandle {
  /** Its element. */
  readonly el: HTMLElement;
  readonly score: number;
  readonly level: PasswordState['level'];
  readonly valid: boolean;
  readonly rules: Record<string, boolean>;
  /** Read the field again. */
  check(): PasswordState;
  /** Show or hide the letters (with reveal). */
  reveal(on: boolean): void;
  readonly input: HTMLInputElement;
  readonly root: HTMLElement;
}
export interface PasswordMeterProps extends PasswordMeterOptions, ModelProps<string>, Omit<PasswordInputAttrs, 'onInput'> {
  /** A show / hide eye inside the field. */
  reveal?: boolean;
  /** The text changed (also through v-model). */
  onValueChange?: (value: string, event: Event) => void;
  /** The meter changed: { score, level, valid, rules }. */
  onChange?: (state: PasswordState, pw: PasswordMeterHandle) => void;
  onInput?: (event: Event) => void;
}
/** <PasswordMeter v-model="pw" reveal @change="(s) => (ok = s.valid)" /> — template ref → PasswordMeterHandle */
export const PasswordMeter: GeckoComponent<PasswordMeterProps>;

/* ---------------- SignaturePad ---------------- */
/** Strokes saved with toJSON(). */
export interface SignatureData { v: number; ratio: number; strokes: [number, number, number, number][][] }
export interface SignaturePadHandle {
  readonly isEmpty: boolean;
  undo(): SignaturePadHandle;
  clear(): SignaturePadHandle;
  /** Draw it again, stroke by stroke. */
  replay(): Promise<SignaturePadHandle>;
  toJSON(): SignatureData;
  fromJSON(data: SignatureData, opts?: { animate?: boolean }): Promise<SignaturePadHandle>;
  /** A data URL; trim cuts it to the ink; background '' keeps it transparent. */
  toImage(opts?: { type?: string; background?: string; color?: string; trim?: boolean; scale?: number; margin?: number }): string;
  toSVG(opts?: { color?: string }): string;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface SignaturePadProps {
  /** 'currentColor' (follows the text colour) or any colour. */
  color?: string;
  /** Thinnest and thickest line in px. */
  width?: [number, number];
  /** Fast = thin, slow or pressed hard = thick (false: one even width). */
  pressure?: boolean;
  /** The line and × to sign on. */
  guide?: boolean;
  /** Undo and clear buttons in the corner. */
  tools?: boolean;
  /** Show a signature that can't be changed. */
  readOnly?: boolean;
  /** Strokes to show (loaded again when they change). */
  defaultValue?: SignatureData | null;
  words?: { label?: string; hint?: string; undo?: string; clear?: string; signed?: string; empty?: string; cleared?: string };
  /** After every change. */
  onChange?: (isEmpty: boolean, sig: SignaturePadHandle) => void;
  /** After each stroke. */
  onEnd?: (sig: SignaturePadHandle) => void;
}
/** <SignaturePad @change="(empty) => (signed = !empty)" /> — template ref → SignaturePadHandle */
export const SignaturePad: GeckoComponent<SignaturePadProps>;

/* ---------------- PhotoUpload ---------------- */
export interface UploadItem { id: string; name: string; size: number; type: string; file: File | null; url: string; status: 'queued' | 'uploading' | 'done' | 'error'; progress: number; result: unknown; error: unknown }
/** A photo that is already uploaded: its URL, or { url, … } (kept as its result). */
export type UploadedPhoto = string | { url: string; name?: string; [k: string]: unknown };
export interface PhotoUploadHandle {
  readonly items: UploadItem[];
  /** Each photo's upload result (or the File without upload), in order. */
  readonly value: unknown[];
  readonly busy: boolean;
  /** Resolves with value once nothing is uploading. */
  settled(): Promise<unknown[]>;
  add(files: FileList | File[], from?: { x: number; y: number } | null): UploadItem[];
  remove(id: string): PhotoUploadHandle;
  move(id: string, index: number): PhotoUploadHandle;
  retry(id: string): PhotoUploadHandle;
  clear(): PhotoUploadHandle;
  /** Open the file picker. */
  open(): PhotoUploadHandle;
  /** Show photos that are already uploaded. */
  setValue(list: UploadedPhoto[]): PhotoUploadHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface PhotoUploadProps {
  /** Photos already uploaded (v-model): [{ url, … }] or URLs. Gets each photo's upload result, in order. */
  modelValue?: UploadedPhoto[];
  defaultValue?: UploadedPhoto[];
  'onUpdate:modelValue'?: (value: any[]) => void;
  /** Like <input accept> (default 'image/*'). */
  accept?: string;
  /** Most photos (8; 0 = no limit). */
  max?: number;
  /** MB per photo (10; 0 = no limit). */
  maxSize?: number;
  /** Your upload; call progress(0…1); resolve to anything (usually { url }). */
  upload?: (file: File, ctx: { progress: (f: number) => void; signal: AbortSignal; item: UploadItem }) => Promise<unknown>;
  /** Uploads at the same time (2). */
  concurrent?: number;
  /** Make big photos smaller first. */
  resize?: boolean | { max?: number; quality?: number; type?: string } | null;
  /** Label the first photo "Cover". */
  cover?: boolean;
  sortable?: boolean;
  readOnly?: boolean;
  /** 'environment' opens the camera on phones. */
  capture?: string | null;
  words?: Record<string, string | ((...a: any[]) => string)>;
  onChange?: (items: UploadItem[], up: PhotoUploadHandle) => void;
  onReject?: (file: File, reason: 'type' | 'size' | 'count', up: PhotoUploadHandle) => void;
  onUploaded?: (item: UploadItem, up: PhotoUploadHandle) => void;
  onError?: (item: UploadItem, error: unknown, up: PhotoUploadHandle) => void;
}
/** <PhotoUpload v-model="photos" :upload="send" /> — template ref → PhotoUploadHandle */
export const PhotoUpload: GeckoComponent<PhotoUploadProps>;

/* ---------------- FileDrop ---------------- */
export interface FileDropFile { id: string; file: File; name: string; size: number; type: string; status: 'queued' | 'uploading' | 'done' | 'error'; progress: number; error: string | null; reason: 'type' | 'size' | 'count' | 'upload' | null; result: unknown }
export interface FileDropHandle {
  readonly files: FileDropFile[];
  /** Results of finished uploads (or the Files without upload). */
  readonly value: unknown[];
  readonly busy: boolean;
  add(files: FileList | File[]): FileDropFile[];
  remove(id: string): FileDropHandle;
  retry(id: string): FileDropHandle;
  cancel(id: string): FileDropHandle;
  clear(): FileDropHandle;
  /** Open the file picker. */
  browse(): FileDropHandle;
  /** Start the queued uploads (with auto: false). */
  upload(): Promise<unknown[]>;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface FileDropProps {
  /** Like <input accept> ('' = anything). */
  accept?: string;
  /** false: one file; a new one replaces it. */
  multiple?: boolean;
  /** Bytes per file (0 = no limit). */
  maxSize?: number;
  /** Most files (0 = no limit). */
  maxFiles?: number;
  /** Call progress(0…1); without it files are only listed. */
  upload?: (file: File, ctx: { progress: (f: number) => void; signal: AbortSignal; id: string }) => Promise<unknown>;
  /** Start uploading as files are added (false: call ref.upload()). */
  auto?: boolean;
  /** Uploads at the same time (3). */
  concurrent?: number;
  /** A slim one-line zone. */
  compact?: boolean;
  words?: Record<string, string | ((...a: any[]) => string)>;
  onChange?: (files: FileDropFile[], fd: FileDropHandle) => void;
  onError?: (problem: { id: string; file: File; name: string; reason: 'type' | 'size' | 'count' | 'upload'; message: string; error: unknown }, fd: FileDropHandle) => void;
}
/** <FileDrop :upload="send" /> — template ref → FileDropHandle */
export const FileDrop: GeckoComponent<FileDropProps>;

/* ---------------- Wizard ---------------- */
export interface WizardHandle {
  /** The step on show (from 0); steps.length once finished. */
  readonly index: number;
  readonly finished: boolean;
  /** Every named field in the panels: { name: value }. */
  readonly values: Record<string, unknown>;
  /** Show a step without checking the one you are on. */
  go(index: number): WizardHandle;
  /** Check this step and move on (or finish). */
  next(): Promise<boolean>;
  back(): WizardHandle;
  /** Back to the first step with the fields as they started. */
  reset(): WizardHandle;
  setBusy(on: boolean): WizardHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface WizardStep {
  /** Also the name of the slot with this step's content (#bike). */
  id?: string;
  title: string;
  sub?: string;
  /** Plain text for the panel when it has no slot. */
  content?: string;
  optional?: boolean;
  /** true, a message, or a Promise of either; no validate: the browser's own checks on the fields. */
  validate?: (panel: HTMLElement, wz: WizardHandle) => true | false | string | Promise<true | false | string>;
}
export interface WizardProps {
  steps: WizardStep[];
  /** The step shown (v-model:index; applied with go(), without checking). */
  index?: number;
  'onUpdate:index'?: (index: number) => void;
  /** The step shown first. */
  start?: number;
  /** The header cannot jump past steps that are not finished (default true). */
  linear?: boolean;
  header?: 'steps' | 'bar' | 'none';
  /** Heading level of the panel titles (3). */
  level?: number;
  /** The progress header's name for screen readers. */
  label?: string;
  words?: { next?: string; back?: string; finish?: string; step?: (i: number, n: number) => string; done?: string; doneText?: string; optional?: string; completed?: string; locked?: string; busy?: string; invalid?: string; label?: string };
  onStep?: (index: number, wz: WizardHandle) => void;
  /** May return a Promise; false (or a message) keeps the last step open. */
  onFinish?: (values: Record<string, unknown>, wz: WizardHandle) => unknown | Promise<unknown>;
}
/** What every step slot gets. */
export interface WizardSlotProps { step: WizardStep; index: number }
/** Slots: one per step, named after its id (#bike), or #step for every step. */
export type WizardSlots = { step?: (props: WizardSlotProps) => VNodeChild } & { [id: string]: ((props: WizardSlotProps) => VNodeChild) | undefined };
/** <Wizard :steps="[{ id: 'bike', title: 'Bike' }]"><template #bike>…</template></Wizard> — template ref → WizardHandle */
export const Wizard: GeckoComponent<WizardProps, WizardSlots>;

/* ---------------- useValidation ---------------- */
/** A rule: '' (or true / null) when fine, else the message to show. */
export type ValidationRule = (value: any, values: Record<string, any>) => string | boolean | null | undefined;
/** What v-bind="v.field(name)" puts on an <input>/<textarea>/<select>. */
export interface ValidationField<K extends string> {
  name: K;
  ref: (el: Element | { $el: Element } | null) => void;
  onInput: () => void;
  'aria-invalid': true | undefined;
}
export interface Validation<K extends string> {
  /** The message of every field that is wrong now (reactive). */
  errors: Partial<Record<K, string>>;
  /** Attributes for the field: <input v-bind="v.field('email')">. */
  field(name: K): ValidationField<K>;
  /** Check every field (or these): marks and shakes the bad ones; true when all are fine. */
  validate(names?: K[]): boolean;
  /** Check one field. */
  check(name: K): boolean;
  /** Mark a field from elsewhere (a server answer); '' clears. */
  setError(name: K, message: string): void;
  /** Clear every message. */
  reset(): void;
  /** The current values of the fields. */
  values(): Record<K, any>;
}
/** const v = useValidation({ email: (v) => (v ? '' : 'Enter your email.') }) — call it in setup(). */
export function useValidation<K extends string>(rules: Record<K, ValidationRule>, options?: { live?: boolean; shake?: boolean }): Validation<K>;

/* ---------------- InlineEdit ---------------- */
export interface InlineEditHandle {
  /** Its element. */
  readonly el: HTMLElement;
  readonly value: string;
  readonly editing: boolean;
  edit(): InlineEditHandle;
  save(): Promise<boolean>;
  cancel(): InlineEditHandle;
  /** Show another text (no onChange). */
  set(value: string): InlineEditHandle;
  destroy(): void;
}
export interface InlineEditProps extends ModelProps<string> {
  /** The field's name for screen readers, e.g. 'Bike name'. */
  label?: string;
  /** Shown when empty (default 'Click to add'). */
  placeholder?: string;
  /** A textarea (⌘ / Ctrl + Enter saves). */
  multiline?: boolean;
  /** Clicking away: 'save' (default) | 'cancel'. */
  blur?: 'save' | 'cancel';
  maxLength?: number;
  /** Return a message to refuse the text. */
  validate?: (value: string) => string | false | null | undefined | void;
  /** Runs on save; may return a promise. Throw, or return false / a message, to refuse. */
  onSave?: (value: string) => unknown;
  onCancel?: () => void;
  words?: { edit?: string; save?: string; cancel?: string; saved?: string; empty?: string; failed?: string };
  /** After a save (v-model follows it). */
  onChange?: (value: string) => void;
}
/** <InlineEdit v-model="name" :on-save="rename" /> — template ref → InlineEditHandle */
export const InlineEdit: GeckoComponent<InlineEditProps>;

/* ---------------- MentionInput ---------------- */
export interface MentionPerson { id?: string | number; name: string; sub?: string; ini?: string; tone?: string }
export interface MentionInputHandle {
  /** Its element. */
  readonly el: HTMLElement;
  readonly value: string;
  /** Who is mentioned in the text now. */
  readonly mentions: MentionPerson[];
  set(text: string): MentionInputHandle;
  setPeople(people: MentionPerson[] | ((query: string) => MentionPerson[] | Promise<MentionPerson[]>)): MentionInputHandle;
  /** The same as setPeople (the name every list piece shares). */
  setItems(people: MentionPerson[] | ((query: string) => MentionPerson[] | Promise<MentionPerson[]>)): MentionInputHandle;
  /** Put a mention at the caret. */
  insert(person: MentionPerson): MentionInputHandle;
  close(): void;
  focus(): MentionInputHandle;
  destroy(): void;
}
export interface MentionInputProps extends ModelProps<string> {
  /** The people: a list, or (query) => list | Promise<list> to ask a server. */
  people?: MentionPerson[] | ((query: string) => MentionPerson[] | Promise<MentionPerson[]>);
  placeholder?: string;
  /** The box's name for screen readers. */
  label?: string;
  /** Starting height in lines (3); it grows to maxRows (8). */
  rows?: number;
  maxRows?: number;
  /** The character that opens the list ('@'). */
  trigger?: string;
  /** Most names in the list (6). */
  max?: number;
  onMention?: (person: MentionPerson) => void;
  /** ⌘ / Ctrl + Enter. */
  onSubmit?: (text: string, mentions: MentionPerson[]) => void;
  words?: { none?: string; label?: string };
  onChange?: (text: string, mentions: MentionPerson[]) => void;
}
/** <MentionInput v-model="text" :people="team" /> — template ref → MentionInputHandle */
export const MentionInput: GeckoComponent<MentionInputProps>;

/* ---------------- MoneyInput ---------------- */
export interface MoneyInputHandle {
  /** Its element. */
  readonly el: HTMLElement;
  readonly value: number | null;
  readonly text: string;
  set(value: number | null): MoneyInputHandle;
  focus(): MoneyInputHandle;
  destroy(): void;
}
export interface MoneyInputProps extends ModelProps<number | null> {
  /** The sign (default '฿'; '' for none). */
  currency?: string;
  /** The sign after the number. */
  after?: boolean;
  /** Digits after the point (2; 0 = whole numbers). */
  decimals?: number;
  /** How groups and the point are written ('en-US'). */
  locale?: string;
  /** Kept inside on blur. */
  min?: number | null;
  max?: number | null;
  placeholder?: string;
  label?: string;
  size?: '' | 'sm';
  onChange?: (value: number | null, text: string) => void;
}
/** <MoneyInput v-model="price" /> — template ref → MoneyInputHandle */
export const MoneyInput: GeckoComponent<MoneyInputProps>;

/* ---------------- PhoneInput ---------------- */
export interface PhoneInputHandle {
  /** Its element. */
  readonly el: HTMLElement;
  /** The digits. */
  readonly value: string;
  readonly text: string;
  readonly complete: boolean;
  set(digits: string): PhoneInputHandle;
  focus(): PhoneInputHandle;
  destroy(): void;
}
export interface PhoneInputProps extends ModelProps<string> {
  /** # is one digit ('###-###-####'), or (digits) => pattern. */
  pattern?: string | ((digits: string) => string);
  /** Shown before the field, e.g. '+66'. */
  prefix?: string;
  placeholder?: string;
  label?: string;
  size?: '' | 'sm';
  /** When the last digit of the pattern is typed. */
  onComplete?: (digits: string) => void;
  onChange?: (digits: string, text: string) => void;
}
/** <PhoneInput v-model="phone" prefix="+66" /> — template ref → PhoneInputHandle */
export const PhoneInput: GeckoComponent<PhoneInputProps>;

/* ---------------- InspectPins ---------------- */
type InspectWords = Partial<Record<'label' | 'hint' | 'mark' | 'marks' | 'empty' | 'emptyRead' | 'kind' | 'note' | 'notePlaceholder' | 'photo' | 'photoChange' | 'photoRemove' | 'photoFailed' | 'remove' | 'done' | 'close' | 'earlier' | 'added' | 'removed' | 'moved' | 'full', string | ((...a: any[]) => string)>> & { stages?: Record<string, string> };
export interface InspectPin {
  id?: string;
  /** % of the picture's width (0–100). */
  x: number;
  /** % of the picture's height (0–100). */
  y: number;
  /** A kind id ('scratch', 'dent'…). */
  kind?: string;
  note?: string;
  /** A photo URL. */
  photo?: string | null;
  /** 'pickup' | 'return' | your own. */
  stage?: string;
}
export interface InspectKind { id: string; label: string; color?: string }
export interface InspectPinsHandle {
  readonly el: HTMLElement;
  /** The box the pins sit on. */
  readonly picture: HTMLElement;
  readonly value: Required<InspectPin>[];
  /** New pins: the ones still there stay put, new ones drop in. */
  set(pins: InspectPin[]): InspectPinsHandle;
  /** Drop a pin (null when max is reached). */
  add(pin?: Partial<InspectPin>): Required<InspectPin> | null;
  remove(id: string): unknown;
  select(id: string | null): InspectPinsHandle;
  update(options: Partial<InspectPinsProps>): InspectPinsHandle;
  destroy(): void;
}
export interface InspectPinsProps extends ModelProps<InspectPin[]> {
  /** The picture (or backdrop). */
  image?: string;
  alt?: string;
  /** An HTML string or an element to mark instead of an image (e.g. an SVG outline). */
  backdrop?: string | Element;
  /** Box shape for a backdrop ('16 / 10'). */
  ratio?: string;
  /** default scratch, dent, crack, missing. */
  kinds?: InspectKind[];
  /** The check being done now: new pins get it ('pickup'). */
  stage?: string;
  /** Pins of another stage show faded and locked (true). */
  compare?: boolean;
  readOnly?: boolean;
  /** Each pin may carry a photo (true). */
  photos?: boolean;
  /** Upload a pin's photo, return its URL (default: a local object URL). */
  onPhoto?: (file: File, pin: InspectPin) => string | Promise<string>;
  max?: number;
  /** The list of marks beside the picture (true). */
  list?: boolean;
  words?: InspectWords;
  onChange?: (pins: Required<InspectPin>[], ins: InspectPinsHandle) => void;
  onSelect?: (pin: Required<InspectPin> | null, ins: InspectPinsHandle) => void;
}
/** <InspectPins v-model="pins" image="/bike-side.jpg" /> — template ref → InspectPinsHandle */
export const InspectPins: GeckoComponent<InspectPinsProps>;

/* ---------------- PhotoOrder ---------------- */
export interface OrderedPhoto { id?: string | number; url: string; name?: string; [key: string]: unknown }
export interface PhotoOrderHandle {
  readonly el: HTMLElement;
  /** The value: uploaded photos in order, [0] is the cover. */
  readonly photos: OrderedPhoto[];
  /** Every tile with its upload state. */
  readonly items: (OrderedPhoto & { status: 'uploading' | 'done' | 'failed'; progress: number })[];
  readonly busy: boolean;
  set(photos: OrderedPhoto[]): PhotoOrderHandle;
  /** Add files; returns the ones let in. */
  add(files: FileList | File[]): OrderedPhoto[];
  remove(id: string | number): PhotoOrderHandle;
  /** Bring back the photo removed last. */
  undo(): PhotoOrderHandle;
  move(id: string | number, index: number): PhotoOrderHandle;
  makeCover(id: string | number): PhotoOrderHandle;
  retry(id: string | number): PhotoOrderHandle;
  /** The file picker. */
  open(): PhotoOrderHandle;
  destroy(): void;
}
export interface PhotoOrderProps extends ModelProps<OrderedPhoto[]> {
  /** Most photos (10; 0 = no limit). */
  max?: number;
  accept?: string;
  /** MB per photo (10; 0 = no limit). */
  maxSize?: number;
  /** Upload one file: call onProgress(0…1); resolve to its URL or { url, id }. None = keep the local URL. */
  upload?: (file: File, onProgress: (fraction: number) => void, opts: { signal: AbortSignal }) => Promise<string | { url: string; id?: string | number }>;
  /** ms the Undo chip waits after a remove (5000; 0 = no undo). */
  undo?: number;
  /** The first photo is the cover (true). */
  cover?: boolean;
  words?: Partial<Record<string, string | ((...a: any[]) => string)>>;
  onChange?: (photos: OrderedPhoto[], po: PhotoOrderHandle) => void;
  onReject?: (file: File, reason: 'type' | 'size' | 'count', po: PhotoOrderHandle) => void;
  onError?: (photo: OrderedPhoto, error: unknown, po: PhotoOrderHandle) => void;
}
/** <PhotoOrder v-model="photos" :upload="send" /> — template ref → PhotoOrderHandle */
export const PhotoOrder: GeckoComponent<PhotoOrderProps>;

/* ---------------- AdBooking ---------------- */
export interface AdPlacement {
  id: string | number;
  label: string;
  /** Price per day. */
  price: number;
  /** e.g. '728 × 90'. */
  size?: string;
  /** Where it sits on the page map. */
  area: 'top' | 'side' | 'feed' | 'bottom';
  /** How many can book the same day (default: the capacity prop). */
  capacity?: number;
}
export interface AdBookingValue { placement: string | number | null; from: string | null; to: string | null }
/** Sold days: 'YYYY-MM-DD' strings (a repeat = one more sold) or { date: count | true }. */
export type AdBookedDays = string[] | Record<string, number | true>;
export interface AdBookingHandle {
  readonly el: HTMLElement;
  readonly value: AdBookingValue;
  readonly total: number;
  readonly days: number;
  /** From code (no @change); null clears. */
  set(value: Partial<AdBookingValue> | null, opts?: { animate?: boolean }): AdBookingHandle;
  update(options: Partial<AdBookingProps>): AdBookingHandle;
  /** Ask booked() again (after a sale). */
  refresh(): AdBookingHandle;
  /** A month (Date / 'YYYY-MM') or ±1. */
  go(where: DateLike | number): AdBookingHandle;
  destroy(): void;
}
export interface AdBookingProps extends ModelProps<Partial<AdBookingValue> | null> {
  placements?: AdPlacement[];
  /** Sold days: per placement (a function, maybe async, or a map by id) or the same for all. */
  booked?: ((id: string) => AdBookedDays | Promise<AdBookedDays>) | Record<string, AdBookedDays> | AdBookedDays;
  /** Bookings per day per placement (1). */
  capacity?: number;
  minDays?: number;
  /** 0 = no limit. */
  maxDays?: number;
  /** First day that can be booked (today). */
  min?: DateLike;
  max?: DateLike | null;
  locale?: string;
  /** 0 = Sunday, 1 = Monday (1). */
  weekStart?: number;
  /** Money. */
  format?: (n: number) => string;
  words?: Partial<Record<string, string | ((...a: any[]) => string)>>;
  onChange?: (value: AdBookingValue, info: { days: number; total: number; placement: AdPlacement | null }) => void;
  /** The Book button: may return a promise (false / reject = failed). */
  onBook?: (booking: { placement: string | number; from: string; to: string; days: number; total: number }) => unknown;
}
/** <AdBooking v-model="booking" :placements="spots" /> — template ref → AdBookingHandle */
export const AdBooking: GeckoComponent<AdBookingProps>;

/* ---------------- BoostPicker ---------------- */
export interface BoostPlan {
  id: string | number;
  days: number;
  price: number;
  note?: string;
  /** 'Popular', 'Best value'… */
  tag?: string;
  /** Expected views, × normal (the preview bars). */
  reach?: number;
}
export interface BoostPickerHandle {
  readonly el: HTMLElement;
  readonly value: string | null;
  readonly plan: BoostPlan | null;
  /** The preview card's handle. */
  readonly card: ListingCardHandle | null;
  /** Choose a plan (silent by default: no @change). */
  set(id: string | number | null, opts?: { silent?: boolean; animate?: boolean }): BoostPickerHandle;
  setStart(date: DateLike | number): BoostPickerHandle;
  update(options: Partial<BoostPickerProps>): BoostPickerHandle;
  destroy(): void;
}
export interface BoostPickerProps extends ModelProps<string | number | null> {
  plans?: BoostPlan[];
  /** listingCard() options for the live preview (none = no preview). */
  listing?: ListingCardOptions | null;
  /** When it starts (today). */
  start?: DateLike | number;
  /** Money. */
  format?: (n: number) => string;
  locale?: string;
  formatDate?: (date: Date) => string;
  words?: Partial<Record<'plans' | 'days' | 'perDay' | 'starts' | 'ends' | 'endsOn' | 'total' | 'buy' | 'pick' | 'busy' | 'done' | 'failed' | 'preview' | 'reach' | 'now' | 'boosted', string | ((...a: any[]) => string)>>;
  onChange?: (id: string | number | null, plan: BoostPlan | null, boost: BoostPickerHandle) => void;
  /** The pay button: may return a promise (reject / false = failed). */
  onBuy?: (plan: BoostPlan, boost: BoostPickerHandle) => unknown;
}
/** <BoostPicker v-model="plan" :plans="plans" /> — template ref → BoostPickerHandle */
export const BoostPicker: GeckoComponent<BoostPickerProps>;

export {};

/* ---------------- Form ---------------- */
import type { FormOptions, FormHandle } from '@gecko-ui-kit/components';
export interface FormProps<V = Record<string, any>, R = any> extends FormOptions<V, R> {
  /** Called once wired, with the handle: setErrors(), validate(), submit(), values()… */
  onReady?: (form: FormHandle<V>) => void;
  action?: string;
  method?: string;
  as?: string;
}
/** <Form :schema="Booking" :submit="book" @success="done">…</Form> */
export const Form: GeckoComponent<FormProps, { default?: () => VNodeChild }>;
