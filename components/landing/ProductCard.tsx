"use client";

import { useTranslations } from "next-intl";

import { cx } from "../ui/buttonStyles";

type ProductCardProps = {
  title: string;
  price: string;
  trialLabel?: string;
  image: string;
  category: string;
  platform?: string;
  platformBadges?: string[];
  highlightTag?: string;
  onClick?: () => void;
  disabledLabel?: string;
  imagePriority?: boolean;
};

export default function ProductCard({
  title,
  price,
  trialLabel,
  image,
  category,
  platform,
  platformBadges,
  highlightTag,
  onClick,
  disabledLabel,
  imagePriority = false
}: ProductCardProps) {
  const t = useTranslations("Common");
  const isDisabled = Boolean(disabledLabel);
  const resolvedPlatformBadges = platformBadges?.length ? platformBadges : platform ? [platform] : [];
  const isPanelRelease = highlightTag === "NEW_PANEL";
  const isNewRelease = highlightTag === "NEW" || isPanelRelease;
  const highlightClassName = cx(
    "inline-flex min-w-[44px] items-center justify-center rounded-[4px] px-2 py-1 text-[9px] font-mono font-semibold uppercase tracking-[0.2em] text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]",
    highlightTag === "NEW"
      ? "border border-[#3BA9FF]/55 bg-[linear-gradient(180deg,rgba(23,97,150,0.58),rgba(8,32,58,0.72))] text-[#DDF5FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_14px_rgba(59,169,255,0.28)]"
      : "border border-[#7A2433]/55 bg-[linear-gradient(180deg,rgba(80,22,32,0.52),rgba(30,10,14,0.65))] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_12px_rgba(80,22,32,0.3)]"
  );
  const platformBadgeClassName =
    "inline-flex min-w-[44px] items-center justify-center rounded-[4px] border border-white/12 bg-black/35 px-2 py-1 text-[9px] font-mono font-semibold uppercase tracking-[0.2em] text-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]";
  const getPlatformBadgeClassName = (badge: string) =>
    badge.toLowerCase() === "ae"
      ? cx(
          platformBadgeClassName,
          "border-[#7C6DFF]/35 bg-[linear-gradient(180deg,rgba(76,66,150,0.32),rgba(18,16,38,0.52))] text-[#D8D4FF]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_12px_rgba(124,109,255,0.14)]"
        )
      : badge.toLowerCase() === "wav"
        ? cx(
            platformBadgeClassName,
            "border-[#D9A441]/38 bg-[linear-gradient(180deg,rgba(118,78,20,0.34),rgba(36,23,8,0.56))] text-[#FFE0A3]/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_12px_rgba(217,164,65,0.13)]"
          )
        : badge.toLowerCase() === "aep"
          ? cx(
              platformBadgeClassName,
              "border-[#4B8DFF]/35 bg-[linear-gradient(180deg,rgba(35,70,132,0.32),rgba(10,23,48,0.54))] text-[#CFE2FF]/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_12px_rgba(75,141,255,0.13)]"
            )
          : platformBadgeClassName;

  return (
    <div className="relative h-full">
    <div
      className={cx(
        "relative flex h-full items-start gap-4 overflow-hidden rounded-[6px] border-t-[1px] border-b border-x border-t-white/40 border-b-black/85 border-x-white/6 bg-gradient-to-b from-[#1D2B31] via-[#151C20] to-[#0F1417] p-6 text-[#E1F3F2] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-4px_10px_rgba(0,0,0,0.5),0_8px_16px_rgba(0,0,0,0.4)] transition-transform duration-200 ease-out",
        isDisabled
          ? "cursor-not-allowed opacity-78 grayscale"
          : "group cursor-pointer active:scale-[0.99] active:brightness-110 md:active:scale-100 md:active:brightness-100"
      )}
      onClick={isDisabled ? undefined : onClick}
      role={isDisabled ? undefined : "button"}
      tabIndex={isDisabled ? -1 : 0}
      aria-disabled={isDisabled ? true : undefined}
      onKeyDown={(event) => {
        if (isDisabled) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="relative flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-white/12 bg-black/40 shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)] transition duration-300 ease-out md:group-hover:scale-105">
        <img
          src={image}
          alt={title}
          className="h-10 w-10 object-contain grayscale opacity-85 transition duration-300 ease-out md:group-hover:grayscale-0 md:group-hover:opacity-100 md:group-hover:scale-105"
          loading={imagePriority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={imagePriority ? "high" : "auto"}
        />
      </div>
      <span
        className="self-stretch w-px bg-gradient-to-b from-transparent via-white/12 to-transparent"
        aria-hidden="true"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2 text-left transition-transform duration-200 ease-out md:group-hover:translate-x-1">
        <div className="flex items-center justify-between gap-3">
          <span className="block text-[10px] font-mono uppercase tracking-[0.35em] text-[#9BB5B6]">
            {category}
          </span>
          <div className="flex items-center gap-2">
              {highlightTag && !isNewRelease ? (
                <span className={highlightClassName}>{highlightTag}</span>
              ) : null}
              {resolvedPlatformBadges.map((badge) => (
                <span key={badge} className={getPlatformBadgeClassName(badge)}>
                  {badge}
                </span>
              ))}
          </div>
        </div>
        <div className="min-h-[3.5rem]">
          <h3 className="text-base font-bold uppercase tracking-wide leading-tight text-[#E1F3F2]">
            {title}
          </h3>
          {trialLabel ? (
            <p className="mt-2 text-[0.62rem] font-mono font-semibold uppercase tracking-[0.18em] text-[#63ECE3]/88">
              {trialLabel}
            </p>
          ) : null}
        </div>
        <div className="mt-auto border-t border-white/5 pt-3">
          <div className="flex items-center justify-between text-sm text-[#AFC6C7]">
            <span className="block font-mono font-medium tabular-nums text-white/75">
              {price}
            </span>
            <span className="inline-flex items-center rounded-[4px] border border-white/18 bg-white/8 px-3 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-[#AFC6C7] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition duration-300 ease-out md:px-3.5 md:py-2 md:text-[11px] md:group-hover:-translate-y-0.5 md:group-hover:bg-[#329A94] md:group-hover:text-black">
              {disabledLabel ?? t("productCardCta")}
            </span>
          </div>
        </div>
      </div>
      <span className="pointer-events-none absolute inset-x-6 top-2 h-[2px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)] opacity-50" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-[linear-gradient(180deg,rgba(99,236,227,0.12),rgba(99,236,227,0))] opacity-65" />
      <span className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-soft-light bg-[image:var(--noise-image)]" />
      <span className="bolt-flash pointer-events-none absolute inset-0" />
      <span
        className={cx(
          "pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#38A9A1] transition-all duration-300 ease-out",
          isDisabled ? "w-0" : "w-0 md:group-hover:w-full"
        )}
      />
      {disabledLabel ? (
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex w-[150%] -translate-x-1/2 -translate-y-1/2 -rotate-12 items-center justify-center border-y border-[#E4B1BA]/24 bg-[linear-gradient(180deg,rgba(111,29,45,0.96),rgba(58,13,23,0.96))] py-3 text-center font-mono text-[0.72rem] font-black uppercase tracking-[0.42em] text-[#FFE8EC] shadow-[0_16px_34px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-8px_14px_rgba(0,0,0,0.28)]"
          aria-hidden="true"
        >
          {disabledLabel}
        </span>
      ) : null}
    </div>
      {isNewRelease ? (
        <div className="pointer-events-none absolute inset-x-0 top-[calc(100%+10px)] z-10 text-center">
          <span
            className={cx(
              "mx-auto block h-[2px] w-full",
              isPanelRelease
                ? "bg-[linear-gradient(90deg,transparent,rgba(180,128,255,0.18),rgba(170,132,255,0.62),rgba(180,128,255,0.18),transparent)] shadow-[0_0_12px_rgba(170,132,255,0.2)]"
                : "bg-[linear-gradient(90deg,transparent,rgba(59,169,255,0.2),rgba(99,236,227,0.58),rgba(59,169,255,0.2),transparent)] shadow-[0_0_12px_rgba(99,236,227,0.2)]"
            )}
          />
          <span
            className={cx(
              "mt-1.5 block font-mono text-[0.58rem] font-bold uppercase tracking-[0.3em]",
              isPanelRelease
                ? "text-[#CBB6FF]/78 drop-shadow-[0_0_7px_rgba(170,132,255,0.24)]"
                : "text-[#8DEEFF]/76 drop-shadow-[0_0_7px_rgba(99,236,227,0.24)]"
            )}
          >
            {t("newRelease")}
          </span>
        </div>
      ) : null}
    </div>
  );
}
