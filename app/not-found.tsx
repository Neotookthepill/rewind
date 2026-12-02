import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap" style={{ padding: "120px 24px", maxWidth: 720 }}>
      <div className="eyebrow">404</div>
      <h1 style={{ fontSize: 44, letterSpacing: "-0.04em", marginTop: 12 }}>
        This run doesn&apos;t exist.
      </h1>
      <p className="muted mt-16" style={{ fontSize: 15, lineHeight: 1.6 }}>
        The link is wrong, or the run was never anchored. Records are permanent — links to real runs
        don&apos;t break.
      </p>
      <div className="mt-24" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/play" className="btn btn-primary">
          Play today&apos;s run →
        </Link>
        <Link href="/leaderboard" className="btn btn-ghost">
          Leaderboard
        </Link>
      </div>
    </section>
  );
}
