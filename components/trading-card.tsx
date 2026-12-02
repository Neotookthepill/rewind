import { cn } from "@/lib/cn";

export type CardTierKey = "common" | "uncommon" | "rare" | "epic" | "legendary" | "god";

const MATERIALS: Record<
  CardTierKey,
  { n: string; name: string; sub: string; tags: string; bg: string; ink: string; edge: string; accent: string; light: boolean }
> = {
  common: {
    n: "01", name: "Common", sub: "The Entry", tags: "Raw · Industrial · Potential",
    bg: "linear-gradient(160deg,#e9e3d5,#cfc7b6 55%,#b9b0a0)", ink: "#26221c",
    edge: "rgba(38,34,28,.35)", accent: "#26221c", light: true,
  },
  uncommon: {
    n: "02", name: "Uncommon", sub: "The Invite", tags: "Tech · Activation · Access",
    bg: "linear-gradient(160deg,#dfe8e1,#b9cec1 55%,#93ad9f)", ink: "#17251d",
    edge: "rgba(23,37,29,.4)", accent: "#2f6247", light: true,
  },
  rare: {
    n: "03", name: "Rare", sub: "All Access", tags: "Tech · Verified · Selective",
    bg: "linear-gradient(160deg,#101b2b,#0a1220 55%,#060b14)", ink: "#dbe7f5",
    edge: "rgba(94,170,255,.55)", accent: "#5eaaff", light: false,
  },
  epic: {
    n: "04", name: "Epic", sub: "All Access", tags: "Optical · Experimental · Exclusive",
    bg: "linear-gradient(140deg,#2b1030,#16243a 40%,#3a1230 70%,#101b2b)", ink: "#f4e9ff",
    edge: "rgba(196,140,255,.6)", accent: "#c48cff", light: false,
  },
  legendary: {
    n: "05", name: "Legendary", sub: "Backstage", tags: "Precious · Refined · Influence",
    bg: "linear-gradient(150deg,#3a2a12,#1c1409 45%,#3d2c14)", ink: "#f6e4c2",
    edge: "rgba(226,177,90,.65)", accent: "#e2b15a", light: false,
  },
  god: {
    n: "06", name: "God Tier", sub: "The One", tags: "Transcendent · Impossible · Legendary",
    bg: "linear-gradient(140deg,#05060a,#141522 40%,#0a0b12 60%,#05060a)", ink: "#f3f0ff",
    edge: "rgba(180,140,255,.75)", accent: "#b48cff", light: false,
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
      <polyline points={d} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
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
};

export function TradingCard({ handle, rating, tierKey, rank, accuracy, runs, streak, run, className }: TradingCardProps) {
  const m = MATERIALS[tierKey] ?? MATERIALS.common;
  const up = (run?.alpha ?? 0) >= 0;
  const accuracyLabel = accuracy === undefined ? "—" : `${Math.round(accuracy)}%`;

  return (
    <div
      className={cn("relative overflow-hidden rounded-[22px] p-5", className)}
      style={{
        background: m.bg,
        color: m.ink,
        boxShadow: `inset 0 0 0 1px ${m.edge}, 0 26px 60px rgba(11,11,12,0.20)`,
      }}
    >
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
        <div
          className="grid h-14 w-14 place-items-center rounded-full border font-serif text-[20px]"
          style={{ borderColor: m.edge, background: "rgba(0,0,0,0.10)" }}
        >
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
        <div className="font-mono text-[32px] leading-none tracking-tight">{Math.round(rating)}</div>
      </div>

      {run ? (
        <div className="mt-4 rounded-xl border p-3" style={{ borderColor: m.edge, background: "rgba(0,0,0,0.10)" }}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold">{run.symbol}</span>
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-widest"
              style={{ background: up ? "#2f7d52" : "#a3271f", color: "#fff" }}
            >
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
        <div className="mt-4 rounded-xl border p-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] opacity-50" style={{ borderColor: m.edge }}>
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
        <div
          className="h-4 w-20 opacity-60"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 3px, currentColor 3px 5px, transparent 5px 8px)",
          }}
        />
        <div className="font-mono text-[8.5px] opacity-50">
          {m.n} / 06{rank ? ` · #${rank}` : ""}
        </div>
      </div>
    </div>
  );
}
