"use client";

import { useState } from "react";
import RankFrame from "@/components/RankFrame";
import AuraFrameGL from "@/components/AuraFrameGL";
import ProfilePicture from "@/components/ProfilePicture";

export default function AuraPreviewPage() {
  const [useNew, setUseNew] = useState(false);

  const avatar = (
    <div className="flex h-full w-full items-center justify-center">
      <ProfilePicture photoSrc={null} size={96} className="border border-white/40" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[rgb(var(--fp-bg))] p-6 text-[rgb(var(--fp-text))]">
      <h1 className="mb-4 text-2xl font-black">Aura Frame GL Preview</h1>
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setUseNew(false)}
          className={`rounded-full px-4 py-2 text-sm font-bold ${!useNew ? "bg-[rgb(var(--fp-gold))] text-black" : "border border-[rgb(var(--fp-gold)/0.4)]"}`}
        >
          Aura lama
        </button>
        <button
          type="button"
          onClick={() => setUseNew(true)}
          className={`rounded-full px-4 py-2 text-sm font-bold ${useNew ? "bg-[rgb(var(--fp-gold))] text-black" : "border border-[rgb(var(--fp-gold)/0.4)]"}`}
        >
          Aura baru (WebGL)
        </button>
      </div>

      <div className="flex flex-wrap gap-6">
        {(["light", "dark", "cute"] as const).map((theme) => (
          <div key={theme} className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-widest">{theme}</h2>
            <div className="relative h-[200px] w-[200px] overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-deep))]">
              {useNew ? (
                <>
                  <AuraFrameGL
                    colors={
                      theme === "dark"
                        ? ["40,10,80", "120,40,200", "255,200,255"]
                        : theme === "cute"
                        ? ["255,120,180", "255,200,220", "255,255,255"]
                        : ["200,160,40", "255,220,120", "255,255,255"]
                    }
                    tier={theme === "dark" ? 10 : theme === "cute" ? 6 : 3}
                    theme={theme}
                    smoke={theme === "dark" ? 0.4 : 0.1}
                    className="absolute inset-0"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">{avatar}</div>
                </>
              ) : (
                <RankFrame level={theme === "dark" ? 30 : theme === "cute" ? 15 : 5} className="h-[200px] w-[200px]">
                  {avatar}
                </RankFrame>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
