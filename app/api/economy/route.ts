import "server-only";

import { enforceApiRateLimit, jsonError } from "@/lib/api-security";
import {
  getEconomyState,
  getSessionUserId,
} from "@/lib/server/economy";

export async function GET(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-read", {
    perMinute: 60,
    perHour: 600,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  try {
    const economy = await getEconomyState(userId);
    return Response.json(
      { ok: true, economy },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal membaca ekonomi server:", error);
    return jsonError(503, "ECONOMY_UNAVAILABLE");
  }
}
