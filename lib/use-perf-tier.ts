"use client";

import { useEffect, useState } from "react";
import type { DeviceTier } from "./device-tier";

/**
 * Tier perangkat (low / mid / high) yang dipasang DeviceTierMarker (atau skrip bootstrap)
 * di <html data-fude-tier>. Render pertama memakai "high" agar cocok dengan SSR.
 */
export function usePerfTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>("high");
  useEffect(() => {
    const read = () => {
      const value = document.documentElement.dataset.fudeTier;
      setTier(value === "low" || value === "mid" ? value : "high");
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-fude-tier"] });
    return () => observer.disconnect();
  }, []);
  return tier;
}
