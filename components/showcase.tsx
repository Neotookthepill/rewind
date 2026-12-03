"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { CardFace } from "./card-face";
import type { TierKey } from "@/lib/card-tiers";

const PARADE: {
  tier: TierKey;
  handle: string;
  score: number;
  rank: number;
  runs: number;
  accuracy: number;
  streak: number;
  proof: string;
}[] = [
  { tier: "common", handle: "you", score: 920, rank: 412, runs: 9, accuracy: 52, streak: 5, proof: "8f2a…31c4" },
  { tier: "epic", handle: "you", score: 1326, rank: 37, runs: 18, accuracy: 58, streak: 7, proof: "9c31…b55e" },
  { tier: "god", handle: "you", score: 1900, rank: 1, runs: 187, accuracy: 74, streak: 147, proof: "0854…6642" },
];

const CAPTIONS = [
  {
    kicker: "01 · one run",
    title: ["A credential", "earned."],
    sub: "Ninety seconds on real market history. Everyone gets the same tape, the asset stays hidden until the end.",
  },
  {
    kicker: "02 · measured",
    title: ["Scored against", "perfection."],
    sub: "Your run is replayed against a perfect-foresight oracle. The score is the share of the move you captured.",
  },
  {
    kicker: "03 · kept",
    title: ["Never", "bought."],
    sub: "Hashed and anchored on Solana. The card changes material when you cross a tier — and it can't be faked.",
  },
];

function ParadeCard({
  card,
  index,
  smooth,
}: {
  card: (typeof PARADE)[number];
  index: number;
  smooth: ReturnType<typeof useSpring>;
}) {
  const offset = index - 1;
  const x = useTransform(smooth, [0, 1], [offset * 118 + 44, offset * 118 - 44]);
  const rotate = useTransform(smooth, [0, 1], [offset * 7 + 7, offset * 7 - 7]);
  const scale = useTransform(smooth, [0, 0.5, 1], [0.94, 1, 0.94]);
  const y = useTransform(smooth, [0, 0.5, 1], [18, 0, 18]);

  return (
    <motion.div
      style={{ x, y, rotate, scale, zIndex: 10 - Math.abs(offset) }}
      className="absolute left-1/2 top-1/2 w-[215px] -translate-x-1/2 -translate-y-1/2"
    >
      <CardFace
        tierKey={card.tier}
        handle={card.handle}
        score={card.score}
        rank={card.rank}
        runs={card.runs}
        accuracy={card.accuracy}
        streak={card.streak}
        proof={card.proof}
        className="shadow-[0_28px_70px_rgba(11,11,12,0.22)]"
      />
    </motion.div>
  );
}

export function Showcase() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  const [phase, setPhase] = useState(0);
  const [eq, setEq] = useState(1000);

  useMotionValueEvent(smooth, "change", (v) => {
    setPhase(v < 0.36 ? 0 : v < 0.7 ? 1 : 2);
    setEq(Math.round(1000 + (1632 - 1000) * Math.min(1, v / 0.6)));
  });

  return (
    <div ref={ref} className="relative h-[300vh] bg-paper">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        <div className="relative z-10 flex items-center justify-between px-10 pt-10 font-mono text-[10px] uppercase tracking-[0.22em] text-ash">
          <span>Simulation · the run</span>
          <span>{CAPTIONS[phase].kicker}</span>
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1180px] flex-1 grid-cols-1 items-center gap-10 px-10 md:grid-cols-[1fr_420px]">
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
                <div className="font-mono text-[clamp(28px,3.6vw,46px)] leading-none tracking-tight">
                  ${eq.toLocaleString("en-US")}
                </div>
              </div>
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-ash">vs hold</div>
                <div className="font-mono text-[clamp(28px,3.6vw,46px)] leading-none tracking-tight text-vermilion">
                  +64.8%
                </div>
              </div>
            </div>
          </div>

          <div className="relative h-[460px] w-full">
            {PARADE.map((card, i) => (
              <ParadeCard key={card.tier} card={card} index={i} smooth={smooth} />
            ))}
          </div>
        </div>

        <div className="relative z-10 px-10 pb-8">
          <div className="h-px w-full bg-ink/10">
            <motion.div className="h-px bg-vermilion" style={{ scaleX: smooth, transformOrigin: "left" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
