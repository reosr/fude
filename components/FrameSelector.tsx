"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Lock, X } from "lucide-react";
import ProfilePicture from "@/components/ProfilePicture";
import { getProfilePhotoSnapshot, PROFILE_PHOTO_UPDATED_EVENT } from "@/lib/profile-photo";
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
import "./frame-selector-new.css";
import { setAuraModalOpen } from "@/lib/use-aura-pause";
import { AuraPreviewScaleProvider } from "@/components/aura-preview-scale";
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
  type RankDockDetail,
  type RankSide,
} from "@/components/RankFrame";
import type { Rarity } from "@/lib/gacha-rewards";

/**
 * Pemilih bingkai di halaman profil: sisi (cahaya / gelap / cute / cyber / es), gaya sisi cahaya (cincin / aura),
 * dan aura mana yang dipasang dari rank yang sudah terbuka. Setiap kotak menampilkan bingkai
 * lengkap (sayap, lingkaran sihir, tanduk, dst.) dengan fotomu sendiri. Pilihan disimpan di browser ini.
 */

// Ukuran bingkai di tiap kotak (px). Ruang kosong di atas kotak dipakai untuk mahkota, tanduk, halo, dan api aura.
const PREVIEW_SIZE = 88;
// Skala resolusi kanvas aura khusus pratinjau modal supaya WebGL lebih ringan.
const PREVIEW_AURA_SCALE = 0.7;
// Kartu dipasang beberapa per gelombang (saat idle) supaya dialog terbuka tanpa satu longtask besar.
const GRID_BATCH = 2;
// Setelah bingkai live siap, gelombang berikutnya tetap kecil agar grid tidak berat mendadak.
const GRID_BATCH_READY = 3;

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

type FrameItem = {
  index: number;
  name: string;
  kanji: string;
  rarity: Rarity;
  unlocked: boolean;
  from: number;
  gachaOnly: boolean;
};

type FrameCardProps = {
  item: FrameItem;
  side: RankSide;
  active: boolean;
  isNew: boolean;
  photoSrc: string | null;
  photoPositionX?: number;
  photoPositionY?: number;
  photoZoom?: number;
  onSelect: (item: FrameItem) => void;
};

// Kartu individual di-memo: saat batch berikutnya masuk, kartu lama tidak ikut dirender ulang.
const FrameCard = memo(function FrameCard({
  item,
  side,
  active,
  isNew,
  photoSrc,
  photoPositionX,
  photoPositionY,
  photoZoom,
  onSelect,
}: FrameCardProps) {
  const unlocked = item.unlocked;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={
        unlocked
          ? `Pasang aura ${item.name}`
          : item.gachaOnly
            ? `${item.name} masih terkunci, buka pratinjau; dapatkan lewat Gacha`
            : `${item.name} masih terkunci, buka pratinjau; butuh level hadiah ${item.from}`
      }
      onClick={() => onSelect(item)}
      onMouseEnter={() => {
        if (isNew && side !== "light") {
          clearGachaFrameNew(`frame:${side as "dark" | "cute" | "cyber" | "ice"}:${item.index}`);
        }
      }}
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
          <ProfilePicture photoSrc={photoSrc} photoPositionX={photoPositionX} photoPositionY={photoPositionY} photoZoom={photoZoom} size={PREVIEW_SIZE} className="shrink-0" eager={false} />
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
        {isNew && <span className="fsx-card__new">BARU</span>}
        {active && <span className="fsx-card__used">DIPAKAI</span>}
      </span>
    </button>
  );
});

type FrameGridProps = {
  items: FrameItem[];
  side: RankSide;
  viewSide: RankSide;
  equipped: number;
  /** true setelah bingkai live tab ini siap; selama menunggu, batch kartu tetap kecil. */
  ready: boolean;
  photoSrc: string | null;
  photoPositionX?: number;
  photoPositionY?: number;
  photoZoom?: number;
  onSelect: (item: FrameItem) => void;
};

