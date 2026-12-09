"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AnalyticsEvent = "pageview" | "heartbeat" | "pause";

type TrackingIds = {
  visitorId: string;
  sessionId: string;
};

type AcquisitionData = {
  sourceCategory: "direct" | "search" | "social" | "referral" | "campaign" | "unknown";
  sourceDetail: string | null;
  medium: string | null;
  campaign: string | null;
  referrerHost: string | null;
  deviceType: "mobile" | "tablet" | "desktop" | "unknown";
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

function cleanCampaignValue(value: string | null): string | null {
  if (!value) return null;
  const cleaned = value.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 80);
  return cleaned || null;
}

function getDeviceType(): AcquisitionData["deviceType"] {
  const userAgent = window.navigator.userAgent || "";
  const isAndroid = /android/i.test(userAgent);
  const isMobile = /mobi|iphone|ipod|android.*mobile|windows phone/i.test(userAgent);
  const isTablet =
    /ipad|tablet|playbook|silk/i.test(userAgent) ||
    (isAndroid && !isMobile) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);

  if (isTablet) return "tablet";
  if (isMobile) return "mobile";
  if (userAgent) return "desktop";
  return "unknown";
}

function getAcquisitionData(): AcquisitionData {
  const params = new URLSearchParams(window.location.search);
  const utmSource = cleanCampaignValue(params.get("utm_source"));
  const medium = cleanCampaignValue(params.get("utm_medium"));
  const campaign = cleanCampaignValue(params.get("utm_campaign"));

  let referrerHost: string | null = null;
  try {
    if (document.referrer) {
      const referrer = new URL(document.referrer);
      const currentHost = window.location.hostname.toLowerCase();
      const sourceHost = referrer.hostname.toLowerCase();

      if (
        sourceHost &&
        sourceHost !== currentHost &&
        !sourceHost.endsWith("." + currentHost) &&
        !currentHost.endsWith("." + sourceHost)
      ) {
        referrerHost = sourceHost.replace(/^www\./, "").slice(0, 120);
      }
    }
  } catch {
    referrerHost = null;
  }

  const deviceType = getDeviceType();

  if (utmSource) {
    return {
      sourceCategory: "campaign",
      sourceDetail: utmSource,
      medium,
      campaign,
      referrerHost,
      deviceType,
    };
  }

  if (!referrerHost) {
    return {
      sourceCategory: "direct",
      sourceDetail: null,
      medium: null,
      campaign: null,
      referrerHost: null,
      deviceType,
    };
  }

  const isSearch = /(^|\.)(google\.[a-z.]+|bing\.com|search\.yahoo\.com|yahoo\.[a-z.]+|duckduckgo\.com|baidu\.com|yandex\.[a-z.]+)$/.test(referrerHost);
  const isSocial = /(^|\.)(instagram\.com|tiktok\.com|facebook\.com|fb\.com|x\.com|twitter\.com|youtube\.com|youtu\.be|linkedin\.com|pinterest\.com|reddit\.com|threads\.net|whatsapp\.com)$/.test(referrerHost);

  return {
    sourceCategory: isSearch ? "search" : isSocial ? "social" : "referral",
    sourceDetail: referrerHost,
    medium: null,
    campaign: null,
    referrerHost,
    deviceType,
  };
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const idsRef = useRef<TrackingIds | null>(null);
  const acquisitionRef = useRef<AcquisitionData | null>(null);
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

    try {
      if (!idsRef.current) {
        const visitorId = readOrCreateId(window.localStorage, VISITOR_STORAGE_KEY);
        const sessionId = readOrCreateId(window.sessionStorage, SESSION_STORAGE_KEY);
        idsRef.current = { visitorId, sessionId };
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

    if (!acquisitionRef.current) {
      try {
        acquisitionRef.current = getAcquisitionData();
      } catch {
        acquisitionRef.current = {
          sourceCategory: "unknown",
          sourceDetail: null,
          medium: null,
          campaign: null,
          referrerHost: null,
          deviceType: "unknown",
        };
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
    const acquisition = acquisitionRef.current;
    const supabase = supabaseRef.current;
    if (!ids || !acquisition || !supabase) return;
    let lastEventAt = Date.now();
    let authReady = false;

    const send = async (event: AnalyticsEvent, path: string) => {
      if (!active || !authReady) return;

      const { error } = await supabase.rpc("fude_track_analytics_v2", {
        p_session_id: ids.sessionId,
        p_visitor_id: ids.visitorId,
        p_path: path,
        p_event: event,
        p_source_category: acquisition.sourceCategory,
        p_source_detail: acquisition.sourceDetail,
        p_medium: acquisition.medium,
        p_campaign: acquisition.campaign,
        p_referrer_host: acquisition.referrerHost,
        p_device_type: acquisition.deviceType,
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

    // Wait until Supabase restores the persisted session before the first
    // pageview. This prevents an admin's first request from being sent as anon.
    void supabase.auth.getSession().then(({ error }) => {
      if (!active || error) {
        if (error && process.env.NODE_ENV !== "production") {
          console.debug("Fude analytics menunggu sesi autentikasi:", error.message);
        }
        return;
      }

      authReady = true;
      // The database excludes admins on every route and removes this browser ID.
      void send("pageview", pathname);
    }).catch((reason: unknown) => {
      if (process.env.NODE_ENV !== "production") {
        console.debug(
          "Fude analytics tidak mencatat kunjungan karena sesi belum bisa dipastikan:",
          reason instanceof Error ? reason.message : "unknown error"
        );
      }
    });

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
