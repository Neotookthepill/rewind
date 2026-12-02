const TIERS = [
  { n: "01", name: "Common", sub: "The Entry", tags: "Raw · Industrial · Potential", score: "68.9",
    bg: "linear-gradient(160deg,#e8e2d4,#cfc7b6 55%,#b9b0a0)", ink: "#26221c", edge: "rgba(38,34,28,.35)", accent: "#26221c",
    call: { asset: "SOL", side: "LONG", entry: "182.40", target: "215.00", pnl: "+17.8%", up: true }, stats: ["54%", "42", "12"], light: true },
  { n: "02", name: "Rare", sub: "The Invite", tags: "Tech · Activation · Access", score: "72.1",
    bg: "linear-gradient(160deg,#101b2b,#0a1220 55%,#060b14)", ink: "#dbe7f5", edge: "rgba(94,170,255,.55)", accent: "#5eaaff",
    call: { asset: "BTC", side: "SHORT", entry: "64,200", target: "62,000", pnl: "−3.2%", up: false }, stats: ["57%", "81", "16"], light: false },
  { n: "03", name: "Epic", sub: "All Access", tags: "Optical · Experimental · Exclusive", score: "78.4",
    bg: "linear-gradient(140deg,#2b1030,#16243a 40%,#3a1230 70%,#101b2b)", ink: "#f4e9ff", edge: "rgba(196,140,255,.6)", accent: "#c48cff",
    call: { asset: "ETH", side: "LONG", entry: "2,480", target: "2,950", pnl: "+19.0%", up: true }, stats: ["61%", "142", "24"], light: false },
  { n: "04", name: "Legendary", sub: "Backstage", tags: "Precious · Refined · Influence", score: "86.7",
    bg: "linear-gradient(150deg,#3a2a12,#1c1409 45%,#3d2c14)", ink: "#f6e4c2", edge: "rgba(226,177,90,.65)", accent: "#e2b15a",
    call: { asset: "SOL", side: "LONG", entry: "138.20", target: "170.00", pnl: "+12.6%", up: true }, stats: ["68%", "284", "37"], light: false },
  { n: "05", name: "Mythic", sub: "The Inner Circle", tags: "Pure · Rare · Selective", score: "93.1",
    bg: "linear-gradient(140deg,#1a1f27,#e9eef5 42%,#8f9aab 58%,#eef3f9 74%,#1a1f27)", ink: "#12161d", edge: "rgba(255,255,255,.7)", accent: "#12161d",
    call: { asset: "BTC", side: "LONG", entry: "61,500", target: "68,000", pnl: "+24.8%", up: true }, stats: ["74%", "512", "61"], light: true },
  { n: "06", name: "God Tier", sub: "The One", tags: "Transcendent · Impossible · Legendary", score: "98.7",
    bg: "linear-gradient(140deg,#05060a,#141522 40%,#0a0b12 60%,#05060a)", ink: "#f3f0ff", edge: "rgba(180,140,255,.75)", accent: "#b48cff",
    call: { asset: "ETH", side: "LONG", entry: "2,320", target: "3,100", pnl: "+33.1%", up: true }, stats: ["81%", "1,024", "102"], light: false },
];

function Spark({ up }: { up: boolean }) {
  const pts = up ? "0,26 8,22 16,24 24,17 32,19 40,12 48,14 56,8 64,10 72,4" : "0,8 8,11 16,9 24,15 32,13 40,19 48,17 56,23 64,21 72,27";
  return (
    <svg viewBox="0 0 72 32" className="h-8 w-[72px]" aria-hidden>
      <polyline points={pts} fill="none" stroke={up ? "#3f9d68" : "#c2261b"} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export default function CardLab() {
  return (
    <main className="min-h-screen bg-paper px-8 py-16 text-ink">
      <div className="mx-auto max-w-[1400px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">Card system · prototype</div>
        <h1 className="mt-3 font-serif text-[clamp(34px,4.6vw,60px)] leading-[0.95] tracking-tightest">
          Six tiers. One card.<br /><span className="text-vermilion">Earned, never bought.</span>
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {TIERS.map((t) => (
            <div key={t.n} className="transition-transform duration-500 will-change-transform hover:-translate-y-1.5"
              style={{ background: t.bg, color: t.ink, boxShadow: `inset 0 0 0 1px ${t.edge}, 0 24px 60px rgba(11,11,12,0.18)`, borderRadius: 22, padding: 20 }}>
              <div className="flex items-start justify-between font-mono text-[9px] uppercase tracking-[0.2em] opacity-75">
                <span>{t.n}</span>
                <span className="text-right">{t.name}<br /><span className="opacity-60">{t.sub}</span></span>
              </div>
              <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.18em] opacity-55">{t.tags}</div>

              <div className="mt-6 flex flex-col items-center">
                <div className="grid h-16 w-16 place-items-center rounded-full border font-serif text-[22px]" style={{ borderColor: t.edge, background: "rgba(0,0,0,0.12)" }}>O</div>
                <div className="mt-3 flex items-center gap-1.5 font-sans text-[15px] font-semibold">
                  OneS
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                    <circle cx="6" cy="6" r="5.2" fill={t.accent} opacity="0.9" />
                    <path d="M3.6 6.1l1.6 1.6 3.2-3.4" stroke={t.light ? "#f2ede3" : "#0b0b0c"} strokeWidth="1.3" fill="none" />
                  </svg>
                </div>
                <div className="font-mono text-[9.5px] opacity-60">@JustOneS_</div>
                <div className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.22em] opacity-60">Rank score</div>
                <div className="font-mono text-[34px] leading-none tracking-tight">{t.score}</div>
              </div>

              <div className="mt-5 rounded-xl border p-3" style={{ borderColor: t.edge, background: "rgba(0,0,0,0.10)" }}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold">{t.call.asset}</span>
                  <span className="rounded px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-widest" style={{ background: t.call.up ? "#2f7d52" : "#a3271f", color: "#fff" }}>{t.call.side}</span>
                </div>
                <div className="mt-2 flex items-end justify-between">
                  <div>
                    <div className="font-mono text-[7.5px] uppercase tracking-[0.18em] opacity-55">Entry</div>
                    <div className="font-mono text-[11px]">{t.call.entry}</div>
                    <div className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.18em] opacity-55">Target</div>
                    <div className="font-mono text-[11px]">{t.call.target}</div>
                  </div>
                  <div className="text-right">
                    <Spark up={t.call.up} />
                    <div className="font-mono text-[12px]" style={{ color: t.call.up ? "#2f7d52" : "#c2261b" }}>{t.call.pnl}</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {["Accuracy", "Calls", "Streak"].map((label, i) => (
                  <div key={label}>
                    <div className="font-mono text-[13px]">{t.stats[i]}</div>
                    <div className="font-mono text-[7px] uppercase tracking-[0.18em] opacity-55">{label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div className="h-5 w-24 opacity-60" style={{ backgroundImage: "repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 3px, currentColor 3px 5px, transparent 5px 8px)" }} />
                <div className="font-mono text-[9px] opacity-50">{t.n} / 06</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
