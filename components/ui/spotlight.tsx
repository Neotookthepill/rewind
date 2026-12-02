"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

/** Soft radial glow that follows the cursor. Pure CSS vars, no re-render. */
export function Spotlight({
  className,
  color = "rgba(255,60,0,0.10)",
  size = 520,
}: {
  className?: string;
  color?: string;
  size?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={ref}
      aria-hidden
      onMouseMove={(event) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--sx", `${event.clientX - rect.left}px`);
        el.style.setProperty("--sy", `${event.clientY - rect.top}px`);
      }}
      className={cn("pointer-events-none absolute inset-0 transition-opacity", className)}
      style={{
        background: `radial-gradient(${size}px circle at var(--sx, 70%) var(--sy, 10%), ${color}, transparent 70%)`,
      }}
    />
  );
}
