import { NextResponse } from "next/server";
import { HORIZONS, betsFor, betStats, isHorizon, placeBet, resolveDue } from "@/lib/bets";

export const dynamic = "force-dynamic";

const PRO = process.env.COINGECKO_API_KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY;
const headers: Record<string, string> = KEY ? { "x-cg-pro-api-key": KEY } : {};

function clean(handle: unknown): string {
  return String(handle ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 18);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const handle = clean(searchParams.get("handle"));
  if (!handle) return NextResponse.json({ bets: [], stats: null });
  await resolveDue(handle);
  const [bets, stats] = await Promise.all([betsFor(handle), betStats(handle)]);
  return NextResponse.json({ bets, stats, horizons: HORIZONS });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  const handle = clean(body.handle);
  const assetId = String(body.assetId ?? "");
  const symbol = String(body.symbol ?? "").toUpperCase().slice(0, 8);
  const side = body.side === "down" ? "down" : "up";
  const horizon = body.horizon;

  if (!handle) return NextResponse.json({ error: "Pick a handle first" }, { status: 400 });
  if (!assetId || !symbol) return NextResponse.json({ error: "Unknown asset" }, { status: 400 });
  if (!isHorizon(horizon)) return NextResponse.json({ error: "Unknown horizon" }, { status: 400 });

  // price is read server-side: a client cannot pick its own entry
  let entry = Number(body.entry);
  try {
    const res = await fetch(
      `${PRO}/simple/price?ids=${encodeURIComponent(assetId)}&vs_currencies=usd`,
      { headers, next: { revalidate: 15 } },
    );
    if (res.ok) {
      const data = (await res.json()) as Record<string, { usd: number }>;
      const live = data[assetId]?.usd;
      if (live) entry = live;
    }
  } catch {
    // fall back to the client price if the feed is down
  }
  if (!entry || !Number.isFinite(entry) || entry <= 0) {
    return NextResponse.json({ error: "Price unavailable" }, { status: 502 });
  }

  const bet = await placeBet({ handle, assetId, symbol, side, horizon, entry });
  return NextResponse.json({ bet });
}
