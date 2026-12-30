import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Gacha",
    "description": "Gacha hadiah di Fude.",
    "path": "/gacha",
    "noIndex": true
  });

export default function GachaLayout({ children }: { children: ReactNode }) {
  return children;
}
