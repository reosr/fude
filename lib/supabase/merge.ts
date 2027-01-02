import { DEFAULT_PROFILE, isFudeThemeId, RANKS, XP_KEY } from "../gamification";
import { normalizePlayerName } from "../player-name";
import { isMemorizedVocabKey } from "../vocab-identity";
import type {
  FudeProfile,
  FudeXpEvent,
} from "../gamification";
import type { IrodoriProgress, IrodoriRating } from "../irodori-progress";
import type {
  LessonBabProgress,
  LessonPatternProgress,
  LessonSessionsProgress,
} from "../lesson-session-progress";
import type { StudyProgress } from "../study-progress";
import type {
  GachaSyncData,
  LocalFudeSnapshot,
  LocalJlptResult,
} from "./sync";
import type { CloudFudeData } from "./read-cloud";
import type { PendingSyncChange } from "./events";

// Sama dengan MEMORIZED_KEY di lib/memorized.ts.
const MEMORIZED_KEY = "fude_memorized";

export interface MergedFudeData {
  profile: FudeProfile;
  currentBab: number;
  totalXp: number;
  xpBase: number;
  xpEvents: FudeXpEvent[];
  xpRewards: string[];
  tokenBalance: number;
  tokenRewards: string[];
  tokenSpends: string[];
  memorizedKanji: string[];
  jlptResults: LocalJlptResult[];
  irodoriProgress: IrodoriProgress;
  studyProgress: StudyProgress;
  gachaData: GachaSyncData;
}

function mergeUnique(...arrays: string[][]): string[] {
  return Array.from(new Set(arrays.flat()));
}

function normalizeOwnedGachaFrames(...values: unknown[]): string[] {
  const ids = new Set<string>();
  for (const value of values) {
    if (!Array.isArray(value)) continue;
    for (const raw of value) {
      if (typeof raw !== "string") continue;
      const match = /^frame:(?:dark|cute|cyber|ice):(\d+)$/.exec(raw);
      if (!match) continue;
      const tier = Number(match[1]);
      if (Number.isInteger(tier) && tier >= 1 && tier < RANKS.length) ids.add(raw);
    }
  }
  return Array.from(ids).sort();
}

function safeNumber(value: unknown, fallback: number): number {
  const number = Number(value);

  return Number.isSafeInteger(number) && number >= 0
    ? number
    : fallback;
}

function normalizeForCompare(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalizeForCompare);
  }

  if (value !== null && typeof value === "object") {
    const object = value as Record<string, unknown>;

    return Object.fromEntries(
      Object.keys(object)
        .sort()
        .map((key) => [key, normalizeForCompare(object[key])])
    );
  }

  return value;
}

function sameJson(a: unknown, b: unknown): boolean {
  return (
    JSON.stringify(normalizeForCompare(a)) ===
    JSON.stringify(normalizeForCompare(b))
  );
}


function isLocalChangeNewer(
  pending: PendingSyncChange[],
  key: string,
  cloudUpdatedAt: string | null
): boolean {
  const localChange = pending.find((item) => item.key === key);

  if (!localChange) return false;

  const cloudTime = Date.parse(cloudUpdatedAt ?? "");

  if (!Number.isFinite(cloudTime)) {
    throw new Error(
      `Waktu perubahan cloud untuk ${key} tidak valid. Sinkronisasi dihentikan.`
    );
  }

  return localChange.updatedAt > cloudTime;
}

function mergeXpEvents(
  localEvents: FudeXpEvent[],
  cloudEvents: FudeXpEvent[]
): FudeXpEvent[] {
  const events = new Map<string, number>();

  for (const event of [...localEvents, ...cloudEvents]) {
    if (
      !event.id ||
      !Number.isSafeInteger(event.amount) ||
      event.amount <= 0
    ) {
      throw new Error("Ditemukan catatan reward EXP yang tidak valid.");
    }

    const existing = events.get(event.id);

    if (existing !== undefined && existing !== event.amount) {
      throw new Error(
        `Nominal reward EXP berbeda untuk ID ${event.id}. Sinkronisasi dihentikan demi keamanan data.`
      );
    }

    events.set(event.id, event.amount);
  }

  return Array.from(events, ([id, amount]) => ({ id, amount }));
}

