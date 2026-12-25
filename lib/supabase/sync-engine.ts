import { createClient } from "./client";
import {
  getLocalFudeSnapshot,
  saveGachaSyncBaseline,
} from "./sync";
import { readCloudFudeData } from "./read-cloud";
import { mergeFudeData } from "./merge";
import { applyMergedDataToLocal } from "./apply-local";
import { writeCloudFudeData } from "./write-cloud";
import { refreshServerEconomy } from "../server-economy";
import { isServerTrackedRewardId } from "../economy-rules";

import {
  getProfilePhoto,
  getPendingProfilePhotoChange,
  clearPendingProfilePhotoChange,
  getSyncedProfilePhotoVersion,
  setSyncedProfilePhotoVersion,
  clearSyncedProfilePhotoVersion,
  saveProfilePhotoFromCloud,
  deleteProfilePhotoFromCloudLocal,
  getCachedProfilePhotoForAccount,
  saveCachedProfilePhotoForAccount,
  deleteCachedProfilePhotoForAccount,
} from "../profile-photo";

import {
  uploadProfilePhotoToCloud,
  downloadProfilePhotoFromCloud,
  deleteProfilePhotoFromCloud,
  getCloudProfilePhotoVersion,
} from "./profile-photo-cloud";

import {
  getPendingSyncChanges,
  clearPendingSyncChanges,
  rebasePendingSyncChangesAfterWrite,
} from "./events";

import {
  getFudeSyncAccount,
  checkFudeSyncAccount,
  bindFudeSyncAccount,
  FUDE_SYNC_ACCOUNT_BOUND_EVENT,
} from "./account-guard";

function hasSavedCloudProgressData(
  cloud: Awaited<ReturnType<typeof readCloudFudeData>>
): boolean {
  return Boolean(
    cloud.progress ||
    cloud.jlptResults.length > 0 ||
    cloud.irodoriProgress ||
    cloud.studyProgress ||
    cloud.gachaData
  );
}

export interface FudeSyncReport {
  status: "synced";
  userId: string;
  jlptSets: number;
  syncedAt: string;
}

let activeSync: Promise<FudeSyncReport> | null = null;
let syncAgainRequested = false;

async function cacheAccountProfilePhoto(
  expectedUserId: string,
  photo: Blob,
  cloudVersion: string
): Promise<void> {
  try {
    await saveCachedProfilePhotoForAccount(
      expectedUserId,
      photo,
      cloudVersion
    );
  } catch (error) {
    // Cache hanya optimasi; kegagalannya tidak boleh menggagalkan login/sync.
    console.warn("Gagal menyimpan cache foto profil akun:", error);
  }
}

async function clearAccountProfilePhotoCache(
  expectedUserId: string
): Promise<void> {
  try {
    await deleteCachedProfilePhotoForAccount(expectedUserId);
  } catch (error) {
    console.warn("Gagal menghapus cache foto profil akun:", error);
  }
}

