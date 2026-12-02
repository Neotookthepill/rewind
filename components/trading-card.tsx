"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

export type CardTierKey = "common" | "uncommon" | "rare" | "epic" | "legendary" | "god";

type Material = {
  n: string;
  name: string;
  sub: string;
  tags: string;
  ink: string;
  edge: string;
  accent: string;
  light: boolean;
  bg: string;
  foil: string;
  foilOpacity: number;
  noise: number;
};

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/></svg>\")";

const MATERIALS: Record<CardTierKey, Material> = {
  common: {
    n: "01", name: "Common", sub: "The Entry", tags: "Raw · Industrial · Potential",
    ink: "#2a251d", edge: "rgba(42,37,29,.38)", accent: "#5b5140", light: true,
    bg: "radial-gradient(130% 100% at 18% -10%, #f4efe3 0%, #ddd4c2 42%, #b8ae9b 78%, #9d9483 100%)",
    foil: "rgba(255,255,255,.5)", foilOpacity: 0.35, noise: 0.5,
  },
  uncommon: {
    n: "02", name: "Uncommon", sub: "The Invite", tags: "Tech · Activation · Access",
    ink: "#14251b", edge: "rgba(20,37,27,.42)", accent: "#2f6247", light: true,
    bg: "radial-gradient(130% 100% at 18% -10%, #e6efe7 0%, #c2d6c7 42%, #93ae9e 78%, #7b9686 100%)",
    foil: "rgba(220,255,235,.6)", foilOpacity: 0.4, noise: 0.45,
  },
  rare: {
    n: "03", name: "Rare", sub: "All Access", tags: "Tech · Verified · Selective",
    ink: "#dbe7f5", edge: "rgba(94,170,255,.55)", accent: "#5eaaff", light: false,
    bg: "radial-gradient(130% 100% at 15% -10%, #17305a 0%, #0d1b34 45%, #060d1a 78%, #04070d 100%)",
    foil: "rgba(120,190,255,.55)", foilOpacity: 0.7, noise: 0.35,
  },
  epic: {
    n: "04", name: "Epic", sub: "All Access", tags: "Optical · Experimental · Exclusive",
    ink: "#f6ecff", edge: "rgba(196,140,255,.6)", accent: "#c48cff", light: false,
    bg: "radial-gradient(90% 80% at 10% 0%, #3a1650 0%, transparent 60%), radial-gradient(80% 80% at 90% 20%, #123a52 0%, transparent 55%), radial-gradient(120% 100% at 50% 110%, #46132f 0%, transparent 60%), linear-gradient(150deg, #140b1e, #0a0812 70%)",
    foil: "rgba(255,160,255,.6)", foilOpacity: 0.85, noise: 0.3,
  },
  legendary: {
    n: "05", name: "Legendary", sub: "Backstage", tags: "Precious · Refined · Influence",
    ink: "#fbeccb", edge: "rgba(240,196,110,.7)", accent: "#f0c46e", light: false,
    bg: "radial-gradient(130% 100% at 20% -10%, #6b4a1c 0%, #3a2710 42%, #1d1408 78%, #0d0904 100%)",
    foil: "rgba(255,214,130,.65)", foilOpacity: 0.8, noise: 0.4,
  },
  god: {
    n: "06", name: "God Tier", sub: "The One", tags: "Transcendent · Impossible · Legendary",
    ink: "#f4f0ff", edge: "rgba(180,140,255,.8)", accent: "#b48cff", light: false,
    bg: "radial-gradient(65% 55% at 14% 0%, #1d1240 0%, transparent 58%), radial-gradient(55% 55% at 90% 12%, #35101f 0%, transparent 52%), radial-gradient(120% 100% at 50% 118%, #120c22 0%, transparent 58%), linear-gradient(160deg, #050409, #020206 78%)",
    foil: "rgba(210,170,255,.7)", foilOpacity: 0.9, noise: 0.35,
  },
};

function Candles({ prices, up }: { prices: number[]; up: boolean }) {
  if (prices.length < 3) return null;
  const count = Math.min(16, prices.length - 1);
  const step = Math.max(1, Math.floor((prices.length - 1) / count));
  const bars: { o: number; c: number; h: number; l: number }[] = [];
  for (let i = 0; i < prices.length - 1; i += step) {
    const o = prices[i];
    const c = prices[i + 1];
    const spread = Math.abs(c - o) * 0.6 || Math.max(o, c) * 0.004;
    bars.push({ o, c, h: Math.max(o, c) + spread, l: Math.min(o, c) - spread });
  }
  const min = Math.min(...bars.map((b) => b.l));
  const max = Math.max(...bars.map((b) => b.h));
  const span = max - min || 1;
  const y = (v: number) => 30 - ((v - min) / span) * 28;
  const w = 72 / bars.length;
  return (
    <svg viewBox="0 0 72 32" className="h-10 w-[92px]" aria-hidden>
      {bars.map((b, i) => {
        const rising = b.c >= b.o;
        const color = rising ? "#3f9d68" : "#c2261b";
        const x = i * w + w * 0.5;
        const top = Math.min(y(b.o), y(b.c));
        const height = Math.max(1.2, Math.abs(y(b.o) - y(b.c)));
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={y(b.h)} y2={y(b.l)} stroke={color} strokeWidth="0.7" opacity="0.7" />
            <rect x={x - w * 0.3} y={top} width={w * 0.6} height={height} fill={color} />
          </g>
        );
      })}
    </svg>
  );
}

