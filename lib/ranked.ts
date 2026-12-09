import { readDB, withDB } from "./store";
import { tierFor } from "./engine";
import type { RankedCall } from "./types";

const PRO = process.env.COINGECKO_API_KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY;
const headers: Record<string, string> = KEY ? { "x-cg-pro-api-key": KEY } : {};

async function price(assetId: string): Promise<number | null> {
  try {
    const res = await fetch(`${PRO}/simple/price?ids=${encodeURIComponent(assetId)}&vs_currencies=usd`, {
      headers,
      next: { revalidate: 5 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, { usd: number }>;
    return data[assetId]?.usd ?? null;
  } catch {
    return null;
  }
}

/** Open a ranked call. The entry price is read here, never sent by the client. */
export async function startRanked(input: {
  handle: string;
  assetId: string;
  side: "up" | "down";
  seconds: number;
}): Promise<RankedCall | null> {
  const entry = await price(input.assetId);
  if (!entry) return null;
  const now = Date.now();
  const call: RankedCall = {
    id: Math.random().toString(36).slice(2, 12),
    handle: input.handle,
    assetId: input.assetId,
    side: input.side,
    entry,
    startedAt: now,
    expiresAt: now + input.seconds * 1000,
    status: "open",
  };
  await withDB((db) => {
    db.ranked = db.ranked ?? {};
    db.ranked[call.id] = call;
  });
  return call;
}

/** Close it at the real price. The client cannot report its own result. */
export async function closeRanked(id: string): Promise<RankedCall | null> {
  const snapshot = await readDB();
  const call = snapshot.ranked?.[id];
  if (!call || call.status === "closed") return call ?? null;

  const exit = await price(call.assetId);
  if (!exit) return null;

  const delta = ((exit - call.entry) / call.entry) * 100 * (call.side === "up" ? 1 : -1);
  await withDB((db) => {
    const c = db.ranked?.[id];
    if (!c) return;
    c.exit = exit;
    c.delta = Math.round(delta * 1000) / 1000;
    c.won = delta >= 0;
    c.status = "closed";
  });

  // the call moves the rating: base points plus a magnitude bonus
  const won = delta >= 0;
  const magnitude = Math.min(28, Math.abs(delta) * 12);
  const points = Math.round(won ? 12 + magnitude : -(12 + magnitude * 0.6));

  await withDB((db) => {
    const player = db.players[call.handle] ?? {
      handle: call.handle,
      createdAt: new Date().toISOString(),
      lastPlayedAt: new Date().toISOString(),
      streak: 0,
      runs: [],
    };
    const rating = (player.rankedRating ?? 1000) + points;
    const streak = won ? (player.rankedStreak ?? 0) + 1 : 0;
    player.rankedRating = rating;
    player.rankedStreak = streak;
    player.rankedBestStreak = Math.max(player.rankedBestStreak ?? 0, streak);
    player.lastPlayedAt = new Date().toISOString();
    db.players[call.handle] = player;
  });

  const after = await readDB();
  return after.ranked?.[id] ?? null;
}

export async function rankedStanding(handle: string) {
  const db = await readDB();
  const player = db.players[handle];
  const calls = Object.values(db.ranked ?? {}).filter((c) => c.handle === handle && c.status === "closed");
  const wins = calls.filter((c) => c.won).length;
  const rating = player?.rankedRating ?? 1000;
  const streak = player?.rankedStreak ?? 0;
  const tier = tierFor(rating, calls.length);
  return {
    rating,
    streak,
    bestStreak: player?.rankedBestStreak ?? 0,
    total: calls.length,
    wins,
    accuracy: calls.length ? Math.round((wins / calls.length) * 100) : 0,
    tier: tier.label,
    tierKey: tier.key,
  };
}

export async function rankedRecord(handle: string) {
  const db = await readDB();
  const calls = Object.values(db.ranked ?? {}).filter((c) => c.handle === handle && c.status === "closed");
  const wins = calls.filter((c) => c.won).length;
  return { total: calls.length, wins, accuracy: calls.length ? Math.round((wins / calls.length) * 100) : 0 };
}
