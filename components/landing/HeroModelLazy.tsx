"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { preloadFrogModel } from "../../lib/three/preloadFrogModel";

const HeroModel = dynamic(() => import("./HeroModel"), {
  ssr: false,
  loading: () => null
});

type HeroModelLazyProps = {
  className?: string;
  modelClassName?: string;
};

function scheduleIdle(task: () => void) {
  if (typeof window === "undefined") {
    return;
  }

  // Prefer idle time to avoid competing with first paint/hydration.
  const ric = window.requestIdleCallback as
    | ((cb: () => void, opts?: { timeout: number }) => number)
    | undefined;

  if (ric) {
    ric(task, { timeout: 900 });
    return;
  }

  window.setTimeout(task, 250);
}

export default function HeroModelLazy({
  className = "",
  modelClassName = ""
}: HeroModelLazyProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) {
      return;
    }

    // Load slightly before the user reaches the section.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "420px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoad) {
      return;
    }

    scheduleIdle(() => {
      // Best-effort prefetch. If this fails, the model still loads on mount.
      preloadFrogModel().catch(() => {});
    });
  }, [shouldLoad]);

  return (
    <div ref={hostRef} className={className}>
      {shouldLoad ? <HeroModel className={modelClassName} /> : null}
    </div>
  );
}

