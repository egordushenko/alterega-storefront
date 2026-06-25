"use client";

import { useEffect, useState } from "react";

type SupportFabProps = {
  onClick?: () => void;
};

export default function SupportFab({ onClick }: SupportFabProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.7;
      setVisible(window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={"\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u043a\u0443"}
      className={`fixed bottom-6 right-6 z-40 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-t border-x border-b border-t-white/24 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,48,0.86),rgba(13,15,16,0.9))] text-teal2/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_44px_rgba(0,0,0,0.6)] backdrop-blur transition duration-200 md:h-12 md:w-12 md:hover:-translate-y-[1px] md:hover:border-x-[#63ECE3]/40 md:hover:text-white md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_20px_rgba(56,169,161,0.18),0_22px_52px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/25 motion-reduce:transition-none motion-reduce:transform-none ${
        visible
          ? "pointer-events-auto opacity-100 translate-y-0"
          : "pointer-events-none opacity-0 translate-y-2"
      }`}
      onClick={onClick ?? (() => console.log("Support opened"))}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-soft-light bg-[image:var(--noise-image)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-1 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.5),transparent)] opacity-55"
      />
      <span className="text-[0.95rem] font-mono font-semibold uppercase tracking-[0.18em]">
        ?
      </span>
    </button>
  );
}
