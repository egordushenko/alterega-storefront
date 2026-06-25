"use client";

import type { Transition, Variants } from "framer-motion";
import { DURATION, EASING, SPRING } from "./tokens";

export const revealUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASING.heavy }
  }
};

export const stampIn: Variants = {
  hidden: { opacity: 0, y: 8, scale: 1.08 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      ...SPRING.ui
    } satisfies Transition
  }
};

export function gridStagger(
  containerDelay = 0,
  childStep = 0.075
): { container: Variants; item: Variants } {
  return {
    container: {
      hidden: {},
      show: {
        transition: {
          delayChildren: containerDelay,
          staggerChildren: childStep
        }
      }
    },
    item: {
      hidden: { opacity: 0, y: 14 },
      show: {
        opacity: 1,
        y: 0,
        transition: { duration: DURATION.medium, ease: EASING.quick }
      }
    }
  };
}

export const cardLiftHover = {
  whileHover: { y: -5, scale: 1.02 },
  transition: { duration: DURATION.quick, ease: EASING.quick }
} as const;

