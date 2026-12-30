"use client";

import { createContext, useContext } from "react";

// Pengali resolusi kanvas aura khusus pratinjau modal. Default 1 = ukuran normal.
const AuraPreviewScaleContext = createContext(1);

export const AuraPreviewScaleProvider = AuraPreviewScaleContext.Provider;

export function useAuraPreviewScale(): number {
  return useContext(AuraPreviewScaleContext);
}
