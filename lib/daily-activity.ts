/**
 * Pencatatan belajar harian: streak (hari berturut-turut) dan XP hari ini.
 * Disimpan di localStorage browser ini. Tidak perlu mengubah tempat yang memberi XP:
 * cukup panggil syncDailyActivity(totalXp) setiap total XP berubah (BottomNav sudah melakukannya,
 * karena selalu aktif di semua halaman), lalu selisih XP-nya dihitung sebagai belajar hari itu.
 */

const KEY = "fude-daily-activity-v1";

export const DAILY_ACTIVITY_EVENT = "fude-daily-activity-updated";

/** Target XP per hari. */
export const DAILY_XP_GOAL = 500;

export const DAILY_GOAL_BONUS_XP = 50;
export const STREAK_MILESTONES = [
  { days: 3, xp: 100 },
  { days: 7, xp: 250 },
  { days: 14, xp: 500 },
  { days: 30, xp: 1000 },
];

/** Saat true, kenaikan XP tidak dihitung sebagai XP belajar hari ini. */
let suppress = false;

/** Jalankan fn (pemberian bonus) tanpa bonusnya ikut dihitung sebagai XP harian. */
export function withoutDailyXp<T>(readTotal: () => number, fn: () => T): T {
  syncDailyActivity(readTotal()); // catat dulu XP belajar asli yang belum tersinkron
  suppress = true;
  try {
    return fn();
  } finally {
    suppress = false;
    const data = read();
    data.lastXp = readTotal();
    write(data);
  }
}

type Stored = {
  /** Total XP saat sinkron terakhir; null = belum pernah (dasar hitungan, bukan hitungan hari ini). */
  lastXp: number | null;
  /** Tanggal terakhir ada XP masuk (YYYY-MM-DD, waktu lokal). */
  activeDate: string | null;
  /** Streak pada activeDate. */
  streak: number;
  best: number;
  xpDate: string | null;
  xpToday: number;
};

const EMPTY: Stored = { lastXp: null, activeDate: null, streak: 0, best: 0, xpDate: null, xpToday: 0 };

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function yesterdayKey(date: Date) {
  const previous = new Date(date);
  previous.setDate(previous.getDate() - 1);
  return dateKey(previous);
}

function read(): Stored {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<Stored>;
    const num = (value: unknown, fallback = 0) =>
      typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
    const str = (value: unknown) => (typeof value === "string" ? value : null);
    return {
      lastXp: typeof parsed.lastXp === "number" && Number.isFinite(parsed.lastXp) ? parsed.lastXp : null,
      activeDate: str(parsed.activeDate),
      streak: Math.floor(num(parsed.streak)),
      best: Math.floor(num(parsed.best)),
      xpDate: str(parsed.xpDate),
      xpToday: Math.floor(num(parsed.xpToday)),
    };
  } catch {
    return { ...EMPTY };
  }
}

/** Abaikan kenaikan XP yang bukan hasil belajar (misal migrasi tarif reward). */
export function ignoreDailyXp(amount: number) {
  if (typeof window === "undefined" || !Number.isFinite(amount) || amount <= 0) return;
  const data = read();
  if (data.lastXp === null) return; // baseline belum ada, nanti otomatis ikut total
  data.lastXp += Math.floor(amount);
  write(data);
}

function write(data: Stored) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // penyimpanan tidak tersedia: streak tidak tersimpan, tidak mengganggu fitur lain
  }
}

/** Catat perubahan total XP. Aman dipanggil berulang dengan angka yang sama. */
export function syncDailyActivity(totalXp: number, now: Date = new Date()) {
  if (typeof window === "undefined" || !Number.isFinite(totalXp)) return;

  const data = read();
  if (data.lastXp === null) {
    data.lastXp = totalXp;
      if (suppress) {
        write(data);
        return;
      }
    write(data);
    return;
  }
  if (totalXp === data.lastXp) return;

  const gained = Math.max(0, Math.floor(totalXp - data.lastXp));
  data.lastXp = totalXp;

  if (gained > 0) {
    const today = dateKey(now);
    if (data.xpDate !== today) {
      data.xpDate = today;
      data.xpToday = 0;
    }
    data.xpToday += gained;

    if (data.activeDate !== today) {
      data.streak = data.activeDate === yesterdayKey(now) ? data.streak + 1 : 1;
      data.activeDate = today;
    }
    data.best = Math.max(data.best, data.streak);
  }

  write(data);
  window.dispatchEvent(new Event(DAILY_ACTIVITY_EVENT));
}

export type DailyStatus = {
  /** Streak yang masih berlaku (0 bila sudah putus). */
  streak: number;
  best: number;
  studiedToday: boolean;
  xpToday: number;
  goal: number;
};

export function getDailyStatus(now: Date = new Date()): DailyStatus {
  const data = read();
  const today = dateKey(now);
  const alive = data.activeDate === today || data.activeDate === yesterdayKey(now);
  return {
    streak: alive ? data.streak : 0,
    best: data.best,
    studiedToday: data.activeDate === today,
    xpToday: data.xpDate === today ? data.xpToday : 0,
    goal: DAILY_XP_GOAL,
  };
}
