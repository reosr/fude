import { NextResponse } from "next/server";
import { enforceApiRateLimit } from "@/lib/api-security";
import { stripListeningSecrets } from "@/lib/jlpt-transcripts";
import { readCachedDataJson } from "@/lib/server/cached-json";

export async function GET(
  request: Request,
  context: { params: Promise<{ level: string; setId: string }> }
) {
  const limited = await enforceApiRateLimit(request, "jlpt-set-read", {
    perMinute: 60,
    perHour: 600,
  });
  if (limited) return limited;

  const { level, setId } = await context.params;
  const normalizedLevel = String(level).toUpperCase();
  const normalizedSetId = String(setId).toLowerCase();

  if (
    !/^N[1-5]$/.test(normalizedLevel) ||
    !/^n[1-5]-set-[a-z0-9-]+$/.test(normalizedSetId) ||
    !normalizedSetId.startsWith(`n${normalizedLevel.slice(1).toLowerCase()}-`)
  ) {
    return NextResponse.json(
      { error: "Set JLPT tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    // Data statis di-cache per instance; salinan dangkal dibuat sebelum
    // memodifikasi sections agar data cache tidak ikut berubah.
    const cachedSet = await readCachedDataJson<{
      id?: string;
      level?: string;
      sections?: Record<string, unknown>;
      [key: string]: unknown;
    }>(`jlpt-sets/${normalizedSetId}.json`);

    if (
      cachedSet.id !== normalizedSetId ||
      String(cachedSet.level || "").toUpperCase() !== normalizedLevel
    ) {
      return NextResponse.json(
        { error: "Set JLPT tidak ditemukan." },
        { status: 404 }
      );
    }

    let setData = cachedSet;

    // Kunci jawaban dan pembahasan tidak boleh sampai ke browser sebelum ujian dikirim.
    if (cachedSet.sections && typeof cachedSet.sections === "object") {
      const cleanSections: Record<string, unknown[]> = {};
      for (const [sectionId, questions] of Object.entries(cachedSet.sections)) {
        if (!Array.isArray(questions)) continue;
        cleanSections[sectionId] = questions.map((question) => {
          if (!question || typeof question !== "object") return question;
          const {
            answer: _answer,
            explanation: _explanation,
            correctOrder: _correctOrder,
            ...rest
          } = question as Record<string, unknown>;
          void _answer;
          void _explanation;
          void _correctOrder;
          // Naskah audio (N3/N4/N5) hanya boleh dikirim setelah ujian dinilai.
          return ["N3", "N4", "N5"].includes(normalizedLevel) &&
            sectionId === "listening"
            ? stripListeningSecrets(rest)
            : rest;
        });
      }
      setData = { ...cachedSet, sections: cleanSections };
    }

    const cacheControl =
      normalizedLevel === "N3"
        ? "private, no-store"
        : "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400";

    return NextResponse.json(setData, {
      headers: { "Cache-Control": cacheControl },
    });
  } catch (error) {
    const errorCode =
      error && typeof error === "object" && "code" in error
        ? String(error.code)
        : "";

    if (errorCode === "ENOENT") {
      return NextResponse.json(
        { error: "Set JLPT tidak ditemukan." },
        { status: 404 }
      );
    }

    console.error("Gagal membaca data set JLPT:", error);
    return NextResponse.json(
      { error: "Data ujian JLPT gagal dimuat." },
      { status: 500 }
    );
  }
}