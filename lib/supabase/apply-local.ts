import {
  PROFILE_UPDATED_EVENT,
  XP_KEY,
  XP_REWARDS_KEY,
  XP_BASE_KEY,
  XP_EVENTS_KEY,
  XP_UPDATED_EVENT,
  TOKEN_KEY,
  TOKEN_REWARDS_KEY,
  TOKEN_SPENDS_KEY,
  TOKEN_UPDATED_EVENT,
} from "../gamification";

import { applyCloudData } from "./events";
import type { MergedFudeData } from "./merge";
import {
  GACHA_HISTORY_KEY,
  GACHA_INVENTORY_KEY,
  GACHA_UPDATED_EVENT,
} from "../gacha";
import { IRODORI_PROGRESS_STORAGE_KEY, IRODORI_PROGRESS_UPDATED_EVENT } from "../irodori-progress";
import { STUDY_PROGRESS_STORAGE_KEY, STUDY_PROGRESS_UPDATED_EVENT } from "../study-progress";

const PROFILE_KEY = "fude_profile";
const PROGRESS_KEY = "fude_progress";
const MEMORIZED_KEY = "fude_memorized";

export function applyMergedDataToLocal(
  data: MergedFudeData
): void {
  if (typeof window === "undefined") {
    throw new Error("Data hanya bisa diterapkan di browser.");
  }

  const writes = new Map<string, string>();

  writes.set(PROFILE_KEY, JSON.stringify(data.profile));
  writes.set(PROGRESS_KEY, String(data.currentBab));
  writes.set(XP_KEY, String(data.totalXp));
writes.set(XP_BASE_KEY, String(data.xpBase));
writes.set(XP_EVENTS_KEY, JSON.stringify(data.xpEvents));
writes.set(XP_REWARDS_KEY, JSON.stringify(data.xpRewards));
  writes.set(TOKEN_KEY, String(data.tokenBalance));
  writes.set(TOKEN_REWARDS_KEY, JSON.stringify(data.tokenRewards));
  writes.set(TOKEN_SPENDS_KEY, JSON.stringify(data.tokenSpends));
  writes.set(MEMORIZED_KEY, JSON.stringify(data.memorizedKanji));
  writes.set(
    IRODORI_PROGRESS_STORAGE_KEY,
    JSON.stringify(data.irodoriProgress)
  );
  writes.set(
    STUDY_PROGRESS_STORAGE_KEY,
    JSON.stringify(data.studyProgress)
  );
  writes.set(GACHA_INVENTORY_KEY, JSON.stringify(data.gachaData.inventory));
  writes.set(GACHA_HISTORY_KEY, JSON.stringify(data.gachaData.history));

  const activeJlptResultKeys = new Set<string>();

  for (const item of data.jlptResults) {
    if (!item.setId) continue;

    const key = `jlpt_result_${item.setId}`;
    activeJlptResultKeys.add(key);
    writes.set(key, JSON.stringify(item.result));
  }

  // Hasil JLPT yang tidak ada dalam snapshot hasil merge adalah data usang
  // (misalnya hasil lokal yang tidak dimiliki akun cloud). Hapus hanya setelah
  // seluruh key dicadangkan agar rollback tetap bisa mengembalikannya.
  const staleJlptKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (
      key?.startsWith("jlpt_result_") &&
      !activeJlptResultKeys.has(key)
    ) {
      staleJlptKeys.push(key);
    }
  }

  const backup = new Map<string, string | null>();

  for (const key of [...writes.keys(), ...staleJlptKeys]) {
    backup.set(key, localStorage.getItem(key));
  }

  try {
    applyCloudData(() => {
      for (const [key, value] of writes) {
        localStorage.setItem(key, value);
      }
      for (const key of staleJlptKeys) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    // Kembalikan data lokal jika ada penulisan yang gagal.
    applyCloudData(() => {
      for (const [key, oldValue] of backup) {
        try {
          if (oldValue === null) {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, oldValue);
          }
        } catch (rollbackError) {
          console.error(
            `Gagal memulihkan data ${key}:`,
            rollbackError
          );
        }
      }
    });

    throw new Error(
      error instanceof Error
        ? `Gagal menerapkan data cloud: ${error.message}`
        : "Gagal menerapkan data cloud."
    );
  }

  // Perbarui tampilan komponen yang mendengarkan perubahan profil dan EXP.
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
  window.dispatchEvent(new Event(XP_UPDATED_EVENT));
  window.dispatchEvent(new Event(IRODORI_PROGRESS_UPDATED_EVENT));
  window.dispatchEvent(new Event(STUDY_PROGRESS_UPDATED_EVENT));
  window.dispatchEvent(new Event(GACHA_UPDATED_EVENT));
  window.dispatchEvent(new Event(TOKEN_UPDATED_EVENT));
}