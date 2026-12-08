import { TIERS } from "@/lib/card-tiers";
import { ZONES } from "@/lib/card-zones";

const FACE: Record<string, string> = {
  common: "/cards/common.webp",
  rare: "/cards/rare.webp",
  epic: "/cards/epic.webp",
  legendary: "/cards/legendary.webp",
  mythic: "/cards/mythic.webp",
  god: "/cards/god.webp",
};

export default function PreviewPage() {
  return (
    <main className="min-h-screen bg-paper px-8 py-12 text-ink">
      <div className="mx-auto max-w-[1240px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">
          Zone calibration · data composited on the rendered shells
        </div>
        <h1 className="mt-3 font-serif text-[clamp(28px,3.6vw,44px)] leading-[0.98] tracking-tightest">
          Where the live data lands.
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((tier) => {
            const z = ZONES[tier.key];
            const d = tier.sample;
            const ink = tier.ink;
            const accent = tier.accent;
            const scoreColor = z.scoreHex ?? (z.scoreColor === "accent" ? accent : ink);
            return (
              <div key={tier.key} className="relative">
                <div className="relative overflow-hidden rounded-[18px] shadow-[0_18px_40px_rgba(11,11,12,0.16)]" style={{ containerType: "inline-size" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={FACE[tier.key]} alt="" className="block w-full" />

                  <div className="absolute inset-0">
                    {/* score */}
                    <div
                      className="absolute font-serif leading-none"
                      style={{
                        left: `${z.score.x * 100}%`,
                        top: `${z.score.y * 100}%`,
                        width: `${z.score.w * 100}%`,
                        height: `${z.score.h * 100}%`,
                        color: scoreColor,
                        fontSize: `calc(13cqw * ${z.scoreScale ?? 1})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: z.align === "center" ? "center" : z.align === "right" ? "flex-end" : "flex-start",
            whiteSpace: "nowrap",
                      }}
                    >
                      {d.score}
                    </div>

                    {/* stats */}
                    {z.stats.map((s, i) => {
                      const value = [String(d.accuracy) + "%", String(d.runs), String(d.streak) + "d"][i];
                      const label = ["ACC", "RUNS", "STREAK"][i];
                      return (
                        <div
                          key={i}
                          className="absolute text-center"
                          style={{
                            left: `${s.x * 100}%`,
                            top: `${s.y * 100}%`,
                            width: `${s.w * 100}%`,
                            height: `${s.h * 100}%`,
                            color: ink,
                            fontFamily: "var(--mono)",
                          }}
                        >
                          <div style={{ fontSize: "4.4cqw", lineHeight: 1.05 }}>{value}</div>
                          <div style={{ fontSize: "2.1cqw", opacity: 0.55, letterSpacing: "0.14em" }}>{label}</div>
                        </div>
                      );
                    })}

                    {/* proof */}
                    {z.proof && <div
                      className="absolute truncate"
                      style={{
                        left: `${z.proof.x * 100}%`,
                        top: `${z.proof.y * 100}%`,
                        width: `${z.proof.w * 100}%`,
                        color: ink,
                        opacity: 0.75,
                        fontFamily: "var(--mono)",
                        fontSize: "2.2cqw",
                        letterSpacing: "0.06em",
                        textAlign: z.align,
                      }}
                    >
                      PROOF {d.proof}
                    </div>}

                    {z.handle && (
                      <div
                        className="absolute"
                        style={{
                          left: `${z.handle.x * 100}%`,
                          top: `${z.handle.y * 100}%`,
                          color: ink,
                          fontSize: "3.4cqw",
                          fontFamily: "var(--font)",
                          fontWeight: 600,
                        }}
                      >
                        {d.handle}
                      </div>
                    )}

                    {z.rank && (
                      <div
                        className="absolute"
                        style={{
                          left: `${z.rank.x * 100}%`,
                          top: `${z.rank.y * 100}%`,
                          color: ink,
                          opacity: 0.65,
                          fontFamily: "var(--mono)",
                          fontSize: "2.2cqw",
                          letterSpacing: "0.14em",
                        }}
                      >
                        RANK #{d.rank}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em]">{tier.name}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ash">{tier.sub}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
