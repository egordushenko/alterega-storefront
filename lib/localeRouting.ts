import { hasLocale } from "next-intl";

import { routing, type AppLocale } from "../i18n/routing";

export function resolveAppLocale(locale: string | null | undefined): AppLocale {
  return hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
}

export function getLocalizedPath(locale: string | null | undefined, path: string) {
  const resolvedLocale = resolveAppLocale(locale);
  return resolvedLocale === routing.defaultLocale ? path : `/${resolvedLocale}${path}`;
}

export function resolveLocaleFromUrl(
  sourceUrl: string | null | undefined
): AppLocale {
  if (!sourceUrl) {
    return routing.defaultLocale;
  }

  try {
    const url = new URL(sourceUrl);
    const pathnameLocale = url.pathname.split("/")[1];
    return resolveAppLocale(pathnameLocale);
  } catch {
    return routing.defaultLocale;
  }
}
