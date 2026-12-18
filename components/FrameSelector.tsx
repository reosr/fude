"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Lock } from "lucide-react";
import ProfilePicture from "@/components/ProfilePicture";
import { getProfilePhoto, PROFILE_PHOTO_UPDATED_EVENT } from "@/lib/profile-photo";
import {
  DEFAULT_PROFILE,
  getFudeProfile,
  PROFILE_UPDATED_EVENT,
  RANKS,
  type FudeProfile,
} from "@/lib/gamification";
import RankFrame, {
  RANK_TIER_COUNT,
  UNLOCK_ALL_FRAMES,
  getMaxUnlockedTier,
  getRankTier,
  setRankDockDetail,
  setRankSide,
  setRankTierChoice,
  setRankVariant,
  useRankDockDetail,
  useRankSide,
  useRankTierChoice,
  useRankVariant,
} from "@/components/RankFrame";

/**
 * Pemilih bingkai di halaman profil: sisi (cahaya / gelap), gaya sisi cahaya (cincin / aura),
 * dan aura mana yang dipasang dari rank yang sudah terbuka. Setiap kotak menampilkan bingkai
 * lengkap (sayap, lingkaran sihir, tanduk, dst.) dengan fotomu sendiri. Pilihan disimpan di browser ini.
 */

// Ukuran bingkai di tiap kotak (px). Ruang kosong di atas kotak dipakai untuk mahkota, tanduk, halo, dan api aura.
const PREVIEW_SIZE = 72;

function Toggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={
        "rounded-xl border px-4 py-2 text-[11px] font-bold tracking-wider transition-colors " +
        (active
          ? "border-[rgb(var(--fp-gold-bright)/0.7)] bg-[rgb(var(--fp-gold)/0.2)] text-[rgb(var(--fp-gold-pale))]"
          : "border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-muted))] hover:bg-[rgb(var(--fp-btn-hover))]")
      }
    >
      {children}
    </button>
  );
}

