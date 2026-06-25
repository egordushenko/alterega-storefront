"use client";

import type { ReactNode } from "react";
import { m, useReducedMotion } from "framer-motion";
import { DURATION, EASING } from "../../lib/motion/tokens";

type MotionRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  skipReveal?: boolean;
};

export default function MotionReveal({
  children,
  className,
  delay = 0,
  skipReveal = false
}: MotionRevealProps) {
  const reduceMotion = useReducedMotion() ?? false;

  if (reduceMotion || skipReveal) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: DURATION.slow, ease: EASING.heavy, delay }}
    >
      {children}
    </m.div>
  );
}
