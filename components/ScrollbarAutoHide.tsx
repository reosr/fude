"use client";

import { useEffect } from "react";

const SCROLLBAR_IDLE_DELAY = 900;

export default function ScrollbarAutoHide() {
  useEffect(() => {
    const timers = new Map<HTMLElement, number>();

    const showScrollbar = (event: Event) => {
      const eventTarget = event.target;
      let scroller: HTMLElement;

      if (
        eventTarget === document ||
        eventTarget === document.documentElement ||
        eventTarget === document.body ||
        eventTarget === window
      ) {
        scroller = document.documentElement;
      } else if (eventTarget instanceof HTMLElement) {
        scroller = eventTarget;
      } else {
        scroller = document.documentElement;
      }

      scroller.classList.add("fude-scroll-active");

      const previousTimer = timers.get(scroller);
      if (previousTimer !== undefined) window.clearTimeout(previousTimer);

      const timer = window.setTimeout(() => {
        scroller.classList.remove("fude-scroll-active");
        timers.delete(scroller);
      }, SCROLLBAR_IDLE_DELAY);

      timers.set(scroller, timer);
    };

    // Capture scroll events from nested containers as well as the page itself.
    document.addEventListener("scroll", showScrollbar, {
      capture: true,
      passive: true,
    });
    window.addEventListener("scroll", showScrollbar, { passive: true });

    return () => {
      document.removeEventListener("scroll", showScrollbar, true);
      window.removeEventListener("scroll", showScrollbar);

      for (const [element, timer] of timers) {
        window.clearTimeout(timer);
        element.classList.remove("fude-scroll-active");
      }
      timers.clear();
    };
  }, []);

  return null;
}
