"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CockpitChart } from "./chart";

type Phase = "idle" | "locked" | "resolving" | "result";

const RESOLVE_SECONDS = 12;

export function RankedRun({ candles, assetId }: { candles: number[]; assetId: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [side, setSide] = useState<"up" | "down" | null>(null);
  const [series, setSeries] = useState<number[]>(candles);
  const [entry, setEntry] = useState(0);
  const [now, setNow] = useState(0);
  const [left, setLeft] = useState(RESOLVE_SECONDS);
  const [price, setPrice] = useState(candles.at(-1) ?? 0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const lock = (s: "up" | "down") => {
    setSide(s);
    setEntry(series.at(-1) ?? 0);
    setPrice(series.at(-1) ?? 0);
    setLeft(RESOLVE_SECONDS);
    setNow(Date.now());
    setPhase("locked");
  };

  // the market keeps unfolding after the call: poll the real price
  useEffect(() => {
    if (phase !== "locked") return;
    const poll = setInterval(async () => {
      try {
        const res = await fetch(`/api/live/candles?id=${assetId}&minutes=5`, { cache: "no-store" });
        const data = (await res.json()) as { candles: { close: number }[] };
        const closes = data.candles?.map((c) => c.close) ?? [];
        if (closes.length) {
          setSeries(closes);
          setPrice(closes.at(-1) ?? 0);
        }
      } catch {
        // keep the previous tape on a transient failure
      }
    }, 3000);
    return () => clearInterval(poll);
  }, [phase, assetId]);

  useEffect(() => {
    if (phase !== "locked") return;
    const t = setInterval(() => {
      const elapsed = (Date.now() - now) / 1000;
      const remaining = Math.max(0, RESOLVE_SECONDS - elapsed);
      setLeft(Math.ceil(remaining));
      if (remaining <= 0) {
        setPhase("result");
        clearInterval(t);
      }
    }, 250);
    timer.current = t;
    return () => clearInterval(t);
  }, [phase, now]);

  const delta = entry ? ((price - entry) / entry) * 100 * (side === "up" ? 1 : -1) : 0;
  const winning = delta >= 0;
  const won = phase === "result" ? delta >= 0 : null;

  const reset = useCallback(() => {
    setPhase("idle");
    setSide(null);
    setEntry(0);
    setLeft(RESOLVE_SECONDS);
  }, []);

  return (
    <div className="ck-root" style={{ gridTemplateRows: "58px 1fr" }}>
      <header className="ck-top">
        <div className="ck-logo"><span className="ck-mark"><i /><i /><i /></span>REWIND</div>
        <nav className="ck-nav">
          <Link href="/terminal">Terminal</Link>
          <Link href="/run" className="on">Ranked run</Link>
          <Link href="/live">Live</Link>
          <Link href="/cards">Credentials</Link>
        </nav>
        <div className="ck-session">
          <span className="open">● RUN IN PROGRESS</span>
          <span>{String(left).padStart(2, "0")}s</span>
          <div className="ck-avatar">AK</div>
        </div>
      </header>

      <div className="ck-work" style={{ gridTemplateColumns: "1fr 320px", padding: 18, gap: 14 }}>
        <div className="ck-market" style={{ overflow: "hidden" }}>
          <CockpitChart candles={series} revealAt={0.82} />
          <div className="ck-tools">
            <div className="ck-symbol">
              <span className="ck-symicon">?</span>
              <div>
                <span className="ck-masked">SEALED MARKET</span>
                <div className="ck-sub">RANKED RUN · ONE CALL</div>
              </div>
            </div>
            <div className="ck-intervals"><span>1M</span><span className="on">5M</span><span>15M</span><span>1H</span></div>
          </div>

          {phase !== "idle" && (
            <div
              style={{
                position: "absolute",
                left: 20,
                bottom: 20,
                background: winning ? "rgba(216,255,63,0.12)" : "rgba(255,86,59,0.12)",
                border: `1px solid ${winning ? "#d8ff3f" : "#ff563b"}`,
                padding: "14px 18px",
                minWidth: 260,
              }}
            >
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 10, letterSpacing: ".2em", color: winning ? "#d8ff3f" : "#ff563b" }}>
                {phase === "result" ? (won ? "VERIFIED WIN" : "VERIFIED LOSS") : winning ? "WINNING" : "AT RISK"}
              </div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 34, marginTop: 6 }}>
                {delta >= 0 ? "+" : ""}
                {delta.toFixed(2)}%
              </div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 9, color: "#7c858b", marginTop: 4 }}>
                ENTRY {entry.toFixed(2)} · NOW {price.toFixed(2)}
              </div>
            </div>
          )}
        </div>

        <aside className="ck-right" style={{ border: "1px solid var(--ck-line)", overflow: "auto" }}>
          <div className="ck-sec">Your call <b>{phase === "idle" ? "OPEN" : "LOCKED"}</b></div>

          {phase === "idle" && (
            <>
              <h2 style={{ fontSize: 26, letterSpacing: "-.04em", margin: "18px 0 8px" }}>
                Which way does the next candle close?
              </h2>
              <p style={{ fontSize: 12, color: "#9da4a8", lineHeight: 1.5 }}>
                The asset stays sealed. You have one call, and the market keeps moving after you lock
                — you only see the result at the close.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 22 }}>
                <button onClick={() => lock("up")} className="ck-start" style={{ minWidth: 0, padding: "28px 0" }}>
                  Higher ▲
                </button>
                <button
                  onClick={() => lock("down")}
                  className="ck-start"
                  style={{ minWidth: 0, padding: "28px 0", background: "#ff563b", color: "#080a0b" }}
                >
                  Lower ▼
                </button>
              </div>
            </>
          )}

          {phase !== "idle" && (
            <>
              <div style={{ marginTop: 18, fontFamily: "var(--ck-mono)", fontSize: 11, color: "#9da4a8" }}>
                YOUR CALL
              </div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 28, color: side === "up" ? "#d8ff3f" : "#ff563b", marginTop: 4 }}>
                {side === "up" ? "HIGHER ▲" : "LOWER ▼"}
              </div>

              <div style={{ marginTop: 26, fontFamily: "var(--ck-mono)", fontSize: 11, color: "#9da4a8" }}>
                MARKET RESOLVES IN
              </div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 56, letterSpacing: "-.04em", lineHeight: 1 }}>
                {String(left).padStart(2, "0")}
                <span style={{ fontSize: 18, color: "#5f686d" }}>s</span>
              </div>
              <div style={{ height: 6, background: "#1b2023", marginTop: 12 }}>
                <div
                  style={{
                    height: "100%",
                    width: `${((RESOLVE_SECONDS - left) / RESOLVE_SECONDS) * 100}%`,
                    background: "#d8ff3f",
                    transition: "width .25s linear",
                  }}
                />
              </div>

              <p style={{ fontSize: 11, color: "#7c858b", marginTop: 18, lineHeight: 1.5 }}>
                Candles keep building. No result until the close — that is the rule.
              </p>
            </>
          )}

          {phase === "result" && (
            <button onClick={reset} className="ck-start" style={{ minWidth: 0, width: "100%", marginTop: 22, padding: "16px 0" }}>
              Play another market
            </button>
          )}
        </aside>
      </div>

      {/* the ceremony */}
      {phase === "result" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 120,
            background: won ? "#d8ff3f" : "#ff563b",
            color: "#080a0b",
            display: "grid",
            gridTemplateColumns: "1.2fr .8fr",
            padding: "6vw",
            animation: "ck-ceremony .55s cubic-bezier(.2,.8,.2,1)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ fontFamily: "var(--ck-mono)", fontSize: 12, letterSpacing: ".14em" }}>
              {won ? "VERIFIED WIN · ONCHAIN PROOF ATTACHED" : "VERIFIED LOSS · STREAK AT RISK"}
            </div>
            <div>
              <div style={{ fontSize: "clamp(72px,11vw,160px)", fontWeight: 900, letterSpacing: "-.09em", lineHeight: 0.8 }}>
                {won ? "YOU" : "NOT"} <br />
                {won ? "CALLED IT." : "THIS TIME."}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", borderTop: "1px solid #6b7d20", marginTop: 28, paddingTop: 16 }}>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>MOVE</span>
                  <b style={{ display: "block", fontSize: 26 }}>{delta >= 0 ? "+" : ""}{delta.toFixed(2)}%</b>
                </div>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>YOUR CALL</span>
                  <b style={{ display: "block", fontSize: 26 }}>{side === "up" ? "HIGHER" : "LOWER"}</b>
                </div>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>ENTRY</span>
                  <b style={{ display: "block", fontSize: 26 }}>{entry.toFixed(2)}</b>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 18 }}>
            <div style={{ width: "min(220px,100%)", aspectRatio: "2/3", borderRadius: 16, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.35)", transform: "rotate(5deg)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/cards/legendary.webp" alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <Link href="/terminal" className="ck-ghost" style={{ borderColor: "#080a0b", color: "#080a0b" }}>
              Back to terminal
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