// Grid dipasang bertahap: batch pertama langsung, sisanya menyusul saat browser idle.
// State batch tinggal di sini supaya penambahan kartu tidak merender ulang seluruh dialog.
function FrameGrid({
  items,
  side,
  viewSide,
  equipped,
  ready,
  photoSrc,
  photoPositionX,
  photoPositionY,
  photoZoom,
  onSelect,
}: FrameGridProps) {
  const [gridState, setGridState] = useState<{ key: RankSide; limit: number }>({
    key: viewSide,
    limit: GRID_BATCH,
  });
  const fallbackLimit = ready ? Math.min(items.length, GRID_BATCH_READY) : GRID_BATCH;
  const cardLimit = gridState.key === viewSide ? gridState.limit : fallbackLimit;
  const shownCount = Math.min(cardLimit, items.length);

  useEffect(() => {
    if (cardLimit >= items.length) return;
    let cancelled = false;
    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    let timer = 0;
    const grow = () => {
      if (cancelled) return;
      setGridState((prev) => {
        const base = prev.key === viewSide ? prev.limit : fallbackLimit;
        const step = ready ? GRID_BATCH_READY : GRID_BATCH;
        return { key: viewSide, limit: Math.min(items.length, base + step) };
      });
    };
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleId = idleWindow.requestIdleCallback(grow, { timeout: 300 });
    } else {
      timer = window.setTimeout(grow, 60);
    }
    return () => {
      cancelled = true;
      if (idleId && typeof idleWindow.cancelIdleCallback === "function") {
        idleWindow.cancelIdleCallback(idleId);
      }
      if (timer) window.clearTimeout(timer);
    };
  }, [viewSide, cardLimit, items.length, fallbackLimit, ready]);

  return (
    <div className="fsx-grid">
      {items.slice(0, shownCount).map((item) => (
        <FrameCard
          key={`${viewSide}-${item.index}`}
          item={item}
          side={viewSide}
          active={item.unlocked && viewSide === side && item.index === equipped}
          isNew={
            item.gachaOnly &&
            isGachaFrameNew(viewSide as "dark" | "cute" | "cyber" | "ice", item.index)
          }
          photoSrc={photoSrc}
          photoPositionX={photoPositionX}
          photoPositionY={photoPositionY}
          photoZoom={photoZoom}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export default function FrameSelector({ level }: { level: number }) {
  const side = useRankSide();
  const variant = useRankVariant();
  const dockDetail = useRankDockDetail();
  const choice = useRankTierChoice();
  // Tab tema hanya untuk melihat daftar; bingkai terpasang baru berubah saat dipilih.
  const [viewSideOverride, setViewSideOverride] = useState<{
    base: RankSide;
    value: RankSide;
  } | null>(null);
  const viewSide =
    viewSideOverride && viewSideOverride.base === side ? viewSideOverride.value : side;
  const setViewSide = (next: RankSide) =>
    setViewSideOverride({ base: side, value: next });
  const viewChoice = useRankTierChoice(viewSide);

  // Kepemilikan lama yang masih di cache browser dipindahkan ke profil (ikut sync database).
  useEffect(() => {
    syncGachaFrameOwnershipToProfile();
  }, []);

  // Selama pemilih bingkai terbuka, aura di belakangnya (mis. dock) dijeda.
  useEffect(() => {
    setAuraModalOpen(true);
    return () => setAuraModalOpen(false);
  }, []);

  const [profile, setProfile] = useState<FudeProfile>(DEFAULT_PROFILE);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [previewTier, setPreviewTier] = useState<number | null>(null);
  // Crossfade halus saat mode pratinjau (simpel/penuh) berganti: bingkai lama
  // memudar keluar sementara bingkai baru muncul perlahan di posisi yang sama.
  const [previewMode, setPreviewMode] = useState<RankDockDetail>(dockDetail);
  const [leavingMode, setLeavingMode] = useState<RankDockDetail | null>(null);

  // Pratinjau live (WebGL) baru dipasang setelah dialog sempat tampil & idle.
  // Diulang setiap pindah tab, supaya perpindahan tab tidak menanggung kompilasi shader
  // + mount bingkai berat secara mendadak. Ganti mode tidak mengulang karena bingkai
  // live yang sama cukup diperbarui propertinya.
  const previewKey = viewSide;
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const hasReadyOnceRef = useRef(false);
  useEffect(() => {
    let cancelled = false;
    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    let timer = 0;
    const show = () => {
      if (cancelled) return;
      cancelled = true;
      hasReadyOnceRef.current = true;
      setReadyKey(previewKey);
    };
    const queueIdle = () => {
      if (cancelled) return;
      if (typeof idleWindow.requestIdleCallback === "function") {
        idleId = idleWindow.requestIdleCallback(show, { timeout: 300 });
      } else {
        timer = window.setTimeout(show, 60);
      }
    };
    // Buka pertama beri waktu animasi dialog selesai dulu; pindah tab cukup jeda pendek.
    timer = window.setTimeout(queueIdle, hasReadyOnceRef.current ? 120 : 450);
    return () => {
      cancelled = true;
      if (idleId && typeof idleWindow.cancelIdleCallback === "function") {
        idleWindow.cancelIdleCallback(idleId);
      }
      if (timer) window.clearTimeout(timer);
    };
  }, [previewKey]);
  const stageReady = readyKey === previewKey;

  const changePreviewMode = (next: RankDockDetail) => {
    if (next !== previewMode) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPreviewMode(next);
        setLeavingMode(null);
      } else {
        setLeavingMode(previewMode);
        setPreviewMode(next);
      }
    }
    setRankDockDetail(next);
  };

  // Ikuti perubahan mode dari luar panel (mis. dock di bottom nav atau sinkronisasi).
  useEffect(() => {
    if (previewMode === dockDetail) return;
    const frame = window.requestAnimationFrame(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPreviewMode(dockDetail);
        setLeavingMode(null);
      } else {
        setLeavingMode(previewMode);
        setPreviewMode(dockDetail);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dockDetail, previewMode]);

  useEffect(() => {
    if (leavingMode === null) return;
    const timer = window.setTimeout(() => setLeavingMode(null), 360);
    return () => window.clearTimeout(timer);
  }, [leavingMode]);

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
    let photoKey: string | null | undefined = undefined;

    const refreshPhoto = async () => {
      try {
        const snapshot = await getProfilePhotoSnapshot();
        if (!active) return;
        if (snapshot.key === photoKey) return;
        photoKey = snapshot.key;
        const previous = photoUrl;
        photoUrl = snapshot.blob ? URL.createObjectURL(snapshot.blob) : null;
        setPhotoSrc(photoUrl);
        if (previous) {
          window.setTimeout(() => URL.revokeObjectURL(previous), 1500);
        }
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
  const previewItem =
    items.find((item) => item.index === previewTier) ??
    items.find((item) => item.index === equipped) ??
    items[0];

  const handleSelect = useCallback(
    (item: FrameItem) => {
      if (item.unlocked) {
        setRankSide(viewSide);
        setRankTierChoice(item.index, viewSide);
        setPreviewTier(item.index);
      } else setPreviewTier(item.index);
    },
    [viewSide]
  );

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

        <div className="fsx-seg" role="group" aria-label="Tampilan aura bingkai">
          <span className="fsx-seg__cap">Tampilan</span>
          <button
            type="button"
            aria-pressed={dockDetail === "simple"}
            onClick={() => changePreviewMode("simple")}
            className="fsx-seg__btn"
          >
            Simpel
          </button>
          <button
            type="button"
            aria-pressed={dockDetail === "full"}
            onClick={() => changePreviewMode("full")}
            className="fsx-seg__btn"
          >
            Penuh
          </button>
        </div>

        <div className="fsx-actions">
          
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

      {previewItem && (
        <div className="fsn-stage" style={{ "--rarity-color": RARITY_FX[previewItem.rarity].css } as CSSProperties}>
          <div className="fsn-stage__stack">
            <AuraPreviewScaleProvider value={PREVIEW_AURA_SCALE}>
              {stageReady ? (
                <>
                  {leavingMode && (
                    <div
                      key={`leave-${viewSide}-${previewItem.index}-${leavingMode}`}
                      className="fsn-stage__frame fsn-stage__frame--leave"
                      aria-hidden="true"
                    >
                      <RankFrame level={level} tier={previewItem.index} side={viewSide} variant={variant} compact={leavingMode === "simple"} still className="h-full w-full" innerBackground="rgb(var(--fp-card-deep))">
                        <span className="flex h-full w-full items-center justify-center">
                          <ProfilePicture photoSrc={photoSrc} photoPositionX={profile.photoPositionX} photoPositionY={profile.photoPositionY} photoZoom={profile.photoZoom} size={150} className="shrink-0" eager={false} />
                        </span>
                      </RankFrame>
                    </div>
                  )}
                  <div
                    key={viewSide}
                    className="fsn-stage__frame"
                  >
                    <RankFrame level={level} tier={previewItem.index} side={viewSide} variant={variant} compact={previewMode === "simple"} still={false} className="h-full w-full" innerBackground="rgb(var(--fp-card-deep))">
                      <span className="flex h-full w-full items-center justify-center">
                        <ProfilePicture photoSrc={photoSrc} photoPositionX={profile.photoPositionX} photoPositionY={profile.photoPositionY} photoZoom={profile.photoZoom} size={150} className="shrink-0" eager={false} />
                      </span>
                    </RankFrame>
                  </div>
                </>
              ) : (
                // Placeholder ringan dulu: dialog langsung terlihat, bingkai WebGL menyusul saat idle.
                <div
                  key={`placeholder-${viewSide}`}
                  className="fsn-stage__frame fsn-stage__frame--fallback"
                  aria-hidden="true"
                >
                  <span className="fsn-fallback">
                    <ProfilePicture photoSrc={photoSrc} photoPositionX={profile.photoPositionX} photoPositionY={profile.photoPositionY} photoZoom={profile.photoZoom} size={150} className="shrink-0" eager={false} />
                  </span>
                </div>
              )}
            </AuraPreviewScaleProvider>
          </div>
          <p className="fsn-stage__name font-mincho">{previewItem.kanji} {previewItem.name}</p>
          <p className="fsn-stage__info">
            {RARITY_FX[previewItem.rarity].label}
            {previewItem.unlocked ? "" : previewItem.gachaOnly ? " · Terkunci, dapatkan lewat Gacha" : ` · Terkunci sampai level hadiah ${previewItem.from}`}
          </p>
        </div>
      )}

      <FrameGrid
        items={items}
        side={side}
        viewSide={viewSide}
        equipped={equipped}
        ready={stageReady}
        photoSrc={photoSrc}
        photoPositionX={profile.photoPositionX}
        photoPositionY={profile.photoPositionY}
        photoZoom={profile.photoZoom}
        onSelect={handleSelect}
      />

      <p className="fsx-note">
        {viewSide === "light"
          ? viewChoice === "auto"
            ? "Otomatis: aura mengikuti level EXP Hadiah tertinggimu. Pilih bingkai untuk memakainya."
            : "Aura dipasang manual. Pilih Otomatis untuk kembali mengikuti rank."
          : "Aura Gelap, Cute, Cyberpunk, dan Angin hanya didapat dari Gacha. Pilih bingkai untuk memakainya; tab tema hanya melihat daftar."}
      </p>

      
    </section>
  );
}