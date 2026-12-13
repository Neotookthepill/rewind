import { randomBytes } from "node:crypto";
import { challengeForRun, getChallenge } from "./data";
import { ratingFor, scoreRun, tierFor, nextTier } from "./engine";
import { sanitizeHandle, dayLabel } from "./format";
import { isDateKey, runHash, shiftDate, utcToday } from "./seed";
import { anchorRun } from "./solana";
import { readDB, withDB } from "./store";
import type { Anchor, Category, PlayerRecord, RunDecision, RunRecord } from "./types";

export const MAX_RUNS_PER_DAY = 3;

export type SubmitInput = { handle: string; date: string; decisions: number[] };

export type SubmitResult = {
  run: RunRecord;
  reveal: {
    assetId: string;
    name: string;
    symbol: string;
    image: string;
    category: Category;
    future: number[];
    windowStart: number;
    windowEnd: number;
  };
  player: {
    handle: string;
    ratingBefore: number;
    ratingAfter: number;
    runs: number;
    streak: number;
    bestScore: number;
    tier: { key: string; label: string; color: string };
    next: { label: string; runShort: number; ratingShort: number } | null;
  };
  dayRank: { rank: number; total: number };
  attemptsLeft: number;
};

function newId(): string {
  return randomBytes(5).toString("hex");
}

/** Best score per day, which is what the rating is built on. */
export function ratedScores(runs: RunRecord[]): number[] {
  const best = new Map<string, number>();
  for (const run of runs) {
    const prev = best.get(run.date);
    if (prev === undefined || run.score > prev) best.set(run.date, run.score);
  }
  return [...best.values()];
}

export function playerRating(runs: RunRecord[]): number {
  return ratingFor(ratedScores(runs));
}

