"use client";

import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import {
  getCachedProductModalContent,
  loadProductModalMap
} from "../../lib/productModalRegistry";
import { getProductModalOpenGoalId, reachMetrikaGoal } from "../../lib/metrika";
import type { ProductModalContent } from "./product-modal/types";

const loadProductModal = () => import("./ProductModal");
const productModalAliases: Record<string, string> = {
  aegapanel: "panel"
};

const ProductModal = dynamic(loadProductModal, {
  ssr: false,
  loading: () => null
});

type ProductModalContextValue = {
  openModal: (id: string) => void;
};

const ProductModalContext = createContext<ProductModalContextValue | null>(null);

export function ProductModalProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeContent, setActiveContent] = useState<ProductModalContent | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const openRequestRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const preload = () => {
      void loadProductModal().catch(() => undefined);
      void loadProductModalMap(locale).catch(() => undefined);
    };

    const ric = (window as typeof window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;

    if (typeof ric === "function") {
      const idleId = ric(preload, { timeout: 1200 });
      return () =>
        (window as typeof window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(
          idleId
        );
    }

    const timeoutId = window.setTimeout(preload, 180);
    return () => window.clearTimeout(timeoutId);
  }, [locale]);

  useEffect(() => {
    if (!activeId) {
      return;
    }

    const cachedContent = getCachedProductModalContent(activeId, locale);
    if (cachedContent) {
      setActiveContent(cachedContent);
      return;
    }

    void loadProductModalMap(locale)
      .then((modalMap) => setActiveContent(modalMap[activeId] ?? null))
      .catch(() => undefined);
  }, [activeId, locale]);

  const openModal = useCallback((id: string) => {
    const resolvedId = productModalAliases[id] ?? id;
    const requestId = openRequestRef.current + 1;
    openRequestRef.current = requestId;

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    const applyModalContent = (nextContent: ProductModalContent | null) => {
      if (openRequestRef.current !== requestId) {
        return;
      }
      if (!nextContent) {
        return;
      }

      setActiveId(resolvedId);
      setActiveContent(nextContent);
      setIsOpen(true);
      const modalOpenGoalId = getProductModalOpenGoalId(resolvedId);
      if (modalOpenGoalId) {
        reachMetrikaGoal(modalOpenGoalId);
      }
    };

    const cachedContent = getCachedProductModalContent(resolvedId, locale);
    if (cachedContent) {
      applyModalContent(cachedContent);
      return;
    }

    void loadProductModalMap(locale)
      .then((modalMap) => applyModalContent(modalMap[resolvedId] ?? null))
      .catch(() => undefined);
  }, [locale]);

  const closeModal = useCallback(() => {
    openRequestRef.current += 1;
    setIsOpen(false);
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setActiveId(null);
      setActiveContent(null);
      closeTimerRef.current = null;
    }, 650);
  }, []);

  const value = useMemo(() => ({ openModal }), [openModal]);

  return (
    <ProductModalContext.Provider value={value}>
      {children}
      {activeId && activeContent ? (
        <ProductModal
          open={isOpen}
          content={activeContent}
          onClose={closeModal}
          productId={activeId ?? undefined}
        />
      ) : null}
    </ProductModalContext.Provider>
  );
}

export function useProductModal() {
  const context = useContext(ProductModalContext);
  if (!context) {
    throw new Error("useProductModal must be used within ProductModalProvider");
  }
  return context;
}
