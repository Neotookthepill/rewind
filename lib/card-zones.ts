import type { TierKey } from "./card-tiers";

export type Zone = { x: number; y: number; w: number; h: number };

export type TierZones = {
  /** big score, usually the empty middle band */
  score: Zone;
  /** three cells: accuracy / runs / streak */
  stats: [Zone, Zone, Zone];
  /** proof hash line */
  proof?: Zone;
  /** handle + rank, optional when the art has no room */
  handle?: Zone;
  rank?: Zone;
  /** text alignment inside the zones */
  align: "left" | "center" | "right";
  /** score colour: accent or ink */
  scoreColor: "accent" | "ink";
  /** multiplier on the default score size */
  scoreScale?: number;
  /** override the score ink (used when the art is dark behind it) */
  scoreHex?: string;
  /** override the proof ink */
  proofHex?: string;
  /** override the ink used for stats, handle and rank */
  fieldsHex?: string;
};

/**
 * Coordinates are fractions of the card (0..1), measured against the six
 * rendered shells in /public/cards. Data is drawn live on top.
 */
export const ZONES: Record<TierKey, TierZones> = {
  common: {
    score: { x: 0.09, y: 0.60, w: 0.6, h: 0.1 },
    stats: [
      { x: 0.13, y: 0.78, w: 0.24, h: 0.05 },
      { x: 0.38, y: 0.78, w: 0.24, h: 0.05 },
      { x: 0.63, y: 0.78, w: 0.24, h: 0.05 },
    ],
    proof: { x: 0.09, y: 0.725, w: 0.82, h: 0.03 },
    handle: { x: 0.09, y: 0.695, w: 0.5, h: 0.03 },
    align: "left",
    scoreColor: "accent",
    scoreScale: 1.28,
  },
  rare: {
    score: { x: 0.40, y: 0.62, w: 0.52, h: 0.1 },
    stats: [
      { x: 0.12, y: 0.8, w: 0.24, h: 0.05 },
      { x: 0.38, y: 0.8, w: 0.24, h: 0.05 },
      { x: 0.64, y: 0.8, w: 0.24, h: 0.05 },
    ],
    proof: { x: 0.1, y: 0.75, w: 0.8, h: 0.03 },
    align: "right",
    scoreColor: "accent",
    scoreScale: 0.82,
  },
  epic: {
    score: { x: 0.30, y: 0.60, w: 0.62, h: 0.12 },
    stats: [
      { x: 0.12, y: 0.79, w: 0.24, h: 0.05 },
      { x: 0.38, y: 0.79, w: 0.24, h: 0.05 },
      { x: 0.64, y: 0.79, w: 0.24, h: 0.05 },
    ],
    proof: { x: 0.1, y: 0.74, w: 0.8, h: 0.03 },
    align: "right",
    scoreColor: "accent",
    scoreScale: 0.8,
  },
  legendary: {
    score: { x: 0.09, y: 0.44, w: 0.55, h: 0.1 },
    stats: [
      { x: 0.14, y: 0.83, w: 0.18, h: 0.045 },
      { x: 0.36, y: 0.83, w: 0.18, h: 0.045 },
      { x: 0.58, y: 0.83, w: 0.18, h: 0.045 },
    ],
    align: "center",
    scoreColor: "ink",
    scoreScale: 1.75,
    scoreHex: "#f7e6c8",
  },
  mythic: {
    score: { x: 0.40, y: 0.41, w: 0.52, h: 0.12 },
    stats: [
      { x: 0.14, y: 0.8, w: 0.22, h: 0.05 },
      { x: 0.4, y: 0.8, w: 0.22, h: 0.05 },
      { x: 0.66, y: 0.8, w: 0.22, h: 0.05 },
    ],
    proof: { x: 0.11, y: 0.75, w: 0.6, h: 0.03 },
    align: "center",
    scoreColor: "ink",
  },
  god: {
    score: { x: 0.1, y: 0.44, w: 0.8, h: 0.1 },
    stats: [
      { x: 0.13, y: 0.76, w: 0.24, h: 0.05 },
      { x: 0.39, y: 0.76, w: 0.24, h: 0.05 },
      { x: 0.65, y: 0.76, w: 0.24, h: 0.05 },
    ],
    proof: { x: 0.12, y: 0.235, w: 0.76, h: 0.03 },
    proofHex: "#2b2b29",
    fieldsHex: "#2b2b29",
    rank: { x: 0.12, y: 0.19, w: 0.35, h: 0.03 },
    align: "center",
    scoreColor: "ink",
    scoreScale: 0.86,
    scoreHex: "#2b2b29",
  },
};
