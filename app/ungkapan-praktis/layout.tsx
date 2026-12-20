import type { ReactNode } from "react";
import PracticalMaterialEnhancer from "@/components/PracticalMaterialEnhancer";
import "./ungkapan-praktis.css";

export default function UngkapanPraktisLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PracticalMaterialEnhancer />
      {children}
    </>
  );
}