function normalizeLessonSessions(value: unknown): LessonSessionsProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: LessonSessionsProgress = {};
  for (const [bab, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const record = raw as Record<string, unknown>;
    const completed: Record<string, LessonPatternProgress> = {};
    if (record.completed && typeof record.completed === "object" && !Array.isArray(record.completed)) {
      for (const [pattern, rawEntry] of Object.entries(record.completed as Record<string, unknown>)) {
        if (!rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;
        const entry = rawEntry as Record<string, unknown>;
        completed[pattern] = {
          bestScore: Math.min(100, safeNumber(entry.bestScore, 0)),
          attempts: safeNumber(entry.attempts, 0),
          lastAt: safeNumber(entry.lastAt, 0),
        };
      }
    }
    result[bab] = { current: safeNumber(record.current, 0), completed };
  }
  return result;
}

function mergeLessonSessions(local: LessonSessionsProgress, cloud: LessonSessionsProgress): LessonSessionsProgress {
  const result: LessonSessionsProgress = {};
  const babs = new Set([...Object.keys(local), ...Object.keys(cloud)]);
  for (const bab of babs) {
    const l: LessonBabProgress = local[bab] ?? { current: 0, completed: {} };
    const c: LessonBabProgress = cloud[bab] ?? { current: 0, completed: {} };
    const completed: Record<string, LessonPatternProgress> = {};
    for (const pattern of new Set([...Object.keys(l.completed), ...Object.keys(c.completed)])) {
      const le = l.completed[pattern];
      const ce = c.completed[pattern];
      if (!le) completed[pattern] = ce;
      else if (!ce) completed[pattern] = le;
      else {
        completed[pattern] = {
          bestScore: Math.max(le.bestScore, ce.bestScore),
          attempts: Math.max(le.attempts, ce.attempts),
          lastAt: Math.max(le.lastAt, ce.lastAt),
        };
      }
    }
    result[bab] = { current: l.current || c.current, completed };
  }
  return result;
}

function mergeProfile(
  local: FudeProfile,
  cloud: Record<string, unknown> | null,
  cloudUpdatedAt: string | null,
  pending: PendingSyncChange[],
  localWasStored: boolean,
  preferCloud: boolean
): FudeProfile {
  if (!cloud) {
    return {
      ...local,
      ownedGachaFrames: normalizeOwnedGachaFrames(local.ownedGachaFrames),
    };
  }

  const ownedGachaFrames = normalizeOwnedGachaFrames(
    cloud.ownedGachaFrames,
    local.ownedGachaFrames
  );
  const mergedLessonSessions = mergeLessonSessions(
    normalizeLessonSessions(local.lessonSessions),
    normalizeLessonSessions(cloud.lessonSessions)
  );

  const cloudProfile = {
    name:
      normalizePlayerName(cloud.name) ||
      normalizePlayerName(local.name) ||
      DEFAULT_PROFILE.name,
    avatar:
      typeof cloud.avatar === "string"
        ? cloud.avatar
        : local.avatar,
    themeId: isFudeThemeId(cloud.themeId)
      ? cloud.themeId
      : (local.themeId ?? "default"),
    equippedBadgeId:
      typeof cloud.equippedBadgeId === "string"
        ? cloud.equippedBadgeId
        : null,
    equippedFrameId:
      typeof cloud.equippedFrameId === "string"
        ? cloud.equippedFrameId
        : null,
    photoPositionX:
      typeof cloud.photoPositionX === "number"
        ? Math.min(100, Math.max(0, cloud.photoPositionX))
        : (local.photoPositionX ?? 50),
    photoPositionY:
      typeof cloud.photoPositionY === "number"
        ? Math.min(100, Math.max(0, cloud.photoPositionY))
        : (local.photoPositionY ?? 50),
    photoZoom:
      typeof cloud.photoZoom === "number"
        ? Math.min(3, Math.max(1, cloud.photoZoom))
        : (local.photoZoom ?? 1),
    sidebarCollapsed:
      typeof cloud.sidebarCollapsed === "boolean"
        ? cloud.sidebarCollapsed
        : (local.sidebarCollapsed ?? false),
    audioSpeed:
      typeof cloud.audioSpeed === "number" &&
      [0.75, 0.85, 0.9, 1, 1.15].includes(cloud.audioSpeed)
        ? cloud.audioSpeed as FudeProfile["audioSpeed"]
        : (local.audioSpeed ?? 1),
    activeVocabularyTrack:
      cloud.activeVocabularyTrack === "minna" ||
      cloud.activeVocabularyTrack === "irodori" ||
      cloud.activeVocabularyTrack === "n3"
        ? cloud.activeVocabularyTrack
        : (local.activeVocabularyTrack ?? "minna"),
    activeIrodoriCourseId:
      cloud.activeIrodoriCourseId === "starter" ||
      cloud.activeIrodoriCourseId === "elementary-1" ||
      cloud.activeIrodoriCourseId === "elementary-2" ||
      cloud.activeIrodoriCourseId === "pre-intermediate"
        ? cloud.activeIrodoriCourseId
        : (local.activeIrodoriCourseId ?? "starter"),
    rankSide:
      cloud.rankSide === "light" ||
      cloud.rankSide === "dark" ||
      cloud.rankSide === "cute" ||
      cloud.rankSide === "cyber" ||
      cloud.rankSide === "ice"
        ? (cloud.rankSide as "light" | "dark" | "cute" | "cyber" | "ice")
        : (local.rankSide ?? "light"),
    rankVariant:
      cloud.rankVariant === "ring" || cloud.rankVariant === "aura"
        ? (cloud.rankVariant as "ring" | "aura")
        : (local.rankVariant ?? "ring"),
    rankDockDetail:
      cloud.rankDockDetail === "simple" || cloud.rankDockDetail === "full"
        ? (cloud.rankDockDetail as "simple" | "full")
        : (local.rankDockDetail ?? "simple"),
    rankTierChoice:
      cloud.rankTierChoice === "auto" ||
      (typeof cloud.rankTierChoice === "number" &&
        Number.isInteger(cloud.rankTierChoice) &&
        cloud.rankTierChoice >= 0)
        ? (cloud.rankTierChoice as "auto" | number)
        : (local.rankTierChoice ?? "auto"),
    rankTierChoiceLight:
      cloud.rankTierChoiceLight === "auto" ||
      (typeof cloud.rankTierChoiceLight === "number" &&
        Number.isInteger(cloud.rankTierChoiceLight) &&
        cloud.rankTierChoiceLight >= 0)
        ? (cloud.rankTierChoiceLight as "auto" | number)
        : (local.rankTierChoiceLight ?? local.rankTierChoice ?? "auto"),
    rankTierChoiceDark:
      cloud.rankTierChoiceDark === "auto" ||
      (typeof cloud.rankTierChoiceDark === "number" &&
        Number.isInteger(cloud.rankTierChoiceDark) &&
        cloud.rankTierChoiceDark >= 0)
        ? (cloud.rankTierChoiceDark as "auto" | number)
        : (local.rankTierChoiceDark ?? local.rankTierChoice ?? "auto"),
    rankTierChoiceCute:
      cloud.rankTierChoiceCute === "auto" ||
      (typeof cloud.rankTierChoiceCute === "number" &&
        Number.isInteger(cloud.rankTierChoiceCute) &&
        cloud.rankTierChoiceCute >= 0)
        ? (cloud.rankTierChoiceCute as "auto" | number)
        : (local.rankTierChoiceCute ?? local.rankTierChoice ?? "auto"),
    rankTierChoiceCyber:
      cloud.rankTierChoiceCyber === "auto" ||
      (typeof cloud.rankTierChoiceCyber === "number" &&
        Number.isInteger(cloud.rankTierChoiceCyber) &&
        cloud.rankTierChoiceCyber >= 0)
        ? (cloud.rankTierChoiceCyber as "auto" | number)
        : (local.rankTierChoiceCyber ?? local.rankTierChoice ?? "auto"),
    rankTierChoiceIce:
      cloud.rankTierChoiceIce === "auto" ||
      (typeof cloud.rankTierChoiceIce === "number" &&
        Number.isInteger(cloud.rankTierChoiceIce) &&
        cloud.rankTierChoiceIce >= 0)
        ? (cloud.rankTierChoiceIce as "auto" | number)
        : (local.rankTierChoiceIce ?? local.rankTierChoice ?? "auto"),
    ownedGachaFrames,
    gachaSkipAnim:
      typeof cloud.gachaSkipAnim === "boolean"
        ? cloud.gachaSkipAnim
        : (local.gachaSkipAnim ?? false),
    gachaPullCount:
      cloud.gachaPullCount === 10 || cloud.gachaPullCount === 1
        ? cloud.gachaPullCount
        : (local.gachaPullCount ?? 1),
    readingDisplay:
      cloud.readingDisplay && typeof cloud.readingDisplay === "object"
        ? (() => {
            const value = cloud.readingDisplay as Record<string, unknown>;
            return {
              furigana: typeof value.furigana === "boolean" ? value.furigana : true,
              kana: typeof value.kana === "boolean" ? value.kana : false,
              romaji: typeof value.romaji === "boolean" ? value.romaji : true,
              translation: typeof value.translation === "boolean" ? value.translation : true,
            };
          })()
        : (local.readingDisplay ?? undefined),
    lessonSessions: mergedLessonSessions,
  };

  if (preferCloud) {
    return {
      ...cloudProfile,
      photoDataUrl: local.photoDataUrl ?? null,
    };
  }

  const localProfile = {
    name: local.name,
    avatar: local.avatar,
    themeId: local.themeId ?? "default",
    equippedBadgeId: local.equippedBadgeId ?? null,
    equippedFrameId: local.equippedFrameId ?? null,
    photoPositionX: local.photoPositionX ?? 50,
    photoPositionY: local.photoPositionY ?? 50,
    photoZoom: local.photoZoom ?? 1,
    sidebarCollapsed: local.sidebarCollapsed ?? false,
    audioSpeed: local.audioSpeed ?? 1,
    activeVocabularyTrack: local.activeVocabularyTrack ?? "minna",
    activeIrodoriCourseId: local.activeIrodoriCourseId ?? "starter",
    rankSide: local.rankSide ?? "light",
    rankVariant: local.rankVariant ?? "ring",
    rankDockDetail: local.rankDockDetail ?? "simple",
    rankTierChoice: local.rankTierChoice ?? "auto",
    rankTierChoiceLight: local.rankTierChoiceLight ?? local.rankTierChoice ?? "auto",
    rankTierChoiceDark: local.rankTierChoiceDark ?? local.rankTierChoice ?? "auto",
    rankTierChoiceCute: local.rankTierChoiceCute ?? local.rankTierChoice ?? "auto",
    rankTierChoiceCyber: local.rankTierChoiceCyber ?? local.rankTierChoice ?? "auto",
    rankTierChoiceIce: local.rankTierChoiceIce ?? local.rankTierChoice ?? "auto",
    ownedGachaFrames,
    gachaSkipAnim: local.gachaSkipAnim ?? false,
    gachaPullCount: local.gachaPullCount ?? 1,
    readingDisplay: local.readingDisplay,
    lessonSessions: normalizeLessonSessions(local.lessonSessions),
  };

  if (sameJson(localProfile, cloudProfile)) {
    return {
      ...cloudProfile,
      photoDataUrl: local.photoDataUrl ?? null,
    };
  }

  if (!localWasStored) {
    return {
      ...cloudProfile,
      photoDataUrl: local.photoDataUrl ?? null,
    };
  }

  if (!pending.some((item) => item.key === "fude_profile")) {
    return {
      ...cloudProfile,
      photoDataUrl: local.photoDataUrl ?? null,
    };
  }

  if (!isLocalChangeNewer(pending, "fude_profile", cloudUpdatedAt)) {
    // Versi cloud lebih baru (mis. perubahan lokal tercatat saat upload masih
    // berjalan atau jam perangkat bergeser). Pakai cloud agar sinkronisasi tidak
    // macet; perubahan lokal berikutnya akan tercatat lebih baru lagi.
    return {
      ...cloudProfile,
      photoDataUrl: local.photoDataUrl ?? null,
    };
  }

  return { ...local, ownedGachaFrames };
}

function normalizeCloudIrodori(
  value: CloudFudeData["irodoriProgress"]
): IrodoriProgress {
  const completedLessons = Array.isArray(value?.completed_lessons)
    ? value.completed_lessons.filter((item): item is string => typeof item === "string")
    : [];
  const selfEvaluations: IrodoriProgress["selfEvaluations"] = {};

  const raw = value?.self_evaluations;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [lessonId, rawRatings] of Object.entries(raw)) {
      if (!rawRatings || typeof rawRatings !== "object" || Array.isArray(rawRatings)) {
        continue;
      }

      const ratings: Record<string, IrodoriRating> = {};
      for (const [canDoId, rating] of Object.entries(rawRatings)) {
        if (rating === 1 || rating === 2 || rating === 3) {
          ratings[canDoId] = rating;
        }
      }
      selfEvaluations[lessonId] = ratings;
    }
  }

  return { completedLessons, selfEvaluations };
}

