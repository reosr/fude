"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3 } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { connectAndSyncFudeNow } from "@/lib/supabase/sync-engine";
import { resetFudeLocalAccountData } from "@/lib/supabase/reset-local";
import { signInWithGoogleOneTap } from "@/lib/supabase/google-one-tap";

import {
  DEFAULT_PROFILE,
  getFudeProfile,
  saveFudeProfile,
} from "@/lib/gamification";

function getSuggestedProfileName(user: User): string | null {
  const metadataName = [
    user.user_metadata?.full_name,
    user.user_metadata?.name,
    user.user_metadata?.given_name,
  ].find(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0
  );

  let candidate = metadataName?.trim();

  if (!candidate) {
    const emailName = user.email
      ?.split("@", 1)[0]
      ?.split("+", 1)[0]
      ?.trim();

    if (!emailName) return null;

    candidate = emailName
      .replace(/[._-]+/g, " ")
      .replace(/\s+/g, " ")
      .split(" ")
      .filter(Boolean)
      .map(
        (part) =>
          part.charAt(0).toLocaleUpperCase("id-ID") + part.slice(1)
      )
      .join(" ");
  }

  const cleanName = candidate.replace(/\s+/g, " ").trim().slice(0, 24).trim();

  if (
    !cleanName ||
    cleanName.toLocaleLowerCase("id-ID") ===
      DEFAULT_PROFILE.name.toLocaleLowerCase("id-ID")
  ) {
    return null;
  }

  return cleanName;
}

// Ubah ke true untuk mencoba panel akun Google (One Tap) di HP.
// Selama false, HP memakai login lewat halaman Google seperti biasa.
const USE_ONE_TAP = false;

