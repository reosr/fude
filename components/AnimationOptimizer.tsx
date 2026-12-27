"use client";

import { useEffect } from "react";
import { setPerfSlow } from "@/lib/perf-flag";

const ANIMATED_SELECTOR = [
  ".animate-orb-1",
  ".animate-orb-2",
  ".animate-orb-3",
  ".animate-float-breath",
  ".animate-float-breath-glow",
  ".fude-gacha-pulse",
  ".fude-flame-active",
  ".fude-flame-glow",
  ".ls-illus",
].join(", ");

export default function AnimationOptimizer() {
  useEffect(() => {
    const html = document.documentElement;
    const tracked = new Set<HTMLElement>();

    const setPaused = (element: HTMLElement, paused: boolean) => {
      // Ilustrasi punya banyak animasi di elemen anak; jeda lewat class di induknya.
      if (element.matches(".ls-illus")) {
        element.classList.toggle("is-anim-paused", paused);
        return;
      }
      element.style.animationPlayState = paused ? "paused" : "";
    };

    const registerElement = (element: HTMLElement) => {
      if (tracked.has(element)) return;
      tracked.add(element);
      observer.observe(element);
    };

    const registerTree = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(ANIMATED_SELECTOR)) {
        registerElement(root);
      }
      if (root instanceof HTMLElement || root instanceof Document) {
        root.querySelectorAll(ANIMATED_SELECTOR).forEach((node) => {
          if (node instanceof HTMLElement) registerElement(node);
        });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target instanceof HTMLElement) {
            setPaused(entry.target, !entry.isIntersecting);
          }
        }
      },
      { threshold: 0 }
    );

    registerTree(document);

    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLElement) registerTree(node);
        }
      }
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const handleVisibility = () => {
      const hidden = document.hidden;
      html.dataset.animPaused = hidden ? "true" : "false";
      tracked.forEach((element) => setPaused(element, hidden));
    };
    document.addEventListener("visibilitychange", handleVisibility);
    handleVisibility();

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      tracked.forEach((element) => {
        element.style.animationPlayState = "";
        element.classList.remove("is-anim-paused");
      });
      delete html.dataset.animPaused;
    };
  }, []);

  // Sampler FPS global: hanya mengukur 40 frame lalu jeda, supaya murah.
  // Kalau rata-rata frame > 24ms (di bawah ~42fps) selama 2 sampel, aktifkan mode hemat.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let stopped = false;
    let raf = 0;
    let timer = 0;
    let slow = false;
    let bad = 0;
    let good = 0;

    const sample = () => {
      if (stopped || document.hidden) return;
      let frames = 0;
      let last = 0;
      let sum = 0;

      const tick = (now: number) => {
        if (stopped || document.hidden) return;
        if (last > 0) {
          const dt = now - last;
          if (dt > 0 && dt < 100) {
            sum += dt;
            frames++;
          }
        }
        last = now;
        if (frames < 40) {
          raf = requestAnimationFrame(tick);
          return;
        }
        const avg = sum / frames;
        if (avg > 24) {
          bad++;
          good = 0;
        } else if (avg < 19) {
          good++;
          bad = 0;
        }
        if (!slow && bad >= 2) {
          slow = true;
          setPerfSlow("fps", true);
        } else if (slow && good >= 3) {
          slow = false;
          setPerfSlow("fps", false);
        }
        timer = window.setTimeout(sample, 1200);
      };
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      } else {
        window.clearTimeout(timer);
        sample();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    sample();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      setPerfSlow("fps", false);
    };
  }, []);

  return null;
}