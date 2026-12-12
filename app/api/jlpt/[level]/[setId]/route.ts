import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ level: string; setId: string }> }
) {
  void request;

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

    return NextResponse.json(setData, {
      headers: {
        "Cache-Control":
          "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400",
      },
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
