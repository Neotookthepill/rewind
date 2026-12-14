"use client";

import { useEffect, useState } from "react";

export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

/**
 * Polls the candle series so the chart itself advances, not just the price
 * label. Called with the server-rendered first frame.
 */
export function useCandles(assetId: string, minutes: 5 | 15 | 60, initial: Candle[], intervalMs = 15000) {
  const [candles, setCandles] = useState(initial);
  const [ts, setTs] = useState(0);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch(`/api/live/candles?id=${assetId}&minutes=${minutes}`, { cache: "no-store" });
        const data = (await res.json()) as { candles: Candle[] };
        if (!alive || !data.candles?.length) return;
        setCandles(data.candles);
        setTs(Date.now());
      } catch {
        // keep the last frame
      }
    };
    tick();
    const t = setInterval(tick, intervalMs);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [assetId, minutes, intervalMs]);

  return { candles, ts };
}
