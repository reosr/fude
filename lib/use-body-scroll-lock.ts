"use client";

import { useEffect } from "react";

// Kunci scroll halaman selama modal terbuka. Dihitung per-pemakai supaya
// modal yang bertumpuk tidak saling membuka kunci lebih cepat.
let lockCount = 0;
type Saved = {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyWidth: string;
  bodyPaddingRight: string;
  scrollY: number;
};
let saved: Saved | null = null;

export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof document === "undefined") return;

    const html = document.documentElement;
    const body = document.body;

    if (lockCount === 0) {
      const scrollY = window.scrollY;
      const scrollbar = window.innerWidth - html.clientWidth;
      saved = {
        htmlOverflow: html.style.overflow,
        bodyOverflow: body.style.overflow,
        bodyPosition: body.style.position,
        bodyTop: body.style.top,
        bodyWidth: body.style.width,
        bodyPaddingRight: body.style.paddingRight,
        scrollY,
      };
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      body.style.position = "fixed";
      body.style.top = `-${scrollY}px`;
      body.style.width = "100%";
      if (scrollbar > 0) {
        const current = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
        body.style.paddingRight = `${current + scrollbar}px`;
      }
    }
    lockCount += 1;

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0 && saved) {
        const prev = saved;
        saved = null;
        html.style.overflow = prev.htmlOverflow;
        body.style.overflow = prev.bodyOverflow;
        body.style.position = prev.bodyPosition;
        body.style.top = prev.bodyTop;
        body.style.width = prev.bodyWidth;
        body.style.paddingRight = prev.bodyPaddingRight;
        window.scrollTo(0, prev.scrollY);
      }
    };
  }, [active]);
}
