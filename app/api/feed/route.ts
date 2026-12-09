import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/runs";
import { readDB } from "@/lib/store";
import { utcToday } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  const today = utcToday();
  let day = await getLeaderboard("day", today);
  if (day.players === 0) {
    const db = await readDB();
    const dates = Object.values(db.runs)
      .map((r) => r.date)
      .filter((d) => d <= today)
      .sort();
    const last = dates[dates.length - 1];
    if (last) day = await getLeaderboard("day", last);
  }
  const rows = day.scope === "day" ? day.rows : [];
  return NextResponse.json({
    players: day.players,
    topScore: rows[0]?.score ?? 0,
    feed: rows.slice(0, 6).map((r) => ({
      handle: r.handle,
      runId: r.runId,
      score: r.score,
      symbol: r.symbol,
      alpha: r.alpha,
      category: r.category,
    })),
  });
}
