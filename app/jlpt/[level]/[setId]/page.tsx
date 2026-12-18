"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import JLPTQuiz from "../../../../components/JLPTQuiz";
import jlptIndex from "../../../../data/jlpt-index.json";
import type { JLPTLevelIndex, JLPTSetData } from "../../../../data/jlpt-types";
import "../../../../app/profil/fude-profile-themes.css";

export default function JLPTTestPage() {
  const params = useParams();
  const router = useRouter();

  const level = params.level as string;
  const setId = params.setId as string;

  const [testSet, setTestSet] = useState<JLPTSetData | null>(null);
  const [levelSetIds, setLevelSetIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setIsLoading(true);
      setLoadError(false);
      setTestSet(null);
      setLevelSetIds([]);

      try {
        const normalizedLevel = String(level).toUpperCase();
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
  }, [level, setId]);

  if (isLoading) {
    return (
      <div className="text-center py-20 text-[rgb(var(--fp-muted))]">
        Memuat soal ujian...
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