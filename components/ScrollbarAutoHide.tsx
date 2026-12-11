"use client";

import { useEffect } from "react";

const SCROLLBAR_IDLE_DELAY = 900;
const MIN_THUMB_HEIGHT = 22;

type ScrollMetrics = {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
  top: number;
  left: number;
};

export default function ScrollbarAutoHide() {
  useEffect(() => {
    // Use a custom overlay thumb instead of styling the native scrollbar.
    // This prevents Vivaldi/Windows from painting a persistent native track.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const thumbs = new Map<HTMLElement, HTMLDivElement>();
    const timers = new Map<HTMLElement, number>();

    const getScroller = (event: Event): HTMLElement => {
      const target = event.target;

      if (
        target === document ||
        target === document.documentElement ||
        target === document.body ||
        target === window
      ) {
        return document.documentElement;
      }

      if (target instanceof HTMLElement) {
        let current: HTMLElement | null = target;

        while (current && current !== document.body) {
          const style = window.getComputedStyle(current);
          const canScroll =
            current.scrollHeight > current.clientHeight + 1 &&
            /(auto|scroll|overlay)/.test(style.overflowY);

          if (canScroll) return current;
          current = current.parentElement;
        }
      }

      return document.documentElement;
    };

    const getMetrics = (scroller: HTMLElement): ScrollMetrics | null => {
      const isDocumentScroller = scroller === document.documentElement;

      const scrollHeight = isDocumentScroller
        ? Math.max(
            document.documentElement.scrollHeight,
            document.body?.scrollHeight ?? 0
          )
        : scroller.scrollHeight;

      const clientHeight = isDocumentScroller
        ? window.innerHeight
        : scroller.clientHeight;

      const scrollTop = isDocumentScroller
        ? window.scrollY || document.documentElement.scrollTop
        : scroller.scrollTop;

      if (clientHeight <= 0 || scrollHeight <= clientHeight + 1) {
        return null;
      }

      const thumbHeight = Math.min(
        clientHeight,
        Math.max(
          MIN_THUMB_HEIGHT,
          Math.round((clientHeight * clientHeight) / scrollHeight)
        )
      );
      const scrollRange = scrollHeight - clientHeight;
      const thumbRange = clientHeight - thumbHeight;
      const thumbTop =
        (Math.max(0, Math.min(scrollTop, scrollRange)) / scrollRange) *
        thumbRange;

      if (isDocumentScroller) {
        return {
          scrollTop,
          scrollHeight,
          clientHeight,
          top: thumbTop,
          left: Math.max(0, window.innerWidth - 6),
        };
      }

      const rect = scroller.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
        return null;
      }

      return {
        scrollTop,
        scrollHeight,
        clientHeight,
        top: rect.top + thumbTop,
        left: Math.max(0, rect.right - 6),
      };
    };

    const ensureThumb = (scroller: HTMLElement) => {
      let thumb = thumbs.get(scroller);

      if (!thumb) {
        thumb = document.createElement("div");
        thumb.className = "fude-custom-scrollbar-thumb";
        thumb.setAttribute("aria-hidden", "true");
        document.body.appendChild(thumb);
        thumbs.set(scroller, thumb);
      }

      return thumb;
    };

    const hideThumb = (scroller: HTMLElement) => {
      const thumb = thumbs.get(scroller);
      if (thumb) thumb.classList.remove("is-visible");

      const timer = timers.get(scroller);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timers.delete(scroller);
      }
    };

    const showScrollbar = (event: Event) => {
      const scroller = getScroller(event);
      const metrics = getMetrics(scroller);

      if (!metrics) {
        hideThumb(scroller);
        return;
      }

      const thumb = ensureThumb(scroller);
      const thumbHeight = Math.min(
        metrics.clientHeight,
        Math.max(
          MIN_THUMB_HEIGHT,
          Math.round(
            (metrics.clientHeight * metrics.clientHeight) /
              metrics.scrollHeight
          )
        )
      );

      thumb.style.left = `${metrics.left}px`;
      thumb.style.top = `${metrics.top}px`;
      thumb.style.height = `${thumbHeight}px`;
      thumb.classList.add("is-visible");

      const previousTimer = timers.get(scroller);
      if (previousTimer !== undefined) window.clearTimeout(previousTimer);

      const timer = window.setTimeout(() => {
        thumb.classList.remove("is-visible");
        timers.delete(scroller);
      }, SCROLLBAR_IDLE_DELAY);

      timers.set(scroller, timer);
    };

    document.addEventListener("scroll", showScrollbar, {
      capture: true,
      passive: true,
    });
    window.addEventListener("scroll", showScrollbar, { passive: true });

    return () => {
      document.removeEventListener("scroll", showScrollbar, true);
      window.removeEventListener("scroll", showScrollbar);

      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      for (const thumb of thumbs.values()) {
        thumb.remove();
      }

      timers.clear();
      thumbs.clear();
    };
  }, []);

  return null;
}
