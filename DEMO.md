# Demo video — 3 minutes, shot by shot

Record at 1440×900 (or 1920×1080), browser zoom 100%, no dev overlay.
Use Screen Studio for the zoom-ins; record in one take, then trim.

---

## 0:00 — 0:15 · The hook

**Screen:** the landing page, static.

**Voice:**
> "Every trader on Crypto Twitter has a track record. A screenshot, a spreadsheet, a pinned tweet. None of it is verifiable — and all of it is editable. This is Rewind."

Slowly scroll so the headline "Prove you can trade. Without risking a dollar." and the today's-run card are both visible.

## 0:15 — 0:30 · The product

**Screen:** same page, zoom into the "Today's run" card.

**Voice:**
> "Every day, one asset and one 90-day window of real market history are picked from a hash of the date. Everyone who plays today gets the same tape, the same thousand dollars, and 90 seconds. You can only be in or out. And the asset stays hidden until the end."

Point at the blurred asset name, the window dates, and the "Data by Coingecko API" badge.

## 0:30 — 1:40 · The run (the centrepiece)

Click **Start the run**, type a handle, click play. Do **not** cut this part — the tension is the product.

**Voice (live, over the run):**
> "Ninety days, one day per second. I'm in, I'm out — every switch costs ten basis points. The line is the real price. I don't know what I'm trading yet."

Switch 4–6 times, deliberately: one early entry, one exit before a drop, one re-entry near the end. Let the equity move.

At the end, the reveal lands.

**Voice:**
> "…and it was Bitcoin, in the spring of 2022.”

(swap in whatever asset and era the day actually serves — the reveal is the point.)

## 1:40 — 2:10 · The verdict

**Screen:** the result page. Let it sit for two seconds before talking.

**Voice:**
> "My score isn't my return. It's where I landed between buy-and-hold and a perfect-foresight oracle — how much of the opportunity was actually there, and how much of it I captured. I beat holding by 32%, I captured 61% of what was available. That's a 78."

Scroll to the metrics row, then to the credential card.

> "The card is the thing that persists: a rating that only moves with evidence, and a tier that needs both rating and volume — so one lucky tape can't buy you a rank."

## 2:10 — 2:35 · The proof

**Screen:** click **Verify on Solana**. Show the transaction on Solscan.

**Voice:**
> "This is what makes it a credential and not a leaderboard. Every run is hashed and written to Solana as a memo. The hash covers the asset, every one of my 89 decisions, my equity and my score. Anyone can recompute it and compare. I can't edit this, and neither can Rewind."

Zoom on the memo string `rewind:v1:2026-12-02:…` and the block time.

## 2:35 — 3:00 · The close

**Screen:** the leaderboard, then the profile page, then back to the landing hero.

**Voice:**
> "A verifiable rating is useful to more than the player. Prop firms spend a fortune finding traders they can't verify. Sponsors want an audience that actually trades. Rewind is the measurement layer both of them already need — and the daily run is how it gets earned. Real market history, timestamped on Solana."

End on the logo. No music sting longer than a second.

---

## Pre-flight checklist

1. `pnpm build && pnpm start` — never record from `next dev` (dev overlay).
2. Fund the devnet signer so the anchor is real: `pnpm keypair`, then https://faucet.solana.com.
3. Seed demo players so the board isn't empty: `pnpm demo:seed`.
4. Reset your browser handle so the run starts fresh.
5. Hide bookmarks bar, notifications off, cursor visible but calm.
6. Two takes maximum — the second one is always better.
