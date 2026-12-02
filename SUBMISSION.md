# Superteam Earn — Long Tail submission

Copy-paste answers for the submission form.

---

**Public GitHub repository**

> https://github.com/<your-handle>/rewind

**Demo video (max 3 minutes)**

> https://youtu.be/<id>

**Project name and one-line pitch**

> **Rewind** — a daily 90-second trading test on real market history, scored on decision quality and timestamped on Solana.

**What role does Coingecko API play in your project?**

> Coingecko is the entire tape. Rewind replays real market history, so every candle on screen — and every number in the score — comes from the Coingecko API.
>
> - `GET /coins/{id}/market_chart` gives us daily closes for a 90-day window. The challenge is built from that series: 90 closes in, a full trading run out.
> - The rotation covers 32 assets across 7 categories (layer ones, layer twos, DeFi, memes, AI, infrastructure, tokenised RWA) — the long tail of the market, not just the top ten. That breadth is only possible because Coingecko indexes it all.
> - `GET /coins/markets` provides the metadata used at the reveal: name, ticker, logo, market-cap rank.
> - The "what happened next" panel is the 30 days that follow the window, so the player sees the cost of their last decision.
>
> Data is cached at challenge creation, because the game reads history rather than a live feed. That keeps the tape identical for every player and the cost per player near zero. Every screen that shows a price carries "Data by Coingecko API", as required.

**How does your project use Solana?**

> Solana is the notary, not the decoration.
>
> Every finished run produces a canonical payload — date, handle, asset, the full decision sequence, final equity, score — which we hash with SHA-256 and write into a **memo instruction** on Solana:
>
> `rewind:v1:<date>:<hash>`
>
> The transaction gives the hash a public timestamp and an immutable ordering. Anyone can recompute the hash from the payload on the proof page and compare it to the chain. That matters because the product's whole claim is that a performance record should be checkable by a stranger — a database row cannot prove that, a transaction can.
>
> Solana specifically, because anchoring has to be cheap enough to do on **every run for every player** (~$0.00001) and fast enough to happen inside the request that scores the run (~1s confirmation). The same chain is where the credential goes next: an NFT card whose rarity is derived from the rating, and sponsored USDC prize seasons.

**Team members' X handles**

> @<your-handle>

**Any feedback on building with Coingecko API?** *(optional)*

> Two things that would remove real friction for history-based products:
>
> 1. `market_chart?days=max` is not available on the public API, and `market_chart/range` requires a key — so prefetching deep history for a universe of assets means a lot of requests, and the rate limit makes it slow (30 assets took several minutes with backoff). A batch endpoint (several ids, one range, one call) would help a lot.
> 2. There is no documented "as-of" helper for reconstructing a historical window at a given granularity. We special-cased it, but any replay/backtest product ends up rebuilding the same logic.

---

## Checklist before submitting

- [ ] Repo is public and has no `.env` / API key in the history
- [ ] `README.md` explains what it is in under 30 seconds
- [ ] Video is under 3 minutes and viewable by anyone with the link
- [ ] Every price screen shows "Data by Coingecko API"
- [ ] The demo shows a real onchain anchor (fund the devnet signer first)
- [ ] Submitted on Superteam Earn before **15 December 2026, 23:59 UTC**
