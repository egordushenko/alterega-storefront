export type AegapanelAction = "buy" | "topup";
export type AegapanelTerm = "p500" | "p1000" | "p1500" | "p2000" | "p2500" | "p3000";

export type AegapanelPlanConfig = {
  term: AegapanelTerm;
  title: string;
  shortLabel: string;
  priceRub: number;
  priceLabel: string;
  amountCents: number;
  accessDays: number | null;
  isLifetime: boolean;
};

export const AEGAPANEL_PRODUCT_CODE = "panel";
export const DEFAULT_AEGAPANEL_TERM: AegapanelTerm = "p500";
export const AEGAPANEL_LIFETIME_THRESHOLD_CENTS = 300000;

const PLAN_CONFIG: Record<AegapanelTerm, AegapanelPlanConfig> = {
  p500: {
    term: "p500",
    title: "14 дней",
    shortLabel: "14 дней",
    priceRub: 500,
    priceLabel: "500 ₽ / 14 дней",
    amountCents: 50000,
    accessDays: 14,
    isLifetime: false
  },
  p1000: {
    term: "p1000",
    title: "1 месяц",
    shortLabel: "1 мес",
    priceRub: 1000,
    priceLabel: "1000 ₽ / 1 месяц",
    amountCents: 100000,
    accessDays: 30,
    isLifetime: false
  },
  p1500: {
    term: "p1500",
    title: "45 дней",
    shortLabel: "45 дней",
    priceRub: 1500,
    priceLabel: "1500 ₽ / 45 дней",
    amountCents: 150000,
    accessDays: 45,
    isLifetime: false
  },
  p2000: {
    term: "p2000",
    title: "2 месяца",
    shortLabel: "2 мес",
    priceRub: 2000,
    priceLabel: "2000 ₽ / 2 месяца",
    amountCents: 200000,
    accessDays: 60,
    isLifetime: false
  },
  p2500: {
    term: "p2500",
    title: "75 дней",
    shortLabel: "75 дней",
    priceRub: 2500,
    priceLabel: "2500 ₽ / 75 дней",
    amountCents: 250000,
    accessDays: 75,
    isLifetime: false
  },
  p3000: {
    term: "p3000",
    title: "Навсегда",
    shortLabel: "Lifetime",
    priceRub: 3000,
    priceLabel: "3000 ₽ / навсегда",
    amountCents: AEGAPANEL_LIFETIME_THRESHOLD_CENTS,
    accessDays: null,
    isLifetime: true
  }
};

const TERMS = Object.keys(PLAN_CONFIG) as AegapanelTerm[];

export function normalizeAegapanelAction(value: string | null | undefined): AegapanelAction {
  return String(value ?? "").trim().toLowerCase() === "topup" ? "topup" : "buy";
}

export function isAegapanelTerm(value: string | null | undefined): value is AegapanelTerm {
  return TERMS.includes(String(value ?? "").trim().toLowerCase() as AegapanelTerm);
}

export function resolveAegapanelTerm(
  rawTerm: string | null | undefined,
  fallback: AegapanelTerm = DEFAULT_AEGAPANEL_TERM
): AegapanelTerm {
  const normalized = String(rawTerm ?? "").trim().toLowerCase();
  return isAegapanelTerm(normalized) ? normalized : fallback;
}

export function getAegapanelPlan(term: AegapanelTerm): AegapanelPlanConfig {
  return PLAN_CONFIG[term];
}

export function getAegapanelPriceRub(term: AegapanelTerm): number {
  return getAegapanelPlan(term).priceRub;
}

export function getAegapanelPlans(): AegapanelPlanConfig[] {
  return TERMS.map((term) => PLAN_CONFIG[term]);
}

