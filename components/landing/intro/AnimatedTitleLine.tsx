"use client";

import { m, type Variants } from "framer-motion";

type AnimatedTitleLineProps = {
  text: string;
  className: string;
  lineVariants: Variants;
  charVariants: Variants;
  preserveSpaces?: boolean;
  onLastCharacterAnimationComplete?: () => void;
};

export default function AnimatedTitleLine({
  text,
  className,
  lineVariants,
  charVariants,
  preserveSpaces = false,
  onLastCharacterAnimationComplete
}: AnimatedTitleLineProps) {
  return (
    <m.span
      className={`${className} whitespace-nowrap`}
      variants={lineVariants}
      initial="hidden"
      animate="visible"
    >
      {Array.from(text).map((character, index) => {
        const key = `${className}-${index}-${character}`;
        if (preserveSpaces && character === " ") {
          return (
            <span key={key} className="inline-block">
              {"\u00A0"}
            </span>
          );
        }

        const isLastCharacter = index === text.length - 1;
        return (
          <m.span
            key={key}
            className="inline-block"
            variants={charVariants}
            onAnimationComplete={
              isLastCharacter ? onLastCharacterAnimationComplete : undefined
            }
          >
            {character}
          </m.span>
        );
      })}
    </m.span>
  );
}