export type TradingCardProps = {
  handle: string;
  rating: number;
  tierKey: CardTierKey;
  rank?: number;
  accuracy?: number;
  runs: number;
  streak: number;
  run?: {
    symbol: string;
    side: "LONG" | "CASH";
    entry: string;
    exit: string;
    alpha: number;
    prices: number[];
  } | null;
  className?: string;
  interactive?: boolean;
};

export function TradingCard({
  handle,
  rating,
  tierKey,
  rank,
  accuracy,
  runs,
  streak,
  run,
  className,
  interactive = true,
}: TradingCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const m = MATERIALS[tierKey] ?? MATERIALS.common;
  const up = (run?.alpha ?? 0) >= 0;
  const accuracyLabel = accuracy === undefined ? "—" : `${Math.round(accuracy)}%`;

  return (
    <div
      ref={ref}
      className={cn("tcard", className)}
      style={
        {
          "--edge": m.edge,
          "--ink": m.ink,
          "--accent": m.accent,
          "--foil-opacity": m.foilOpacity,
          color: m.ink,
        } as React.CSSProperties
      }
      onMouseMove={
        interactive
          ? (event) => {
              const el = ref.current;
              if (!el) return;
              const rect = el.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width - 0.5;
              const py = (event.clientY - rect.top) / rect.height - 0.5;
              el.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
              el.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
              el.style.transform = `perspective(1000px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateZ(0)`;
            }
          : undefined
      }
      onMouseLeave={
        interactive
          ? () => {
              const el = ref.current;
              if (el) el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
            }
          : undefined
      }
    >
      <div className="tcard__bg" style={{ background: m.bg }} />
      <div className="tcard__noise" style={{ backgroundImage: NOISE, opacity: m.noise }} />
      <div className="tcard__foil" style={{ background: `conic-gradient(from 220deg at var(--mx,50%) var(--my,0%), transparent 0deg, ${m.foil} 45deg, transparent 110deg, rgba(255,255,255,.18) 200deg, transparent 280deg)` }} />
      <div className="tcard__edge" />

      <div className="tcard__content">
        {/* ghost wordmark, like the reference */}
        <div className="tcard__ghost" aria-hidden>
          REWIND
        </div>

        <div className="relative flex items-start justify-between font-mono text-[9px] uppercase tracking-[0.2em] opacity-80">
          <span>{m.n}</span>
          <span className="text-right">
            {m.name}
            <br />
            <span className="opacity-60">{m.sub}</span>
          </span>
        </div>
        <div className="relative mt-1 font-mono text-[8px] uppercase tracking-[0.18em] opacity-55">{m.tags}</div>

        <div className="relative mt-4 flex flex-col items-center">
          <div className="tcard__avatar">
            <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden>
              <defs>
                <linearGradient id={`av-${m.n}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
                </linearGradient>
              </defs>
              <rect width="40" height="40" fill={`url(#av-${m.n})`} />
              <circle cx="20" cy="15.5" r="6.2" fill="currentColor" opacity="0.85" />
              <path d="M6.5 40c1.6-8.2 7-12.4 13.5-12.4S32 31.8 33.5 40Z" fill="currentColor" opacity="0.85" />
            </svg>
          </div>
          <div className="mt-2 flex items-center gap-1.5 font-sans text-[14px] font-semibold">
            @{handle}
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
              <circle cx="6" cy="6" r="5.2" fill={m.accent} opacity="0.9" />
              <path d="M3.6 6.1l1.6 1.6 3.2-3.4" stroke={m.light ? "#f2ede3" : "#0b0b0c"} strokeWidth="1.3" fill="none" />
            </svg>
          </div>
          <div className="mt-3 font-mono text-[7.5px] uppercase tracking-[0.22em] opacity-60">Rank score</div>
          <div className="tcard__score font-mono text-[30px] leading-none tracking-tight">{Math.round(rating)}</div>
        </div>

        {run ? (
          <div className="tcard__call relative mt-4 rounded-lg p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] font-semibold">{run.symbol}</span>
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-widest"
                style={{ background: up ? "#2f7d52" : "#a3271f", color: "#fff" }}
              >
                {run.side}
              </span>
            </div>
            <div className="mt-1.5 flex items-end justify-between gap-2">
              <div>
                <div className="font-mono text-[6.5px] uppercase tracking-[0.18em] opacity-55">Entry</div>
                <div className="font-mono text-[10px]">{run.entry}</div>
                <div className="mt-0.5 font-mono text-[6.5px] uppercase tracking-[0.18em] opacity-55">Exit</div>
                <div className="font-mono text-[10px]">{run.exit}</div>
              </div>
              <div className="flex flex-col items-end">
                <Candles prices={run.prices} up={up} />
                <div className="font-mono text-[11.5px]" style={{ color: up ? "#2f7d52" : "#c2261b" }}>
                  {up ? "+" : ""}
                  {(run.alpha * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="tcard__call relative mt-4 rounded-lg p-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] opacity-50">
            no run yet
          </div>
        )}

        <div className="tcard__stats relative mt-3 grid grid-cols-3">
          {[
            ["Accuracy", accuracyLabel],
            ["Runs", String(runs)],
            ["Streak", `${streak}d`],
          ].map(([label, value]) => (
            <div key={label} className="py-1.5 text-center">
              <div className="font-mono text-[12px]">{value}</div>
              <div className="font-mono text-[6.5px] uppercase tracking-[0.18em] opacity-55">{label}</div>
            </div>
          ))}
        </div>

        <div className="relative mt-3 flex items-end justify-between">
          <div className="font-mono text-[9px] opacity-55">{m.n}</div>
          <div className="tcard__barcode h-4 w-20" />
          <div className="font-serif text-[13px] italic opacity-70">R</div>
        </div>
      </div>
    </div>
  );
}
