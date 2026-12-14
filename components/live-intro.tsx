"use client";

import { useEffect, useState } from "react";

/**
 * The opening beat: names the asset and the period, then lifts away.
 * Deliberately plain CSS transitions — no animation library in the way,
 * so it can never fail to appear.
 */
export function LiveIntro({
  symbol,
  name,
  horizon,
  onDone,
}: {
  symbol: string;
  name: string;
  horizon: string;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [
      setTimeout(() => setStep(1), 140),
      setTimeout(() => setStep(2), 620),
      setTimeout(() => setStep(3), 1120),
      setTimeout(() => setLeaving(true), 2350),
      setTimeout(() => onDone(), 2950),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <div
      onClick={() => {
        setLeaving(true);
        setTimeout(onDone, 560);
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        backgroundColor: "#080a0b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        clipPath: leaving ? "inset(0 0 100% 0)" : "inset(0 0 0 0)",
        transition: "clip-path 600ms cubic-bezier(0.76, 0, 0.24, 1)",
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.5,
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(244,243,236,0.05) 0 1px, transparent 1px 46px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(60% 60% at 50% 40%, rgba(216,255,63,0.08), transparent 70%)",
        }}
      />

      <div style={{ position: "relative", textAlign: "center", padding: "0 24px" }}>
        <div
          style={{
            fontFamily: "var(--mono)",
            fontSize: 11,
            letterSpacing: "0.34em",
            textTransform: "uppercase",
            color: "#8d9599",
            opacity: step >= 1 ? 1 : 0,
            transform: step >= 1 ? "translateY(0)" : "translateY(10px)",
            transition: "opacity 500ms ease, transform 500ms ease",
          }}
        >
          Market open · you are trading
        </div>

        <div
          style={{
            fontFamily: "var(--serif)",
            fontSize: "clamp(88px, 19vw, 220px)",
            lineHeight: 0.82,
            letterSpacing: "-0.04em",
            marginTop: 12,
            opacity: step >= 2 ? 1 : 0,
            transform: step >= 2 ? "scale(1)" : "scale(0.94)",
            filter: step >= 2 ? "blur(0px)" : "blur(14px)",
            transition: "opacity 700ms cubic-bezier(0.16,1,0.3,1), transform 700ms cubic-bezier(0.16,1,0.3,1), filter 700ms",
          }}
        >
          {symbol}
        </div>

        <div
          style={{
            fontFamily: "var(--serif)",
            fontStyle: "italic",
            fontSize: "clamp(20px, 3vw, 34px)",
            color: "#d8ff3f",
            marginTop: 4,
            opacity: step >= 2 ? 1 : 0,
            transition: "opacity 500ms ease 120ms",
          }}
        >
          {name}
        </div>

        <div
          style={{
            marginTop: 32,
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            border: "1px solid rgba(244,243,236,0.22)",
            borderRadius: 999,
            padding: "10px 20px",
            opacity: step >= 3 ? 1 : 0,
            transform: step >= 3 ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 450ms ease, transform 450ms ease",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: 999,
              background: "#d8ff3f",
              animation: "rewind-pulse 1.4s ease-in-out infinite",
            }}
          />
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: 11,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#f4f3ec",
            }}
          >
            Period · {horizon}
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 32,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "var(--mono)",
          fontSize: 9,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "#5f686d",
        }}
      >
        click anywhere to skip
      </div>
    </div>
  );
}
