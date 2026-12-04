import type * as React from 'react';
import type { EnhancerProps } from './core.js';

/** Props of the element a text piece renders (any prop of the element, plus `as`). */
type ElementProps = Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'onChange'> & {
  /** Element to render (default 'span'; 'h1', 'p'…). */
  as?: React.ElementType;
};

/* ---------------- TextReveal ---------------- */

export interface TextRevealProps extends ElementProps {
  /** The text (a string). A new text plays again in place (retitle). */
  children?: string | number | (string | number)[];
  /** The text, instead of children. */
  text?: string;
  /** Seconds before the first letter (0). */
  delay?: number;
  /** Seconds between letters (0.022). */
  stagger?: number;
  /** Degrees each letter starts tilted (6). */
  tilt?: number;
  /** Seconds one letter takes (0.85). */
  duration?: number;
}
/** <TextReveal as="h1">Bikes for every trip</TextReveal> — the letters roll up out of a mask (title()). ref → the element. */
export const TextReveal: React.ForwardRefExoticComponent<TextRevealProps & React.RefAttributes<HTMLElement>>;

/* ---------------- Typewriter ---------------- */

export interface TypewriterOptions {
  /** The phrases, typed in turn (default: the children's text as one phrase). A new list is typed in place. */
  phrases?: string[];
  /** Seconds per letter while typing (0.06). */
  speed?: number;
  /** 0 = even rhythm, 1 = very uneven (0.6). */
  jitter?: number;
  /** Seconds per letter while deleting (0.03). */
  eraseSpeed?: number;
  /** Delete letter by letter, or select the phrase and clear it at once. */
  erase?: 'backspace' | 'select';
  /** Seconds a finished phrase stays before it is deleted (1.6). */
  hold?: number;
  /** Seconds of empty caret before the next phrase (0.35). */
  gap?: number;
  /** Seconds before the first letter (0.3). */
  delay?: number;
  /** false: stop on the last phrase (true). */
  loop?: boolean;
  /** The caret's look, or false for none ('bar'). */
  caret?: 'bar' | 'block' | 'underscore' | false;
  /** Pause while the element is off screen (true). */
  whenVisible?: boolean;
  /** Language for letter splitting and the screen-reader list (default: the page's lang). */
  locale?: string;
  /** What screen readers hear instead of the phrase list. */
  label?: string;
  /** A phrase has been typed out in full. */
  onPhrase?: (index: number, text: string) => void;
  /** Stop typing (true) and go on (false). */
  paused?: boolean;
}
export interface TypewriterHandle {
  /** Index of the phrase being typed. */
  readonly phrase: number;
  play(): TypewriterHandle;
  pause(): TypewriterHandle;
  /** Start again from the first phrase. */
  restart(): TypewriterHandle;
  /** Delete the current phrase and type these. */
  set(phrases: string[]): TypewriterHandle;
  readonly el: HTMLElement;
}
export interface TypewriterProps extends ElementProps, TypewriterOptions {
  /** One phrase as text, when `phrases` is not given. */
  children?: string | number | (string | number)[];
}
/** <Typewriter phrases={['scooters', 'e-bikes']} /> — text typed letter by letter behind a caret. ref → the handle. */
export const Typewriter: React.ForwardRefExoticComponent<TypewriterProps & React.RefAttributes<TypewriterHandle>>;

/* ---------------- Rotator ---------------- */

export interface RotatorOptions {
  /** The words, in turn. A new list starts again from the first word. */
  words: string[];
  /** Seconds each word stays (2.2). */
  every?: number;
  /** How the word changes ('roll'). */
  effect?: 'roll' | 'drop' | 'slide' | 'blur' | 'letters';
  /** Seconds the change takes (0.6). */
  duration?: number;
  /** GSAP ease of the landing ('back.out(1.6)'). */
  ease?: string;
  /** 'letters' only: seconds between letters (0.03). */
  stagger?: number;
  /** Change by itself (true); false: only through `index` or the handle. */
  auto?: boolean;
  /** Pause while off screen (true). */
  whenVisible?: boolean;
  /** Language of the screen-reader list. */
  locale?: string;
  /** What screen readers hear instead of the word list. */
  label?: string;
  /** The word changed. */
  onChange?: (index: number, word: string) => void;
  /** Show this word (changes to it, animated). */
  index?: number;
  /** Stop changing (true) and go on (false). */
  paused?: boolean;
  /** A soft highlight box behind the word (class rot--pill). */
  pill?: boolean;
}
export interface RotatorHandle {
  readonly index: number;
  next(): RotatorHandle;
  go(index: number): RotatorHandle;
  play(): RotatorHandle;
  pause(): RotatorHandle;
  set(words: string[]): RotatorHandle;
  readonly el: HTMLElement;
}
export interface RotatorProps extends ElementProps, RotatorOptions {}
/** <Rotator words={['scooter', 'e-bike']} pill /> — one word in a sentence keeps changing. ref → the handle. */
export const Rotator: React.ForwardRefExoticComponent<RotatorProps & React.RefAttributes<RotatorHandle>>;

