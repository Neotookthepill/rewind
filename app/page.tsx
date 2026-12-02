import Link from "next/link";
import { getChallenge, datasetStats } from "@/lib/data";
import { getLeaderboard } from "@/lib/runs";
import { dayLabel, dateLabel } from "@/lib/format";
import { utcToday } from "@/lib/seed";
import { Countdown } from "@/components/Countdown";
import { HeroTape } from "@/components/HeroTape";
import { EraMarquee } from "@/components/EraMarquee";
import { Reveal } from "@/components/Reveal";
import { Tilt } from "@/components/Tilt";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const today = utcToday();
  const built = getChallenge(today);
  const stats = datasetStats();
  const board = await getLeaderboard("day", today);
  const dayRows = board.scope === "day" ? board.rows : [];
  const allBoard = await getLeaderboard("all", today);
  const topCard = allBoard.scope === "all" && allBoard.rows.length > 0 ? allBoard.rows[0] : null;

  const windowLabel = built
    ? `${dayLabel(built.challenge.windowStart)} → ${dayLabel(built.challenge.windowEnd)}`
    : "—";

  return (
    <>
      <section className="hero-shell">
        <HeroTape />
        <div className="hero-grain" aria-hidden />

        <div className="wrap">
          <div className="hero-head">
            <div className="eyebrow">Daily · Verifiable · Onchain</div>
            <h1 className="display">
              Prove you can trade.
              <br />
              Risk <em>nothing</em>.
            </h1>
          </div>

          <div className="hero-lower">
            <div className="hero-copy">
              <p className="lead">
                One run a day on real market history — the same tape for everyone, the asset hidden
                until the end. 90 seconds, zero dollars at risk, one score you can&apos;t edit.
              </p>
              <div className="hero-actions">
                <Link href="/play" className="btn btn-pill">
                  Play today&apos;s run
                  <span aria-hidden>→</span>
                </Link>
                <Link href="/how" className="btn btn-ghost">
                  How it&apos;s scored
                </Link>
              </div>
              <div className="hero-meta">
                <span className="chip">
                  <span className="dot" style={{ color: "var(--green)" }} /> No deposit. Ever.
                </span>
                <span className="chip">Same seed for everyone</span>
                <span className="chip">Data by Coingecko API</span>
              </div>
            </div>

            <div className="hero-stack">
              {topCard ? (
                <div className="mini-cred" style={{ ["--tier" as string]: topCard.tierColor }}>
                  <div className="mini-cred-top">
                    <span className="mini-cred-label">Live credential</span>
                    <span className="mini-cred-tier">{topCard.tier}</span>
                  </div>
                  <div className="mini-cred-rating">{topCard.rating}</div>
                  <div className="mini-cred-who">@{topCard.handle}</div>
                  <div className="mini-cred-foot">
                    #{topCard.rank} · {topCard.runs} runs · proof on Solana
                  </div>
                </div>
              ) : null}

              <Tilt className="ticket-wrap" max={4}>
              <div className="ticket">
                <div className="ticket-head">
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
                    <span>Era</span>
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

                <Link href="/play" className="btn btn-primary btn-wide">
                  Start the run
                </Link>
                <p className="hint mt-16" style={{ textAlign: "center" }}>
                  Drawn from the UTC date — reproducible by anyone. Best of 3 runs counts.
                </p>
              </div>
              </Tilt>
            </div>
          </div>

          <div className="hero-captions">
            <span>[ data by Coingecko API ]</span>
            <span>[ anchored on Solana · devnet ]</span>
          </div>
        </div>

        <EraMarquee />
      </section>

      <section className="wrap" style={{ paddingTop: 26 }}>
        <div className="steps">
          <div className="step">
            <div className="step-n">01 / PLAY</div>
            <h3>90 seconds, 90 days</h3>
            <p>In or out, 10 bps a switch. The asset stays hidden until the end.</p>
            <span className="step-arrow" aria-hidden>
              →
            </span>
          </div>
          <div className="step">
            <div className="step-n">02 / SCORE</div>
            <h3>Measured against the oracle</h3>
            <p>Your score is the share of the available move you actually captured.</p>
            <span className="step-arrow" aria-hidden>
              →
            </span>
          </div>
          <div className="step">
            <div className="step-n">03 / PROVE</div>
            <h3>A credential, not a screenshot</h3>
            <p>Hashed and anchored on Solana. Anyone can verify it, forever.</p>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="rules-grid">
          <Reveal>
            <div>
              <div className="eyebrow">The whole game</div>
              <h2 className="rules-title">
                Three rules.
                <br />
                No casino.
              </h2>
              <p className="muted rules-lede">
                No deposit, no leverage, no house edge. The only thing you can lose is the run.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="rules-list">
              <div className="rule-item">
                <h3>Same history, same start</h3>
                <p>
                  The asset and the era come from a hash of the UTC date. Everyone who plays today
                  faces the exact same market — nobody can pick a flattering chart.
                </p>
              </div>
              <div className="rule-item">
                <h3>Decisions, not luck</h3>
                <p>
                  We replay your switches against a perfect-foresight oracle. The score is the share of
                  the available move you actually captured, not how lucky the tape was.
                </p>
              </div>
              <div className="rule-item">
                <h3>A record you can&apos;t edit</h3>
                <p>
                  Every finished run is hashed and written to Solana as a memo transaction. Third
                  parties can verify your history without trusting our database — or us.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: 72 }}>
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

      <section className="wrap section board-section">
        <Reveal>
          <div className="section-head">
            <h2>Today&apos;s board</h2>
            <Link href="/leaderboard" className="btn btn-ghost btn-sm">
              Full leaderboard →
            </Link>
          </div>
        </Reveal>
        <Reveal delay={60}>
          <div className="card" style={{ overflow: "hidden" }}>
            {dayRows.length === 0 ? (
              <div className="empty">
                No runs yet today.{" "}
                <Link href="/play" style={{ color: "var(--lime)" }}>
                  Be the first.
                </Link>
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
                      <td className={`rank ${row.rank <= 3 ? "top" : ""}`}>
                        {String(row.rank).padStart(2, "0")}
                      </td>
                      <td>
                        <Link href={`/p/${row.handle}`}>@{row.handle}</Link>
                      </td>
                      <td className="num" style={{ textAlign: "right" }}>
                        {row.score.toFixed(1)}
                      </td>
                      <td
                        className="num"
                        style={{
                          textAlign: "right",
                          color: row.alpha >= 0 ? "var(--green)" : "var(--red)",
                        }}
                      >
                        {(row.alpha * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Reveal>
      </section>

      <section className="cta-band">
        <Reveal>
          <div className="wrap">
            <div className="eyebrow">One run a day</div>
            <h2 className="cta-title">
              Show what you&apos;re worth.
              <br />
              <em>It&apos;s free.</em>
            </h2>
            <div className="cta-actions">
              <Link href="/play" className="btn btn-pill">
                Play today&apos;s run
                <span aria-hidden>→</span>
              </Link>
              <Link href="/leaderboard" className="btn btn-ghost">
                See the board
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
