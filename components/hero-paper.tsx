"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { RevealText } from "./ui/reveal-text";
import { Spotlight } from "./ui/spotlight";
import { Magnetic } from "./ui/magnetic";
import { TiltCard } from "./ui/tilt-card";
import { Mark } from "./Mark";

type TopCard = { handle: string; rating: number; tier: string; tierColor: string; rank: number; runs: number } | null;

const YEARS = ["2013", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];

function tapePath(width = 1440, height = 320) {
  const n = 64;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y =
      height * 0.55 +
      Math.sin(t * 9.1) * height * 0.16 +
      Math.sin(t * 21.3) * height * 0.05 -
      t * height * 0.18;
    pts.push(`${(t * width).toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

export function HeroPaper({
  dateLabel,
  windowLabel,
  category,
  players,
  countdown,
  topCard,
}: {
  dateLabel: string;
  windowLabel: string;
  category: string;
  players: number;
  countdown: React.ReactNode;
  topCard: TopCard;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0, 3]);
  const tapeY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-paper text-ink">
      <Spotlight color="rgba(255,60,0,0.09)" size={640} />

      <div className="relative z-10 mx-auto w-full max-w-[1180px] px-10 pb-16 pt-24">
        <div className="text-[10.5px] uppercase tracking-[0.22em] text-ash">Daily · Verifiable · Onchain</div>

        <h1 className="mt-6 font-serif text-[clamp(46px,7.2vw,100px)] leading-[0.9] tracking-tightest">
          <RevealText
            segments={[
              { text: "Prove you can trade." },
              { text: "Risk" },
              { text: "nothing.", accent: true },
            ]}
            stagger={0.05}
          />
        </h1>

        <div className="relative mt-10 grid gap-14 md:grid-cols-[1fr_340px] md:items-start">
          <div className="hero-copy-scrim relative">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[27em] text-[16.5px] leading-[1.6] text-ink/70"
            >
              One run a day on real market history. The same tape for everyone, the asset hidden until
              the end. 90 seconds, zero dollars at risk, one score you can&apos;t edit.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.68, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <Link
                  href="/play"
                  className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-[14px] font-semibold text-paper transition-colors hover:bg-vermilion"
                >
                  Play today&apos;s run
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </Link>
              </Magnetic>
              <Link
                href="/how"
                className="inline-flex items-center rounded-full border border-ink/30 px-6 py-[15px] text-[14px] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                How it&apos;s scored
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.9 }}
              className="mt-7 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ash"
            >
              {["No deposit", "Same seed for everyone", "Anchored on Solana"].map((chip) => (
                <span key={chip} className="rounded-full border border-ink/15 px-3 py-1.5">
                  {chip}
                </span>
              ))}
            </motion.div>
          </div>

          {/* stacked cards */}
          <motion.div style={{ y: cardY, rotate: cardRotate }} className="relative">
            {topCard && (
              <div className="absolute -top-9 left-6 right-6 rotate-[-4deg] rounded-2xl border border-ink/25 bg-[#efe8db] px-5 pb-4 pt-3.5 shadow-[0_18px_40px_rgba(11,11,12,0.12)]">
                <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-ink/55">
                  <span>Live credential</span>
                  <span className="rounded border border-vermilion/50 px-1.5 py-0.5 text-vermilion">
                    {topCard.tier}
                  </span>
                </div>
                <div className="mt-1.5 font-serif text-[40px] leading-none">{topCard.rating}</div>
                <div className="font-mono text-[11px]">@{topCard.handle}</div>
              </div>
            )}

            <TiltCard className="relative rounded-3xl border border-ink bg-[#faf7f0] p-6 shadow-[10px_10px_0_rgba(11,11,12,1)]">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/55">
                    Today&apos;s run
                  </div>
                  <div className="mt-1 font-mono text-[12px]">{dateLabel}</div>
                </div>
                <span className="rounded-full border border-ink/25 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em]">
                  {category}
                </span>
              </div>

              <div className="mt-6 font-mono text-[22px] tracking-tight text-ink/25">██████ ███</div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
                asset hidden until you finish
              </div>

              <dl className="mt-6 space-y-0">
                {[
                  ["Era", windowLabel],
                  ["Length", "90 trading days"],
                  ["Capital", "$1,000 virtual"],
                  ["Players today", String(players)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between border-b border-ink/10 py-2.5">
                    <dt className="text-[12.5px] text-ink/60">{k}</dt>
                    <dd className="font-mono text-[12px]">{v}</dd>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[12.5px] text-ink/60">Resets in</dt>
                  <dd className="font-mono text-[12px]">{countdown}</dd>
                </div>
              </dl>

              <Link
                href="/play"
                className="mt-3 flex w-full items-center justify-center rounded-xl bg-vermilion py-3.5 text-[13.5px] font-semibold text-paper transition-transform hover:-translate-y-0.5"
              >
                Start the run
              </Link>
            </TiltCard>
          </motion.div>
        </div>
      </div>

      {/* animated tape */}
      <motion.div style={{ y: tapeY }} className="pointer-events-none absolute bottom-0 left-[34%] right-0 z-0 h-[30vh] opacity-90">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="h-full w-full">
          <motion.path
            d={tapePath()}
            fill="none"
            stroke="#0b0b0c"
            strokeWidth={2}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          />
          <motion.circle
            cx={1440}
            cy={98}
            r={5}
            fill="#ff3c00"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.7, duration: 0.4 }}
          />
        </svg>
      </motion.div>

      {/* years marquee */}
      <div className="relative z-10 overflow-hidden border-t border-ink/15 py-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <motion.div
          className="flex w-max gap-9 font-mono text-[10.5px] uppercase tracking-[0.22em] text-ink/55"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, ease: "linear", repeat: Infinity }}
        >
          {[...YEARS, ...YEARS, ...YEARS, ...YEARS].map((year, i) => (
            <span key={i} className="flex items-center gap-9">
              {year}
              <span className="text-vermilion/50">◆</span>
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
