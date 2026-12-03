import Link from "next/link";
import { notFound } from "next/navigation";
import { challengeForRun, getChallenge } from "@/lib/data";
import { getProfile, getRun, ratedScores } from "@/lib/runs";
import { ratingFor } from "@/lib/engine";
import { dayLabel, pct, shortHash } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { PriceChart } from "@/components/PriceChart";
import { CardCanvasLoader } from "@/components/card-canvas-loader";
import { CopyButton } from "@/components/CopyButton";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) notFound();

  const built = getChallenge(run.date);
  const rebuilt = challengeForRun(run);
  const candles = rebuilt.candles.length > 1 ? rebuilt.candles : (built?.challenge.candles ?? []);
  const future = rebuilt.future.length > 0 ? rebuilt.future : (built?.secret.future ?? []);
  const name = built?.secret.name ?? run.name;
  const symbol = built?.secret.symbol ?? run.symbol;
  const image = built?.secret.image ?? "";

  const profile = await getProfile(run.handle);
  const allRuns = profile?.runs ?? [];
  const previous = allRuns.filter((r) => r.id !== run.id);
  const ratingBefore = Math.round(ratingFor(ratedScores(previous)));
  const ratingAfter = Math.round(ratingFor(ratedScores(allRuns)));
  const ratingGain = ratingAfter - ratingBefore;

  const lastClose = candles.at(-1) ?? 0;
  const futureReturn = future.length > 0 && lastClose > 0 ? future[future.length - 1] / lastClose - 1 : 0;
  const efficiency = Math.max(0, Math.min(1, (run.equity - run.hold) / Math.max(50, run.oracle - run.hold)));

  const markers = run.decisions
    .map((value, index) => {
      const prev = index === 0 ? 0 : run.decisions[index - 1];
      return value !== prev ? { index: index + 1, type: value === 1 ? "in" : "out" } : null;
    })
    .filter(Boolean) as { index: number; type: "in" | "out" }[];

  const fmtPrice = (p: number) =>
    p >= 1000 ? p.toLocaleString("en-US", { maximumFractionDigits: 0 }) : p >= 1 ? p.toFixed(2) : p.toPrecision(3);
  const prices =
    candles.length > 24
      ? candles.filter((_, i) => i % Math.ceil(candles.length / 24) === 0)
      : candles;
  const longCount = run.decisions.filter((d) => d === 1).length;
  const side: "LONG" | "CASH" = longCount > run.decisions.length / 2 ? "LONG" : "CASH";
  const wins = allRuns.filter((r) => r.alpha > 0).length;
  const accuracy = allRuns.length > 0 ? (wins / allRuns.length) * 100 : undefined;

  const shareText = encodeURIComponent(
    `Scored ${run.score.toFixed(0)}/100 on today's Rewind run — ${pct(run.alpha)} vs buy & hold on ${symbol}. 90 days, 90 seconds, zero dollars at risk.`,
  );
  const shareUrl = encodeURIComponent(`${SITE_URL}/r/${run.id}`);

  return (
    <>
      <section className="wrap result-head">
        <div>
          <div className="eyebrow">
            Run complete · {run.date} · {run.category}
          </div>
          <h1 className="reveal">
            You were trading <span style={{ color: "var(--lime)" }}>{name}</span>.
          </h1>
          <p className="muted mt-16" style={{ fontSize: 15 }}>
            {dayLabel(run.windowStart)} → {dayLabel(run.windowEnd)} · {run.trades} switches ·{" "}
            {run.decisions.length} daily decisions
          </p>
        </div>

        <div style={{ textAlign: "right" }}>
          <div className="eyebrow">Final score</div>
          <div className="mono" style={{ fontSize: 64, lineHeight: 1, letterSpacing: "-0.05em" }}>
            {run.score.toFixed(0)}
            <span style={{ color: "var(--dim)", fontSize: 22 }}>/100</span>
          </div>
          <div className="mono" style={{ fontSize: 13, color: ratingGain >= 0 ? "var(--green)" : "var(--red)" }}>
            rating {ratingBefore} → {ratingAfter} ({ratingGain >= 0 ? "+" : "−"}
            {Math.abs(ratingGain)})
          </div>
        </div>
      </section>

      <section className="wrap result-grid">
        <div className="stack-24">
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "18px 18px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt="" width={22} height={22} style={{ borderRadius: 999 }} />
                ) : null}
                <span className="mono" style={{ fontSize: 13 }}>
                  {symbol} · USD
                </span>
              </div>
              <span className="eyebrow">Dashed = the next 30 days</span>
            </div>
            <PriceChart
              theme="paper"
              candles={candles}
              progress={Math.max(0, candles.length - 1)}
              markers={markers}
              future={future}
              height={330}
              animate={false}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 18px 16px",
                fontFamily: "var(--mono)",
                fontSize: 11,
                color: "var(--dim)",
              }}
            >
              <span>{dayLabel(run.windowStart)}</span>
              <span>{dayLabel(run.windowEnd)}</span>
              <span>{dayLabel(built?.challenge.revealEnd ?? run.windowEnd)}</span>
            </div>
          </div>

          <div className="metrics">
            <div>
              <div className="metric-k">Final equity</div>
              <div className={`metric-v ${run.equity >= 1000 ? "pos" : "neg"}`}>
                ${Math.round(run.equity).toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="metric-k">Buy &amp; hold</div>
              <div className="metric-v">${Math.round(run.hold).toLocaleString("en-US")}</div>
            </div>
            <div>
              <div className="metric-k">Perfect oracle</div>
              <div className="metric-v">${Math.round(run.oracle).toLocaleString("en-US")}</div>
            </div>
            <div>
              <div className="metric-k">vs buy &amp; hold</div>
              <div className={`metric-v ${run.alpha >= 0 ? "pos" : "neg"}`}>{pct(run.alpha)}</div>
            </div>
            <div>
              <div className="metric-k">Decision efficiency</div>
              <div className="metric-v">{(efficiency * 100).toFixed(0)}%</div>
            </div>
            <div>
              <div className="metric-k">Fees paid</div>
              <div className="metric-v">{(run.trades * 0.1).toFixed(1)}%</div>
            </div>
          </div>

          <div className="card card-pad">
            <div className="eyebrow">What happened next</div>
            <p style={{ marginTop: 10, fontSize: 15, lineHeight: 1.6 }}>
              Over the following 30 days, <b>{name}</b> moved{" "}
              <span style={{ color: futureReturn >= 0 ? "var(--green)" : "var(--red)" }}>
                {pct(futureReturn)}
              </span>
              . Your run ended at{" "}
              <span className="mono">${Math.round(run.equity).toLocaleString("en-US")}</span> — the
              perfect-foresight ceiling was{" "}
              <span className="mono">${Math.round(run.oracle).toLocaleString("en-US")}</span>.
            </p>
          </div>
        </div>

        <div className="stack-16">
          <CardCanvasLoader
            tierKey={(profile?.tier.key ?? "common") as
              | "common"
              | "rare"
              | "epic"
              | "legendary"
              | "mythic"
              | "god"}
            data={{
              handle: run.handle,
              score: ratingAfter,
              rank: profile?.rank ?? 0,
              runs: allRuns.length,
              accuracy: Math.round(accuracy ?? 0),
              bestScore: Math.round(profile?.bestScore ?? run.score),
              streak: profile?.streak ?? 0,
              proof: run.hash.slice(0, 6) + "…" + run.hash.slice(-4),
              id: run.id,
              prices: candles,
              asset: run.symbol,
              entry: candles.length ? fmtPrice(candles[0]) : "—",
              exit: candles.length ? fmtPrice(candles[candles.length - 1]) : "—",
            }}
          />

          <div className="card card-pad">
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              Share it
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              <a
                className="btn btn-primary"
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noreferrer noopener"
              >
                Post on X
              </a>
              <CopyButton value={`${SITE_URL}/r/${run.id}`} />
              <Link href={`/proof/${run.id}`} className="btn btn-ghost">
                {run.anchor.status === "anchored" ? "Verify on Solana" : "Verify the proof"}
              </Link>
            </div>
          </div>

          <div className="card card-pad">
            <div className="eyebrow">Anchor</div>
            <div className="kv-list" style={{ marginTop: 8 }}>
              <div>
                <span className="k">Hash</span>
                <span className="v">{shortHash(run.hash, 16)}</span>
              </div>
              <div>
                <span className="k">Status</span>
                <span className="v" style={{ color: run.anchor.status === "anchored" ? "var(--green)" : "var(--dim)" }}>
                  {run.anchor.status === "anchored" ? `anchored · ${run.anchor.cluster}` : "local proof"}
                </span>
              </div>
            </div>
          </div>

          <Link href="/leaderboard" className="btn btn-ghost">
            See the leaderboard →
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
