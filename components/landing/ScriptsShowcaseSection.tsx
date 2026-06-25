"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, m } from "framer-motion";
import { useTranslations } from "next-intl";

import { reachMetrikaGoal } from "../../lib/metrika";
import { stampIn } from "../../lib/motion/variants";
import HeroModelLazy from "./HeroModelLazy";
import MotionReveal from "../ui/MotionReveal";
import { useProductModal } from "../ui/ProductModalProvider";

const container = "mx-auto w-full max-w-[1240px] px-6 sm:px-10";
const sectionLabel =
  "text-[0.6rem] font-mono font-semibold uppercase tracking-[0.45em] text-teal2/80";
const AUTODYNAMICS_CHIP = {
  labelKey: "metaAutodynamics",
  className: "scripts-meta-chip--accent"
} as const;
const AUTO_CAMERA_SWITCHING_CHIP = {
  labelKey: "metaCamera",
  className: "scripts-meta-chip--featureline w-[16.8rem]"
} as const;
const AUTO_SHORTS_CHIP = {
  labelKey: "metaAutoShorts",
  className: "scripts-meta-chip--accent w-[8.3rem] justify-center text-center"
} as const;
const SCRIPTS_META_CHIPS_MOBILE = [
  [
    {
      labelKey: AUTO_CAMERA_SWITCHING_CHIP.labelKey,
      className: AUTO_CAMERA_SWITCHING_CHIP.className
    },
    AUTO_SHORTS_CHIP
  ],
  [
    { labelKey: AUTODYNAMICS_CHIP.labelKey, className: `w-[8.2rem] ${AUTODYNAMICS_CHIP.className}` },
    { labelKey: "metaBackup", className: "w-[8.8rem]" },
    { labelKey: "metaCensor", className: "w-[6.7rem]" }
  ],
  [
    { labelKey: "metaWorkArea", className: "w-[6.4rem]" },
    { labelKey: "metaDuplicates", className: "w-[5.5rem]" },
    { labelKey: "metaLocalPayments", className: "w-[7rem]" }
  ]
] as const;
const SCRIPTS_META_CHIPS_DESKTOP_ROWS = [
  [AUTO_CAMERA_SWITCHING_CHIP, AUTO_SHORTS_CHIP],
  [
    AUTODYNAMICS_CHIP,
    { labelKey: "metaBackup", className: "" },
    { labelKey: "metaWorkArea", className: "" }
  ],
  [
    { labelKey: "metaCensor", className: "" },
    { labelKey: "metaDuplicates", className: "" },
    { labelKey: "metaLocalPayments", className: "" }
  ]
] as const;
// Keep archive CTA names explicit for QA/search checks: Download Plugin / Download Desktop.
const PLUGIN_DOWNLOAD_FORMATS = [
  {
    id: "installer",
    labelKey: "pluginFormatInstaller",
    fileTypeLabel: ".EXE",
    verificationUrl: "https://www.virustotal.com/gui/file/3a9dd6fcc03a72c7c0fbd112050f1538421a786af9d453610dfc1c59bf81f281?nocache=1",
    url: "#showcase-download-disabled"
  },
  {
    id: "zip",
    labelKey: "pluginFormatZip",
    fileTypeLabel: ".ZIP",
    verificationUrl: "https://www.virustotal.com/gui/file/cea1047c810a91fd27b78959d3a0df08fcdbaa1474f4965cc43363ad7d1f23bb?nocache=1",
    url: "#showcase-download-disabled"
  }
] as const;
const PLATFORM_TABS = [
  {
    id: "windows",
    label: "Windows",
    pluginUrl: PLUGIN_DOWNLOAD_FORMATS[0].url,
    desktopUrl: "#showcase-download-disabled"
  },
  {
    id: "macos",
    label: "MacOS",
    pluginUrl: "#showcase-download-disabled",
    desktopUrl: "#showcase-download-disabled"
  }
] as const;

type PlatformId = (typeof PLATFORM_TABS)[number]["id"];
type PluginDownloadFormatId = (typeof PLUGIN_DOWNLOAD_FORMATS)[number]["id"];

const swapEase = [0.22, 1, 0.36, 1] as const;
const buttonSwapVariants = {
  initial: {
    opacity: 0,
    y: 8,
    scale: 0.985
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.18,
      ease: swapEase,
      delay: 0.03
    }
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.985,
    transition: {
      duration: 0.18,
      ease: swapEase
    }
  }
} as const;
const disabledSecondaryButtonClassName =
  "scripts-cta-secondary-disabled absolute inset-0 flex cursor-not-allowed items-center justify-center overflow-hidden rounded-[9px] border-t border-b border-x border-t-white/12 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(20,23,26,0.62),rgba(10,12,14,0.78))] px-[1.48rem] py-[0.92rem] font-mono text-[0.875rem] font-medium uppercase leading-none tracking-[0.14em] text-white/32 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-[10px]";

function WindowsGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path d="M2.5 3.25L7.25 2.6V7.1H2.5V3.25Z" fill="currentColor" />
      <path d="M8.1 2.48L13.5 1.75V7.1H8.1V2.48Z" fill="currentColor" />
      <path d="M2.5 8.02H7.25V12.55L2.5 11.88V8.02Z" fill="currentColor" />
      <path d="M8.1 8.02H13.5V13.25L8.1 12.5V8.02Z" fill="currentColor" />
    </svg>
  );
}

function AnimatedDownloadButton({
  platform,
  href,
  label,
  subtitle,
  motionKey,
  goalId,
  className = "",
  fileTypeLabel,
  showWindowsIcon = false
}: {
  platform: PlatformId;
  href: string;
  label: string;
  subtitle?: string;
  motionKey: string;
  goalId: "aegacut_trial_download_desktop";
  className?: string;
  fileTypeLabel?: string;
  showWindowsIcon?: boolean;
}) {
  return (
    <div
      className={`scripts-download-slot relative min-h-[48px] flex-1 ${platform === "macos" ? "scripts-download-slot-disabled" : ""} ${className}`}
    >
      <AnimatePresence initial={false} mode="wait">
        {platform === "macos" ? (
          <m.div
            key={motionKey}
            className={disabledSecondaryButtonClassName}
            variants={buttonSwapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            aria-disabled="true"
          >
            <span className="relative z-10">{label}</span>
            {subtitle ? (
              <span className="relative z-10 mt-1 text-[0.66rem] font-normal normal-case tracking-[0.05em] text-white/32 sm:text-[0.7rem]">
                {subtitle}
              </span>
            ) : null}
          </m.div>
        ) : (
          <m.a
            key={motionKey}
            className="scripts-cta-secondary absolute inset-0 flex flex-col items-center justify-center text-center"
            href={href}
            onClick={() => reachMetrikaGoal(goalId)}
            variants={buttonSwapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <span className="scripts-cta-primary__label scripts-cta-secondary__label relative z-10">
              <span>{label}</span>
              {fileTypeLabel ? (
                <span className="scripts-cta-filetype scripts-cta-filetype-secondary">{fileTypeLabel}</span>
              ) : null}
            </span>
            {subtitle ? (
              <span className="relative z-10 mt-1 text-[0.66rem] font-normal normal-case tracking-[0.05em] text-white/60 sm:text-[0.7rem]">
                {subtitle}
              </span>
            ) : null}
            {showWindowsIcon ? (
              <span className="scripts-cta-platform-icon scripts-cta-platform-icon-secondary">
                <WindowsGlyph className="h-3.5 w-3.5" />
              </span>
            ) : null}
          </m.a>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnimatedPluginButton({
  platform,
  href,
  label,
  subtitle,
  motionKey,
  goalId,
  className = "",
  fileTypeLabel,
  showWindowsIcon = false
}: {
  platform: PlatformId;
  href: string;
  label: string;
  subtitle?: string;
  motionKey: string;
  goalId: "aegacut_trial_download_plugin";
  className?: string;
  fileTypeLabel?: string;
  showWindowsIcon?: boolean;
}) {
  return (
    <div
      className={`scripts-download-slot relative min-h-[48px] flex-1 ${platform === "macos" ? "scripts-download-slot-disabled" : ""} ${className}`}
    >
      <AnimatePresence initial={false} mode="wait">
        {platform === "macos" ? (
          <m.div
            key={motionKey}
            className={disabledSecondaryButtonClassName}
            variants={buttonSwapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            aria-disabled="true"
          >
            <span className="relative z-10">{label}</span>
            {subtitle ? (
              <span className="relative z-10 mt-1 text-[0.66rem] font-normal normal-case tracking-[0.05em] text-white/32 sm:text-[0.7rem]">
                {subtitle}
              </span>
            ) : null}
          </m.div>
        ) : (
          <m.a
            key={motionKey}
            className="scripts-cta-primary absolute inset-0 flex flex-col items-center justify-center text-center"
            href={href}
            onClick={() => reachMetrikaGoal(goalId)}
            variants={buttonSwapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <span className="scripts-cta-primary__label relative z-10">
              <span>{label}</span>
              {fileTypeLabel ? (
                <span className="scripts-cta-filetype">{fileTypeLabel}</span>
              ) : null}
            </span>
            {subtitle ? (
              <span className="scripts-cta-primary__subtitle relative z-10 mt-1 text-[0.66rem] font-normal normal-case tracking-[0.05em] sm:text-[0.7rem]">
                {subtitle}
              </span>
            ) : null}
            {showWindowsIcon ? (
              <span className="scripts-cta-platform-icon scripts-cta-platform-icon-primary">
                <WindowsGlyph className="h-3.5 w-3.5" />
              </span>
            ) : null}
          </m.a>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ScriptsShowcaseSection() {
  const { openModal } = useProductModal();
  const t = useTranslations("Home.Scripts");
  const activeDownloads = PLATFORM_TABS[0];
  const [pluginDownloadFormat, setPluginDownloadFormat] =
    useState<PluginDownloadFormatId>("installer");
  const activePluginFormat =
    PLUGIN_DOWNLOAD_FORMATS.find((format) => format.id === pluginDownloadFormat) ??
    PLUGIN_DOWNLOAD_FORMATS[0];

  return (
    <section id="scripts" className="relative overflow-hidden pb-32 pt-16 sm:pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[#0B0E11]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_32%,rgba(99,236,227,0.04),transparent_42%),radial-gradient(circle_at_22%_20%,rgba(255,255,255,0.02),transparent_48%)]" />
      <div className="scripts-rhythm pointer-events-none absolute inset-0 opacity-48" />
      <div className={`${container} relative`}>
        <div className="scripts-shell relative z-10 mt-14 p-6 pb-4 sm:p-8 sm:pb-5 lg:p-10 lg:pb-6">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center">
            <MotionReveal className="scripts-copy-column min-w-0 space-y-8">
              <p className={sectionLabel}>{t("sectionLabel")}</p>
              <m.h1
                className="text-4xl font-semibold uppercase leading-[0.95] tracking-[0.12em] sm:text-6xl lg:text-7xl"
                variants={stampIn}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.55 }}
              >
                AEGACut
              </m.h1>
              <div className="relative mt-1 inline-flex ml-2 sm:ml-3">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-[12px] border border-[#63ECE3]/30 bg-[linear-gradient(180deg,rgba(56,169,161,0.22),rgba(56,169,161,0.09)_30%,rgba(8,12,13,0.56)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_28px_rgba(0,0,0,0.28),0_0_18px_rgba(99,236,227,0.16)] backdrop-blur-xl" />
                <p className="relative z-10 px-3 py-1 text-left text-[0.8rem] font-mono font-bold uppercase tracking-[0.18em] text-white sm:hidden">
                  <span className="block">{t("trialLine1")}</span>
                  <span className="block">{t("trialLine2")}</span>
                </p>
                <p className="relative z-10 hidden px-3 py-1 text-[0.8rem] font-mono font-bold uppercase tracking-[0.18em] text-white sm:block sm:text-[0.86rem]">
                  {t("trialFull")}
                </p>
              </div>
              <p className="max-w-2xl text-[0.98rem] leading-[1.45] text-white/80 sm:text-[1.08rem] sm:leading-[1.5]">
                {t("description")}
              </p>

              <div className="pt-0 sm:pt-0">
                <div className="scripts-download-stack flex w-full flex-col gap-3" style={{ transform: "translateY(-10px)" }}>
                  <div className="flex w-full flex-col items-start gap-[12px] sm:gap-[10px]">
                    <div
                      className="scripts-plugin-format"
                      role="group"
                      aria-label={t("pluginFormatLabel")}
                    >
                      <LayoutGroup id="aegacut-plugin-format-switch">
                        <div className="scripts-plugin-format__tabs">
                          {PLUGIN_DOWNLOAD_FORMATS.map((format) => {
                            const isActive = format.id === activePluginFormat.id;

                            return (
                              <button
                                key={format.id}
                                type="button"
                                className={`scripts-plugin-format__tab ${isActive ? "is-active" : ""}`}
                                aria-pressed={isActive}
                                onClick={() => setPluginDownloadFormat(format.id)}
                              >
                                {isActive ? (
                                  <m.span
                                    layoutId="aegacut-plugin-format-active-tab"
                                    className="scripts-plugin-format__active-tab"
                                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                                  />
                                ) : null}
                                <span className="scripts-plugin-format__tab-label">
                                  {t(format.labelKey)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </LayoutGroup>
                      <a
                        className="scripts-plugin-trust"
                        href={activePluginFormat.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="scripts-plugin-trust__dot" aria-hidden="true" />
                        <span className="scripts-plugin-trust__label">{t("pluginTrustLabel")}</span>
                        <span className="scripts-plugin-trust__link">{t("pluginTrustCta")}</span>
                      </a>
                      <p className={`scripts-plugin-format__helper scripts-plugin-format__helper--${activePluginFormat.id}`}>
                        {activePluginFormat.id === "installer" ? (
                          <>
                            <span>{t("pluginInstallerLead")}</span>
                            <span className="scripts-plugin-format__warning">{t("pluginInstallerWarning")}</span>
                          </>
                        ) : (
                          t("pluginZipHelper")
                        )}
                      </p>
                    </div>
                    <div className="scripts-download-grid relative w-full">
                      <AnimatedPluginButton
                        platform="windows"
                        href={activePluginFormat.url}
                        label={t("downloadPlugin")}
                        subtitle={t("downloadPluginSubtitle")}
                        motionKey={`plugin-windows-${activePluginFormat.id}`}
                        goalId="aegacut_trial_download_plugin"
                        className="scripts-download-slot-primary"
                        fileTypeLabel={activePluginFormat.fileTypeLabel}
                        showWindowsIcon
                      />
                      <AnimatedDownloadButton
                        platform="windows"
                        href={activeDownloads.desktopUrl}
                        label={t("downloadDesktop")}
                        subtitle={t("downloadDesktopSubtitle")}
                        motionKey="desktop-windows"
                        goalId="aegacut_trial_download_desktop"
                        className="scripts-download-slot-secondary"
                        fileTypeLabel=".ZIP"
                        showWindowsIcon
                      />
                    </div>
                  </div>

                  <div className="relative flex w-full overflow-visible">
                    <button
                      type="button"
                      onClick={() => openModal("aegacut")}
                      className="scripts-cta-link"
                    >
                      <span className="scripts-cta-link__icon" aria-hidden="true">
                        <svg viewBox="0 0 16 16" fill="none" className="h-[0.95rem] w-[0.95rem]">
                          <path
                            d="M3.25 2.75H9.75L12.75 5.75V13.25H3.25V2.75Z"
                            stroke="currentColor"
                            strokeWidth="1.15"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9.75 2.75V5.75H12.75"
                            stroke="currentColor"
                            strokeWidth="1.15"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M5.25 8H10.75"
                            stroke="currentColor"
                            strokeWidth="1.15"
                            strokeLinecap="round"
                          />
                          <path
                            d="M5.25 10.25H9.25"
                            stroke="currentColor"
                            strokeWidth="1.15"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                      <span className="scripts-cta-link__label">
                        {t("detailsCta")}
                      </span>
                      <span className="scripts-cta-link__arrow" aria-hidden="true">
                        {"➔"}
                      </span>
                    </button>
                  </div>
                  <p className="scripts-trial-note">
                    <span className="scripts-trial-note__accent">{t("trialAccent")}</span>
                    <span>{t("trialSuffix")}</span>
                  </p>
                </div>
              </div>

              <div className="hidden gap-2 pt-3 text-[0.7rem] uppercase tracking-[0.28em] text-text/50 sm:flex sm:flex-col sm:items-start">
                {SCRIPTS_META_CHIPS_DESKTOP_ROWS.map((row) => (
                  <div key={row.map((item) => item.labelKey).join("|")} className="flex w-fit gap-2">
                    {row.map((item) => (
                      <span
                        key={item.labelKey}
                        className={`scripts-meta-chip border-white/8 text-white/64 ${item.className ?? ""}`}
                      >
                        {t(item.labelKey)}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <div className="grid gap-2.5 pt-3 text-[0.7rem] uppercase tracking-[0.28em] text-text/50 sm:hidden">
                {SCRIPTS_META_CHIPS_MOBILE.map((row, rowIndex) => (
                  <div
                    key={row.map((item) => item.labelKey).join("|")}
                    className={rowIndex === 2 ? "flex gap-2" : "flex gap-2.5"}
                  >
                    {row.map((item) => (
                      <span
                        key={item.labelKey}
                        className={`scripts-meta-chip min-w-0 justify-center border-white/8 text-center text-white/64 ${item.className}`}
                      >
                        {t(item.labelKey)}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </MotionReveal>

            <MotionReveal className="relative min-w-0 lg:border-l lg:border-white/10 lg:pl-6">
              <div className="flex flex-col gap-3">
              <div className="scripts-model-bay relative z-20">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_44%,rgba(99,236,227,0.2),rgba(99,236,227,0.08)_36%,transparent_72%),radial-gradient(circle_at_24%_36%,rgba(223,248,255,0.2),rgba(223,248,255,0.08)_34%,transparent_68%),linear-gradient(180deg,rgba(14,20,26,0.82),rgba(8,12,17,0.92))]" />
                <div className="relative h-[30vh] max-h-[250px] min-h-[200px] w-full overflow-hidden md:h-auto md:max-h-none md:min-h-[420px] md:aspect-[4/5]">
                  <HeroModelLazy
                    className="absolute inset-0 pointer-events-none md:pointer-events-auto"
                    modelClassName="drop-shadow-[0_0_34px_rgba(99,236,227,0.34)]"
                  />
                </div>
                <div className="scripts-model-meta">
                  <span>{t("modelMetaModule")}</span>
                  <span>{t("modelMetaReady")}</span>
                </div>
              </div>
              <div className="scripts-model-glass-wrap">
                <div className="scripts-model-glass-badge">
                  {t("compareLabel")}
                </div>
              </div>
              </div>
            </MotionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
