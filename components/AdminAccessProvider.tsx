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

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthState((current) => ({
        userId: session?.user?.id ?? null,
        ready: true,
        revision: current.revision + 1,
      }));
    });

    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;

      setAuthState((current) =>
        current.revision > 0
          ? current
          : {
              userId: error ? null : data.user?.id ?? null,
              ready: true,
              revision: 1,
            }
      );
    }).catch(() => {
      if (!active) return;

      setAuthState((current) =>
        current.revision > 0
          ? current
          : { userId: null, ready: true, revision: 1 }
      );
    });

    return () => {
      active = false;
      subscription.unsubscribe();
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

          setAdminCheck({
            userId,
            revision,
            isAdmin: !error && Boolean(data),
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

  const isAdmin = Boolean(checkMatchesCurrentUser && adminCheck?.isAdmin);
  const isLoading =
    !authState.ready || Boolean(authState.userId && !checkMatchesCurrentUser);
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
