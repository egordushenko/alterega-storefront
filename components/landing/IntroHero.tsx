"use client";

import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";

import { routing, type AppLocale } from "../../i18n/routing";
import {
  getIntroHeroTitleDelays,
  INTRO_HERO_TITLE_LINES
} from "../../lib/introHeroTitle";
import { INTRO_HERO_LANGUAGES } from "../../lib/introHeroLanguages";
import { getLocalizedPath } from "../../lib/localeRouting";
import { reachMetrikaGoal } from "../../lib/metrika";
import { usePathname, useRouter } from "../../i18n/navigation";
import AnimatedTitleLine from "./intro/AnimatedTitleLine";
import LanguageSwitcher from "./intro/LanguageSwitcher";
import { useIntroHeroVisibility } from "./intro/useIntroHeroVisibility";
import { useIntroLanguageMenu } from "./intro/useIntroLanguageMenu";
import { useProductModal } from "../ui/ProductModalProvider";
import { FallingPattern } from "../ui/falling-pattern";

type IntroHeroProps = {
  className?: string;
};

export default function IntroHero({ className = "" }: IntroHeroProps) {
  const [titleDecoded, setTitleDecoded] = useState(false);
  const reduceMotion = useReducedMotion();
  const titleDoneRef = useRef(false);
  const currentLocale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { sectionRef, heroVisible, pageVisible } = useIntroHeroVisibility();
  const { switcherRef, languageMenuOpen, setLanguageMenuOpen } = useIntroLanguageMenu({
    currentLocale,
    pathname
  });
  const { openModal } = useProductModal();
  const introT = useTranslations("Home.Intro");
  const commonT = useTranslations("Common");
  const enabledLanguages = INTRO_HERO_LANGUAGES.filter((language) => language.enabled);
  const currentLanguage =
    enabledLanguages.find((language) => language.locale === currentLocale) ?? enabledLanguages[0];
  const currentLanguageName = commonT(`localeName.${currentLanguage.locale}`);

  const easingHeavy: [number, number, number, number] = [0.1, 0.7, 0.2, 1];
  const orchestratorVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduceMotion ? { duration: 0 } : { duration: 0.42, ease: easingHeavy }
    }
  };

  const switcherVariants = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduceMotion ? { duration: 0 } : { duration: 0.84, ease: easingHeavy }
    }
  };

  useEffect(() => {
    titleDoneRef.current = false;
    if (reduceMotion) {
      setTitleDecoded(true);
    }
  }, [reduceMotion]);

  const postTitleContainerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const liquidCharVariants = {
    hidden: {
      opacity: 0,
      y: 10,
      scale: 1.1,
      filter: "blur(10px)"
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: reduceMotion ? { duration: 0 } : { duration: 0.8, ease: "easeOut" as const }
    }
  };

  const liquidLineVariants = {
    hidden: {},
    visible: {
      transition: reduceMotion ? { duration: 0 } : { staggerChildren: 0.04 }
    }
  };

  const [mobileTitleLine1, mobileTitleLine2, mobileTitleLine3] = INTRO_HERO_TITLE_LINES.mobile;
  const [desktopTitleLine1, desktopTitleLine2] = INTRO_HERO_TITLE_LINES.desktop;
  const { mobileLine2Delay, mobileLine3Delay, desktopLine2Delay } =
    getIntroHeroTitleDelays(Boolean(reduceMotion));

  const liquidMobileLine2Variants = {
    hidden: {},
    visible: {
      transition: reduceMotion
        ? { duration: 0 }
        : { staggerChildren: 0.04, delayChildren: mobileLine2Delay }
    }
  };

  const liquidMobileLine3Variants = {
    hidden: {},
    visible: {
      transition: reduceMotion
        ? { duration: 0 }
        : { staggerChildren: 0.04, delayChildren: mobileLine3Delay }
    }
  };

  const liquidDesktopLine2Variants = {
    hidden: {},
    visible: {
      transition: reduceMotion
        ? { duration: 0 }
        : { staggerChildren: 0.04, delayChildren: desktopLine2Delay }
    }
  };

  const showHeroContent = heroVisible && pageVisible;

  const handleTitleAnimationComplete = () => {
    if (titleDoneRef.current) {
      return;
    }

    titleDoneRef.current = true;
    setTitleDecoded(true);
  };

  const trackGoal = (goalId: Parameters<typeof reachMetrikaGoal>[0]) => () => {
    reachMetrikaGoal(goalId);
  };

  return (
    <section
      ref={sectionRef}
      className={`relative isolate flex h-full w-full items-center justify-center overflow-hidden ${className}`}
    >
      <FallingPattern
        className="absolute inset-0 h-full w-full"
        color="rgba(99, 236, 227, 0.76)"
        backgroundColor="rgb(7 8 9)"
        duration={180}
        blurIntensity="0.72em"
        density={1}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_50%_34%,rgba(99,236,227,0.16)_0%,rgba(56,169,161,0.11)_18%,rgba(56,169,161,0.06)_34%,rgba(8,10,12,0)_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(circle_at_50%_64%,rgba(99,236,227,0.09)_0%,rgba(56,169,161,0.05)_16%,rgba(56,169,161,0.02)_28%,rgba(8,10,12,0)_42%)] opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.018)_0%,rgba(255,255,255,0.008)_16%,transparent_40%)]"
      />

      <div className="absolute inset-0 z-10 grid place-items-center px-4 text-center sm:px-6">
        <div className="intro-command-shell w-full max-w-[1040px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-4rem] z-[-1] rounded-[3rem] bg-[radial-gradient(circle_at_50%_34%,rgba(99,236,227,0.16)_0%,rgba(56,169,161,0.1)_16%,rgba(56,169,161,0.045)_30%,transparent_56%)] blur-[30px]"
          />
          <div className="intro-command-backglow" aria-hidden="true" />
          <m.div
            className="intro-command-deck w-full rounded-2xl border border-white/12 px-4 py-8 sm:px-12 sm:py-10"
            variants={orchestratorVariants}
            initial="hidden"
            animate="visible"
          >
            <LanguageSwitcher
              switcherRef={switcherRef}
              languageMenuOpen={languageMenuOpen}
              currentLanguageName={currentLanguageName}
              currentLanguage={currentLanguage}
              enabledLanguages={enabledLanguages}
              currentLocale={currentLocale}
              commonT={commonT}
              variants={switcherVariants}
              onToggle={() => setLanguageMenuOpen((current) => !current)}
              onSelectLocale={(locale) => {
                const nextPath = getLocalizedPath(locale, pathname);

                setLanguageMenuOpen(false);

                if (locale === routing.defaultLocale) {
                  window.location.assign(nextPath);
                  return;
                }

                router.replace(pathname, { locale: locale as AppLocale });
              }}
            />
            <m.div
              className="mx-auto mb-5 flex w-full max-w-[820px] items-center justify-center text-[0.58rem] font-mono font-semibold uppercase tracking-[0.42em] text-white/46"
              variants={itemVariants}
            >
              <span>{commonT("footer.brand")}</span>
            </m.div>

            <m.div
              className="relative mx-auto mb-6 inline-flex items-center justify-center"
              variants={{ hidden: {}, visible: {} }}
            >
              <span aria-hidden className="intro-title-halo" />
              <h1 className="intro-command-title mx-auto max-w-[920px] font-mono text-[clamp(1.95rem,12vw,3.15rem)] font-semibold uppercase leading-[0.92] tracking-[0.075em] text-white/94 sm:tracking-[0.085em] md:text-[3.6rem] md:tracking-[0.095em] lg:text-[4rem]">
                <AnimatedTitleLine
                  text={mobileTitleLine1}
                  className="block md:hidden"
                  lineVariants={liquidLineVariants}
                  charVariants={liquidCharVariants}
                />
                <AnimatedTitleLine
                  text={mobileTitleLine2}
                  className="block md:hidden"
                  lineVariants={liquidMobileLine2Variants}
                  charVariants={liquidCharVariants}
                />
                <AnimatedTitleLine
                  text={mobileTitleLine3}
                  className="block md:hidden"
                  lineVariants={liquidMobileLine3Variants}
                  charVariants={liquidCharVariants}
                  onLastCharacterAnimationComplete={handleTitleAnimationComplete}
                />
                <AnimatedTitleLine
                  text={desktopTitleLine1}
                  className="hidden md:block"
                  lineVariants={liquidLineVariants}
                  charVariants={liquidCharVariants}
                  preserveSpaces
                />
                <AnimatedTitleLine
                  text={desktopTitleLine2}
                  className="hidden md:block"
                  lineVariants={liquidDesktopLine2Variants}
                  charVariants={liquidCharVariants}
                  onLastCharacterAnimationComplete={handleTitleAnimationComplete}
                />
              </h1>
            </m.div>

            <m.div
              className="contents"
              variants={postTitleContainerVariants}
              initial="hidden"
              animate={showHeroContent && titleDecoded ? "visible" : "hidden"}
            >
              <m.p
                className="intro-command-copy mx-auto mb-5 max-w-[720px] text-sm text-[#E0E0E0] sm:text-base"
                variants={itemVariants}
              >
                {introT("copy")}
              </m.p>

              <m.div
                className="flex flex-wrap items-center justify-center gap-3"
                variants={itemVariants}
              >
                <a
                  href="#catalog"
                  onClick={trackGoal("intro_catalog_open_click")}
                  className="flex w-full max-w-[17.85rem] items-center justify-center rounded-[12px] border-t border-t-white/18 border-r border-r-white/10 border-b border-b-black/60 border-l border-l-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.012)_36%,rgba(8,10,12,0.18)_100%)] px-[1rem] py-[0.72rem] text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-6px_12px_rgba(0,0,0,0.14)] transition duration-200 md:hover:-translate-y-[1px] md:hover:border-t-[#63ECE3]/24 md:hover:border-r-[#63ECE3]/10 md:hover:border-l-[#63ECE3]/10 md:hover:bg-[linear-gradient(180deg,rgba(99,236,227,0.075),rgba(255,255,255,0.018)_34%,rgba(8,10,12,0.16)_100%)] md:hover:text-white/86 motion-reduce:transition-none motion-reduce:transform-none"
                >
                  <span className="text-[0.82rem] leading-none font-mono font-semibold uppercase tracking-[0.14em] text-white/84">
                    {introT("openCatalog")}
                  </span>
                </a>
              </m.div>

              <m.a
                href="#scripts"
                onClick={trackGoal("intro_aegacut_flagship_click")}
                className="intro-flagship-router mx-auto mt-5"
                variants={itemVariants}
              >
                <span className="intro-flagship-router-surface">
                  <span className="intro-flagship-router-label">{introT("flagshipLabel")}</span>
                  <span className="intro-flagship-router-title">AEGACUT</span>
                  <span className="intro-flagship-router-copy">
                    {introT("flagshipCopy")}
                    <br />
                    {introT("flagshipDescription")}
                  </span>
                  <span className="intro-flagship-router-cta">
                    {introT("flagshipCta")}
                  </span>
                </span>
              </m.a>

              <m.div
                className="mx-auto mt-5 flex w-full max-w-[780px] flex-wrap items-stretch justify-center gap-2.5"
                variants={itemVariants}
              >
                <a
                  href={`${getLocalizedPath(currentLocale, "/")}?openModal=aegasync`}
                  onClick={(event) => {
                    event.preventDefault();
                    reachMetrikaGoal("intro_aegasync_click");
                    openModal("aegasync");
                  }}
                  className="intro-secondary-card relative min-w-[12.5rem] flex-1 rounded-[14px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(255,255,255,0.015))] px-4 py-[0.82rem] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-200 md:hover:-translate-y-[1px] md:hover:border-[#63ECE3]/28 md:hover:bg-[linear-gradient(180deg,rgba(99,236,227,0.1),rgba(255,255,255,0.02))] motion-reduce:transition-none motion-reduce:transform-none"
                >
                  <span className="intro-secondary-card-label block pr-28 text-[0.58rem] font-mono uppercase tracking-[0.32em] text-white/46">
                    Pr / Ae Utility
                  </span>
                  <span className="intro-secondary-release-badge--sync absolute right-4 top-[0.82rem] rounded-full border border-[#63ECE3]/45 bg-[#38A9A1]/18 px-2.5 py-0.5 text-[0.5rem] font-mono font-bold uppercase tracking-[0.18em] text-[#8EF1EB] shadow-[0_0_14px_rgba(99,236,227,0.14),inset_0_1px_0_rgba(255,255,255,0.08)]">
                    {introT("openBeta")}
                  </span>
                  <span className="intro-secondary-card-title mt-[0.42rem] block text-[0.88rem] font-semibold uppercase tracking-[0.11em] text-white/92">
                    AEGA Sync
                  </span>
                  <span className="intro-secondary-card-copy mt-[0.24rem] block text-[0.74rem] leading-relaxed text-white/62">
                    {introT("aegaSyncCopy")}
                  </span>
                </a>
                <a
                  href={`${getLocalizedPath(currentLocale, "/")}?openModal=aegapanel`}
                  onClick={(event) => {
                    event.preventDefault();
                    reachMetrikaGoal("intro_panel_click");
                    openModal("panel");
                  }}
                  className="intro-secondary-card relative min-w-[12.5rem] flex-1 rounded-[14px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(255,255,255,0.015))] px-4 py-[0.82rem] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-200 md:hover:-translate-y-[1px] md:hover:border-[#9C7CFF]/30 md:hover:bg-[linear-gradient(180deg,rgba(156,124,255,0.105),rgba(255,255,255,0.02))] motion-reduce:transition-none motion-reduce:transform-none"
                >
                  <span className="intro-secondary-card-label block pr-28 text-[0.58rem] font-mono uppercase tracking-[0.32em] text-white/46">
                    AE Utility
                  </span>
                  <span className="intro-secondary-release-badge--panel absolute right-4 top-[0.82rem] rounded-full border border-[#AA84FF]/45 bg-[#8060D8]/18 px-2.5 py-0.5 text-[0.5rem] font-mono font-bold uppercase tracking-[0.18em] text-[#D8CCFF] shadow-[0_0_14px_rgba(170,132,255,0.14),inset_0_1px_0_rgba(255,255,255,0.08)]">
                    {introT("newRelease")}
                  </span>
                  <span className="intro-secondary-card-title mt-[0.42rem] block text-[0.88rem] font-semibold uppercase tracking-[0.11em] text-white/92">
                    AEGA Panel
                  </span>
                  <span className="intro-secondary-card-copy mt-[0.24rem] block text-[0.74rem] leading-relaxed text-white/62">
                    {introT("aegaPanelCopy")}
                  </span>
                </a>
              </m.div>

              <m.div className="intro-router-utility mt-5" variants={itemVariants}>
                <a
                  href="#how-it-works"
                  onClick={trackGoal("intro_aegacut_how_it_works_click")}
                  className="intro-router-utility-link"
                >
                  {introT("utilityHowItWorks")}
                </a>
                <a
                  href="#reviews"
                  onClick={trackGoal("intro_reviews_click")}
                  className="intro-router-utility-link"
                >
                  {introT("utilityReviews")}
                </a>
                <a
                  href="#catalog-presets"
                  className="intro-router-utility-link"
                >
                  {introT("utilityPacks")}
                </a>
                <a
                  href="#catalog-sfx"
                  onClick={trackGoal("intro_sfx_click")}
                  className="intro-router-utility-link"
                >
                  {introT("utilitySfx")}
                </a>
                <a
                  href="https://t.me/alteregaedit"
                  target="_blank"
                  rel="noreferrer"
                  onClick={trackGoal("intro_telegram_channel_click")}
                  className="intro-router-utility-link"
                >
                  {introT("utilityTelegram")}
                </a>
              </m.div>
            </m.div>
          </m.div>
        </div>
      </div>
    </section>
  );
}

