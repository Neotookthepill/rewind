"use client";

import { useQuotes, type Quote } from "./use-quotes";

function money(v: number) {
  if (v >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (v >= 1) return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return v.toPrecision(4);
}

export function LiveTape({
  initial,
  players,
  topScore,
  window: label,
}: {
  initial: Quote[];
  players: number;
  topScore: number;
  window: string;
}) {
  const { quotes, dir, age, ts } = useQuotes(initial, 8000);

  const items = [
    ...quotes.slice(0, 4).map((q) => ({
      key: q.id,
      text: (
        <>
          <b>{q.symbol}</b>{" "}
          <span style={{ color: dir[q.id] === "up" ? "#d8ff3f" : dir[q.id] === "down" ? "#ff563b" : undefined }}>
            {money(q.price)}
          </span>{" "}
          <i className={q.change24h >= 0 ? "up" : "down"}>
            {q.change24h >= 0 ? "+" : ""}
            {q.change24h.toFixed(2)}%
          </i>
        </>
      ),
    })),
    { key: "players", text: <><b>{players}</b> traders played today</> },
    { key: "top", text: <><b>{topScore.toFixed(1)}</b> top score today</> },
    { key: "win", text: <><b>{label}</b> sealed tape</> },
    { key: "chain", text: <><b>SOLANA</b> <i className="up">anchored</i></> },
    {
      key: "beat",
      text: (
        <>
          <i className="up">●</i> <b>{ts ? `${age}s` : "…"}</b> since last pull
        </>
      ),
    },
  ];

  return (
    <div className="ck-tape">
      <div className="ck-tape-track">
        {[0, 1].map((k) => (
          <span key={k} style={{ display: "flex", gap: 36 }}>
            {items.map((it) => (
              <span key={`${k}-${it.key}`}>{it.text}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
