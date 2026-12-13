# REWIND

**The market remembers.**

A trading-skill game with a permanent, verifiable identity. You get a hidden slice of real market
history, you make one call, the market keeps moving without you, and the close decides. Results move
your rating, your streak and your credential — and every call is anchored on Solana.

Built for the [Long Tail hackathon](https://superteam.fun/earn/hackathon/long-tail)
(CoinGecko API × Superteam, December 2026) — Consumer Apps track.

**Live:** https://venerable-malabi-61b903.netlify.app
**Repo:** https://github.com/Neotookthepill/rewind

![The landing](docs/landing.png)

---

## The loop

```
sealed tape  →  one call (higher / lower)  →  locked  →  market keeps moving  →  verified close
```

1. **A sealed tape.** A window of real market history is served. The asset is hidden, the period is
   announced, the clock runs.
2. **One call.** Higher or lower. Once locked you cannot take it back, and the screen stops helping
   you — the candles keep building with live prices while the panel shows `WINNING` or `AT RISK`.
3. **A verified close.** The result is only revealed at the close, and it is computed **server-side**
   from prices the browser never supplies. Rating, streak and credential tier follow from it.

There is also a **live terminal** for shorter horizons: 5 min, 15 min, 1 h, 1 d. You place calls
against live CoinGecko prices, they are persisted and resolved at the real price at expiry.

| | |
|---|---|
| ![The run, locked](docs/run-locked.png) | ![The ceremony](docs/run-result.png) |

---

## The credential

Six tiers, each a different material, earned from verified calls. **Four are public. Two are secret**
— never rendered, never named, never previewed.

| Tier | Material | Threshold |
|---|---|---|
| Common | printed paper | 0 |
| Rare | guilloché | 1 040 |
| Epic | layered polymer | 1 090 |
| Legendary | lacquered vermilion | 1 150 |
| *Sealed* | *never shown* | 1 215 |
| *Sealed* | *never shown* | 1 290 |

![Credentials](docs/landing.png)

The cards are real renders, composited with live data: the score, the accuracy, the streak and a
short proof id are drawn onto the artwork at runtime, so the credential always reflects the player.

<sub>Card system: [docs/cards.png](docs/cards.png) · 3D lineup: [docs/lineup3d.png](docs/lineup3d.png) · Composed: [docs/composed.png](docs/composed.png)</sub>

---

## CoinGecko at work

The hackathon requires the data to do real work, so it drives three surfaces:

| Surface | Endpoint | Granularity |
|---|---|---|
| Live terminal prices | `/coins/markets` | ~30–60 s cache |
| Candles for the chart | `/coins/{id}/market_chart?days=1` | **5 minutes** (289 points / 24 h) |
| Longer candles | `/coins/{id}/market_chart?days=7` | 1 hour |
| Call settlement | `/simple/price` | at expiry |

**The honest limit:** CoinGecko does not go below five minutes. There is no per-minute candle in this
source, so the shortest horizon is 5 minutes and the UI says so. If the feed is unavailable the
interface switches to `MARKET REPLAY` rather than presenting simulated data as live.

The API key is **never** in browser code: every call is proxied by a server route, which falls back to
the public endpoint when no key is configured.

---

## Solana

Each settled run is anchored with a memo instruction:

```
rewind:v1:<date>:<sha256(canonical run payload)>
```

The hash covers the asset, the window, every decision, the final equity and the score, so the record
can be re-derived by anyone from public data. `/proof/[id]` shows the hash, the anchor status and the
Solscan link. When no signer is configured the page says **local proof** instead of pretending.

---

## Screens

| Route | What |
|---|---|
| `/` | landing: the loop, the credentials, the board, the ladder |
| `/terminal` | the cockpit: identity, sealed market, live proof feed, rank ladder |
| `/run` | the ranked run and its result ceremony |
| `/live` | the live terminal: 5 m / 15 m / 1 h / 1 d calls, open positions, live P&L |
| `/play` | the historic 90-second run (90 days, one decision per second) |
| `/cards` | four public credentials, two sealed slots |
| `/r/[id]` | a single run: metrics, card, proof |
| `/leaderboard` | today's board, and the wall of every card earned |
| `/p/[handle]` | a trader's profile |
| `/proof/[id]` | hash, anchor, verification |
| `/how` | how scoring works |

---

## Architecture

```
Next.js 15 (App Router) · React 19 · TypeScript · Tailwind
three.js + React Three Fiber     3D credential cards
lightweight-charts (TradingView) live candles and crosshair
Motion                           landing and ceremony animation
Solana web3.js                   run anchoring (memo)
JSON store / Netlify Blobs       runs, calls, players
```

- **No database server.** Runs and calls live in a JSON document; on Netlify it is backed by Blobs,
  locally it is a file.
- **Server-side settlement.** Entry and exit prices are read by the server. A client cannot report its
  own result, which is the minimum bar for a competitive game.
- **Every fetch is bounded.** Storage and market calls race against a timeout and fall back, so a slow
  dependency can never freeze a page.

---

## Run it locally

```bash
pnpm install
cp .env.example .env.local     # optional: COINGECKO_API_KEY, SOLANA_SECRET_KEY
pnpm dev                       # http://localhost:3000
```

Optional data and demo:

```bash
pnpm fetch        # refresh the cached history used by the historic run
pnpm demo:seed    # seed a board with demo players
```

Deploy: the repo ships a `netlify.toml`; import the project, set `NEXT_PUBLIC_SITE_URL`, and Netlify
builds it. No other configuration is required.

---

## Status, honestly

**Working:** landing, cockpit, ranked run with delayed resolution and ceremony, live terminal with
persisted calls, credentials with live data, public wall, proof page.

**Not finished:** the ranked run does not yet appear in the public ladder (rating moves, the ladder
still reads historic runs); Rivals and History screens from the design handoff are not ported; there is
no sound.

**Known limit:** CoinGecko's public feed caches prices for about a minute, so the terminal refreshes
about every 8 seconds and shows how long ago it pulled — it does not tick like an exchange feed.
