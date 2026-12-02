"use client";

import { useEffect, useState } from "react";

function nextReset(): number {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0);
  return next - now.getTime();
}

export function Countdown() {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    setMs(nextReset());
    const id = setInterval(() => setMs(nextReset()), 1000);
    return () => clearInterval(id);
  }, []);

  if (ms === null) return <span className="mono">—</span>;

  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");

  return (
    <span className="mono" suppressHydrationWarning>
      {h}:{m}:{s}
    </span>
  );
}
