"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CandlestickSeries,
  HistogramSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import type { Candle, LiveAsset } from "@/lib/live";

const TIMEFRAMES = [
  { label: "5 min", minutes: 5, horizon: 5 },
  { label: "15 min", minutes: 15, horizon: 15 },
  { label: "1 h", minutes: 60, horizon: 60 },
] as const;

type Bet = {
  id: string;
  symbol: string;
  side: "up" | "down";
  entry: number;
  expires: number;
  horizon: number;
  status: "open" | "won" | "lost";
  exit?: number;
};

function money(v: number) {
  if (v >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (v >= 1) return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return v.toPrecision(4);
}

export function LiveTerminal({ assets }: { assets: LiveAsset[] }) {
  const [active, setActive] = useState(0);
  const [tf, setTf] = useState<(typeof TIMEFRAMES)[number]>(TIMEFRAMES[0]);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [bets, setBets] = useState<Bet[]>([]);
  const [now, setNow] = useState(Date.now());

  const box = useRef<HTMLDivElement | null>(null);
  const chart = useRef<IChartApi | null>(null);
  const series = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const vol = useRef<ISeriesApi<"Histogram"> | null>(null);
  const asset = assets[active];

  // load candles for the active asset + timeframe
  useEffect(() => {
    let dead = false;
    fetch(`/api/live/candles?id=${asset.id}&minutes=${tf.minutes}`)
      .then((r) => r.json())
      .then((d: { candles: Candle[] }) => {
        if (!dead) setCandles(d.candles ?? []);
      })
      .catch(() => undefined);
    return () => {
      dead = true;
    };
  }, [asset.id, tf.minutes]);

  // build the chart once
  useEffect(() => {
    if (!box.current) return;
    const c = createChart(box.current, {
      layout: { background: { color: "transparent" }, textColor: "#6e685e", fontFamily: "JetBrains Mono, monospace", fontSize: 10 },
      grid: { vertLines: { color: "rgba(11,11,12,0.05)" }, horzLines: { color: "rgba(11,11,12,0.05)" } },
      rightPriceScale: { borderColor: "rgba(11,11,12,0.12)" },
      timeScale: { borderColor: "rgba(11,11,12,0.12)", timeVisible: true, secondsVisible: false },
      crosshair: {
        mode: 0,
        vertLine: { color: "#ff3c00", width: 2, style: LineStyle.Dotted, labelBackgroundColor: "#ff3c00" },
        horzLine: { color: "#ff3c00", width: 2, style: LineStyle.Dotted, labelBackgroundColor: "#ff3c00" },
      },
      handleScale: true,
      handleScroll: true,
      autoSize: true,
    });
    chart.current = c;

    series.current = c.addSeries(CandlestickSeries, {
      upColor: "#0f7a4f",
      downColor: "#c8341a",
      borderUpColor: "#0f7a4f",
      borderDownColor: "#c8341a",
      wickUpColor: "#0f7a4f",
      wickDownColor: "#c8341a",
    });

    vol.current = c.addSeries(HistogramSeries, {
      color: "rgba(11,11,12,0.25)",
      priceScaleId: "vol",
      priceFormat: { type: "volume" },
    });
    c.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });

    return () => {
      c.remove();
      chart.current = null;
    };
  }, []);

  // push data
  useEffect(() => {
    if (!series.current || !vol.current || candles.length === 0) return;
    series.current.setData(
      candles.map((k) => ({
        time: Math.floor(k.time / 1000) as UTCTimestamp,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
      })),
    );
    vol.current.setData(
      candles.map((k) => ({
        time: Math.floor(k.time / 1000) as UTCTimestamp,
        value: Math.abs(k.close - k.open),
        color: k.close >= k.open ? "rgba(15,122,79,0.25)" : "rgba(200,52,26,0.25)",
      })),
    );
    chart.current?.timeScale().fitContent();
  }, [candles]);

  // tick
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // resolve bets
  useEffect(() => {
    const t = setInterval(() => {
      setBets((prev) => {
        if (!prev.some((b) => b.status === "open" && b.expires <= Date.now())) return prev;
        return prev.map((b) => {
          if (b.status !== "open" || b.expires > Date.now()) return b;
          const price = assets.find((a) => a.symbol === b.symbol)?.price ?? b.entry;
          const won = b.side === "up" ? price >= b.entry : price <= b.entry;
          return { ...b, status: won ? "won" : "lost", exit: price };
        });
      });
    }, 1000);
    return () => clearInterval(t);
  }, [assets]);

  function place(side: "up" | "down") {
    const horizon = tf.horizon;
    setBets((prev) => [
      {
        id: `${Date.now()}`,
        symbol: asset.symbol,
        side,
        entry: asset.price,
        expires: Date.now() + horizon * 60 * 1000,
        horizon,
        status: "open",
      },
      ...prev,
    ]);
  }

  const open = bets.filter((b) => b.status === "open");
  const closed = bets.filter((b) => b.status !== "open");
  const wins = closed.filter((b) => b.status === "won").length;

  const stats = useMemo(() => {
    if (!closed.length) return null;
    return { rate: Math.round((wins / closed.length) * 100), wins, total: closed.length };
  }, [closed.length, wins]);

  return (
    <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-6 py-8 lg:grid-cols-[1fr_340px]">
      <div>
        {/* asset strip */}
        <div className="flex flex-wrap gap-2">
          {assets.map((a, i) => (
            <button
              key={a.id}
              onClick={() => setActive(i)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                i === active ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink/40"
              }`}
            >
              <span className="font-mono text-[11px] font-semibold">{a.symbol}</span>
              <span className="font-mono text-[11px] opacity-70">{money(a.price)}</span>
              <span className={`font-mono text-[10px] ${a.change24h >= 0 ? "text-[#0f7a4f]" : "text-[#c8341a]"}`}>
                {a.change24h >= 0 ? "+" : ""}
                {a.change24h.toFixed(2)}%
              </span>
            </button>
          ))}
        </div>

        {/* header */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash">
              {asset.name} · live
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-serif text-[42px] leading-none">${money(asset.price)}</span>
              <span className={`font-mono text-[12px] ${asset.change24h >= 0 ? "text-[#0f7a4f]" : "text-[#c8341a]"}`}>
                {asset.change24h >= 0 ? "▲" : "▼"} {Math.abs(asset.change24h).toFixed(2)}%
              </span>
            </div>
          </div>

          <div className="flex gap-1 rounded-lg border border-ink/15 p-1">
            {TIMEFRAMES.map((t) => (
              <button
                key={t.minutes}
                onClick={() => setTf(t)}
                className={`rounded px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                  t.minutes === tf.minutes ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div ref={box} className="mt-4 h-[420px] w-full" />

        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ash">
          <span>Source · CoinGecko</span>
          <span>Granularité · {tf.label}</span>
          <span>Bougies · {candles.length}</span>
        </div>
      </div>

      {/* bet panel */}
      <aside className="rounded-xl border border-ink/15 bg-[#faf7f0] p-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash">Place a call</div>
        <div className="mt-2 font-serif text-[22px] leading-tight">
          {asset.symbol} {tf.label === "1 h" ? "in one hour" : `in ${tf.label}`}
        </div>
        <div className="mt-1 font-mono text-[11px] text-ink/55">
          Entry ${money(asset.price)} · resolves at candle close
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => place("up")}
            className="rounded-lg bg-[#0f7a4f] py-3 text-[13px] font-semibold text-paper transition-transform hover:-translate-y-0.5"
          >
            Higher ▲
          </button>
          <button
            onClick={() => place("down")}
            className="rounded-lg bg-[#c8341a] py-3 text-[13px] font-semibold text-paper transition-transform hover:-translate-y-0.5"
          >
            Lower ▼
          </button>
        </div>

        {open.length > 0 && (
          <div className="mt-5">
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Open</div>
            <div className="mt-2 space-y-2">
              {open.map((b) => {
                const left = Math.max(0, b.expires - now);
                const mm = String(Math.floor(left / 60000)).padStart(2, "0");
                const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
                return (
                  <div key={b.id} className="flex items-center justify-between rounded-lg border border-ink/10 px-3 py-2">
                    <div>
                      <div className="font-mono text-[11px] font-semibold">
                        {b.symbol} {b.side === "up" ? "▲" : "▼"} {b.horizon}m
                      </div>
                      <div className="font-mono text-[9px] text-ash">entry ${money(b.entry)}</div>
                    </div>
                    <div className="font-mono text-[13px] tabular-nums">{mm}:{ss}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {closed.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
              <span>Resolved</span>
              {stats && <span>{stats.rate}% · {stats.wins}/{stats.total}</span>}
            </div>
            <div className="mt-2 space-y-1">
              {closed.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-center justify-between font-mono text-[10px]">
                  <span>
                    {b.symbol} {b.side === "up" ? "▲" : "▼"} {b.horizon}m
                  </span>
                  <span className={b.status === "won" ? "text-[#0f7a4f]" : "text-[#c8341a]"}>
                    {b.status === "won" ? "won" : "lost"} {b.exit ? `$${money(b.exit)}` : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-5 border-t border-ink/10 pt-3 font-mono text-[9px] leading-relaxed text-ash">
          No money at stake. Every call is timestamped and resolved from CoinGecko prices, so a track
          record here is something you can actually show.
        </p>
      </aside>
    </div>
  );
}
