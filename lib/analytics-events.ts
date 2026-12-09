"use client";

export type FudeAnalyticsFunnelEvent = {
  name: "quiz_completed";
  category: "bab" | "jlpt";
  key: string;
};

/**
 * Notify the global analytics tracker without exposing visitor/session IDs
 * to learning components. The tracker supplies its existing random IDs.
 */
export function trackFudeAnalyticsEvent(event: FudeAnalyticsFunnelEvent): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent<FudeAnalyticsFunnelEvent>("fude:analytics-event", {
      detail: event,
    })
  );
}
