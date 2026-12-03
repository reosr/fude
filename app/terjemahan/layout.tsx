import type { Metadata } from "next";

// Google Translate's unofficial TTS endpoint may reject requests with a referrer.
// Keep this privacy policy limited to the translator route.
export const metadata: Metadata = {
  referrer: "no-referrer",
};

export default function TerjemahanLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
