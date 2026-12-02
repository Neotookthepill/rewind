import Link from "next/link";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Why Solana, why Coingecko — Rewind",
};

export default function AboutPage() {
  return (
    <>
      <section className="wrap" style={{ padding: "56px 0 20px" }}>
        <div className="eyebrow">The why</div>
        <h1 className="serif-title" style={{ fontSize: "clamp(34px,5vw,56px)", letterSpacing: "-0.045em", marginTop: 12, lineHeight: 1.02 }}>
          A score is worthless
          <br />
          if you can edit it.
        </h1>
        <p className="muted mt-16" style={{ maxWidth: "44em", fontSize: 16, lineHeight: 1.65 }}>
          Traders have always had track records — screenshots, spreadsheets, a pinned tweet. None of it
          is verifiable. Rewind starts from a different premise: a performance record should be
          checkable by a stranger, without asking the platform for permission.
        </p>
      </section>

      <section className="wrap section" style={{ paddingTop: 24 }}>
        <div className="split-2">
          <div className="card card-pad">
            <h2 style={{ fontSize: 22, letterSpacing: "-0.03em", marginBottom: 12 }}>Why Solana</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.7 }}>
              Anchoring a hash is a trivial transaction — it must be cheap enough to do on every run for
              every player, and fast enough to happen inside the same request that scores the run.
              Solana does a memo for a fraction of a cent in about a second. At 3 runs a day per player,
              that matters.
            </p>
            <p className="muted mt-16" style={{ fontSize: 14, lineHeight: 1.7 }}>
              The same chain is where the credential will live next: an NFT card whose rarity is
              derived from the rating, and USDC prize pools for sponsored seasons. One chain for the
              proof, the status and the payout.
            </p>
          </div>

          <div className="card card-pad">
            <h2 style={{ fontSize: 22, letterSpacing: "-0.03em", marginBottom: 12 }}>Why Coingecko</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.7 }}>
              Because the game is about the long tail. Anyone can replay Bitcoin. Rewind&apos;s rotation
              spans layer ones, DeFi, memes, AI tokens, infrastructure and tokenised real-world assets —
              the assets that actually move on Solana, not just the top ten on a screen.
            </p>
            <p className="muted mt-16" style={{ fontSize: 14, lineHeight: 1.7 }}>
              Every price in the game comes from the Coingecko API and is cached at the moment the
              challenge is created. That means the tape is identical for every player and the game
              costs almost nothing to serve — the data is history, not a live feed.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="card card-pad">
          <div className="eyebrow">Where this goes</div>
          <h2 style={{ fontSize: 24, letterSpacing: "-0.03em", margin: "10px 0 14px" }}>
            From a daily game to a talent layer.
          </h2>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.7, maxWidth: "52em" }}>
            A public, verifiable rating is useful to more than the player. Prop firms spend heavily to
            find traders and have no way to verify them. Funds want a track record they can check.
            Sponsors want an audience of people who actually trade. Rewind is the measurement layer
            those three already need — the daily run is how the measurement gets earned.
          </p>
          <div className="mt-24" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/play" className="btn btn-primary">
              Play today&apos;s run →
            </Link>
            <Link href="/how" className="btn btn-ghost">
              Read the scoring
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