/* ---------------- Shine ---------------- */

export interface ShineOptions {
  /** 'gradient' (brand gradient letters, white glint), 'ink' (grey letters, ink band) or 'color' (own colour). */
  look?: 'gradient' | 'ink' | 'color';
  /** 'loop' forever (paused off screen), 'view' once each time it scrolls into view, 'hover' on pointer / focus. */
  trigger?: 'loop' | 'view' | 'hover';
  /** Seconds one sweep takes (1.4). */
  duration?: number;
  /** 'loop': seconds of rest between sweeps (1.8). */
  repeatDelay?: number;
  /** Seconds before the first sweep (0). */
  delay?: number;
  /** GSAP ease ('power2.inOut'). */
  ease?: string;
  /** Slant of the band in degrees (110). */
  angle?: number;
  /** Band width, percent of the sweep layer (12). */
  width?: number;
  /** Colour of the band (default: from the look). */
  color?: string;
}
/** <Shine as="h2">Fresh roast</Shine> — a band of light sweeps across the letters. ref → the element. */
export const Shine: React.ForwardRefExoticComponent<EnhancerProps<ShineOptions> & React.RefAttributes<HTMLElement>>;

/* ---------------- Highlighter ---------------- */

export interface HighlighterOptions {
  /** Which words inside get the stroke ('mark'). */
  selector?: string;
  /** Behind the words, or a thick stroke under them ('marker'). */
  look?: 'marker' | 'underline';
  /** Theme colour ('accent'). */
  tone?: 'accent' | 'amber' | 'green' | 'rose' | 'sky' | 'violet';
  /** Any see-through CSS colour instead of a tone. */
  color?: string;
  /** When it scrolls into view, straight away, or only through `active` ('view'). */
  trigger?: 'view' | 'now' | 'manual';
  /** 'view': how much of the element must be on screen, 0–1 (0.6). */
  threshold?: number;
  /** 'view': false draws again every time it comes back (true). */
  once?: boolean;
  /** Seconds one stroke takes (0.8). */
  duration?: number;
  /** Seconds between strokes (0.35). */
  stagger?: number;
  /** Seconds before the first stroke (0). */
  delay?: number;
  /** GSAP ease ('power2.inOut'). */
  ease?: string;
  /** Draw the strokes now (true) or clear them (false); with trigger 'manual'. */
  active?: boolean;
}
/** <Highlighter>Helmets are <mark>free</mark></Highlighter> — marker strokes behind the <mark> words. ref → the element. */
export const Highlighter: React.ForwardRefExoticComponent<EnhancerProps<HighlighterOptions> & React.RefAttributes<HTMLElement>>;

/* ---------------- ScrollReveal ---------------- */

/** An element, a ref to one, or a selector. */
export type ElementLike = Element | string | React.RefObject<Element | null> | null;

