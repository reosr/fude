"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { RANKS } from "@/lib/gamification";
import RankFrame, {
  RANK_TIER_COUNT,
  getRankTier,
  setRankSide,
  setRankTierChoice,
  setRankVariant,
  useRankSide,
  useRankTierChoice,
  useRankVariant,
} from "@/components/RankFrame";

/**
 * Pemilih bingkai di halaman profil: sisi (cahaya / gelap), gaya sisi cahaya (cincin / aura),
 * dan aura mana yang dipasang dari rank yang sudah terbuka. Hasilnya langsung terlihat di
 * bingkai besar di bagian atas halaman. Pilihan disimpan di browser ini.
 */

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
      className={
        "rounded-xl border px-4 py-2 text-[11px] font-bold tracking-wider transition-colors " +
        (active
          ? "border-[rgb(var(--fp-gold-bright)/0.7)] bg-[rgb(var(--fp-gold)/0.2)] text-[rgb(var(--fp-gold-pale))]"
          : "border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-muted))] hover:bg-[rgb(var(--fp-btn-hover))]")
      }
    >
      {children}
    </button>
  );
}

export default function FrameSelector({ level }: { level: number }) {
  const side = useRankSide();
  const variant = useRankVariant();
  const choice = useRankTierChoice();

  const actualTier = getRankTier(level);
  const equipped = choice === "auto" ? actualTier : Math.min(choice, actualTier);
  const ranks = RANKS.slice(0, RANK_TIER_COUNT);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-5 md:p-6">
      <div className="absolute right-4 top-0 select-none font-serif text-[120px] leading-none text-[rgb(var(--fp-gold)/0.04)] pointer-events-none">
        枠
      </div>

      <div className="relative">
        <p className="text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))]">
          BINGKAI • 枠
        </p>
        <h3 className="mt-1 text-xl font-black text-[rgb(var(--fp-text))]">Bingkai &amp; Aura</h3>
        <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
          Pilih sisi dan aura dari rank yang sudah kamu buka. Hasilnya langsung terlihat di avatarmu.
        </p>

        <div className="mt-5">
          <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">SISI</p>
          <div className="flex flex-wrap gap-2">
            <Toggle active={side === "light"} onClick={() => setRankSide("light")}>
              CAHAYA 光
            </Toggle>
            <Toggle active={side === "dark"} onClick={() => setRankSide("dark")}>
              GELAP 闇
            </Toggle>
          </div>
        </div>

        {side === "light" && (
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">GAYA</p>
            <div className="flex flex-wrap gap-2">
              <Toggle active={variant === "ring"} onClick={() => setRankVariant("ring")}>
                CINCIN
              </Toggle>
              <Toggle active={variant === "aura"} onClick={() => setRankVariant("aura")}>
                AURA
              </Toggle>
            </div>
          </div>
        )}

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">AURA</p>
            <Toggle active={choice === "auto"} onClick={() => setRankTierChoice("auto")}>
              OTOMATIS
            </Toggle>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {ranks.map((rank, index) => {
              const unlocked = index <= actualTier;
              const active = unlocked && index === equipped;

              return (
                <button
                  key={rank.name}
                  type="button"
                  disabled={!unlocked}
                  aria-pressed={active}
                  aria-label={
                    unlocked
                      ? `Pasang aura ${rank.name}`
                      : `${rank.name} masih terkunci, butuh level ${rank.from}`
                  }
                  onClick={() => setRankTierChoice(index)}
                  className={
                    "relative flex flex-col items-center overflow-hidden rounded-2xl border px-1 pb-2.5 pt-5 transition-colors " +
                    (active
                      ? "border-[rgb(var(--fp-gold-bright)/0.8)] bg-[rgb(var(--fp-gold)/0.12)] "
                      : "border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-card-deep))] ") +
                    (unlocked
                      ? "hover:border-[rgb(var(--fp-gold)/0.5)]"
                      : "cursor-not-allowed")
                  }
                >
                  {unlocked ? (
                    <RankFrame
                      level={level}
                      tier={index}
                      compact
                      side={side}
                      variant={variant}
                      still={!active}
                      className="h-[46px] w-[46px]"
                      innerBackground="rgb(var(--fp-card-deep))"
                    >
                      <div className="flex h-full w-full items-center justify-center font-serif text-[11px] font-bold leading-none text-[rgb(var(--fp-gold-pale))]">
                        {rank.kanji}
                      </div>
                    </RankFrame>
                  ) : (
                    <div className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-dim))]">
                      <Lock size={15} />
                    </div>
                  )}

                  <p
                    className={
                      "mt-2.5 text-[10px] font-black " +
                      (unlocked ? "text-[rgb(var(--fp-text))]" : "text-[rgb(var(--fp-dim))]")
                    }
                  >
                    {rank.name}
                  </p>
                  <p className="text-[9px] text-[rgb(var(--fp-dim))]">LV {rank.from}</p>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-[11px] text-[rgb(var(--fp-dim))]">
            {choice === "auto"
              ? "Otomatis: aura mengikuti rank tertinggimu."
              : "Aura dipasang manual. Pilih Otomatis untuk kembali mengikuti rank."}
          </p>
        </div>
      </div>
    </section>
  );
}
