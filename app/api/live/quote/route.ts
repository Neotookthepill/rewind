import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PRO = process.env.COINGECKO_API_KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const headers: Record<string, string> = process.env.COINGECKO_API_KEY
  ? { "x-cg-pro-api-key": process.env.COINGECKO_API_KEY }
  : {};

const IDS = ["bitcoin", "ethereum", "solana", "ripple", "dogecoin", "chainlink"];

export async function GET() {
  try {
    const res = await fetch(
      `${PRO}/coins/markets?vs_currency=usd&ids=${IDS.join(",")}&price_change_percentage=24h`,
      { headers, cache: "no-store" },
    );
    if (!res.ok) return NextResponse.json({ quotes: [], ts: Date.now() });
    const rows = (await res.json()) as {
      id: string;
      symbol: string;
      current_price: number;
      price_change_percentage_24h: number;
    }[];
    return NextResponse.json({
      ts: Date.now(),
      quotes: rows.map((r) => ({
        id: r.id,
        symbol: r.symbol.toUpperCase(),
        price: r.current_price,
        change24h: r.price_change_percentage_24h ?? 0,
      })),
    });
  } catch {
    return NextResponse.json({ quotes: [], ts: Date.now() });
  }
}
