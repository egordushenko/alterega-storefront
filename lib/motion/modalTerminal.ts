"use client";

import type { Transition, Variants } from "framer-motion";
import { EASING } from "./tokens";

export function getTerminalModalMotion(reduceMotion: boolean): {
  overlayVariants: Variants;
  panelVariants: Variants;
  overlayTransition: Transition;
  panelTransition: Transition;
  scanlineVariants: Variants;
  scanlineTransition: Transition;
} {
  const overlayVariants: Variants = {
    // Don't animate backdrop-filter via Motion variants: it's unreliable across browsers/GPUs.
    // Blur is provided by CSS classes; we only fade the overlay in/out here.
    hidden: { opacity: 0 },
    show: { opacity: 1 }
  };

  const panelVariants: Variants = reduceMotion
    ? {
      hidden: { opacity: 0 },
      show: { opacity: 1 }
    }
    : {
      hidden: {
        opacity: 0,
        clipPath: "inset(50% 0% 50% 0% round var(--modal-radius, 24px))"
      },
      show: {
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0% round var(--modal-radius, 24px))"
      }
    };

  const scanlineVariants: Variants = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 0 } }
    : {
      hidden: { opacity: 0, scaleX: 0.2 },
      show: { opacity: [0, 0.85, 0], scaleX: [0.2, 1, 1] }
    };

  const overlayTransition: Transition = {
    duration: 1,
    ease: EASING.heavy
  };
  const panelTransition: Transition = {
    duration: 1,
    ease: EASING.heavy
  };
  const scanlineTransition: Transition = {
    duration: reduceMotion ? 0 : 0.22,
    ease: EASING.quick
  };

  return {
    overlayVariants,
    panelVariants,
    overlayTransition,
    panelTransition,
    scanlineVariants,
    scanlineTransition
  };
}
