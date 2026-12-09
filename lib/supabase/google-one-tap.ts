import type { SupabaseClient } from "@supabase/supabase-js";

// Client ID Google bersifat publik (bukan rahasia), aman ditaruh di sini.
const GOOGLE_CLIENT_ID =
  "862190215912-olqunio3202h36otb881heff4stoerqa.apps.googleusercontent.com";

// Batas waktu menunggu panel One Tap sebelum tombol dilepas kembali.
const ONE_TAP_TIMEOUT_MS = 15000;

interface GoogleIdentityCredentialResponse {
  credential: string;
}

interface GoogleIdentityPromptNotification {
  isNotDisplayed(): boolean;
  isSkippedMoment(): boolean;
  getSkippedReason(): string;
  isDismissedMoment(): boolean;
  getDismissedReason(): string;
}

interface GoogleIdentityId {
  initialize(config: {
    client_id: string;
    nonce: string;
    cancel_on_tap_outside: boolean;
    callback: (response: GoogleIdentityCredentialResponse) => void;
  }): void;
  prompt(callback: (notification: GoogleIdentityPromptNotification) => void): void;
  cancel(): void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdentityId;
      };
    };
  }
}

export type OneTapResult =
  | "success" // berhasil masuk
  | "fallback" // panel tidak bisa tampil: pakai halaman Google biasa
  | "cancelled"; // pengguna menutup panel / waktu habis

let scriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Skrip Google gagal dimuat."));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function createRawNonce(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return toHex(new Uint8Array(hash));
}

export async function signInWithGoogleOneTap(
  supabase: SupabaseClient
): Promise<OneTapResult> {
  try {
    await loadGoogleScript();

    const rawNonce = createRawNonce();
    const hashedNonce = await sha256Hex(rawNonce);

    return await new Promise<OneTapResult>((resolve) => {
      let finished = false;

      const finish = (result: OneTapResult) => {
        if (finished) return;
        finished = true;
        window.clearTimeout(timeoutId);
        if (result !== "success") {
          try {
            window.google?.accounts?.id?.cancel();
          } catch {
            // abaikan
          }
        }
        resolve(result);
      };

      const timeoutId = window.setTimeout(
        () => finish("cancelled"),
        ONE_TAP_TIMEOUT_MS
      );

      const googleIdentity = window.google?.accounts?.id;
      if (!googleIdentity) {
        finish("fallback");
        return;
      }

      googleIdentity.initialize({
        client_id: GOOGLE_CLIENT_ID,
        nonce: hashedNonce,
        cancel_on_tap_outside: false,
        callback: async (response: { credential: string }) => {
          try {
            const { error } = await supabase.auth.signInWithIdToken({
              provider: "google",
              token: response.credential,
              nonce: rawNonce,
            });
            finish(error ? "fallback" : "success");
          } catch {
            finish("fallback");
          }
        },
      });

      googleIdentity.prompt((notification) => {
        if (notification.isNotDisplayed?.()) {
          finish("fallback");
          return;
        }

        if (notification.isSkippedMoment?.()) {
          finish(
            notification.getSkippedReason?.() === "user_cancel"
              ? "cancelled"
              : "fallback"
          );
          return;
        }

        if (
          notification.isDismissedMoment?.() &&
          notification.getDismissedReason?.() !== "credential_returned"
        ) {
          finish("cancelled");
        }
      });
    });
  } catch {
    return "fallback";
  }
}
