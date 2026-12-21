"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Lock, X } from "lucide-react";
import ProfilePicture from "@/components/ProfilePicture";
import { getProfilePhoto, PROFILE_PHOTO_UPDATED_EVENT } from "@/lib/profile-photo";
import {
  DEFAULT_PROFILE,
  getFudeProfile,
  getGachaXp,
  getLevelInfo,
  PROFILE_UPDATED_EVENT,
  RANKS,
  subscribeGachaXp,
  type FudeProfile,
} from "@/lib/gamification";
import {
  getFrameRarity,
  getGachaFrameMeta,
  getGachaFrameOwnershipSnapshot,
  getNewGachaFrameSnapshot,
  isGachaFrameOwned,
  isGachaFrameNew,
  clearGachaFrameNew,
  RARITY_FX,
  subscribeGachaFrameOwnership,
  subscribeNewGachaFrameOwnership,
  syncGachaFrameOwnershipToProfile,
} from "@/lib/gacha-rewards";
import RankFrame, {
  RANK_TIER_COUNT,
  UNLOCK_ALL_FRAMES,
  getMaxUnlockedTier,
  resolveSideTier,
  setRankDockDetail,
  setRankSide,
  setRankTierChoice,
  setRankVariant,
  useRankDockDetail,
  useRankSide,
  useRankTierChoice,
  useRankVariant,
  type RankSide,
} from "@/components/RankFrame";

/**
 * Pemilih bingkai di halaman profil: sisi (cahaya / gelap / cute / cyber / es), gaya sisi cahaya (cincin / aura),
 * dan aura mana yang dipasang dari rank yang sudah terbuka. Setiap kotak menampilkan bingkai
 * lengkap (sayap, lingkaran sihir, tanduk, dst.) dengan fotomu sendiri. Pilihan disimpan di browser ini.
 */

// Ukuran bingkai di tiap kotak (px). Ruang kosong di atas kotak dipakai untuk mahkota, tanduk, halo, dan api aura.
const PREVIEW_SIZE = 88;

