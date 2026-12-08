import type * as React from 'react';
import type { EnhancerProps } from './core.js';

/* ---------- Rise ---------- */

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

/* ---------- Magnetic & Lift ---------- */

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

/* ---------- Tilt ---------- */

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

/* ---------- Spotlight ---------- */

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

/* ---------- Marquee ---------- */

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

/* ---------- CardExpand ---------- */

export interface CardExpandProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange' | 'defaultValue'> {
  /** Element to render around the cards ('div'). */
  as?: React.ElementType;
  /** The open card's data-value, or null when closed (controlled). */
  value?: string | number | null;
  /** The card open at first (uncontrolled). */
  defaultValue?: string | number | null;
  /** Called with the card's data-value when one opens, and null when it closes. */
  onChange?: (value: string | null) => void;
  /** The detail panel's content: a function of the open card's value, or a node. */
  panel?: ((value: string) => React.ReactNode) | React.ReactNode;
  /** Extra class on the panel (it always has gk-expand). Size: --gk-expand-w / --gk-expand-h. */
  panelClassName?: string;
  /** The dialog's name for screen readers. */
  panelLabel?: string;
  /** The cards: a selector inside (default: the children that have data-value). */
  items?: string;
  /** Seconds to open; closing takes 0.8 of it (0.6). */
  duration?: number;
  /** How the surface grows ('expo.out'). */
  ease?: string;
  /** Parts with the same data-expand="…" in the card and the panel fly between them (true). */
  shared?: boolean;
  /** What rises in once it opens: a selector inside the panel (default: the panel's children). */
  content?: string;
  /** Dim the page behind; a click on it closes (true). */
  backdrop?: boolean;
  /** The page behind does not scroll while it is open (true). */
  lock?: boolean;
  /** When a card starts to open / close, and when the animation has finished. */
  onOpen?: (value: string | null) => void;
  onClose?: (value: string | null) => void;
  /** true when a card starts to open, false when it starts to close (after onOpen / onClose). */
  onOpenChange?: (open: boolean) => void;
  onOpened?: (value: string | null) => void;
  onClosed?: (value: string | null) => void;
  children?: React.ReactNode;
}
export interface CardExpandHandle {
  /** Open the card with this data-value. */
  open(value: string | number): void;
  close(): void;
  readonly isOpen: boolean;
  /** The element around the cards. */
  readonly el: HTMLElement | null;
  /** The panel element (at the end of <body>). */
  readonly panel: HTMLElement | null;
}
/** <CardExpand panel={(id) => <Detail id={id} />}>{cards with data-value}</CardExpand> — a card grows into its detail panel. */
export const CardExpand: React.ForwardRefExoticComponent<CardExpandProps & React.RefAttributes<CardExpandHandle>>;

/* ---------- Ripple ---------- */

export interface RippleOptions {
  /** A selector inside: pressing a match ripples it (also matches added later). */
  items?: string;
  /** The ripple's colour (default: the text colour, or --gk-ripple-c). */
  color?: string;
  /** How strong it is at the start (0.22). */
  opacity?: number;
  /** Seconds to fill the element (0.55). */
  duration?: number;
  /** Always start from the middle (false). */
  center?: boolean;
  /** Enter / Space start a ripple from the middle (true). */
  keys?: boolean;
}
/** <Ripple as="button" className="gk-btn">Book</Ripple> — a ring of colour spreads from where you pressed. ref → the element. */
export const Ripple: React.ForwardRefExoticComponent<EnhancerProps<RippleOptions> & React.RefAttributes<HTMLElement>>;

/* ---------- StackCards ---------- */

export interface StackCardsOptions {
  /** The cards: a selector inside (default: the children). */
  items?: string;
  /** px from the top of the scrolling area where the first card stops (24). */
  top?: number;
  /** px of each earlier card that stays visible (12). */
  peek?: number;
  /** How much smaller a card gets for each card on top of it (0.04). */
  shrink?: number;
  /** How much darker a covered card gets (0.25). */
  dim?: number;
}
/** <StackCards>{cards}</StackCards> — on scroll each card settles on top of the one before it. ref → the element. */
export const StackCards: React.ForwardRefExoticComponent<EnhancerProps<StackCardsOptions> & React.RefAttributes<HTMLElement>>;

/* ---------- PullRefresh ---------- */

export interface PullRefreshProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render ('div'). */
  as?: React.ElementType;
  /** Runs when you let go past the line (or on ref.refresh()); return a promise and the badge spins until it settles. */
  onRefresh?: () => unknown;
  /** px to pull before letting go refreshes (80). */
  distance?: number;
  /** The furthest the list moves down (130). */
  max?: number;
  /** Where the list waits while it refreshes (64). */
  rest?: number;
  /** Also pull with a mouse drag (false; touch always works). */
  mouse?: boolean;
  /** Labels. */
  words?: { pull?: string; release?: string; busy?: string; done?: string };
  children?: React.ReactNode;
}
export interface PullRefreshHandle {
  /** Run onRefresh() with the badge, e.g. from a Refresh button. */
  refresh(): Promise<void>;
  readonly busy: boolean;
  readonly el: HTMLElement | null;
}
/** <PullRefresh onRefresh={reload}>{rows}</PullRefresh> — drag the list down at the top to refresh it. */
export const PullRefresh: React.ForwardRefExoticComponent<PullRefreshProps & React.RefAttributes<PullRefreshHandle>>;