function computeStreak(dates: Set<string>, today: string): number {
  let cursor = dates.has(today) ? today : shiftDate(today, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export async function submitRun(input: SubmitInput): Promise<SubmitResult> {
  const handle = sanitizeHandle(input.handle);
  if (!handle) throw new HttpError(400, "Handle must be 2-20 characters: a-z, 0-9, _ or -");

  const date = input.date;
  if (!isDateKey(date)) throw new HttpError(400, "Invalid date");
  if (date > utcToday()) throw new HttpError(400, "That run is not open yet");

  const built = getChallenge(date);
  if (!built) throw new HttpError(503, "No market data available for this run");

  const expected = built.challenge.candles.length - 1;
  const decisions = input.decisions;
  if (!Array.isArray(decisions) || decisions.length !== expected) {
    throw new HttpError(400, "Invalid decision sequence");
  }
  const clean: RunDecision[] = decisions.map((d) => (Number(d) === 1 ? 1 : 0));

  const result = scoreRun(built.challenge.candles, clean);
  const hash = runHash({
    date,
    handle,
    assetId: built.secret.assetId,
    decisions: clean,
    equity: result.equity,
    score: result.score,
  });

  const anchor: Anchor = await anchorRun(hash, date);

  return withDB((db) => {
    const todayRuns = Object.values(db.runs).filter((r) => r.date === date);
    const mineToday = todayRuns.filter((r) => r.handle === handle);
    if (mineToday.length >= MAX_RUNS_PER_DAY) {
      throw new HttpError(429, `You have used all ${MAX_RUNS_PER_DAY} runs for this challenge`);
    }

    const player: PlayerRecord =
      db.players[handle] ??
      ({
        handle,
        createdAt: new Date().toISOString(),
        lastPlayedAt: new Date().toISOString(),
        streak: 0,
        runs: [],
      } satisfies PlayerRecord);

    const existing = player.runs.map((id) => db.runs[id]).filter(Boolean) as RunRecord[];
    const ratingBefore = ratingFor(ratedScores(existing));

    const run: RunRecord = {
      id: newId(),
      date,
      handle,
      assetId: built.secret.assetId,
      symbol: built.secret.symbol,
      name: built.secret.name,
      category: built.challenge.category,
      windowStart: built.challenge.windowStart,
      windowEnd: built.challenge.windowEnd,
      decisions: clean,
      equity: Math.round(result.equity * 100) / 100,
      hold: Math.round(result.hold * 100) / 100,
      oracle: Math.round(result.oracle * 100) / 100,
      alpha: Math.round(result.alpha * 10_000) / 10_000,
      regret: Math.round(result.regret * 10_000) / 10_000,
      score: Math.round(result.score * 100) / 100,
      trades: result.trades,
      maxDrawdown: Math.round(result.maxDrawdown * 10_000) / 10_000,
      createdAt: new Date().toISOString(),
      hash,
      anchor,
    };

    db.runs[run.id] = run;
    const updatedRuns = [...existing, run];
    const dates = new Set(updatedRuns.map((r) => r.date));

    player.runs.push(run.id);
    player.lastPlayedAt = run.createdAt;
    player.streak = computeStreak(dates, utcToday());
    db.players[handle] = player;

    const ratingAfter = ratingFor(ratedScores(updatedRuns));
    const tier = tierFor(ratingAfter, updatedRuns.length);
    const next = nextTier(ratingAfter, updatedRuns.length);
    const dayScores = todayRuns.map((r) => r.score).sort((a, b) => b - a);
    const rank = dayScores.filter((s) => s > run.score).length + 1;

    return {
      run,
      reveal: {
        assetId: built.secret.assetId,
        name: built.secret.name,
        symbol: built.secret.symbol,
        image: built.secret.image,
        category: built.challenge.category,
        future: built.secret.future,
        windowStart: built.challenge.windowStart,
        windowEnd: built.challenge.windowEnd,
      },
      player: {
        handle,
        ratingBefore: Math.round(ratingBefore),
        ratingAfter: Math.round(ratingAfter),
        runs: updatedRuns.length,
        streak: player.streak,
        bestScore: Math.max(...updatedRuns.map((r) => r.score)),
        tier: { key: tier.key, label: tier.label, color: tier.color },
        next: next
          ? { label: next.tier.label, runShort: next.runShort, ratingShort: next.ratingShort }
          : null,
      },
      dayRank: { rank, total: new Set(todayRuns.map((r) => r.handle)).size + 1 },
      attemptsLeft: MAX_RUNS_PER_DAY - (mineToday.length + 1),
    };
  });
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function getLeaderboard(scope: "day" | "all", date = utcToday()) {
  return readDB().then((db) => {
    const runs = Object.values(db.runs);

    if (scope === "day") {
      const todays = runs.filter((r) => r.date === date);
      const best = new Map<string, RunRecord>();
      for (const run of todays) {
        const prev = best.get(run.handle);
        if (!prev || run.score > prev.score) best.set(run.handle, run);
      }
      const rows = [...best.values()]
        .sort((a, b) => b.score - a.score)
        .slice(0, 50)
        .map((run, i) => ({
          rank: i + 1,
          handle: run.handle,
          runId: run.id,
          score: Math.round(run.score * 10) / 10,
          alpha: run.alpha,
          equity: run.equity,
          symbol: run.symbol,
          category: run.category,
        }));
      return { scope: "day" as const, date, rows, players: best.size, runs: todays.length };
    }

    const byPlayer = new Map<string, RunRecord[]>();
    for (const run of runs) {
      const list = byPlayer.get(run.handle) ?? [];
      list.push(run);
      byPlayer.set(run.handle, list);
    }

    // ranked calls move the rating outside the historic run pipeline, so the
    // ladder has to know about them or the identity loop never closes
    const rankedCalls = Object.values(db.ranked ?? {}).filter((c) => c.status === "closed");
    const rankedByHandle = new Map<string, { rating: number; total: number; wins: number; streak: number }>();
    for (const call of rankedCalls) {
      const entry = rankedByHandle.get(call.handle) ?? { rating: 0, total: 0, wins: 0, streak: 0 };
      entry.total += 1;
      if (call.won) entry.wins += 1;
      const player = db.players[call.handle];
      entry.rating = player?.rankedRating ?? 1000;
      entry.streak = player?.rankedStreak ?? 0;
      rankedByHandle.set(call.handle, entry);
    }

    const rows = [...byPlayer.entries()]
      .map(([handle, list]) => {
        const runRating = ratingFor(ratedScores(list));
        const ranked = rankedByHandle.get(handle);
        const rating = ranked ? ranked.rating : runRating;
        const best = list.reduce((acc, r) => (r.score > acc.score ? r : acc), list[0]);
        const tier = tierFor(rating, list.length);
        const { candles } = challengeForRun(best);
        const step = Math.max(1, Math.ceil(candles.length / 16));
        const prices = candles.filter((_, i) => i % step === 0);
        const longCount = best.decisions.filter((d) => d === 1).length;
        return {
          handle,
          rating: Math.round(rating),
          runs: list.length,
          bestScore: Math.round(best.score * 10) / 10,
          bestRunId: best.id,
          tier: tier.label,
          tierKey: tier.key,
          tierColor: tier.color,
          symbol: best.symbol,
          alpha: best.alpha,
          side: longCount > best.decisions.length / 2 ? "LONG" : "CASH",
          entry: prices.length ? prices[0] : 0,
          exit: prices.length ? prices[prices.length - 1] : 0,
          prices,
          wins: list.filter((r) => r.alpha > 0).length,
          streak: ranked ? ranked.streak : db.players[handle]?.streak ?? 0,
          ranked: ranked?.total ?? 0,
          rank: 0,
        };
      })
      .sort((a, b) => b.rating - a.rating);

    // players who only ever placed ranked calls still belong on the ladder
    for (const [handle, ranked] of rankedByHandle) {
      if (byPlayer.has(handle)) continue;
      const tier = tierFor(ranked.rating, ranked.total);
      rows.push({
        handle,
        rating: Math.round(ranked.rating),
        runs: 0,
        bestScore: 0,
        bestRunId: "",
        tier: tier.label,
        tierKey: tier.key,
        tierColor: tier.color,
        symbol: "—",
        alpha: 0,
        side: "CASH",
        entry: 0,
        exit: 0,
        prices: [] as number[],
        wins: ranked.wins,
        streak: ranked.streak,
        ranked: ranked.total,
        rank: 0,
      } as (typeof rows)[number]);
    }

    rows.sort((a, b) => b.rating - a.rating);
    const ranked = rows.slice(0, 50).map((row, i) => ({ ...row, rank: i + 1 }));

    return { scope: "all" as const, date, rows: ranked, players: ranked.length, runs: runs.length };
  });
}

export async function getProfile(handle: string) {
  const clean = sanitizeHandle(handle);
  if (!clean) return null;
  return readDB().then((db) => {
    const player = db.players[clean];
    if (!player) return null;
    const runs = player.runs.map((id) => db.runs[id]).filter(Boolean) as RunRecord[];
    runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rating = ratingFor(ratedScores(runs));
    const tier = tierFor(rating, runs.length);
    const allPlayers = Object.keys(db.players).length;
    const allRatings = Object.entries(db.players).map(([h, p]) => {
      const list = p.runs.map((id) => db.runs[id]).filter(Boolean) as RunRecord[];
      return { handle: h, rating: ratingFor(ratedScores(list)) };
    });
    const rank = allRatings.filter((p) => p.rating > rating).length + 1;
    return {
      handle: clean,
      rating: Math.round(rating),
      tier: { key: tier.key, label: tier.label, color: tier.color },
      streak: player.streak,
      runs,
      bestScore: runs.length ? Math.max(...runs.map((r) => r.score)) : 0,
      totalPlayers: allPlayers,
      rank,
      createdAt: player.createdAt,
      span: runs.length ? `${dayLabel(runs[runs.length - 1].windowStart)} — ${dayLabel(runs[0].windowEnd)}` : null,
    };
  });
}

export async function getRun(id: string) {
  const db = await readDB();
  return db.runs[id] ?? null;
}
