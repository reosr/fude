"use client";

import { useEffect } from "react";

// Mendaftarkan service worker. Hanya aktif di production supaya tidak mengganggu `npm run dev`.
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => console.warn("Gagal mendaftarkan service worker:", error));
  }, []);

  return null;
}
