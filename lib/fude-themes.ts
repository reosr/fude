import type { FudeThemeId } from "@/lib/gamification";
import { assetUrl } from "@/lib/asset-url";

// SATU-SATUNYA tempat daftar tema untuk UI (BottomNav, FudeThemeManager).
// Tambah tema baru: (1) tambah ID di lib/gamification.ts, (2) tambah baris di sini,
// (3) tambah blok warna di fude-profile-themes.css dan di globals.css.
export type FudeThemeOption = {
  id: FudeThemeId;
  name: string;
  description: string;
  /** warna preview kartu / tombol */
  surface: string;
  background: string;
  accent: string;
  secondary: string;
  tertiary?: string;
  /** warna teks di atas surface/background tema ini (gelap untuk tema terang) */
  text: string;
  muted: string;
};

export const FUDE_THEME_OPTIONS: FudeThemeOption[] = [
  { id: "default", name: "Default", description: "Merah · Emas · Arang", surface: "#211C1C", background: "#121110", accent: "#C93438", secondary: "#D9B66D", text: "#F1EBDD", muted: "#A3A099" },
  { id: "sakura", name: "Sakura", description: "Merah muda · Plum", surface: "#2B1C28", background: "#170F16", accent: "#D8799C", secondary: "#E9B9CA", text: "#FDF8FA", muted: "#B3ADB1" },
  { id: "matcha", name: "Matcha", description: "Hijau sage · Krem", surface: "#1D2B20", background: "#111A15", accent: "#91B17C", secondary: "#D7C99B", text: "#FBFAF5", muted: "#B0B2AD" },
  { id: "yoru", name: "Yoru", description: "Nila malam · Lavender", surface: "#1A1C34", background: "#111320", accent: "#9A8BD7", secondary: "#C4B9F1", text: "#F9F8FE", muted: "#AFAFB7" },
  { id: "fuji", name: "Fuji", description: "Biru langit · Es", surface: "#182A3B", background: "#101A25", accent: "#83B8DF", secondary: "#C3E0F2", text: "#F9FCFE", muted: "#AEB4B9" },
  { id: "momiji", name: "Momiji", description: "Marun · Daun musim gugur", surface: "#301C17", background: "#201310", accent: "#D27A4B", secondary: "#E2B96A", text: "#FCF8F0", muted: "#B6AFA8" },
  { id: "umi", name: "Umi", description: "Biru laut · Toska", surface: "#183137", background: "#0E1B20", accent: "#55B8B1", secondary: "#A8DED3", text: "#F6FCFB", muted: "#ACB4B5" },
  { id: "neon-pop", name: "Neon Pop", description: "Cyan soft · Pink pastel · Lime", surface: "#17263E", background: "#0E1424", accent: "#72D9E6", secondary: "#E99BCF", tertiary: "#C7E889", text: "#FDF5FA", muted: "#B1ADB6" },
  { id: "akari", name: "Akari", description: "Fajar sakura · Torii · Fuji (terang)", surface: "#FFF9F3", background: "#F6EDE4", accent: "#B74F43", secondary: "#9A6B2E", text: "#342C2B", muted: "#635553" },
  { id: "sumi", name: "Sumi", description: "Arang · Perak · Cap merah", surface: "#1E1E1E", background: "#111111", accent: "#D9D4CB", secondary: "#9C968C", text: "#F5F4F4", muted: "#ACABAB" },
  { id: "tsuki", name: "Tsuki", description: "Malam bulan · Perak biru · Kuning pucat", surface: "#1B222C", background: "#0F1318", accent: "#AFC0DD", secondary: "#E8D79A", text: "#FDFBF5", muted: "#B1B1AE" },
  { id: "kitsune", name: "Kitsune", description: "Torii · Api rubah · Malam ungu", surface: "#21172E", background: "#170F22", accent: "#EB5230", secondary: "#E2AEFC", text: "#FBF6FD", muted: "#B4AAB7" },
];

// Warna <meta name="theme-color"> = warna background tiap tema.
export const THEME_META_COLORS = Object.fromEntries(
  FUDE_THEME_OPTIONS.map((theme) => [theme.id, theme.background])
) as Record<FudeThemeId, string>;

// Key penyimpan profil (sama dengan PROFILE_KEY di lib/gamification.ts).
const FUDE_PROFILE_STORAGE_KEY = "fude_profile";

const THEME_IDS: string[] = FUDE_THEME_OPTIONS.map((theme) => theme.id);

// Skrip inline untuk menerapkan tema tersimpan sebelum paint pertama.
// Tanpa ini, HTML server selalu render data-fude-theme="default", jadi setiap
// refresh mulai dari tema dasar sampai client effect (FudeThemeManager)
// mengganti dengan tema yang tersimpan.
// Baca dari localStorage, validasi ID tema, lalu set atribut html dan
// perbarui <meta name="theme-color"> agar konsisten dengan FudeThemeManager.
// Wallpaper tema Akari (public/images → Supabase Storage) dipasang lewat
// variabel CSS agar URL-nya tidak di-hardcode di globals.css.
export const AKARI_WALLPAPER_URL = assetUrl("/images/themes/akari-landscape.webp");

export const FUDE_THEME_INIT_SCRIPT = `(function(){try{document.documentElement.style.setProperty('--fude-akari-wallpaper','url("${AKARI_WALLPAPER_URL}")');var raw=localStorage.getItem(${JSON.stringify(FUDE_PROFILE_STORAGE_KEY)});if(raw){var p=JSON.parse(raw);var t=p&&p.themeId;if(${JSON.stringify(THEME_IDS)}.indexOf(t)>=0){document.documentElement.setAttribute('data-fude-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',${JSON.stringify(THEME_META_COLORS)}[t]||t);}}}}catch(e){}})()`;