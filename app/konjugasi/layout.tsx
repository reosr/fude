import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Konjugasi Kata Kerja Bahasa Jepang",
  description:
    "Pelajari perubahan bentuk kata kerja bahasa Jepang: kamus, ます, ない, て, た, potensial, pasif, kausatif, dan lainnya.",
  path: "/konjugasi",
  keywords: [
    "konjugasi kata kerja jepang",
    "perubahan kata kerja bahasa jepang",
    "bentuk kata kerja jepang",
    "belajar tata bahasa jepang",
  ],
});

export default function KonjugasiLayout({ children }: { children: ReactNode }) {
  return children;
}
