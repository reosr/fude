"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import JLPTQuiz from "../../../../components/JLPTQuiz";
import GoogleAuthButton from "../../../../components/GoogleAuthButton";
import jlptIndex from "../../../../data/jlpt-index.json";
import type { JLPTLevelIndex, JLPTSetData } from "../../../../data/jlpt-types";
import { useAdminAccess } from "../../../../components/AdminAccessProvider";
import { useGuestLoginRequired } from "../../../../components/useGuestLoginRequired";
import {
  getJlptPrerequisiteLevel,
  isJlptLevelAvailable,
  isJlptLevelUnlockedBySets,
  useCompletedJlptSetIds,
} from "../../../../lib/jlpt-access";
import "../../../../app/profil/fude-profile-themes.css";

export default function JLPTTestPage() {
  const params = useParams();
  const router = useRouter();

  const level = String(params.level ?? "").toUpperCase();
  const setId = params.setId as string;
  const completedSetIds = useCompletedJlptSetIds();
  const { isAdmin, isLoading: adminLoading } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();
  const available = isJlptLevelAvailable(level);
  const prerequisite = getJlptPrerequisiteLevel(level);
  const lockedByPrerequisite =
    available && !isJlptLevelUnlockedBySets(level, completedSetIds);
  const levelLocked =
    lockedByPrerequisite && !isAdmin && !adminLoading;
  // Level yang belum punya materi selalu terkunci, termasuk untuk admin.
  const levelUnavailable = !available && /^N[1-5]$/.test(level);
  const indexedLevel = (jlptIndex as JLPTLevelIndex[]).find(
    (item) => String(item.level).toUpperCase() === level
  );
  const setIndex =
    indexedLevel?.sets.findIndex((set) => set.id === setId) ?? -1;
  // Aturan tamu: hanya Set 1 N5 yang bisa dicoba tanpa login.
  const guestFreeSet = level === "N5" && setIndex === 0;
  const guestSetBlocked = guestLoginRequired === true && !guestFreeSet;
  const guestStatusPending = guestLoginRequired === null;

  const [testSet, setTestSet] = useState<JLPTSetData | null>(null);
  const [levelSetIds, setLevelSetIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      // Level terkunci: jangan ambil soal. Saat status admin belum diketahui
      // dan prasyarat belum selesai, tunggu dulu supaya admin tetap bisa masuk.
      if (lockedByPrerequisite && adminLoading) {
        if (active) setIsLoading(true);
        return;
      }

      // Tunggu status login diketahui agar tamu tidak sempat melihat soal
      // dari set yang wajib login.
      if (guestStatusPending) {
        if (active) setIsLoading(true);
        return;
      }

      setIsLoading(true);
      setLoadError(false);
      setTestSet(null);
      setLevelSetIds([]);

      if (levelLocked || levelUnavailable) {
        if (active) setIsLoading(false);
        return;
      }

      if (guestSetBlocked) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const normalizedLevel = level;
        const levelData = (jlptIndex as JLPTLevelIndex[]).find(
          (item) => String(item.level).toUpperCase() === normalizedLevel
        );
        const isKnownSet = levelData?.sets.some((set) => set.id === setId);

        if (!levelData || !isKnownSet) {
          if (active) setTestSet(null);
          return;
        }

        const response = await fetch(
          `/api/jlpt/${encodeURIComponent(normalizedLevel)}/${encodeURIComponent(setId)}`,
          {
            method: "GET",
            headers: { Accept: "application/json" },
            cache: "force-cache",
          }
        );

        if (response.status === 404) {
          if (active) setTestSet(null);
          return;
        }

        if (!response.ok) {
          throw new Error(`Permintaan soal gagal: HTTP ${response.status}`);
        }

        const selectedSet = (await response.json()) as JLPTSetData;
        if (
          selectedSet.id !== setId ||
          String(selectedSet.level || "").toUpperCase() !== normalizedLevel
        ) {
          throw new Error("Data set JLPT tidak cocok dengan alamat halaman.");
        }

        if (!active) return;

        setTestSet(selectedSet);
        setLevelSetIds(
          levelData.sets
            .map((set) => set.id)
            .filter((id): id is string => typeof id === "string")
        );

      } catch (error) {
        console.error("Gagal memuat data ujian JLPT:", error);

        if (active) {
          setLoadError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      active = false;
    };
  }, [
    level,
    setId,
    lockedByPrerequisite,
    levelLocked,
    levelUnavailable,
    adminLoading,
    guestStatusPending,
    guestSetBlocked,
  ]);

  if (isLoading || guestStatusPending) {
    return (
      <div className="text-center py-20 text-[rgb(var(--fp-muted))]">
        Memuat soal ujian...
      </div>
    );
  }

  if (levelUnavailable) {
    return (
      <div className="fude-jlpt-page jlpt-page relative max-w-4xl mx-auto space-y-6 pb-10">
        <div className="rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-8 text-center shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-2xl font-bold text-[rgb(var(--fp-text))]">
            Latihan JLPT {level} segera hadir
          </h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/jlpt"
              className="rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] px-4 py-2.5 text-sm font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
            >
              Kembali ke daftar level
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (levelLocked && prerequisite) {
    return (
      <div className="fude-jlpt-page jlpt-page relative max-w-4xl mx-auto space-y-6 pb-10">
        <div className="rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-8 text-center shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-2xl font-bold text-[rgb(var(--fp-text))]">
            Latihan JLPT {level} masih terkunci
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
            Selesaikan 1 set JLPT {prerequisite} dulu supaya level {level} terbuka.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/jlpt/${prerequisite}`}
              className="rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] px-4 py-2.5 text-sm font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
            >
              Ke latihan JLPT {prerequisite}
            </Link>
            <Link
              href="/jlpt"
              className="rounded-xl border border-[rgb(var(--fp-line)/0.18)] px-4 py-2.5 text-sm font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]"
            >
              Kembali ke daftar level
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (guestSetBlocked) {
    return (
      <div className="fude-jlpt-page jlpt-page relative max-w-4xl mx-auto space-y-6 pb-10">
        <div className="rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-8 text-center shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-2xl font-bold text-[rgb(var(--fp-text))]">
            {setIndex >= 0
              ? `Latihan JLPT ${level} Set ${setIndex + 1} wajib login`
              : `Latihan JLPT ${level} ini wajib login`}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
            Set 1 N5 bisa dicoba sebagai tamu. Masuk dengan Google supaya
            progresmu tersimpan dan set berikutnya terbuka.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3">
            <div className="w-full max-w-xs">
              <GoogleAuthButton variant="inline" inlineLabel="Masuk dengan Google" />
            </div>
            <Link
              href={`/jlpt/${level}`}
              className="rounded-xl border border-[rgb(var(--fp-line)/0.18)] px-4 py-2.5 text-sm font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]"
            >
              Kembali ke daftar set
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="text-center py-20">
        <p className="text-[rgb(var(--fp-muted))] mb-4">
          Gagal memuat data ujian JLPT.
        </p>

      </div>
    );
  }

  if (!testSet) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-[rgb(var(--fp-text))] mb-4">
          Set Ujian tidak ditemukan
        </h2>

      </div>
    );
  }

  return (
    <div className="fude-jlpt-page relative max-w-4xl mx-auto pb-10">
      <JLPTQuiz
        testSet={testSet}
        onBack={() => router.push(`/jlpt/${level}`)}
        level={level}
        levelSetIds={levelSetIds}
      />
    </div>
  );
}
