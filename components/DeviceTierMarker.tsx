"use client";

import { useEffect } from "react";
import { getDeviceProfile } from "@/lib/device-tier";

type BatteryLike = EventTarget & {
  level: number;
  charging: boolean;
};

/**
 * Menandai <html> dengan tier perangkat (low / mid / high) supaya CSS global
 * bisa mematikan animasi berat di perangkat lemah tanpa mengorbankan desktop/HP kuat.
 * Juga mendeteksi mode hemat baterai untuk menurunkan FPS aura (resolusi tetap).
 */
export default function DeviceTierMarker() {
  useEffect(() => {
    const root = document.documentElement;
    const profile = getDeviceProfile();
    root.dataset.fudeTier = profile.tier;
    root.dataset.fudeMobile = profile.mobile ? "true" : "false";

    let disposed = false;
    let battery: BatteryLike | null = null;
    const applyBattery = () => {
      const saver = !!battery && !battery.charging && battery.level <= 0.2;
      root.dataset.fudeBattery = saver ? "saver" : "normal";
    };
    applyBattery();

    const nav = navigator as Navigator & {
      getBattery?: () => Promise<BatteryLike>;
    };
    let promise: Promise<BatteryLike> | null = null;
    try {
      promise = nav.getBattery ? nav.getBattery() : null;
    } catch {
      promise = null;
    }
    promise
      ?.then((manager) => {
        if (disposed) return;
        battery = manager;
        applyBattery();
        manager.addEventListener("levelchange", applyBattery);
        manager.addEventListener("chargingchange", applyBattery);
      })
      .catch(() => {
        // Browser tidak mengizinkan info baterai: abaikan.
      });

    return () => {
      disposed = true;
      if (battery) {
        battery.removeEventListener("levelchange", applyBattery);
        battery.removeEventListener("chargingchange", applyBattery);
      }
      delete root.dataset.fudeBattery;
    };
  }, []);

  return null;
}
