"use client";

import dynamic from "next/dynamic";
import type { CardData, TierKey } from "@/lib/card-tiers";
import { CardFace } from "./card-face";
import { WebGLGuard } from "./webgl-guard";

const CardCanvas = dynamic(() => import("./card-canvas").then((m) => m.CardCanvas), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-[2/3] w-full max-w-[320px] rounded-2xl bg-ink/5" />,
});

export function CardCanvasLoader({ tierKey, data }: { tierKey: TierKey; data: CardData }) {
  const fallback = (
    <div className="mx-auto w-full max-w-[320px]">
      <CardFace
        tierKey={tierKey}
        handle={data.handle.replace("@", "")}
        score={data.score}
        rank={data.rank}
        runs={data.runs}
        accuracy={data.accuracy}
        streak={data.streak}
        proof={data.proof}
      />
    </div>
  );

  return (
    <WebGLGuard fallback={fallback}>
      <CardCanvas tierKey={tierKey} data={data} />
    </WebGLGuard>
  );
}
