"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AnalyticsEvent = "pageview" | "heartbeat" | "pause";

type TrackingIds = {
  visitorId: string;
  sessionId: string;
  visitorIdStorage: "local_storage" | "memory_fallback";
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

function readOrCreateDailySessionId(storage: Storage, key: string): string {
  const dateKey = `${key}_jakarta_date`;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const existing = storage.getItem(key);
  const existingDate = storage.getItem(dateKey);
  if (
    existing &&
    existingDate === today &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)
  ) {
    return existing;
  }

  const next = createId();
  storage.setItem(key, next);
  storage.setItem(dateKey, today);
  return next;
}

function createTrackingIds(): TrackingIds {
  let visitorId: string;
  let visitorIdStorage: TrackingIds["visitorIdStorage"];

  // Keep visitor identity separate from tab/session identity. If localStorage
  // is blocked, mark the fallback so short-lived IDs can be diagnosed.
  try {
    visitorId = readOrCreateId(window.localStorage, VISITOR_STORAGE_KEY);
    visitorIdStorage = "local_storage";
  } catch {
    visitorId = createId();
    visitorIdStorage = "memory_fallback";
  }

  let sessionId: string;
  try {
    // Rotate tab sessions at Jakarta midnight so daily learning events can be
    // counted again on the next calendar day without changing visitor identity.
    sessionId = readOrCreateDailySessionId(window.sessionStorage, SESSION_STORAGE_KEY);
  } catch {
    sessionId = createId();
  }

  return { visitorId, sessionId, visitorIdStorage };
}

function getTrackingEnvironment(): "development" | "production" {
  const hostname = window.location.hostname.toLowerCase();
  const isPrivateIpv4 =
    /^10(?:\.\d{1,3}){3}$/.test(hostname) ||
    /^192\.168(?:\.\d{1,3}){2}$/.test(hostname) ||
    /^172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}$/.test(hostname);

  const isDevelopmentHost =
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname === "::1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".local") ||
    isPrivateIpv4;

  return isDevelopmentHost ? "development" : "production";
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

    // Never initialize IDs or contact the analytics RPC from admin/API/auth routes.
    // The database also enforces these exclusions as a second layer.
    const isExcludedPath =
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/api" ||
      pathname.startsWith("/api/") ||
      pathname === "/auth" ||
      pathname.startsWith("/auth/");

    if (isExcludedPath) return;

    // Localhost and private-network development builds must never inflate
    // production visitor analytics, even when they share the same Supabase project.
    const trackingEnvironment = getTrackingEnvironment();
    if (trackingEnvironment === "development") return;

    let active = true;

    try {
      if (!idsRef.current) {
        idsRef.current = createTrackingIds();
      }
    } catch {
      return;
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
    let sessionReady = false;
    let pendingAccountSession = false;
    const pendingTrackedEvents: Array<{
      name: "quiz_completed" | "material_opened" | "material_completed";
      category: "bab" | "irodori" | "jlpt";
      key: string;
    }> = [];

    const send = async (event: AnalyticsEvent, path: string) => {
      if (!active || !authReady) return;

      const { error } = await supabase.rpc("fude_track_analytics_v3", {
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
        p_tracking_environment: trackingEnvironment,
        p_visitor_id_storage: ids.visitorIdStorage,
      });

      if (error && process.env.NODE_ENV !== "production") {
        console.debug("Fude analytics belum tersimpan:", error.message);
      }
    };

    const sendFunnelEvent = async (
      eventName: "account_session" | "quiz_completed" | "material_opened" | "material_completed",
      eventCategory: "bab" | "irodori" | "jlpt" | null = null,
      eventKey: string | null = null
    ) => {
      if (!active || !authReady || !sessionReady) return;

      const { error } = await supabase.rpc("fude_track_analytics_event", {
        p_session_id: ids.sessionId,
        p_visitor_id: ids.visitorId,
        p_event_name: eventName,
        p_event_category: eventCategory,
        p_event_key: eventKey,
      });

      if (error && process.env.NODE_ENV !== "production") {
        console.debug("Fude funnel belum tersimpan:", error.message);
      }
    };

    const handleFunnelEvent = (event: Event) => {
      const detail = (event as CustomEvent<{
        name?: string;
        category?: string;
        key?: string;
      }>).detail;

      if (
        !detail ||
        typeof detail.key !== "string" ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(detail.key)
      ) {
        return;
      }

      const isQuizCompleted =
        detail.name === "quiz_completed" &&
        (detail.category === "bab" || detail.category === "jlpt");
      const isBabOpened =
        detail.name === "material_opened" &&
        detail.category === "bab";
      const isIrodoriCompleted =
        detail.name === "material_completed" &&
        detail.category === "irodori";

      if (!isQuizCompleted && !isBabOpened && !isIrodoriCompleted) {
        return;
      }

      const trackedEvent = {
        name: detail.name as "quiz_completed" | "material_opened" | "material_completed",
        category: detail.category as "bab" | "irodori" | "jlpt",
        key: detail.key,
      };

      if (!sessionReady) {
        pendingTrackedEvents.push(trackedEvent);
        return;
      }

      void sendFunnelEvent(
        trackedEvent.name,
        trackedEvent.category,
        trackedEvent.key
      );
    };

    const sendHeartbeat = (event: "heartbeat" | "pause") => {
      const now = Date.now();
      if (event === "heartbeat" && document.visibilityState !== "visible") {
        return;
      }

      lastEventAt = now;
      void send(event, pathname);
    };

    // Record one authenticated browser session without storing the Google
    // account ID, email address, or profile details.
    let authRefreshTimer: number | undefined;
    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) return;

      window.clearTimeout(authRefreshTimer);
      authRefreshTimer = window.setTimeout(() => {
        void send("heartbeat", pathname);
        if (sessionReady) {
          void sendFunnelEvent("account_session");
        } else {
          pendingAccountSession = true;
        }
      }, 0);
    });

    // Wait until Supabase restores the persisted session before the first
    // pageview. This prevents an admin's first request from being sent as anon.
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active || error) {
        if (error && process.env.NODE_ENV !== "production") {
          console.debug("Fude analytics menunggu sesi autentikasi:", error.message);
        }
        return;
      }

      authReady = true;
      // Save the session row before its aggregate funnel events.
      void (async () => {
        await send("pageview", pathname);
        if (!active) return;

        sessionReady = true;

        // Preserve learning events until the pageview row exists in the database.
        for (const pendingEvent of pendingTrackedEvents.splice(0)) {
          await sendFunnelEvent(
            pendingEvent.name,
            pendingEvent.category,
            pendingEvent.key
          );
        }

        if ((data.session?.user || pendingAccountSession) && active) {
          await sendFunnelEvent("account_session");
          pendingAccountSession = false;
        }
      })();
    }).catch((reason: unknown) => {
      if (process.env.NODE_ENV !== "production") {
        console.debug(
          "Fude analytics tidak mencatat kunjungan karena sesi belum bisa dipastikan:",
          reason instanceof Error ? reason.message : "unknown error"
        );
      }
    });

    window.addEventListener("fude:analytics-event", handleFunnelEvent);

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
      window.removeEventListener("fude:analytics-event", handleFunnelEvent);
    };
  }, [pathname]);

  return null;
}
