"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AnalyticsEvent = "pageview" | "heartbeat" | "pause";

type TrackingIds = {
  visitorId: string;
  sessionId: string;
};

const VISITOR_STORAGE_KEY = "fude_analytics_visitor_id";
const SESSION_STORAGE_KEY = "fude_analytics_session_id";

function createId(): string {
  return window.crypto.randomUUID();
}

function readOrCreateId(storage: Storage, key: string): string {
  const existing = storage.getItem(key);
  if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)) {
    return existing;
  }

  const next = createId();
  storage.setItem(key, next);
  return next;
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const idsRef = useRef<TrackingIds | null>(null);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  useEffect(() => {
    if (!pathname) return;

    const isExcludedPath =
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/api" ||
      pathname.startsWith("/api/") ||
      pathname === "/auth" ||
      pathname.startsWith("/auth/");

    let active = true;
    let storageSessionId = "";

    try {
      if (!idsRef.current) {
        const visitorId = readOrCreateId(window.localStorage, VISITOR_STORAGE_KEY);
        storageSessionId = readOrCreateId(window.sessionStorage, SESSION_STORAGE_KEY);
        idsRef.current = { visitorId, sessionId: storageSessionId };
      }
    } catch {
      if (!idsRef.current) {
        try {
          idsRef.current = {
            visitorId: createId(),
            sessionId: createId(),
          };
        } catch {
          return;
        }
      }
    }

    if (!supabaseRef.current) {
      try {
        supabaseRef.current = createClient();
      } catch {
        return;
      }
    }

    const ids = idsRef.current;
    const supabase = supabaseRef.current;
    if (!ids || !supabase) return;
    let lastEventAt = Date.now();

    const send = async (event: AnalyticsEvent, path: string) => {
      if (!active) return;

      const { error } = await supabase.rpc("fude_track_analytics", {
        p_session_id: ids.sessionId,
        p_visitor_id: ids.visitorId,
        p_path: path,
        p_event: event,
      });

      if (error && process.env.NODE_ENV !== "production") {
        console.debug("Fude analytics belum tersimpan:", error.message);
      }
    };

    const sendHeartbeat = (event: "heartbeat" | "pause") => {
      const now = Date.now();
      if (event === "heartbeat" && document.visibilityState !== "visible") {
        return;
      }

      lastEventAt = now;
      void send(event, pathname);
    };

    // Re-check the current browser ID when auth becomes ready or changes.
    // The database removes this ID for admins and only updates a heartbeat
    // for ordinary signed-in visitors.
    let authRefreshTimer: number | undefined;
    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) return;

      window.clearTimeout(authRefreshTimer);
      authRefreshTimer = window.setTimeout(() => {
        void send("heartbeat", pathname);
      }, 0);
    });

    // The database excludes these routes. Sending one event on /admin lets
    // it also remove analytics previously recorded by this admin browser ID.
    void send("pageview", pathname);

    if (isExcludedPath) {
      return () => {
        active = false;
        window.clearTimeout(authRefreshTimer);
        authSubscription.unsubscribe();
      };
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastEventAt < 12000) return;
      sendHeartbeat("heartbeat");
    }, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        sendHeartbeat("pause");
      } else {
        lastEventAt = Date.now();
        void send("heartbeat", pathname);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.clearTimeout(authRefreshTimer);
      authSubscription.unsubscribe();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [pathname]);

  return null;
}