async function syncProfilePhoto(
  expectedUserId: string
): Promise<void> {
  const pending = getPendingProfilePhotoChange();

  // Upload foto yang baru dipilih pengguna.
  if (pending?.action === "upload") {
    const photo = await getProfilePhoto();

    if (!photo) {
      throw new Error("Foto lokal tidak ditemukan untuk diunggah.");
    }

    await uploadProfilePhotoToCloud(photo, expectedUserId);

    const version = await getCloudProfilePhotoVersion(expectedUserId);

    if (!version) {
      throw new Error("Upload berhasil, tetapi versi foto cloud tidak ditemukan.");
    }

    setSyncedProfilePhotoVersion(version);
    await cacheAccountProfilePhoto(expectedUserId, photo, version);
    clearPendingProfilePhotoChange(pending.token);
    return;
  }

  // Hapus foto cloud ketika pengguna menghapus fotonya.
  if (pending?.action === "delete") {
    await deleteProfilePhotoFromCloud(expectedUserId);

    clearSyncedProfilePhotoVersion();
    await clearAccountProfilePhotoCache(expectedUserId);
    clearPendingProfilePhotoChange(pending.token);
    return;
  }

  const cloudVersion =
    await getCloudProfilePhotoVersion(expectedUserId);

  const localVersion = getSyncedProfilePhotoVersion();
  const localPhoto = await getProfilePhoto();

  // Periksa ulang supaya perubahan baru tidak tertimpa.
  if (getPendingProfilePhotoChange()) return;

  if (!cloudVersion) {
    // Foto cloud sudah tidak ada; hapus cache akun agar foto lama tidak dipakai lagi.
    await clearAccountProfilePhotoCache(expectedUserId);

    // Foto sebelumnya pernah tersinkron tetapi sekarang sudah dihapus cloud.
    if (localVersion !== null) {
      await deleteProfilePhotoFromCloudLocal();
      return;
    }

    // Migrasikan foto lokal lama ke cloud.
    if (localPhoto) {
      await uploadProfilePhotoToCloud(
        localPhoto,
        expectedUserId
      );

      const version =
        await getCloudProfilePhotoVersion(expectedUserId);

      if (!version) {
        throw new Error("Versi foto setelah migrasi tidak ditemukan.");
      }

      setSyncedProfilePhotoVersion(version);
      await cacheAccountProfilePhoto(expectedUserId, localPhoto, version);
    }

    return;
  }

  // Hindari menimpa foto lokal lama yang belum pernah ditautkan ke cloud.
  if (localPhoto && !localVersion) {
    throw new Error(
      "Foto lokal dan foto cloud belum memiliki riwayat sinkronisasi yang sama. Perlu pemeriksaan sebelum memilih foto."
    );
  }

  // Foto sudah sama dan masih tersedia secara lokal.
  if (cloudVersion === localVersion && localPhoto) {
    await cacheAccountProfilePhoto(expectedUserId, localPhoto, cloudVersion);
    return;
  }

  // Pulihkan cache akun bila versi cloud belum berubah sejak terakhir disimpan.
  // Ini menghindari download ulang foto penuh setiap kali pengguna login.
  let cachedPhoto: Awaited<ReturnType<typeof getCachedProfilePhotoForAccount>> = null;
  try {
    cachedPhoto = await getCachedProfilePhotoForAccount(expectedUserId);
  } catch (error) {
    console.warn("Gagal membaca cache foto profil akun:", error);
  }

  if (cachedPhoto?.cloudVersion === cloudVersion) {
    const {
      data: { user },
      error,
    } = await createClient().auth.getUser();

    if (error || !user || user.id !== expectedUserId) {
      throw new Error("Akun berubah. Pemulihan cache foto dibatalkan.");
    }

    if (getPendingProfilePhotoChange()) return;

    await saveProfilePhotoFromCloud(cachedPhoto.blob, cloudVersion);
    return;
  }

  const photo = await downloadProfilePhotoFromCloud(expectedUserId);

  if (!photo) {
    throw new Error("Foto cloud tidak ditemukan saat proses download.");
  }

  // Pastikan akun belum berubah.
  const {
    data: { user },
    error,
  } = await createClient().auth.getUser();

  if (error || !user || user.id !== expectedUserId) {
    throw new Error("Akun berubah. Pemulihan foto dibatalkan.");
  }

  // Jangan timpa foto jika pengguna menggantinya saat download berlangsung.
  if (getPendingProfilePhotoChange()) return;

  await saveProfilePhotoFromCloud(photo, cloudVersion);
  await cacheAccountProfilePhoto(expectedUserId, photo, cloudVersion);
}

async function performSync(
  expectedUserId: string
): Promise<FudeSyncReport> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw new Error(`Gagal memeriksa akun: ${authError.message}`);
  }

  if (!user || user.id !== expectedUserId) {
    throw new Error("Akun berubah. Sinkronisasi dibatalkan.");
  }

  if (getFudeSyncAccount() !== user.id) {
    throw new Error("Perangkat belum tertaut ke akun ini.");
  }

  checkFudeSyncAccount(user.id);

  // Baca cloud terlebih dahulu.
  const cloud = await readCloudFudeData();

  // Pastikan sesi masih sama setelah membaca cloud.
  const {
    data: { user: currentUser },
    error: currentAuthError,
  } = await supabase.auth.getUser();

  if (
    currentAuthError ||
    !currentUser ||
    currentUser.id !== user.id
  ) {
    throw new Error("Sesi berubah. Sinkronisasi dibatalkan.");
  }

  // Ambil snapshot terbaru setelah proses baca cloud selesai.
  const pending = getPendingSyncChanges();
  const local = getLocalFudeSnapshot();

  const merged = mergeFudeData(local, cloud, pending);

  // Terapkan hasil merge secara sinkron.
  applyMergedDataToLocal(merged);

  // Migrasikan ekonomi guest (EXP/token) ke akun baru bila server masih kosong.
  // Harus sebelum writeCloudFudeData, karena trigger DB menimpa field XP/token
  // dari server economy. Kirim snapshot lokal (ledger guest) sebagai sumber.
  try {
    await fetch("/api/economy/migrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        totalXp: local.totalXp,
        tokenBalance: local.tokenBalance,
        // Hanya ID yang dikenal server; ledger lokal bisa berisi ribuan ID
        // hadiah duel harian yang tidak dipakai server dan membuat body besar.
        xpRewards: local.xpRewards.filter(isServerTrackedRewardId),
        tokenRewards: local.tokenRewards.filter(isServerTrackedRewardId),
      }),
    });
  } catch {
    // Ekonomi server mungkin belum siap; abaikan agar sinkronisasi tetap jalan.
  }

  // Kirim hasil merge ke akun yang sama.
  const writtenAt = await writeCloudFudeData(merged, user.id, cloud);
  await syncProfilePhoto(user.id);

  // Saldo resmi berasal dari server; timpa cache lokal dengan nilai server.
  try {
    await refreshServerEconomy();
  } catch {
    // Ekonomi server mungkin belum siap; abaikan agar sinkronisasi tetap jalan.
  }

  // Jangan hapus penanda jika akun berubah.
  const {
    data: { user: finalUser },
    error: finalAuthError,
  } = await supabase.auth.getUser();

  if (
    finalAuthError ||
    !finalUser ||
    finalUser.id !== user.id
  ) {
    throw new Error(
      "Sesi berubah setelah pengiriman. Penanda perubahan tetap dipertahankan."
    );
  }

  saveGachaSyncBaseline(merged.gachaData);
  clearPendingSyncChanges(pending);
  // Perubahan lokal yang terjadi selama upload tidak ikut snapshot `pending`;
  // angkat waktunya agar tetap menang pada sinkronisasi berikutnya.
  rebasePendingSyncChangesAfterWrite(writtenAt);

  return {
    status: "synced",
    userId: user.id,
    jlptSets: merged.jlptResults.length,
    syncedAt: new Date().toISOString(),
  };
}

