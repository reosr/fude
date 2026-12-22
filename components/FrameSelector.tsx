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
    <section className="fsx">
      <div className="fsx-top">
        <div className="min-w-0">
          <p className="fsx-kicker">BINGKAI &amp; AURA • 枠</p>
          <p className="fsx-count">
            <b>{ownedCount}</b> / {totalCount} aura terbuka
          </p>
        </div>
        {UNLOCK_ALL_FRAMES && (
          <p className="fsx-badge">
            <span aria-hidden="true" />
            Semua bingkai dibuka sementara
          </p>
        )}
      </div>

      <div className="fsx-sides" role="group" aria-label="Pilih tema bingkai">
        {(
          [
            ["light", "光", "Cahaya"],
            ["dark", "闇", "Gelap"],
            ["cute", "萌", "Cute"],
            ["cyber", "電", "Cyberpunk"],
            ["ice", "風", "Angin"],
          ] as [RankSide, string, string][]
        ).map(([id, kanji, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={viewSide === id}
            onClick={() => setViewSide(id)}
            data-side={id}
            className={`fsx-side${viewSide === id ? " is-active" : ""}`}
          >
            <span aria-hidden="true" className="fsx-side__kanji font-mincho">
              {kanji}
            </span>
            <span className="fsx-side__label">{label}</span>
          </button>
        ))}
      </div>

      <div className="fsx-tools">
        {viewSide === "light" && (
          <div className="fsx-seg" role="group" aria-label="Gaya bingkai cahaya">
            <span className="fsx-seg__cap">Gaya</span>
            <button
              type="button"
              aria-pressed={variant === "ring"}
              onClick={() => setRankVariant("ring")}
              className="fsx-seg__btn"
            >
              Cincin
            </button>
            <button
              type="button"
              aria-pressed={variant === "aura"}
              onClick={() => setRankVariant("aura")}
              className="fsx-seg__btn"
            >
              Aura
            </button>
          </div>
        )}

        <div className="fsx-seg" role="group" aria-label="Aura di dock">
          <span className="fsx-seg__cap">Dock</span>
          <button
            type="button"
            aria-pressed={dockDetail === "simple"}
            onClick={() => setRankDockDetail("simple")}
            className="fsx-seg__btn"
          >
            Simpel
          </button>
          <button
            type="button"
            aria-pressed={dockDetail === "full"}
            onClick={() => setRankDockDetail("full")}
            className="fsx-seg__btn"
          >
            Penuh
          </button>
        </div>

        <div className="fsx-actions">
          <button
            type="button"
            aria-pressed={animateAll}
            onClick={() => setAnimateAll((value) => !value)}
            className="fsx-action"
          >
            Gerak semua
          </button>
          <button
            type="button"
            aria-pressed={viewChoice === "auto"}
            onClick={() => {
              if (viewSide !== "light" && !hasViewUnlocked) return;
              setRankSide(viewSide);
              setRankTierChoice("auto", viewSide);
            }}
            className="fsx-action"
          >
            Otomatis
          </button>
        </div>
      </div>

      {viewSide === "light" && (
        <div className="fsx-level">
          <span aria-hidden="true" className="fsx-level__lv font-mincho">
            {gachaInfo.level}
          </span>
          <div className="min-w-0 flex-1">
            <div className="fsx-level__row">
              <p className="fsx-level__cap">LEVEL HADIAH {gachaInfo.level}</p>
              <p className="fsx-level__exp tabular-nums">
                {gachaInfo.currentExp} / {gachaInfo.requiredExp} EXP
              </p>
            </div>
            <div
              className="fsx-level__bar"
              role="progressbar"
              aria-label="Level EXP Hadiah"
              aria-valuemin={0}
              aria-valuemax={gachaInfo.requiredExp}
              aria-valuenow={gachaInfo.currentExp}
            >
              <span style={{ width: `${gachaInfo.progressPercent}%` }} />
            </div>
            <p className="fsx-level__hint">
              {nextLightRank
                ? `Aura ${nextLightRank.name} terbuka di level hadiah ${nextLightRank.from}. Dapatkan EXP Hadiah dari XP Scroll di Gacha.`
                : "Semua aura Cahaya sudah terbuka."}
            </p>
          </div>
        </div>
      )}

      <div className="fsx-grid">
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
                  style={
                    {
                      "--i": item.index,
                      "--rarity-color": RARITY_FX[item.rarity].css,
                    } as CSSProperties
                  }
                  className={
                    "fsx-card" +
                    (active ? " is-active" : "") +
                    (unlocked ? "" : " is-locked")
                  }
                >
                  <span aria-hidden="true" className="fsx-card__beam" />
                  {active && (
                    <span aria-hidden="true" className="fsx-card__stamp font-mincho">
                      使
                    </span>
                  )}
                  <span className="fsx-card__stage">
                    <span aria-hidden="true" className="fsx-card__halo" />
                    <span
                      className="fsx-card__preview"
                      style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
                    >
                      {/* Aura penuh hanya untuk kartu yang disorot atau dipakai, supaya tidak berat. */}
                      {moving || active ? (
                      <RankFrame
                        level={level}
                        tier={item.index}
                        side={viewSide}
                        variant={variant}
                        still={unlocked ? !moving : true}
                        className="h-full w-full"
                        innerBackground="rgb(var(--fp-card-deep))"
                      >
                        <span className="flex h-full w-full items-center justify-center">
                          <ProfilePicture
                            photoSrc={photoSrc}
                            photoPositionX={profile.photoPositionX}
                            photoPositionY={profile.photoPositionY}
                            photoZoom={profile.photoZoom}
                            size={PREVIEW_SIZE}
                            className="shrink-0"
                          />
                        </span>
                      </RankFrame>
                      ) : (
                        <ProfilePicture
                          photoSrc={photoSrc}
                          photoPositionX={profile.photoPositionX}
                          photoPositionY={profile.photoPositionY}
                          photoZoom={profile.photoZoom}
                          size={PREVIEW_SIZE}
                          className="shrink-0"
                        />
                      )}
                      {!unlocked && (
                        <span className="fsx-card__lock">
                          <Lock size={18} />
                        </span>
                      )}
                    </span>
                  </span>

                  <span className="fsx-card__name">
                    {item.name}
                    <span className="fsx-card__kanji">{item.kanji}</span>
                  </span>
                  <span className="fsx-card__meta">
                    <span
                      className="fsx-card__rarity"
                      style={{ color: RARITY_FX[item.rarity].css }}
                    >
                      {RARITY_FX[item.rarity].label}
                    </span>
                    <span className="fsx-card__lv">
                      {unlocked ? "" : <Lock size={9} />}
                      {item.gachaOnly ? "Gacha" : `Lv ${item.from}`}
                    </span>
                    {item.gachaOnly &&
                      isGachaFrameNew(
                        viewSide as "dark" | "cute" | "cyber" | "ice",
                        item.index
                      ) && <span className="fsx-card__new">BARU</span>}
                    {active && (
                      <span className="fsx-card__used">DIPAKAI</span>
                    )}
                  </span>
                </button>
              );
            })}
      </div>

      <p className="fsx-note">
        {viewSide === "light"
          ? viewChoice === "auto"
            ? "Otomatis: aura mengikuti level EXP Hadiah tertinggimu. Pilih bingkai untuk memakainya."
            : "Aura dipasang manual. Pilih Otomatis untuk kembali mengikuti rank."
          : "Aura Gelap, Cute, Cyberpunk, dan Angin hanya didapat dari Gacha. Pilih bingkai untuk memakainya; tab tema hanya melihat daftar."}
      </p>

      {previewItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fsx-pop-back"
            role="presentation"
            onClick={() => setPreviewTier(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Pratinjau ${previewItem.name}`}
              onClick={(event) => event.stopPropagation()}
              className="fsx-pop"
            >
              <button
                type="button"
                onClick={() => setPreviewTier(null)}
                aria-label="Tutup pratinjau"
                className="fsx-pop__close"
              >
                <X size={16} />
              </button>
              <p className="fsx-pop__kicker">PRATINJAU • 枠</p>
              <div className="fsx-pop__stage">
                <div className="fsx-pop__frame">
                  <RankFrame
                    level={level}
                    tier={previewItem.index}
                    side={viewSide}
                    variant={variant}
                    still={false}
                    className="h-full w-full"
                    innerBackground="rgb(var(--fp-card-deep))"
                  >
                    <span className="flex h-full w-full items-center justify-center">
                      <ProfilePicture
                        photoSrc={photoSrc}
                        photoPositionX={profile.photoPositionX}
                        photoPositionY={profile.photoPositionY}
                        photoZoom={profile.photoZoom}
                        size={160}
                        className="shrink-0"
                      />
                    </span>
                  </RankFrame>
                </div>
              </div>
              <p
                className="fsx-pop__name"
                style={
                  {
                    "--rarity-color": RARITY_FX[previewItem.rarity].css,
                  } as CSSProperties
                }
              >
                {previewItem.name}
                <span className="fsx-pop__kanji">{previewItem.kanji}</span>
              </p>
              <div className="fsx-pop__meta">
                <span
                  className="fsx-card__rarity"
                  style={{ color: RARITY_FX[previewItem.rarity].css }}
                >
                  {RARITY_FX[previewItem.rarity].label}
                </span>
                <span className="fsx-card__lv">
                  {previewItem.unlocked ? "" : <Lock size={9} />}
                  {previewItem.gachaOnly ? "Gacha" : `Lv ${previewItem.from}`}
                </span>
                {!previewItem.unlocked && (
                  <span className="fsx-pop__locked">TERKUNCI</span>
                )}
              </div>
              <p className="fsx-pop__note">
                {previewItem.unlocked
                  ? "Pratinjau animasi penuh bingkai ini."
                  : previewItem.gachaOnly
                    ? "Pratinjau animasi penuh. Dapatkan bingkai ini lewat Gacha untuk memakainya."
                    : `Pratinjau animasi penuh. Terbuka saat level hadiah ${previewItem.from}.`}
              </p>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}