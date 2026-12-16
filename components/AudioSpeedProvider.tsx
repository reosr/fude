"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import AudioSpeedControl from "@/components/AudioSpeedControl";
import {
  getFudeProfile,
  saveFudeProfile,
  PROFILE_UPDATED_EVENT,
} from "@/lib/gamification";
import {
  AUDIO_SPEED_OPTIONS,
  AudioSpeedContext,
  type AudioSpeed,
} from "@/components/audio-speed-context";

// Keep the original import path working for existing audio components.
export { useAudioSpeed } from "@/components/audio-speed-context";

const AUDIO_SPEED_STORAGE_KEY = "fude_audio_speed";

function isAudioSpeed(value: unknown): value is AudioSpeed {
  return typeof value === "number" &&
    AUDIO_SPEED_OPTIONS.some((option) => option === value);
}

function readSavedProfileAudioSpeed(): AudioSpeed | null {
  try {
    const raw = window.localStorage.getItem("fude_profile");
    if (!raw) return null;
    const profile = JSON.parse(raw) as { audioSpeed?: unknown };
    return isAudioSpeed(profile.audioSpeed) ? profile.audioSpeed : null;
  } catch {
    return null;
  }
}

export function AudioSpeedProvider({ children }: { children: ReactNode }) {
  const [speed, setSpeedState] = useState<AudioSpeed>(1);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const restoreProfileSpeed = () => {
      const saved = getFudeProfile().audioSpeed;
      if (!isAudioSpeed(saved)) return;
      setSpeedState(saved);
      try {
        window.localStorage.setItem(AUDIO_SPEED_STORAGE_KEY, String(saved));
      } catch {
        // Cloud profile remains the source if browser storage is unavailable.
      }
    };

    const hydrationTimeout = window.setTimeout(() => {
      try {
        const profileSpeed = getFudeProfile().audioSpeed;
        const legacySpeed = Number(
          window.localStorage.getItem(AUDIO_SPEED_STORAGE_KEY)
        );
        const saved = isAudioSpeed(profileSpeed)
          ? profileSpeed
          : isAudioSpeed(legacySpeed)
            ? legacySpeed
            : 1;
        setSpeedState(saved);
      } catch {
        // Keep the default speed when browser storage is unavailable.
      } finally {
        setIsInitialized(true);
      }
    }, 0);

    window.addEventListener(PROFILE_UPDATED_EVENT, restoreProfileSpeed);
    return () => {
      window.clearTimeout(hydrationTimeout);
      window.removeEventListener(PROFILE_UPDATED_EVENT, restoreProfileSpeed);
    };
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    try {
      window.localStorage.setItem(AUDIO_SPEED_STORAGE_KEY, String(speed));
      if (readSavedProfileAudioSpeed() !== speed) {
        saveFudeProfile({ audioSpeed: speed });
      }
    } catch {
      // Playback still works when browser storage is unavailable.
    }
  }, [speed, isInitialized]);

  const setSpeed = useCallback((nextSpeed: number) => {
    if (isAudioSpeed(nextSpeed)) setSpeedState(nextSpeed);
  }, []);

  const contextValue = useMemo(
    () => ({ speed, setSpeed }),
    [speed, setSpeed],
  );

  return (
    <AudioSpeedContext.Provider value={contextValue}>
      {children}
      <div className="pointer-events-none fixed right-5 top-5 z-[60] md:right-14 md:top-7">
        <div className="pointer-events-auto">
          <AudioSpeedControl variant="global" />
        </div>
      </div>
    </AudioSpeedContext.Provider>
  );
}
