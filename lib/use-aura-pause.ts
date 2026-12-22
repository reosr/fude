"use client";

import { useEffect, useRef } from "react";

const MODAL_ATTR = "data-aura-modal";

/** Menandai bahwa pemilih bingkai (modal) sedang terbuka. */
export function setAuraModalOpen(open: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.toggleAttribute(MODAL_ATTR, open);
}

/**
 * Menjeda animasi CSS/SVG bingkai saat berada di luar layar atau saat tertutup
 * modal pemilih bingkai. Canvas WebGL membaca class `.rf-paused` yang sama.
 * Tampilan saat terlihat tidak berubah sama sekali.
 */
export function useAuraPause<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let offscreen = false;
    const apply = () => {
      const modalOpen = document.documentElement.hasAttribute(MODAL_ATTR);
      // Pratinjau di dalam modal tetap hidup; bingkai di belakangnya dijeda.
      const insideModal = !!el.closest(".fsx");
      const paused = offscreen || (modalOpen && !insideModal);
      el.classList.toggle("rf-paused", paused);
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          offscreen = !entry.isIntersecting;
          apply();
        },
        { rootMargin: "120px" }
      );
      io.observe(el);
    }

    const mo = new MutationObserver(apply);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [MODAL_ATTR],
    });
    apply();

    return () => {
      io?.disconnect();
      mo.disconnect();
      el.classList.remove("rf-paused");
    };
  }, []);

  return ref;
}
