import type { GeckoComponent, ModelProps, IconLike } from './core.js';

/** Attributes of a form control that go on its native element. */
interface FormAttrs {
  name?: string;
  disabled?: boolean;
}

/** An option: [value, label, icon?, count?], { value, label, icon, count, disabled } or a plain string. count: a number shown after the label (Segmented). */
export type Option<V extends string = string> = [V, string?, IconLike?, (number | string)?] | { value: V; label?: string; icon?: IconLike; count?: number | string; disabled?: boolean } | V;
export function normOption<V extends string>(o: Option<V>): { value: V; label: string; icon?: IconLike; count?: number | string; disabled?: boolean };

export interface SwitchProps extends ModelProps<boolean> {
  /** Accessible name (aria-label). */
  label?: string;
  onChange?: (checked: boolean, event: MouseEvent) => void;
  /** Runs first; call event.preventDefault() to keep it as it is. */
  onClick?: (event: MouseEvent) => void;
}
/** <Switch v-model="on" label="Wi-Fi" /> */
export const Switch: GeckoComponent<SwitchProps>;

export interface SegmentedProps extends ModelProps<string> {
  options: Option[];
  onChange?: (value: string, event: MouseEvent) => void;
  size?: 'sm' | (string & {});
  name?: string;
}
/** <Segmented v-model="view" :options="[['list', 'List', 'list'], ['grid', 'Grid', 'cards']]" /> */
export const Segmented: GeckoComponent<SegmentedProps>;

export interface CheckboxProps extends ModelProps<boolean> {
  /** Accessible name (aria-label). */
  label?: string;
  onChange?: (checked: boolean, event: MouseEvent) => void;
  /** Runs first; call event.preventDefault() to keep it as it is. */
  onClick?: (event: MouseEvent) => void;
  disabled?: boolean;
}
/** <Checkbox v-model="done" label="Helmet returned" /> */
export const Checkbox: GeckoComponent<CheckboxProps>;

/** A tab: [value, label, count?], { value, label, count, disabled } or a plain string. */
export type TabItem<V extends string = string> = [V, string?, (number | string)?] | { value: V; label?: string; count?: number | string; disabled?: boolean } | V;
export interface TabsProps extends ModelProps<string> {
  items: TabItem[];
  onChange?: (value: string, event: MouseEvent) => void;
  /** data-tabs name (default 'tabs'). */
  name?: string;
}
/** <Tabs v-model="tab" :items="[['all', 'All'], ['late', 'Late', 3]]" /> */
export const Tabs: GeckoComponent<TabsProps>;

interface ChipsBase {
  options: Option[];
  /** data-chips name (default 'chips'). */
  name?: string;
}
export interface ChipsSingleProps extends ChipsBase, ModelProps<string> {
  multi?: false;
  onChange?: (value: string, event: MouseEvent) => void;
}
export interface ChipsMultiProps extends ChipsBase, ModelProps<string[]> {
  /** Several can be picked; the v-model value is an array. */
  multi: true;
  onChange?: (values: string[], event: MouseEvent) => void;
}
export type ChipsProps = ChipsSingleProps | ChipsMultiProps;
/** <Chips v-model="kind" :options="[['all', 'All'], ['scooter', 'Scooters']]" />, <Chips v-model="picked" multi :options="…" /> */
export const Chips: GeckoComponent<ChipsProps>;

export interface RangeProps extends ModelProps<number>, FormAttrs {
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** Runs while it moves. Without v-model / default-value it starts halfway. */
  onChange?: (value: number, event: Event) => void;
}
/** <Range v-model="days" :min="1" :max="14" /> */
export const Range: GeckoComponent<RangeProps>;

export interface SwatchProps extends ModelProps<string>, FormAttrs {
  /** Runs while the colour changes, with '#rrggbb'. Default colour '#5b4cf0'. */
  onChange?: (value: string, event: Event) => void;
}
/** <Swatch v-model="colour" aria-label="Label colour" /> */
export const Swatch: GeckoComponent<SwatchProps>;

export interface SearchBoxProps extends ModelProps<string>, FormAttrs {
  /** Also the aria-label (default 'Search…'). */
  placeholder?: string;
  /** Runs as it is typed. */
  onChange?: (value: string, event: Event) => void;
  /** Enter pressed with text in the box (an empty box shakes instead). */
  onSearch?: (text: string, event: KeyboardEvent) => void;
  size?: 'sm' | (string & {});
  autocomplete?: string;
  autofocus?: boolean;
}
/** <SearchBox v-model="q" placeholder="Search bikes…" @search="run" /> — class / style on the box, the rest on the <input>. */
export const SearchBox: GeckoComponent<SearchBoxProps>;

/** A group of options with a small heading. */
export interface SelectGroup<V extends string = string> { group: string; options: Option<V>[] }
export interface SelectProps extends ModelProps<string>, FormAttrs {
  /** [value, label, icon?], { value, label, icon, disabled }, 'value', or { group, options }. Icons are icon names. Default value: the first option. */
  options: (Option | SelectGroup)[];
  onChange?: (value: string, event: Event) => void;
  /** 'sm': the small dropdown. */
  size?: 'sm' | (string & {});
  required?: boolean;
}
/** <Select v-model="bike" :options="[['scooter', 'Scooter 125'], ['ebike', 'E-bike']]" /> — attributes go on the <select>. */
export const Select: GeckoComponent<SelectProps>;

/** What @complete may answer: true / 'good' plays the green wave, false / 'bad' shakes and clears. */
export type OtpAnswer = boolean | 'good' | 'bad' | void;
export interface OtpProps extends ModelProps<string> {
  /** Number of boxes (default 6). */
  length?: number;
  /** A dash in the middle. */
  split?: boolean;
  /** Dots instead of digits, like a PIN pad. */
  mask?: boolean;
  /** Allow A–Z as well as digits (shown in capitals). */
  letters?: boolean;
  /** Read by screen readers (default 'Verification code'). */
  label?: string;
  /** data-otp name (default 'code'). */
  name?: string;
  /** Runs as the code is typed. */
  onChange?: (code: string) => void;
  /** The last box was filled. Return (or resolve) the answer to play it. */
  onComplete?: (code: string, el: HTMLDivElement) => OtpAnswer | Promise<OtpAnswer>;
  /** On 'good', gather the boxes into one tick (default true). */
  gather?: boolean;
  /** On 'bad', empty the boxes for another try (default true). */
  clear?: boolean;
  disabled?: boolean;
  /** Put the cursor in the first box. */
  autofocus?: boolean;
}
/** <Otp v-model="code" :length="6" split @complete="verify" /> */
export const Otp: GeckoComponent<OtpProps>;

export {};
