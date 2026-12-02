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
    bg: "radial-gradient(70% 60% at 12% 0%, #2a1b52 0%, transparent 60%), radial-gradient(60% 60% at 92% 15%, #4a1030 0%, transparent 55%), radial-gradient(130% 110% at 50% 120%, #1a1030 0%, transparent 60%), linear-gradient(160deg, #07060c, #030308 75%)",
    foil: "rgba(210,170,255,.7)", foilOpacity: 0.9, noise: 0.35,
  },
};

function Spark({ points, color }: { points: number[]; color: string }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const d = points
    .map((p, i) => `${(i / (points.length - 1)) * 72},${28 - ((p - min) / span) * 24}`)
    .join(" ");
  return (
    <svg viewBox="0 0 72 30" className="h-8 w-[72px]" aria-hidden>
      <polyline points={d} fill="none" stroke={color} strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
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
        <div className="flex items-start justify-between font-mono text-[9px] uppercase tracking-[0.2em] opacity-80">
          <span>{m.n}</span>
          <span className="text-right">
            {m.name}
            <br />
            <span className="opacity-60">{m.sub}</span>
          </span>
        </div>
        <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] opacity-55">{m.tags}</div>

        <div className="mt-5 flex flex-col items-center">
          <div className="tcard__avatar grid h-14 w-14 place-items-center rounded-full border font-serif text-[20px]">
            {handle.slice(0, 1).toUpperCase()}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 font-sans text-[14px] font-semibold">
            @{handle}
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
              <circle cx="6" cy="6" r="5.2" fill={m.accent} opacity="0.9" />
              <path d="M3.6 6.1l1.6 1.6 3.2-3.4" stroke={m.light ? "#f2ede3" : "#0b0b0c"} strokeWidth="1.3" fill="none" />
            </svg>
          </div>
          <div className="mt-3.5 font-mono text-[8px] uppercase tracking-[0.22em] opacity-60">Rank score</div>
          <div className="tcard__score font-mono text-[32px] leading-none tracking-tight">{Math.round(rating)}</div>
        </div>

        {run ? (
          <div className="tcard__call mt-4 rounded-xl border p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold">{run.symbol}</span>
              <span className="rounded px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-widest" style={{ background: up ? "#2f7d52" : "#a3271f", color: "#fff" }}>
                {run.side}
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <div className="font-mono text-[7px] uppercase tracking-[0.18em] opacity-55">Entry</div>
                <div className="font-mono text-[10.5px]">{run.entry}</div>
                <div className="mt-1 font-mono text-[7px] uppercase tracking-[0.18em] opacity-55">Exit</div>
                <div className="font-mono text-[10.5px]">{run.exit}</div>
              </div>
              <div className="text-right">
                <Spark points={run.prices} color={up ? "#3f9d68" : "#c2261b"} />
                <div className="font-mono text-[12px]" style={{ color: up ? "#2f7d52" : "#c2261b" }}>
                  {up ? "+" : ""}
                  {(run.alpha * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="tcard__call mt-4 rounded-xl border p-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] opacity-50">
            no run yet
          </div>
        )}

        <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
          {[
            ["Accuracy", accuracyLabel],
            ["Runs", String(runs)],
            ["Streak", `${streak}d`],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="font-mono text-[12.5px]">{value}</div>
              <div className="font-mono text-[7px] uppercase tracking-[0.18em] opacity-55">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-3.5 flex items-end justify-between">
          <div className="tcard__barcode h-4 w-20" />
          <div className="font-mono text-[8.5px] opacity-50">
            {m.n} / 06{rank ? ` · #${rank}` : ""}
          </div>
        </div>
      </div>
    </div>
  );
}
