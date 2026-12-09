"use client";

import { useEffect, useState } from "react";

type Row = { handle: string; runId: string; score: number; symbol: string; alpha: number };

export function LiveFeed({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch("/api/feed", { cache: "no-store" });
        const data = (await res.json()) as { feed: Row[] };
        if (alive && data.feed?.length) setRows(data.feed);
      } catch {
        // keep the previous frame
      }
    };
    const t = setInterval(tick, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return (
    <div className="ck-feed">
      {rows.slice(0, 4).map((f) => (
        <article key={f.runId} className="ck-event">
          <div className="ck-avatar">{f.handle.slice(0, 2).toUpperCase()}</div>
          <div>
            <div className="ck-ehead">
              <b>@{f.handle}</b>
              <time>today</time>
            </div>
            <p>
              Called <b>{f.alpha >= 0 ? "LONG" : "CASH"}</b> on {f.symbol} ·{" "}
              <span className={f.alpha >= 0 ? "ck-gain" : "ck-loss"}>{f.score.toFixed(1)} pts</span>
            </p>
            <span className="ck-proof">VERIFIED RUN #{f.runId.slice(0, 6)}</span>
          </div>
        </article>
      ))}
      {rows.length === 0 && <div className="ck-sub">No run today yet. Be the first.</div>}
    </div>
  );
}
