"use client";

import { useEffect } from "react";
import { getDeviceProfile } from "@/lib/device-tier";

/**
 * Menandai <html> dengan tier perangkat (low / mid / high) supaya CSS global
 * bisa mematikan animasi berat di perangkat lemah tanpa mengorbankan desktop/HP kuat.
 */
export default function DeviceTierMarker() {
  useEffect(() => {
    const root = document.documentElement;
    const profile = getDeviceProfile();
    root.dataset.fudeTier = profile.tier;
    root.dataset.fudeMobile = profile.mobile ? "true" : "false";
  }, []);

  return null;
}
