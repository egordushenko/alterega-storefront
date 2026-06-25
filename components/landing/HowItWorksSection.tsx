"use client";

import { useRef } from "react";
import {
  m,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from "framer-motion";
import { useTranslations } from "next-intl";

import MotionReveal from "../ui/MotionReveal";
import DemoVideo from "./DemoVideo";
import { EASING, SPRING } from "../../lib/motion/tokens";
import useCanHover from "../../lib/hooks/useCanHover";

const container = "mx-auto w-full max-w-[1240px] px-6 sm:px-10";
const sectionLabel =
  "text-[0.6rem] font-mono font-semibold uppercase tracking-[0.45em] text-teal2/80";

function StepCard({
  index,
  text,
  canHover
}: {
  index: string;
  text: string;
  canHover: boolean;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement | null>(null);
  const isInView = useInView(ref, {
    once: true,
    amount: 0.55,
    margin: "-10% 0px -20% 0px"
  });

  const baseShadow =
    "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -6px 12px rgba(0,0,0,0.45)";
  const flashShadow =
    "inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -6px 12px rgba(0,0,0,0.45), 0 0 22px rgba(56,169,161,0.22)";

  return (
    <m.article
      ref={ref}
      className="how-step-card"
      initial={false}
      animate={
        isInView
          ? {
              opacity: 1,
              y: 0,
              boxShadow: reduceMotion ? baseShadow : [baseShadow, flashShadow, baseShadow]
            }
          : { opacity: 0.62, y: 12, boxShadow: baseShadow }
      }
      transition={{ duration: reduceMotion ? 0 : 0.32, ease: EASING.quick }}
      whileHover={
        reduceMotion || !canHover
          ? undefined
          : {
              y: -2,
              boxShadow: flashShadow
            }
      }
    >
      <p className="how-step-index">{index}</p>
      <p className="text-sm leading-relaxed text-text/78">{text}</p>
    </m.article>
  );
}

export default function HowItWorksSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const canHover = useCanHover();
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const t = useTranslations("Home.HowItWorks");

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    // Ensure the connector reaches the last step while it's visible.
    offset: ["start 0.9", "end 0.6"]
  });

  // Make sure the line reaches the last step while it's visible (avoid "missing Step 3").
  const clampedProgress = useTransform(scrollYProgress, [0, 0.55], [0, 1], {
    clamp: true
  });
  const lineScale = useSpring(clampedProgress, {
    ...SPRING.soft,
    restDelta: 0.001
  });

  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden pt-14 pb-20 sm:pt-16 sm:pb-24"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,14,17,0.99)_0%,rgba(9,12,14,0.995)_52%,rgba(7,9,10,1)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(255,255,255,0.025),transparent_45%),radial-gradient(circle_at_82%_74%,rgba(56,169,161,0.03),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_64%_22%,rgba(56,169,161,0.065),transparent_52%),radial-gradient(circle_at_24%_78%,rgba(255,255,255,0.02),transparent_60%)] opacity-85" />
      <div className="how-grid-overlay pointer-events-none absolute inset-0" />

      <div className={container + " relative z-10"}>
        <MotionReveal className="space-y-8">
          <p className={sectionLabel}>{t("sectionLabel")}</p>
          <h2 className="max-w-[80%] text-3xl font-semibold uppercase tracking-[0.08em] sm:text-4xl lg:text-5xl">
            {t("title")}
          </h2>
          <div className="space-y-2.5 sm:space-y-3">
            <p className="max-w-[82%] text-lg text-text/88 sm:text-[1.38rem] sm:leading-[1.4]">
              {t("subtitle")}
            </p>
            <p className="max-w-[73.2rem] text-[0.95rem] leading-[1.65] text-text/72 sm:text-[1.02rem]">
              <>
                {t("descriptionLine1")}
                <br />
                {t("descriptionLine2")}
              </>
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:items-center">
            <div className="space-y-3">
              <div className="how-monitor-shell">
                <div className="how-monitor-titlebar">{"AEGACUT // ACTIVE SESSION"}</div>
                <div className="aspect-video overflow-hidden rounded-b-[12px]">
                  <DemoVideo />
                </div>
              </div>
              <p className="max-w-[86%] text-[0.78rem] leading-relaxed text-white/42 sm:text-[0.82rem]">
                {t("desktopNote")}
              </p>
            </div>

            <div ref={timelineRef} className="how-timeline relative">
              <m.span
                className="how-timeline-line"
                aria-hidden="true"
                style={{
                  scaleY: reduceMotion ? 1 : lineScale,
                  transformOrigin: "top"
                }}
              />

              <StepCard
                index={t("step1Index")}
                text={t("step1Text")}
                canHover={canHover}
              />
              <StepCard
                index={t("step2Index")}
                text={t("step2Text")}
                canHover={canHover}
              />
              <StepCard
                index={t("step3Index")}
                text={t("step3Text")}
                canHover={canHover}
              />
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
