"use client";

import { useEffect } from "react";

// Mendaftarkan service worker. Hanya aktif di production supaya tidak mengganggu `npm run dev`.
export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      // Service worker dari build production di origin yang sama bisa menyajikan
      // aset lama saat dev dan membuat halaman reload berulang. Bersihkan.
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((registration) => registration.unregister()))
        )
        .then(() => ("caches" in window ? caches.keys() : []))
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => {});
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => console.warn("Gagal mendaftarkan service worker:", error));
  }, []);

  return null;
}
