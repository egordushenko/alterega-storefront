"use client";

import { useEffect, useRef, type RefObject } from "react";

import {
  getIntroTubesBootProfile,
  type IntroTubesQuality
} from "../../../lib/introTubesRuntime";
import createIntroTubes from "../../../lib/three/tubes/createIntroTubes";

type TubesCursorFrame = {
  elapsed: number;
  delta: number;
};

type IntroTubesCursorApp = {
  dispose?: () => void;
  three?: {
    minPixelRatio?: number;
    maxPixelRatio?: number;
    resize?: () => void;
    onBeforeRender?: (frame: TubesCursorFrame) => void;
    targetFrameRate?: number;
    size?: {
      width?: number;
      wWidth?: number;
      wHeight?: number;
      height?: number;
    };
  };
  tubes?: {
    target?: {
      x: number;
      y: number;
    };
    options?: {
      lerp?: number;
      noise?: number;
      lights?: {
        intensity?: number;
      };
    };
    setLightsIntensity?: (intensity: number) => void;
  };
};

type IntroTubesCursorRuntime = IntroTubesCursorApp & {
  tubes?: NonNullable<IntroTubesCursorApp["tubes"]> & {
    update?: (frame: TubesCursorFrame) => void;
  };
};

type TubesOrbitMetrics = {
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
};

type IntroTubesFieldProps = {
  sectionRef: RefObject<HTMLElement | null>;
  commandShellRef: RefObject<HTMLDivElement | null>;
  pointerInsideRef: RefObject<boolean>;
  isIdle: boolean;
};

