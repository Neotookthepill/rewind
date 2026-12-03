import Link from "next/link";
import { getLeaderboard } from "@/lib/runs";
import { utcToday } from "@/lib/seed";
import { pct } from "@/lib/format";
import { CardFace } from "@/components/card-face";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

const fmt = (p: number) =>
  p >= 1000 ? p.toLocaleString("en-US", { maximumFractionDigits: 0 }) : p >= 1 ? p.toFixed(2) : p.toPrecision(3);

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const params = await searchParams;
  const scope = params.scope === "all" ? "all" : "day";
  const board = await getLeaderboard(scope, utcToday());
  const dayRows = board.scope === "day" ? board.rows : [];
  const allRows = board.scope === "all" ? board.rows : [];

  return (
    <>
      <section className="wrap" style={{ padding: "56px 0 24px" }}>
        <div className="eyebrow">Leaderboard</div>
        <h1 className="mt-3 font-serif text-[clamp(34px,5vw,60px)] leading-[0.95] tracking-tightest">
          {scope === "all" ? (
            <>
              The wall.
              <br />
              <span className="text-vermilion">Every card earned.</span>
            </>
          ) : (
            <>
              Skill,
              <br />
              <span className="text-vermilion">ranked.</span>
            </>
          )}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="tabs">
            <Link href="/leaderboard" data-active={scope === "day"}>
              Today
            </Link>
            <Link href="/leaderboard?scope=all" data-active={scope === "all"}>
              The wall
            </Link>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
            {board.players} traders · {board.runs} runs
          </span>
        </div>
      </section>

      {scope === "all" ? (
        <section className="wrap" style={{ paddingBottom: 60 }}>
          {allRows.length === 0 ? (
            <div className="empty">No cards yet.</div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {allRows.map((row) => (
                <div key={row.handle} className="relative">
                  <div className="absolute -left-2 -top-2 z-10 rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] tracking-widest text-paper">
                    #{row.rank}
                  </div>
                  <Link href={`/p/${row.handle}`} className="block transition-transform hover:-translate-y-1">
                    <CardFace
                      tierKey={row.tierKey as "common" | "rare" | "epic" | "legendary" | "mythic" | "god"}
                      handle={row.handle}
                      score={row.rating}
                      rank={row.rank}
                      runs={row.runs}
                      streak={row.streak}
                      accuracy={row.runs ? (row.wins / row.runs) * 100 : 0}
                      proof={row.bestRunId.slice(0, 6) + "…" + row.bestRunId.slice(-4)}
                    />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card" style={{ overflow: "hidden" }}>
            {dayRows.length === 0 ? (
              <div className="empty">
                Nothing here yet.{" "}
                <Link href="/play" style={{ color: "var(--lime)" }}>
                  Play today&apos;s run →
                </Link>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Trader</th>
                    <th style={{ textAlign: "right" }}>Score</th>
                    <th style={{ textAlign: "right" }}>Equity</th>
                    <th style={{ textAlign: "right" }}>vs Hold</th>
                  </tr>
                </thead>
                <tbody>
                  {dayRows.map((row) => (
                    <tr key={row.handle}>
                      <td className={`rank ${row.rank <= 3 ? "top" : ""}`}>{String(row.rank).padStart(2, "0")}</td>
                      <td>
                        <Link href={`/p/${row.handle}`}>@{row.handle}</Link>
                      </td>
                      <td className="num" style={{ textAlign: "right" }}>{row.score.toFixed(1)}</td>
                      <td className="num" style={{ textAlign: "right" }}>
                        ${Math.round(row.equity).toLocaleString("en-US")}
                      </td>
                      <td className="num" style={{ textAlign: "right", color: row.alpha >= 0 ? "var(--green)" : "var(--red)" }}>
                        {pct(row.alpha)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      <Footer />
    </>
  );
}
