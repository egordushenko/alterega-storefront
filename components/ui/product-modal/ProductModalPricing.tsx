import { cx } from "../buttonStyles";
import {
  type AegacutTerm,
  getAegacutPlan
} from "../../../lib/aegacutPlans";
import {
  formatRoundedUsd,
  formatUsdAmount,
  rubToRoundedUsd
} from "../../../lib/priceDisplay";

export type AegacutModalTranslator = (
  key: string,
  values?: Record<string, string | number>
) => string;

export function getAegacutTitle(
  term: AegacutTerm,
  t: AegacutModalTranslator
) {
  return t(`titles.${term}`);
}

export function getAegacutShortLabel(
  term: AegacutTerm,
  t: AegacutModalTranslator
) {
  return t(`shortLabels.${term}`);
}

function getAegacutSuffixLabel(
  term: AegacutTerm,
  t: AegacutModalTranslator
) {
  return t(`suffixLabels.${term}`);
}

export function getAegacutCaption(
  term: AegacutTerm,
  t: AegacutModalTranslator
) {
  switch (term) {
    case "m1":
      return t("captions.single");
    case "m3":
    case "m6":
    case "m12":
      return t("captions.multi");
    case "lifetime":
      return null;
  }
}

export function getAegacutGridNumber(term: AegacutTerm) {
  switch (term) {
    case "m1":
      return "1";
    case "m3":
      return "3";
    case "m6":
      return "6";
    case "m12":
      return "12";
    case "lifetime":
      return null;
  }
}

export function getAegacutPriceLabel(
  term: AegacutTerm,
  locale: string,
  t: AegacutModalTranslator
) {
  const amountRub = getAegacutPlan(term).priceRub;
  return locale === "en" || locale === "de"
    ? `${formatRoundedUsd(amountRub)} ${getAegacutSuffixLabel(term, t)}`
    : `${amountRub} ₽ ${getAegacutSuffixLabel(term, t)}`;
}

function getAegacutVisualMonthlyMonths(term: AegacutTerm): number | null {
  switch (term) {
    case "m1":
      return 1;
    case "m3":
      return 3;
    case "m6":
      return 6;
    case "m12":
      return 12;
    case "lifetime":
      return null;
  }
}

function getAegacutVisualOffer(
  term: AegacutTerm,
  t: AegacutModalTranslator
) {
  const plan = getAegacutPlan(term);
  const offer = {
    priceRub: plan.priceRub,
    totalLabel: `${plan.priceRub} ₽`,
    suffixLabel: getAegacutSuffixLabel(term, t)
  };
  const monthlyBaseline = getAegacutPlan("m1").priceRub;
  const months = getAegacutVisualMonthlyMonths(term);
  if (!months) {
    return {
      ...offer,
      effectiveMonthlyRub: null,
      savingsPercent: null
    };
  }

  const effectiveMonthlyRub = months > 1 ? Math.round(offer.priceRub / months) : null;
  const savingsPercent =
    months > 1
      ? Math.round(((monthlyBaseline - offer.priceRub / months) / monthlyBaseline) * 100)
      : null;

  return {
    ...offer,
    effectiveMonthlyRub,
    savingsPercent
  };
}

export function getAegacutOfferBadge(
  term: AegacutTerm,
  t: AegacutModalTranslator
) {
  switch (term) {
    case "m1":
      return t("badges.m1");
    case "m3":
      return t("badges.m3");
    case "m6":
      return t("badges.m6");
    case "m12":
      return t("badges.m12");
    default:
      return null;
  }
}

export function renderPrice(
  rawPrice: string,
  options?: { compactAmount?: boolean }
) {
  const price = String(rawPrice ?? "").trim();
  if (!price) {
    return null;
  }

  const match = /^(.*?)(\s*\/\s*.+)$/.exec(price);
  const amount = (match?.[1] ?? price).trim();
  const suffix = (match?.[2] ?? "").trim();

  return (
    <div className="flex flex-col items-start gap-1 tabular-nums">
      <span
        className={cx(
          "font-bold leading-none text-white",
          options?.compactAmount ? "text-[1.625rem] md:text-[1.875rem]" : "text-2xl md:text-3xl"
        )}
      >
        {amount}
      </span>
      {suffix ? (
        <span className="text-xs font-normal leading-none tracking-normal text-white/50 md:text-sm">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

export function formatPanelRubFromCents(value: number) {
  return Math.round(Math.max(0, value) / 100);
}

export function renderPanelPurchaseFootnote(
  text: string | null | undefined,
  locale: string
) {
  if (!text) {
    return null;
  }

  const accentWord = locale === "de" ? "addiert" : locale === "en" ? "accumulated" : "суммируются";
  const accentIndex = text.indexOf(accentWord);
  if (accentIndex < 0) {
    return <>{text}</>;
  }

  return (
    <>
      {text.slice(0, accentIndex)}
      <span className="font-semibold text-[#63ECE3]">
        {text.slice(accentIndex, accentIndex + accentWord.length)}
      </span>
      {text.slice(accentIndex + accentWord.length)}
    </>
  );
}

export function renderAegacutVisualPrice(
  term: AegacutTerm,
  locale: string,
  t: AegacutModalTranslator
) {
  const offer = getAegacutVisualOffer(term, t);
  const months = getAegacutVisualMonthlyMonths(term);
  const badgeLabel = getAegacutOfferBadge(term, t);
  const monthlyNote =
    term === "lifetime"
      ? t("lifetimeNote")
      : null;

  return (
    <div className="flex flex-col items-start gap-3 tabular-nums">
      {badgeLabel ? (
        <span className="inline-flex items-center rounded-full border border-[#38A9A1]/20 bg-[#38A9A1]/10 px-2.5 py-1 text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-[#63ECE3]">
          {badgeLabel}
        </span>
      ) : null}
      <div className="flex flex-col items-start gap-1">
        <span className="text-2xl font-bold leading-none text-white md:text-3xl">
          {locale === "en" || locale === "de"
            ? formatRoundedUsd(offer.priceRub)
            : offer.totalLabel}
        </span>
        <span className="text-xs font-normal leading-none tracking-normal text-white/50 md:text-sm">
          {offer.suffixLabel}
        </span>
      </div>
      {offer.effectiveMonthlyRub && months !== 1 ? (
        <div className="flex items-center gap-2 whitespace-nowrap text-[0.6rem] font-medium uppercase tracking-[0.1em] text-white/60 md:gap-3 md:text-[0.72rem] md:tracking-[0.12em]">
          <span className="text-white/72">
              {t("effectiveMonthly", {
                price:
                locale === "en" || locale === "de"
                  ? formatUsdAmount(rubToRoundedUsd(offer.effectiveMonthlyRub))
                  : offer.effectiveMonthlyRub
            })}
          </span>
          {offer.savingsPercent ? (
            <span className="text-[#63ECE3]">
              {t("savings", { percent: offer.savingsPercent })}
            </span>
          ) : null}
        </div>
      ) : monthlyNote ? (
        <span
          className={cx(
            "text-white/60 md:text-[0.72rem]",
            term === "lifetime"
              ? "text-[0.7rem] font-medium leading-relaxed tracking-[0.01em] normal-case"
              : "text-[0.68rem] font-medium uppercase tracking-[0.12em]"
          )}
        >
          {monthlyNote}
        </span>
      ) : null}
    </div>
  );
}
