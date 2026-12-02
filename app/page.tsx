import Link from "next/link";
import { getChallenge, datasetStats } from "@/lib/data";
import { getLeaderboard } from "@/lib/runs";
import { dayLabel, dateLabel } from "@/lib/format";
import { utcToday } from "@/lib/seed";
import { Countdown } from "@/components/Countdown";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const today = utcToday();
  const built = getChallenge(today);
  const stats = datasetStats();
  const board = await getLeaderboard("day", today);
  const dayRows = board.scope === "day" ? board.rows : [];

  const windowLabel = built
    ? `${dayLabel(built.challenge.windowStart)} → ${dayLabel(built.challenge.windowEnd)}`
    : "—";

  return (
    <>
      <section className="wrap hero">
        <div>
          <div className="eyebrow">Daily · Verifiable · Onchain</div>
          <h1>
            Prove you can trade.
            <br />
            Without risking
            <br />
            <em>a dollar</em>.
          </h1>
          <p className="lead">
            Every day, the same slice of real market history — for everyone. One run, 90 seconds, one
            number. Your decisions are scored against a perfect-foresight oracle, hashed, and
            timestamped on Solana.
          </p>
          <div className="hero-actions">
            <Link href="/play" className="btn btn-primary">
              Play today&apos;s run →
            </Link>
            <Link href="/how" className="btn btn-ghost">
              How it&apos;s scored
            </Link>
          </div>
          <div className="mt-24" style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <span className="chip">
              <span className="dot" style={{ color: "var(--green)" }} /> No deposit. Ever.
            </span>
            <span className="chip">Same seed for everyone</span>
            <span className="chip">Data by Coingecko API</span>
          </div>
        </div>

        <div className="card today fade-in">
          <div className="today-head">
            <div>
              <div className="eyebrow">Today&apos;s run</div>
              <div className="today-date">{dateLabel(today)}</div>
            </div>
            <span className="chip chip-lime">{built?.challenge.category ?? "—"}</span>
          </div>

          <div className="mystery">
            <div>
              <div className="mystery-name">██████ ███</div>
              <div className="mystery-sub">asset hidden until you finish</div>
            </div>
          </div>

          <div className="today-rows">
            <div className="row-kv">
              <span>Window</span>
              <span>{windowLabel}</span>
            </div>
            <div className="row-kv">
              <span>Length</span>
              <span>90 trading days</span>
            </div>
            <div className="row-kv">
              <span>Capital</span>
              <span>$1,000 virtual</span>
            </div>
            <div className="row-kv">
              <span>Players today</span>
              <span>{board.players}</span>
            </div>
            <div className="row-kv" style={{ borderBottom: "none" }}>
              <span>Resets in</span>
              <span>
                <Countdown />
              </span>
            </div>
          </div>

          <Link href="/play" className="btn btn-primary" style={{ width: "100%" }}>
            Start the run
          </Link>
          <p className="hint mt-16" style={{ textAlign: "center" }}>
            Challenge derived from the UTC date — reproducible by anyone. Best of 3 runs counts.
          </p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 8 }}>
        <div className="stats-strip">
          <div>
            <div className="k mono">{stats.assets}</div>
            <div className="l">assets in rotation</div>
          </div>
          <div>
            <div className="k mono">
              {stats.days >= 730 ? `${(stats.days / 365).toFixed(1)}y` : `${stats.days}d`}
            </div>
            <div className="l">of market history</div>
          </div>
          <div>
            <div className="k mono">{stats.categories}</div>
            <div className="l">market categories</div>
          </div>
          <div>
            <div className="k mono">{board.players}</div>
            <div className="l">runs played today</div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Three rules. No casino.</h2>
          <span className="eyebrow">The whole game</span>
        </div>
        <div className="grid-3">
          <div className="card card-pad feature">
            <div className="feature-num">01 / ONE RUN A DAY</div>
            <h3>Same history, same start.</h3>
            <p>
              The asset and the 90-day window are derived from a hash of the UTC date. Everyone who
              plays today faces the exact same market. Nobody can pick a flattering chart.
            </p>
          </div>
          <div className="card card-pad feature">
            <div className="feature-num">02 / DECISIONS, NOT LUCK</div>
            <h3>Scored against perfection.</h3>
            <p>
              We replay your entries and exits against a perfect-foresight oracle. Your score rewards
              what you captured, penalises what you left on the table, and ignores how lucky the tape
              was.
            </p>
          </div>
          <div className="card card-pad feature">
            <div className="feature-num">03 / ANCHORED ON SOLANA</div>
            <h3>A record you can&apos;t edit.</h3>
            <p>
              Every finished run is hashed and written to Solana as a memo transaction. Third parties
              can verify your history without trusting our database — or us.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2>Today&apos;s board</h2>
          <Link href="/leaderboard" className="btn btn-ghost btn-sm">
            Full leaderboard →
          </Link>
        </div>
        <div className="card" style={{ overflow: "hidden" }}>
          {dayRows.length === 0 ? (
            <div className="empty">
              No runs yet today. <Link href="/play" style={{ color: "var(--lime)" }}>Be the first.</Link>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Trader</th>
                  <th style={{ textAlign: "right" }}>Score</th>
                  <th style={{ textAlign: "right" }}>vs Hold</th>
                </tr>
              </thead>
              <tbody>
                {dayRows.slice(0, 5).map((row) => (
                  <tr key={row.handle}>
                    <td className={`rank ${row.rank <= 3 ? "top" : ""}`}>{String(row.rank).padStart(2, "0")}</td>
                    <td>
                      <Link href={`/p/${row.handle}`}>@{row.handle}</Link>
                    </td>
                    <td className="num" style={{ textAlign: "right" }}>{row.score.toFixed(1)}</td>
                    <td
                      className="num"
                      style={{ textAlign: "right", color: row.alpha >= 0 ? "var(--green)" : "var(--red)" }}
                    >
                      {(row.alpha * 100).toFixed(1)}%
                    </td>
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