const getGachaXpSnapshot = () => getGachaXp();
const getServerGachaXp = () => 0;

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
  // Tab tema hanya untuk melihat daftar; bingkai terpasang baru berubah saat dipilih.
  const [viewSide, setViewSide] = useState<RankSide>(side);
  const viewChoice = useRankTierChoice(viewSide);

  useEffect(() => {
    setViewSide(side);
  }, [side]);

  // Kepemilikan lama yang masih di cache browser dipindahkan ke profil (ikut sync database).
  useEffect(() => {
    syncGachaFrameOwnershipToProfile();
  }, []);

  const [profile, setProfile] = useState<FudeProfile>(DEFAULT_PROFILE);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  // Gerakan hanya jalan di kotak yang dipasang atau di-hover (supaya ringan); "Gerak semua" menyalakan semuanya.
  const [animateAll, setAnimateAll] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [previewTier, setPreviewTier] = useState<number | null>(null);

  useEffect(() => {
    if (previewTier === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewTier(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewTier]);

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

  useSyncExternalStore(subscribeGachaFrameOwnership, getGachaFrameOwnershipSnapshot, () => "");
  const newFrameSnapshot = useSyncExternalStore(subscribeNewGachaFrameOwnership, getNewGachaFrameSnapshot, () => "");
  const newFrameIds = useMemo(() => {
    try {
      const parsed = JSON.parse(newFrameSnapshot || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [newFrameSnapshot]);

  // Tanda "NEW" hilang otomatis setelah bingkai dilihat beberapa detik (hanya yang sedang ditampilkan).
  useEffect(() => {
    const visibleNewIds = newFrameIds.filter((id) => id.startsWith(`frame:${viewSide}:`));
    if (visibleNewIds.length === 0) return;
    const timers = visibleNewIds.map((id) =>
      window.setTimeout(() => clearGachaFrameNew(id), 4000)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [newFrameIds, viewSide]);
  // Berlangganan supaya daftar aura Cahaya langsung terbuka saat EXP Hadiah naik.
  // Nilai awal memakai snapshot server (0) agar hasil render klien sama dengan HTML server.
  const gachaXp = useSyncExternalStore(subscribeGachaXp, getGachaXpSnapshot, getServerGachaXp);
  const gachaInfo = getLevelInfo(gachaXp);
  const gachaLevel = gachaInfo.level;
  const equipped = resolveSideTier(level, choice, side, gachaLevel);
  const lightRanks = RANKS.slice(0, RANK_TIER_COUNT);
  const maxUnlocked = getMaxUnlockedTier(level, gachaLevel);
  const nextLightRank = lightRanks.find((rank) => rank.from > gachaLevel) ?? null;
  const items =
    viewSide === "light"
      ? lightRanks.map((rank, index) => ({
          index,
          name: rank.name,
          kanji: rank.kanji,
          rarity: getFrameRarity(index),
          unlocked: index <= maxUnlocked,
          from: rank.from as number,
          gachaOnly: false,
        }))
      : Array.from({ length: RANK_TIER_COUNT - 1 }, (_, i) => {
          const tier = i + 1;
          const meta = getGachaFrameMeta(viewSide, tier);
          return {
            index: tier,
            name: meta?.name ?? `Tier ${tier + 1}`,
            kanji: meta?.kanji ?? "",
            rarity: getFrameRarity(tier),
            unlocked: isGachaFrameOwned(viewSide, tier),
            from: 0,
            gachaOnly: true,
          };
        });
  const hasViewUnlocked = items.some((item) => item.unlocked);
  const totalCount = viewSide === "light" ? lightRanks.length : items.length;
  const ownedCount = viewSide === "light" ? Math.min(lightRanks.length, maxUnlocked + 1) : items.filter((item) => item.unlocked).length;
  const previewItem = previewTier !== null ? items.find((item) => item.index === previewTier) ?? null : null;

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
              Sisi Cahaya terbuka lewat level EXP Hadiah dari Gacha. Aura Gelap, Cute, Cyber, dan Angin hanya didapat lewat Gacha.
            </p>
          </div>
          <span className="rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-inset)/0.2)] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[rgb(var(--fp-muted))]">
            {ownedCount} / {totalCount} AURA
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
            <p className="prof-frames__label">TEMA</p>
            <div className="prof-frames__track">
              <Toggle active={viewSide === "light"} onClick={() => setViewSide("light")}>
                CAHAYA 光
              </Toggle>
              <Toggle active={viewSide === "dark"} onClick={() => setViewSide("dark")}>
                GELAP 闇
              </Toggle>
              <Toggle active={viewSide === "cute"} onClick={() => setViewSide("cute")}>
                CUTE 萌
              </Toggle>
              <Toggle active={viewSide === "cyber"} onClick={() => setViewSide("cyber")}>
                CYBER 電脳
              </Toggle>
              <Toggle active={viewSide === "ice"} onClick={() => setViewSide("ice")}>
                ANGIN 風
              </Toggle>
            </div>
          </div>

          {viewSide === "light" && (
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
              <Toggle
                active={viewChoice === "auto"}
                onClick={() => {
                  if (viewSide !== "light" && !hasViewUnlocked) return;
                  setRankSide(viewSide);
                  setRankTierChoice("auto", viewSide);
                }}
              >
                OTOMATIS
              </Toggle>
            </div>
          </div>

          {viewSide === "light" && (
            <div className="mb-4 rounded-xl border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-inset)/0.25)] px-3.5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-black tracking-[0.12em] text-[rgb(var(--fp-muted))]">
                <span>LEVEL HADIAH {gachaInfo.level}</span>
                <span className="tabular-nums">
                  {gachaInfo.currentExp} / {gachaInfo.requiredExp} EXP HADIAH
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-inset)/0.7)]"
                role="progressbar"
                aria-label="Level EXP Hadiah"
                aria-valuemin={0}
                aria-valuemax={gachaInfo.requiredExp}
                aria-valuenow={gachaInfo.currentExp}
              >
                <div
                  className="h-full rounded-full bg-[rgb(var(--fp-gold-bright))] transition-[width] duration-500"
                  style={{ width: `${gachaInfo.progressPercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-[rgb(var(--fp-muted))]">
                {nextLightRank
                  ? `Aura ${nextLightRank.name} terbuka di level hadiah ${nextLightRank.from}. Dapatkan EXP Hadiah dari XP Scroll di Gacha.`
                  : "Semua aura Cahaya sudah terbuka."}
              </p>
            </div>
          )}

          <div className="prof-frames__grid">
            {items.map((item) => {
              const unlocked = item.unlocked;
              const active = unlocked && viewSide === side && item.index === equipped;
              // Jangan animasikan otomatis frame yang sedang dipilih: animasi ledakan
              // saat status aktif berubah membuat foto berkedip saat ganti tema.
              const moving = animateAll || hovered === item.index;

              return (
                <button
                  key={`${viewSide}-${item.index}`}
                  type="button"
                  aria-pressed={active}
                  aria-label={
                    unlocked
                      ? `Pasang aura ${item.name}`
                      : item.gachaOnly
                        ? `${item.name} masih terkunci, buka pratinjau; dapatkan lewat Gacha`
                        : `${item.name} masih terkunci, buka pratinjau; butuh level hadiah ${item.from}`
                  }
                  onClick={() => {
                    if (unlocked) {
                      setRankSide(viewSide);
                      setRankTierChoice(item.index, viewSide);
                    } else setPreviewTier(item.index);
                  }}
                  onMouseEnter={() => {
                    setHovered(item.index);
                    if (item.gachaOnly && isGachaFrameNew(viewSide as "dark" | "cute" | "cyber" | "ice", item.index)) {
                      clearGachaFrameNew(`frame:${viewSide}:${item.index}`);
                    }
                  }}
                  onMouseLeave={() => setHovered((current) => (current === item.index ? null : current))}
                  data-rarity={item.rarity}
                  style={{ "--i": item.index, "--rarity-color": RARITY_FX[item.rarity].css } as CSSProperties}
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
                      <RankFrame
                        level={level}
                        tier={item.index}
                        side={viewSide}
                        variant={variant}
                        still={unlocked ? !moving : true}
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
                      {!unlocked && (
                        <div className="prof-frame-card__lock prof-frame-card__lock--overlay">
                          <Lock size={22} />
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="prof-frame-card__name">
                    {item.name}
                    <span className="prof-frame-card__kanji">{item.kanji}</span>
                  </p>
                  <div className="prof-frame-card__meta">
                    <span
                      className="prof-frame-card__rarity"
                      style={{ color: RARITY_FX[item.rarity].css }}
                    >
                      {RARITY_FX[item.rarity].label}
                    </span>
                    <span className="prof-frame-card__lv">
                      {unlocked ? "" : <Lock size={9} />}
                      {item.gachaOnly ? "GACHA" : `LV ${item.from}`}
                    </span>
                    {active && <span className="prof-frame-card__used">DIPAKAI</span>}
                    {item.gachaOnly && isGachaFrameNew(viewSide as "dark" | "cute" | "cyber" | "ice", item.index) && (
                      <span className="prof-frame-card__new">NEW</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="prof-frames__note">
            {viewSide === "light"
              ? viewChoice === "auto"
                ? "Otomatis: aura mengikuti level EXP Hadiah tertinggimu. Pilih bingkai untuk memakainya."
                : "Aura dipasang manual. Pilih Otomatis untuk kembali mengikuti rank."
              : "Aura Gelap, Cute, Cyber, dan Angin hanya didapat dari Gacha. Pilih bingkai untuk memakainya; tab tema hanya melihat daftar."}
          </p>
        </div>
      </div>

      {previewItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="presentation"
            onClick={() => setPreviewTier(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Pratinjau ${previewItem.name}`}
              onClick={(event) => event.stopPropagation()}
              className="relative flex w-full max-w-[330px] flex-col items-center rounded-3xl border border-[rgb(var(--fp-gold)/0.45)] bg-[rgb(var(--fp-card-deep))] px-5 pb-5 pt-5 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
            >
              <button
                type="button"
                onClick={() => setPreviewTier(null)}
                aria-label="Tutup pratinjau"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[rgb(var(--fp-line)/0.18)] text-[rgb(var(--fp-muted))] transition hover:border-[rgb(var(--fp-gold)/0.5)] hover:text-[rgb(var(--fp-text))]"
              >
                <X size={16} />
              </button>
              <p className="relative z-10 rounded-full bg-black/55 px-3 py-1 text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))] backdrop-blur-sm">
                PRATINJAU • 枠
              </p>
              <div className="prof-frame-card__stage" style={{ height: 236, marginBottom: 0 }}>
                <div className="prof-frame-card__preview" style={{ width: 160, height: 160 }}>
                  <RankFrame
                    level={level}
                    tier={previewItem.index}
                    side={viewSide}
                    variant={variant}
                    still={false}
                    className="h-full w-full"
                    innerBackground="rgb(var(--fp-card-deep))"
                  >
                    <div className="flex h-full w-full items-center justify-center">
                      <ProfilePicture
                        photoSrc={photoSrc}
                        photoPositionX={profile.photoPositionX}
                        photoPositionY={profile.photoPositionY}
                        photoZoom={profile.photoZoom}
                        size={160}
                        className="shrink-0"
                      />
                    </div>
                  </RankFrame>
                </div>
              </div>
              <p
                className="prof-frame-card__name prof-preview-name relative z-10 text-base"
                data-rarity={previewItem.rarity}
                style={{ "--rarity-color": RARITY_FX[previewItem.rarity].css } as CSSProperties}
              >
                {previewItem.name}
                <span className="prof-frame-card__kanji">{previewItem.kanji}</span>
              </p>
              <div className="prof-frame-card__meta relative z-10">
                <span
                  className="prof-frame-card__rarity"
                  style={{ color: RARITY_FX[previewItem.rarity].css }}
                >
                  {RARITY_FX[previewItem.rarity].label}
                </span>
                <span className="prof-frame-card__lv">
                  {previewItem.unlocked ? "" : <Lock size={9} />}
                  {previewItem.gachaOnly ? "GACHA" : `LV ${previewItem.from}`}
                </span>
                {!previewItem.unlocked && <span className="prof-frame-card__used">TERKUNCI</span>}
              </div>
              <p className="relative z-10 mt-3 text-[11px] leading-relaxed text-[rgb(var(--fp-muted))]">
                {previewItem.unlocked
                  ? "Pratinjau animasi penuh bingkai ini."
                  : previewItem.gachaOnly
                    ? "Pratinjau animasi penuh. Dapatkan bingkai ini lewat Gacha untuk memakainya."
                    : `Pratinjau animasi penuh. Terbuka saat level hadiah ${previewItem.from}.`}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
