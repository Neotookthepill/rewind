"use client";

import dynamic from "next/dynamic";

const Card3D = dynamic(() => import("@/components/card3d").then((m) => m.Card3D), {
  ssr: false,
  loading: () => (
    <div className="grid h-[68vh] place-items-center font-mono text-[11px] uppercase tracking-[0.2em] text-ash">
      rendering material…
    </div>
  ),
});

export default function Card3DPage() {
  return (
    <main className="min-h-screen bg-paper px-8 py-10 text-ink">
      <div className="mx-auto max-w-[1100px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">Card system · PBR</div>
        <h1 className="mt-2 font-serif text-[clamp(28px,3.4vw,44px)] leading-[1] tracking-tightest">
          Six transformations of the same object.
        </h1>
        <Card3D />
      </div>
    </main>
  );
}