export default function FrameSelector({ level }: { level: number }) {
  const side = useRankSide();
  const variant = useRankVariant();
  const dockDetail = useRankDockDetail();
  const choice = useRankTierChoice();

  const [profile, setProfile] = useState<FudeProfile>(DEFAULT_PROFILE);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  // Gerakan hanya jalan di kotak yang dipasang atau di-hover (supaya ringan); "Gerak semua" menyalakan semuanya.
  const [animateAll, setAnimateAll] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);

  // Foto dan profil, supaya pratinjau memakai fotomu sendiri.
  useEffect(() => {
    let active = true;
    let photoUrl: string | null = null;

    const refreshPhoto = async () => {
      try {
        const blob = await getProfilePhoto();
        if (!active) return;
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = blob ? URL.createObjectURL(blob) : null;
        setPhotoSrc(photoUrl);
      } catch (error) {
        console.error("Gagal memuat foto profil:", error);
      }
    };

    const refreshProfile = () => {
      setProfile(getFudeProfile());
      // Jangan buat ulang URL foto saat preferensi berubah: itu bikin foto berkedip.
      // URL foto hanya diperbarui lewat PROFILE_PHOTO_UPDATED_EVENT.
    };

    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, refreshPhoto);
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
    window.addEventListener("storage", refreshProfile);
    refreshProfile();
    void refreshPhoto();

    return () => {
      active = false;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, refreshPhoto);
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
      window.removeEventListener("storage", refreshProfile);
    };
  }, []);

  const actualTier = getRankTier(level);
  const maxUnlocked = getMaxUnlockedTier(level);
  const equipped = choice === "auto" ? actualTier : Math.min(choice, maxUnlocked);
  const ranks = RANKS.slice(0, RANK_TIER_COUNT);

  return (
    <section className="relative overflow-visible rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-5 md:p-6">
      <div className="absolute right-4 top-0 select-none font-serif text-[120px] leading-none text-[rgb(var(--fp-gold)/0.04)] pointer-events-none">
        枠
      </div>

      <div className="relative">
        <p className="text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))]">
          BINGKAI • 枠
        </p>
        <h3 className="mt-1 text-xl font-black text-[rgb(var(--fp-text))]">Bingkai &amp; Aura</h3>
        <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
          Pilih sisi dan aura dari rank yang sudah kamu buka. Hasilnya langsung terlihat di avatarmu.
        </p>
        {UNLOCK_ALL_FRAMES && (
          <p className="mt-2 inline-block rounded-lg border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.1)] px-2.5 py-1 text-[10px] font-semibold text-[rgb(var(--fp-gold-pale))]">
            Mode pratinjau: semua bingkai dibuka sementara.
          </p>
        )}

        <div className="mt-5">
          <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">SISI</p>
          <div className="flex flex-wrap gap-2">
            <Toggle active={side === "light"} onClick={() => setRankSide("light")}>
              CAHAYA 光
            </Toggle>
            <Toggle active={side === "dark"} onClick={() => setRankSide("dark")}>
              GELAP 闇
            </Toggle>
            <Toggle active={side === "cute"} onClick={() => setRankSide("cute")}>
              CUTE 萌
            </Toggle>
          </div>
        </div>

        {side === "light" && (
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">GAYA</p>
            <div className="flex flex-wrap gap-2">
              <Toggle active={variant === "ring"} onClick={() => setRankVariant("ring")}>
                CINCIN
              </Toggle>
              <Toggle active={variant === "aura"} onClick={() => setRankVariant("aura")}>
                AURA
              </Toggle>
            </div>
          </div>
        )}

        <div className="mt-4">
          <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">AURA DI DOCK</p>
          <div className="flex flex-wrap gap-2">
            <Toggle active={dockDetail === "simple"} onClick={() => setRankDockDetail("simple")}>
              SIMPEL
            </Toggle>
            <Toggle active={dockDetail === "full"} onClick={() => setRankDockDetail("full")}>
              PENUH
            </Toggle>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">AURA</p>
            <div className="flex flex-wrap gap-2">
              <Toggle active={animateAll} onClick={() => setAnimateAll((value) => !value)}>
                GERAK SEMUA
              </Toggle>
              <Toggle active={choice === "auto"} onClick={() => setRankTierChoice("auto", side)}>
                OTOMATIS
              </Toggle>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {ranks.map((rank, index) => {
              const unlocked = index <= maxUnlocked;
              const active = unlocked && index === equipped;
              // Jangan animasikan otomatis frame yang sedang dipilih: animasi ledakan
              // saat status aktif berubah membuat foto berkedip saat ganti tema.
              const moving = animateAll || hovered === index;

              return (
                <button
                  key={rank.name}
                  type="button"
                  disabled={!unlocked}
                  aria-pressed={active}
                  aria-label={
                    unlocked
                      ? `Pasang aura ${rank.name}`
                      : `${rank.name} masih terkunci, butuh level ${rank.from}`
                  }
                  onClick={() => setRankTierChoice(index, side)}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered((current) => (current === index ? null : current))}
                  className={
                    "relative flex flex-col items-center overflow-visible rounded-2xl border px-2 pb-3 pt-[76px] transition-colors " +
                    (active
                      ? "border-[rgb(var(--fp-gold-bright)/0.8)] bg-[rgb(var(--fp-gold)/0.12)] "
                      : "border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-card-deep))] ") +
                    (unlocked
                      ? "hover:border-[rgb(var(--fp-gold)/0.5)]"
                      : "cursor-not-allowed")
                  }
                >
                  <div
                    className="relative"
                    style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
                  >
                    {unlocked ? (
                      <RankFrame
                        level={level}
                        tier={index}
                        side={side}
                        variant={variant}
                        still={!moving}
                        className="h-full w-full"
                        innerBackground="rgb(var(--fp-card-deep))"
                      >
                        <div className="flex h-full w-full items-center justify-center">
                          <ProfilePicture
                            photoSrc={photoSrc}
                            photoPositionX={profile.photoPositionX}
                            photoPositionY={profile.photoPositionY}
                            photoZoom={profile.photoZoom}
                            size={PREVIEW_SIZE}
                            className="shrink-0"
                          />
                        </div>
                      </RankFrame>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-full border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-dim))]">
                        <Lock size={20} />
                      </div>
                    )}
                  </div>

                  <p
                    className={
                      "mt-6 text-xs font-black " +
                      (unlocked ? "text-[rgb(var(--fp-text))]" : "text-[rgb(var(--fp-dim))]")
                    }
                  >
                    {rank.name}
                    <span className="ml-1 font-serif font-bold opacity-70">{rank.kanji}</span>
                  </p>
                  <p className="text-[10px] text-[rgb(var(--fp-dim))]">LV {rank.from}</p>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-[11px] text-[rgb(var(--fp-dim))]">
            {choice === "auto"
              ? "Otomatis: aura mengikuti rank tertinggimu."
              : "Aura dipasang manual. Pilih Otomatis untuk kembali mengikuti rank."}
          </p>
        </div>
      </div>
    </section>
  );
}