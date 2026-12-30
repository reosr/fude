"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getSharedProfilePhotoUrlSnapshot,
  isSharedProfilePhotoUrlLoaded,
  PROFILE_PHOTO_UPDATED_EVENT,
  refreshSharedProfilePhotoUrl,
  subscribeSharedProfilePhotoUrl,
} from "@/lib/profile-photo";

export function useProfilePhotoState(): { url: string | null; loaded: boolean } {
  const url = useSyncExternalStore(
    subscribeSharedProfilePhotoUrl,
    getSharedProfilePhotoUrlSnapshot,
    () => null
  );
  const loaded = useSyncExternalStore(
    subscribeSharedProfilePhotoUrl,
    isSharedProfilePhotoUrlLoaded,
    () => false
  );

  useEffect(() => {
    const refresh = () => {
      void refreshSharedProfilePhotoUrl();
    };
    refresh();
    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return { url, loaded };
}
