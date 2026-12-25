"use client";

import { useEffect, useState } from "react";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { FUDE_SYNC_ACCOUNT_BOUND_EVENT } from "@/lib/supabase/account-guard";
import { isServerEconomyActive } from "@/lib/server-economy";

/**
 * Aturan tamu untuk jalur belajar: tamu hanya boleh mencoba pelajaran/bab
 * pertama, sisanya wajib login.
 *
 * Mengembalikan `null` selama status akun belum diketahui, `true` bila
 * pengguna adalah tamu yang wajib login untuk lanjut, dan `false` bila boleh
 * lanjut (sudah login atau admin).
 */
export function useGuestLoginRequired(): boolean | null {
  const { isAdmin, isLoading: adminLoading } = useAdminAccess();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => setSignedIn(isServerEconomyActive());
    sync();
    window.addEventListener(FUDE_SYNC_ACCOUNT_BOUND_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FUDE_SYNC_ACCOUNT_BOUND_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (adminLoading) return null;
  if (isAdmin) return false;
  if (signedIn === null) return null;
  return !signedIn;
}