export default function GoogleAuthButton() {
  const supabase = useMemo(() => createClient(), []);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const popupWatcherRef = useRef<number | null>(null);
  const loginCompletionStartedRef = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);

  const stopPopupWatcher = () => {
    if (popupWatcherRef.current !== null) {
      window.clearInterval(popupWatcherRef.current);
      popupWatcherRef.current = null;
    }
  };

  const clearNoticeTimer = () => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
  };

  const mountedRef = useRef(false);

  const completeLogin = useCallback(async () => {
    // postMessage dan popup watcher bisa aktif hampir bersamaan.
    if (loginCompletionStartedRef.current) return;
    loginCompletionStartedRef.current = true;

    let currentUser: User | null = null;

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      currentUser = data.user;

      if (!mountedRef.current) return;
      if (!currentUser) {
        throw new Error("Session belum berhasil dibaca. Coba login kembali.");
      }

      setUser(currentUser);
      setIsAdmin(false);
      setModalOpen(false);

      // Popup desktop tidak selalu memicu event auth pada halaman utama.
      // Pulihkan data secara eksplisit setelah session berhasil dibaca.
      await connectAndSyncFudeNow(currentUser.id);

      // Gunakan identitas Google sebagai nama awal hanya jika profil masih
      // memakai nama default. Nama yang sudah dipilih pengguna tetap dijaga.
      const savedProfileName = getFudeProfile().name.trim();
      if (
        savedProfileName.toLocaleLowerCase("id-ID") ===
        DEFAULT_PROFILE.name.toLocaleLowerCase("id-ID")
      ) {
        const suggestedName = getSuggestedProfileName(currentUser);

        if (suggestedName) {
          saveFudeProfile({ name: suggestedName });

          // Simpan perubahan nama ke cloud; kegagalan sinkronisasi nama tidak
          // membatalkan login karena perubahan lokal tetap masuk antrean sync.
          try {
            await connectAndSyncFudeNow(currentUser.id);
          } catch (profileSyncError) {
            console.warn(
              "Nama profil tersimpan di perangkat, tetapi belum tersinkron ke cloud:",
              profileSyncError
            );
          }
        }
      }

      if (!mountedRef.current) return;
      setBusy(false);
      setError("");
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNotice("Akun Google berhasil terhubung.");
      noticeTimerRef.current = window.setTimeout(() => {
        setNotice("");
        noticeTimerRef.current = null;
      }, 3000);
    } catch (err) {
      if (!mountedRef.current) return;

      setBusy(false);
      setNotice("");

      if (currentUser) {
        setUser(currentUser);
        setModalOpen(false);
        setError(
          "Login berhasil, tetapi data belum bisa dimuat. Periksa koneksi lalu coba lagi."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Login belum dapat diselesaikan. Silakan coba lagi."
        );
      }
    }
  }, [supabase]);

  useEffect(() => {
    let mounted = true;
    mountedRef.current = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setUser(data.user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setIsAdmin(false);
      setLoading(false);
    });

    const handleAuthResult = (type: unknown) => {
      if (type === "fude-google-auth-success") {
        stopPopupWatcher();
        void completeLogin();
      }

      if (type === "fude-google-auth-error") {
        stopPopupWatcher();
        setBusy(false);
        setError("Login Google belum berhasil. Silakan coba lagi.");
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      handleAuthResult(event.data?.type);
    };

    // COOP pada alur OAuth lintas domain bisa membuat window.opener terlepas.
    // BroadcastChannel tetap memungkinkan popup mengabari tab Fude utama.
    let authChannel: BroadcastChannel | null = null;
    try {
      authChannel = new BroadcastChannel("fude-google-auth");
      authChannel.onmessage = (event: MessageEvent) => {
        handleAuthResult(event.data?.type);
      };
    } catch {
      authChannel = null;
    }

    window.addEventListener("message", handleMessage);

    return () => {
      mounted = false;
      mountedRef.current = false;
      stopPopupWatcher();
      clearNoticeTimer();
      authChannel?.close();
      subscription.unsubscribe();
      window.removeEventListener("message", handleMessage);
    };
  }, [supabase, completeLogin]);

  // Tampilkan akses admin hanya setelah status akun diverifikasi oleh Supabase.
  useEffect(() => {
    if (!user) return;

    let active = true;

    const checkAdminAccess = async () => {
      try {
        const { data, error: adminError } = await supabase
          .from("fude_analytics_admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (active) {
          setIsAdmin(!adminError && Boolean(data));
        }
      } catch {
        if (active) setIsAdmin(false);
      }
    };

    void checkAdminAccess();

    return () => {
      active = false;
    };
  }, [supabase, user]);

  // Login lewat halaman Google biasa (pindah halaman penuh).
  const startRedirectLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });

    if (error) throw error;
  };

  // Tombol cadangan di HP: langsung ke halaman Google.
  const handleRedirectLogin = async () => {
    loginCompletionStartedRef.current = false;
    clearNoticeTimer();
    setNotice("");
    setBusy(true);
    setError("");

    try {
      await startRedirectLogin();
    } catch (err) {
      setBusy(false);
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat memulai login Google. Periksa koneksi lalu coba lagi."
      );
    }
  };

  const handleGoogleLogin = async () => {
    loginCompletionStartedRef.current = false;
    clearNoticeTimer();
    setNotice("");
    setBusy(true);
    setError("");
    setNotice("");

    const normalCallback =
      `${window.location.origin}/auth/callback`;

    try {
      const isMobile = window.matchMedia(
        "(max-width: 767px)"
      ).matches;

      // HP: coba panel akun Google dari bawah layar (One Tap) dulu.
      // Kalau panel tidak bisa tampil, otomatis pakai halaman Google biasa.
      if (isMobile) {
        if (!USE_ONE_TAP) {
          await startRedirectLogin();
          return;
        }

        const result = await signInWithGoogleOneTap(supabase);

        if (result === "success") {
          await completeLogin();
          return;
        }

        if (result === "cancelled") {
          setBusy(false);
          return;
        }

        await startRedirectLogin();
        return;
      }

      // Buka jendela langsung dari klik pengguna agar tidak diblokir browser.
      const popup = window.open(
        "about:blank",
        "fude-google-login",
        "popup=yes,width=520,height=680"
      );

      // Fallback jika popup diblokir.
      if (!popup) {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: normalCallback },
        });

        if (error) throw error;
        return;
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/popup-callback`,
          skipBrowserRedirect: true,
        },
      });

      if (error || !data.url) {
        popup.close();
        throw error ?? new Error("URL login Google tidak tersedia.");
      }

      popup.location.href = data.url;

      // Periksa apabila pengguna menutup popup sendiri.
      popupWatcherRef.current = window.setInterval(() => {
        if (!popup.closed) return;

        stopPopupWatcher();

        void completeLogin();
      }, 500);
    } catch (err) {
      setBusy(false);
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat memulai login Google. Periksa koneksi lalu coba lagi."
      );
    }
  };

  const handleLogout = async () => {
    if (!user) return;

    setBusy(true);
    setError("");

    try {
      // Pastikan perubahan terakhir tersimpan di cloud sebelum cache lokal
      // dikosongkan. Jika sinkronisasi gagal, sesi tetap dipertahankan.
      await connectAndSyncFudeNow(user.id);

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      await resetFudeLocalAccountData();
      setUser(null);
      setIsAdmin(false);
      setModalOpen(false);
      clearNoticeTimer();
      setNotice("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Belum bisa keluar dari akun. Periksa koneksi lalu coba lagi."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="rounded-2xl border border-[#33312E] bg-[#1E1D1B] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-black tracking-[0.2em] text-[#B8860B]">
              AKUN FUDE
            </p>

            <h3 className="mt-1 font-bold text-[#EAE6DD]">
              {loading
                ? "Memeriksa akun..."
                : user
                  ? `Halo, ${String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "Pelajar").split(" ")[0]}!`
                  : "Hubungkan akunmu"}
            </h3>

            <p className="mt-1 break-all text-xs text-[#A3A099]">
              {loading
                ? "Memeriksa status login"
                : user?.email ??
                  "Gunakan Google untuk menyiapkan akun Fude."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setModalOpen(true);
            }}
            disabled={loading}
            className="shrink-0 rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 px-4 py-3 text-sm font-bold text-[#E7C46A] transition hover:bg-[#B8860B]/20 disabled:opacity-50"
          >
            {user ? "Kelola Akun" : "Masuk / Daftar"}
          </button>
        </div>

        {isAdmin && (
          <Link
            href="/admin"
            className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#B8860B]/35 bg-gradient-to-r from-[#B8860B]/10 to-[#C93438]/10 px-4 py-3 transition-colors hover:border-[#B8860B]/60 hover:bg-[#B8860B]/15"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#E7C46A]">
                <BarChart3 size={19} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[#F1EBDD]">
                  Panel Admin
                </span>
                <span className="mt-0.5 block text-xs text-[#A3A099]">
                  Analitik pengunjung Fude
                </span>
              </span>
            </span>
            <ArrowUpRight size={18} className="shrink-0 text-[#D6AD4F]" />
          </Link>
        )}

        {notice && (
          <p className="mt-3 text-xs text-emerald-400" role="status">
            {notice}
          </p>
        )}

        {error && !modalOpen && (
          <p className="mt-3 text-xs text-red-400" role="alert">
            {error}
          </p>
        )}
      </section>


      {modalOpen && (
        <div
          className="fixed inset-0 z-[250] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => !busy && setModalOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="fude-auth-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1E1D1B] p-6 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black tracking-[0.2em] text-[#B8860B]">
                AKUN FUDE
              </span>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={busy}
                aria-label="Tutup"
                className="rounded-full bg-white/5 px-3 py-1.5 text-lg text-[#A3A099] hover:text-white disabled:opacity-40"
              >
                ×
              </button>
            </div>

            <div className="mt-7 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-3xl font-black text-[#E7C46A]">
                筆
              </div>

              <h2
                id="fude-auth-title"
                className="mt-5 text-xl font-black text-[#EAE6DD]"
              >
                {user ? "Akun Fude kamu" : "Selamat datang di Fude"}
              </h2>

              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#A3A099]">
                {user
                  ? user.email
                  : "Hubungkan akun Google untuk menyiapkan akun belajar Fude."}
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-xs text-red-300"
              >
                {error}
              </p>
            )}

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={busy}
                className="mt-7 w-full rounded-xl border border-red-500/30 bg-red-500/10 py-3.5 text-sm font-bold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                {busy ? "Memproses..." : "Keluar dari akun"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={busy}
                  className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3.5 text-sm font-bold text-[#242424] shadow-lg transition hover:bg-gray-100 disabled:opacity-60"
                >
                  <span className="text-xl font-black text-[#4285F4]">
                    G
                  </span>
                  {busy
                    ? "Menghubungkan..."
                    : "Lanjutkan dengan Google"}
                </button>

                {USE_ONE_TAP && (
                  <button
                    type="button"
                    onClick={handleRedirectLogin}
                    className="mt-3 w-full py-2 text-xs font-semibold text-[#A3A099] underline-offset-4 transition hover:text-[#EAE6DD] hover:underline md:hidden"
                  >
                    Panel akun tidak muncul? Lanjut lewat halaman Google
                  </button>
                )}

                <p className="mt-4 text-center text-[11px] leading-5 text-[#817A73]">
                  Di HP, halaman Google akan terbuka dan kembali ke Fude
                  setelah login selesai.
                </p>
              </>
            )}

            <p className="mt-5 text-center text-[10px] leading-5 text-[#68635D]">
              Setelah login, data akun akan dimuat otomatis. Saat logout, profil perangkat kembali ke kondisi awal tanpa menghapus data cloud.
            </p>
          </section>
        </div>
      )}
    </>
  );
}