"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

type Segment = { text: string; accent?: boolean };

export function RevealText({
  segments,
  className,
  delay = 0,
  stagger = 0.055,
  once = true,
}: {
  segments: Segment[];
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
}) {
  const words: { word: string; accent: boolean; key: string }[] = [];
  segments.forEach((segment, si) => {
    segment.text.split(" ").forEach((word, wi) => {
      if (!word) return;
      words.push({ word, accent: Boolean(segment.accent), key: `${si}-${wi}` });
    });
  });

  return (
    <span className={cn("inline", className)}>
      {words.map((item, index) => (
        <span key={item.key} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
          <motion.span
            className={cn("inline-block will-change-transform", item.accent && "text-vermilion")}
            initial={{ y: "115%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 1,
              delay: delay + index * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {item.word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
