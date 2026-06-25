import { getLocale, getTranslations } from "next-intl/server";

import CatalogSection from "../components/landing/CatalogSection";
import HowItWorksSection from "../components/landing/HowItWorksSection";
import IntroHero from "../components/landing/IntroHero";
import ReviewsSection from "../components/landing/ReviewsSection";
import ScriptsShowcaseSection from "../components/landing/ScriptsShowcaseSection";
import { ProductModalProvider } from "../components/ui/ProductModalProvider";
import SiteChrome from "../components/ui/SiteChrome";
import { Link } from "../i18n/navigation";

const container = "mx-auto w-full max-w-[1240px] px-6 sm:px-10";

export default async function HomePage() {
  const locale = await getLocale();
  const footerT = await getTranslations({ locale, namespace: "Common.footer" });

  return (
    <ProductModalProvider>
      <SiteChrome />
      <main className="relative min-h-screen overflow-hidden bg-bg text-text">
        <section id="intro" className="relative h-[160vh]">
          <IntroHero className="sticky top-0 h-screen" />
        </section>

        <div className="relative z-10 -mt-[60vh] bg-gradient-to-b from-[#1a0b12] via-[#0c0f12] to-[#060708]">
          <div className="relative z-10">
            <ScriptsShowcaseSection />

            <div aria-hidden="true" className="pointer-events-none h-px w-full bg-white/10" />
            <HowItWorksSection />

            <ReviewsSection />

            <div aria-hidden="true" className="pointer-events-none h-px w-full bg-white/10" />
            <CatalogSection />

            <footer className="border-t border-white/10 bg-black/40 py-10 backdrop-blur">
              <div className={container}>
                  <div className="relative">
                  <div className="flex flex-wrap items-center justify-center gap-4 text-[0.55rem] uppercase tracking-[0.38em] text-white/55">
                    <span>{`\u00A9 2025 ${footerT("brand")} /`}</span>
                    <a
                      className="md:hover:text-teal2/90"
                      href="https://t.me/AlteregaBot"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {footerT("telegramBot")}
                    </a>
                    <a
                      className="md:hover:text-teal2/90"
                      href="https://t.me/alteregaedit"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {footerT("telegramChannel")}
                    </a>
                    <a
                      className="md:hover:text-teal2/90"
                      href="https://www.youtube.com/@alteregaedit"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {footerT("youtubeChannel")}
                    </a>
                  </div>
                  <span className="pointer-events-none absolute inset-x-0 -bottom-4 mx-auto h-px w-40 bg-white/10" />
                </div>
                <div className="mt-10 text-center text-[0.55rem] uppercase tracking-[0.36em] text-white/45">
                  <p>{footerT("seller")}</p>
                  <p className="mt-1">{footerT("inn")}</p>
                  <div className="mt-3 text-center sm:relative sm:h-5">
                    <Link
                      className="inline-block text-white/45 underline-offset-4 md:hover:text-white/65 md:hover:underline sm:absolute sm:right-[calc(50%+9rem)] sm:top-1/2 sm:-translate-y-1/2"
                      href="/offer"
                    >
                      {footerT("offer")}
                    </Link>
                    <Link
                      className="inline-block text-white/45 underline-offset-4 md:hover:text-white/65 md:hover:underline sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
                      href="/privacy"
                    >
                      {footerT("privacy")}
                    </Link>
                    <a
                      className="inline-block text-white/45 underline-offset-4 md:hover:text-white/65 md:hover:underline sm:absolute sm:left-[calc(50%+9rem)] sm:top-1/2 sm:-translate-y-1/2"
                      href="mailto:alterega@list.ru"
                    >
                      alterega@list.ru
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </main>
    </ProductModalProvider>
  );
}
