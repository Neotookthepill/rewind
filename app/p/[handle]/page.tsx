import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfile } from "@/lib/runs";
import { dayLabel, pct, shortHash } from "@/lib/format";
import { CardFace } from "@/components/card-face";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const profile = await getProfile(handle);
  if (!profile) notFound();

  return (
    <>
      <section className="wrap" style={{ padding: "52px 0 24px" }}>
        <div className="eyebrow">Credential</div>
        <h1 style={{ fontSize: "clamp(34px,5vw,52px)", letterSpacing: "-0.04em", marginTop: 12 }}>
          @{profile.handle}
        </h1>
        <p className="muted mt-16" style={{ fontSize: 14 }}>
          {profile.runs.length} runs · joined {new Date(profile.createdAt).toLocaleDateString("en-GB")} ·
          rank #{profile.rank} of {profile.totalPlayers}
        </p>
      </section>

      <section className="wrap split-2" style={{ alignItems: "start" }}>
        <CardFace
          tierKey={profile.tier.key as "common" | "rare" | "epic" | "legendary" | "mythic" | "god"}
          handle={profile.handle}
          score={profile.rating}
          rank={profile.rank}
          runs={profile.runs.length}
          accuracy={profile.runs.length ? (profile.runs.filter((r) => r.alpha > 0).length / profile.runs.length) * 100 : 0}
          streak={profile.streak}
          proof={profile.runs[0]?.hash ? `${profile.runs[0].hash.slice(0, 6)}…${profile.runs[0].hash.slice(-4)}` : undefined}
          className="shadow-[0_24px_60px_rgba(11,11,12,0.18)]"
        />

        <div className="metrics" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div>
            <div className="metric-k">Rating</div>
            <div className="metric-v" style={{ color: profile.tier.color }}>
              {profile.rating}
            </div>
          </div>
          <div>
            <div className="metric-k">Tier</div>
            <div className="metric-v">{profile.tier.label}</div>
          </div>
          <div>
            <div className="metric-k">Runs</div>
            <div className="metric-v">{profile.runs.length}</div>
          </div>
          <div>
            <div className="metric-k">Streak</div>
            <div className="metric-v">{profile.streak}d</div>
          </div>
          <div>
            <div className="metric-k">Best score</div>
            <div className="metric-v">{profile.bestScore.toFixed(1)}</div>
          </div>
          <div>
            <div className="metric-k">Global rank</div>
            <div className="metric-v">#{profile.rank}</div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ padding: "32px 0 24px" }}>
        <div className="section-head">
          <h2 style={{ fontSize: 22 }}>Run history</h2>
          <span className="eyebrow">Every row is anchored</span>
        </div>
        <div className="card" style={{ overflow: "hidden" }}>
          {profile.runs.length === 0 ? (
            <div className="empty">No runs yet.</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Asset</th>
                  <th>Window</th>
                  <th style={{ textAlign: "right" }}>Score</th>
                  <th style={{ textAlign: "right" }}>vs Hold</th>
                  <th style={{ textAlign: "right" }}>Proof</th>
                </tr>
              </thead>
              <tbody>
                {profile.runs.map((run) => (
                  <tr key={run.id}>
                    <td className="mono">{run.date}</td>
                    <td>
                      {run.name} <span className="dim mono">({run.symbol})</span>
                    </td>
                    <td className="mono dim" style={{ fontSize: 12 }}>
                      {dayLabel(run.windowStart)} → {dayLabel(run.windowEnd)}
                    </td>
                    <td className="num" style={{ textAlign: "right" }}>
                      <Link href={`/r/${run.id}`}>{run.score.toFixed(1)}</Link>
                    </td>
                    <td
                      className="num"
                      style={{
                        textAlign: "right",
                        color: run.alpha >= 0 ? "var(--green)" : "var(--red)",
                      }}
                    >
                      {pct(run.alpha)}
                    </td>
                    <td className="mono dim" style={{ textAlign: "right", fontSize: 12 }}>
                      <Link href={`/proof/${run.id}`}>{shortHash(run.hash, 6)}</Link>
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
