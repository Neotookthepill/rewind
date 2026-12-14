"use client";

import dynamic from "next/dynamic";

const CardStage = dynamic(() => import("@/components/card-stage").then((m) => m.CardStage), {
  ssr: false,
  loading: () => <div style={{ height: 420 }} />,
});

export function CardStageClient({ publicOnly }: { publicOnly?: boolean }) {
  return <CardStage publicOnly={publicOnly} />;
}
