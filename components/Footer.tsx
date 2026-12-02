import Link from "next/link";

export function Footer() {
  return (
    <footer className="wrap footer">
      <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <span>© {new Date().getFullYear()} Rewind</span>
        <Link href="/how">Scoring</Link>
        <Link href="/about">Solana</Link>
        <Link href="/leaderboard">Leaderboard</Link>
        <a href="https://docs.coingecko.com" target="_blank" rel="noreferrer noopener">
          Coingecko API docs ↗
        </a>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span className="attrib">
          Data by <b>Coingecko API</b>
        </span>
        <span className="attrib">Anchored on Solana</span>
      </div>
    </footer>
  );
}
