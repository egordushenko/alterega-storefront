export type IntroHeroLanguage = {
  code: string;
  label: string;
  locale: string;
  enabled: boolean;
};

export const INTRO_HERO_LANGUAGES: IntroHeroLanguage[] = [
  { code: "RU", label: "Russian", locale: "ru", enabled: true },
  { code: "EN", label: "English", locale: "en", enabled: true },
  { code: "DE", label: "German", locale: "de", enabled: true },
  { code: "FR", label: "French", locale: "fr", enabled: false },
  { code: "ES", label: "Spanish", locale: "es", enabled: false },
  { code: "PT", label: "Portuguese", locale: "pt", enabled: false },
  { code: "KZ", label: "Kazakh", locale: "kz", enabled: false }
];
