import { getChallenge } from "@/lib/data";
import { getLeaderboard } from "@/lib/runs";
import { dateLabel, dayLabel } from "@/lib/format";
import { utcToday } from "@/lib/seed";
import { readDB } from "@/lib/store";
import { CockpitTerminal } from "@/components/cockpit/terminal";
import { liveAssets } from "@/lib/live";

export const dynamic = "force-dynamic";

export default async function TerminalPage() {
  const today = utcToday();
  const built = getChallenge(today);
  let day = await getLeaderboard("day", today);
  const all = await getLeaderboard("all", today);

  // before the first run of the day, show the last session that actually happened
  if (day.players === 0) {
    const db = await readDB();
    const dates = Object.values(db.runs)
      .map((r) => r.date)
      .filter((d) => d <= today)
      .sort();
    const last = dates[dates.length - 1];
    if (last) day = await getLeaderboard("day", last);
  }

  const dayRows = day.scope === "day" ? day.rows : [];
  const allRows = all.scope === "all" ? all.rows : [];
  const player = allRows[0] ?? null;

  const windowLabel = built
    ? `${dayLabel(built.challenge.windowStart)} → ${dayLabel(built.challenge.windowEnd)}`
    : "—";

  const quotes = await liveAssets().catch(() => []);

  const feed = dayRows.map((r) => ({
    handle: r.handle,
    runId: r.runId,
    score: r.score,
    symbol: r.symbol,
    alpha: r.alpha,
    category: r.category,
  }));

  return (
    <CockpitTerminal
      player={
        player
          ? {
              handle: player.handle,
              rating: player.rating,
              rank: player.rank,
              tierKey: player.tierKey,
              tier: player.tier,
              runs: player.runs,
              wins: player.wins,
              streak: player.streak,
            }
          : null
      }
      ladder={allRows.slice(0, 6).map((r) => ({
        handle: r.handle,
        rating: r.rating,
        rank: r.rank,
        tierKey: r.tierKey,
        tier: r.tier,
        runs: r.runs,
        wins: r.wins,
        streak: r.streak,
      }))}
      feed={feed}
      date={dateLabel(today)}
      window={windowLabel}
      candles={built?.challenge.candles ?? []}
      players={day.players}
      challengeScore={dayRows[0]?.score ?? 0}
      tapeQuotes={quotes.map((a) => ({ id: a.id, symbol: a.symbol, price: a.price, change24h: a.change24h }))}
    />
  );
}
