"use client";

import type { RefObject } from "react";
import { m, type Variants } from "framer-motion";

import type { AppLocale } from "../../../i18n/routing";

type IntroLanguage = {
  locale: string;
  code: string;
  enabled: boolean;
};

type CommonTranslator = (key: string, values?: Record<string, string | number>) => string;

type LanguageSwitcherProps = {
  switcherRef: RefObject<HTMLDivElement | null>;
  languageMenuOpen: boolean;
  currentLanguageName: string;
  currentLanguage: IntroLanguage;
  enabledLanguages: IntroLanguage[];
  currentLocale: string;
  commonT: CommonTranslator;
  variants: Variants;
  onToggle: () => void;
  onSelectLocale: (locale: AppLocale) => void;
};

export default function LanguageSwitcher({
  switcherRef,
  languageMenuOpen,
  currentLanguageName,
  currentLanguage,
  enabledLanguages,
  currentLocale,
  commonT,
  variants,
  onToggle,
  onSelectLocale
}: LanguageSwitcherProps) {
  return (
    <m.div className="intro-language-switcher-slot" ref={switcherRef} variants={variants}>
      <div className="intro-language-switcher">
        <button
          type="button"
          className="intro-language-switcher__trigger"
          aria-haspopup="menu"
          aria-expanded={languageMenuOpen}
          aria-label={commonT("currentLanguage", { language: currentLanguageName })}
          onClick={onToggle}
        >
          <span className="intro-language-switcher__rail" aria-hidden="true">
            <span className="intro-language-switcher__tab is-active">
              <span className="intro-language-switcher__code">{currentLanguage.code}</span>
            </span>
            <span
              className={`intro-language-switcher__tab intro-language-switcher__tab--chevron${
                languageMenuOpen ? " is-open" : ""
              }`}
            >
              <span className="intro-language-switcher__chevron">▼</span>
            </span>
          </span>
        </button>
      </div>
      <div
        role="menu"
        aria-label={commonT("availableLanguages")}
        aria-hidden={!languageMenuOpen}
        hidden={!languageMenuOpen}
        className={`intro-language-menu${languageMenuOpen ? " is-open" : ""}`}
      >
        {enabledLanguages
          .filter((language) => language.locale !== currentLocale)
          .map((language) => (
            <button
              key={language.code}
              type="button"
              role="menuitemradio"
              aria-checked={language.locale === currentLocale}
              className={`intro-language-menu__item${
                language.locale === currentLocale ? " is-active" : ""
              }`}
              disabled={!language.enabled}
              onClick={() => {
                if (!language.enabled) {
                  return;
                }

                onSelectLocale(language.locale as AppLocale);
              }}
            >
              <span className="intro-language-menu__code">{language.code}</span>
            </button>
          ))}
      </div>
    </m.div>
  );
}
