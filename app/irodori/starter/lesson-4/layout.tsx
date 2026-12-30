import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 4: Saya tinggal di Tokyo.",
    "description": "Mengenali keluarga, menanyakan usia dan tempat tinggal, membicarakan foto, serta membaca unggahan singkat. Materi Irodori Pemula (A1) pelajaran 4.",
    "path": "/irodori/starter/lesson-4",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 4",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
