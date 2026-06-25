export type AegacutAction = "buy" | "renew";
export type AegacutTerm = "m1" | "m3" | "m6" | "m12" | "lifetime";

export type AegacutPlanConfig = {
  term: AegacutTerm;
  title: string;
  shortLabel: string;
  priceRub: number;
  priceLabel: string;
  showcasePlan: "monthly" | "quarterly" | "semiannual" | "annual" | "lifetime";
  renewDays: number | null;
};

export const DEFAULT_AEGACUT_TERM: AegacutTerm = "m1";
export const AEGACUT_PRODUCT_CODE = "aegacut";

const PLAN_CONFIG: Record<AegacutTerm, AegacutPlanConfig> = {
  m1: {
    term: "m1",
    title: "1 месяц",
    shortLabel: "1 мес",
    priceRub: 490,
    priceLabel: "490 ₽ / месяц",
    showcasePlan: "monthly",
    renewDays: 30
  },
  m3: {
    term: "m3",
    title: "3 месяца",
    shortLabel: "3 мес",
    priceRub: 1290,
    priceLabel: "1290 ₽ / 3 месяца",
    showcasePlan: "quarterly",
    renewDays: 90
  },
  m6: {
    term: "m6",
    title: "6 месяцев",
    shortLabel: "6 мес",
    priceRub: 2190,
    priceLabel: "2190 ₽ / 6 месяцев",
    showcasePlan: "semiannual",
    renewDays: 180
  },
  m12: {
    term: "m12",
    title: "12 месяцев",
    shortLabel: "12 мес",
    priceRub: 3490,
    priceLabel: "3490 ₽ / 12 месяцев",
    showcasePlan: "annual",
    renewDays: 365
  },
  lifetime: {
    term: "lifetime",
    title: "Пожизненно",
    shortLabel: "Lifetime",
    priceRub: 9990,
    priceLabel: "9990 ₽ / навсегда",
    showcasePlan: "lifetime",
    renewDays: null
  }
};

const BUY_TERMS: AegacutTerm[] = ["m1", "m3", "m6", "m12", "lifetime"];
const RENEW_TERMS: AegacutTerm[] = ["m1", "m3", "m6", "m12"];

export function isAegacutAction(value: string | null | undefined): value is AegacutAction {
  return value === "buy" || value === "renew";
}

export function normalizeAegacutAction(value: string | null | undefined): AegacutAction {
  if (!value) {
    return "buy";
  }
  const normalized = String(value).trim().toLowerCase();
  return normalized === "renew" ? "renew" : "buy";
}

export function isAegacutTerm(value: string | null | undefined): value is AegacutTerm {
  return value === "m1" || value === "m3" || value === "m6" || value === "m12" || value === "lifetime";
}

export function getAegacutTermsForAction(action: AegacutAction): AegacutTerm[] {
  return action === "renew" ? RENEW_TERMS : BUY_TERMS;
}

export function isAegacutTermAllowed(action: AegacutAction, term: AegacutTerm): boolean {
  return getAegacutTermsForAction(action).includes(term);
}

export function resolveAegacutTerm(
  rawTerm: string | null | undefined,
  action: AegacutAction,
  fallback: AegacutTerm = DEFAULT_AEGACUT_TERM
): AegacutTerm {
  const normalized = rawTerm ? String(rawTerm).trim().toLowerCase() : null;
  if (normalized && isAegacutTerm(normalized) && isAegacutTermAllowed(action, normalized)) {
    return normalized;
  }
  if (isAegacutTermAllowed(action, fallback)) {
    return fallback;
  }
  return getAegacutTermsForAction(action)[0];
}

export function getAegacutPlan(term: AegacutTerm): AegacutPlanConfig {
  return PLAN_CONFIG[term];
}

export function getAegacutPriceRub(term: AegacutTerm): number {
  return getAegacutPlan(term).priceRub;
}

export function getAegacutRenewDays(term: AegacutTerm): number | null {
  return getAegacutPlan(term).renewDays;
}
