import Link from "next/link";
import { CockpitChart } from "./chart";
import { SessionClock } from "./clock";

const FACE: Record<string, string> = {
  common: "/cards/common.webp",
  rare: "/cards/rare.webp",
  epic: "/cards/epic.webp",
  legendary: "/cards/legendary.webp",
  mythic: "/cards/mythic.webp",
  god: "/cards/god.webp",
};

const TIER_NEXT: Record<string, number> = {
  common: 1040,
  rare: 1090,
  epic: 1150,
  legendary: 1215,
  mythic: 1290,
  god: 1290,
};

export type TerminalPlayer = {
  handle: string;
  rating: number;
  rank: number;
  tierKey: string;
  tier: string;
  runs: number;
  wins: number;
  streak: number;
};

export type TerminalFeed = {
  handle: string;
  runId: string;
  score: number;
  symbol: string;
  alpha: number;
  category: string;
};

export function CockpitTerminal({
  player,
  ladder,
  feed,
  date,
  window,
  candles,
  players,
  challengeScore,
}: {
  player: TerminalPlayer | null;
  ladder: TerminalPlayer[];
  feed: TerminalFeed[];
  date: string;
  window: string;
  candles: number[];
  players: number;
  challengeScore: number;
}) {
  const next = player ? TIER_NEXT[player.tierKey] ?? 1290 : 1040;
  const progress = player ? Math.min(100, (player.rating / next) * 100) : 0;
  const winRate = player && player.runs ? Math.round((player.wins / player.runs) * 100) : 0;
  const initials = player ? player.handle.slice(0, 2).toUpperCase() : "··";

  return (
    <div className="ck-root">
      <header className="ck-top">
        <div className="ck-logo">
          <span className="ck-mark"><i /><i /><i /></span>REWIND
        </div>
        <nav className="ck-nav">
          <Link href="/" className="on">Terminal</Link>
          <Link href="/leaderboard?scope=all">Rivals</Link>
          <Link href="/cards">Credentials</Link>
          <Link href="/live">Live</Link>
          <Link href="/how">How it works</Link>
        </nav>
        <div className="ck-session">
          <span className="open">● SESSION OPEN</span>
          <SessionClock />
          <div className="ck-avatar">{initials}</div>
        </div>
      </header>

      <div className="ck-tape">
        <div className="ck-tape-track">
          {[0, 1].map((k) => (
            <span key={k} style={{ display: "flex", gap: 36 }}>
              <span><b>BTC</b> live <i className="up">trading</i></span>
              <span><b>{players}</b> traders played today</span>
              <span><b>{challengeScore.toFixed(1)}</b> top score today</span>
              <span><b>{window}</b> sealed tape</span>
              <span><b>SOLANA</b> <i className="up">anchored</i></span>
              <span><b>90s</b> one run each</span>
            </span>
          ))}
        </div>
      </div>

      <div className="ck-work">
        {/* identity */}
        <aside className="ck-left">
          <div className="ck-sec">Trading identity <b>VERIFIED</b></div>
          {player && (
            <div className="ck-profile">
              <div className="ck-identity">
                <div className="ck-avatar">{initials}</div>
                <div>
                  <div className="ck-handle">@{player.handle}</div>
                  <div className="ck-sub">SOLANA PROOF · TIER {player.tier.toUpperCase()}</div>
                </div>
              </div>
              <div className="ck-rankcard">
                <div className="ck-mini">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={FACE[player.tierKey] ?? FACE.common} alt={player.tier} />
                </div>
                <div>
                  <div className="ck-rankname">{player.tier}</div>
                  <div className="ck-rankscore">{player.rating.toLocaleString("en-US")} SCORE · #{player.rank}</div>
                  <div className="ck-bar"><i style={{ width: `${progress}%` }} /></div>
                  <div className="ck-next">{Math.max(0, next - player.rating)} TO NEXT TIER</div>
                </div>
              </div>
              <div className="ck-stats">
                <div className="ck-stat"><span>Win rate</span><b className="green">{winRate}%</b></div>
                <div className="ck-stat"><span>Runs</span><b>{player.runs}</b></div>
                <div className="ck-stat"><span>Rank</span><b>#{player.rank}</b></div>
                <div className="ck-stat"><span>Streak</span><b>{player.streak}d</b></div>
              </div>
              <div className="ck-streak">
                <div>
                  <small>Current streak</small>
                  <strong>{player.streak} DAYS</strong>
                </div>
                <small>{player.streak > 0 ? "AT RISK\nTODAY" : "START\nTODAY"}</small>
              </div>
            </div>
          )}

          <div className="ck-menu">
            <Link href={player ? `/p/${player.handle}` : "/leaderboard?scope=all"}>
              <b>Performance</b><small>rating, history, calls</small><span>LIVE</span>
            </Link>
            <Link href={player ? `/p/${player.handle}` : "/leaderboard?scope=all"}>
              <b>Verified calls</b><small>{player?.wins ?? 0} profitable runs</small><span>{player?.runs ?? 0}</span>
            </Link>
            <Link href="/cards"><b>Badges</b><small>six credential tiers</small><span>06</span></Link>
            <Link href="/leaderboard?scope=all"><b>Shared proofs</b><small>the public wall</small><span>{ladder.length}</span></Link>
          </div>
        </aside>

        {/* market */}
        <main className="ck-center">
          <div className="ck-head">
            <div>
              <div className="ck-sec">Daily challenge · {date}</div>
              <h1>The same hidden tape. One shot each.</h1>
              <p>Asset and market period reveal after your final call.</p>
            </div>
            <div className="ck-live">
              <span className="ck-dot" />
              <b>{players}</b> live now
            </div>
          </div>

          <div className="ck-market">
            <CockpitChart candles={candles} />
            <div className="ck-tools">
              <div className="ck-symbol">
                <span className="ck-symicon">?</span>
                <div>
                  <span className="ck-masked">SEALED ASSET</span>
                  <div className="ck-sub">SEALED MARKET · HISTORIC TAPE</div>
                </div>
              </div>
              <div className="ck-intervals">
                <span>1M</span><span className="on">5M</span><span>15M</span><span>1H</span>
              </div>
            </div>
            <div className="ck-statsline">
              <div>Window<b>{window}</b></div>
              <div>Length<b>90 days</b></div>
              <div>Volatility<b>HIGH</b></div>
            </div>
            <div className="ck-crowd">
              <div className="split"><b>68% HIGHER</b><b>32% LOWER</b></div>
              <div className="ck-splitbar"><i style={{ width: "68%" }} /></div>
              <div className="ck-sub" style={{ marginTop: 7 }}>VISIBLE AFTER YOUR FIRST CALL</div>
            </div>
          </div>

          <div className="ck-trade">
            <div className="ck-prompt">
              <div>
                <span>Your daily run is ready</span>
                <small>90 SECONDS · ONE TAPE · ONE VERIFIED SCORE</small>
              </div>
              <strong><SessionClock /></strong>
            </div>
            <Link href="/play" className="ck-start">Start today&apos;s run</Link>
          </div>
        </main>

        {/* social */}
        <aside className="ck-right">
          <div className="ck-sec">Live proof feed <b>LIVE</b></div>
          <div className="ck-feed">
            {feed.slice(0, 4).map((f) => (
              <article key={f.runId} className="ck-event">
                <div className="ck-avatar">{f.handle.slice(0, 2).toUpperCase()}</div>
                <div>
                  <div className="ck-ehead">
                    <b>@{f.handle}</b>
                    <time>today</time>
                  </div>
                  <p>
                    Called <b>{f.alpha >= 0 ? "LONG" : "CASH"}</b> on {f.symbol} ·{" "}
                    <span className={f.alpha >= 0 ? "ck-gain" : "ck-loss"}>
                      {f.score.toFixed(1)} pts
                    </span>
                  </p>
                  <span className="ck-proof">VERIFIED RUN #{f.runId.slice(0, 6)}</span>
                </div>
              </article>
            ))}
            {feed.length === 0 && <div className="ck-sub">No run today yet. Be the first.</div>}
          </div>

          <div style={{ marginTop: 18 }}>
            <div className="ck-sec">Around your rank <span>GLOBAL</span></div>
            <div className="ck-ladder">
              {ladder.slice(0, 6).map((t) => (
                <Link key={t.handle} href={`/p/${t.handle}`} className={`ck-trader ${t.handle === player?.handle ? "you" : ""}`}>
                  <span className="pos">{t.rank}</span>
                  <b>{t.handle === player?.handle ? "YOU" : `@${t.handle}`}</b>
                  <em>{t.rating.toLocaleString("en-US")}</em>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
