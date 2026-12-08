"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PriceChart, type Marker } from "./PriceChart";
import { dayLabel } from "@/lib/format";

const START = 1_000;
const FEE = 0.001;

export type GameChallenge = {
  id: string;
  date: string;
  candles: number[];
  windowStart: number;
  windowEnd: number;
  category: string;
};

export function Game({ challenge }: { challenge: GameChallenge }) {
  const router = useRouter();
  const totalTicks = challenge.candles.length - 1;

  const [phase, setPhase] = useState<"intro" | "running" | "submitting" | "error">("intro");
  const [cursor, setCursor] = useState(1);
  const [equity, setEquity] = useState(START);
  const [position, setPosition] = useState<0 | 1>(0);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [speed, setSpeed] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [handle, setHandle] = useState("");
  const [touched, setTouched] = useState(false);

  const handleRef = useRef("");
  const posRef = useRef<0 | 1>(0);
  const lastRef = useRef<0 | 1>(0);
  const eqRef = useRef(START);
  const decRef = useRef<number[]>([]);
  const doneRef = useRef(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("rewind:handle") : null;
    const initial = saved || `anon${Math.random().toString(36).slice(2, 5)}`;
    setHandle(initial);
    handleRef.current = initial;
  }, []);

  const finish = useCallback(async () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setPhase("submitting");

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          handle: handleRef.current,
          date: challenge.date,
          decisions: decRef.current,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not score that run");
      window.localStorage.setItem("rewind:handle", handleRef.current);
      router.push(`/r/${payload.run.id}`);
    } catch (err) {
      doneRef.current = false;
      setError(err instanceof Error ? err.message : "Could not score that run");
      setPhase("error");
    }
  }, [challenge.date, router]);

  const tick = useCallback(() => {
    if (doneRef.current) return;
    const index = decRef.current.length;
    if (index >= totalTicks) {
      void finish();
      return;
    }

    const next: 0 | 1 = posRef.current;
    decRef.current.push(next);

    if (next !== lastRef.current) {
      eqRef.current *= 1 - FEE;
      lastRef.current = next;
      setMarkers((prev) => [...prev, { index: index + 1, type: next === 1 ? "in" : "out" }]);
    }
    if (next === 1) {
      eqRef.current *= challenge.candles[index + 1] / challenge.candles[index];
    }

    setCursor(index + 2);
    setEquity(eqRef.current);
  }, [challenge.candles, finish, totalTicks]);

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(tick, Math.round(1000 / speed));
    return () => clearInterval(id);
  }, [phase, speed, tick]);

  const toggle = useCallback(() => {
    if (phase !== "running") return;
    const next: 0 | 1 = posRef.current === 1 ? 0 : 1;
    posRef.current = next;
    setPosition(next);
  }, [phase]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Space" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const begin = () => {
    const clean = handle.trim().toLowerCase().replace(/^@/, "");
    if (!/^[a-z0-9_\-]{2,20}$/.test(clean)) {
      setTouched(true);
      return;
    }
    handleRef.current = clean;
    setHandle(clean);
    decRef.current = [];
    eqRef.current = START;
    lastRef.current = 0;
    posRef.current = 0;
    setPosition(0);
    setMarkers([]);
    setEquity(START);
    setCursor(1);
    doneRef.current = false;
    setPhase("running");
  };

  const delta = equity - START;
  const progress = Math.min(1, (cursor - 1) / totalTicks);
  const secondsLeft = Math.ceil((totalTicks - (cursor - 1)) / speed);

  return (
    <div className="wrap play-shell">
      <div className="play-head">
        <div>
          <div className="eyebrow">Today&apos;s run · {challenge.category}</div>
          <div className="mono" style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
            {dayLabel(challenge.windowStart)} → {dayLabel(challenge.windowEnd)} · 90 trading days
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="eyebrow" style={{ marginRight: 4 }}>
            Speed
          </span>
          {[1, 2].map((s) => (
            <button
              key={s}
              className={`btn btn-sm ${speed === s ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setSpeed(s)}
              disabled={phase === "submitting"}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      <div className="play-body">
        <div className="chart-box" style={{ minHeight: 440 }}>
          <PriceChart theme="paper" candles={challenge.candles} progress={phase === "intro" ? challenge.candles.length - 1 : cursor - 1} markers={phase === "intro" ? [] : markers} height={440} />
          {phase === "intro" && <div className="chart-scan" aria-hidden />}

          {phase !== "running" && (
            <div className={phase === "intro" ? "overlay play-intro" : "overlay"}>
              <div className={phase === "intro" ? "play-intro-card" : "overlay-card"}>
                {phase === "intro" && (
                  <>
                    <div>
                      <div className="eyebrow">
                        {challenge.category} · anonymous tape
                      </div>
                      <h2 className="play-intro-title">
                        Ninety days. <em>Ninety seconds.</em>
                      </h2>
                      <p className="play-intro-lead">
                        You start with $1,000. One real market day per second, and the asset stays
                        hidden until the end. In or out — nothing else.
                      </p>

                      <div className="play-intro-rules">
                        <div className="play-intro-rule">
                          <span className="n">01</span>
                          <span><b>Space</b> switches between cash and long. Ten basis points per switch.</span>
                        </div>
                        <div className="play-intro-rule">
                          <span className="n">02</span>
                          <span>You are scored against <b>buy &amp; hold</b> and against a perfect-foresight oracle.</span>
                        </div>
                        <div className="play-intro-rule">
                          <span className="n">03</span>
                          <span>Everyone plays the same tape. No deposit, no second opinion.</span>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 10, marginTop: 22, flexWrap: "wrap" }}>
                        <input
                          id="handle"
                          value={handle}
                          onChange={(event) => {
                            setHandle(event.target.value);
                            handleRef.current = event.target.value;
                          }}
                          onFocus={() => setTouched(false)}
                          spellCheck={false}
                          autoComplete="off"
                          placeholder="trader tag"
                          style={{
                            flex: "1 1 180px",
                            height: 48,
                            borderRadius: 11,
                            border: `1px solid ${touched ? "var(--red)" : "var(--line-strong)"}`,
                            background: "var(--panel)",
                            color: "var(--text)",
                            padding: "0 14px",
                            fontFamily: "var(--mono)",
                            fontSize: 13,
                            outline: "none",
                          }}
                        />
                        <button
                          className="btn btn-primary"
                          style={{ flex: "0 0 auto", height: 48, padding: "0 26px" }}
                          onClick={begin}
                        >
                          Start the run →
                        </button>
                      </div>
                      {touched && (
                        <p style={{ color: "var(--red)", fontSize: 12, marginTop: 8 }}>
                          2-20 characters: a-z, 0-9, _ or -
                        </p>
                      )}
                    </div>

                    <div className="play-intro-seal">
                      <div className="lock">◆</div>
                      <div className="tag">Asset sealed</div>
                      <div className="value">Unknown</div>
                      <div className="tag" style={{ marginTop: 14 }}>Window</div>
                      <div className="value" style={{ fontSize: 17 }}>
                        {dayLabel(challenge.windowStart)} → {dayLabel(challenge.windowEnd)}
                      </div>
                      <div className="tag" style={{ marginTop: 14 }}>Length</div>
                      <div className="value" style={{ fontSize: 17 }}>90 trading days</div>
                    </div>

                  </>
                )}

                {phase === "submitting" && (
                  <>
                    <div className="eyebrow pulse">Scoring</div>
                    <h2 className="mt-8">Reading your decisions…</h2>
                    <p>Comparing your path to buy &amp; hold and to the perfect-foresight oracle.</p>
                  </>
                )}

                {phase === "error" && (
                  <>
                    <div className="eyebrow" style={{ color: "var(--red)" }}>
                      Run not saved
                    </div>
                    <h2 className="mt-8">Something broke.</h2>
                    <p>{error}</p>
                    <button
                      className="btn btn-ghost mt-24"
                      style={{ width: "100%" }}
                      onClick={() => {
                        doneRef.current = false;
                        setPhase("intro");
                      }}
                    >
                      Back to start
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <aside className="play-side">
          <div className="card card-pad">
            <div className="eyebrow">Equity</div>
            <div className="equity-big" style={{ color: delta >= 0 ? "var(--green)" : "var(--red)" }}>
              ${equity.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </div>
            <div className="equity-sub">
              {delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(0)} ({((delta / START) * 100).toFixed(1)}%)
            </div>
          </div>

          <div className="pos-toggle" role="group" aria-label="Position">
            <button
              className={position === 0 ? "active-out" : ""}
              onClick={() => {
                if (phase !== "running") return;
                posRef.current = 0;
                setPosition(0);
              }}
              disabled={phase !== "running"}
            >
              Cash
            </button>
            <button
              className={position === 1 ? "active-in" : ""}
              onClick={() => {
                if (phase !== "running") return;
                posRef.current = 1;
                setPosition(1);
              }}
              disabled={phase !== "running"}
            >
              Long
            </button>
          </div>

          <div className="card card-pad">
            <div className="timer">
              <span>Day {Math.min(cursor, totalTicks + 1)} / {totalTicks + 1}</span>
              <span>{secondsLeft}s</span>
            </div>
            <div className="progress mt-8">
              <div style={{ width: `${progress * 100}%` }} />
            </div>
            <p className="hint mt-16">
              {phase === "running"
                ? "Press SPACE to switch between cash and long. The switch applies to the next day."
                : "Start the run to begin the clock."}
            </p>
          </div>

          <div className="card card-pad">
            <div className="eyebrow">Fees</div>
            <div className="mono" style={{ fontSize: 13, marginTop: 6 }}>
              {markers.length} switches · {(markers.length * 0.1).toFixed(1)}% paid
            </div>
            <p className="hint mt-8">
              Overtrading is punished by the tape, not by us.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
