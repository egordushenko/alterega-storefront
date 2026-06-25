"use client";

import { useEffect, type RefObject } from "react";

type UseModalA11yParams = {
  isOpen: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLDivElement | null>;
  closeButtonRef: RefObject<HTMLElement | null>;
  openerRef: RefObject<HTMLElement | null>;
  enabled?: boolean;
};

function getFocusableElements(root: HTMLDivElement) {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      "a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex=\"-1\"])"
    )
  ).filter((element) => {
    const style = window.getComputedStyle(element);
    return style.display !== "none" && style.visibility !== "hidden";
  });
}

export default function useModalA11y({
  isOpen,
  onClose,
  panelRef,
  closeButtonRef,
  openerRef,
  enabled = true
}: UseModalA11yParams) {
  useEffect(() => {
    if (!enabled || !isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
      if (event.key !== "Tab") {
        return;
      }
      if (!panelRef.current) {
        return;
      }

      const focusable = getFocusableElements(panelRef.current);
      if (!focusable.length) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeButtonRef, enabled, isOpen, onClose, openerRef, panelRef]);

  useEffect(() => {
    if (!enabled || isOpen) {
      return;
    }

    const opener = openerRef.current;
    if (!opener) {
      return;
    }

    window.setTimeout(() => {
      try {
        opener.focus();
      } catch {
        // noop
      }
    }, 0);
  }, [enabled, isOpen, openerRef]);
}
