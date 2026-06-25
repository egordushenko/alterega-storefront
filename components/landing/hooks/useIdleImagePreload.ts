"use client";

import { useEffect } from "react";

export function useIdleImagePreload(sources: string[]) {
  useEffect(() => {
    if (typeof window === "undefined" || sources.length === 0) {
      return;
    }

    const preload = () => {
      sources.forEach((src) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().catch(() => undefined);
        }
      });
    };

    const ric = (window as any).requestIdleCallback as
      | undefined
      | ((callback: () => void, options?: { timeout: number }) => number);
    if (typeof ric === "function") {
      const id = ric(preload, { timeout: 1200 });
      return () => (window as any).cancelIdleCallback?.(id);
    }

    const timeout = window.setTimeout(preload, 120);
    return () => window.clearTimeout(timeout);
  }, [sources]);
}
