import type { ProductModalContent, ProductModalMap } from "../components/ui/product-modal/types";
import baseProductModals from "../data/productModals.json";
import deModalMessages from "../messages/de/modals.json";
import enModalMessages from "../messages/en/modals.json";
import ruModalMessages from "../messages/ru/modals.json";

type SupportedModalLocale = "ru" | "en" | "de";

type ProductModalOverrides = Partial<
  Pick<
    ProductModalContent,
    | "title"
    | "subtitle"
    | "trialNote"
    | "platformNote"
    | "description"
    | "sections"
    | "purchaseOptions"
    | "trialDownloadLabel"
    | "trialDownloadUrl"
    | "trialDownloadNote"
    | "proofNote"
    | "price"
    | "cta"
    | "ctaUrl"
    | "purchaseFootnote"
    | "ctaSecondary"
    | "ctaSecondaryUrl"
    | "downloadLabel"
    | "downloadUrl"
    | "downloadOptions"
  >
>;

type ProductModalMessageBundle = {
  Modals?: {
    Products?: Record<string, ProductModalOverrides>;
  };
};

const productModalMessageBundles: Record<SupportedModalLocale, ProductModalMessageBundle> = {
  ru: ruModalMessages as ProductModalMessageBundle,
  en: enModalMessages as ProductModalMessageBundle,
  de: deModalMessages as ProductModalMessageBundle
};

const baseModalMap = baseProductModals as ProductModalMap;
const productModalMapCache = new Map<SupportedModalLocale, ProductModalMap>();
const productModalMapPromise = new Map<SupportedModalLocale, Promise<ProductModalMap>>();

function resolveModalLocale(locale: string): SupportedModalLocale {
  return locale === "en" || locale === "de" ? locale : "ru";
}

function buildProductModalMap(locale: SupportedModalLocale): ProductModalMap {
  const overrides = productModalMessageBundles[locale].Modals?.Products ?? {};

  return Object.fromEntries(
    Object.entries(baseModalMap).map(([id, content]) => [
      id,
      {
        ...content,
        ...(overrides[id] ?? {})
      }
    ])
  );
}

export function getCachedProductModalContent(id: string, locale: string): ProductModalContent | null {
  const resolvedLocale = resolveModalLocale(locale);
  return productModalMapCache.get(resolvedLocale)?.[id] ?? null;
}

export async function loadProductModalMap(locale: string): Promise<ProductModalMap> {
  const resolvedLocale = resolveModalLocale(locale);
  const cachedModalMap = productModalMapCache.get(resolvedLocale);
  if (cachedModalMap) {
    return cachedModalMap;
  }

  const existingPromise = productModalMapPromise.get(resolvedLocale);
  if (existingPromise) {
    return existingPromise;
  }

  const nextPromise = Promise.resolve(buildProductModalMap(resolvedLocale)).then((modalMap) => {
    productModalMapCache.set(resolvedLocale, modalMap);
    return modalMap;
  });

  productModalMapPromise.set(resolvedLocale, nextPromise);
  return nextPromise;
}
