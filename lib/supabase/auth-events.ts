export const FUDE_AUTH_CHANGED_EVENT = "fude-auth-changed";

// Login lewat popup Google mengubah cookie sesi dari jendela lain, jadi
// Supabase di halaman utama tidak selalu memicu onAuthStateChange.
// Komponen yang butuh status login segera memanggil ini setelah sesi terbaca.
export function notifyFudeAuthChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(FUDE_AUTH_CHANGED_EVENT));
}
