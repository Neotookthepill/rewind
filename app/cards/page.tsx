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
      <div
        style={{
          position: "relative",
          background: "radial-gradient(60% 55% at 50% 55%, rgba(216,255,63,0.10), transparent 70%)",
          paddingBottom: 8,
        }}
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
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 12,
          marginTop: 24,
          borderTop: "1px solid #252a2e",
          paddingTop: 18,
        }}
      >
        {PUBLIC_TIERS.map((t) => (
          <div key={t.file}>
            <div style={{ fontFamily: "var(--ck-mono)", fontSize: 9, letterSpacing: ".2em", color: "#5f686d" }}>
              TIER {PUBLIC_TIERS.indexOf(t) + 1}
            </div>
            <div style={{ marginTop: 6, fontSize: 18, fontWeight: 800, letterSpacing: "-.02em" }}>{t.name}</div>
            <div style={{ fontFamily: "var(--ck-mono)", fontSize: 10, color: "#9da4a8", marginTop: 4 }}>
              from {t.threshold}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 34, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/run" className="ck-land-cta">Earn one</Link>
        <Link href="/leaderboard?scope=all" className="ck-ghost">See who holds them</Link>
      </div>
    </CockpitShell>
  );
}
