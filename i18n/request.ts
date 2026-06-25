import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing } from "./routing";

async function loadMessages(locale: string) {
  if (locale === "en") {
    const [common, home, modals] = await Promise.all([
      import("../messages/en/common.json"),
      import("../messages/en/home.json"),
      import("../messages/en/modals.json")
    ]);

    return {
      ...common.default,
      ...home.default,
      ...modals.default
    };
  }

  if (locale === "de") {
    const [common, home, modals] = await Promise.all([
      import("../messages/de/common.json"),
      import("../messages/de/home.json"),
      import("../messages/de/modals.json")
    ]);

    return {
      ...common.default,
      ...home.default,
      ...modals.default
    };
  }

  const [common, home, modals] = await Promise.all([
    import("../messages/ru/common.json"),
    import("../messages/ru/home.json"),
    import("../messages/ru/modals.json")
  ]);

  return {
    ...common.default,
    ...home.default,
    ...modals.default
  };
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: await loadMessages(locale)
  };
});
