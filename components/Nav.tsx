import Link from "next/link";
import { Mark } from "./Mark";

export function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Mark size={26} />
          </span>
          <span>REWIND</span>
        </Link>

        <nav className="nav-links">
          <Link href="/leaderboard">Leaderboard</Link>
          <Link href="/cards">Cards</Link>
          <Link href="/live">Live</Link>
          <Link href="/how">How it works</Link>
          <Link href="/about">Why Solana</Link>
        </nav>

        <div className="nav-right">
          <span className="attrib" title="Every price on this site comes from the Coingecko API">
            Data by <b>Coingecko API</b>
          </span>
          <Link href="/play" className="btn btn-primary btn-sm">
            Play today
          </Link>
        </div>
      </div>
    </header>
  );
}
