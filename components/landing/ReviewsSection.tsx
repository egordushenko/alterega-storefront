"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { createPortal } from "react-dom";

import MotionReveal from "../ui/MotionReveal";
import { cx } from "../ui/buttonStyles";
import ReviewSourceIcon from "./reviews/ReviewSourceIcon";
import { getLocalizedReviews } from "../../data/reviews";
import useModalA11y from "../../lib/hooks/useModalA11y";
import { gridStagger } from "../../lib/motion/variants";
import { DURATION, EASING } from "../../lib/motion/tokens";
import { getTerminalModalMotion } from "../../lib/motion/modalTerminal";
import useCanHover from "../../lib/hooks/useCanHover";
import {
  getOrderedGridReviews,
  getReviewSummaryStats
} from "../../lib/reviewsSectionUtils";

const container = "mx-auto w-full max-w-[1240px] px-6 sm:px-10";
const sectionLabel =
  "text-[0.6rem] font-mono font-semibold uppercase tracking-[0.45em] text-teal2/80";

const REVIEW_BASE_COUNT = 63;
const REVIEW_BASE_PRODUCT_COUNT = 6;
const REVIEW_CHAR_LIMIT = 1000;
const REVIEW_META_LIMIT = 25;

export default function ReviewsSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const canHover = useCanHover();
  const locale = useLocale();
  const t = useTranslations("Home.Reviews");
  const commonT = useTranslations("Common");
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewProduct, setReviewProduct] = useState("");
  const [reviewNickname, setReviewNickname] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewCountDb, setReviewCountDb] = useState(0);
  const [isSendingReview, setIsSendingReview] = useState(false);
  const reviewModalTitleId = useId();
  const reviewPanelRef = useRef<HTMLDivElement | null>(null);
  const reviewCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const reviewOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setReviewCountDb(0);
  }, []);

  useModalA11y({
    isOpen: isModalOpen,
    onClose: () => setIsModalOpen(false),
    panelRef: reviewPanelRef,
    closeButtonRef: reviewCloseButtonRef,
    openerRef: reviewOpenerRef
  });

  const reviews = useMemo(() => getLocalizedReviews(locale), [locale]);
  const { reviewCount, productCount } = useMemo(
    () =>
      getReviewSummaryStats(
        reviews,
        reviewCountDb,
        REVIEW_BASE_COUNT,
        REVIEW_BASE_PRODUCT_COUNT
      ),
    [reviewCountDb, reviews]
  );
  const heroReview = reviews[0];
  const orderedGridReviews = useMemo(() => getOrderedGridReviews(reviews), [reviews]);
  const gridMotion = useMemo(() => gridStagger(0, 0.085), []);
  const terminalMotion = useMemo(() => getTerminalModalMotion(reduceMotion), [reduceMotion]);
  const trustStats = useMemo(
    () => [
      { value: String(reviewCount), label: t("statsReviews") },
      { value: String(productCount), label: t("statsProducts") },
      {
        value: (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-bold text-[#c04563] drop-shadow-[0_0_10px_rgba(122,36,51,0.62)] text-lg">
              S
            </span>
          </span>
        ),
        label: t("statsSocial")
      }
    ],
    [productCount, reviewCount, t]
  );

  const handleReviewCardPointerMove = (event: any) => {
    if (reduceMotion) {
      return;
    }
    // Keep tilt/glare mouse-only to avoid jank on touch devices.
    if (event?.pointerType && event.pointerType !== "mouse") {
      return;
    }

    const el = event.currentTarget as HTMLElement | null;
    if (!el) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const x = Math.max(0, Math.min(1, px));
    const y = Math.max(0, Math.min(1, py));

    const rx = (0.5 - y) * 6; // deg
    const ry = (x - 0.5) * 8; // deg

    el.style.setProperty("--review-rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--review-ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--review-gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--review-gy", `${(y * 100).toFixed(1)}%`);
  };

  const handleReviewCardPointerLeave = (event: any) => {
    const el = event.currentTarget as HTMLElement | null;
    if (!el) {
      return;
    }
    el.style.setProperty("--review-rx", "0deg");
    el.style.setProperty("--review-ry", "0deg");
    el.style.setProperty("--review-gx", "50%");
    el.style.setProperty("--review-gy", "30%");
  };

  const handleOpenModal = () => {
    setReviewError("");
    setReviewSuccess("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setReviewError("");
    setReviewSuccess("");
  };

  const handleSendReview = async () => {
    const product = reviewProduct.trim();
    const trimmed = reviewText.trim();
    if (!product) {
      setReviewError(t("errors.missingProduct"));
      return;
    }
    if (!trimmed) {
      setReviewError(t("errors.missingReview"));
      return;
    }
    if (trimmed.length > REVIEW_CHAR_LIMIT) {
      setReviewError(t("errors.reviewTooLong"));
      return;
    }

    if (isSendingReview) {
      return;
    }

    setReviewError("");
    setReviewSuccess("");
    setIsSendingReview(true);

    window.setTimeout(() => {
      setReviewSuccess(t("success"));
      setReviewText("");
      setReviewProduct("");
      setReviewNickname("");
      setReviewCountDb((prev) => prev + 1);
      setIsSendingReview(false);
    }, 250);
  };

  const remainingChars = REVIEW_CHAR_LIMIT - reviewText.length;
  const isFeaturedReview = (index: number) => index === 0 || index === 1;
  const isSurfacePatternB = (index: number) => index % 2 === 1;
  const badgeVariantClass = (index: number) => {
    if (index % 3 === 1) {
      return "border-dashed border-white/16 bg-black/38 text-teal2/88";
    }
    if (index % 3 === 2) {
      return "border-white/15 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(0,0,0,0.25))] text-teal2/86 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]";
    }
    return "border-white/14 bg-black/35 text-teal2/85";
  };

  return (
    <section id="reviews" className="relative pt-28 pb-0 sm:pt-32 sm:pb-0">
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(11,14,17,0.99)_0%,rgba(9,12,14,0.995)_55%,rgba(7,9,10,1)_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_24%,rgba(255,255,255,0.04),transparent_42%),radial-gradient(circle_at_84%_12%,rgba(56,169,161,0.053),transparent_48%),radial-gradient(circle_at_12%_82%,rgba(255,255,255,0.028),transparent_52%)]" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_92%,rgba(56,169,161,0.06),transparent_58%),radial-gradient(ellipse_at_28%_96%,rgba(255,255,255,0.028),transparent_66%)] opacity-85" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-72 bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0))] opacity-55" />
      <div className="pointer-events-none absolute inset-x-0 top-10 z-0 h-72 opacity-22 [mask-image:radial-gradient(ellipse_at_center,black,transparent_65%)]">
        <div className="h-full w-full bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:80px_80px]" />
      </div>
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.03] mix-blend-soft-light bg-[linear-gradient(130deg,rgba(255,255,255,0.08)_0%,transparent_18%,rgba(255,255,255,0.04)_36%,transparent_56%,rgba(255,255,255,0.06)_78%,transparent_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(0,0,0,0.38)_100%)] opacity-65" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-px bg-white/10" />
      <div className={container + " relative z-10"}>
        <MotionReveal className="space-y-6">
          <div className="space-y-4">
            <p className={sectionLabel}>{t("sectionLabel")}</p>
            <h2 className="text-3xl font-semibold uppercase tracking-[0.08em] sm:text-4xl lg:text-5xl">
              {t("title")}
            </h2>
            <p className="max-w-2xl text-sm text-text/65 sm:text-base">
              {t("description")}
            </p>

          </div>
        </MotionReveal>

        <MotionReveal className="mt-8">
          <div className="grid gap-3 sm:grid-cols-3">
            {trustStats.map((item, statIndex) => (
              <div
                key={item.label}
                className="relative flex items-center justify-between overflow-hidden rounded-md border-t border-b border-x border-t-white/35 border-b-black/80 border-x-white/8 bg-gradient-to-b from-[#23282c] via-[#171b1f] to-[#0d1012] px-4 py-3 text-[0.55rem] text-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-6px_12px_rgba(0,0,0,0.6)]"
              >
                <span className="pointer-events-none absolute inset-x-2 top-1 h-[2px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)] opacity-40" />
                {statIndex === 2 ? (
                  <span className="pointer-events-none absolute inset-x-3 bottom-0 h-[2px] bg-[linear-gradient(90deg,rgba(56,169,161,0.2),rgba(122,36,51,0.7),rgba(56,169,161,0.2))]" />
                ) : null}
                <span className="text-base font-mono font-semibold tabular-nums text-white">
                  {item.value}
                </span>
                <span className="font-mono uppercase tracking-[0.28em] text-white/45">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </MotionReveal>

        {heroReview ? (
          <MotionReveal className="mt-12">
            <div>
              <m.div
                whileHover={reduceMotion || !canHover ? undefined : { y: -8, scale: 1.03 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 320, damping: 26 }
                }
                onPointerMove={handleReviewCardPointerMove}
                onPointerLeave={handleReviewCardPointerLeave}
                className="review-card review-hero relative overflow-hidden rounded-[16px] border-t border-b border-x border-t-white/35 border-b-black/85 border-x-white/8 bg-gradient-to-b from-[#1f2326] via-[#15191b] to-[#101214] p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-10px_20px_rgba(0,0,0,0.65),0_26px_70px_rgba(0,0,0,0.55)] before:pointer-events-none before:absolute before:inset-0 before:rounded-[16px] before:border before:border-[rgba(80,22,32,0.5)] before:opacity-75"
              >
                <div className="review-tilt-layer relative h-full">
                  <div aria-hidden="true" className="review-glare" />
                {/* Hero review: no scanline on hover (removes cyan stripe). */}
                  <div className="pointer-events-none absolute inset-x-6 top-2 h-[2px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.44),transparent)] opacity-50" />
                  <div className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-soft-light bg-[image:var(--noise-image)]" />
                  <span className="pointer-events-none absolute right-6 top-5 text-[7.5rem] leading-none text-white/[0.04]">
                    {"\u201D"}
                  </span>
                  <div className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-white/8" />
                  <div className="pointer-events-none absolute left-1/2 bottom-0 h-px w-[28%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(80,22,32,0.35),transparent)]" />
                  <div className="relative z-10 space-y-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-md border border-white/15 bg-black/45 px-4 py-2 text-[0.55rem] font-mono font-semibold uppercase tracking-[0.35em] text-teal2/75">
                        {heroReview.product}
                      </span>
                      <span className="rounded-md border border-white/12 bg-black/45 px-4 py-2 text-[0.55rem] font-mono font-semibold uppercase tracking-[0.3em] text-white/60">{t("verified")}</span>
                    </div>
                    <p className="text-[1.65rem] leading-[1.55] text-text sm:text-[1.85rem] lg:text-[2rem]">
                      {`"${heroReview.quote}"`}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs tracking-[0.35em] text-text/60">
                        {heroReview.author}
                      </span>
                      <span className="inline-flex items-center gap-2 text-[0.55rem] font-mono uppercase tracking-[0.3em] text-text/45">
                        <span className="text-teal2/55">
                          <ReviewSourceIcon source={heroReview.source} />
                        </span>
                        {t("source", { source: heroReview.source })}
                      </span>
                    </div>
                  </div>
                </div>
              </m.div>
            </div>
          </MotionReveal>
        ) : null}

        {orderedGridReviews.length ? (
          <div className="mt-10">
            <m.div
              className="group grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              variants={gridMotion.container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2, margin: canHover ? "0px" : "0px 0px 28% 0px" }}
            >
              {orderedGridReviews.map((review, index) => (
                <m.div
                  key={review.id}
                  variants={gridMotion.item}
                >
                  <m.div
                    whileHover={reduceMotion || !canHover ? undefined : { y: -6, scale: 1.02 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 320, damping: 26 }
                    }
                    onPointerMove={handleReviewCardPointerMove}
                    onPointerLeave={handleReviewCardPointerLeave}
                    className={cx(
                      "review-card relative flex h-full flex-col justify-between overflow-hidden rounded-[12px] border border-white/[0.08] bg-gradient-to-b from-[#1d2124] via-[#14181b] to-[#0f1214] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_-8px_16px_rgba(0,0,0,0.56)] transition-opacity duration-200 md:group-hover:opacity-40 md:hover:!opacity-100",
                      isFeaturedReview(index) ? "p-7" : "p-6"
                    )}
                  >
                    <div className="review-tilt-layer relative flex h-full flex-col">
                      <div aria-hidden="true" className="review-glare" />
                      <span className="pointer-events-none absolute right-3 top-2 text-[5.5rem] leading-none text-white/[0.04]">
                        {"\u201D"}
                      </span>
                      <div
                        className={cx(
                          "pointer-events-none absolute inset-x-4 top-2 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.26),transparent)]",
                          isFeaturedReview(index) ? "opacity-74" : "opacity-36"
                        )}
                      />
                      {isFeaturedReview(index) ? (
                        <div className="pointer-events-none absolute inset-x-6 top-4 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)] opacity-65" />
                      ) : null}
                      {isSurfacePatternB(index) ? (
                        <>
                          <div className="pointer-events-none absolute inset-x-4 top-4 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.14),transparent)] opacity-55" />
                          <div className="pointer-events-none absolute inset-x-4 top-[42%] h-px bg-white/5" />
                        </>
                      ) : (
                        <div className="pointer-events-none absolute inset-x-4 top-[36%] h-px bg-white/6" />
                      )}
                      <div className="pointer-events-none absolute inset-0 opacity-[0.025] mix-blend-soft-light bg-[image:var(--noise-image)]" />
                      <div className="mb-6 space-y-4">
                        <div className="flex items-start justify-between">
                          <div
                            className={cx(
                              "rounded-md border px-2 py-1 text-[0.6rem] font-mono font-bold uppercase tracking-[0.2em]",
                              badgeVariantClass(index)
                            )}
                          >
                            {review.product}
                          </div>
                          {review.verified && (
                            <div className="text-[0.6rem] font-medium uppercase tracking-[0.2em] text-white/30">
                              {/* Checked icon or status if needed, previously source was here */}
                            </div>
                          )}
                        </div>

                        <div className={cx(
                          "inline-flex items-center gap-1.5 text-[0.6rem] font-mono uppercase tracking-[0.2em]",
                          isFeaturedReview(index) ? "text-white/46" : "text-white/30"
                        )}>
                          <span className="text-teal2/55">
                            <ReviewSourceIcon source={review.source} />
                          </span>
                          {t("source", { source: review.source })}
                        </div>

                        <p className={cx(
                          "text-sm leading-relaxed text-text/85",
                          isFeaturedReview(index) ? "text-text/95" : ""
                        )}>
                          {`"${review.text}"`}
                        </p>
                      </div>

                      <div className="mt-auto">
                        {review.result && (
                          <div className="mb-4 rounded-md border border-white/10 bg-black/30 p-3 shadow-[inset_0_2px_7px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]">
                            <div className="pointer-events-none mb-2 h-px w-full bg-white/10" />
                            <div className="pointer-events-none mb-2 h-px w-[32%] bg-[linear-gradient(90deg,transparent,rgba(80,22,32,0.38),transparent)]" />
                            <div className="mb-1 text-[0.55rem] uppercase tracking-[0.2em] text-teal2/68">
                              {t("result")}
                            </div>
                            <div className="text-xs text-text/72">
                              {review.result}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-end">
                          <span className="text-xs font-medium tracking-[0.2em] text-text/45 transition-colors duration-300 md:hover:text-teal2/80">
                            {review.author}
                          </span>
                        </div>
                      </div>
                    </div>
                  </m.div>
                </m.div>
              ))}
            </m.div>

            <div className="mt-12 flex justify-center">
              <button
                onClick={handleOpenModal}
                className="review-open-cta btn-charge group relative flex items-center justify-center overflow-hidden rounded-md border border-teal2/35 bg-gradient-to-b from-[#1d2327] to-[#111416] px-8 py-3 text-[0.6rem] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-6px_12px_rgba(0,0,0,0.55),0_10px_24px_rgba(0,0,0,0.45)] transition-all duration-300 md:px-12 md:py-4 md:text-xs md:hover:-translate-y-[1px] md:hover:border-teal2/55 md:hover:bg-gradient-to-b md:hover:from-[#22292d] md:hover:to-[#13181b] md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-6px_14px_rgba(0,0,0,0.62),0_0_22px_rgba(56,169,161,0.14),0_12px_28px_rgba(0,0,0,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal2/25 motion-reduce:transition-none motion-reduce:transform-none"
              >
                <span className="pointer-events-none absolute inset-x-6 top-1 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.56),transparent)] opacity-62" />
                <span className="text-xs font-mono font-semibold uppercase tracking-[0.25em] text-teal2/88 transition-colors duration-200 md:group-hover:text-white motion-reduce:transition-none">
                  {t("openForm")}
                </span>
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {mounted
        ? createPortal(
          <AnimatePresence initial={false} mode="wait">
            {isModalOpen ? (
          <m.div
            className={cx(
              "fixed inset-0 z-[140] flex items-center justify-center px-6 py-10 backdrop-blur-xl",
              "bg-[#15191B]/50",
              "bg-[radial-gradient(circle_at_50%_16%,rgba(99,236,227,0.05),transparent_54%),radial-gradient(circle_at_22%_84%,rgba(255,255,255,0.02),transparent_64%)]",
              "before:pointer-events-none before:absolute before:inset-0 before:bg-black/25 before:content-['']"
            )}
            onClick={handleCloseModal}
            variants={terminalMotion.overlayVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            transition={terminalMotion.overlayTransition}
          >
            <m.div
              ref={reviewPanelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={reviewModalTitleId}
              className={cx(
                "relative w-full max-w-[640px] max-h-[90vh] overflow-y-auto no-scrollbar",
                "rounded-[18px] sm:rounded-[24px]",
                "border-t border-x border-b border-t-white/30 border-x-white/10 border-b-black/80",
                "bg-[linear-gradient(180deg,rgba(27,33,36,0.92)_0%,rgba(20,24,27,0.94)_55%,rgba(13,15,16,0.96)_100%)]",
                "p-6 sm:p-8 text-[#F2F2F2] shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.7)]"
              )}
              onClick={(event) => event.stopPropagation()}
              variants={terminalMotion.panelVariants}
              initial="hidden"
              animate="show"
              exit="hidden"
              transition={terminalMotion.panelTransition}
              style={{ "--modal-radius": "clamp(18px, 3vw, 24px)" } as Record<string, string>}
            >
              <m.div
                aria-hidden="true"
                className="pointer-events-none absolute left-8 right-8 top-[22%] z-20 h-px bg-[linear-gradient(90deg,transparent,rgba(99,236,227,0.7),transparent)] opacity-70"
                variants={terminalMotion.scanlineVariants}
                initial="hidden"
                animate="show"
                exit="hidden"
                transition={terminalMotion.scanlineTransition}
              />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[24px]"
          >
            <div className="absolute inset-0 rounded-[18px] sm:rounded-[24px] bg-[image:var(--noise-image)] opacity-[0.035] mix-blend-soft-light" />
            <div className="absolute inset-0 rounded-[18px] sm:rounded-[24px] bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.05),transparent_46%),radial-gradient(circle_at_70%_24%,rgba(56,169,161,0.035),transparent_58%)] opacity-80" />
            <div className="absolute left-0 right-0 top-[22%] h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)]" />
            <div className="absolute inset-0 rounded-[18px] sm:rounded-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" />
          </div>

          <button
            type="button"
            ref={reviewCloseButtonRef}
            className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border-t border-x border-b border-t-white/26 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,47,0.92),rgba(13,15,16,0.92))] text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition duration-200 md:hover:-translate-y-[1px] md:hover:border-x-[#38A9A1]/45 md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/20 motion-reduce:transition-none motion-reduce:transform-none"
            onClick={handleCloseModal}
            aria-label={commonT("closeModal")}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="M6 6l12 12" />
            </svg>
          </button>
          <div className="relative z-10 space-y-2">
            <p
              id={reviewModalTitleId}
              className="text-xl font-semibold uppercase tracking-[0.2em]"
            >
              <span className="font-mono tracking-wider text-[#38A9A1]">{"//"}</span>{" "}{t("modalTitle")}
            </p>
            <p className="text-xs uppercase tracking-[0.3em] text-white/65">
              {t("modalSubtitle")}
            </p>
          </div>
          <div className="relative z-10 mt-6 space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="space-y-1.5 font-mono text-[0.55rem] font-semibold uppercase tracking-wider text-white/40">
                <span>{t("fieldProduct")}</span>
                <input
                  value={reviewProduct}
                  onChange={(event) => {
                    setReviewProduct(
                      event.target.value.slice(0, REVIEW_META_LIMIT)
                    );
                    if (reviewError) {
                      setReviewError("");
                    }
                  }}
                  maxLength={REVIEW_META_LIMIT}
                  placeholder={t("placeholderProduct")}
                  className="w-full rounded-md border border-white/15 bg-[#050607] px-4 py-2.5 text-sm text-white/90 placeholder:text-white/30 placeholder:font-normal outline-none transition duration-200 focus:border-[#38A9A1]/55 focus:shadow-[0_0_16px_rgba(56,169,161,0.16)] focus-visible:ring-2 focus-visible:ring-[#63ECE3]/16 motion-reduce:transition-none"
                />
              </label>
              <label className="space-y-1.5 font-mono text-[0.55rem] font-semibold uppercase tracking-wider text-white/40">
                <span className="text-white/40">
                  {t("fieldNickname")}
                </span>
                <input
                  value={reviewNickname}
                  onChange={(event) => {
                    setReviewNickname(
                      event.target.value.slice(0, REVIEW_META_LIMIT)
                    );
                    if (reviewError) {
                      setReviewError("");
                    }
                  }}
                  maxLength={REVIEW_META_LIMIT}
                  placeholder={t("placeholderNickname")}
                  className="w-full rounded-md border border-white/15 bg-[#050607] px-4 py-2.5 text-sm text-white/82 placeholder:text-white/30 placeholder:font-normal outline-none transition duration-200 focus:border-[#38A9A1]/50 focus:shadow-[0_0_16px_rgba(56,169,161,0.14)] focus-visible:ring-2 focus-visible:ring-[#63ECE3]/14 motion-reduce:transition-none"
                />
              </label>
            </div>
            <textarea
              value={reviewText}
              onChange={(event) => {
                setReviewText(event.target.value.slice(0, REVIEW_CHAR_LIMIT));
                if (reviewError) {
                  setReviewError("");
                }
              }}
              maxLength={REVIEW_CHAR_LIMIT}
              rows={6}
              placeholder={t("placeholderReview")}
              className="w-full resize-none rounded-md border border-white/15 bg-[#050607] px-4 py-3 text-sm text-white/88 placeholder:text-white/30 placeholder:font-normal outline-none transition duration-200 focus:border-[#38A9A1]/60 focus:shadow-[0_0_16px_rgba(56,169,161,0.16)] focus-visible:ring-2 focus-visible:ring-[#63ECE3]/16 motion-reduce:transition-none"
            />
            {reviewError ? (
              <div className="rounded-[14px] border-t border-x border-b border-t-white/20 border-x-[#501620]/60 border-b-black/80 bg-[linear-gradient(180deg,rgba(80,22,32,0.26),rgba(13,15,16,0.86))] px-4 py-2 text-center text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_18px_rgba(80,22,32,0.2)]">
                {reviewError}
              </div>
            ) : null}
            <div className="flex items-center justify-end text-[0.6rem] uppercase tracking-[0.28em] text-white/45">
              <span
                className={cx(
                  "-translate-y-2",
                  remainingChars < 50 ? "text-[#501620]/85" : ""
                )}
              >
                {`${reviewText.length}/${REVIEW_CHAR_LIMIT}`}
              </span>
            </div>
            {reviewSuccess ? (
              <div className="rounded-[14px] border-t border-x border-b border-t-white/20 border-x-[#3A9F7A]/55 border-b-black/80 bg-[linear-gradient(180deg,rgba(58,159,122,0.18),rgba(13,15,16,0.86))] px-4 py-2 text-center text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-white/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_18px_rgba(58,159,122,0.18)]">
                {reviewSuccess}
              </div>
            ) : null}
            <button
              type="button"
              className={cx(
                "flex w-full items-center justify-center gap-3 py-3.5 text-[0.65rem] font-mono font-semibold uppercase tracking-[0.28em]",
                "btn-charge",
                "rounded-[10px] border-t border-x border-b border-t-white/28 border-x-[#38A9A1]/40 border-b-black/80",
                "bg-[linear-gradient(180deg,rgba(36,43,47,0.94),rgba(22,27,30,0.96))]",
                "text-[#63ECE3] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_18px_rgba(56,169,161,0.16)]",
                "transition duration-200 md:hover:-translate-y-[1px] md:hover:border-x-[#63ECE3]/70 md:hover:text-white md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_26px_rgba(56,169,161,0.24)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/25",
                "motion-reduce:transition-none motion-reduce:transform-none",
                isSendingReview && "cursor-not-allowed opacity-70"
              )}
              onClick={handleSendReview}
              disabled={isSendingReview}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0"
                fill="currentColor"
              >
                <path d="M22 2L2.7 10.3c-1 .4-.9 1.8.1 2.1l5.8 1.9 2 6c.3 1 1.6 1.1 2 .2l3.2-5.5 5.7-11.6c.4-.9-.5-1.8-1.5-1.4zM9.2 12.7l7.5-6.1-5.7 7.3-.2 3.4-1.4-4.3-3.4-1.1 3.2-2z" />
              </svg>
              {t("submit")}
            </button>
          </div>
            </m.div>
          </m.div>
        ) : null}
          </AnimatePresence>,
          document.body
        )
        : null}
    </section>
  );
}

