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

type AdminAccessContextValue = {
  isAdmin: boolean;
  isLoading: boolean;
};

const AdminAccessContext = createContext<AdminAccessContextValue>({
  isAdmin: false,
  isLoading: true,
});

export function AdminAccessProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);
    });

    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      setUserId(error ? null : data.user?.id ?? null);
      setAuthReady(true);
    }).catch(() => {
      if (!active) return;
      setUserId(null);
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!authReady) return;

    if (!userId) {
      setIsAdmin(false);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    void supabase
      .from("fude_analytics_admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        setIsAdmin(!error && Boolean(data));
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setIsAdmin(false);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, supabase, userId]);

  const value = useMemo(
    () => ({ isAdmin, isLoading }),
    [isAdmin, isLoading]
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
