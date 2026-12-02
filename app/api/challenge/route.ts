import { NextResponse } from "next/server";
import { getChallenge } from "@/lib/data";
import { isDateKey, utcToday } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? utcToday();

  if (!isDateKey(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }

  const built = getChallenge(date);
  if (!built) {
    return NextResponse.json({ error: "No market data for this run" }, { status: 503 });
  }

  const { challenge } = built;

  return NextResponse.json({
    id: challenge.id,
    date: challenge.date,
    candles: challenge.candles,
    windowStart: challenge.windowStart,
    windowEnd: challenge.windowEnd,
    category: challenge.category,
  });
}
