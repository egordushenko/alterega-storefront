"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";

import { cx } from "./buttonStyles";
import useModalA11y from "../../lib/hooks/useModalA11y";
import {
  getAegacutRenewModeOpenGoalId,
  getAegacutTermSelectGoalId,
  getProductDownloadGoalId,
  getProductPrimaryActionGoalId,
  getProductTrialClickGoalId,
  reachMetrikaGoal
} from "../../lib/metrika";
import { getTerminalModalMotion } from "../../lib/motion/modalTerminal";
import { resolveProductDownloadActions } from "../../lib/productModalDownloads";
import ProductModalAudioDemo from "./product-modal/ProductModalAudioDemo";
import ProductModalDownloads from "./product-modal/ProductModalDownloads";
import ProductModalHeroVideo from "./product-modal/ProductModalHeroVideo";
import ProductModalPurchasePanel from "./product-modal/ProductModalPurchasePanel";
import {
  formatPanelRubFromCents,
  getAegacutCaption,
  getAegacutGridNumber,
  getAegacutOfferBadge,
  getAegacutPriceLabel,
  getAegacutShortLabel,
  getAegacutTitle,
  renderAegacutVisualPrice,
  renderPanelPurchaseFootnote,
  renderPrice
} from "./product-modal/ProductModalPricing";
import ProductModalSectionsList from "./product-modal/ProductModalSectionsList";
import {
  parseAegacutRenewKey,
  useAegacutModalState
} from "./product-modal/useAegacutModalState";
import type { ProductModalContent } from "./product-modal/types";
import {
  type AegacutAction,
  type AegacutTerm,
  AEGACUT_PRODUCT_CODE,
  DEFAULT_AEGACUT_TERM,
  getAegacutTermsForAction,
  resolveAegacutTerm
} from "../../lib/aegacutPlans";
import {
  AEGAPANEL_PRODUCT_CODE,
  DEFAULT_AEGAPANEL_TERM,
  type AegapanelAction,
  type AegapanelTerm,
  getAegapanelPlans,
  resolveAegapanelTerm
} from "../../lib/aegapanelPlans";
import { buildProductModalPrimaryHref } from "../../lib/productModalCheckout";

type ProductModalProps = {
  open: boolean;
  content: ProductModalContent | null;
  onClose: () => void;
  productId?: string;
};

type PanelLicenseBalanceState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "ok";
      paidTotalCents: number;
      lifetimeThresholdCents: number;
      remainingToLifetimeCents: number;
      lifetime: boolean;
    }
  | { status: "error"; error: string };

function renderInlineCta(
  label: string | null | undefined,
  href: string | undefined | null,
  className: string,
  options?: {
    button?: boolean;
    onClick?: () => void;
    external?: boolean;
  }
) {
  if (!label) {
    return null;
  }
  if (options?.button) {
    return (
      <button type="button" className={className} onClick={options.onClick}>
        {label}
      </button>
    );
  }

  return (
    <a
      className={className}
      href={href ?? "#"}
      target={options?.external ? "_blank" : undefined}
      rel={options?.external ? "noopener noreferrer" : undefined}
      onClick={options?.onClick}
    >
      {label}
    </a>
  );
}

