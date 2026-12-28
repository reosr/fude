import type { MetadataRoute } from "next";
import { SSW_MATERIALS } from "@/lib/ssw-materials";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fude-jp.vercel.app").trim();
const LAST_MODIFIED = "2026-12-28";

const STATIC_PATHS: Array<{ path: string; priority: number; changeFrequency?: "daily" | "weekly" | "monthly" }> = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/belajar", priority: 0.9, changeFrequency: "weekly" },
  { path: "/irodori", priority: 0.9, changeFrequency: "weekly" },
  { path: "/irodori/starter", priority: 0.7, changeFrequency: "weekly" },
  { path: "/irodori/elementary-1", priority: 0.7, changeFrequency: "weekly" },
  { path: "/irodori/elementary-2", priority: 0.7, changeFrequency: "weekly" },
  { path: "/irodori/pre-intermediate", priority: 0.7, changeFrequency: "weekly" },
  { path: "/jlpt", priority: 0.8, changeFrequency: "weekly" },
  { path: "/ssw", priority: 0.9, changeFrequency: "weekly" },
  { path: "/ungkapan-praktis", priority: 0.7, changeFrequency: "monthly" },
  { path: "/baca", priority: 0.7, changeFrequency: "monthly" },
  { path: "/flashcard", priority: 0.7, changeFrequency: "monthly" },
  { path: "/latihan-kosakata", priority: 0.7, changeFrequency: "monthly" },
  { path: "/latihan-kuas", priority: 0.7, changeFrequency: "monthly" },
  { path: "/kosakata", priority: 0.7, changeFrequency: "monthly" },
  { path: "/bentuk-kata", priority: 0.6, changeFrequency: "monthly" },
  { path: "/konjugasi", priority: 0.6, changeFrequency: "monthly" },
  { path: "/terjemahan", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privasi", priority: 0.3, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency,
    priority,
  }));

  for (const field of SSW_MATERIALS) {
    entries.push(
      {
        url: `${SITE_URL}/ssw/${field.id}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "weekly",
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/ssw/${field.id}/istilah`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.6,
      },
      {
        url: `${SITE_URL}/ssw/${field.id}/tes`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.5,
      }
    );

    for (const chapter of field.chapters) {
      entries.push({
        url: `${SITE_URL}/ssw/${field.id}/${chapter.number}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
