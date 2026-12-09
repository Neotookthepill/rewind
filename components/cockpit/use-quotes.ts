"use client";

import { useEffect, useRef, useState } from "react";

export type Quote = { id: string; symbol: string; price: number; change24h: number };

/**
 * Polls the market so the interface is actually live: the server render is
 * only the first frame, never the truth.
 */
export function useQuotes(initial: Quote[], intervalMs = 12000) {
  const [quotes, setQuotes] = useState(initial);
  const [dir, setDir] = useState<Record<string, "up" | "down">>({});
  const [ts, setTs] = useState(0);
  const [age, setAge] = useState(0);
  const prev = useRef<Record<string, number>>({});

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch("/api/live/quote", { cache: "no-store" });
        const data = (await res.json()) as { quotes: Quote[]; ts: number };
        if (!alive || !data.quotes?.length) return;
        const next: Record<string, "up" | "down"> = {};
        for (const q of data.quotes) {
          const before = prev.current[q.id];
          if (before !== undefined && q.price !== before) next[q.id] = q.price > before ? "up" : "down";
          prev.current[q.id] = q.price;
        }
        setQuotes(data.quotes);
        setDir(next);
        setTs(data.ts);
        setTimeout(() => alive && setDir({}), 700);
      } catch {
        // keep the previous frame
      }
    };
    tick();
    const t = setInterval(tick, intervalMs);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [intervalMs]);

  // a visible heartbeat: proves the feed is being pulled, even when the
  // exchange price has not moved yet (CoinGecko caches ~60s)
  useEffect(() => {
    if (!ts) return;
    const t = setInterval(() => setAge(Math.floor((Date.now() - ts) / 1000)), 1000);
    return () => clearInterval(t);
  }, [ts]);

  return { quotes, dir, ts, age };
}
