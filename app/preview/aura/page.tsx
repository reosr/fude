"use client";

import AuraFrameGL from "@/components/AuraFrameGL";

const THEMES = ["light", "dark", "cute"] as const;

export default function AuraPreviewPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--fp-bg))] p-6 text-[rgb(var(--fp-text))]">
      <h1 className="mb-6 text-2xl font-black">Aura Frame GL Preview</h1>
      <div className="grid gap-6 md:grid-cols-3">
        {THEMES.map((theme) => (
          <div key={theme} className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-widest">{theme}</h2>
            {[1, 5, 10].map((tier) => (
              <div
                key={tier}
                className="relative h-[220px] w-full overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-deep))]"
              >
                <AuraFrameGL
                  colors={
                    theme === "dark"
                      ? ["40,10,80", "120,40,200", "255,200,255"]
                      : theme === "cute"
                      ? ["255,120,180", "255,200,220", "255,255,255"]
                      : ["200,160,40", "255,220,120", "255,255,255"]
                  }
                  tier={tier}
                  theme={theme}
                  smoke={theme === "dark" ? 0.4 : 0.1}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-[96px] w-[96px] rounded-full border-2 border-white/40 bg-black/30" />
                </div>
                <span className="absolute bottom-2 left-3 text-xs font-bold">Tier {tier}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
