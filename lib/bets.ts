import { readDB, withDB } from "./store";
import type { Bet, BetHorizon } from "./types";

const PRO = process.env.COINGECKO_API_KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY;
const headers: Record<string, string> = KEY ? { "x-cg-pro-api-key": KEY } : {};

export const HORIZONS: { value: BetHorizon; label: string; short: string }[] = [
  { value: 5, label: "5 minutes", short: "5m" },
  { value: 15, label: "15 minutes", short: "15m" },
  { value: 60, label: "1 hour", short: "1h" },
  { value: 1440, label: "1 day", short: "1d" },
];

export const isHorizon = (v: unknown): v is BetHorizon =>
  v === 5 || v === 15 || v === 60 || v === 1440;

type Chart = { prices: [number, number][] };

async function series(assetId: string, days: 1 | 7): Promise<[number, number][]> {
  try {
    const res = await fetch(`${PRO}/coins/${assetId}/market_chart?vs_currency=usd&days=${days}`, {
      headers,
      next: { revalidate: 30 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Chart;
    return data.prices ?? [];
  } catch {
    return [];
  }
}

/** Price closest to `at`: 5-minute series first, hourly as a fallback. */
async function priceAt(assetId: string, at: number): Promise<number | null> {
  for (const days of [1, 7] as const) {
    const points = await series(assetId, days);
    if (!points.length) continue;
    let best: [number, number] | null = null;
    let bestDelta = Infinity;
    for (const p of points) {
      const delta = Math.abs(p[0] - at);
      if (delta < bestDelta) {
        bestDelta = delta;
        best = p;
      }
    }
    if (best) return best[1];
  }
  return null;
}

export async function placeBet(input: {
  handle: string;
  assetId: string;
  symbol: string;
  side: "up" | "down";
  horizon: BetHorizon;
  entry: number;
}): Promise<Bet> {
  const now = Date.now();
  const bet: Bet = {
    id: Math.random().toString(36).slice(2, 12),
    handle: input.handle,
    assetId: input.assetId,
    symbol: input.symbol,
    side: input.side,
    horizon: input.horizon,
    entry: input.entry,
    placedAt: now,
    expiresAt: now + input.horizon * 60_000,
    status: "open",
  };

  await withDB((data) => {
    data.bets = data.bets ?? {};
    data.bets[bet.id] = bet;
  });

  return bet;
}

/** Resolve every open bet whose expiry has passed, from the real price at expiry. */
export async function resolveDue(handle?: string): Promise<void> {
  const now = Date.now();
  const snapshot = await readDB();
  const due = Object.values(snapshot.bets ?? {}).filter(
    (b) => b.status === "open" && b.expiresAt <= now && (!handle || b.handle === handle),
  );
  if (!due.length) return;

  const resolved = new Map<string, { exit: number; status: "won" | "lost" }>();
  for (const bet of due) {
    const exit = await priceAt(bet.assetId, bet.expiresAt);
    if (exit == null) continue;
    const won = bet.side === "up" ? exit >= bet.entry : exit <= bet.entry;
    resolved.set(bet.id, { exit, status: won ? "won" : "lost" });
  }
  if (!resolved.size) return;

  await withDB((data) => {
    data.bets = data.bets ?? {};
    for (const [id, r] of resolved) {
      const bet = data.bets[id];
      if (!bet || bet.status !== "open") continue;
      bet.exit = r.exit;
      bet.status = r.status;
      bet.resolvedAt = now;
    }
  });
}

export async function betsFor(handle: string): Promise<Bet[]> {
  const data = await readDB();
  return Object.values(data.bets ?? {})
    .filter((b) => b.handle === handle)
    .sort((a, b) => b.placedAt - a.placedAt)
    .slice(0, 60);
}

export async function betStats(handle: string) {
  const rows = await betsFor(handle);
  const closed = rows.filter((b) => b.status !== "open");
  const wins = closed.filter((b) => b.status === "won").length;
  return {
    total: closed.length,
    wins,
    open: rows.filter((b) => b.status === "open").length,
    accuracy: closed.length ? Math.round((wins / closed.length) * 100) : 0,
  };
}
