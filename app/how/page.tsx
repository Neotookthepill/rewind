import Link from "next/link";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "How Rewind is scored — Rewind",
  description:
    "The daily seed, the run, the scoring formula, the rating, and the Solana anchor. Everything is public and reproducible.",
};

export default function HowPage() {
  return (
    <>
      <section className="wrap" style={{ padding: "56px 0 20px" }}>
        <div className="eyebrow">How it works</div>
        <h1 className="serif-title" style={{ fontSize: "clamp(34px,5vw,56px)", letterSpacing: "-0.045em", marginTop: 12, lineHeight: 1.02 }}>
          No house edge.
          <br />
          No luck multiplier.
        </h1>
        <p className="muted mt-16" style={{ maxWidth: "44em", fontSize: 16, lineHeight: 1.65 }}>
          Rewind is a skill test disguised as a game. Here is the entire mechanism — the seed, the
          scoring, the rating and the anchor. Nothing is hidden behind a server you have to trust.
        </p>
      </section>

      <section className="wrap section" style={{ paddingTop: 24 }}>
        <div className="section-head">
          <h2>The daily seed</h2>
          <span className="eyebrow">Reproducible</span>
        </div>
        <div className="card card-pad">
          <p style={{ fontSize: 15, lineHeight: 1.7 }}>
            Every challenge is derived from the UTC date. We hash <code className="mono">rewind:v1:&lt;date&gt;</code>{" "}
            with SHA-256, read the first four bytes to pick one asset from the rotation, and the next
            four to pick an <b>era</b> — up to ten years back. The window is then 90 days long, and the
            “what happened next” reveal is the 30 days that follow it.
          </p>
          <pre className="code mt-16">{`seed        = sha256("rewind:v1:" + date)
asset       = universe[seed.readUInt32BE(0) % universe.length]
era         = seed.readUInt32BE(4) % 3651        // days back
windowEnd   = date - 30 days - era
windowStart = windowEnd - 90 days`}</pre>
          <p className="hint mt-16" style={{ fontSize: 13 }}>
            Anyone can recompute today&apos;s asset, era and window from the date alone. That is the
            point: we cannot pick a flattering chart after seeing who signed up. If the asset did not
            exist yet in the drawn era, the challenge falls back to its most recent window — the same
            fallback for everyone.
          </p>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2>The run</h2>
          <span className="eyebrow">90 days · 90 seconds</span>
        </div>
        <div className="split-2">
          <div className="card card-pad">
            <h3 style={{ fontSize: 17, marginBottom: 10 }}>Only one decision exists</h3>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.65 }}>
              You are either in cash or long the asset. No leverage, no order book, no size. Every
              switch costs 10 basis points — the same fee a real venue would charge, applied to both
              sides. That fee is the only “house edge” in Rewind, and it is not ours: it is the cost of
              trading.
            </p>
          </div>
          <div className="card card-pad">
            <h3 style={{ fontSize: 17, marginBottom: 10 }}>What you see</h3>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.65 }}>
              Real daily closes from the Coingecko API, one day per second, with the asset hidden until
              the end. You know the window dates and the category — nothing else. Experts will recognise
              the shape; that is knowledge, and knowledge is allowed.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2>The score</h2>
          <span className="eyebrow">0 — 100</span>
        </div>
        <div className="card card-pad">
          <p style={{ fontSize: 15, lineHeight: 1.7 }}>
            We replay your switches against three references: your final equity, buy &amp; hold, and a
            perfect-foresight oracle that switches in and out with the same fees and full knowledge of
            the future. Your score rewards the <b>excess return over holding</b> and penalises the{" "}
            <b>regret</b> you left against the oracle.
          </p>
          <pre className="code mt-16">{`alpha   = (yourEquity - holdEquity) / 1000
regret  = (oracleEquity - yourEquity) / 1000
penalty = clamp(regret / max(0.05, (oracleEquity - 1000)/1000), 0, 1)

score = 50
      + 50 * tanh(alpha / 0.15)
      + 15 * (0.5 - penalty)`}</pre>
          <p className="hint mt-16" style={{ fontSize: 13 }}>
            Matching buy &amp; hold lands near 50 — a little under when the window offered a lot you
            didn&apos;t capture. Staying in cash through a crash is a positive alpha, so capital
            preservation is scored, not ignored. Beating the tape by 15% without leaving much to the
            oracle puts you near 95.
          </p>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2>The rating</h2>
          <span className="eyebrow">Bayesian, on purpose</span>
        </div>
        <div className="card card-pad">
          <p style={{ fontSize: 15, lineHeight: 1.7 }}>
            Your rating starts at 1000 and only moves with evidence. Each run contributes{" "}
            <code className="mono">(score - 50) / 50</code>, and the sum is shrunk by{" "}
            <code className="mono">n + 3</code> — three runs of prior belief that you are average. One
            perfect run moves you by roughly 100 points. Twenty perfect runs move you by 350. The best
            run of each day counts, so grinding the same day cannot inflate you.
          </p>
          <pre className="code mt-16">{`rating = 1000 + 400 * Σ((score_i - 50) / 50) / (n + 3)`}</pre>
          <div className="mt-16" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[
              ["Common", "#8A93A6", "0 runs"],
              ["Uncommon", "#3DDC97", "3 runs · 1030+"],
              ["Rare", "#4DA3FF", "8 runs · 1080+"],
              ["Epic", "#B07CFF", "18 runs · 1140+"],
              ["Legendary", "#C8FF3D", "40 runs · 1210+"],
              ["God Tier", "#FFD84D", "80 runs · 1290+"],
            ].map(([label, color, req]) => (
              <span key={label} className="cred-tier" style={{ color, borderColor: color }}>
                {label} · {req}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2>The anchor</h2>
          <span className="eyebrow">Solana memo</span>
        </div>
        <div className="split-2">
          <div className="card card-pad">
            <p style={{ fontSize: 14, lineHeight: 1.7 }} className="muted">
              When a run is scored, we build a canonical JSON payload — date, handle, asset, the entire
              decision sequence, equity and score — and hash it with SHA-256. That hash is written into
              a Solana memo instruction:
            </p>
            <pre className="code mt-16">{`rewind:v1:<date>:<sha256(payload)>`}</pre>
            <p className="hint mt-16" style={{ fontSize: 12 }}>
              The transaction gives the hash a public timestamp and an immutable ordering. It does not
              store your data — only the fingerprint.
            </p>
          </div>
          <div className="card card-pad">
            <p style={{ fontSize: 14, lineHeight: 1.7 }} className="muted">
              To verify a run: open its proof page, copy the payload, recompute the hash with any SHA-256
              tool, and compare it to the memo in the transaction. If they match, the run existed at
              that moment and has not been touched since.
            </p>
            <Link href="/leaderboard" className="btn btn-ghost mt-16">
              See anchored runs →
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="card card-pad" style={{ borderColor: "rgba(198,255,61,0.25)" }}>
          <div className="eyebrow" style={{ color: "var(--lime)" }}>
            What Rewind is not
          </div>
          <ul className="mt-16" style={{ display: "grid", gap: 10, fontSize: 14, lineHeight: 1.6 }}>
            <li>— Not a betting product. No deposit, no stake, no payout tied to a wager.</li>
            <li>— Not a signal group. We never tell you what to trade, and we never touch your money.</li>
            <li>— Not a leaderboard of luck. Rarity requires volume, and volume is public.</li>
          </ul>
        </div>
      </section>

      <Footer />
    </>
  );
}
