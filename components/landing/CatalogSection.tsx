"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";

import MotionReveal from "../ui/MotionReveal";
import { cx } from "../ui/buttonStyles";
import { useProductModal } from "../ui/ProductModalProvider";
import {
  getProductCatalogClickGoalId,
  reachMetrikaGoal
} from "../../lib/metrika";
import { catalogItems } from "../../lib/catalog/catalogItems";
import ProductCard from "./ProductCard";
import { useCatalogFilterSync } from "./hooks/useCatalogFilterSync";
import { useIdleImagePreload } from "./hooks/useIdleImagePreload";
import { AnimatePresence, LayoutGroup, m } from "framer-motion";

const container = "mx-auto w-full max-w-[1240px] px-6 sm:px-10";
const sectionLabel =
  "text-[0.6rem] font-mono font-semibold uppercase tracking-[0.45em] text-white/55";

function formatCompatBadge(badge: string): string {
  const normalized = badge.trim().toUpperCase();
  if (normalized === "AE" || normalized === "PR") {
    return normalized;
  }
  return normalized;
}

export default function CatalogSection() {
  const { activeFilter, flashKey, setActiveFilter } = useCatalogFilterSync();
  const { openModal } = useProductModal();
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("Home.Catalog");
  const filters = useMemo(
    () => [
      { id: "scripts" as const, label: t("filterScripts") },
      { id: "presets" as const, label: t("filterPresets") },
      { id: "projects" as const, label: t("filterProjects") }
    ],
    [t]
  );
  const presetsBundleCheckoutHref = "#showcase-checkout-disabled";

  const visibleItems = useMemo(
    () =>
      catalogItems.filter((item) => item.category === activeFilter),
    [activeFilter]
  );
  useIdleImagePreload(visibleItems.slice(0, 3).map((item) => item.image));

  return (
    <section
      id="catalog"
      className="relative overflow-hidden pt-[89px] pb-10 sm:pt-[105px] sm:pb-12"
    >
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(10,13,15,0.99)_0%,rgba(8,10,12,1)_52%,rgba(6,8,10,1)_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_62%,rgba(255,255,255,0.034),transparent_50%),radial-gradient(circle_at_18%_74%,rgba(56,169,161,0.05),transparent_52%),radial-gradient(circle_at_84%_82%,rgba(255,255,255,0.025),transparent_54%)]" />
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.035] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]">
        <div className="h-full w-full bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:72px_72px]" />
      </div>
      <div className={container + " relative z-10"}>
        <div id="presets" className="scroll-mt-32" />
        <div id="sfx" className="scroll-mt-32" />
        <div id="projects" className="scroll-mt-32" />
        <div id="bundles" className="scroll-mt-32" />
        <div id="catalog-scripts" className="scroll-mt-32" />
        <div id="catalog-presets" className="scroll-mt-32" />
        <div id="catalog-projects" className="scroll-mt-32" />
        <div id="catalog-sfx" className="scroll-mt-32" />

        <MotionReveal className="space-y-6 text-center">
          <p className={sectionLabel}>{t("sectionLabel")}</p>
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-12 bg-white/15" />
            <h2 className="text-xl font-semibold uppercase tracking-[0.2em] text-white sm:text-2xl lg:text-3xl">
              {t("title")}
            </h2>
            <span className="h-px w-12 bg-white/15" />
          </div>
          <LayoutGroup id="catalog-switch">
            <div className="mt-10 inline-flex flex-wrap items-center justify-center gap-1 rounded-lg border border-white/5 bg-black/80 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
              {filters.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    className={cx(
                      "relative rounded-md px-6 py-2 text-xs font-mono uppercase tracking-widest transition-colors duration-200",
                      isActive
                        ? "font-bold text-white drop-shadow-sm"
                        : "text-gray-600 md:hover:text-white"
                    )}
                    onClick={() => setActiveFilter(filter.id)}
                  >
                    {isActive ? (
                      <m.span
                        layoutId="catalog-active-tab"
                        className="absolute inset-0 rounded-md border-t border-b border-x border-t-white/20 border-b-black/60 border-x-white/8 bg-gradient-to-b from-[#2A3035] to-[#1A1D1F] shadow-[0_0_15px_rgba(56,169,161,0.2),inset_0_1px_0_rgba(255,255,255,0.18)]"
                        initial={{ opacity: 0.5 }}
                        animate={{ opacity: 1 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26 }}
                      />
                    ) : null}
                    <span className="relative z-10">{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </MotionReveal>

        <div className="relative mt-12 overflow-visible">
          <span
            key={flashKey}
            className="catalog-flash-rail pointer-events-none absolute inset-0 z-10"
            aria-hidden="true"
          />
          <div className="catalog-grid relative z-0 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item, index) => (
              <div
                key={`${activeFilter}-${item.id}-${flashKey}`}
                className="catalog-fade-in relative h-full"
                style={
                  {
                    "--fade-delay": `${index * 0.1}s`
                  } as React.CSSProperties
                }
              >
                <ProductCard
                  title={item.title}
                  price={
                    locale === "de"
                      ? item.priceLabelDe ?? item.priceLabelEn ?? item.priceLabel
                      : locale === "en"
                        ? item.priceLabelEn ?? item.priceLabel
                      : item.priceLabel
                  }
                  trialLabel={
                    locale === "de"
                      ? item.trialLabelDe ?? item.trialLabelEn ?? item.trialLabel
                      : locale === "en"
                        ? item.trialLabelEn ?? item.trialLabel
                        : item.trialLabel
                  }
                  image={item.image}
                  platform={
                    item.compatBadge ? formatCompatBadge(item.compatBadge) : undefined
                  }
                  platformBadges={
                    item.compatBadges?.map((badge) => formatCompatBadge(badge)) ?? undefined
                  }
                  highlightTag={item.highlightTag}
                  category={
                    filters.find((filter) => filter.id === item.category)?.label ??
                    t("scriptsCategoryFallback")
                  }
                  imagePriority={index < 3}
                  onClick={() => {
                    const catalogGoalId = getProductCatalogClickGoalId(item.id);
                    if (catalogGoalId) {
                      reachMetrikaGoal(catalogGoalId);
                    }
                    openModal(item.id);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-8 h-[58px]">
          <AnimatePresence initial={false}>
            {activeFilter === "presets" ? (
              <m.div
                key="presets-bundle-cta"
                className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: [0.22, 0.8, 0.28, 1] }}
              >
                <a
                  className={cx(
                    "group relative flex w-full max-w-[300px] items-center justify-between gap-3 overflow-hidden rounded-[6px] border-t-[1px] border-b border-x border-t-white/35 border-b-black/85 border-x-white/6 bg-gradient-to-b from-[#1D2B31] via-[#151C20] to-[#0F1417] px-4 py-2.5 text-[#E1F3F2] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-4px_10px_rgba(0,0,0,0.45),0_7px_14px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out active:scale-[0.99] active:brightness-110 md:max-w-[320px] md:active:scale-100 md:active:brightness-100",
                    "md:hover:-translate-y-0.5 md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-4px_10px_rgba(0,0,0,0.45),0_12px_24px_rgba(0,0,0,0.45)]"
                  )}
                  href={presetsBundleCheckoutHref}
                  onClick={() => reachMetrikaGoal("presets_bundle_buy_click")}
                >
                  <div className="min-w-0 text-left">
                    <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#E1F3F2]">
                      {t("bundleTitle")}
                    </p>
                    <p className="mt-0.5 text-[0.58rem] font-mono uppercase tracking-[0.2em] text-[#9BB5B6]">
                      {t("bundleComposition")}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center rounded-[4px] border border-[#38A9A1]/45 bg-[#38A9A1]/12 px-2 py-1 text-[0.56rem] font-mono font-semibold uppercase tracking-[0.14em] text-[#8EE5DF]">
                      -25%
                    </span>
                    <span className="text-sm font-bold tabular-nums text-white">
                      {locale === "en" ? t("bundlePrice") : "449 ₽"}
                    </span>
                  </div>
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-[linear-gradient(180deg,rgba(99,236,227,0.1),rgba(99,236,227,0))] opacity-65" />
                  <span className="bolt-flash pointer-events-none absolute inset-0" />
                  <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 bg-[#38A9A1] transition-all duration-300 ease-out md:group-hover:w-full" />
                </a>
              </m.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

