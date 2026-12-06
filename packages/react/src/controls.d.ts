import type * as React from 'react';
import type { IconLike } from './core.js';

type ButtonAttrs = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'defaultValue'>;
type DivAttrs = Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>;

/** An option: [value, label, icon?, count?], { value, label, icon, count, disabled } or a plain string. count: a number shown after the label (Segmented). */
export type Option<V extends string = string> = [V, React.ReactNode?, IconLike?, (number | string)?] | { value: V; label?: React.ReactNode; icon?: IconLike; count?: number | string; disabled?: boolean } | V;
export function normOption<V extends string>(o: Option<V>): { value: V; label: React.ReactNode; icon?: IconLike; count?: number | string; disabled?: boolean };

export interface SwitchProps extends ButtonAttrs {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name (aria-label). */
  label?: string;
}
/** <Switch checked={on} onChange={setOn} label="Wi-Fi" /> */
export const Switch: React.ForwardRefExoticComponent<SwitchProps & React.RefAttributes<HTMLButtonElement>>;

export interface SegmentedProps<V extends string = string> extends DivAttrs {
  options: Option<V>[];
  value?: V;
  defaultValue?: V;
  onChange?: (value: V, event: React.MouseEvent<HTMLButtonElement>) => void;
  size?: 'sm' | (string & {});
  name?: string;
}
/** <Segmented options={[['list', 'List', 'list'], ['grid', 'Grid', 'cards']]} value={v} onChange={setV} /> */
export const Segmented: React.ForwardRefExoticComponent<SegmentedProps & React.RefAttributes<HTMLDivElement>>;

export interface CheckboxProps extends Omit<ButtonAttrs, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name (aria-label). */
  label?: string;
}
/** <Checkbox checked={done} onChange={setDone} label="Helmet returned" /> */
export const Checkbox: React.ForwardRefExoticComponent<CheckboxProps & React.RefAttributes<HTMLButtonElement>>;

/** A tab: [value, label, count?], { value, label, count, disabled } or a plain string. */
export type TabItem<V extends string = string> = [V, React.ReactNode?, (number | string)?] | { value: V; label?: React.ReactNode; count?: number | string; disabled?: boolean } | V;
export interface TabsProps<V extends string = string> extends DivAttrs {
  items: TabItem<V>[];
  value?: V;
  defaultValue?: V;
  onChange?: (value: V, event: React.MouseEvent<HTMLButtonElement>) => void;
  /** data-tabs name (default 'tabs'). */
  name?: string;
}
/** <Tabs items={[['all', 'All'], ['late', 'Late', 3]]} value={tab} onChange={setTab} /> */
export const Tabs: React.ForwardRefExoticComponent<TabsProps & React.RefAttributes<HTMLDivElement>>;

interface ChipsBase extends DivAttrs {
  options: Option[];
  /** data-chips name (default 'chips'). */
  name?: string;
}
export interface ChipsSingleProps extends ChipsBase {
  multi?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: React.MouseEvent<HTMLButtonElement>) => void;
}
export interface ChipsMultiProps extends ChipsBase {
  /** Several can be picked; value is an array. */
  multi: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[], event: React.MouseEvent<HTMLButtonElement>) => void;
}
export type ChipsProps = ChipsSingleProps | ChipsMultiProps;
/** <Chips options={[['all', 'All'], ['scooter', 'Scooters']]} value={kind} onChange={setKind} /> */
export const Chips: React.ForwardRefExoticComponent<ChipsProps & React.RefAttributes<HTMLDivElement>>;

type InputAttrs = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'defaultValue' | 'type' | 'size'>;
export interface RangeProps extends InputAttrs {
  value?: number;
  /** Default: halfway between min and max. */
  defaultValue?: number;
  onChange?: (value: number, event: React.ChangeEvent<HTMLInputElement>) => void;
  min?: number;
  max?: number;
  step?: number;
}
/** <Range min={1} max={14} value={days} onChange={setDays} /> */
export const Range: React.ForwardRefExoticComponent<RangeProps & React.RefAttributes<HTMLInputElement>>;

export interface SwatchProps extends InputAttrs {
  /** '#rrggbb'. */
  value?: string;
  /** Default '#5b4cf0'. */
  defaultValue?: string;
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
}
/** <Swatch value={colour} onChange={setColour} aria-label="Label colour" /> */
export const Swatch: React.ForwardRefExoticComponent<SwatchProps & React.RefAttributes<HTMLInputElement>>;

export interface SearchBoxProps extends InputAttrs {
  /** Also the aria-label (default 'Search…'). */
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Enter pressed with text in the box (an empty box shakes instead). */
  onSearch?: (text: string, event: React.KeyboardEvent<HTMLInputElement>) => void;
  size?: 'sm' | (string & {});
}
/** <SearchBox placeholder="Search bikes…" onSearch={run} /> — ref is the <input>. */
export const SearchBox: React.ForwardRefExoticComponent<SearchBoxProps & React.RefAttributes<HTMLInputElement>>;

/** A group of options with a small heading. */
export interface SelectGroup<V extends string = string> { group: string; options: Option<V>[] }
export interface SelectProps<V extends string = string> extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value' | 'defaultValue' | 'size' | 'multiple'> {
  /** [value, label, icon?], { value, label, icon, disabled }, 'value', or { group, options }. Labels are text; icons are icon names. */
  options: (Option<V> | SelectGroup<V>)[];
  value?: V;
  /** Default: the first option. */
  defaultValue?: V;
  onChange?: (value: V, event: React.ChangeEvent<HTMLSelectElement>) => void;
  /** 'sm': the small dropdown. */
  size?: 'sm' | (string & {});
}
/** <Select options={[['scooter', 'Scooter 125'], ['ebike', 'E-bike']]} value={bike} onChange={setBike} /> — ref is the <select>. */
export const Select: React.ForwardRefExoticComponent<SelectProps & React.RefAttributes<HTMLSelectElement>>;

export interface OtpProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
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
  /** The code in the boxes (controlled). */
  value?: string;
  defaultValue?: string;
  /** Runs as the code is typed. */
  onChange?: (code: string) => void;
  /** The last box was filled. Return (or resolve) true / 'good' to play the green wave, false / 'bad' to shake and clear. */
  onComplete?: (code: string, el: HTMLDivElement) => boolean | 'good' | 'bad' | void | Promise<boolean | 'good' | 'bad' | void>;
  /** On 'good', gather the boxes into one tick (default true). */
  gather?: boolean;
  /** On 'bad', empty the boxes for another try (default true). */
  clear?: boolean;
  disabled?: boolean;
  /** Put the cursor in the first box. */
  autoFocus?: boolean;
}
/** <Otp length={6} split onComplete={(code) => verify(code)} /> — ref is the .gk-otp element. */
export const Otp: React.ForwardRefExoticComponent<OtpProps & React.RefAttributes<HTMLDivElement>>;

export {};
