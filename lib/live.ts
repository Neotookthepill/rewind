/**
 * Live market layer.
 *
 * CoinGecko granularity is the constraint everything else follows from:
 *   days=1  -> 5 minute points (288 / day)
 *   days=7  -> 1 hour points
 *   days=max-> daily
 * So the finest bet horizon is 5 minutes, not 1.
 */

export type LiveAsset = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  spark: number[];
  updatedAt: number;
};

export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

const PRO = process.env.COINGECKO_API_KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY;
const headers: Record<string, string> = KEY ? { "x-cg-pro-api-key": KEY } : {};

export const LIVE_ASSETS = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "ripple", symbol: "XRP", name: "XRP" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin" },
  { id: "chainlink", symbol: "LINK", name: "Chainlink" },
];

type ChartPoint = [number, number];

async function j<T>(url: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, next: { revalidate } } as RequestInit & { next: { revalidate: number } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Aggregate raw points into OHLC candles of `minutes` width. */
export function toCandles(points: ChartPoint[], minutes: number): Candle[] {
  const bucket = minutes * 60 * 1000;
  const out: Candle[] = [];
  for (const [ts, price] of points) {
    const time = Math.floor(ts / bucket) * bucket;
    const last = out[out.length - 1];
    if (last && last.time === time) {
      last.high = Math.max(last.high, price);
      last.low = Math.min(last.low, price);
      last.close = price;
    } else {
      // CoinGecko gives one price per bucket, so the open is the previous close
      const open = last ? last.close : price;
      out.push({
        time,
        open,
        high: Math.max(open, price),
        low: Math.min(open, price),
        close: price,
        volume: 0,
      });
    }
  }
  return out;
}

export async function liveAssets(): Promise<LiveAsset[]> {
  const ids = LIVE_ASSETS.map((a) => a.id).join(",");
  const [markets, charts] = await Promise.all([
    j<{ id: string; current_price: number; price_change_percentage_24h: number }[]>(
      `${PRO}/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`,
      30,
    ),
    Promise.all(
      LIVE_ASSETS.map((a) =>
        j<{ prices: ChartPoint[] }>(`${PRO}/coins/${a.id}/market_chart?vs_currency=usd&days=1`, 60),
      ),
    ),
  ]);

  return LIVE_ASSETS.map((asset, i) => {
    const m = markets?.find((x) => x.id === asset.id);
    const prices = charts[i]?.prices ?? [];
    return {
      id: asset.id,
      symbol: asset.symbol,
      name: asset.name,
      price: m?.current_price ?? prices.at(-1)?.[1] ?? 0,
      change24h: m?.price_change_percentage_24h ?? 0,
      spark: prices.slice(-72).map((p) => p[1]),
      updatedAt: Date.now(),
    };
  });
}

/** 24h of 5-minute points, bucketed into 5 / 15 / 60 minute candles. */
export async function candlesFor(id: string, minutes: 5 | 15 | 60): Promise<Candle[]> {
  const data = await j<{ prices: ChartPoint[] }>(
    `${PRO}/coins/${id}/market_chart?vs_currency=usd&days=1`,
    60,
  );
  if (!data?.prices) return [];
  return toCandles(data.prices, minutes);
}
