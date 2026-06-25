"use client";

import { useEffect, useState } from "react";

export default function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (!window.location.hash) {
      return;
    }

    const nextUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", nextUrl);
  };

  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.6;
      setVisible(window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      className={`fixed bottom-20 right-6 z-40 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-t border-x border-b border-t-white/24 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,48,0.85),rgba(13,15,16,0.9))] text-teal2/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_40px_rgba(0,0,0,0.55)] backdrop-blur transition duration-200 md:h-12 md:w-12 md:hover:-translate-y-[1px] md:hover:border-x-[#63ECE3]/35 md:hover:text-white md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_18px_rgba(56,169,161,0.18),0_22px_46px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/25 motion-reduce:transition-none motion-reduce:transform-none ${
        visible
          ? "pointer-events-auto opacity-100 translate-y-0"
          : "pointer-events-none opacity-0 translate-y-2"
      }`}
      onClick={handleBackToTop}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-soft-light bg-[image:var(--noise-image)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-1 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.5),transparent)] opacity-55"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V6" />
        <path d="M7 10.5l5-5 5 5" />
      </svg>
    </button>
  );
}
