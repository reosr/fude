"use client";

import { useEffect } from "react";

function findAnchor(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null;
  const anchor = target.closest("a");
  return anchor instanceof HTMLAnchorElement ? anchor : null;
}

function restoreHref(anchor: HTMLAnchorElement) {
  const href = anchor.dataset.previewHref;
  if (href === undefined) return;
  anchor.setAttribute("href", href);
  delete anchor.dataset.previewHref;
  const prevInline = anchor.dataset.previewCursor;
  if (prevInline !== undefined) {
    if (prevInline) anchor.style.cursor = prevInline;
    else anchor.style.removeProperty("cursor");
    delete anchor.dataset.previewCursor;
  }
}

export default function HideLinkPreview() {
  useEffect(() => {
    const onOver = (e: MouseEvent) => {
      const anchor = findAnchor(e.target);
      if (!anchor || anchor.dataset.previewHref !== undefined) return;
      const related = findAnchor(e.relatedTarget);
      if (related === anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const cursorBefore = window.getComputedStyle(anchor).cursor;
      anchor.dataset.previewHref = href;
      anchor.dataset.previewCursor = anchor.style.cursor;
      anchor.removeAttribute("href");
      if (window.getComputedStyle(anchor).cursor !== cursorBefore) {
        anchor.style.cursor = cursorBefore;
      }
    };

    const onOut = (e: MouseEvent) => {
      const anchor = findAnchor(e.target);
      if (!anchor || anchor.dataset.previewHref === undefined) return;
      const related = findAnchor(e.relatedTarget);
      if (related === anchor) return;
      restoreHref(anchor);
    };

    const onDown = (e: MouseEvent) => {
      const anchor = findAnchor(e.target);
      if (anchor) restoreHref(anchor);
    };

    const onDragStart = (e: DragEvent) => {
      if (findAnchor(e.target)) e.preventDefault();
    };

    const onFocusIn = (e: FocusEvent) => {
      const anchor = findAnchor(e.target);
      if (anchor) restoreHref(anchor);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const anchor = findAnchor(document.activeElement);
      if (anchor) restoreHref(anchor);
    };

    const onClick = (e: MouseEvent) => {
      const anchor = findAnchor(e.target);
      if (anchor) restoreHref(anchor);
    };

    document.addEventListener("mouseover", onOver, true);
    document.addEventListener("mouseout", onOut, true);
    document.addEventListener("mousedown", onDown, true);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("dragstart", onDragStart, true);
    return () => {
      document.removeEventListener("mouseover", onOver, true);
      document.removeEventListener("mouseout", onOut, true);
      document.removeEventListener("mousedown", onDown, true);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("dragstart", onDragStart, true);
    };
  }, []);

  return null;
}
