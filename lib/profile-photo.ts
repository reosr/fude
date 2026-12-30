import { validateProfilePhotoFile } from "./profile-photo-validation";

const DB_NAME = "fude-profile-assets";
const DB_VERSION = 1;
const STORE_NAME = "assets";
const PHOTO_KEY = "profile-photo";

const PHOTO_UPDATED_KEY = "fude_profile_photo_updated";
const PHOTO_PENDING_KEY = "fude_profile_photo_pending";
const PHOTO_CLOUD_VERSION_KEY = "fude_profile_photo_cloud_version";

export const PROFILE_PHOTO_UPDATED_EVENT = "fude-profile-photo-updated";

export interface PendingProfilePhotoChange {
  action: "upload" | "delete";
  token: string;
}

function notifyProfilePhotoUpdated(): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(PROFILE_PHOTO_UPDATED_EVENT));

  try {
    localStorage.setItem(
      PHOTO_UPDATED_KEY,
      `${Date.now()}-${Math.random().toString(36).slice(2)}`
    );
  } catch (error) {
    console.error("Gagal menyinkronkan perubahan foto profil:", error);
  }
}

function markPhotoPending(action: "upload" | "delete"): void {
  if (typeof window === "undefined") return;

  const change: PendingProfilePhotoChange = {
    action,
    token: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  };

  try {
    localStorage.setItem(
      PHOTO_PENDING_KEY,
      JSON.stringify(change)
    );
  } catch (error) {
    console.error("Gagal mencatat perubahan foto:", error);
  }

  notifyProfilePhotoUpdated();
}

export function getPendingProfilePhotoChange():
  PendingProfilePhotoChange | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(PHOTO_PENDING_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("action" in parsed) ||
      !("token" in parsed)
    ) {
      return null;
    }

    if (
      (parsed.action !== "upload" && parsed.action !== "delete") ||
      typeof parsed.token !== "string"
    ) {
      return null;
    }

    return {
      action: parsed.action,
      token: parsed.token,
    };
  } catch {
    return null;
  }
}

export function clearPendingProfilePhotoChange(token: string): void {
  if (typeof window === "undefined") return;

  try {
    const current = getPendingProfilePhotoChange();

    if (current?.token === token) {
      localStorage.removeItem(PHOTO_PENDING_KEY);
    }
  } catch (error) {
    console.error("Gagal membersihkan penanda foto:", error);
  }
}

export function getSyncedProfilePhotoVersion(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem(PHOTO_CLOUD_VERSION_KEY);
  } catch {
    return null;
  }
}

export function setSyncedProfilePhotoVersion(
  version: string
): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(PHOTO_CLOUD_VERSION_KEY, version);
}

export function clearSyncedProfilePhotoVersion(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(PHOTO_CLOUD_VERSION_KEY);
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () =>
      reject(request.error ?? new Error("Gagal membuka database foto."));
  });
}

async function writePhotoBlob(blob: Blob | null): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);

    if (blob) {
      store.put(blob, PHOTO_KEY);
    } else {
      store.delete(PHOTO_KEY);
    }

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error("Gagal menyimpan foto."));
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error("Penyimpanan foto dibatalkan."));
    };
  });
}

// Dipanggil ketika pengguna memilih foto sendiri.
export async function saveProfilePhoto(file: Blob): Promise<void> {
  await validateProfilePhotoFile(file);

  await writePhotoBlob(file);
  markPhotoPending("upload");
}

// Membaca foto dari IndexedDB lokal.
export async function getProfilePhoto(): Promise<Blob | null> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(PHOTO_KEY);

    request.onsuccess = () => {
      resolve(request.result instanceof Blob ? request.result : null);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Gagal membaca foto."));
    };

    transaction.oncomplete = () => db.close();
    transaction.onerror = () => db.close();
  });
}

export interface ProfilePhotoSnapshot {
  blob: Blob | null;
  key: string | null;
}

// Kunci isi foto: dipakai untuk memakai ulang object URL yang sama selama
// isi foto tidak berubah, supaya foto tidak berkedip saat event berulang.
export async function getProfilePhotoSnapshot(): Promise<ProfilePhotoSnapshot> {
  const blob = await getProfilePhoto();
  if (!blob) return { blob: null, key: null };

  const base = `${blob.size}:${blob.type}`;
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const digest = await crypto.subtle.digest(
        "SHA-256",
        await blob.arrayBuffer()
      );
      const bytes = new Uint8Array(digest);
      let hash = "";
      for (let i = 0; i < 12; i += 1) {
        hash += bytes[i].toString(16).padStart(2, "0");
      }
      return { blob, key: `${base}:${hash}` };
    }
  } catch {
    // Lanjut ke cadangan di bawah.
  }
  const lastModified = (blob as File).lastModified;
  return {
    blob,
    key: `${base}:${typeof lastModified === "number" ? lastModified : 0}`,
  };
}

type SharedProfilePhotoUrl = {
  key: string | null;
  url: string | null;
};

let sharedProfilePhotoUrl: SharedProfilePhotoUrl | null = null;
const sharedProfilePhotoUrlListeners = new Set<() => void>();

export function subscribeSharedProfilePhotoUrl(
  listener: () => void
): () => void {
  sharedProfilePhotoUrlListeners.add(listener);
  return () => {
    sharedProfilePhotoUrlListeners.delete(listener);
  };
}

