"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CockpitChart } from "./chart";
import { SoundToggle } from "./sound-toggle";
import { impact, tick, whoosh } from "@/lib/sound";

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
  const [handle, setHandle] = useState("");
  const [callId, setCallId] = useState<string | null>(null);
  const [record, setRecord] = useState<{ total: number; wins: number; accuracy: number } | null>(null);
  const [servereResult, setServerResult] = useState<{ won: boolean; delta: number } | null>(null);
  const [standing, setStanding] = useState<{ rating: number; streak: number; tier: string; tierKey: string } | null>(null);
  const [before, setBefore] = useState<{ rating: number; tierKey: string } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem("rewind:handle") ?? "";
    setHandle(stored);
  }, []);

  const lock = async (s: "up" | "down") => {
    const h = handle || `anon${Math.random().toString(36).slice(2, 5)}`;
    window.localStorage.setItem("rewind:handle", h);
    setHandle(h);
    setSide(s);
    setEntry(series.at(-1) ?? 0);
    setPrice(series.at(-1) ?? 0);
    setLeft(RESOLVE_SECONDS);
    setNow(Date.now());
    setPhase("locked");
    whoosh();
    // the entry price is read by the server, so the call cannot be gamed
    try {
      const res = await fetch("/api/ranked", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ handle: h, assetId, side: s, seconds: RESOLVE_SECONDS }),
      });
      const data = (await res.json()) as {
        call?: { id: string; entry: number };
        standing?: { rating: number; tierKey: string };
      };
      if (data.call) {
        setCallId(data.call.id);
        setEntry(data.call.entry);
      }
      if (data.standing) setBefore({ rating: data.standing.rating, tierKey: data.standing.tierKey });
    } catch {
      // keep the client-side entry if the network fails
    }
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
      if (Math.ceil(remaining) !== left) tick();
      if (remaining <= 0) {
        setPhase("result");
        impact((side === "up" ? series.at(-1) ?? 0 : 0) >= entry);
        clearInterval(t);
        void (async () => {
          try {
            const res = await fetch("/api/ranked", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ action: "close", id: callId }),
            });
            const data = (await res.json()) as {
              call?: { won?: boolean; delta?: number; exit?: number };
              record?: { total: number; wins: number; accuracy: number };
              standing?: { rating: number; streak: number; tier: string; tierKey: string };
            };
            if (data.call?.won !== undefined) {
              setServerResult({ won: data.call.won, delta: data.call.delta ?? 0 });
              if (data.call.exit) setPrice(data.call.exit);
            }
            if (data.record) setRecord(data.record);
            if (data.standing) setStanding(data.standing);
          } catch {
            // the visual result stands even if persistence fails
          }
        })();
      }
    }, 250);
    timer.current = t;
    return () => clearInterval(t);
  }, [phase, now]);

  const delta = entry ? ((price - entry) / entry) * 100 * (side === "up" ? 1 : -1) : 0;
  const winning = delta >= 0;
  const won = phase === "result" ? (servereResult ? servereResult.won : delta >= 0) : null;
  const shownDelta = servereResult ? servereResult.delta : delta;

  const reset = useCallback(() => {
    setPhase("idle");
    setSide(null);
    setEntry(0);
    setLeft(RESOLVE_SECONDS);
  }, []);

  return (
    <div className="ck-root ck-run-root" style={{ gridTemplateRows: "58px 1fr" }}>
      <header className="ck-top">
        <div className="ck-logo"><span className="ck-mark"><i /><i /><i /></span>REWIND</div>
        <nav className="ck-nav">
          <Link href="/terminal">Terminal</Link>
          <Link href="/run" className="on">Ranked run</Link>
          <Link href="/live">Live</Link>
          <Link href="/cards">Credentials</Link>
        </nav>
        <div className="ck-session">
          <span className="open">● {phase === "idle" ? "READY" : phase === "result" ? "SETTLED" : "RUN IN PROGRESS"}</span>
          {phase === "locked" && <span>{String(left).padStart(2, "0")}s</span>}
          <SoundToggle />
          <div className="ck-avatar">AK</div>
        </div>
      </header>

      <div className="ck-run-grid">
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
                {shownDelta >= 0 ? "+" : ""}
                {shownDelta.toFixed(2)}%
              </div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 9, color: "#7c858b", marginTop: 4 }}>
                ENTRY {entry.toFixed(2)} · NOW {price.toFixed(2)}
              </div>
            </div>
          )}
        </div>

        <aside className="ck-runpanel">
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

          {phase === "result" && record && (
            <div style={{ marginTop: 18, borderTop: "1px solid var(--ck-line)", paddingTop: 14 }}>
              <div className="ck-sub">RANKED RECORD</div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 26, marginTop: 4 }}>
                {record.wins}W · {record.total - record.wins}L
              </div>
              <div className="ck-sub" style={{ marginTop: 4 }}>{record.accuracy}% ACCURACY · PERSISTED</div>
            </div>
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
            background: !servereResult ? "#101315" : won ? "#d8ff3f" : "#ff563b",
            color: !servereResult ? "#f4f3ec" : "#080a0b",
            display: "grid",
            gridTemplateColumns: "1.2fr .8fr",
            padding: "6vw",
            animation: "ck-ceremony .55s cubic-bezier(.2,.8,.2,1)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ fontFamily: "var(--ck-mono)", fontSize: 12, letterSpacing: ".14em" }}>
              {servereResult ? (won ? "VERIFIED WIN · PROOF ATTACHED" : "VERIFIED LOSS · STREAK AT RISK") : "VERIFYING WITH THE MARKET…"}
            </div>
            <div>
              <div style={{ fontSize: "clamp(72px,11vw,160px)", fontWeight: 900, letterSpacing: "-.09em", lineHeight: 0.8 }}>
                {servereResult ? (won ? "YOU" : "NOT") : "…"} <br />
                {servereResult ? (won ? "CALLED IT." : "THIS TIME.") : "SETTLING."}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", borderTop: `1px solid ${servereResult ? "#6b7d20" : "#252a2e"}`, marginTop: 28, paddingTop: 16 }}>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>MOVE</span>
                  <b style={{ display: "block", fontSize: 26 }}>{shownDelta >= 0 ? "+" : ""}{shownDelta.toFixed(2)}%</b>
                </div>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>YOUR CALL</span>
                  <b style={{ display: "block", fontSize: 26 }}>{side === "up" ? "HIGHER" : "LOWER"}</b>
                </div>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>ENTRY</span>
                  <b style={{ display: "block", fontSize: 26 }}>{entry.toFixed(2)}</b>
                </div>
                <div>
                  <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9 }}>RATING</span>
                  <b style={{ display: "block", fontSize: 26 }}>
                    {standing ? standing.rating.toLocaleString("en-US") : "—"}
                    {standing && before ? (
                      <span style={{ fontSize: 13, marginLeft: 6 }}>
                        {standing.rating - before.rating >= 0 ? "+" : ""}
                        {standing.rating - before.rating}
                      </span>
                    ) : null}
                  </b>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 18 }}>
            <div style={{ width: "min(220px,100%)", aspectRatio: "2/3", borderRadius: 16, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.35)", transform: "rotate(5deg)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/cards/legendary.webp" alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {standing && before && standing.tierKey !== before.tierKey && (
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 12, letterSpacing: ".14em", textAlign: "center" }}>
                TIER UP · {standing.tier.toUpperCase()}
              </div>
            )}
            <Link href="/terminal" className="ck-ghost" style={{ borderColor: "#080a0b", color: "#080a0b" }}>
              Back to terminal
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
