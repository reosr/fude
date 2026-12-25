"use client";

import { useEffect } from "react";

const ANIMATED_SELECTOR = [
  ".animate-orb-1",
  ".animate-orb-2",
  ".animate-orb-3",
  ".animate-float-breath",
  ".fude-gacha-pulse",
  ".fude-flame-active",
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

  return null;
}