export function getSharedProfilePhotoUrlSnapshot(): string | null {
  return sharedProfilePhotoUrl?.url ?? null;
}

export function isSharedProfilePhotoUrlLoaded(): boolean {
  return sharedProfilePhotoUrl !== null;
}

// Satu URL blob dipakai bersama semua komponen supaya foto profil tidak
// dimuat ulang dan tidak berkedip saat komponen di-mount ulang (mis. kembali
// ke beranda).
let sharedRefreshPromise: Promise<void> | null = null;
let sharedRefreshQueued = false;

export function refreshSharedProfilePhotoUrl(): Promise<void> {
  if (sharedRefreshPromise) {
    sharedRefreshQueued = true;
    return sharedRefreshPromise;
  }
  sharedRefreshPromise = (async () => {
    try {
      do {
        sharedRefreshQueued = false;
        const snapshot = await getProfilePhotoSnapshot();
        if (sharedProfilePhotoUrl && sharedProfilePhotoUrl.key === snapshot.key) {
          continue;
        }
        const previous = sharedProfilePhotoUrl?.url ?? null;
        const url = snapshot.blob ? URL.createObjectURL(snapshot.blob) : null;
        sharedProfilePhotoUrl = { key: snapshot.key, url };
        if (previous) {
          window.setTimeout(() => URL.revokeObjectURL(previous), 1500);
        }
        sharedProfilePhotoUrlListeners.forEach((listener) => listener());
      } while (sharedRefreshQueued);
    } catch (error) {
      console.error("Gagal memuat foto profil:", error);
    } finally {
      sharedRefreshPromise = null;
    }
  })();
  return sharedRefreshPromise;
}

type AccountCachedProfilePhoto = {
  blob: Blob;
  cloudVersion: string;
};

function getAccountPhotoKey(userId: string): string {
  return `account-profile-photo:${userId}`;
}

// Cache terpisah per akun. Salinan ini tetap tersimpan saat logout,
// tetapi tidak ditampilkan sebagai foto aktif sampai akun yang sama login lagi.
export async function getCachedProfilePhotoForAccount(
  userId: string
): Promise<AccountCachedProfilePhoto | null> {
  if (!userId.trim()) return null;

  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction
      .objectStore(STORE_NAME)
      .get(getAccountPhotoKey(userId));

    request.onsuccess = () => {
      const value = request.result as unknown;

      if (
        value &&
        typeof value === "object" &&
        "blob" in value &&
        value.blob instanceof Blob &&
        "cloudVersion" in value &&
        typeof value.cloudVersion === "string" &&
        value.cloudVersion.length > 0
      ) {
        resolve({
          blob: value.blob,
          cloudVersion: value.cloudVersion,
        });
      } else {
        resolve(null);
      }
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Gagal membaca cache foto akun."));
    };

    transaction.oncomplete = () => db.close();
    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error("Gagal membaca cache foto akun."));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error("Pembacaan cache foto dibatalkan."));
    };
  });
}

export async function saveCachedProfilePhotoForAccount(
  userId: string,
  blob: Blob,
  cloudVersion: string
): Promise<void> {
  if (!userId.trim() || !cloudVersion.trim()) {
    throw new Error("Identitas akun atau versi foto tidak valid.");
  }

  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(
      { blob, cloudVersion },
      getAccountPhotoKey(userId)
    );

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error("Gagal menyimpan cache foto akun."));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error("Penyimpanan cache foto dibatalkan."));
    };
  });
}

export async function deleteCachedProfilePhotoForAccount(
  userId: string
): Promise<void> {
  if (!userId.trim()) return;

  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(getAccountPhotoKey(userId));

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error("Gagal menghapus cache foto akun."));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error("Penghapusan cache foto dibatalkan."));
    };
  });
}

// Dipanggil ketika foto berhasil diunduh dari cloud.
// Tidak membuat penanda upload baru.
export async function saveProfilePhotoFromCloud(
  blob: Blob,
  cloudVersion: string
): Promise<void> {
  await writePhotoBlob(blob);
  setSyncedProfilePhotoVersion(cloudVersion);
  notifyProfilePhotoUpdated();
}

// Dipanggil ketika pengguna menghapus foto lokal akibat perubahan cloud.
// Tidak membuat penanda delete baru.
export async function deleteProfilePhotoFromCloudLocal(): Promise<void> {
  await writePhotoBlob(null);
  clearSyncedProfilePhotoVersion();
  notifyProfilePhotoUpdated();
}

// Kosongkan salinan foto di perangkat saat logout tanpa menghapus foto cloud.
export async function clearLocalProfilePhotoForLogout(): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    await writePhotoBlob(null);
  } finally {
    localStorage.removeItem(PHOTO_PENDING_KEY);
    localStorage.removeItem(PHOTO_CLOUD_VERSION_KEY);
    localStorage.removeItem(PHOTO_UPDATED_KEY);
    window.dispatchEvent(new Event(PROFILE_PHOTO_UPDATED_EVENT));
  }
}

// Dipanggil ketika pengguna menghapus fotonya sendiri.
export async function deleteProfilePhoto(): Promise<void> {
  await writePhotoBlob(null);
  clearSyncedProfilePhotoVersion();
  markPhotoPending("delete");
}