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
import { useQuotes } from "./cockpit/use-quotes";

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
  const [flash, setFlash] = useState<"up" | "down" | "">("");
  const [stamp, setStamp] = useState<"up" | "down" | "">("");
  const [toast, setToast] = useState<{ symbol: string; side: string; pnl: number; won: boolean } | null>(null);
  const prevPrice = useRef(0);

  const box = useRef<HTMLDivElement | null>(null);
  const chart = useRef<IChartApi | null>(null);
  const series = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const vol = useRef<ISeriesApi<"Histogram"> | null>(null);
  const { quotes } = useQuotes(
    assets.map((a) => ({ id: a.id, symbol: a.symbol, price: a.price, change24h: a.change24h })),
    10000,
  );
  const liveAssets = assets.map((a) => {
    const q = quotes.find((x) => x.id === a.id);
    return q ? { ...a, price: q.price, change24h: q.change24h } : a;
  });
  const asset = liveAssets[active];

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

  // tick + price flash
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!prevPrice.current) {
      prevPrice.current = asset.price;
      return;
    }
    if (asset.price !== prevPrice.current) {
      setFlash(asset.price > prevPrice.current ? "up" : "down");
      prevPrice.current = asset.price;
      const t = setTimeout(() => setFlash(""), 520);
      return () => clearTimeout(t);
    }
  }, [asset.price]);

  // watch for resolutions and toast them
  const seen = useRef<Set<string>>(new Set());
  useEffect(() => {
    for (const b of bets) {
      if (b.status !== "open" && !seen.current.has(b.id)) {
        seen.current.add(b.id);
        const pnl = b.exit ? ((b.exit - b.entry) / b.entry) * (b.side === "up" ? 1 : -1) * 100 : 0;
        setToast({ symbol: b.symbol, side: b.side, pnl, won: b.status === "won" });
        setTimeout(() => setToast(null), 3200);
      }
    }
  }, [bets]);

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
      if (!res.ok) {
        setError(data.error ?? "Could not place the call");
      } else {
        setStamp(side);
        setTimeout(() => setStamp(""), 900);
      }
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

      {/* stamp when a call is placed */}
      {stamp && (
        <div
          className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center"
          style={{ animation: "rw-stamp 900ms ease-out forwards" }}
        >
          <div
            className="rounded-2xl border-[3px] px-10 py-6"
            style={{
              borderColor: stamp === "up" ? "#0f7a4f" : "#c8341a",
              color: stamp === "up" ? "#0f7a4f" : "#c8341a",
              fontFamily: "var(--serif)",
              fontSize: 72,
              lineHeight: 1,
            }}
          >
            {stamp === "up" ? "HIGHER" : "LOWER"}
          </div>
        </div>
      )}

      {/* resolution toast */}
      {toast && (
        <div
          className="fixed left-1/2 top-6 z-[95] -translate-x-1/2 rounded-xl px-6 py-4 text-paper shadow-2xl"
          style={{ animation: "rw-toast 3200ms ease forwards", background: toast.won ? "#0f7a4f" : "#c8341a" }}
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] opacity-80">
            {toast.symbol} {toast.side === "up" ? "higher" : "lower"} · resolved
          </div>
          <div className="mt-1 font-serif text-[34px] leading-none">
            {toast.won ? "won" : "lost"} {toast.pnl >= 0 ? "+" : ""}
            {toast.pnl.toFixed(2)}%
          </div>
        </div>
      )}

      <div className="mx-auto flex h-[calc(100vh-64px)] max-w-[1500px] flex-col px-6 py-4">
        {/* asset chips */}
        <div className="flex flex-wrap gap-2">
          {liveAssets.map((a, i) => (
            <button
              key={a.id}
              onClick={() => setActive(i)}
              className={`group relative overflow-hidden rounded-xl border px-3.5 py-2 text-left transition-all duration-200 ${
                i === active
                  ? "border-ink bg-ink text-paper shadow-[0_6px_0_rgba(11,11,12,0.18)]"
                  : "border-ink/15 hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-[0_6px_0_rgba(11,11,12,0.08)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] font-semibold">{a.symbol}</span>
                <span className={`font-mono text-[10px] ${a.change24h >= 0 ? "text-[#0f7a4f]" : "text-[#c8341a]"}`}>
                  {a.change24h >= 0 ? "+" : ""}
                  {a.change24h.toFixed(1)}%
                </span>
              </div>
              <div className={`font-mono text-[11px] ${i === active ? "text-paper/70" : "text-ink/50"}`}>
                ${money(a.price)}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
          {/* ── chart card ── */}
          <div className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/12 bg-[#efe9dc]/40">
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, rgba(11,11,12,0.035) 0 1px, transparent 1px 38px)",
              }}
            />

            <div className="relative flex items-start justify-between gap-4 px-5 pt-5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0f7a4f]" />
                  {asset.name} · live
                  <span className="text-ink/40">/</span>
                  <span className="text-vermilion">
                    next {tf.label} candle in{" "}
                    {(() => {
                      const ms = tf.minutes * 60000;
                      const left = ms - (now % ms);
                      const m = Math.floor(left / 60000);
                      const sec = Math.floor((left % 60000) / 1000);
                      return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
                    })()}
                  </span>
                </div>
                <div className={`mt-1 flex items-baseline gap-3 ${flash ? `rw-price ${flash}` : "rw-price"}`}>
                  <span className="font-serif text-[clamp(38px,5vw,64px)] leading-none">${money(asset.price)}</span>
                  <span className={`font-mono text-[13px] ${asset.change24h >= 0 ? "text-[#0f7a4f]" : "text-[#c8341a]"}`}>
                    {asset.change24h >= 0 ? "▲" : "▼"} {Math.abs(asset.change24h).toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="flex gap-1 rounded-lg border border-ink/15 bg-[#f2ede3] p-1">
                {TIMEFRAMES.map((t) => (
                  <button
                    key={t.minutes}
                    onClick={() => setTf(t)}
                    className={`rounded px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                      t.minutes === tf.minutes ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-2 min-h-0 flex-1">
              <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 select-none font-serif text-[190px] leading-none text-ink/[0.045]">
                {asset.symbol}
              </div>
              <div ref={box} className="relative h-full min-h-[280px] w-full" />
            </div>

            {/* open positions strip */}
            {openBets.length > 0 && (
              <div className="relative flex flex-wrap gap-2 border-t border-ink/10 px-4 py-3">
                {openBets.map((b) => {
                  const left = Math.max(0, b.expiresAt - now);
                  const total = b.horizon * 60000;
                  const done = Math.min(1, 1 - left / total);
                  const live = liveAssets.find((a) => a.symbol === b.symbol)?.price ?? b.entry;
                  const pnl = ((live - b.entry) / b.entry) * (b.side === "up" ? 1 : -1) * 100;
                  return (
                    <div key={b.id} className="flex items-center gap-3 rounded-lg border border-ink/12 bg-[#f2ede3] px-3 py-2">
                      <span className={`font-mono text-[11px] font-semibold ${b.side === "up" ? "text-[#0f7a4f]" : "text-[#c8341a]"}`}>
                        {b.symbol} {b.side === "up" ? "▲" : "▼"}
                      </span>
                      <span className={`font-mono text-[13px] tabular-nums ${pnl >= 0 ? "text-[#0f7a4f]" : "text-[#c8341a]"}`}>
                        {pnl >= 0 ? "+" : ""}
                        {pnl.toFixed(2)}%
                      </span>
                      <span className="relative h-1 w-16 overflow-hidden rounded-full bg-ink/10">
                        <span className="absolute inset-y-0 left-0 rounded-full bg-vermilion" style={{ width: `${done * 100}%` }} />
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── bet HUD ── */}
          <aside className="relative min-h-0 overflow-auto rounded-2xl border border-ink/12 bg-[#faf7f0] p-5 shadow-[0_10px_0_rgba(11,11,12,0.06)]">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">Place a call</div>
            <div className="mt-2 font-serif text-[30px] leading-none">
              {asset.symbol} in {horizon.short}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-ink/55">entry ${money(asset.price)}</div>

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

            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {HORIZONS.map((h) => (
                <button
                  key={h.value}
                  onClick={() => setHorizon(h)}
                  className={`rounded-lg py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-all ${
                    h.value === horizon.value
                      ? "bg-ink text-paper shadow-[0_4px_0_rgba(11,11,12,0.2)]"
                      : "border border-ink/15 text-ink/60 hover:-translate-y-0.5 hover:text-ink"
                  }`}
                >
                  {h.short}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => place("up")}
                className="rounded-xl bg-[#0f7a4f] py-5 text-[15px] font-semibold text-paper shadow-[0_6px_0_#0a5638] transition-transform active:translate-y-1 active:shadow-none hover:-translate-y-0.5"
              >
                Higher ▲
              </button>
              <button
                onClick={() => place("down")}
                className="rounded-xl bg-[#c8341a] py-5 text-[15px] font-semibold text-paper shadow-[0_6px_0_#8d2412] transition-transform active:translate-y-1 active:shadow-none hover:-translate-y-0.5"
              >
                Lower ▼
              </button>
            </div>

            {error && <div className="mt-3 font-mono text-[10px] text-[#c8341a]">{error}</div>}

            {stats && (
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-ink/10 bg-[#f2ede3] p-3 text-center">
                <div>
                  <div className="font-mono text-[18px] leading-none">{stats.accuracy}%</div>
                  <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ash">Accuracy</div>
                </div>
                <div>
                  <div className="font-mono text-[18px] leading-none">{stats.wins}</div>
                  <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ash">Won</div>
                </div>
                <div>
                  <div className="font-mono text-[18px] leading-none">{stats.open}</div>
                  <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ash">Open</div>
                </div>
              </div>
            )}

            {closed.length > 0 && (
              <div className="mt-4">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Last calls</div>
                <div className="mt-2 space-y-1">
                  {closed.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-ink/70">
                        {b.symbol} {b.side === "up" ? "▲" : "▼"} {b.horizon >= 1440 ? "1d" : `${b.horizon}m`}
                      </span>
                      <span className={b.status === "won" ? "text-[#0f7a4f]" : "text-[#c8341a]"}>
                        {b.status === "won" ? "won" : "lost"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ash">
          <span>Source · CoinGecko</span>
          <span>Granularité · {tf.label}</span>
          <span>Bougies · {candles.length}</span>
          <span>Prix résolu par le serveur</span>
        </div>
      </div>
    </>
  );
}
