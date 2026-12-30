import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fude-jp.netlify.app"
).trim().replace(/\/+$/, "");

export const SITE_NAME = "Fude";
export const SITE_TITLE = "Fude — Belajar Bahasa Jepang";
export const SITE_DESCRIPTION =
  "Belajar bahasa Jepang dari nol sampai N1: hiragana, katakana, Minna no Nihongo, Irodori, JLPT, SSW, kosakata, flashcard, dan latihan.";
export const OG_IMAGE = "/og-image.png";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = "Fude — Belajar Bahasa Jepang dari Nol sampai N1";

export const DEFAULT_KEYWORDS = [
  "belajar bahasa jepang",
  "bahasa jepang online",
  "JLPT",
  "N5",
  "N4",
  "N3",
  "hiragana",
  "katakana",
  "kanji",
  "kosakata bahasa jepang",
  "tata bahasa jepang",
  "Minna no Nihongo",
  "Irodori",
  "SSW",
  "Tokutei Ginou",
  "Fude",
];

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  type?: "website" | "article";
};

export function pageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  type = "website",
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const image = absoluteUrl(OG_IMAGE);
  const socialTitle = `${title} | ${SITE_NAME}`;

  return {
    title: socialTitle,
    description,
    keywords: keywords ?? DEFAULT_KEYWORDS,
    alternates: { canonical: url },
    openGraph: {
      type,
      locale: "id_ID",
      url,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images: [
        {
          url: image,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: OG_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
