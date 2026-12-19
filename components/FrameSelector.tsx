"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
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
 * Pemilih bingkai di halaman profil: sisi (cahaya / gelap / cute), gaya sisi cahaya (cincin / aura),
 * dan aura mana yang dipasang dari rank yang sudah terbuka. Setiap kotak menampilkan bingkai
 * lengkap (sayap, lingkaran sihir, tanduk, dst.) dengan fotomu sendiri. Pilihan disimpan di browser ini.
 */

// Ukuran bingkai di tiap kotak (px). Ruang kosong di atas kotak dipakai untuk mahkota, tanduk, halo, dan api aura.
const PREVIEW_SIZE = 88;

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
      className="prof-toggle"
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
    <section className="prof-frames prof-reveal p-5 md:p-7">
      <div aria-hidden="true" className="prof-frames__kanji">
        枠
      </div>

      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))]">
              BINGKAI • 枠
            </p>
            <h3 className="mt-1 text-xl font-black text-[rgb(var(--fp-text))]">
              Bingkai &amp; Aura
            </h3>
            <p className="mt-1 max-w-xl text-xs text-[rgb(var(--fp-muted))]">
              Pilih sisi dan aura dari rank yang sudah kamu buka. Hasilnya langsung terlihat di avatarmu.
            </p>
          </div>
          <span className="rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-inset)/0.2)] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[rgb(var(--fp-muted))]">
            {equipped + 1} / {ranks.length} AURA
          </span>
        </div>

        {UNLOCK_ALL_FRAMES && (
          <p className="prof-frames__badge">
            <span className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-gold-bright))]" />
            Mode pratinjau: semua bingkai dibuka sementara.
          </p>
        )}

        <div className="prof-frames__controls">
          <div className="prof-frames__group">
            <p className="prof-frames__label">SISI</p>
            <div className="prof-frames__track">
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
            <div className="prof-frames__group">
              <p className="prof-frames__label">GAYA</p>
              <div className="prof-frames__track">
                <Toggle active={variant === "ring"} onClick={() => setRankVariant("ring")}>
                  CINCIN
                </Toggle>
                <Toggle active={variant === "aura"} onClick={() => setRankVariant("aura")}>
                  AURA
                </Toggle>
              </div>
            </div>
          )}

          <div className="prof-frames__group">
            <p className="prof-frames__label">AURA DI DOCK</p>
            <div className="prof-frames__track">
              <Toggle active={dockDetail === "simple"} onClick={() => setRankDockDetail("simple")}>
                SIMPEL
              </Toggle>
              <Toggle active={dockDetail === "full"} onClick={() => setRankDockDetail("full")}>
                PENUH
              </Toggle>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="prof-frames__label !mb-0">DAFTAR AURA</p>
            <div className="flex flex-wrap gap-2">
              <Toggle active={animateAll} onClick={() => setAnimateAll((value) => !value)}>
                GERAK SEMUA
              </Toggle>
              <Toggle active={choice === "auto"} onClick={() => setRankTierChoice("auto", side)}>
                OTOMATIS
              </Toggle>
            </div>
          </div>

          <div className="prof-frames__grid">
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
                  style={{ "--i": index } as CSSProperties}
                  className={
                    "prof-frame-card" +
                    (active ? " is-active" : "") +
                    (unlocked ? "" : " is-locked")
                  }
                >
                  <div className="prof-frame-card__stage">
                    <div
                      className="prof-frame-card__preview"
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
                        <div className="prof-frame-card__lock">
                          <Lock size={22} />
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="prof-frame-card__name">
                    {rank.name}
                    <span className="prof-frame-card__kanji">{rank.kanji}</span>
                  </p>
                  <div className="prof-frame-card__meta">
                    <span className="prof-frame-card__lv">
                      {unlocked ? "" : <Lock size={9} />}
                      LV {rank.from}
                    </span>
                    {active && <span className="prof-frame-card__used">DIPAKAI</span>}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="prof-frames__note">
            {choice === "auto"
              ? "Otomatis: aura mengikuti rank tertinggimu."
              : "Aura dipasang manual. Pilih Otomatis untuk kembali mengikuti rank."}
          </p>
        </div>
      </div>
    </section>
  );
}