export default function IntroTubesField({
  sectionRef,
  commandShellRef,
  pointerInsideRef,
  isIdle
}: IntroTubesFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitMetricsRef = useRef<TubesOrbitMetrics>({
    centerX: 0,
    centerY: 0,
    radiusX: 0,
    radiusY: 0
  });
  const qualityRef = useRef<IntroTubesQuality | null>(null);

  useEffect(() => {
    let disposed = false;
    let app: IntroTubesCursorRuntime | null = null;
    let upgradeTimer: number | null = null;

    const init = async () => {
      try {
        if (disposed || !canvasRef.current) {
          return;
        }

        const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const lowPower = coarsePointer || reduceMotion;
        const runtimeProfile = getIntroTubesBootProfile({
          coarsePointer,
          reduceMotion
        });

        app = createIntroTubes(canvasRef.current, {
          // Bloom on top of an animated full-screen canvas is the biggest GPU multiplier here.
          bloom: false,
          sleepRadiusX: 300,
          sleepRadiusY: 37.5,
          tubes: {
            colors: ["#501620", "#7A2433", "#63ECE3"],
            count: lowPower ? 4 : 5,
            minTubularSegments: lowPower ? 12 : 16,
            maxTubularSegments: lowPower ? 24 : 32,
            minRadius: 0.0072,
            maxRadius: lowPower ? 0.039 : 0.052,
            noise: lowPower ? 0.01 : 0.014,
            lerp: 0.72,
            material: {
              metalness: 0.82,
              roughness: 0.42,
              envMapIntensity: 0.92,
              emissive: "#7c3240",
              emissiveIntensity: 0.48
            },
            lights: {
              intensity: lowPower ? 132 : 182,
              colors: ["#63ECE3", "#F2F2F2", "#7A2433", "#501620"]
            }
          }
        }) as IntroTubesCursorRuntime;

        if (!app?.three) {
          return;
        }

        const applyQuality = (quality: IntroTubesQuality) => {
          qualityRef.current = quality;
          if (app?.three) {
            app.three.minPixelRatio = quality.minPixelRatio;
            app.three.maxPixelRatio = quality.maxPixelRatio;
            app.three.resize?.();
          }
          if (app?.tubes?.options) {
            app.tubes.options.lerp = quality.idleLerp;
            app.tubes.options.noise = quality.noise;
            app.tubes.options.lights = {
              ...app.tubes.options.lights,
              intensity: quality.lightIntensity
            };
          }
          app?.tubes?.setLightsIntensity?.(quality.lightIntensity);
        };

        const updateOrbitMetrics = () => {
          const sectionNode = sectionRef.current;
          const commandShellNode = commandShellRef.current;
          if (!sectionNode || !commandShellNode || !app?.three?.size) {
            return;
          }

          const sectionRect = sectionNode.getBoundingClientRect();
          const shellRect = commandShellNode.getBoundingClientRect();
          const worldPerPixelX =
            app.three.size.wWidth && app.three.size.width
              ? app.three.size.wWidth / app.three.size.width
              : 0;
          const worldPerPixelY =
            app.three.size.wHeight && app.three.size.height
              ? app.three.size.wHeight / app.three.size.height
              : 0;

          const sectionCenterX = sectionRect.left + sectionRect.width / 2;
          const sectionCenterY = sectionRect.top + sectionRect.height / 2;
          const shellCenterX = shellRect.left + shellRect.width / 2;
          const shellCenterY = shellRect.top + shellRect.height / 2;

          orbitMetricsRef.current = {
            centerX: (shellCenterX - sectionCenterX) * worldPerPixelX,
            centerY: (sectionCenterY - shellCenterY) * worldPerPixelY,
            radiusX: shellRect.width * 0.6 * worldPerPixelX,
            radiusY: shellRect.height * 0.72 * worldPerPixelY
          };
        };

        applyQuality(runtimeProfile.bootstrap);
        updateOrbitMetrics();
        upgradeTimer = window.setTimeout(() => {
          if (!disposed) {
            applyQuality(runtimeProfile.steady);
          }
        }, runtimeProfile.upgradeDelayMs);

        const sectionNode = sectionRef.current;
        const commandShellNode = commandShellRef.current;
        let resizeObserver: ResizeObserver | null = null;

        if (typeof ResizeObserver !== "undefined" && sectionNode && commandShellNode) {
          resizeObserver = new ResizeObserver(updateOrbitMetrics);
          resizeObserver.observe(sectionNode);
          resizeObserver.observe(commandShellNode);
        }

        const handleWindowResize = () => updateOrbitMetrics();
        window.addEventListener("resize", handleWindowResize);
        const originalDispose = app.dispose?.bind(app);

        const baseOnBeforeRender = app.three.onBeforeRender ?? (() => { });
        app.three.onBeforeRender = (frame: TubesCursorFrame) => {
          if (!app?.tubes) {
            return;
          }

          const activeQuality = qualityRef.current ?? runtimeProfile.steady;
          if (app.tubes.options) {
            app.tubes.options.noise = activeQuality.noise;
          }

          if (pointerInsideRef.current) {
            if (app.tubes.options) {
              app.tubes.options.lerp = activeQuality.hoverLerp;
            }
            if (app.three) {
              app.three.targetFrameRate = 60;
            }
            baseOnBeforeRender(frame);
            return;
          }

          const { centerX, centerY, radiusX, radiusY } = orbitMetricsRef.current;
          const orbitTime = frame.elapsed * 0.22;
          const twistTime = frame.elapsed * 0.16;
          const radiusPulse = 1 + 0.035 * Math.sin(frame.elapsed * 0.25);
          const chaosX = radiusX * 0.025 * Math.sin(frame.elapsed * 0.41 + 0.7);
          const chaosY = radiusY * 0.035 * Math.cos(frame.elapsed * 0.33 + 1.1);

          if (app.tubes.options) {
            app.tubes.options.lerp = activeQuality.idleLerp;
          }
          if (app.three) {
            app.three.targetFrameRate = 48;
          }

          if (app.tubes.target) {
            app.tubes.target.x =
              centerX +
              radiusX * radiusPulse * Math.cos(orbitTime) +
              radiusX * 0.08 * Math.cos(twistTime + Math.PI / 3) +
              chaosX;

            app.tubes.target.y =
              centerY +
              radiusY * Math.sin(orbitTime) +
              radiusY * 0.12 * Math.sin(twistTime) +
              chaosY;
          }

          app.tubes.update?.(frame);
        };

        app.dispose = () => {
          resizeObserver?.disconnect();
          window.removeEventListener("resize", handleWindowResize);
          originalDispose?.();
        };
      } catch (error) {
        console.error("Failed to initialize tubes cursor effect", error);
      }
    };

    void init();

    return () => {
      disposed = true;
      if (upgradeTimer) {
        window.clearTimeout(upgradeTimer);
      }
      app?.dispose?.();
    };
  }, [commandShellRef, pointerInsideRef, sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`intro-tubes absolute inset-0 h-full w-full pointer-events-none${isIdle ? " intro-tubes--idle" : ""}`}
    />
  );
}
