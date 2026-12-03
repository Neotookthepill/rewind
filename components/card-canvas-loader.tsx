"use client";

import dynamic from "next/dynamic";
import type { CardData, TierKey } from "@/lib/card-tiers";

const CardCanvas = dynamic(() => import("./card-canvas").then((m) => m.CardCanvas), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-[2/3] w-full max-w-[320px] rounded-2xl bg-ink/5" />,
});

export function CardCanvasLoader({ tierKey, data }: { tierKey: TierKey; data: CardData }) {
  return <CardCanvas tierKey={tierKey} data={data} />;
}
