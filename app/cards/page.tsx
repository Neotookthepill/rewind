import Link from "next/link";
import { CockpitShell } from "@/components/cockpit/shell";
import { WebGLGuard } from "@/components/webgl-guard";
import { CardStageClient } from "@/components/cockpit/card-stage-client";

const PUBLIC_TIERS = [
  { file: "common", name: "Common", threshold: "0" },
  { file: "rare", name: "Rare", threshold: "1 040" },
  { file: "epic", name: "Epic", threshold: "1 090" },
  { file: "legendary", name: "Legendary", threshold: "1 150" },
];

export default function CardsPage() {
  return (
    <CockpitShell
      active="/cards"
      kicker="Credentials"
      title={<>Four are public.<br /><span style={{ color: "#d8ff3f" }}>Two are secret.</span></>}
      lead="Each tier is a different material, earned from verified calls. The last two are never rendered, never named, never previewed."
    >
      <WebGLGuard
        fallback={
          <div className="ck-cards">
        {PUBLIC_TIERS.map((t) => (
          <figure key={t.file} className="ck-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/cards/${t.file}.webp`} alt={t.name} />
            <figcaption>
              {t.name} · {t.threshold}
            </figcaption>
          </figure>
        ))}
        <div className="ck-card sealed"><span>SEALED · 05</span></div>
        <div className="ck-card sealed"><span>SEALED · 06</span></div>
          </div>
        }
      >
        <CardStageClient publicOnly />
      </WebGLGuard>

      <div style={{ marginTop: 48, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/run" className="ck-land-cta">Earn one</Link>
        <Link href="/leaderboard?scope=all" className="ck-ghost">See who holds them</Link>
      </div>
    </CockpitShell>
  );
}
