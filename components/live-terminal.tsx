"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
import { LiveIntro } from "./live-intro";

const TIMEFRAMES = [
  { label: "5 min", minutes: 5 },
  { label: "15 min", minutes: 15 },
  { label: "1 h", minutes: 60 },
] as const;

const HORIZONS = [
  { value: 5, short: "5m" },
  { value: 15, short: "15m" },
  { value: 60, short: "1h" },
  { value: 1440, short: "1d" },
] as const;

type Bet = {
  id: string;
  symbol: string;
  side: "up" | "down";
  entry: number;
  expiresAt: number;
  horizon: number;
  status: "open" | "won" | "lost";
  exit?: number;
};

type Stats = { total: number; wins: number; open: number; accuracy: number } | null;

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
  const [stats, setStats] = useState<Stats>(null);
  const [handle, setHandle] = useState("");
  const [horizon, setHorizon] = useState<(typeof HORIZONS)[number]>(HORIZONS[0]);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);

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
      layout: {
        background: { color: "transparent" },
        textColor: "#6e685e",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 10,
      },
      grid: {
        vertLines: { color: "rgba(11,11,12,0.045)", style: LineStyle.Dotted },
        horzLines: { color: "rgba(11,11,12,0.045)", style: LineStyle.Dotted },
      },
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

  // rendered on the server too, so the opening beat is never missed
  useEffect(() => {
    try {
      // ?intro=1 always replays it (used for the demo capture)
      const forced = new URLSearchParams(window.location.search).get("intro") === "1";
      if (!forced && sessionStorage.getItem("rewind:intro") === "seen") setIntro(false);
    } catch {
      // storage blocked: keep the intro
    }
  }, []);

  // handle comes from the run identity, so the record follows the player
  useEffect(() => {
    const stored = window.localStorage.getItem("rewind:handle") ?? "";
    if (stored) setHandle(stored);
  }, []);

  const refresh = useCallback(async () => {
    if (!handle) return;
    try {
      const res = await fetch(`/api/bet?handle=${handle}`, { cache: "no-store" });
      const data = (await res.json()) as { bets: Bet[]; stats: Stats };
      setBets(data.bets ?? []);
      setStats(data.stats ?? null);
    } catch {
      // keep the previous state on a transient failure
    }
  }, [handle]);

  useEffect(() => {
    if (!handle) return;
    void refresh();
    const t = setInterval(() => void refresh(), 15000);
    return () => clearInterval(t);
  }, [handle, refresh]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  async function place(side: "up" | "down") {
    if (!handle) {
      setError("Choose a handle first");
      return;
    }
    setError(null);
    try {
      const res = await fetch("/api/bet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          handle,
          assetId: asset.id,
          symbol: asset.symbol,
          side,
          horizon: horizon.value,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) setError(data.error ?? "Could not place the call");
      await refresh();
    } catch {
      setError("Network error");
    }
  }

  const openBets = bets.filter((b) => b.status === "open");
  const closed = bets.filter((b) => b.status !== "open");

  return (
    <>
      {intro && (
        <LiveIntro
          symbol={asset.symbol}
          name={asset.name}
          horizon={horizon.short}
          onDone={() => {
            sessionStorage.setItem("rewind:intro", "seen");
            setIntro(false);
          }}
        />
      )}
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

        <div className="relative mt-4 overflow-hidden rounded-xl border border-ink/10">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.55]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, rgba(11,11,12,0.035) 0 1px, transparent 1px 38px)",
            }}
          />
          <div className="pointer-events-none absolute -left-6 top-1/2 -translate-y-1/2 select-none font-serif text-[190px] leading-none text-ink/[0.045]">
            {asset.symbol}
          </div>
          <div ref={box} className="relative h-[440px] w-full" />
        </div>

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
          {asset.symbol} in {horizon.short}
        </div>
        <div className="mt-1 font-mono text-[11px] text-ink/55">
          Entry ${money(asset.price)} · resolves at candle close
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">@</span>
          <input
            value={handle}
            onChange={(e) => {
              const v = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 18);
              setHandle(v);
              window.localStorage.setItem("rewind:handle", v);
            }}
            placeholder="your handle"
            className="w-full rounded-md border border-ink/15 bg-transparent px-2 py-1.5 font-mono text-[12px] outline-none focus:border-ink/40"
          />
        </div>

        <div className="mt-3 flex gap-1">
          {HORIZONS.map((h) => (
            <button
              key={h.value}
              onClick={() => setHorizon(h)}
              className={`flex-1 rounded px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                h.value === horizon.value ? "bg-ink text-paper" : "border border-ink/15 text-ink/60 hover:text-ink"
              }`}
            >
              {h.short}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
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

        {openBets.length > 0 && (
          <div className="mt-5">
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Open</div>
            <div className="mt-2 space-y-2">
              {openBets.map((b) => {
                const left = Math.max(0, b.expiresAt - now);
                const hh = Math.floor(left / 3600000);
                const mm = String(Math.floor((left % 3600000) / 60000)).padStart(2, "0");
                const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
                const label = hh > 0 ? `${hh}h ${mm}m` : `${mm}:${ss}`;
                return (
                  <div key={b.id} className="flex items-center justify-between rounded-lg border border-ink/10 px-3 py-2">
                    <div>
                      <div className="font-mono text-[11px] font-semibold">
                        {b.symbol} {b.side === "up" ? "▲" : "▼"} {b.horizon}m
                      </div>
                      <div className="font-mono text-[9px] text-ash">entry ${money(b.entry)}</div>
                    </div>
                    <div className="font-mono text-[13px] tabular-nums">{label}</div>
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
              {stats && <span>{stats.accuracy}% · {stats.wins}/{stats.total}</span>}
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

        {error && <div className="mt-3 font-mono text-[10px] text-[#c8341a]">{error}</div>}

        <p className="mt-5 border-t border-ink/10 pt-3 font-mono text-[9px] leading-relaxed text-ash">
          No money at stake. Every call is timestamped and resolved from CoinGecko prices, so a track
          record here is something you can actually show.
        </p>
      </aside>
    </div>
    </>
  );
}
