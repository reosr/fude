import { NextResponse } from "next/server";

const ADSENSE_CLIENT = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim();

export function GET() {
  const publisherId = ADSENSE_CLIENT.replace(/^ca-/, "");
  if (!publisherId) {
    return new NextResponse(null, { status: 404 });
  }

  return new NextResponse(
    `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`,
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    }
  );
}
