"use client";

import KosakataBackdrop from "@/components/KosakataBackdrop";

export default function ThemeBackdrop() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <KosakataBackdrop />
    </div>
  );
}