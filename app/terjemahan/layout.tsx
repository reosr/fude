import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Google Translate's unofficial TTS endpoint may reject requests with a referrer.
// Keep this privacy policy limited to the translator route.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Terjemahan Jepang–Indonesia",
    description:
      "Terjemahkan teks Jepang ke bahasa Indonesia atau sebaliknya, lengkap dengan panduan membaca dan contoh pemakaian.",
    path: "/terjemahan",
    keywords: [
      "terjemahan bahasa jepang",
      "terjemahan jepang indonesia",
      "translate jepang",
      "kamus jepang",
      "belajar bahasa jepang",
    ],
  }),
  referrer: "no-referrer",
};

export default function TerjemahanLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
