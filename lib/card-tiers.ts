export type TierKey = "common" | "rare" | "epic" | "legendary" | "mythic" | "god";

export type CardData = {
  handle: string;
  score: number;
  rank: number;
  runs: number;
  accuracy: number;
  bestScore: number;
  streak: number;
  proof: string;
  id: string;
  prices: number[];
  asset: string;
  entry: string;
  exit: string;
};

export type TierConfig = {
  key: TierKey;
  n: string;
  name: string;
  sub: string;
  /** ink for the printed content */
  ink: string;
  /** accent used for score + curve */
  accent: string;
  /** base paper / body colour */
  paper: string;
  /** secondary body colour (edge, strata) */
  body: string;
  /** what the market curve looks like on this tier */
  curve: "printed" | "verified" | "layered" | "archived" | "sculpted" | "absolute";
  material: {
    metalness: number;
    roughness: number;
    clearcoat?: number;
    clearcoatRoughness?: number;
    transmission?: number;
    thickness?: number;
    ior?: number;
    iridescence?: number;
    iridescenceIOR?: number;
    sheen?: number;
    normalScale: number;
  };
  /** default sample content, replaced by real data in the product */
  sample: CardData;
};

const prices = (seed: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const t = i / 27;
    return 50 + Math.sin(t * 6 + seed) * 16 + Math.sin(t * 14 + seed) * 5 - t * 12;
  });

export const TIERS: TierConfig[] = [
  {
    key: "common",
    n: "01",
    name: "COMMON",
    sub: "RAW RECORD",
    ink: "#211d18",
    accent: "#e4552b",
    paper: "#eee0c8",
    body: "#c9b696",
    curve: "printed",
    material: { metalness: 0, roughness: 0.94, normalScale: 1.1 },
    sample: {
      handle: "@ones",
      score: 920,
      rank: 412,
      runs: 9,
      accuracy: 52,
      bestScore: 920,
      streak: 5,
      proof: "0x8f2a…31c4",
      id: "RM-0009-0412",
      prices: prices(0.4),
      asset: "BTC",
      entry: "38,430",
      exit: "37,821",
    },
  },
  {
    key: "rare",
    n: "02",
    name: "RARE",
    sub: "VERIFIED RECORD",
    ink: "#12224a",
    accent: "#1b3fd0",
    paper: "#f3efe4",
    body: "#c9d4ee",
    curve: "verified",
    material: { metalness: 0.15, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, normalScale: 0.5 },
    sample: {
      handle: "@ones",
      score: 1117,
      rank: 128,
      runs: 13,
      accuracy: 56,
      bestScore: 1117,
      streak: 5,
      proof: "0x41d9…7a02",
      id: "RM-0013-0128",
      prices: prices(1.1),
      asset: "BTC",
      entry: "38,430",
      exit: "37,821",
    },
  },
  {
    key: "epic",
    n: "03",
    name: "EPIC",
    sub: "LIVING RECORD",
    ink: "#2a1a4a",
    accent: "#7b4ff0",
    paper: "#e9e2f8",
    body: "#b9d6f2",
    curve: "layered",
    material: { metalness: 0.1, roughness: 0.16, transmission: 0.55, thickness: 0.8, ior: 1.45, iridescence: 0.4, clearcoat: 1, clearcoatRoughness: 0.1, normalScale: 0.35 },
    sample: {
      handle: "@ones",
      score: 1326,
      rank: 37,
      runs: 18,
      accuracy: 58,
      bestScore: 1326,
      streak: 7,
      proof: "0x9c31…b55e",
      id: "RM-0018-0037",
      prices: prices(2.2),
      asset: "SOL",
      entry: "138.20",
      exit: "170.00",
    },
  },
  {
    key: "legendary",
    n: "04",
    name: "LEGENDARY",
    sub: "PUBLIC ARCHIVE",
    ink: "#1a0d08",
    accent: "#e0431f",
    paper: "#d8351b",
    body: "#8e2210",
    curve: "archived",
    material: { metalness: 0.08, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.12, normalScale: 1.4 },
    sample: {
      handle: "@ones",
      score: 1548,
      rank: 9,
      runs: 26,
      accuracy: 58,
      bestScore: 1548,
      streak: 12,
      proof: "0x77aa…e910",
      id: "RM-0026-0009",
      prices: prices(3.1),
      asset: "ETH",
      entry: "2,480",
      exit: "2,950",
    },
  },
  {
    key: "mythic",
    n: "05",
    name: "MYTHIC",
    sub: "MASTER RECORD",
    ink: "#3a342a",
    accent: "#c0392b",
    paper: "#efe9dc",
    body: "#d9d2c2",
    curve: "sculpted",
    material: { metalness: 0.2, roughness: 0.55, sheen: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.5, normalScale: 2.2 },
    sample: {
      handle: "@ones",
      score: 1724,
      rank: 3,
      runs: 34,
      accuracy: 64,
      bestScore: 1724,
      streak: 22,
      proof: "0x2be4…0cc1",
      id: "RM-0034-0003",
      prices: prices(4.3),
      asset: "BTC",
      entry: "35,440",
      exit: "42,981",
    },
  },
  {
    key: "god",
    n: "06",
    name: "GOD TIER",
    sub: "ABSOLUTE PROOF",
    ink: "#efe9dc",
    accent: "#e0431f",
    paper: "#dcd8cf",
    body: "#4a4844",
    curve: "absolute",
    material: { metalness: 0.05, roughness: 0.06, transmission: 0.88, thickness: 1.4, ior: 1.46, clearcoat: 1, clearcoatRoughness: 0.03, normalScale: 0.2 },
    sample: {
      handle: "@ones",
      score: 1900,
      rank: 1,
      runs: 187,
      accuracy: 74,
      bestScore: 1900,
      streak: 147,
      proof: "08545c…0a6642",
      id: "RM-0187-0001",
      prices: prices(5.2),
      asset: "SOL",
      entry: "182.40",
      exit: "215.00",
    },
  },
];

export const tierByKey = (key: TierKey) => TIERS.find((t) => t.key === key) ?? TIERS[0];
