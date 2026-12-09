import Link from "next/link";
import { liveAssets } from "@/lib/live";
import { getLeaderboard } from "@/lib/runs";
import { readDB } from "@/lib/store";
import { utcToday } from "@/lib/seed";
import { CandleCurtain } from "@/components/cockpit/curtain";
import { LiveChip } from "@/components/cockpit/live-chip";

export const dynamic = "force-dynamic";

const PUBLIC_TIERS = [
  { file: "common", name: "Common" },
  { file: "rare", name: "Rare" },
  { file: "epic", name: "Epic" },
  { file: "legendary", name: "Legendary" },
];

export default async function Landing() {
  const assets = await liveAssets().catch(() => []);
  const btc = assets[0];
  const curtain = btc?.spark?.length ? btc.spark : [];

  const today = utcToday();
  let day = await getLeaderboard("day", today);
  if (day.players === 0) {
    const db = await readDB();
    const dates = Object.values(db.runs).map((r) => r.date).filter((d) => d <= today).sort();
    const last = dates[dates.length - 1];
    if (last) day = await getLeaderboard("day", last);
  }
  const all = await getLeaderboard("all", today);
  const runs = day.scope === "day" ? day.rows : [];
  const ladder = all.scope === "all" ? all.rows.slice(0, 8) : [];

  return (
    <div className="ck-root ck-flow">
      {/* ── hero ── */}
      <div className="ck-land" style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}>
        <CandleCurtain candles={curtain} />
        <header className="ck-land-top">
          <div className="ck-logo"><span className="ck-mark"><i /><i /><i /></span>REWIND</div>
          <nav className="ck-land-nav">
            <a href="#experience">Experience</a>
            <a href="#credentials">Credentials</a>
            <a href="#proof">Proof</a>
            <a href="#rivals">Rivals</a>
          </nav>
          <Link href="/terminal" className="ck-land-cta">Enter terminal</Link>
        </header>

        <main className="ck-land-main">
          <LiveChip initial={assets.map((a) => ({ id: a.id, symbol: a.symbol, price: a.price, change24h: a.change24h }))} />
          <div className="ck-kicker"><i />Read markets · climb ranks · play again</div>
          <h1>The market<span>remembers.</span></h1>
          <p className="ck-land-lead">
            An endless stream of hidden historic markets. Play ranked runs, challenge rivals and build
            a permanent trading identity.
          </p>
          <div className="ck-land-actions">
            <Link href="/run" className="ck-land-cta">Enter the arena</Link>
            <Link href="/terminal" className="ck-ghost">See the game</Link>
          </div>
        </main>

        <footer className="ck-land-foot">
          <span>Scroll to enter the arena</span>
          <span>Data by CoinGecko · Anchored on Solana</span>
        </footer>
      </div>

      {/* ── experience ── */}
      <section id="experience" className="ck-sec-block">
        <div className="ck-kicker"><i />The loop</div>
        <h2>Three moves.<br /><span>One identity.</span></h2>
        <p className="ck-sec-lead">
          Every run is a real historic tape, sealed until the end. You make one call, the market keeps
          moving without you, and only the close decides.
        </p>
        <div className="ck-steps">
          <article className="ck-step">
            <div className="n">01</div>
            <h3>A sealed tape</h3>
            <p>Ninety days of real market history. The asset is hidden, the window is announced, the clock is live.</p>
          </article>
          <article className="ck-step">
            <div className="n">02</div>
            <h3>One call, locked</h3>
            <p>Higher or lower. Once you lock it, you cannot take it back — the market continues unfolding without you.</p>
          </article>
          <article className="ck-step">
            <div className="n">03</div>
            <h3>A verified close</h3>
            <p>The server reads the price and settles the call. Rating, streak and credential move from the result.</p>
          </article>
        </div>
      </section>

      {/* ── credentials ── */}
      <section id="credentials" className="ck-sec-block">
        <div className="ck-kicker"><i />Credentials</div>
        <h2>Four are public.<br /><span>Two are secret.</span></h2>
        <p className="ck-sec-lead">
          Each tier is a different material, earned from verified calls. The last two are never shown,
          never named, never previewed.
        </p>
        <div className="ck-cards">
          {PUBLIC_TIERS.map((t) => (
            <figure key={t.file} className="ck-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/cards/${t.file}.webp`} alt={t.name} />
              <figcaption>{t.name}</figcaption>
            </figure>
          ))}
          <div className="ck-card sealed"><span>SEALED · 05</span></div>
          <div className="ck-card sealed"><span>SEALED · 06</span></div>
        </div>
      </section>

      {/* ── proof ── */}
      <section id="proof" className="ck-sec-block">
        <div className="ck-kicker"><i />Proof</div>
        <h2>The board.<br /><span>Every card earned.</span></h2>
        <p className="ck-sec-lead">
          Results are read from the database, not from screenshots. {day.players} traders played the
          last session, {day.runs} runs recorded.
        </p>
        <div className="ck-wall">
          {runs.slice(0, 9).map((r) => (
            <Link key={r.runId} href={`/r/${r.runId}`} className="ck-wallrow">
              <b>@{r.handle}</b>
              <em>{r.score.toFixed(1)}</em>
            </Link>
          ))}
          {runs.length === 0 && <div className="ck-sub">No runs recorded yet.</div>}
        </div>
        <div style={{ marginTop: 26 }}>
          <Link href="/terminal" className="ck-ghost">Open the terminal</Link>
        </div>
      </section>

      {/* ── rivals ── */}
      <section id="rivals" className="ck-sec-block">
        <div className="ck-kicker"><i />Rivals</div>
        <h2>Climb.<br /><span>Or be passed.</span></h2>
        <p className="ck-sec-lead">The ladder is public and moves every session.</p>
        <div className="ck-ladder-wide">
          {ladder.map((t) => (
            <Link key={t.handle} href={`/p/${t.handle}`}>
              <span>#{t.rank}</span>
              <b>@{t.handle}</b>
              <span>{t.tier}</span>
              <em>{t.rating.toLocaleString("en-US")}</em>
            </Link>
          ))}
        </div>
      </section>

      <section className="ck-land-end">
        <h2>Read the tape.<br /><span>Own the rank.</span></h2>
        <div style={{ marginTop: 34 }}>
          <Link href="/run" className="ck-land-cta">Enter the arena</Link>
        </div>
      </section>
    </div>
  );
}
