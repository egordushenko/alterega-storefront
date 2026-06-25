import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "en", "de"],
  defaultLocale: "ru",
  localeDetection: false,
  localePrefix: {
    mode: "as-needed"
  }
});

export type AppLocale = (typeof routing.locales)[number];
