export const START_EQUITY = 1_000;
export const FEE_RATE = 0.001; // 10 bps per entry / exit

export type ReplayResult = {
  equity: number;
  trades: number;
  path: number[];
  maxDrawdown: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function replay(closes: number[], decisions: number[]): ReplayResult {
  let equity = START_EQUITY;
  let position: 0 | 1 = 0;
  let trades = 0;
  let peak = equity;
  let maxDrawdown = 0;
  const path = [equity];
  const n = Math.min(decisions.length, Math.max(0, closes.length - 1));

  for (let i = 0; i < n; i++) {
    const next: 0 | 1 = decisions[i] === 1 ? 1 : 0;
    if (next !== position) {
      equity *= 1 - FEE_RATE;
      position = next;
      trades += 1;
    }
    if (position === 1) equity *= closes[i + 1] / closes[i];
    path.push(equity);
    peak = Math.max(peak, equity);
    maxDrawdown = Math.min(maxDrawdown, equity / peak - 1);
  }

  return { equity, trades, path, maxDrawdown };
}

/** Buy at the open of the window and hold to the end (one fee). */
export function holdEquity(closes: number[]): number {
  if (closes.length < 2) return START_EQUITY;
  return START_EQUITY * (1 - FEE_RATE) * (closes[closes.length - 1] / closes[0]);
}

/** Perfect-foresight long/cash switching, same fees. The "oracle" ceiling. */
export function oracleEquity(closes: number[]): number {
  if (closes.length < 2) return START_EQUITY;
  let cash = START_EQUITY;
  let long = START_EQUITY * (1 - FEE_RATE);
  for (let i = 0; i < closes.length - 1; i++) {
    const r = closes[i + 1] / closes[i];
    const nextLong = Math.max(long * r, cash * (1 - FEE_RATE) * r);
    const nextCash = Math.max(cash, long * (1 - FEE_RATE));
    long = nextLong;
    cash = nextCash;
  }
  return Math.max(cash, long);
}

export type ScoreResult = ReplayResult & {
  hold: number;
  oracle: number;
  alpha: number;
  regret: number;
  capture: number;
  score: number;
};

/**
 * Score = where you landed between buy & hold (50) and the perfect-foresight
 * oracle (95). Capturing less than holding goes below 50, down to 0.
 */
export function scoreRun(closes: number[], decisions: number[]): ScoreResult {
  const base = replay(closes, decisions);
  const hold = holdEquity(closes);
  const oracle = oracleEquity(closes);

  const available = Math.max(oracle - hold, START_EQUITY * 0.05);
  const capture = (base.equity - hold) / available;

  const score = clamp(50 + 45 * clamp(capture, -1, 1), 0, 100);
  const alpha = (base.equity - hold) / START_EQUITY;
  const regret = Math.max(0, (oracle - base.equity) / START_EQUITY);

  return { ...base, hold, oracle, alpha, regret, capture, score };
}

export function captureRatio(equity: number, hold: number, oracle: number): number {
  const available = Math.max(oracle - hold, START_EQUITY * 0.05);
  return clamp((equity - hold) / available, -1, 1);
}

export function ratingFor(scores: number[]): number {
  const n = scores.length;
  if (n === 0) return 1_000;
  const sum = scores.reduce((acc, s) => acc + (s - 50) / 50, 0);
  return clamp(1_000 + 400 * (sum / (n + 3)), 400, 1_600);
}

export type Tier = {
  key: string;
  label: string;
  minRating: number;
  minRuns: number;
  color: string;
};

export const TIERS: Tier[] = [
  { key: "god", label: "God Tier", minRating: 1_290, minRuns: 80, color: "#8f1d1d" },
  { key: "legendary", label: "Legendary", minRating: 1_210, minRuns: 40, color: "#a4510b" },
  { key: "epic", label: "Epic", minRating: 1_140, minRuns: 18, color: "#63458f" },
  { key: "rare", label: "Rare", minRating: 1_080, minRuns: 8, color: "#2c5c86" },
  { key: "uncommon", label: "Uncommon", minRating: 1_030, minRuns: 3, color: "#3c6f52" },
  { key: "common", label: "Common", minRating: 0, minRuns: 0, color: "#7c756a" },
];

export function tierFor(rating: number, runs: number): Tier {
  return TIERS.find((t) => rating >= t.minRating && runs >= t.minRuns) ?? TIERS[TIERS.length - 1];
}

export function nextTier(rating: number, runs: number): { tier: Tier; runShort: number; ratingShort: number } | null {
  const current = tierFor(rating, runs);
  const idx = TIERS.findIndex((t) => t.key === current.key);
  if (idx <= 0) return null;
  const next = TIERS[idx - 1];
  return {
    tier: next,
    runShort: Math.max(0, next.minRuns - runs),
    ratingShort: Math.max(0, Math.ceil(next.minRating - rating)),
  };
}
