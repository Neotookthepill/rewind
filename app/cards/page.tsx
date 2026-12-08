"use client";

import dynamic from "next/dynamic";
import { TIERS } from "@/lib/card-tiers";
import { CardFace } from "@/components/card-face";
import { WebGLGuard } from "@/components/webgl-guard";

const CardStage = dynamic(() => import("@/components/card-stage").then((m) => m.CardStage), {
  ssr: false,
  loading: () => (
    <div className="grid h-[64vh] place-items-center font-mono text-[11px] uppercase tracking-[0.2em] text-ash">
      printing credentials…
    </div>
  ),
});

export default function CardsPage() {
  return (
    <main className="min-h-screen bg-paper px-8 py-12 text-ink">
      <div className="mx-auto max-w-[1320px]">
        <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-ash">
          <span>01 · Rewind credential system</span>
          <span className="text-right">
            Rank / Rewind
            <br />
            Credential series
          </span>
        </div>

        <h1 className="mt-6 font-serif text-[clamp(34px,5vw,64px)] leading-[0.95] tracking-tightest">
          A trading credential
          <br />
          <span className="text-vermilion">that ranks.</span>
        </h1>
        <p className="mt-4 max-w-[34em] text-[15px] leading-[1.6] text-ink/65">
          Proof of runs, skill and consistency on Solana — six transformations of the same object, from
          Common to God Tier.
        </p>

        <WebGLGuard
          fallback={
            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
              {TIERS.slice(0, 4).map((tier) => (
                <CardFace
                  key={tier.key}
                  tierKey={tier.key}
                  handle={tier.sample.handle.replace("@", "")}
                  score={tier.sample.score}
                  rank={tier.sample.rank}
                  runs={tier.sample.runs}
                  accuracy={tier.sample.accuracy}
                  streak={tier.sample.streak}
                  proof={tier.sample.proof}
                />
              ))}
            </div>
          }
        >
          <CardStage publicOnly />
        </WebGLGuard>

        <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-6">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="relative flex aspect-[2/3] flex-col items-center justify-center rounded-[14px] border border-dashed border-ink/25 bg-ink/[0.03] text-center"
            >
              <div className="font-serif text-[34px] leading-none text-ink/20">◆</div>
              <div className="mt-3 font-mono text-[9px] uppercase tracking-[0.22em] text-ash">Sealed</div>
              <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-ink/35">
                {i === 0 ? "Tier 05" : "Tier 06"}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 max-w-[46ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ash">
          Only four credentials are public. The last two are earned in silence — no preview, no name,
          no leak.
        </p>

        <div className="mt-6 grid grid-cols-6 gap-2 border-t border-ink/15 pt-4">
          {TIERS.slice(0, 4).map((tier) => (
            <div key={tier.key} className="text-center">
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">{tier.n}</div>
              <div className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em]">{tier.name}</div>
              <div className="font-mono text-[8px] uppercase tracking-[0.14em] text-ash">{tier.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
