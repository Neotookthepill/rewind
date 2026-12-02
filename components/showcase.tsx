"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { TradingCard, type CardTierKey } from "./trading-card";

const TIMELINE: { at: number; tier: CardTierKey; rating: number }[] = [
  { at: 0, tier: "common", rating: 1000 },
  { at: 0.5, tier: "common", rating: 1117 },
  { at: 0.74, tier: "rare", rating: 1180 },
  { at: 0.9, tier: "legendary", rating: 1240 },
];

const CAPTIONS: { from: number; to: number; kicker: string; title: string[]; sub: string }[] = [
  {
    from: 0,
    to: 0.45,
    kicker: "01 · you are dropped in",
    title: ["Bitcoin,", "February 2022."],
    sub: "The tape is real. One day per second. You are either in or out.",
  },
  {
    from: 0.45,
    to: 0.62,
    kicker: "02 · ninety days later",
    title: ["You beat the hold", "by 64.8%."],
    sub: "Scored against a perfect-foresight oracle, not against your luck.",
  },
  {
    from: 0.62,
    to: 1,
    kicker: "03 · the run becomes a card",
    title: ["Earned.", "Not bought."],
    sub: "Every run is hashed and anchored on Solana. The card is the proof.",
  },
];

function tapePath(width = 1200, height = 420) {
  const n = 72;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y =
      height * 0.62 +
      Math.sin(t * 7.4) * height * 0.16 +
      Math.sin(t * 17.2 + 1.2) * height * 0.05 -
      t * height * 0.34;
    pts.push(`${(t * width).toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

export function Showcase() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  const draw = useTransform(smooth, [0, 0.42], [0, 1]);
  const equity = useTransform(smooth, [0, 0.42], [1000, 1632]);
  const cardY = useTransform(smooth, [0.45, 0.6], [40, 0]);
  const cardScale = useTransform(smooth, [0.45, 0.6], [0.94, 1]);
  const cardRotate = useTransform(smooth, [0.45, 0.7], [5, -2]);
  const lockedOpacity = useTransform(smooth, [0.42, 0.52], [0.35, 1]);
  const lockedFilter = useTransform(smooth, [0.42, 0.52], ["grayscale(1)", "grayscale(0)"]);

  const [phase, setPhase] = useState(0);
  const [card, setCard] = useState<{ tier: CardTierKey; rating: number }>(TIMELINE[0]);
  const [eq, setEq] = useState(1000);

  useMotionValueEvent(smooth, "change", (v) => {
    setPhase(v < 0.45 ? 0 : v < 0.62 ? 1 : 2);
    setEq(Math.round((v < 0.42 ? 1000 + (1632 - 1000) * (v / 0.42) : 1632) * 1));
    let next = TIMELINE[0];
    for (const step of TIMELINE) if (v >= step.at) next = step;
    setCard((prev) => (prev.tier === next.tier ? prev : next));
  });

  return (
    <div ref={ref} className="relative h-[340vh] bg-paper">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        {/* chart */}
        <motion.div className="pointer-events-none absolute inset-0 z-0 flex items-end" style={{ opacity: useTransform(smooth, [0.6, 0.7], [1, 0.25]) }}>
          <svg viewBox="0 0 1200 420" preserveAspectRatio="none" className="h-[62%] w-full">
            <motion.path
              d={tapePath()}
              fill="none"
              stroke="#0b0b0c"
              strokeWidth={2.2}
              style={{ pathLength: draw }}
            />
          </svg>
        </motion.div>

        {/* header row */}
        <div className="relative z-10 flex items-center justify-between px-10 pt-10 font-mono text-[10px] uppercase tracking-[0.22em] text-ash">
          <span>Simulation · the run</span>
          <span>{TIMELINE.find((t) => t.tier === card.tier)?.tier ?? "common"}</span>
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1180px] flex-1 grid-cols-1 items-center gap-10 px-10 md:grid-cols-[1fr_320px]">
          {/* captions */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">
                  {CAPTIONS[phase].kicker}
                </div>
                <h2 className="mt-4 font-serif text-[clamp(34px,4.6vw,64px)] leading-[0.95] tracking-tightest">
                  {CAPTIONS[phase].title[0]}
                  <br />
                  <span className="text-vermilion">{CAPTIONS[phase].title[1]}</span>
                </h2>
                <p className="mt-5 max-w-[26em] text-[15px] leading-[1.6] text-ink/65">{CAPTIONS[phase].sub}</p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 flex items-end gap-8">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-ash">Equity</div>
                <div className="font-mono text-[clamp(30px,4vw,52px)] leading-none tracking-tight">
                  ${eq.toLocaleString("en-US")}
                </div>
              </div>
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-ash">vs hold</div>
                <div className="font-mono text-[clamp(30px,4vw,52px)] leading-none tracking-tight text-vermilion">
                  +64.8%
                </div>
              </div>
            </div>
          </div>

          {/* the card */}
          <motion.div
            style={{ y: cardY, scale: cardScale, rotate: cardRotate, opacity: lockedOpacity, filter: lockedFilter }}
            className="relative mx-auto w-[300px]"
          >
            <div className="absolute -inset-6 rounded-[34px] bg-vermilion/10 blur-2xl" aria-hidden />
            <motion.div
              style={{ opacity: useTransform(smooth, [0.44, 0.5], [1, 0]) }}
              className="pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-[22px] border border-dashed border-ink/30 bg-paper/50 backdrop-blur-[2px]"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-ink/60">locked · no run yet</span>
            </motion.div>
            <AnimatePresence mode="wait">
              <motion.div
                key={card.tier}
                initial={{ opacity: 0, scale: 0.96, filter: "brightness(2.2)" }}
                animate={{ opacity: 1, scale: 1, filter: "brightness(1)" }}
                exit={{ opacity: 0, scale: 1.03 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <TradingCard
                  handle="you"
                  rating={card.rating}
                  tierKey={card.tier}
                  runs={12}
                  streak={6}
                  accuracy={58}
                  run={{
                    symbol: "BTC",
                    side: "LONG",
                    entry: "38,430",
                    exit: "37,821",
                    alpha: 0.648,
                    prices: [38, 41, 39, 43, 40, 44, 46, 42, 47, 45, 48, 44, 41, 38, 36],
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* progress rail */}
        <div className="relative z-10 px-10 pb-8">
          <div className="h-px w-full bg-ink/10">
            <motion.div className="h-px bg-vermilion" style={{ scaleX: smooth, transformOrigin: "left" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
