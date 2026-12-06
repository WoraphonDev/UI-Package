import type * as React from 'react';
import type { EnhancerProps } from './core.js';

/* ---------------- Rise ---------------- */

export interface RiseProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render ('div'). */
  as?: React.ElementType;
  /** rise: fade in and float up · slide: from a side · deal: drop in tilted · reveal: small fade-down of the element itself. */
  kind?: 'rise' | 'slide' | 'deal' | 'reveal';
  /** A selector inside: animate the matches instead of the direct children. */
  items?: string;
  /** px it comes from below (rise 26, slide 12; reveal -4 = from above). */
  y?: number;
  /** slide: px it comes from the side (0; below 0 = from the left). */
  x?: number;
  /** Seconds between items (rise 0.06, slide 0.04, deal 0.07). */
  stagger?: number;
  /** Seconds before it starts on mount (0). */
  delay?: number;
  /** Seconds per item (rise 0.8, slide 0.55). */
  duration?: number;
  /** deal: degrees the cards start tilted (2.5). */
  tilt?: number;
  /** Children added later arrive the same way (true). */
  animateNew?: boolean;
  children?: React.ReactNode;
}
/** <Rise>{cards}</Rise> — the children arrive one after another (rise / slide / deal / reveal). ref → the element. */
export const Rise: React.ForwardRefExoticComponent<RiseProps & React.RefAttributes<HTMLElement>>;

/* ---------------- Magnetic & Lift ---------------- */

export interface MagneticOptions {
  /** Share of the pointer's sideways distance it moves (0.2). */
  strength?: number;
  /** Share of the pointer's up / down distance it moves (0.28). */
  strengthY?: number;
  /** A multiplier for this element (data-magnet). */
  magnet?: number;
}
/** <Magnetic><Button>Book</Button></Magnetic> — leans toward the pointer (mouse / trackpad). ref → the element. */
export const Magnetic: React.ForwardRefExoticComponent<EnhancerProps<MagneticOptions> & React.RefAttributes<HTMLElement>>;

export interface LiftOptions {
  /** px it moves on hover (-4; the value goes on data-lift). */
  y?: number;
}
/** <Lift as="article" y={-6}>…</Lift> — rises a few pixels on hover (mouse / trackpad). ref → the element. */
export const Lift: React.ForwardRefExoticComponent<EnhancerProps<LiftOptions> & React.RefAttributes<HTMLElement>>;

/* ---------------- Tilt ---------------- */

export interface TiltOptions {
  /** Degrees at the card's edge (12). */
  max?: number;
  /** Size while the pointer is on it (1.03). */
  scale?: number;
  /** px of 3D depth; smaller = stronger (900). */
  perspective?: number;
  /** A soft light that follows the pointer (true). Colour: --gk-tilt-glare. */
  glare?: boolean;
  /** How far data-depth layers drift, as a share of their depth (0.25). */
  parallax?: number;
  /** Seconds the card takes to catch up with the pointer (0.35). */
  follow?: number;
  /** Seconds it takes to settle back (1). */
  spring?: number;
}
/** <Tilt max={12} glare className="gk-card">…children with data-depth…</Tilt> */
export const Tilt: React.ForwardRefExoticComponent<EnhancerProps<TiltOptions> & React.RefAttributes<HTMLElement>>;

/* ---------------- Spotlight ---------------- */

export interface SpotlightOptions {
  /** The cards: a selector inside, or elements (default: the children). */
  items?: string | Element[];
  /** px across the light (240). */
  size?: number;
  /** Seconds the light takes to catch up with the pointer; 0 = glued to it (0.2). */
  follow?: number;
  /** Light up the edges (true). */
  border?: boolean;
  /** A faint glow inside the cards (true). */
  fill?: boolean;
  /** A focused card pulls the light onto itself (true). */
  focus?: boolean;
}
/** <Spotlight>{cards}</Spotlight> — a light follows the pointer across the cards. ref → the element. */
export const Spotlight: React.ForwardRefExoticComponent<EnhancerProps<SpotlightOptions> & React.RefAttributes<HTMLElement>>;

/* ---------------- Marquee ---------------- */

export interface MarqueeProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render ('div'). */
  as?: React.ElementType;
  /** The list element ('ul'; items become <li>, with any other tag <div>). */
  listAs?: 'ul' | 'ol' | 'div';
  /** Pixels per second (50). */
  speed?: number;
  /** Which way it slides ('left'). */
  direction?: 'left' | 'right';
  /** Hover or keyboard focus slows it to a stop (true). */
  pauseOnHover?: boolean;
  /** Space between items: px, or any CSS length (default --gk-marquee-gap, 40px). */
  gap?: number | string;
  /** Soften the left and right edges (true). */
  fade?: boolean;
  /** A button that pauses and plays (element, ref or selector); it gets aria-pressed and a label. */
  button?: Element | string | React.RefObject<Element | null> | null;
  /** The button's labels. */
  words?: { pause?: string; play?: string };
  /** Stop it (true) and let it go on (false). */
  paused?: boolean;
  /** The items: each child becomes one. */
  children?: React.ReactNode;
}
export interface MarqueeHandle {
  play(): void;
  pause(): void;
  toggle(): void;
  readonly paused: boolean;
  /** Measure again. */
  refresh(): void;
  readonly el: HTMLElement;
}
/** <Marquee aria-label="Partners">{logos}</Marquee> — an endless sideways strip. ref → the handle. */
export const Marquee: React.ForwardRefExoticComponent<MarqueeProps & React.RefAttributes<MarqueeHandle>>;

export {};
