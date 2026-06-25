"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import BackToTopButton from "./BackToTopButton";
import { useProductModal } from "./ProductModalProvider";
import SupportFab from "./SupportFab";

const loadSupportModal = () => import("./SupportModal");

const SupportModal = dynamic(loadSupportModal, {
  ssr: false,
  loading: () => null
});

function AutoOpenProductModal({ onOpenSupport }: { onOpenSupport: () => void }) {
  const { openModal } = useProductModal();
  const didOpenRef = useRef(false);

  useEffect(() => {
    if (didOpenRef.current) {
      return;
    }
    if (typeof window === "undefined") {
      return;
    }

    const searchParams = new URLSearchParams(window.location.search);
    const rawFromQuery = searchParams.get("openModal") || searchParams.get("modal");
    const hash = window.location.hash.replace(/^#/, "");
    const hashParams = hash.includes("=") ? new URLSearchParams(hash) : null;
    const rawFromHash = hashParams?.get("openModal") || hashParams?.get("modal");
    const rawValue = rawFromQuery || rawFromHash;
    const modalId = rawValue?.trim().toLowerCase();

    if (modalId === "support") {
      onOpenSupport();
      didOpenRef.current = true;
      return;
    }

    if (modalId) {
      openModal(modalId);
      didOpenRef.current = true;
    }
  }, [onOpenSupport, openModal]);

  return null;
}

export default function SiteChrome() {
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const preload = () => {
      void loadSupportModal().catch(() => undefined);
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
  }, []);

  const openSupport = () => {
    setIsSupportOpen(true);
  };

  return (
    <>
      <AutoOpenProductModal onOpenSupport={openSupport} />
      <SupportFab onClick={openSupport} />
      <BackToTopButton />
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </>
  );
}
