# Rewind

**Prove you can trade. Without risking a dollar.**

Rewind is a daily skill test for traders. Every day, one asset and one 90-day window of real market history are picked from a hash of the date. Everyone who plays that day faces the exact same tape, gets the same $1,000 of virtual capital, and has 90 seconds to trade it. Your decisions are scored against a perfect-foresight oracle, hashed, and timestamped on Solana.

Built for the [Long Tail hackathon](https://superteam.fun/earn/hackathon/long-tail) (Coingecko API × Superteam, December 2026).

![Rewind landing page](docs/home.png)

<sub>Full page: [docs/full.png](docs/full.png) · Scroll sequence: [docs/sequence.png](docs/sequence.png) · The wall: [docs/wall.png](docs/wall.png) · Card system: [docs/cards.png](docs/cards.png) · 3D card: [docs/card3d.png](docs/card3d.png) · Six-tier lineup: [docs/lineup.png](docs/lineup.png) · 3D + live data: [docs/lineup3d.png](docs/lineup3d.png)</sub>

| | |
|---|---|
| ![The run](docs/play.png) | ![The result](docs/result.png) |

---

## The problem

Every trader on Crypto Twitter has a track record. A screenshot, a spreadsheet, a pinned tweet. None of it is verifiable, and all of it is editable. Meanwhile the firms that need to find good traders — prop desks, funds, copy-trading platforms — have no way to tell skill from survivorship bias.

Rewind starts from a different premise: **a performance record should be checkable by a stranger, without trusting the platform.**

## How it works

### 1. The daily seed

```
seed        = sha256("rewind:v1:" + UTC date)
asset       = universe[seed.readUInt32BE(0) % universe.length]
era         = seed.readUInt32BE(4) % 3651      // days back, up to ~10 years
windowEnd   = date - 30 days - era
windowStart = windowEnd - 90 days
```

The era offset is what makes the archive matter: a challenge can drop you into 2019 as easily as last quarter, and the "what happened next" reveal is already history. If the drawn asset did not exist yet in that era, the window falls back to its most recent one — same fallback for everyone. Anyone can recompute today's asset, era and window from the date alone, so we cannot pick a flattering chart after seeing who signed up.

### 2. The run

- $1,000 of virtual capital, no leverage, no order book.
- You are either **in cash** or **long** the asset. Nothing else.
- One trading day per second, 90 days in 90 seconds.
- 10 bps fee on every switch.
- The asset is hidden until the run ends.

### 3. The score (0–100)

Three references are computed from the same tape:

| Reference | Meaning |
|---|---|
| **Hold** | $1,000 bought at the first close, held to the last |
| **Oracle** | Best possible cash/long switching with full foresight, same fees |
| **You** | Your actual equity after your switches |

```
capture = (yourEquity − holdEquity) / (oracleEquity − holdEquity)
score   = 50 + 45 × clamp(capture, −1, 1)
```

Matching buy & hold lands at 50. Matching the oracle lands at 95. Losing to holding goes below 50, down to 0. The score measures **how much of the available opportunity you captured**, so a violent tape and a quiet tape are scored on the same scale.

### 4. The rating and the tiers

Ratings start at 1000 and move slowly, with three runs of prior belief that you are average:

```
rating = 1000 + 400 × Σ((score − 50) / 50) / (n + 3)
```

Only your best run of each day counts, so grinding cannot inflate you. Rarity requires both rating **and** volume:

| Tier | Rating | Runs |
|---|---|---|
| Common | — | 0 |
| Uncommon | 1030+ | 3 |
| Rare | 1080+ | 8 |
| Epic | 1140+ | 18 |
| Legendary | 1210+ | 40 |
| God Tier | 1290+ | 80 |

One lucky run cannot buy you a tier. That is the whole point.

### 5. The anchor

When a run is scored, we build a canonical payload — date, handle, asset, every decision, equity, score — hash it with SHA-256, and write the hash into a Solana memo instruction:

```
rewind:v1:<date>:<sha256(payload)>
```

The transaction timestamps the hash and makes it immutable. It does not store your data, only the fingerprint. Any third party can recompute the hash from the public payload and compare it to the chain — no account, no permission, no trust in us.

## Why Solana

Anchoring is a trivial transaction, so it has to be cheap enough to do **on every run for every player**, and fast enough to happen inside the request that scores the run. Solana settles a memo in about a second for a fraction of a cent. The same chain is where the credential goes next: an NFT card whose rarity derives from the rating, and USDC prize pools for sponsored seasons.

## Why Coingecko

The game is about the long tail. Anyone can replay Bitcoin. Rewind's rotation spans layer ones, layer twos, DeFi, memes, AI tokens, infrastructure and tokenised real-world assets — the assets that actually move on Solana, not just the top ten on a screen.

Prices come from the Coingecko API and are cached at challenge creation. The game reads history, not a live feed, so the tape is identical for every player and the marginal cost of a player is close to zero.

## How Coingecko API is used

Every number in the product comes from Coingecko.

| Endpoint | What it powers |
|---|---|
| `GET /coins/{id}/market_chart?vs_currency=usd&days=max` | Daily closes for the whole rotation (35 assets, up to 4,968 points each). The 90-candle run, the oracle, the score and the "what happened next" panel are all computed from this series. |
| `GET /coins/markets?vs_currency=usd&ids=…` | Name, ticker, logo and market-cap rank shown at the reveal and on the profile history. |

The pipeline (`scripts/fetch-history.mjs`) pulls the series once, caches it in `data/history/*.json`, and the game reads from the cache. That is deliberate: the challenge is history, not a live feed, so the tape is identical for every player and the cost per player is zero. It also means the whole app runs offline once fetched — a judge can clone the repo and play without a key.

With an Analyst key the script requests `days=max`; without one it falls back to the public API and 365 days. Data is attributed on every screen that displays it ("Data by Coingecko API"), on the credential card, and in the footer.

## How Solana is used

Each finished run is reduced to a canonical payload — date, handle, asset, the full decision sequence, equity, score — hashed with SHA-256, and written into a **memo instruction** on Solana:

```
rewind:v1:<date>:<sha256(payload)>
```

The transaction timestamps the hash and orders it immutably. The `/proof/[id]` page shows the exact canonical bytes, the hash, the signature and a snippet to recompute it. A third party can verify a run without trusting the database, and the payload does not contain any personal data beyond the handle.

Why Solana specifically: anchoring has to be cheap enough to run for **every run of every player** and fast enough to happen inside the request that scores it. A memo costs a fraction of a cent and confirms in about a second. The signer is a devnet keypair; `pnpm keypair` generates one and prints the address to fund at https://faucet.solana.com.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- No UI framework — hand-written CSS, one canvas chart renderer
- Data: JSON fixtures prefetched from the Coingecko API
- Storage: a single JSON file with a serialised read-modify-write (fine for an MVP; Postgres is the obvious next step)
- Solana: `@solana/web3.js`, memo instruction

## Run it locally

```bash
pnpm install

# Pull market history from Coingecko (public API, 365 days)
pnpm fetch

# Optional: a signer for onchain anchoring (devnet)
pnpm keypair        # writes SOLANA_SECRET_KEY to .env.local
# then fund the printed address at https://faucet.solana.com

pnpm dev            # http://localhost:4317
```

Without `COINGECKO_API_KEY` the fetch uses the public API and 365 days of daily closes. With a pro key it requests full history (`days=max`).

### Seeding demo players

```bash
pnpm demo:seed      # 8 players, 14 days of history
```

## Project structure

```
app/
  page.tsx            landing + today's challenge
  play/               the 90-second run
  r/[id]/             result, reveal, credential
  p/[handle]/         public profile
  leaderboard/        daily and all-time boards
  proof/[id]/         hash, anchor, verification
  how/                scoring, fairness, anchor
  about/              why Solana, why Coingecko
  api/                challenge, run submit, leaderboard
lib/
  seed.ts             deterministic daily seed + canonical hashing
  engine.ts           replay, oracle, capture score, rating, tiers
  data.ts             dataset loading, challenge building
  runs.ts             submit, rating aggregation, leaderboards
  solana.ts           memo anchoring
  store.ts            JSON store with a write queue
components/
  Game.tsx            the run loop
  PriceChart.tsx      canvas renderer (candles, markers, future)
  CredentialCard.tsx  the shareable credential
scripts/
  fetch-history.mjs   CoinGecko prefetch
  seed-demo.mjs       demo players
  gen-keypair.mjs     devnet signer
```

## What's next

- **NFT credentials** — the card as a compressed NFT whose rarity is derived from the rating.
- **Talent layer** — prop firms and copy-trading platforms pay for access to verified traders, with the player's consent.
- **Sponsored seasons** — weekly and monthly boards with USDC prize pools funded by the sponsor of the day.

## Attribution

All price data is provided by the [Coingecko API](https://www.coingecko.com/en/api). Every screen that displays a price carries the "Data by Coingecko API" attribution.

## Troubleshooting

**`Failed to load SWC binary`** — on macOS, a hardened Node binary can refuse the native
`@next/swc-*` addon (team-ID mismatch in the code signature). Next falls back to a WASM build:

```bash
pnpm add -D @next/swc-wasm-nodejs@<your next version>
NEXT_TEST_WASM_DIR="$PWD/node_modules/@next/swc-wasm-nodejs" pnpm dev
```

**Runs show "local proof"** — the signer has no SOL. Fund the address printed by
`pnpm keypair` at https://faucet.solana.com (Devnet), restart the server, and new runs anchor.

**The leaderboard is empty** — `data/db.json` is gitignored. Run `pnpm demo:seed`.

## Licence

MIT