function mergeIrodoriProgress(
  local: IrodoriProgress,
  cloud: CloudFudeData["irodoriProgress"],
  pending: PendingSyncChange[],
  preferCloud: boolean
): IrodoriProgress {
  if (preferCloud) return normalizeCloudIrodori(cloud);
  if (!cloud) return local;

  const cloudProgress = normalizeCloudIrodori(cloud);
  const completedLessons = mergeUnique(
    local.completedLessons,
    cloudProgress.completedLessons
  );

  const selfEvaluations: IrodoriProgress["selfEvaluations"] = {};
  const lessonIds = new Set([
    ...Object.keys(local.selfEvaluations),
    ...Object.keys(cloudProgress.selfEvaluations),
  ]);

  for (const lessonId of lessonIds) {
    const localRatings = local.selfEvaluations[lessonId] ?? {};
    const cloudRatings = cloudProgress.selfEvaluations[lessonId] ?? {};
    const canDoIds = new Set([
      ...Object.keys(localRatings),
      ...Object.keys(cloudRatings),
    ]);
    const mergedRatings: Record<string, IrodoriRating> = {};

    for (const canDoId of canDoIds) {
      const localRating = localRatings[canDoId];
      const cloudRating = cloudRatings[canDoId];

      if (
        localRating !== undefined &&
        cloudRating !== undefined &&
        localRating !== cloudRating
      ) {
        const hasLocalIrodoriChange = pending.some(
          (item) => item.key === "fude_irodori_progress_v1"
        );

        if (!hasLocalIrodoriChange) {
          mergedRatings[canDoId] = cloudRating;
        } else {
          if (
            !isLocalChangeNewer(
              pending,
              "fude_irodori_progress_v1",
              cloud.updated_at
            )
          ) {
            throw new Error(
              `Penilaian Irodori untuk ${lessonId}/${canDoId} memiliki konflik versi. Data tidak ditimpa; perlu pemeriksaan sebelum sinkronisasi.`
            );
          }
          mergedRatings[canDoId] = localRating;
        }
      } else if (localRating !== undefined || cloudRating !== undefined) {
        mergedRatings[canDoId] = localRating ?? cloudRating!;
      }
    }

    if (Object.keys(mergedRatings).length > 0) {
      selfEvaluations[lessonId] = mergedRatings;
    }
  }

  return { completedLessons, selfEvaluations };
}

