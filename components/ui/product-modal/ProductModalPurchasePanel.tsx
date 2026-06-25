import type { ReactNode } from "react";

import { cx } from "../buttonStyles";

type ProductModalPurchasePanelProps = {
  compact: boolean;
  topOffset?: boolean;
  isRenewFlow: boolean;
  licenseTab: "new" | "renew";
  accessModeLabel: string;
  newLicenseLabel: string;
  renewLicenseLabel: string;
  renewInputPlaceholder: string;
  renewButtonFallbackLabel: string;
  onLicenseTabChange: (nextTab: "new" | "renew") => void;
  termSelector: ReactNode;
  priceNode: ReactNode;
  renewKey: string;
  renewError: string;
  onRenewKeyChange: (nextValue: string) => void;
  onRenewSubmit: () => void;
  cta?: string | null;
  ctaUrl?: string | null;
  ctaSecondary?: string | null;
  ctaSecondaryUrl?: string | null;
  primaryCtaHref?: string;
  primaryCtaOnClick?: () => void;
  primaryCtaLabel?: string | null;
  primaryDisabled?: boolean;
  purchaseFootnote?: ReactNode;
  renewHint?: ReactNode;
  primaryButtonClassName: string;
  secondaryButtonClassName: string;
  keyTabRailClassName: string;
  keyTabBaseClassName: string;
  keyTabActiveClassName: string;
  keyTabInactiveClassName: string;
  priceContainerClassName: string;
};

export default function ProductModalPurchasePanel({
  compact,
  topOffset = false,
  isRenewFlow,
  licenseTab,
  accessModeLabel,
  newLicenseLabel,
  renewLicenseLabel,
  renewInputPlaceholder,
  renewButtonFallbackLabel,
  onLicenseTabChange,
  termSelector,
  priceNode,
  renewKey,
  renewError,
  onRenewKeyChange,
  onRenewSubmit,
  cta,
  ctaUrl,
  ctaSecondary,
  ctaSecondaryUrl,
  primaryCtaHref,
  primaryCtaOnClick,
  primaryCtaLabel,
  primaryDisabled = false,
  purchaseFootnote,
  renewHint,
  primaryButtonClassName,
  secondaryButtonClassName,
  keyTabRailClassName,
  keyTabBaseClassName,
  keyTabActiveClassName,
  keyTabInactiveClassName,
  priceContainerClassName
}: ProductModalPurchasePanelProps) {
  return (
    <div
      className={cx(
        "rounded-[16px] border border-white/10 bg-[#0D0F10]/65 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-10px_18px_rgba(0,0,0,0.6)]",
        compact ? "p-4" : "p-5"
      )}
    >
      <div
        className={cx(
          topOffset ? "mt-2 flex flex-col" : "flex flex-col",
          compact ? "gap-3" : "gap-4"
        )}
      >
        {isRenewFlow ? (
          <div className="space-y-2">
            <p className="text-[0.55rem] font-semibold uppercase tracking-[0.28em] text-white/50">
              {accessModeLabel}
            </p>
            <div className={keyTabRailClassName}>
              <button
                type="button"
                onClick={() => onLicenseTabChange("new")}
                className={cx(
                  keyTabBaseClassName,
                  licenseTab === "new" ? keyTabActiveClassName : keyTabInactiveClassName
                )}
              >
                {newLicenseLabel}
              </button>
              <button
                type="button"
                onClick={() => onLicenseTabChange("renew")}
                className={cx(
                  keyTabBaseClassName,
                  licenseTab === "renew" ? keyTabActiveClassName : keyTabInactiveClassName
                )}
              >
                {renewLicenseLabel}
              </button>
            </div>
          </div>
        ) : null}

        {termSelector}

        <div
          className={cx(
            "flex flex-col gap-3",
            isRenewFlow && (compact ? "min-h-[144px]" : "min-h-[160px]")
          )}
        >
          {priceNode ? <div className={priceContainerClassName}>{priceNode}</div> : null}

          {isRenewFlow && licenseTab === "renew" ? (
            <div className="space-y-2">
              <input
                className="w-full rounded-[14px] border border-white/15 bg-black/40 px-4 py-3 text-sm text-text/90 outline-none transition focus:border-teal2/60 focus:ring-2 focus:ring-teal2/25"
                placeholder={renewInputPlaceholder}
                value={renewKey}
                onChange={(event) => onRenewKeyChange(event.target.value)}
                maxLength={19}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    onRenewSubmit();
                  }
                }}
              />
              {renewError ? (
                <p className="text-xs text-red-300/90">{renewError}</p>
              ) : renewHint ? (
                <div className="text-xs leading-relaxed text-white/52">{renewHint}</div>
              ) : null}
            </div>
          ) : null}

          {cta ? (
            isRenewFlow && licenseTab === "renew" ? (
              <button
                type="button"
                className={cx(
                  primaryButtonClassName,
                  primaryDisabled && "pointer-events-none cursor-not-allowed opacity-45 grayscale"
                )}
                onClick={onRenewSubmit}
                disabled={primaryDisabled}
              >
                {primaryCtaLabel ?? renewButtonFallbackLabel}
              </button>
            ) : ctaUrl ? (
              <a
                className={primaryButtonClassName}
                href={ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={primaryCtaOnClick}
              >
                {primaryCtaLabel ?? cta}
              </a>
            ) : (
              <a className={primaryButtonClassName} href={primaryCtaHref} onClick={primaryCtaOnClick}>
                {primaryCtaLabel ?? cta}
              </a>
            )
          ) : null}

          {!isRenewFlow && ctaSecondary ? (
            ctaSecondaryUrl ? (
              <a
                className={secondaryButtonClassName}
                href={ctaSecondaryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {ctaSecondary}
              </a>
            ) : (
              <a className={secondaryButtonClassName} href="#">
                {ctaSecondary}
              </a>
            )
          ) : null}

          {purchaseFootnote ? (
            <div className="rounded-[12px] border border-white/12 bg-white/[0.045] px-3 py-2.5 text-[0.64rem] font-medium leading-relaxed text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              {purchaseFootnote}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
