import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Profil",
  description: "Kelola profil, progres belajar, dan preferensi akun Fude.",
  path: "/profil",
  noIndex: true,
});

export default function ProfilLayout({ children }: { children: ReactNode }) {
  return children;
}
