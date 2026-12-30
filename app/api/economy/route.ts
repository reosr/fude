import "server-only";

import { enforceApiRateLimit, jsonError } from "@/lib/api-security";
import {
  getEconomyState,
  getSessionUserId,
} from "@/lib/server/economy";

export async function GET(request: Request) {
  const limitedPromise = enforceApiRateLimit(request, "economy-read", {
    perMinute: 60,
    perHour: 600,
  });
  const userId = await getSessionUserId();

  // Baca ekonomi paralel dengan rate limit supaya tidak menumpuk round-trip.
  const economyPromise = userId
    ? getEconomyState(userId).then(
        (economy) => ({ ok: true as const, economy }),
        (error: unknown) => ({ ok: false as const, error })
      )
    : null;

  const limited = await limitedPromise;
  if (limited) return limited;
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const result = await economyPromise!;
  if (!result.ok) {
    console.error("Gagal membaca ekonomi server:", result.error);
    return jsonError(503, "ECONOMY_UNAVAILABLE");
  }

  return Response.json(
    { ok: true, economy: result.economy },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
