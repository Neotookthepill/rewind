import Link from "next/link";
import type { ReactNode } from "react";

const NAV = [
  { href: "/terminal", label: "Terminal" },
  { href: "/run", label: "Ranked run" },
  { href: "/live", label: "Live" },
  { href: "/cards", label: "Credentials" },
  { href: "/leaderboard?scope=all", label: "Rivals" },
];

export function CockpitShell({
  active,
  kicker,
  title,
  lead,
  children,
}: {
  active?: string;
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="ck-root ck-flow">
      <header className="ck-top" style={{ position: "sticky", top: 0, zIndex: 50 }}>
        <Link href="/" className="ck-logo">
          <span className="ck-mark"><i /><i /><i /></span>REWIND
        </Link>
        <nav className="ck-nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={n.href === active ? "on" : ""}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ck-session">
          <span className="open">● SESSION OPEN</span>
          <Link href="/run" className="ck-land-cta" style={{ padding: "10px 16px", fontSize: 12 }}>
            Play
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 30px 96px" }}>
        <div className="ck-kicker"><i />{kicker}</div>
        <h1
          style={{
            margin: "16px 0 0",
            fontSize: "clamp(34px,5vw,68px)",
            lineHeight: 0.94,
            letterSpacing: "-.055em",
            fontWeight: 900,
            textTransform: "uppercase",
          }}
        >
          {title}
        </h1>
        {lead ? <p className="ck-sec-lead">{lead}</p> : null}
        <div style={{ marginTop: 38 }}>{children}</div>
      </main>
    </div>
  );
}
