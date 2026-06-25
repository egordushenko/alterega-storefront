export const INTRO_TUBES_MOUNT_DELAY_MS = 100;
export const INTRO_TUBES_SOFT_START_MS = 500;

type IntroTubesBootFlags = {
  coarsePointer: boolean;
  reduceMotion: boolean;
};

type IntroTubesRenderFlags = {
  canHover: boolean;
  pageVisible: boolean;
  titleDecoded: boolean;
};

export type IntroTubesQuality = {
  minPixelRatio: number;
  maxPixelRatio: number;
  hoverLerp: number;
  idleLerp: number;
  noise: number;
  lightIntensity: number;
};

export type IntroTubesBootProfile = {
  bootstrap: IntroTubesQuality;
  steady: IntroTubesQuality;
  upgradeDelayMs: number;
};

export function shouldRenderIntroTubes({
  canHover,
  pageVisible,
  titleDecoded
}: IntroTubesRenderFlags) {
  return canHover && pageVisible && titleDecoded;
}

export function getIntroTubesMountDelayMs({
  reduceMotion
}: {
  reduceMotion: boolean;
}) {
  return reduceMotion ? 0 : INTRO_TUBES_MOUNT_DELAY_MS;
}

export function getIntroTubesBootProfile({
  coarsePointer,
  reduceMotion
}: IntroTubesBootFlags): IntroTubesBootProfile {
  const constrained = coarsePointer || reduceMotion;

  if (constrained) {
    return {
      bootstrap: {
        minPixelRatio: 0.72,
        maxPixelRatio: 0.72,
        hoverLerp: 0.62,
        idleLerp: 0.48,
        noise: 0.01,
        lightIntensity: 104
      },
      steady: {
        minPixelRatio: 0.78,
        maxPixelRatio: 0.78,
        hoverLerp: 0.72,
        idleLerp: 0.5,
        noise: 0.01,
        lightIntensity: 104
      },
      upgradeDelayMs: INTRO_TUBES_SOFT_START_MS
    };
  }

  return {
    bootstrap: {
      minPixelRatio: 0.66,
      maxPixelRatio: 0.66,
      hoverLerp: 0.58,
      idleLerp: 0.42,
      noise: 0.01,
      lightIntensity: 112
    },
    steady: {
      minPixelRatio: 0.82,
      maxPixelRatio: 0.82,
      hoverLerp: 0.72,
      idleLerp: 0.5,
      noise: 0.014,
      lightIntensity: 142
    },
    upgradeDelayMs: INTRO_TUBES_SOFT_START_MS
  };
}
