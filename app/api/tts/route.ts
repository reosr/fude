import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 200;

/**
 * Proxy TTS: browser memanggil /api/tts?lang=ja&text=..., server yang mengambil
 * audio mp3 dari Google Translate. Cara ini menghindari pemblokiran referrer,
 * CSP, dan CORS yang membuat pemanggilan langsung dari browser sering gagal.
 */
export async function GET(request: NextRequest) {
  const text = (request.nextUrl.searchParams.get("text") ?? "").trim();
  const lang = request.nextUrl.searchParams.get("lang");

  if (!text || text.length > MAX_TEXT_LENGTH || (lang !== "ja" && lang !== "id")) {
    return new Response("Bad request", { status: 400 });
  }

  const params = new URLSearchParams({
    ie: "UTF-8",
    client: "tw-ob",
    tl: lang,
    q: text,
  });

  try {
    const upstream = await fetch(
      "https://translate.google.com/translate_tts?" + params.toString(),
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
        signal: AbortSignal.timeout(8000),
      }
    );

    const contentType = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !contentType.startsWith("audio")) {
      return new Response("Upstream error", { status: 502 });
    }

    const audio = await upstream.arrayBuffer();
    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
      },
    });
  } catch {
    return new Response("Upstream error", { status: 502 });
  }
}
