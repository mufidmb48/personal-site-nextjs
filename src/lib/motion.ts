import type { Transition } from "motion/react";

/**
 * Material 3 Expressive motion physics for Motion for React.
 * Paired with CSS easing/duration tokens in src/styles/tokens.css.
 */
export const m3Springs = {
  /** Subtle spring for spatial movement, indicators, and expressive morphs. */
  spatial: {
    type: "spring",
    stiffness: 380,
    damping: 28,
    mass: 0.9,
  },
  /** Tight, non-bouncy spring for opacity, color, and elevation effects. */
  effects: {
    type: "spring",
    stiffness: 460,
    damping: 36,
    mass: 0.8,
  },
  /** Fast, tactile spring for button and chip press feedback. */
  press: {
    type: "spring",
    stiffness: 520,
    damping: 30,
    mass: 0.6,
  },
  /** Composed spring for modal dialogs and elevated overlays. */
  dialog: {
    type: "spring",
    stiffness: 360,
    damping: 32,
    mass: 0.95,
  },
} satisfies Record<string, Transition>;

export const m3Transitions = {
  scrim: {
    duration: 0.2,
    ease: [0.2, 0, 0, 1],
  },
  subtleFade: {
    duration: 0.16,
    ease: [0.2, 0, 0, 1],
  },
} satisfies Record<string, Transition>;