/**
 * Hubungkan perangkat saat login pertama kali ke akun ini.
 * Pemeriksaan merge dijalankan tanpa menulis data sebelum perangkat diikat.
 */
export async function connectAndSyncFudeNow(
  expectedUserId: string
): Promise<FudeSyncReport> {
  if (typeof window === "undefined") {
    throw new Error("Sinkronisasi hanya bisa dilakukan di browser.");
  }

  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error(`Gagal memeriksa akun: ${error.message}`);
  }

  if (!user || user.id !== expectedUserId) {
    throw new Error("Akun berubah. Penghubungan perangkat dibatalkan.");
  }

  checkFudeSyncAccount(user.id);

  if (!getFudeSyncAccount()) {
    const [cloud] = await Promise.all([readCloudFudeData()]);
    const preferCloud = hasSavedCloudProgressData(cloud);
    const preferCloudProfile = Boolean(cloud.profile);

    // Uji penggabungan terlebih dahulu tanpa menyentuh penyimpanan lokal.
    const initialPending = getPendingSyncChanges();
    const initialLocal = getLocalFudeSnapshot();
    mergeFudeData(initialLocal, cloud, initialPending, {
      preferCloud,
      preferCloudProfile,
    });

    const {
      data: { user: currentUser },
      error: currentAuthError,
    } = await supabase.auth.getUser();

    if (
      currentAuthError ||
      !currentUser ||
      currentUser.id !== expectedUserId
    ) {
      throw new Error("Sesi berubah. Penghubungan perangkat dibatalkan.");
    }

    if (preferCloud || preferCloudProfile) {
      // Ambil ulang snapshot setelah validasi sesi. Tidak ada await antara
      // snapshot ini dan apply agar progres akun tidak menimpa update baru.
      const latestPending = getPendingSyncChanges();
      const latestLocal = getLocalFudeSnapshot();
      const accountData = mergeFudeData(
        latestLocal,
        cloud,
        latestPending,
        {
          preferCloud,
          preferCloudProfile,
        }
      );

      applyMergedDataToLocal(accountData);
      clearPendingSyncChanges(latestPending);
    }

    bindFudeSyncAccount(user.id, false);
    window.dispatchEvent(new Event(FUDE_SYNC_ACCOUNT_BOUND_EVENT));
  }

  return syncFudeNow(user.id);
}

export async function syncFudeNow(
  expectedUserId: string
): Promise<FudeSyncReport> {
  // Cegah dua proses sinkronisasi berjalan bersamaan.
  if (activeSync) {
    syncAgainRequested = true;
    return activeSync;
  }

  const runLoop = async (): Promise<FudeSyncReport> => {
    let report: FudeSyncReport;

    do {
      syncAgainRequested = false;
      report = await performSync(expectedUserId);
    } while (syncAgainRequested);

    return report;
  };

  const task = runLoop();
  activeSync = task;

  try {
    return await task;
  } finally {
    if (activeSync === task) {
      activeSync = null;
    }
  }
}