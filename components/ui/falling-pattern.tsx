"use client";

import type { ComponentProps } from "react";
import { m } from "framer-motion";

import {
  FALLING_PATTERN_BACKGROUND_SIZES,
  FALLING_PATTERN_END_POSITIONS,
  FALLING_PATTERN_START_POSITIONS,
  buildFallingPatternBackgroundImage
} from "../../lib/fallingPattern";
import { cn } from "../../lib/utils";

type FallingPatternProps = ComponentProps<"div"> & {
  color?: string;
  backgroundColor?: string;
  duration?: number;
  blurIntensity?: string;
  density?: number;
};

export function FallingPattern({
  color = "var(--primary)",
  backgroundColor = "var(--background)",
  duration = 150,
  blurIntensity = "1em",
  density = 1,
  className,
  ...props
}: FallingPatternProps) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)} {...props}>
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="size-full"
      >
        <m.div
          className="relative z-0 size-full"
          style={{
            backgroundColor,
            backgroundImage: buildFallingPatternBackgroundImage(color),
            backgroundSize: FALLING_PATTERN_BACKGROUND_SIZES
          }}
          variants={{
            initial: {
              backgroundPosition: FALLING_PATTERN_START_POSITIONS
            },
            animate: {
              backgroundPosition: [FALLING_PATTERN_START_POSITIONS, FALLING_PATTERN_END_POSITIONS],
              transition: {
                duration,
                ease: "linear",
                repeat: Number.POSITIVE_INFINITY
              }
            }
          }}
          initial="initial"
          animate="animate"
        />
      </m.div>
      <div
        className="absolute inset-0 z-[1]"
        style={{
          backdropFilter: `blur(${blurIntensity})`,
          backgroundImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent 2px, ${backgroundColor} 2px)`,
          backgroundSize: `${8 * density}px ${8 * density}px`
        }}
      />
    </div>
  );
}
