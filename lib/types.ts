export type Category = "L1" | "L2" | "DeFi" | "Meme" | "AI" | "Infra" | "RWA";

export type AssetMeta = {
  id: string;
  symbol: string;
  name: string;
  rank: number | null;
  image: string;
};

export type AssetHistory = {
  id: string;
  category: Category;
  source: string;
  fetchedAt: string;
  days: string;
  points: [number, number][]; // [unix seconds, usd price]
};

export type Challenge = {
  id: string; // challenge date, YYYY-MM-DD
  date: string;
  createdAt: string;
  candles: number[]; // daily closes, 90 of them
  windowStart: number; // unix seconds
  windowEnd: number;
  revealEnd: number;
  category: Category;
};

export type ChallengeSecret = {
  assetId: string;
  symbol: string;
  name: string;
  image: string;
  rank: number | null;
  future: number[]; // daily closes after the window, up to 30
  futureStart: number;
};

export type RunDecision = 0 | 1;

export type RunRecord = {
  id: string;
  date: string;
  handle: string;
  assetId: string;
  symbol: string;
  name: string;
  category: Category;
  windowStart: number;
  windowEnd: number;
  decisions: RunDecision[];
  equity: number;
  hold: number;
  oracle: number;
  alpha: number;
  regret: number;
  score: number;
  trades: number;
  maxDrawdown: number;
  createdAt: string;
  hash: string;
  anchor: Anchor;
};

export type Anchor = {
  status: "anchored" | "local";
  signature?: string;
  cluster?: string;
  reason?: string;
  at: string;
};

export type PlayerRecord = {
  handle: string;
  createdAt: string;
  lastPlayedAt: string;
  streak: number;
  runs: string[];
  /** ranked call ledger, kept separate from the historic runs */
  rankedRating?: number;
  rankedStreak?: number;
  rankedBestStreak?: number;
};

export type BetHorizon = 5 | 15 | 60 | 1440;

export type Bet = {
  id: string;
  handle: string;
  assetId: string;
  symbol: string;
  side: "up" | "down";
  horizon: BetHorizon;
  entry: number;
  placedAt: number;
  expiresAt: number;
  exit?: number;
  resolvedAt?: number;
  status: "open" | "won" | "lost";
};

export type RankedCall = {
  id: string;
  handle: string;
  assetId: string;
  side: "up" | "down";
  entry: number;
  exit?: number;
  delta?: number;
  won?: boolean;
  startedAt: number;
  expiresAt: number;
  status: "open" | "closed";
};

export type DB = {
  runs: Record<string, RunRecord>;
  players: Record<string, PlayerRecord>;
  bets?: Record<string, Bet>;
  ranked?: Record<string, RankedCall>;
};
