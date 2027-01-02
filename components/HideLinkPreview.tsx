"use client";

import { useEffect } from "react";

function findAnchor(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null;
  const anchor = target.closest("a");
  return anchor instanceof HTMLAnchorElement ? anchor : null;
}

type HiddenHref = {
  href: string;
  styleAttr: string | null;
};

const hiddenHrefs = new WeakMap<HTMLAnchorElement, HiddenHref>();

// Saat link di-hover, href dilepas supaya browser tidak menampilkan URL di
// status bar. React masih bisa membandingkan atribut anchor selama hidrasi
// (termasuk saat hidrasi diulang oleh Suspense), jadi getAttribute milik
// anchor dibungkus sementara agar React tetap melihat nilai server asli.
function hideHref(anchor: HTMLAnchorElement, href: string) {
  const nativeGetAttribute = Element.prototype.getAttribute;
  const styleAttr = anchor.getAttribute("style");
  const record: HiddenHref = { href, styleAttr };
  hiddenHrefs.set(anchor, record);

  Object.defineProperty(anchor, "getAttribute", {
    configurable: true,
    writable: true,
    value: function patchedGetAttribute(this: Element, name: string) {
      if (this === anchor) {
        const lower = String(name).toLowerCase();
        if (lower === "href") return href;
        if (lower === "style") return styleAttr ?? "";
      }
      return nativeGetAttribute.call(this, name);
    },
  });
}

function restoreHref(anchor: HTMLAnchorElement) {
  const record = hiddenHrefs.get(anchor);
  if (!record) return;
  hiddenHrefs.delete(anchor);
  anchor.setAttribute("href", record.href);
  Reflect.deleteProperty(anchor, "getAttribute");
  if (record.styleAttr === null) anchor.removeAttribute("style");
  else anchor.setAttribute("style", record.styleAttr);
}

export default function HideLinkPreview() {
  useEffect(() => {
    const onOver = (e: MouseEvent) => {
      const anchor = findAnchor(e.target);
      if (!anchor || hiddenHrefs.has(anchor)) return;
      const related = findAnchor(e.relatedTarget);
      if (related === anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const cursorBefore = window.getComputedStyle(anchor).cursor;
      hideHref(anchor, href);
      anchor.removeAttribute("href");
      if (window.getComputedStyle(anchor).cursor !== cursorBefore) {
        anchor.style.cursor = cursorBefore;
      }
    };

    const onOut = (e: MouseEvent) => {
      const anchor = findAnchor(e.target);
      if (!anchor || !hiddenHrefs.has(anchor)) return;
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
