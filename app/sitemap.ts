import type { MetadataRoute } from "next";
import jlptIndex from "@/data/jlpt-index.json";
import { SSW_MATERIALS } from "@/lib/ssw-materials";
import { PRACTICAL_CATEGORIES } from "@/lib/practical-categories";
import { SITE_URL } from "@/lib/seo";

type JlptIndexLevel = {
  level: string;
  sets: Array<{ id: string; title: string }>;
};

const STATIC_PATHS: Array<{
  path: string;
  priority: number;
  changeFrequency?: "daily" | "weekly" | "monthly";
}> = [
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
  { path: "/latihan-terjemahan", priority: 0.7, changeFrequency: "monthly" },
  { path: "/kosakata", priority: 0.7, changeFrequency: "monthly" },
  { path: "/bentuk-kata", priority: 0.6, changeFrequency: "monthly" },
  { path: "/konjugasi", priority: 0.6, changeFrequency: "monthly" },
  { path: "/terjemahan", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privasi", priority: 0.3, changeFrequency: "monthly" },
];

const IRODORI_LEVELS = ["starter", "elementary-1", "elementary-2", "pre-intermediate"];
const IRODORI_LESSON_COUNT = 18;
const LAST_MODIFIED = "2026-12-31";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = LAST_MODIFIED;
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map(
    ({ path, priority, changeFrequency }) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency,
      priority,
    })
  );

  for (const category of PRACTICAL_CATEGORIES) {
    entries.push({
      url: `${SITE_URL}/ungkapan-praktis/${category.id}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const level of IRODORI_LEVELS) {
    for (let lesson = 1; lesson <= IRODORI_LESSON_COUNT; lesson += 1) {
      entries.push({
        url: `${SITE_URL}/irodori/${level}/lesson-${lesson}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  for (const levelData of jlptIndex as JlptIndexLevel[]) {
    if (!levelData.sets.length) continue;
    const level = levelData.level.toUpperCase();
    entries.push({
      url: `${SITE_URL}/jlpt/${level}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const set of levelData.sets) {
      entries.push({
        url: `${SITE_URL}/jlpt/${level}/${set.id}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  for (const field of SSW_MATERIALS) {
    entries.push(
      {
        url: `${SITE_URL}/ssw/${field.id}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/ssw/${field.id}/istilah`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.6,
      },
      {
        url: `${SITE_URL}/ssw/${field.id}/tes`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.5,
      }
    );

    for (const chapter of field.chapters) {
      entries.push({
        url: `${SITE_URL}/ssw/${field.id}/${chapter.number}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
