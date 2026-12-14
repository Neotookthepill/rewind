"use client";

import dynamic from "next/dynamic";

const CardStage = dynamic(() => import("@/components/card-stage").then((m) => m.CardStage), {
  ssr: false,
  loading: () => <div style={{ height: 520 }} />,
});

export function CardStageClient({ publicOnly }: { publicOnly?: boolean }) {
  return <div style={{ position: "relative" }}><CardStage publicOnly={publicOnly} /></div>;
}