const EMPTY_GACHA_DATA: GachaSyncData = {
  inventory: {
    version: 2,
    badges: {},
    newBadgeIds: [],
    updatedAt: 0,
  },
  history: [],
};

function normalizeCloudGacha(
  value: CloudFudeData["gachaData"]
): GachaSyncData {
  if (!value) return EMPTY_GACHA_DATA;

  const inventory = value.inventory as GachaSyncData["inventory"] | null;
  const history = value.history;

  if (
    !inventory ||
    typeof inventory !== "object" ||
    inventory.version !== 2 ||
    !inventory.badges ||
    typeof inventory.badges !== "object" ||
    Array.isArray(inventory.badges) ||
    !Array.isArray(inventory.newBadgeIds) ||
    typeof inventory.updatedAt !== "number" ||
    !Array.isArray(history)
  ) {
    return EMPTY_GACHA_DATA;
  }

  return {
    inventory,
    history: history as GachaSyncData["history"],
  };
}

function mergeGachaData(cloud: CloudFudeData): GachaSyncData {
  // Inventori badge lama sudah tidak dipakai UI dan tabel fude_gacha_data
  // dikunci read-only di server. Selalu pakai data cloud (atau kosong) agar
  // data lokal lama tidak memicu konflik/error sinkronisasi.
  return cloud.gachaData
    ? normalizeCloudGacha(cloud.gachaData)
    : EMPTY_GACHA_DATA;
}

