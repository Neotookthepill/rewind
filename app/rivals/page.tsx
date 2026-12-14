import Link from "next/link";
import { CockpitShell } from "@/components/cockpit/shell";
import { getLeaderboard } from "@/lib/runs";
import { utcToday } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function RivalsPage() {
  const all = await getLeaderboard("all", utcToday());
  const rows = all.scope === "all" ? all.rows : [];
  const you = rows[0];
  const above = rows[1];
  const rivals = rows.slice(0, 6);

  if (!you) {
    return (
      <CockpitShell active="/rivals" kicker="Rivals" title={<>Nobody<br /><span style={{ color: "#d8ff3f" }}>yet.</span></>}>
        <p className="ck-sec-lead">Play a run and take the first seat.</p>
        <Link href="/run" className="ck-land-cta">Enter the arena</Link>
      </CockpitShell>
    );
  }

  const stat = (label: string, a: string | number, b: string | number) => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 12, padding: "14px 0", borderBottom: "1px solid #1b1f21" }}>
      <b style={{ fontFamily: "var(--ck-mono)", fontSize: 18 }}>{a}</b>
      <span style={{ fontFamily: "var(--ck-mono)", fontSize: 9, letterSpacing: ".2em", color: "#5f686d" }}>{label}</span>
      <b style={{ fontFamily: "var(--ck-mono)", fontSize: 18, textAlign: "right" }}>{b}</b>
    </div>
  );

  return (
    <CockpitShell
      active="/rivals"
      kicker="Rivals · matched by rank"
      title={<>Your arena.<br /><span style={{ color: "#d8ff3f" }}>Pass them.</span></>}
      lead="The player directly above you is the only target that matters today."
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 18 }}>
        <section
          style={{
            border: "1px solid #252a2e",
            background: "radial-gradient(80% 70% at 50% 40%, rgba(216,255,63,0.07), transparent 70%), linear-gradient(160deg,#111517,#0a0d0e)",
            padding: 28,
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 18 }}>
            <div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 9, letterSpacing: ".2em", color: "#d8ff3f" }}>YOU · #{you.rank}</div>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: "-.04em", marginTop: 8 }}>@{you.handle}</div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 11, color: "#9da4a8", marginTop: 6 }}>{you.tier} · {you.rating.toLocaleString("en-US")}</div>
            </div>
            <div style={{ fontFamily: "var(--ck-mono)", fontSize: 26, color: "#ff563b" }}>VS</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 9, letterSpacing: ".2em", color: "#7c858b" }}>
                {above ? `#${above.rank} · ${above.rating - you.rating} TO PASS` : "NO RIVAL"}
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: "-.04em", marginTop: 8 }}>
                {above ? `@${above.handle}` : "—"}
              </div>
              <div style={{ fontFamily: "var(--ck-mono)", fontSize: 11, color: "#9da4a8", marginTop: 6 }}>
                {above ? `${above.tier} · ${above.rating.toLocaleString("en-US")}` : "—"}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28 }}>
            {stat("RATING", you.rating.toLocaleString("en-US"), above ? above.rating.toLocaleString("en-US") : "—")}
            {stat("RUNS", you.runs, above ? above.runs : "—")}
            {stat("STREAK", `${you.streak}d`, above ? `${above.streak}d` : "—")}
            {stat("ACCURACY", you.runs ? `${Math.round((you.wins / you.runs) * 100)}%` : "—", above ? (above.runs ? `${Math.round((above.wins / above.runs) * 100)}%` : "—") : "—")}
          </div>

          <Link href="/run" className="ck-land-cta" style={{ display: "inline-block", marginTop: 26 }}>
            Mark them as today&apos;s rival
          </Link>
        </section>

        <section style={{ border: "1px solid #252a2e", background: "#0b0e0f", padding: 22 }}>
          <div className="ck-sec">Within reach <b>TOP 6</b></div>
          <div className="ck-ladder-wide" style={{ marginTop: 14 }}>
            {rivals.map((r) => (
              <div key={r.handle} style={{ display: "grid", gridTemplateColumns: "34px 1fr auto", gap: 10, alignItems: "center", padding: "12px 2px", borderBottom: "1px solid #1b1f21", fontSize: 12 }}>
                <span style={{ fontFamily: "var(--ck-mono)", fontSize: 10, color: "#5f686d" }}>#{r.rank}</span>
                <b>@{r.handle}</b>
                <em style={{ fontStyle: "normal", fontFamily: "var(--ck-mono)", fontSize: 11, color: "#d8ff3f" }}>
                  {r.rating.toLocaleString("en-US")}
                </em>
              </div>
            ))}
          </div>
        </section>
      </div>
    </CockpitShell>
  );
}
