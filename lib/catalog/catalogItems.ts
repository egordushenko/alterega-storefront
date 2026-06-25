import { formatRoundedUsd } from "../priceDisplay";

export type FilterKey = "scripts" | "presets" | "projects";

export type CatalogItem = {
  id: string;
  title: string;
  category: FilterKey;
  image: string;
  thumbClassName?: string;
  compatBadge?: string;
  compatBadges?: string[];
  priceLabel: string;
  priceLabelEn?: string;
  priceLabelDe?: string;
  trialLabel?: string;
  trialLabelEn?: string;
  trialLabelDe?: string;
  highlightTag?: string;
};

export const catalogItems: CatalogItem[] = [
  {
    id: "panel",
    title: "AEGA Panel",
    category: "scripts",
    image: "/hero/icons/webp/alteregapanel.webp",
    thumbClassName: "product-thumb--alteregapanel",
    compatBadge: "Ae",
    priceLabel: "от 500 ₽",
    priceLabelEn: `from ${formatRoundedUsd(500)}`,
    priceLabelDe: `ab ${formatRoundedUsd(500)}`,
    trialLabel: "3 дня бесплатно",
    trialLabelEn: "3 days free",
    trialLabelDe: "3 Tage kostenlos",
    highlightTag: "NEW_PANEL"
  },
  {
    id: "aegacut",
    title: "AEGACut",
    category: "scripts",
    image: "/hero/icons/webp/aegacut.webp",
    compatBadge: "Pr",
    priceLabel: "от 490 ₽",
    priceLabelEn: `from ${formatRoundedUsd(490)}`,
    highlightTag: "HIT"
  },
  {
    id: "aegasync",
    title: "AEGA Sync",
    category: "scripts",
    image: "/hero/icons/webp/aegasync.webp",
    thumbClassName: "product-thumb--alteregapanel",
    compatBadges: ["Pr", "Ae"],
    priceLabel: "Бесплатно",
    priceLabelEn: "Free",
    priceLabelDe: "Kostenlos",
    trialLabel: "Открытая БЕТА",
    trialLabelEn: "Open beta",
    trialLabelDe: "Offene Beta",
    highlightTag: "NEW"
  },
  {
    id: "yt-pack",
    title: "Alterega YT Pack",
    category: "presets",
    image: "/hero/icons/webp/ytpack.webp",
    thumbClassName: "product-thumb--ytpack",
    compatBadge: "Ae",
    priceLabel: "199 ₽",
    priceLabelEn: formatRoundedUsd(199)
  },
  {
    id: "edit-pack",
    title: "Alterega EDIT Pack",
    category: "presets",
    image: "/hero/icons/webp/editpack.webp",
    thumbClassName: "product-thumb--editpack",
    compatBadge: "Ae",
    priceLabel: "199 ₽",
    priceLabelEn: formatRoundedUsd(199)
  },
  {
    id: "sfx-pack",
    title: "SFX Library",
    category: "presets",
    image: "/hero/icons/webp/sfxpack.webp",
    compatBadge: "WAV",
    priceLabel: "199 ₽",
    priceLabelEn: formatRoundedUsd(199)
  },
  {
    id: "warp-edit",
    title: "Warp Edit",
    category: "projects",
    image: "/hero/icons/webp/warp.webp",
    thumbClassName: "product-thumb--warp",
    compatBadge: "AEP",
    priceLabel: "Бесплатно",
    priceLabelEn: "Free",
    priceLabelDe: "Kostenlos"
  },
  {
    id: "kjhon-edit",
    title: "KJHON Edit",
    category: "projects",
    image: "/hero/icons/kjhon.webp",
    thumbClassName: "product-thumb--kjhon",
    compatBadge: "AEP",
    priceLabel: "Бесплатно",
    priceLabelEn: "Free",
    priceLabelDe: "Kostenlos"
  },
  {
    id: "morph-edit",
    title: "Morph Edit",
    category: "projects",
    image: "/hero/icons/morph.webp",
    thumbClassName: "product-thumb--morph",
    compatBadge: "AEP",
    priceLabel: "Бесплатно",
    priceLabelEn: "Free",
    priceLabelDe: "Kostenlos"
  }
];

export function resolveCatalogFilterFromHash(hash: string): FilterKey | null {
  const key = hash.replace("#", "").toLowerCase();
  if (
    key === "catalog-presets" ||
    key === "catalog-sfx" ||
    key === "presets" ||
    key === "sfx"
  ) {
    return "presets";
  }
  if (key === "catalog-projects" || key === "projects" || key === "bundles") {
    return "projects";
  }
  if (key === "catalog-scripts") {
    return "scripts";
  }
  return null;
}
