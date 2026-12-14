# REWIND — review prompt

Copy everything below into a fresh chat with web access.

---

You are a senior product designer and front-end engineer reviewing a live
consumer crypto product. Be blunt. I do not want encouragement, I want the
things that are wrong, with evidence.

## The product

**REWIND** — "The market remembers." A trading-skill game with a permanent,
verifiable identity. The loop:

1. A **sealed tape**: a window of real market history. The asset is hidden, the
   period is announced, a clock runs.
2. **One call**: higher or lower. Once locked the player cannot take it back.
   The market keeps moving; the panel shows WINNING or AT RISK.
3. **A verified close**: the result is revealed only at the close and is computed
   server-side from prices the browser never supplies. Rating, streak and
   credential tier follow.

There is also a **live terminal** with 5 min / 15 min / 1 h / 1 day calls on live
CoinGecko prices, and a **historic 90-second run** (90 days of history, one
decision per second).

Built for the CoinGecko × Superteam "Long Tail" hackathon, Consumer Apps track.
Judging: usefulness, CoinGecko data used meaningfully, execution as described in
the README, Solana integration, and design & demo.

## What to review

- Landing: https://venerable-malabi-61b903.netlify.app
- Terminal (the cockpit): https://venerable-malabi-61b903.netlify.app/terminal
- Ranked run: https://venerable-malabi-61b903.netlify.app/run
- Live terminal: https://venerable-malabi-61b903.netlify.app/live
- Historic run: https://venerable-malabi-61b903.netlify.app/play
- Credentials: https://venerable-malabi-61b903.netlify.app/cards
- Leaderboard / wall: https://venerable-malabi-61b903.netlify.app/leaderboard?scope=all
- A result page: https://venerable-malabi-61b903.netlify.app/r/951f8e3e5a
- README and source: https://github.com/Neotookthepill/rewind

## The rules the product must respect — do not report a violation as a bug

- **CoinGecko does not go below five minutes.** There is no per-minute candle.
  The shortest horizon is 5 minutes and the UI says so.
- The public CoinGecko feed **caches prices for about 60 seconds**. The interface
  refreshes every 8–15 seconds and prints how long ago it last pulled. It is not
  an exchange ticker.
- **Only four credentials are public** (Common, Rare, Epic, Legendary). The last
  two are secret: never shown, never named, never previewed. Sealed placeholders
  are intentional.
- **The result must never appear before the close.** Showing WINNING / AT RISK
  while the market is still moving is intentional.
- The daily chart is a **sealed historic tape** and is meant to be static. The
  live layer is the price, the positions and the proof feed.
- API keys are never in browser code; all market calls are proxied server-side.
- Settlement is server-side on purpose (anti-cheat).

## Known gaps — confirm these, do not rediscover them as surprises

- No sound at all.
- Rivals and History screens from the design handoff are not built.
- A player who only plays the ranked run now reaches the ladder, but the historic
  run and the ranked run still have separate ratings.
- No demo video yet.
- A Solana signer may be unfunded, so a proof can read "local proof".

## What I want you to do

**1. Walk it like a newcomer.** Land on `/`, then play a ranked run end to end:
click "Enter the arena", lock a call, watch the resolution, see the ceremony,
return to the terminal. Then place a call on `/live` and watch it for a full
minute. Report every moment of confusion, every dead end, every click that does
nothing.

**2. Test it like a skeptic.**
- Does anything actually change over 60 seconds, or does it look frozen?
- Reload during a run: what happens?
- Click every link in every navigation. Any 404, any link back to an old design?
- Resize to 390 px wide (phone). Is anything broken, cut, or unscrollable?
- Tab through the page with the keyboard. Is anything focusable that shouldn't
  be, or unfocusable that should be?
- Open the console. Any error, any warning that matters?
- Does the hero remain readable at 1440, 1024 and 390?
- Is the scroll working on the landing, and do the nav anchors land correctly?

**3. Judge the five hackathon criteria** explicitly, each out of 10, with the
evidence for the score: usefulness for a real user, CoinGecko data doing real
work, execution matching the README, Solana integration, design & demo quality.

**4. Judge the feel.** Is it a game or a dashboard? Does it feel alive, or
static? Is there tension before the result? Is the ceremony earned? Would
someone under 30 send a screenshot of this to a friend?

## Output format

1. **Verdict** — three sentences, no cushioning.
2. **Blocking issues** — a table: issue | severity (blocker / major / minor) |
   the exact page and step that reproduces it | what you saw | one concrete fix.
   Order by severity.
3. **The five fixes that would most improve the score**, ranked, each with the
   expected impact and the effort.
4. **Scores out of 10** for the five judging criteria, with one line of evidence
   each.
5. **What must not be broken** — the three things that are working and that a
   rushed fix would ruin.

Rules for your answer: no compliment sandwich, no "great job", no generic
advice. Every claim needs a page, a step and what you observed. If you cannot
check something, say you could not check it rather than guessing.
