import Link from "next/link";
import { CockpitShell } from "@/components/cockpit/shell";
import { CardFace } from "@/components/card-face";
import { getLeaderboard } from "@/lib/runs";
import { utcToday } from "@/lib/seed";
import { readDB } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const today = utcToday();
  let day = await getLeaderboard("day", today);
  const all = await getLeaderboard("all", today);
  if (day.players === 0) {
    const db = await readDB();
    const dates = Object.values(db.runs).map((r) => r.date).filter((d) => d <= today).sort();
    const last = dates[dates.length - 1];
    if (last) day = await getLeaderboard("day", last);
  }
  const dayRows = day.scope === "day" ? day.rows : [];
  const rows = all.scope === "all" ? all.rows : [];

  return (
    <CockpitShell
      active="/leaderboard?scope=all"
      kicker={`Leaderboard · ${day.players} traders today`}
      title={<>Every card<br /><span style={{ color: "#d8ff3f" }}>earned.</span></>}
      lead="Read from the database, not from screenshots. Positions move when a run settles."
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 18 }}>
        {rows.map((r) => (
          <Link key={r.handle} href={`/p/${r.handle}`} style={{ textDecoration: "none", color: "inherit" }}>
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  top: -10,
                  left: -6,
                  zIndex: 2,
                  background: "#d8ff3f",
                  color: "#080a0b",
                  fontFamily: "var(--ck-mono)",
                  fontSize: 10,
                  padding: "3px 8px",
                }}
              >
                #{r.rank}
              </div>
              <CardFace
                tierKey={r.tierKey as "common" | "rare" | "epic" | "legendary" | "mythic" | "god"}
                handle={r.handle}
                score={r.rating}
                rank={r.rank}
                runs={r.runs}
                streak={r.streak}
                accuracy={r.runs ? (r.wins / r.runs) * 100 : 0}
                proof={r.bestRunId ? `${r.bestRunId.slice(0, 6)}…${r.bestRunId.slice(-4)}` : undefined}
                className="shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
              />
            </div>
          </Link>
        ))}
      </div>

      <section style={{ marginTop: 64 }}>
        <div className="ck-sec">Today&apos;s board</div>
        <div className="ck-ladder-wide">
          {dayRows.map((r) => (
            <Link key={r.runId} href={`/r/${r.runId}`}>
              <span>#{r.rank}</span>
              <b>@{r.handle}</b>
              <span>{r.symbol}</span>
              <em>{r.score.toFixed(1)}</em>
            </Link>
          ))}
        </div>
      </section>
    </CockpitShell>
  );
}
