"use client";

import { useEffect, useState } from "react";

const CAN_HOVER_QUERY = "(hover: hover) and (pointer: fine)";

export default function useCanHover() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const media = window.matchMedia(CAN_HOVER_QUERY);
    const update = () => setCanHover(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return canHover;
}
