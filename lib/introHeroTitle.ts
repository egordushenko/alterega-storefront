export const INTRO_HERO_TITLE_LINES = {
  mobile: ["DIGITAL", "EDITING", "ARMORY"],
  desktop: ["DIGITAL EDITING", "ARMORY"]
} as const;

export function getIntroHeroTitleDelays(reduceMotion: boolean) {
  if (reduceMotion) {
    return {
      mobileLine2Delay: 0,
      mobileLine3Delay: 0,
      desktopLine2Delay: 0
    };
  }

  const [mobileLine1, mobileLine2] = INTRO_HERO_TITLE_LINES.mobile;
  const [desktopLine1] = INTRO_HERO_TITLE_LINES.desktop;
  const mobileTitleLine1Letters = mobileLine1.length;
  const mobileTitleLine2Letters = mobileLine2.length;
  const desktopTitleLine1Letters = desktopLine1.replace(/ /g, "").length;

  return {
    mobileLine2Delay: mobileTitleLine1Letters * 0.04 + 0.08,
    mobileLine3Delay: (mobileTitleLine1Letters + mobileTitleLine2Letters) * 0.04 + 0.16,
    desktopLine2Delay: desktopTitleLine1Letters * 0.04 + 0.08
  };
}
