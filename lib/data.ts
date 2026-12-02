import fs from "node:fs";
import path from "node:path";
import { REVEAL_DAYS, RUN_DAYS, seedFor } from "./seed";
import { titleize } from "./format";
import type { AssetHistory, AssetMeta, Category, Challenge, ChallengeSecret } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const HISTORY_DIR = path.join(DATA_DIR, "history");

type Dataset = {
  histories: AssetHistory[];
  byId: Map<string, AssetHistory>;
  meta: Map<string, AssetMeta>;
  universe: { id: string; category: Category }[];
};

let cache: Dataset | null = null;

export function dataset(): Dataset {
  if (cache) return cache;

  let files: string[] = [];
  try {
    files = fs.readdirSync(HISTORY_DIR).filter((f) => f.endsWith(".json"));
  } catch {
    files = [];
  }

  const histories: AssetHistory[] = [];
  for (const file of files) {
    try {
      const raw = JSON.parse(fs.readFileSync(path.join(HISTORY_DIR, file), "utf8")) as AssetHistory;
      if (Array.isArray(raw.points) && raw.points.length >= 120) histories.push(raw);
    } catch {
      // ignore broken fixture
    }
  }
  histories.sort((a, b) => a.id.localeCompare(b.id));

  const meta = new Map<string, AssetMeta>();
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "meta.json"), "utf8")) as {
      assets: AssetMeta[];
    };
    for (const a of raw.assets) meta.set(a.id, a);
  } catch {
    // metadata is optional
  }

  let universe: { id: string; category: Category }[] = [];
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "universe.json"), "utf8")) as {
      assets: { id: string; category: Category }[];
    };
    universe = raw.assets;
  } catch {
    universe = histories.map((h) => ({ id: h.id, category: h.category }));
  }

  const byId = new Map(histories.map((h) => [h.id, h]));

  cache = { histories, byId, meta, universe };
  return cache;
}

export function datasetStats() {
  const { histories, meta } = dataset();
  const categories = new Set(histories.map((h) => h.category));
  let oldest = Infinity;
  let newest = 0;
  for (const h of histories) {
    oldest = Math.min(oldest, h.points[0][0]);
    newest = Math.max(newest, h.points[h.points.length - 1][0]);
  }
  return {
    assets: histories.length,
    categories: categories.size,
    days: Number.isFinite(oldest) ? Math.round((newest - oldest) / 86_400) : 0,
    names: histories.length,
    meta: meta.size,
  };
}

export type BuiltChallenge = { challenge: Challenge; secret: ChallengeSecret };

export function buildChallenge(date: string): BuiltChallenge | null {
  const { byId, meta, universe } = dataset();
  if (universe.length === 0) return null;

  // Index over the *declared* universe, not the files on disk, so prefetching
  // more history never changes a past or present challenge.
  const seed = seedFor(date, universe.length);
  const DAY = 86_400;

  // First pass: the asset and era the hash picked. Second pass: same assets,
  // most recent window — so an asset minted after the picked era still works.
  for (const eraDays of [seed.eraDays, 0]) {
    const windowEnd = seed.anchorEnd - eraDays * DAY;
    const windowStart = windowEnd - RUN_DAYS * DAY;
    const revealEnd = windowEnd + REVEAL_DAYS * DAY;

    for (let k = 0; k < universe.length; k++) {
      const entry = universe[(seed.assetIndex + k) % universe.length];
      const history = byId.get(entry.id);
      if (!history) continue;

      const inWindow = history.points.filter(([t]) => t >= windowStart && t <= windowEnd);
      if (inWindow.length < 60) continue;

      const window = inWindow.slice(0, RUN_DAYS);
      const closes = window.map(([, price]) => price);
      const lastT = window[window.length - 1][0];

      const future = history.points
        .filter(([t]) => t > lastT && t <= revealEnd)
        .map(([, price]) => price)
        .slice(0, REVEAL_DAYS);

      const info = meta.get(history.id);

      return {
        challenge: {
          id: date,
          date,
          createdAt: new Date().toISOString(),
          candles: closes,
          windowStart: window[0][0],
          windowEnd: lastT,
          revealEnd,
          category: history.category as Category,
        },
        secret: {
          assetId: history.id,
          symbol: info?.symbol?.toUpperCase() ?? history.id.slice(0, 4).toUpperCase(),
          name: info?.name ?? titleize(history.id),
          image: info?.image ?? "",
          rank: info?.rank ?? null,
          future,
          futureStart: revealEnd,
        },
      };
    }
  }

  return null;
}

/** Rebuild the chart for a stored run, independent of the current seed. */
export function challengeForRun(run: {
  assetId: string;
  windowStart: number;
  windowEnd: number;
  decisions: number[];
}): { candles: number[]; future: number[] } {
  const { byId } = dataset();
  const history = byId.get(run.assetId);
  if (!history) return { candles: [], future: [] };

  const window = history.points.filter(([t]) => t >= run.windowStart && t <= run.windowEnd);
  const candles = window.slice(0, run.decisions.length + 1).map(([, p]) => p);
  const lastT = window.length ? window[Math.min(window.length - 1, run.decisions.length)][0] : run.windowEnd;
  const future = history.points
    .filter(([t]) => t > lastT && t <= run.windowEnd + 30 * 86_400)
    .map(([, p]) => p)
    .slice(0, 30);

  return { candles, future };
}

const challengeCache = new Map<string, BuiltChallenge | null>();

export function getChallenge(date: string): BuiltChallenge | null {
  if (!challengeCache.has(date)) challengeCache.set(date, buildChallenge(date));
  return challengeCache.get(date) ?? null;
}
