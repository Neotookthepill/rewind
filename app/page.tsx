import Link from "next/link";
import { liveAssets } from "@/lib/live";
import { CandleCurtain } from "@/components/cockpit/curtain";

export const dynamic = "force-dynamic";

function money(v: number) {
  if (v >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (v >= 1) return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return v.toPrecision(4);
}

export default async function Landing() {
  const assets = await liveAssets().catch(() => []);
  const btc = assets[0];
  const curtain = assets.length ? [...btc.spark, ...assets.slice(1, 3).flatMap((a) => a.spark)].slice(-140) : [];

  return (
    <div className="ck-root" style={{ position: "relative", display: "block", overflow: "visible", height: "auto", minHeight: "100vh" }}>
      <CandleCurtain candles={curtain.length ? curtain : [40, 46, 42, 51, 55, 49, 58, 62, 57, 66, 70, 64, 72, 78, 74, 82, 88, 84, 92, 96]} />

      <div className="ck-land">
        <header className="ck-land-top">
          <div className="ck-logo">
            <span className="ck-mark"><i /><i /><i /></span>REWIND
          </div>
          <nav className="ck-land-nav">
            <a href="#experience">Experience</a>
            <Link href="/cards">Credentials</Link>
            <Link href="/leaderboard?scope=all">Proof</Link>
            <Link href="/live">Rivals</Link>
          </nav>
          <Link href="/terminal" className="ck-land-cta">Enter terminal</Link>
        </header>

        <main className="ck-land-main">
          <div className="ck-livechip">
            <span className="ck-dot" />
            <span>LIVE MARKET</span>
            {btc ? (
              <>
                <b>{btc.symbol} / USD</b>
                <b>${money(btc.price)}</b>
                <span className={btc.change24h >= 0 ? "up" : "down"}>
                  {btc.change24h >= 0 ? "+" : ""}
                  {btc.change24h.toFixed(2)}%
                </span>
                <span>· COINGECKO</span>
              </>
            ) : (
              <span>MARKET REPLAY</span>
            )}
          </div>

          <div className="ck-kicker"><i />Read markets · climb ranks · play again</div>

          <h1>
            The market
            <span>remembers.</span>
          </h1>

          <p className="ck-land-lead">
            An endless stream of hidden historic markets. Play ranked runs, challenge rivals and
            build a permanent trading identity.
          </p>

          <div className="ck-land-actions">
            <Link href="/play" className="ck-land-cta">Enter the arena</Link>
            <Link href="/terminal" className="ck-ghost">See the game</Link>
          </div>
        </main>

        <footer className="ck-land-foot">
          <span>Scroll to enter the arena</span>
          <span>Data by CoinGecko · Anchored on Solana</span>
        </footer>
      </div>
    </div>
  );
}
