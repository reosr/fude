"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { FUDE_AUTH_CHANGED_EVENT } from "@/lib/supabase/auth-events";

type AdminAccessContextValue = {
  isAdmin: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
};

type AuthState = {
  userId: string | null;
  ready: boolean;
  revision: number;
};

type AdminCheck = {
  userId: string;
  revision: number;
  isAdmin: boolean;
};

const ADMIN_CACHE_KEY = "fude_admin_access_v1";

type CachedAdminAccess = {
  userId: string;
  isAdmin: boolean;
};

function readCachedAdminAccess(): CachedAdminAccess | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedAdminAccess>;
    if (
      typeof parsed.userId !== "string" ||
      typeof parsed.isAdmin !== "boolean"
    ) {
      return null;
    }
    return { userId: parsed.userId, isAdmin: parsed.isAdmin };
  } catch {
    return null;
  }
}

function writeCachedAdminAccess(entry: CachedAdminAccess): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ADMIN_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Cache hanya optimasi tampilan; kegagalan penyimpanan tidak fatal.
  }
}

const AdminAccessContext = createContext<AdminAccessContextValue>({
  isAdmin: false,
  isLoading: true,
  isAuthenticated: false,
});

export function AdminAccessProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [authState, setAuthState] = useState<AuthState>({
    userId: null,
    ready: false,
    revision: 0,
  });
  const [adminCheck, setAdminCheck] = useState<AdminCheck | null>(null);
  const [cachedAdmin, setCachedAdmin] = useState<CachedAdminAccess | null>(null);

  useEffect(() => {
    let active = true;

    const applyUserId = (userId: string | null) => {
      if (!active) return;
      const cache = readCachedAdminAccess();
      setCachedAdmin((current) => {
        if (!cache || cache.userId !== userId) return null;
        if (
          current &&
          current.userId === cache.userId &&
          current.isAdmin === cache.isAdmin
        ) {
          return current;
        }
        return cache;
      });
      setAuthState((current) => {
        if (current.ready && current.userId === userId) return current;
        return {
          userId,
          ready: true,
          revision: current.revision + 1,
        };
      });
    };

    const resync = async () => {
      try {
        // Baca sesi lokal dulu agar UI tidak menunggu round-trip auth;
        // pengecekan admin di bawah tetap memakai query ber-RLS ke server.
        const { data } = await supabase.auth.getSession();
        applyUserId(data.session?.user?.id ?? null);
      } catch {
        if (!active) return;
        setAuthState((current) =>
          current.ready ? current : { userId: null, ready: true, revision: 1 }
        );
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUserId(session?.user?.id ?? null);
    });

    void resync();

    // Login lewat popup mengubah cookie sesi tanpa memicu event Supabase
    // di halaman utama; cek ulang saat login selesai atau jendela aktif lagi.
    const handleAuthChanged = () => {
      void resync();
    };
    const handleFocus = () => {
      void resync();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void resync();
    };

    window.addEventListener(FUDE_AUTH_CHANGED_EVENT, handleAuthChanged);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener(FUDE_AUTH_CHANGED_EVENT, handleAuthChanged);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [supabase]);

  useEffect(() => {
    const { userId, ready, revision } = authState;
    if (!ready || !userId) return;

    let active = true;

    void supabase
      .from("fude_analytics_admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
      .then(
        ({ data, error }) => {
          if (!active) return;

          const isAdmin = !error && Boolean(data);
          if (!error) writeCachedAdminAccess({ userId, isAdmin });

          setAdminCheck({
            userId,
            revision,
            isAdmin,
          });
        },
        () => {
          if (!active) return;

          setAdminCheck({
            userId,
            revision,
            isAdmin: false,
          });
        }
      );

    return () => {
      active = false;
    };
  }, [authState, supabase]);

  const checkMatchesCurrentUser =
    authState.userId !== null &&
    adminCheck?.userId === authState.userId &&
    adminCheck.revision === authState.revision;

  const cachedCheckMatches =
    authState.userId !== null && cachedAdmin?.userId === authState.userId;

  const isAdmin = checkMatchesCurrentUser
    ? Boolean(adminCheck?.isAdmin)
    : Boolean(cachedCheckMatches && cachedAdmin?.isAdmin);
  const isLoading =
    !authState.ready ||
    Boolean(
      authState.userId &&
      !checkMatchesCurrentUser &&
      !cachedCheckMatches
    );
  const isAuthenticated = authState.ready && authState.userId !== null;

  const value = useMemo(
    () => ({ isAdmin, isLoading, isAuthenticated }),
    [isAdmin, isLoading, isAuthenticated]
  );

  return (
    <AdminAccessContext.Provider value={value}>
      {children}
    </AdminAccessContext.Provider>
  );
}

export function useAdminAccess(): AdminAccessContextValue {
  return useContext(AdminAccessContext);
}
