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
              {TIERS.map((tier) => (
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
          <CardStage />
        </WebGLGuard>

        <div className="mt-6 grid grid-cols-6 gap-2 border-t border-ink/15 pt-4">
          {TIERS.map((tier) => (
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
