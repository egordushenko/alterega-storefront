"use client";

// Motion tokens: single source of truth for easing/durations/springs.
// Keep this intentionally small and reusable across sections/modals.

export const EASING = {
  heavy: [0.1, 0.7, 0.2, 1],
  quick: [0.2, 0.8, 0.2, 1]
} as const;

export const DURATION = {
  quick: 0.18,
  medium: 0.32,
  slow: 0.6,
  atmosphere: 1.2
} as const;

export const SPRING = {
  ui: { stiffness: 320, damping: 26 },
  soft: { stiffness: 200, damping: 30 }
} as const;

