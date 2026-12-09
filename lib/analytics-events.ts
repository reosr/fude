"use client";

export type FudeAnalyticsEvent =
  | {
      name: "quiz_completed";
      category: "bab" | "jlpt";
      key: string;
    }
  | {
      name: "material_opened";
      category: "bab";
      key: string;
    }
  | {
      name: "material_completed";
      category: "irodori";
      key: string;
    };

/**
 * Notify the global analytics tracker without exposing visitor/session IDs
 * to learning components. The tracker supplies its existing random IDs.
 */
export function trackFudeAnalyticsEvent(event: FudeAnalyticsEvent): void {
  if (typeof window === "undefined") return;

  // Defer one task so the root tracker has time to attach its listener when a
  // lesson is selected on the initial client render.
  window.setTimeout(() => {
    window.dispatchEvent(
      new CustomEvent<FudeAnalyticsEvent>("fude:analytics-event", {
        detail: event,
      })
    );
  }, 0);
}