export interface ScrollRevealOptions {
  /** How it arrives ('rise'). */
  effect?: 'fade' | 'rise' | 'slide' | 'zoom' | 'blur';
  /** Split each target into words that arrive one after another. */
  words?: boolean;
  /** px to rise from (28). */
  y?: number;
  /** px to slide from; below 0 = from the left (-32). */
  x?: number;
  /** 'zoom' start size (0.94). */
  scale?: number;
  /** 'blur' start blur in px (10). */
  blur?: number;
  /** Seconds per block (0.8) or per word (0.7). */
  duration?: number;
  /** Seconds between blocks that enter together (0.08). */
  stagger?: number;
  /** Seconds between words (0.04). */
  wordStagger?: number;
  /** Seconds before it starts (0). */
  delay?: number;
  /** GSAP ease ('expo.out' for blocks, 'power3.out' for words). */
  ease?: string;
  /** false: hide again on leaving, play every time (true). */
  once?: boolean;
  /** How much of a block must be visible before it plays, 0–1 (0.2). */
  threshold?: number;
  /** IntersectionObserver rootMargin ('0px 0px -6% 0px'). */
  rootMargin?: string;
  /** The scrolling box (default the page). */
  root?: ElementLike;
  /** A block was revealed. */
  onEnter?: (el: Element) => void;
  /** A block was hidden again (once: false). */
  onLeave?: (el: Element) => void;
}
export interface ScrollRevealProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'>, ScrollRevealOptions {
  /** Element to render ('div'). */
  as?: React.ElementType;
  /** A selector inside: reveal each match instead of the element itself (':scope > article'). */
  items?: string;
  children?: React.ReactNode;
}
/** <ScrollReveal effect="rise">…</ScrollReveal> — arrives when it scrolls into view. ref → the element. */
export const ScrollReveal: React.ForwardRefExoticComponent<ScrollRevealProps & React.RefAttributes<HTMLElement>>;

/* ---------------- BlurIn ---------------- */

export interface BlurInProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render ('p'). */
  as?: React.ElementType;
  /** Start blur in px (10). */
  blur?: number;
  /** Start offset of each word, percent of a line (25). */
  y?: number;
  /** Seconds per word (0.7). */
  duration?: number;
  /** Seconds between words (0.04). */
  stagger?: number;
  /** Seconds before the first word (0). */
  delay?: number;
  /** GSAP ease ('power3.out'). */
  ease?: string;
  children?: React.ReactNode;
}
/** <BlurIn>Slow mornings…</BlurIn> — the words come into focus one after another, right away. ref → the element. */
export const BlurIn: React.ForwardRefExoticComponent<BlurInProps & React.RefAttributes<HTMLElement>>;

/* ---------------- ScrollProgress ---------------- */

export interface ScrollProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'children'> {
  /** The scrolling box (default the page). */
  root?: ElementLike;
  /** How far it has been read, 0…1. */
  onChange?: (progress: number) => void;
}
/** <ScrollProgress /> — a thin line that fills as the page (or root) is read. ref → the element. */
export const ScrollProgress: React.ForwardRefExoticComponent<ScrollProgressProps & React.RefAttributes<HTMLDivElement>>;

/* ---------------- Odometer ---------------- */

export interface OdometerProps extends ElementProps {
  /** The number (or a ready-made string). A new value rolls in place. */
  value: number | string;
  /** Intl.NumberFormat options, or a function that returns the text (default: grouped digits). */
  format?: Intl.NumberFormatOptions | ((value: number) => string);
  /** Locale for Intl (default: the browser's). */
  locale?: string;
  /** Seconds one column takes to roll (0.9). */
  duration?: number;
  /** Seconds between columns, from the right (0.06). */
  stagger?: number;
  /** 'auto': up when the number grows, down when it shrinks. */
  direction?: 'auto' | 'up' | 'down';
  /** GSAP ease ('back.out(1.15)'). */
  ease?: string;
  /** On mount, roll in from this value instead of just showing. */
  from?: number | string;
}
/** <Odometer value={1990} format={{ style: 'currency', currency: 'THB' }} /> — digits roll like a meter. ref → the element. */
export const Odometer: React.ForwardRefExoticComponent<OdometerProps & React.RefAttributes<HTMLElement>>;

/* ---------------- CountUp ---------------- */

export interface CountUpProps extends ElementProps {
  /** The number. A new value counts from the number on screen. */
  value: number;
  /** Count from this on mount (0). */
  from?: number;
  /** Seconds the count takes (1.2). */
  duration?: number;
  /** Seconds before it starts on mount (0). */
  delay?: number;
  /** Text before the number ('฿'). */
  prefix?: string;
  /** Text after the number (' / 5'). */
  suffix?: string;
  /** Digits after the point (0). */
  decimals?: number;
  /** Locale for the grouping ('en-US'). */
  locale?: string;
  /** Your own text for a value (instead of prefix / suffix / decimals). */
  format?: (value: number) => string;
  /** Tint green going up, red going down, when the value changes. */
  tick?: boolean;
}
/** <CountUp value={48250} prefix="฿" /> — the number counts up (num() + count()). ref → the element. */
export const CountUp: React.ForwardRefExoticComponent<CountUpProps & React.RefAttributes<HTMLElement>>;

export {};
