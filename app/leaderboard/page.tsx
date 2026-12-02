import Link from "next/link";
import { getLeaderboard } from "@/lib/runs";
import { utcToday } from "@/lib/seed";
import { pct } from "@/lib/format";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const params = await searchParams;
  const scope = params.scope === "all" ? "all" : "day";
  const board = await getLeaderboard(scope, utcToday());

  return (
    <>
      <section className="wrap" style={{ padding: "56px 0 24px" }}>
        <div className="eyebrow">Leaderboard</div>
        <h1 style={{ fontSize: "clamp(34px,5vw,54px)", letterSpacing: "-0.04em", marginTop: 12 }}>
          Skill, ranked.
        </h1>
        <p className="muted mt-16" style={{ maxWidth: "46em", fontSize: 15, lineHeight: 1.6 }}>
          The day board ranks today&apos;s runs. The all-time board ranks the rating — which only moves
          after several runs, so one lucky tape can&apos;t buy you a tier.
        </p>

        <div className="mt-24" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div className="tabs">
            <Link href="/leaderboard" data-active={scope === "day"}>
              Today
            </Link>
            <Link href="/leaderboard?scope=all" data-active={scope === "all"}>
              All time
            </Link>
          </div>
          <span className="mono dim" style={{ fontSize: 12 }}>
            {board.players} traders · {board.runs} runs
          </span>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 40 }}>
        <div className="card" style={{ overflow: "hidden" }}>
          {board.rows.length === 0 ? (
            <div className="empty">
              Nothing here yet.{" "}
              <Link href="/play" style={{ color: "var(--lime)" }}>
                Play today&apos;s run →
              </Link>
            </div>
          ) : board.scope === "day" ? (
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
                {board.rows.map((row) => (
                  <tr key={row.handle}>
                    <td className={`rank ${row.rank <= 3 ? "top" : ""}`}>{String(row.rank).padStart(2, "0")}</td>
                    <td>
                      <Link href={`/p/${row.handle}`}>@{row.handle}</Link>
                    </td>
                    <td className="num" style={{ textAlign: "right" }}>{row.score.toFixed(1)}</td>
                    <td className="num" style={{ textAlign: "right" }}>
                      ${Math.round(row.equity).toLocaleString("en-US")}
                    </td>
                    <td
                      className="num"
                      style={{
                        textAlign: "right",
                        color: row.alpha >= 0 ? "var(--green)" : "var(--red)",
                      }}
                    >
                      {pct(row.alpha)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Trader</th>
                  <th>Tier</th>
                  <th style={{ textAlign: "right" }}>Rating</th>
                  <th style={{ textAlign: "right" }}>Runs</th>
                  <th style={{ textAlign: "right" }}>Best run</th>
                </tr>
              </thead>
              <tbody>
                {board.rows.map((row) => (
                  <tr key={row.handle}>
                    <td className={`rank ${row.rank <= 3 ? "top" : ""}`}>{String(row.rank).padStart(2, "0")}</td>
                    <td>
                      <Link href={`/p/${row.handle}`}>@{row.handle}</Link>
                    </td>
                    <td>
                      <span className="cred-tier" style={{ color: row.tierColor }}>
                        {row.tier}
                      </span>
                    </td>
                    <td className="num" style={{ textAlign: "right" }}>{row.rating}</td>
                    <td className="num" style={{ textAlign: "right" }}>{row.runs}</td>
                    <td className="num" style={{ textAlign: "right" }}>{row.bestScore.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}
