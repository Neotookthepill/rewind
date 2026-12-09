"use client";

import { useQuotes, type Quote } from "./use-quotes";

function money(v: number) {
  if (v >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (v >= 1) return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return v.toPrecision(4);
}

export function LiveChip({ initial }: { initial: Quote[] }) {
  const { quotes, dir, ts } = useQuotes(initial, 10000);
  const btc = quotes[0];

  return (
    <div className="ck-livechip">
      <span className="ck-dot" />
      <span>{btc ? "LIVE MARKET" : "MARKET REPLAY"}</span>
      {btc && (
        <>
          <b>{btc.symbol} / USD</b>
          <b style={{ color: dir[btc.id] === "up" ? "#d8ff3f" : dir[btc.id] === "down" ? "#ff563b" : undefined }}>
            ${money(btc.price)}
          </b>
          <span className={btc.change24h >= 0 ? "up" : "down"}>
            {btc.change24h >= 0 ? "+" : ""}
            {btc.change24h.toFixed(2)}%
          </span>
          <span>· COINGECKO{ts ? ` · ${new Date(ts).toLocaleTimeString("en-GB")}` : ""}</span>
        </>
      )}
    </div>
  );
}
