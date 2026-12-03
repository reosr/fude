"use client";

import { createContext, useContext, type ReactNode } from "react";

const IrodoriReadingModeContext = createContext(false);

export function IrodoriReadingProvider({ children }: { children: ReactNode }) {
  return (
    <IrodoriReadingModeContext.Provider value={false}>
      {children}
    </IrodoriReadingModeContext.Provider>
  );
}

export function useIrodoriReadingMode() {
  return useContext(IrodoriReadingModeContext);
}