export default function ProductModal({
  open,
  content,
  onClose,
  productId
}: ProductModalProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const modalUiT = useTranslations("Modals.Ui");
  const aegacutUiT = useTranslations("Modals.Ui.aegacut");
  const panelUiT = useTranslations("Modals.Ui.panel");
  const titleId = useId();
  const reduceMotion = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const terminalMotion = getTerminalModalMotion(reduceMotion);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [currentHash, setCurrentHash] = useState("");
  const [heroPlaying, setHeroPlaying] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioTime, setAudioTime] = useState(0);
  const [audioVolume, setAudioVolume] = useState(0.3);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroAudioRef = useRef<HTMLAudioElement | null>(null);
  const demoImpressionTrackedRef = useRef(false);
  const heroVideoAutoplay = Boolean(content?.heroVideoAutoplay);
  const heroVideoLoop = content?.heroVideoLoop ?? heroVideoAutoplay;
  const heroVideoMuted = content?.heroVideoMuted ?? heroVideoAutoplay;
  const heroVideoControls =
    content?.heroVideoControls ?? (!heroVideoAutoplay && heroPlaying);
  const isRenewFlow = Boolean(
    content?.ctaSecondaryUrl?.toLowerCase().includes("action=renew") ||
      content?.ctaSecondaryUrl?.toLowerCase().includes("action=topup")
  );
  const isAegacut = productId === AEGACUT_PRODUCT_CODE;
  const isPanel = productId === "panel";
  const isAegasyncSalesPaused = productId === "aegasync";
  const {
    renewKey,
    renewError,
    licenseTab,
    currentAegacutAction,
    resolvedAegacutTerm,
    availableAegacutTerms,
    setRenewError,
    handleLicenseTabChange,
    handleRenewKeyChange,
    handleTermSelect
  } = useAegacutModalState({
    isAegacut,
    isRenewFlow,
    resetKey: `${content?.ctaSecondaryUrl ?? ""}|${content?.cta ?? ""}|${content?.title ?? ""}`,
    onRenewModeOpen: () => reachMetrikaGoal(getAegacutRenewModeOpenGoalId()),
    onTermSelect: () => reachMetrikaGoal(getAegacutTermSelectGoalId())
  });
  const purchaseOptions = content?.purchaseOptions ?? [];
  const [selectedPurchaseOptionIndex, setSelectedPurchaseOptionIndex] = useState(0);
  const [selectedPanelTerm, setSelectedPanelTerm] = useState<AegapanelTerm>(
    DEFAULT_AEGAPANEL_TERM
  );
  const [panelTermMenuOpen, setPanelTermMenuOpen] = useState(false);
  const [panelLicenseBalance, setPanelLicenseBalance] = useState<PanelLicenseBalanceState>({
    status: "idle"
  });
  const panelPurchaseOptions = isPanel
    ? purchaseOptions.filter((option) => option.term)
    : [];
  const panelPurchaseOptionByTerm = isPanel
    ? panelPurchaseOptions.find((option) => option.term === selectedPanelTerm) ??
      panelPurchaseOptions[0] ??
      null
    : null;
  const selectedPurchaseOption =
    isAegasyncSalesPaused
      ? null
      : purchaseOptions[selectedPurchaseOptionIndex] ?? purchaseOptions[0] ?? null;
  const effectivePurchaseOption = isPanel ? panelPurchaseOptionByTerm : selectedPurchaseOption;
  const activeCheckoutProductCode =
    effectivePurchaseOption?.checkoutProductCode ?? productId;
  const activePanelTerm = isPanel ? selectedPanelTerm : null;
  const currentPanelAction: AegapanelAction = isPanel && licenseTab === "renew" ? "topup" : "buy";
  const displayPrice = isAegacut
    ? getAegacutPriceLabel(resolvedAegacutTerm, locale, aegacutUiT)
    : isAegasyncSalesPaused
      ? null
      : effectivePurchaseOption?.price ?? content?.price;
  const hasHeroVisual = Boolean(
    content?.heroYoutubeVideoId ||
      content?.heroVideoSrc ||
      content?.heroVideoWebmSrc ||
      content?.heroVideoPoster
  );
  const hasHeroAudio = Boolean(content?.heroAudioSrc);
  const isProviderCheckoutProduct = false;
  const currentSearch = searchParams?.toString() ?? "";
  const downloadActions = resolveProductDownloadActions(
    content,
    locale === "de" ? "Herunterladen" : locale === "en" ? "Download" : "Скачать"
  );
  const isCompactAegacutViewport = isAegacut;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setCurrentHash(window.location.hash);
  }, [open, pathname, currentSearch]);

  useEffect(() => {
    setSelectedPurchaseOptionIndex(0);
    setSelectedPanelTerm(DEFAULT_AEGAPANEL_TERM);
    setPanelTermMenuOpen(false);
    setPanelLicenseBalance({ status: "idle" });
  }, [productId, content?.title]);

  useEffect(() => {
    if (!isPanel || licenseTab !== "renew") {
      setPanelLicenseBalance({ status: "idle" });
      return;
    }

    const normalizedKey = renewKey.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!normalizedKey) {
      setPanelLicenseBalance({ status: "idle" });
      return;
    }
    if (!/^APAN-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalizedKey)) {
      setPanelLicenseBalance({ status: "error", error: "invalid_license" });
      return;
    }

    setPanelLicenseBalance({ status: "error", error: "balance_unavailable" });
  }, [isPanel, licenseTab, renewKey]);

  useEffect(() => {
    if (!isPanel || licenseTab !== "renew" || panelLicenseBalance.status !== "ok") {
      return;
    }
    const remaining = panelLicenseBalance.remainingToLifetimeCents;
    const allowedPlans = getAegapanelPlans().filter(
      (plan) => plan.amountCents <= remaining && remaining > 0
    );
    if (!allowedPlans.length) {
      return;
    }
    if (!allowedPlans.some((plan) => plan.term === selectedPanelTerm)) {
      setSelectedPanelTerm(allowedPlans[allowedPlans.length - 1].term);
    }
  }, [isPanel, licenseTab, panelLicenseBalance, selectedPanelTerm]);

  useModalA11y({
    isOpen: open,
    onClose,
    panelRef,
    closeButtonRef,
    openerRef,
    enabled: Boolean(content)
  });

  useEffect(() => {
    if (!open || !heroVideoAutoplay || !heroVideoRef.current) {
      return;
    }
    heroVideoRef.current.muted = heroVideoMuted;
    heroVideoRef.current.loop = heroVideoLoop;
    heroVideoRef.current.play().catch(() => undefined);
    setHeroPlaying(true);
  }, [open, heroVideoAutoplay, heroVideoLoop, heroVideoMuted]);

  useEffect(() => {
    setHeroPlaying(heroVideoAutoplay);
    if (heroVideoRef.current) {
      if (heroVideoAutoplay) {
        heroVideoRef.current.muted = heroVideoMuted;
        heroVideoRef.current.loop = heroVideoLoop;
        heroVideoRef.current.play().catch(() => undefined);
      } else {
        heroVideoRef.current.pause();
      }
      heroVideoRef.current.currentTime = 0;
    }
  }, [
    content?.heroVideoSrc,
    content?.heroVideoWebmSrc,
    heroVideoAutoplay,
    heroVideoLoop,
    heroVideoMuted
  ]);

  useEffect(() => {
    demoImpressionTrackedRef.current = false;
  }, [content?.heroVideoSrc, content?.heroVideoWebmSrc, content?.title, open]);

  useEffect(() => {
    if (!open || !isAegacut || !heroVideoAutoplay || demoImpressionTrackedRef.current) {
      return;
    }

    demoImpressionTrackedRef.current = true;
    reachMetrikaGoal("aegacut_demo_impression");
  }, [heroVideoAutoplay, isAegacut, open]);

  useEffect(() => {
    setAudioPlaying(false);
    setAudioDuration(0);
    setAudioTime(0);
    setAudioVolume(0.3);
    if (heroAudioRef.current) {
      heroAudioRef.current.volume = 0.3;
      heroAudioRef.current.pause();
      heroAudioRef.current.currentTime = 0;
    }
  }, [content?.heroAudioSrc]);

  if (!mounted) {
    return null;
  }

  // Modal-only visual tokens (do not affect global buttons/CTAs).
  const modalOverlayClass = cx(
    "fixed inset-0 z-[120] flex items-center justify-center px-6 backdrop-blur-xl",
    isCompactAegacutViewport ? "py-4" : "py-10",
    "bg-[#15191B]/50",
    "bg-[radial-gradient(circle_at_50%_16%,rgba(99,236,227,0.06),transparent_52%),radial-gradient(circle_at_22%_84%,rgba(255,255,255,0.028),transparent_62%)]",
    // Extra veil: darkens regardless of background-image glow.
    "before:pointer-events-none before:absolute before:inset-0 before:bg-black/25 before:content-['']"
  );

  const modalPanelClass = cx(
    "relative w-[92vw] overflow-y-auto no-scrollbar",
    isCompactAegacutViewport ? "max-h-[96dvh]" : "max-h-[90vh]",
    "rounded-[18px] sm:rounded-[24px]",
    "border-t border-x border-b border-t-white/30 border-x-white/10 border-b-black/80",
    "bg-[linear-gradient(180deg,rgba(27,33,36,0.92)_0%,rgba(20,24,27,0.94)_55%,rgba(13,15,16,0.96)_100%)]",
    "shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.7)]",
    hasHeroVisual ? "max-w-[920px]" : "max-w-[760px]",
    isCompactAegacutViewport ? "p-4 md:p-5 lg:p-6" : "p-6 md:p-7 lg:p-8"
  );

  const modalHeaderTitleClass =
    "text-xl font-semibold uppercase tracking-[0.18em] text-white/95 md:text-2xl lg:text-3xl";
  const modalSubtitleClass = "text-xs text-white/70 md:text-sm";
  const modalBodyTextClass = "text-sm leading-relaxed text-white/88 md:text-base";
  const modalSectionTitleClass =
    "text-xs font-semibold uppercase tracking-[0.3em] text-white/70";
  const priceModuleBaseClass = cx(
    "rounded-[14px] border border-white/10 bg-[#0D0F10]/65 font-mono shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-10px_18px_rgba(0,0,0,0.55)]",
    isCompactAegacutViewport ? "px-3.5 py-2.5" : "px-4 py-3"
  );

  const modalCtaBase = cx(
    "inline-flex items-center justify-center gap-2 text-xs font-mono font-medium uppercase tracking-widest text-center leading-tight transition duration-200 motion-reduce:transition-none md:text-sm",
    isCompactAegacutViewport
      ? "min-h-[40px] px-4 py-2.5 md:min-h-[44px] md:px-5 md:py-3"
      : "min-h-[44px] px-5 py-3 md:min-h-[48px] md:px-6 md:py-4"
  );
  const modalCtaPrimaryClass = cx(
    modalCtaBase,
    "font-semibold",
    "btn-charge",
    "rounded-[10px] border border-[#38A9A1]/75",
    "bg-white/5",
    "text-white/92 shadow-[inset_0_0_15px_-5px_rgba(56,169,161,0.6),inset_0_1px_0_rgba(255,255,255,0.14),0_10px_28px_rgba(0,0,0,0.45)]",
    "md:hover:-translate-y-[1px] md:hover:border-[#63ECE3]/80 md:hover:bg-white/6 md:hover:text-white md:hover:shadow-[inset_0_0_18px_-5px_rgba(56,169,161,0.72),inset_0_1px_0_rgba(255,255,255,0.16),0_12px_32px_rgba(0,0,0,0.5)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/25 focus-visible:ring-offset-0"
  );
  const modalCtaSecondaryClass = cx(
    modalCtaBase,
    "rounded-[10px] border-t border-x border-b border-t-white/22 border-x-white/14 border-b-black/80",
    "bg-[linear-gradient(180deg,rgba(24,28,31,0.88),rgba(13,15,17,0.95))]",
    "text-white/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
    "md:hover:-translate-y-[1px] md:hover:border-x-[#38A9A1]/45 md:hover:text-white",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/20 focus-visible:ring-offset-0"
  );

  const modalKeyTabRailClass =
    "flex rounded-[12px] border border-white/10 bg-black/45 p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]";
  const modalKeyTabBaseClass =
    "flex-1 rounded-[10px] px-3 py-2 text-[0.6rem] font-mono font-semibold uppercase tracking-[0.28em] transition duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/20";
  const modalKeyTabActiveClass =
    "bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_22px_rgba(0,0,0,0.25)]";
  const modalKeyTabInactiveClass = "text-white/55 md:hover:text-white/80";
  const modalTermRailClass =
    "grid gap-1 rounded-[12px] border border-white/10 bg-black/45 p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]";
  const modalTermButtonClass = cx(
    "rounded-[10px] px-2 transition duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/20",
    isCompactAegacutViewport ? "py-2" : "py-2.5"
  );

  const overlayClass = modalOverlayClass;
  const panelClass = modalPanelClass;
  const handleHeroPlay = async () => {
    if (!heroVideoRef.current) {
      return;
    }
    setHeroPlaying(true);
    try {
      await heroVideoRef.current.play();
    } catch {
      setHeroPlaying(false);
    }
  };

  const handleAudioToggle = async () => {
    if (!heroAudioRef.current) {
      return;
    }
    if (heroAudioRef.current.paused) {
      try {
        await heroAudioRef.current.play();
        setAudioPlaying(true);
      } catch {
        setAudioPlaying(false);
      }
    } else {
      heroAudioRef.current.pause();
      setAudioPlaying(false);
    }
  };

  const handleAudioTimeUpdate = () => {
    if (!heroAudioRef.current) {
      return;
    }
    setAudioTime(heroAudioRef.current.currentTime || 0);
  };

  const handleAudioLoaded = () => {
    if (!heroAudioRef.current) {
      return;
    }
    heroAudioRef.current.volume = audioVolume;
    const nextDuration = Number.isFinite(heroAudioRef.current.duration)
      ? heroAudioRef.current.duration
      : 0;
    setAudioDuration(nextDuration);
  };

  const handleAudioSeek = (value: number) => {
    if (!heroAudioRef.current || !audioDuration) {
      return;
    }
    const nextTime = (audioDuration * value) / 100;
    heroAudioRef.current.currentTime = nextTime;
    setAudioTime(nextTime);
  };

  const handleAudioVolume = (value: number) => {
    if (!heroAudioRef.current) {
      return;
    }
    const nextVolume = Math.min(1, Math.max(0, value));
    heroAudioRef.current.volume = nextVolume;
    setAudioVolume(nextVolume);
  };

  const buildAegacutPayHref = (_action?: AegacutAction, _sessionId?: string) => "#showcase-checkout-disabled";

  const createAegacutRenewSession = async (_license: string) => {
    throw new Error("showcase_checkout_disabled");
  };

  const buildPanelPayHref = (_action?: AegapanelAction, _sessionId?: string) => "#showcase-checkout-disabled";

  const createPanelTopupSession = async (_license: string) => {
    throw new Error("showcase_checkout_disabled");
  };

  const primaryCtaHref = buildProductModalPrimaryHref({
    productId,
    checkoutProductCode: activeCheckoutProductCode,
    locale,
    pathname,
    search: currentSearch,
    hash: currentHash,
    isProviderCheckoutProduct,
    aegacutTerm: resolvedAegacutTerm,
    aegapanelTerm: activePanelTerm,
    aegapanelAction: currentPanelAction
  });
  const providerCheckoutCtaUrl = null;
  const handlePrimaryCtaClick = () => {
    const primaryActionGoalId = getProductPrimaryActionGoalId(productId);
    if (primaryActionGoalId) {
      reachMetrikaGoal(primaryActionGoalId);
      return;
    }

    const downloadGoalId = getProductDownloadGoalId(productId);
    if (downloadGoalId) {
      reachMetrikaGoal(downloadGoalId);
    }
  };
  const handleTrialDownloadClick = () => {
    const trialGoalId = getProductTrialClickGoalId(productId);
    if (trialGoalId) {
      reachMetrikaGoal(trialGoalId);
    }
  };
  const priceNode = isAegacut
    ? renderAegacutVisualPrice(resolvedAegacutTerm, locale, aegacutUiT)
    : isPanel
      ? null
      : displayPrice
      ? renderPrice(displayPrice, { compactAmount: isPanel })
      : null;
  const sectionsNode = content?.sections?.length ? (
    <ProductModalSectionsList
      sections={content.sections}
      sectionTitleClass={modalSectionTitleClass}
      listClassName={hasHeroVisual ? "mt-8 space-y-8" : "mt-8 space-y-7"}
    />
  ) : null;
  const purchasePanelClassNames = {
    primaryButtonClassName: cx(
      modalCtaPrimaryClass,
      "w-full justify-center whitespace-nowrap py-3 text-[0.78rem] font-semibold tracking-[0.06em] text-center leading-tight md:py-4 md:text-[0.88rem] md:tracking-[0.1em] shadow-[0_8px_22px_rgba(99,236,227,0.25)] transition-transform md:hover:-translate-y-0.5 md:hover:shadow-[0_12px_28px_rgba(99,236,227,0.35)]"
    ),
    secondaryButtonClassName: cx(
      modalCtaSecondaryClass,
      "w-full justify-center py-3 text-sm font-semibold md:py-4 md:text-base tracking-widest text-center leading-tight"
    )
  };
  const selectedAegacutTitle = isAegacut
    ? getAegacutTitle(resolvedAegacutTerm, aegacutUiT).toUpperCase()
    : null;
  const isPanelTopupBlocked =
    isPanel &&
    licenseTab === "renew" &&
    (panelLicenseBalance.status !== "ok" ||
      panelLicenseBalance.lifetime ||
      panelLicenseBalance.remainingToLifetimeCents <= 0);
  const primaryCtaLabel = isAegacut
    ? currentAegacutAction === "renew"
      ? `${aegacutUiT("renewAction")} ${selectedAegacutTitle}`
      : `${aegacutUiT("buyAction")} ${selectedAegacutTitle}`
    : isPanel && licenseTab === "renew"
      ? panelUiT("topupButtonFallback")
    : effectivePurchaseOption?.cta ?? content?.cta;
  const aegacutHelperNote = isAegacut ? (
    currentAegacutAction === "renew" ? (
      <>{aegacutUiT("renewHelper")}</>
    ) : (
      <>{aegacutUiT("trialHelper")}</>
    )
  ) : null;
  const showcaseCheckoutNote = "Checkout disabled in this public showcase build.";
  const purchaseFootnote = isAegasyncSalesPaused
    ? null
    : aegacutHelperNote ?? showcaseCheckoutNote;
  const aegacutRenewHelperNote = isAegacut ? (
    <>{aegacutUiT("renewInputHint")}</>
  ) : null;
  const panelRenewHelperNote = isPanel ? (
    panelLicenseBalance.status === "loading" ? (
      <>{panelUiT("balanceLoading")}</>
    ) : panelLicenseBalance.status === "ok" ? (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span>{panelUiT(panelLicenseBalance.lifetime ? "balanceLifetime" : "balanceLabel")}</span>
          <span className="font-mono text-white/78">
            {formatPanelRubFromCents(panelLicenseBalance.paidTotalCents)}/
            {formatPanelRubFromCents(panelLicenseBalance.lifetimeThresholdCents)} ₽
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-black/45">
          <div
            className="h-full rounded-full bg-[#63ECE3]/75"
            style={{
              width: `${
                panelLicenseBalance.lifetimeThresholdCents
                  ? Math.min(
                      100,
                      Math.round(
                        (panelLicenseBalance.paidTotalCents /
                          panelLicenseBalance.lifetimeThresholdCents) *
                          100
                      )
                    )
                  : 0
              }%`
            }}
          />
        </div>
      </div>
    ) : panelLicenseBalance.status === "error" ? (
      <>{panelUiT(`balanceErrors.${panelLicenseBalance.error}`)}</>
    ) : (
      <>{panelUiT("balanceIdle")}</>
    )
  ) : null;
  const renderPurchasePanel = (topOffset = false) => isAegasyncSalesPaused ? null : (
    <ProductModalPurchasePanel
      compact={isCompactAegacutViewport}
      topOffset={topOffset}
      isRenewFlow={isRenewFlow}
      licenseTab={licenseTab}
      accessModeLabel={isPanel ? panelUiT("accessMode") : aegacutUiT("accessMode")}
      newLicenseLabel={isPanel ? panelUiT("newLicense") : aegacutUiT("newLicense")}
      renewLicenseLabel={isPanel ? panelUiT("topupLicense") : aegacutUiT("renewLicense")}
      renewInputPlaceholder={isPanel ? panelUiT("topupInputPlaceholder") : aegacutUiT("renewInputPlaceholder")}
      renewButtonFallbackLabel={isPanel ? panelUiT("topupButtonFallback") : aegacutUiT("renewButtonFallback")}
      onLicenseTabChange={handleLicenseTabChange}
      termSelector={isPanel ? renderPanelTermSelector() : renderAegacutTermSelector()}
      priceNode={priceNode}
      renewKey={renewKey}
      renewError={renewError}
      renewHint={isPanel ? panelRenewHelperNote : aegacutRenewHelperNote}
      onRenewKeyChange={handleRenewKeyChange}
      onRenewSubmit={handleRenewClick}
      cta={content?.cta}
      ctaUrl={providerCheckoutCtaUrl}
      ctaSecondary={content?.ctaSecondary}
      ctaSecondaryUrl={content?.ctaSecondaryUrl}
      primaryCtaHref={primaryCtaHref}
      primaryCtaOnClick={handlePrimaryCtaClick}
      primaryCtaLabel={primaryCtaLabel}
      primaryDisabled={isPanelTopupBlocked}
      purchaseFootnote={purchaseFootnote}
      keyTabRailClassName={modalKeyTabRailClass}
      keyTabBaseClassName={modalKeyTabBaseClass}
      keyTabActiveClassName={modalKeyTabActiveClass}
      keyTabInactiveClassName={modalKeyTabInactiveClass}
      priceContainerClassName={cx(priceModuleBaseClass, "w-full")}
      {...purchasePanelClassNames}
    />
  );
  const audioDemoNode = hasHeroAudio ? (
    <ProductModalAudioDemo
      src={content?.heroAudioSrc}
      audioPlaying={audioPlaying}
      audioDuration={audioDuration}
      audioTime={audioTime}
      audioVolume={audioVolume}
      audioRef={heroAudioRef}
      onToggle={handleAudioToggle}
      onSeek={handleAudioSeek}
      onVolumeChange={handleAudioVolume}
      onLoadedMetadata={handleAudioLoaded}
      onTimeUpdate={handleAudioTimeUpdate}
      onEnded={() => setAudioPlaying(false)}
    />
  ) : null;
  const renderBodyCopy = (descriptionClassName?: string) => (
    <>
      {content?.description ? (
        <p
          className={cx(
            modalBodyTextClass,
            isAegacut && "text-justify",
            descriptionClassName
          )}
          style={isAegacut ? { textAlignLast: "left" } : undefined}
        >
          {content.description}
        </p>
      ) : null}
      {sectionsNode}
    </>
  );
  const inlinePrimaryCtaClassName = cx(
    modalCtaPrimaryClass,
    "px-7 py-3 text-sm font-semibold md:py-4 md:text-base tracking-widest text-center leading-tight transition-transform md:hover:-translate-y-0.5"
  );
  const inlineSecondaryCtaClassName = cx(
    modalCtaSecondaryClass,
    "px-7 md:hover:-translate-y-0.5 md:hover:shadow-[0_0_24px_rgba(99,236,227,0.25)]"
  );
  const noteBadgeClass =
    "inline-flex rounded-full border border-[#63ECE3]/18 bg-[#38A9A1]/10 px-3 py-1.5 text-[0.62rem] font-mono font-semibold uppercase tracking-[0.18em] text-[#8EF1EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
  const trialNoteNode =
    content?.trialNote || content?.platformNote ? (
      <div className="mt-4 flex flex-wrap items-center gap-2 sm:justify-between">
        {content.trialNote ? (
          <span className={noteBadgeClass}>{content.trialNote}</span>
        ) : null}
        {content.platformNote ? (
          <span className={cx(noteBadgeClass, "sm:ml-auto")}>{content.platformNote}</span>
        ) : null}
      </div>
    ) : null;
  const isTrialDownloadDisabled = isAegasyncSalesPaused || !content?.trialDownloadUrl;
  const trialDownloadCtaNode =
    !isPanel && content?.trialDownloadLabel && productId !== "aegasync" ? (
    <div className={cx("w-full", isCompactAegacutViewport ? "mb-3" : "mb-4")}>
      {content.proofNote ? (
        <div className="mb-1.5 flex justify-end">
          <p className="inline-flex items-center justify-center rounded-[8px] border border-[#63ECE3]/14 bg-[#38A9A1]/[0.055] px-2.5 py-1 text-center text-[0.52rem] font-mono font-semibold uppercase tracking-[0.12em] text-[#8EF1EB]/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            {content.proofNote}
          </p>
        </div>
      ) : null}
      <a
        href={isTrialDownloadDisabled ? undefined : content.trialDownloadUrl ?? undefined}
        aria-disabled={isTrialDownloadDisabled ? "true" : undefined}
        tabIndex={isTrialDownloadDisabled ? -1 : undefined}
        onClick={isTrialDownloadDisabled ? undefined : handleTrialDownloadClick}
        className={cx(
          "relative flex w-full items-center justify-center overflow-hidden rounded-[14px] border border-[#63ECE3]/32 px-4 py-4 text-center font-mono font-black uppercase tracking-[0.08em] text-[#BFFAF6] sm:tracking-[0.12em]",
          isPanel
            ? "product-modal-panel-trial-cta font-bold tracking-[0.06em] sm:tracking-[0.08em]"
            : isAegasyncSalesPaused
              ? "text-[1.03rem] sm:text-[1.07rem]"
              : "text-[0.78rem] sm:text-[0.82rem]",
          "bg-[linear-gradient(180deg,rgba(36,49,52,0.96)_0%,rgba(18,25,27,0.96)_48%,rgba(8,12,13,0.98)_100%)] shadow-[0_0_18px_rgba(99,236,227,0.13),0_16px_34px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-8px_16px_rgba(0,0,0,0.45)]",
          isTrialDownloadDisabled
            ? "pointer-events-none cursor-not-allowed opacity-45 grayscale"
            : "transition duration-200 motion-reduce:transition-none md:hover:-translate-y-0.5 md:hover:border-[#63ECE3]/50 md:hover:shadow-[0_0_24px_rgba(99,236,227,0.22),0_16px_34px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-8px_16px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/25"
        )}
      >
        <span className="pointer-events-none absolute inset-x-5 top-0 h-px bg-[#D7FFFB]/34" />
        <span className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-[#63ECE3]/22" />
        <span className="relative">{content.trialDownloadLabel}</span>
      </a>
    </div>
  ) : null;
  const downloadsNode = (
    <ProductModalDownloads
      downloadActions={downloadActions}
      compact={isCompactAegacutViewport}
      title={content?.downloadLabel}
      featured={isPanel || productId === "aegasync"}
      productId={productId}
    />
  );
  const renderAegacutTermSelector = () => {
    if (!isAegacut) {
      return null;
    }
    const fiveTermLayout = availableAegacutTerms.length === 5;
    const termRailClass = cx(
      modalTermRailClass,
      fiveTermLayout
        ? "grid-cols-6"
        : availableAegacutTerms.length === 4
          ? "grid-cols-4"
          : "grid-cols-3"
    );

    const getTermSpanClass = (term: AegacutTerm) => {
      if (!fiveTermLayout) {
        return "col-span-1";
      }
      if (term === "m12" || term === "lifetime") {
        return "col-span-3";
      }
      return "col-span-2";
    };

    return (
      <div className="space-y-2">
        <p className="text-[0.55rem] font-semibold uppercase tracking-[0.28em] text-white/50">
          {aegacutUiT("termSelector")}
        </p>
        <div className={termRailClass}>
          {availableAegacutTerms.map((term) => {
            const isActive = resolvedAegacutTerm === term;
            const isLifetimeTerm = term === "lifetime";
            const badgeLabel = getAegacutOfferBadge(term, aegacutUiT);
            const bigNumber = getAegacutGridNumber(term);
            const caption = getAegacutCaption(term, aegacutUiT);
            const shortLabelText = getAegacutShortLabel(term, aegacutUiT);
            return (
              <button
                key={term}
                type="button"
                onClick={() => {
                  handleTermSelect(term);
                }}
                className={cx(
                  getTermSpanClass(term),
                  modalTermButtonClass,
                  isCompactAegacutViewport
                    ? "flex min-h-[50px] flex-col items-center justify-center gap-0.5"
                    : "flex min-h-[56px] flex-col items-center justify-center gap-0.5",
                  isActive ? modalKeyTabActiveClass : modalKeyTabInactiveClass
                )}
              >
                {bigNumber ? (
                  <>
                    <span className="font-mono text-[0.88rem] font-black leading-none tabular-nums text-white md:text-[1rem]">
                      {bigNumber}
                    </span>
                    <span className="text-[0.58rem] font-semibold tracking-[0.12em] text-white/72">
                      {caption}
                    </span>
                  </>
                ) : (
                  <span
                    className={cx(
                      "font-mono text-white",
                      isLifetimeTerm
                        ? "text-[0.8rem] font-black leading-none tracking-[0.18em] md:text-[0.86rem]"
                        : "text-[0.74rem] font-bold tracking-[0.14em] md:text-[0.8rem]"
                    )}
                  >
                    {shortLabelText}
                  </span>
                )}
                {badgeLabel ? (
                  <span
                    className={cx(
                      "rounded-full border px-1.5 py-[0.08rem] text-[0.44rem] font-semibold tracking-[0.16em]",
                      isActive
                        ? "border-[#63ECE3]/45 bg-[#38A9A1]/10 text-[#63ECE3]"
                        : "border-white/10 bg-white/[0.03] text-white/44"
                    )}
                  >
                    {badgeLabel}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const syncPanelTerm = (rawTerm: string | null | undefined) => {
    const nextTerm = resolveAegapanelTerm(rawTerm);
    setSelectedPanelTerm(nextTerm);
    setPanelTermMenuOpen(false);
    const optionIndex = purchaseOptions.findIndex((option) => option.term === nextTerm);
    if (optionIndex >= 0) {
      setSelectedPurchaseOptionIndex(optionIndex);
    }
  };

  const renderPanelTermSelector = () => {
    if (!isPanel || !panelPurchaseOptions.length) {
      return null;
    }

    const allowedPlans = getAegapanelPlans().filter((plan) => {
      if (licenseTab !== "renew" || panelLicenseBalance.status !== "ok") {
        return true;
      }
      return (
        !panelLicenseBalance.lifetime &&
        panelLicenseBalance.remainingToLifetimeCents > 0 &&
        plan.amountCents <= panelLicenseBalance.remainingToLifetimeCents
      );
    });
    const orderedOptions = allowedPlans
      .map((plan) => panelPurchaseOptions.find((option) => option.term === plan.term))
      .filter((option): option is NonNullable<typeof option> => Boolean(option));
    const activeOption =
      orderedOptions.find((option) => option.term === selectedPanelTerm) ?? orderedOptions[0];

    return (
      <div className="relative space-y-2">
        <p className="text-[0.55rem] font-semibold uppercase tracking-[0.28em] text-white/50">
          {panelUiT("amountSelector")}
        </p>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={panelTermMenuOpen}
          disabled={!orderedOptions.length}
          onClick={() => setPanelTermMenuOpen((isOpen) => !isOpen)}
          className={cx(
            "flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[14px]",
            "border border-white/10 bg-[#0D0F10]/65 px-4 py-3 text-left font-mono",
            "shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-10px_18px_rgba(0,0,0,0.55)]",
            "transition duration-200 motion-reduce:transition-none",
            panelTermMenuOpen
              ? "border-[#63ECE3]/45 ring-2 ring-[#63ECE3]/15"
              : "md:hover:border-[#63ECE3]/28",
            !orderedOptions.length && "cursor-not-allowed opacity-50"
          )}
        >
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="text-[1.35rem] font-black leading-none text-white tabular-nums">
              {activeOption?.price ?? displayPrice}
            </span>
            {activeOption?.title ? (
              <span className="truncate text-[0.78rem] font-semibold text-white/68">
                {activeOption.title}
              </span>
            ) : null}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cx(
              "h-4 w-4 shrink-0 text-white/75 transition-transform duration-200",
              panelTermMenuOpen && "rotate-180"
            )}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {panelTermMenuOpen ? (
          <div
            role="listbox"
            className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-[14px] border border-[#63ECE3]/24 bg-[#101517] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            {orderedOptions.map((option) => {
              const isActive = option.term === selectedPanelTerm;
              return (
                <button
                  key={option.term}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => syncPanelTerm(option.term)}
                  className={cx(
                    "flex min-h-[42px] w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left font-mono transition duration-150 motion-reduce:transition-none",
                    isActive
                      ? "bg-[#38A9A1]/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-white/72 md:hover:bg-white/[0.055] md:hover:text-white"
                  )}
                >
                  <span className="text-sm font-black tabular-nums">{option.price}</span>
                  <span className="truncate text-xs font-semibold text-white/58">
                    {option.title}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  };

  const renderPurchaseOptionsSelector = () => {
    if (isAegasyncSalesPaused || !purchaseOptions.length) {
      return null;
    }
    const visiblePurchaseOptions = isPanel
      ? purchaseOptions.filter((option) =>
          option.term === "p500" || option.term === "p1500" || option.term === "p3000"
        )
      : purchaseOptions;

    return (
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {visiblePurchaseOptions.map((option, index) => {
          const originalIndex = purchaseOptions.indexOf(option);
          const isActive = isPanel
            ? option.term === selectedPanelTerm
            : originalIndex === selectedPurchaseOptionIndex;
          return (
            <button
              key={`${option.title}-${option.price}-${index}`}
              type="button"
              onClick={() => {
                if (isPanel) {
                  syncPanelTerm(option.term);
                  return;
                }
                setSelectedPurchaseOptionIndex(originalIndex);
              }}
              className={cx(
                "h-full rounded-[14px] border px-4 py-3.5 text-left transition duration-200 motion-reduce:transition-none",
                "shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_-24px_rgba(0,0,0,0.65)]",
                isActive
                  ? "border-[#63ECE3]/40 bg-[linear-gradient(180deg,rgba(35,52,55,0.82),rgba(14,18,20,0.95))] text-white"
                  : "border-white/10 bg-[linear-gradient(180deg,rgba(18,22,24,0.88),rgba(10,12,14,0.94))] text-white/78 md:hover:border-white/20 md:hover:text-white"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex min-h-[2rem] items-start text-[0.7rem] font-semibold uppercase leading-[1.3] tracking-[0.18em]">
                    {option.title}
                  </p>
                  <p className="mt-0.5 text-lg font-bold leading-none tabular-nums text-white">
                    {option.price}
                  </p>
                </div>
              </div>
              {option.description ? (
                <p className="mt-2.5 text-[0.74rem] leading-[1.55] text-white/60">
                  {option.description}
                </p>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  };

  const handleRenewClick = async () => {
    const renewUrl = content?.ctaSecondaryUrl;
    if (!renewUrl) {
      return;
    }
    if (isPanel) {
      const normalizedKey = renewKey.toUpperCase().replace(/[^A-Z0-9-]/g, "");
      if (!normalizedKey) {
        setRenewError(panelUiT("topupKeyRequired"));
        return;
      }
      if (!/^APAN-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalizedKey)) {
        setRenewError(panelUiT("topupKeyInvalid"));
        return;
      }
      if (panelLicenseBalance.status !== "ok") {
        setRenewError(panelUiT("balanceRequired"));
        return;
      }
      const selectedPlan = getAegapanelPlans().find((plan) => plan.term === selectedPanelTerm);
      if (
        panelLicenseBalance.lifetime ||
        panelLicenseBalance.remainingToLifetimeCents <= 0 ||
        !selectedPlan ||
        selectedPlan.amountCents > panelLicenseBalance.remainingToLifetimeCents
      ) {
        setRenewError(panelUiT("topupAmountUnavailable"));
        return;
      }
      try {
        const sessionId = await createPanelTopupSession(normalizedKey);
        window.location.href = buildPanelPayHref("topup", sessionId);
      } catch {
        setRenewError(panelUiT("topupSessionFailed"));
      }
      return;
    }
    const { normalizedKey, errorCode } = parseAegacutRenewKey(renewKey);
    if (errorCode === "required") {
      setRenewError(aegacutUiT("renewKeyRequired"));
      return;
    }
    if (errorCode === "invalid") {
      setRenewError(aegacutUiT("renewKeyInvalid"));
      return;
    }
    if (isAegacut) {
      try {
        const sessionId = await createAegacutRenewSession(normalizedKey);
        window.location.href = buildAegacutPayHref("renew", sessionId);
      } catch {
        setRenewError(aegacutUiT("renewSessionFailed"));
      }
      return;
    }
    const url = new URL(renewUrl, window.location.origin);
    url.searchParams.set("license", normalizedKey);
    window.location.href = url.toString();
  };
  return createPortal(
    <AnimatePresence mode="wait">
      {open && content ? (
      <m.div
        key={productId ?? content.title}
        className={overlayClass}
        onClick={onClose}
        variants={terminalMotion.overlayVariants}
        initial="hidden"
        animate="show"
        exit="hidden"
        transition={terminalMotion.overlayTransition}
      >
        <m.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={panelClass}
          onClick={(event) => event.stopPropagation()}
          variants={terminalMotion.panelVariants}
          initial="hidden"
          animate="show"
          exit="hidden"
          transition={terminalMotion.panelTransition}
          style={
            { "--modal-radius": "clamp(18px, 3vw, 24px)" } as Record<string, string>
          }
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
        {/* Obsidian metal layers (under content). */}
        <div className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[24px] bg-[image:var(--noise-image)] opacity-[0.035] mix-blend-soft-light" />
        <div className="pointer-events-none absolute inset-x-[12%] top-[24%] h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)]" />
        <div className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[24px] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.07),transparent_36%)]" />
        <button
          ref={closeButtonRef}
          type="button"
          className={cx(
            "absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full",
            "border-t border-x border-b border-t-white/26 border-x-white/14 border-b-black/80",
            "bg-[linear-gradient(180deg,rgba(36,43,47,0.72),rgba(13,15,17,0.82))]",
            "text-xl text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_26px_rgba(0,0,0,0.45)]",
            "transition duration-200 motion-reduce:transition-none",
            "md:hover:scale-[1.03] md:hover:border-x-[#63ECE3]/40 md:hover:text-white md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_18px_rgba(99,236,227,0.14),0_12px_30px_rgba(0,0,0,0.5)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/20 focus-visible:border-[#63ECE3]/50"
          )}
          onClick={onClose}
          aria-label={modalUiT("closeModal")}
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
            id={titleId}
            className={modalHeaderTitleClass}
          >
            {content.title}
          </p>
          {content.subtitle ? (
            <p className={modalSubtitleClass}>{content.subtitle}</p>
          ) : null}
          {trialNoteNode}
        </div>

        {hasHeroVisual ? (
          <ProductModalHeroVideo
            heroVideoRef={heroVideoRef}
            heroPlaying={heroPlaying}
            heroVideoSrc={content.heroVideoSrc}
            heroVideoWebmSrc={content.heroVideoWebmSrc}
            heroYoutubeVideoId={content.heroYoutubeVideoId}
            heroVideoPoster={content.heroVideoPoster}
            heroVideoAutoplay={heroVideoAutoplay}
            heroVideoMuted={heroVideoMuted}
            heroVideoLoop={heroVideoLoop}
            heroVideoControls={heroVideoControls}
            onEnded={() => setHeroPlaying(false)}
            onPlayClick={handleHeroPlay}
          />
        ) : null}

        {hasHeroVisual ? (
          <>
            {audioDemoNode}
            {renderPurchaseOptionsSelector()}
            <div
              className={cx(
                "grid md:grid-cols-[minmax(0,1fr)_260px] md:items-start",
                isCompactAegacutViewport
                  ? purchaseOptions.length
                    ? "mt-5 gap-5"
                    : "mt-6 gap-5"
                  : purchaseOptions.length
                    ? "mt-6 gap-7"
                    : "mt-8 gap-7"
              )}
            >
              <div className="order-2 md:order-1">
                {renderBodyCopy()}
              </div>
              <div className="order-1 md:order-2">
                {trialDownloadCtaNode}
                {renderPurchasePanel(true)}
                {downloadsNode}
              </div>
            </div>
          </>
        ) : (
          <>
            {hasHeroAudio ? (
              <>
                {audioDemoNode}
                <div
                  className={cx(
                    "grid md:grid-cols-[minmax(0,1fr)_260px] md:items-start",
                    isCompactAegacutViewport ? "mt-7 gap-5" : "mt-10 gap-7"
                  )}
                >
                  <div>{renderBodyCopy()}</div>
                  <div className="order-1 md:order-2">
                    {renderPurchasePanel()}
                  </div>
                </div>
              </>
            ) : (
              <>
                {renderBodyCopy("mt-6")}
                {renderPurchaseOptionsSelector()}

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  {priceNode ? (
                    <div className={cx(priceModuleBaseClass, "px-5 py-4")}>{priceNode}</div>
                  ) : null}
                  <div className="ml-auto flex flex-wrap justify-end gap-3">
                    {renderInlineCta(
                      content.cta,
                      providerCheckoutCtaUrl ?? primaryCtaHref,
                      inlinePrimaryCtaClassName,
                      {
                        external: Boolean(providerCheckoutCtaUrl),
                        onClick: isAegacut ? handlePrimaryCtaClick : undefined
                      }
                    )}
                    {renderInlineCta(
                      content.ctaSecondary,
                      content.ctaSecondaryUrl,
                      inlineSecondaryCtaClassName,
                      isRenewFlow
                        ? { button: true, onClick: handleRenewClick }
                        : content.ctaSecondaryUrl
                          ? { external: true }
                          : undefined
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        </m.div>
      </m.div>
    ) : null}
    </AnimatePresence>,
    document.body
  );
}


