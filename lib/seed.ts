import crypto from "node:crypto";

export const RUN_DAYS = 90;
export const REVEAL_DAYS = 30;
/** How far back the era pick can throw you, in days (~10 years). */
export const ERA_MAX_DAYS = 3_650;

/**
 * Deterministic daily seed. Same date => same asset, same era, same window.
 * The era offset lets a challenge drop you into 2019 as easily as last quarter.
 */
export function seedFor(date: string, assetCount: number) {
  const digest = crypto.createHash("sha256").update(`rewind:v1:${date}`).digest();
  const assetIndex = digest.readUInt32BE(0) % Math.max(1, assetCount);
  const eraDays = digest.readUInt32BE(4) % (ERA_MAX_DAYS + 1);

  const challengeDay = Date.parse(`${date}T00:00:00Z`);
  const anchorEnd = challengeDay - REVEAL_DAYS * 86_400_000;

  return {
    assetIndex,
    eraDays,
    anchorEnd: Math.floor(anchorEnd / 1000),
  };
}

export function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export type CanonicalRunInput = {
  date: string;
  handle: string;
  assetId: string;
  decisions: number[];
  equity: number;
  score: number;
};

export function canonicalRunPayload(run: CanonicalRunInput) {
  return {
    v: 1,
    date: run.date,
    handle: run.handle,
    assetId: run.assetId,
    decisions: run.decisions,
    equity: Math.round(run.equity * 100) / 100,
    score: Math.round(run.score * 100) / 100,
  };
}

export function runHash(run: CanonicalRunInput): string {
  return sha256(JSON.stringify(canonicalRunPayload(run)));
}

export function utcToday(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isDateKey(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
}

export function shiftDate(date: string, days: number): string {
  const t = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}
