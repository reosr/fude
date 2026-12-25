import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { enforceApiRateLimit } from "@/lib/api-security";
import { stripListeningSecrets } from "@/lib/jlpt-transcripts";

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

  const filePath = path.join(
    process.cwd(),
    "data",
    "jlpt-sets",
    `${normalizedSetId}.json`
  );

  try {
    const rawData = await readFile(filePath, "utf8");
    const setData = JSON.parse(rawData) as {
      id?: string;
      level?: string;
      [key: string]: unknown;
    };

    if (
      setData.id !== normalizedSetId ||
      String(setData.level || "").toUpperCase() !== normalizedLevel
    ) {
      return NextResponse.json(
        { error: "Set JLPT tidak ditemukan." },
        { status: 404 }
      );
    }

    // Kunci jawaban dan pembahasan tidak boleh sampai ke browser sebelum ujian dikirim.
    if (setData.sections && typeof setData.sections === "object") {
      const cleanSections: Record<string, unknown[]> = {};
      for (const [sectionId, questions] of Object.entries(
        setData.sections as Record<string, unknown>
      )) {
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
      setData.sections = cleanSections;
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