export function mergeFudeData(
  local: LocalFudeSnapshot,
  cloud: CloudFudeData,
  pending: PendingSyncChange[],
  options: {
    preferCloud?: boolean;
    preferCloudProfile?: boolean;
  } = {}
): MergedFudeData {
  const cloudProgress = cloud.progress;
  const preferCloud = options.preferCloud === true;
  const preferCloudProfile =
    options.preferCloudProfile === true || preferCloud;

  const currentBab = preferCloud
    ? Math.max(1, safeNumber(cloudProgress?.current_bab, 1))
    : Math.max(
        local.currentBab,
        safeNumber(cloudProgress?.current_bab, 1),
        1
      );

  const xpRewards = preferCloud
    ? [...(cloudProgress?.xp_rewards ?? [])]
    : mergeUnique(
        local.xpRewards,
        cloudProgress?.xp_rewards ?? []
      );

  const tokenRewards = preferCloud
    ? [...(cloudProgress?.token_rewards ?? [])]
    : mergeUnique(
        local.tokenRewards,
        cloudProgress?.token_rewards ?? []
      );

  const tokenSpends = preferCloud
    ? [...(cloudProgress?.token_spends ?? [])]
    : mergeUnique(
        local.tokenSpends,
        cloudProgress?.token_spends ?? []
      );

  const tokenBalance = preferCloud
    ? safeNumber(cloudProgress?.token_balance, 0)
    : Math.max(
        local.tokenBalance,
        safeNumber(cloudProgress?.token_balance, 0)
      );

  // Penggabungan union tidak bisa menghapus: item yang baru dibuang dari
  // Daftar Hafalan masih ada di cloud, lalu ikut tergabung lagi dan terkirim
  // ulang. Jadi kalau perangkat ini punya perubahan hafalan yang belum
  // terkirim, daftar lokal yang dipakai. Hanya entri non-v2 dari cloud
  // (penanda format dan data legacy) yang tetap digabung.
  const hasPendingLocalMemorizedChange =
    !preferCloud &&
    pending.some((item) => item.key === MEMORIZED_KEY);

  const memorizedKanji = preferCloud
    ? [...(cloudProgress?.memorized_kanji ?? [])]
    : hasPendingLocalMemorizedChange
      ? mergeUnique(
          local.memorizedKanji,
          (cloudProgress?.memorized_kanji ?? []).filter(
            (value) => !isMemorizedVocabKey(value)
          )
        )
      : mergeUnique(
          local.memorizedKanji,
          cloudProgress?.memorized_kanji ?? []
        );

  // Hanya ledger EXP yang benar-benar berubah pada perangkat ini
  // yang boleh ikut digabung. Cache lama tanpa penanda perubahan harus
  // dipulihkan dari ledger cloud, bukan dianggap sebagai data baru.
  const hasPendingLocalXpChange =
    !preferCloud &&
    pending.some((item) => item.key === XP_KEY);

  const cloudTotalXp = safeNumber(cloudProgress?.total_xp, 0);
  const cloudXpBase = safeNumber(
    cloudProgress?.xp_base,
    cloudTotalXp
  );
  const cloudXpEvents = cloudProgress?.xp_events ?? [];
  const cloudXpRewardIds = new Set(cloudProgress?.xp_rewards ?? []);

  // Bila semua event lokal sudah memiliki penanda reward di cloud,
  // berarti nominalnya sudah termasuk dalam saldo dasar cloud.
  // Ini aman untuk memulihkan perangkat dengan ledger lokal lama tanpa
  // menambahkan EXP yang sama untuk kedua kalinya.
  const allLocalXpEventsAlreadyCountedInCloud =
    local.xpEvents.length > 0 &&
    local.xpEvents.every((event) => cloudXpRewardIds.has(event.id));

  const canRestoreCloudBaseOverStaleLocalLedger = Boolean(
    cloudProgress &&
    hasPendingLocalXpChange &&
    local.xpBase === 0 &&
    local.xpEvents.length > 0 &&
    cloudXpBase === cloudTotalXp &&
    cloudXpEvents.length === 0 &&
    allLocalXpEventsAlreadyCountedInCloud
  );

  // Migrasi versi lama hanya menyimpan total_xp; xp_base dan xp_events
  // tertinggal pada nilai default. Kenali kondisi itu tanpa mengubah total.
  const hasLegacyCloudXpLedger = Boolean(
    cloudProgress &&
    cloudXpBase === 0 &&
    cloudXpEvents.length === 0 &&
    cloudTotalXp > 0
  );

  const hasLocalXpLedger =
    local.totalXp > 0 ||
    local.xpBase > 0 ||
    local.xpEvents.length > 0 ||
    local.xpRewards.length > 0;

  if (
    cloudProgress &&
    hasPendingLocalXpChange &&
    local.xpBase !== cloudXpBase
  ) {
    const canReconcileLegacyLedger =
      hasLegacyCloudXpLedger &&
      hasLocalXpLedger &&
      (
        local.totalXp === cloudTotalXp ||
        local.xpBase === cloudTotalXp
      );

    if (
      !canReconcileLegacyLedger &&
      !canRestoreCloudBaseOverStaleLocalLedger
    ) {
      const localEventTotal = local.xpEvents.reduce(
        (sum, event) => sum + event.amount,
        0
      );
      const cloudEventTotal = cloudXpEvents.reduce(
        (sum, event) => sum + event.amount,
        0
      );
      const localEventCoverage = local.xpEvents
        .map(
          (event) =>
            `${event.id}:${cloudXpRewardIds.has(event.id) ? "sudah-di-cloud" : "belum-di-cloud"}`
        )
        .join(", ") || "tidak-ada";

      throw new Error(
        [
          "Saldo dasar EXP lokal berbeda dengan ledger cloud. Data belum diubah; perlu pemeriksaan manual sebelum sinkronisasi.",
          `Lokal: total=${local.totalXp}, basis=${local.xpBase}, event=${local.xpEvents.length} (+${localEventTotal}).`,
          `Cloud: total=${cloudTotalXp}, basis=${cloudXpBase}, event=${cloudXpEvents.length} (+${cloudEventTotal}), reward-marker=${cloudXpRewardIds.size}.`,
          `Pengecekan event lokal: ${localEventCoverage}.`,
        ].join(" ")
      );
    }
  }

  let xpBase: number;
  let xpEvents: FudeXpEvent[];

  if (preferCloud && !cloudProgress) {
    xpBase = 0;
    xpEvents = [];
  } else if (cloudProgress && (!hasPendingLocalXpChange || canRestoreCloudBaseOverStaleLocalLedger)) {
    // Tidak ada perubahan EXP lokal yang menunggu dikirim.
    // Jadikan Cloud sumber kebenaran agar ledger cache lama tidak
    // menghalangi pemulihan progres terbaru di perangkat ini.
    if (hasLegacyCloudXpLedger) {
      // Pertahankan kompatibilitas Cloud lama yang hanya menyimpan total EXP.
      xpBase = cloudTotalXp;
      xpEvents = [];
    } else {
      xpBase = cloudXpBase;
      xpEvents = mergeXpEvents([], cloudXpEvents);
    }
  } else if (hasLegacyCloudXpLedger) {
    if (!hasLocalXpLedger) {
      // Perangkat baru: pertahankan total lama sebagai saldo dasar.
      xpBase = cloudTotalXp;
      xpEvents = [];
    } else {
      // Perangkat lokal memiliki ledger lengkap yang dapat direkonsiliasi
      // dengan total lama cloud tanpa menggandakan EXP.
      xpBase = local.xpBase;
      xpEvents = mergeXpEvents(local.xpEvents, []);
    }
  } else if (cloudProgress) {
    // Ada perubahan EXP lokal yang belum tersinkron; pertahankan ledger
    // lokal dan gabungkan event setelah pemeriksaan saldo dasar di atas.
    xpBase = local.xpBase;
    xpEvents = mergeXpEvents(local.xpEvents, cloudXpEvents);
  } else {
    xpBase = local.xpBase;
    xpEvents = mergeXpEvents(local.xpEvents, []);
  }

  const totalXp =
    xpBase + xpEvents.reduce((sum, event) => sum + event.amount, 0);

  const localJlptMap = new Map(
    local.jlptResults.map((item) => [item.setId, item.result])
  );
  const cloudJlptMap = new Map(
    cloud.jlptResults.map((item) => [item.set_id, item])
  );
  const allSetIds = new Set(
    preferCloud
      ? cloudJlptMap.keys()
      : [...localJlptMap.keys(), ...cloudJlptMap.keys()]
  );
  const jlptResults: LocalJlptResult[] = [];

  for (const setId of allSetIds) {
    const localResult = localJlptMap.get(setId);
    const cloudEntry = cloudJlptMap.get(setId);
    const cloudResult = cloudEntry?.result;

    let result: Record<string, unknown> | undefined;

    if (preferCloud && cloudResult) {
      result = cloudResult;
    } else if (localResult && cloudResult) {
      if (sameJson(localResult, cloudResult)) {
        result = cloudResult;
      } else {
        const resultKey = `jlpt_result_${setId}`;
        if (!pending.some((item) => item.key === resultKey)) {
          result = cloudResult;
        } else {
          if (!isLocalChangeNewer(pending, resultKey, cloudEntry.updated_at)) {
            throw new Error(
              `Hasil JLPT ${setId} memiliki konflik versi. Data tidak ditimpa; perlu pemeriksaan sebelum sinkronisasi.`
            );
          }
          result = localResult;
        }
      }
    } else {
      result = cloudResult ?? localResult;
    }

    if (result) jlptResults.push({ setId, result });
  }

  const localSswFields = local.studyProgress.completedSswFields ?? [];
  const localSswChapters = local.studyProgress.completedSswChapters ?? [];
  const studyProgress: StudyProgress = preferCloud
    ? {
        completedPracticalCategories: [
          ...(cloud.studyProgress?.completed_practical_categories ?? []),
        ],
        completedSswFields: [...localSswFields],
        completedSswChapters: [...localSswChapters],
        completedStories: [...(cloud.studyProgress?.completed_stories ?? [])],
      }
    : {
        completedPracticalCategories: mergeUnique(
          local.studyProgress.completedPracticalCategories,
          cloud.studyProgress?.completed_practical_categories ?? []
        ),
        completedSswFields: [...localSswFields],
        completedSswChapters: [...localSswChapters],
        completedStories: mergeUnique(
          local.studyProgress.completedStories,
          cloud.studyProgress?.completed_stories ?? []
        ),
      };

  return {
    profile: mergeProfile(
      local.profile,
      cloud.profile,
      cloud.profileUpdatedAt,
      pending,
      local.stored.profile,
      preferCloudProfile
    ),
    currentBab,
    totalXp,
    xpBase,
    xpEvents,
    xpRewards,
    tokenBalance,
    tokenRewards,
    tokenSpends,
    memorizedKanji,
    jlptResults,
    irodoriProgress: mergeIrodoriProgress(
      local.irodoriProgress,
      cloud.irodoriProgress,
      pending,
      preferCloud
    ),
    studyProgress,
    gachaData: mergeGachaData(cloud),
  };
}