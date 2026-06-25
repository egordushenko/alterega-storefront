"use client";

import { useEffect, useState } from "react";

import {
  type FilterKey,
  resolveCatalogFilterFromHash
} from "../../../lib/catalog/catalogItems";

export function useCatalogFilterSync() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("scripts");
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    const applyHash = () => {
      if (typeof window === "undefined") {
        return;
      }
      const resolved = resolveCatalogFilterFromHash(window.location.hash);
      if (resolved) {
        setActiveFilter(resolved);
      }
    };

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    setFlashKey((prev) => prev + 1);
  }, [activeFilter]);

  return {
    activeFilter,
    flashKey,
    setActiveFilter
  };
}
