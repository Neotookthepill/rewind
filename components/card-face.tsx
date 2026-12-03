import { ZONES } from "@/lib/card-zones";
import { tierByKey, type TierKey } from "@/lib/card-tiers";

export const FACE: Record<string, string> = {
  common: "/cards/common.webp",
  rare: "/cards/rare.webp",
  epic: "/cards/epic.webp",
  legendary: "/cards/legendary.webp",
  mythic: "/cards/mythic.webp",
  god: "/cards/god.webp",
};

export function CardFace({
  tierKey,
  handle,
  score,
  rank,
  runs,
  accuracy,
  streak,
  proof,
  className = "",
}: {
  tierKey: TierKey;
  handle: string;
  score: number;
  rank: number;
  runs: number;
  accuracy: number;
  streak: number;
  proof?: string;
  className?: string;
}) {
  const tier = tierByKey(tierKey);
  const z = ZONES[tierKey];
  const ink = z.fieldsHex ?? tier.ink;
  const scoreColor = z.scoreHex ?? (z.scoreColor === "accent" ? tier.accent : ink);

  const stats = [`${Math.round(accuracy)}%`, String(runs), `${streak}d`];
  const labels = ["ACCURACY", "RUNS", "STREAK"];

  return (
    <div className={`relative overflow-hidden rounded-[18px] ${className}`} style={{ containerType: "inline-size" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={FACE[tierKey]} alt="" className="block w-full" />
      <div className="absolute inset-0">
        <div
          className="absolute font-serif leading-none"
          style={{
            left: `${z.score.x * 100}%`,
            top: `${z.score.y * 100}%`,
            width: `${z.score.w * 100}%`,
            height: `${z.score.h * 100}%`,
            color: scoreColor,
            fontSize: `calc(26cqw * ${z.scoreScale ?? 1})`,
            display: "flex",
            alignItems: "center",
            justifyContent: z.align === "center" ? "center" : z.align === "right" ? "flex-end" : "flex-start",
            whiteSpace: "nowrap",
          }}
        >
          {Math.round(score)}
        </div>

        {z.stats.map((s, i) => (
          <div
            key={i}
            className="absolute text-center"
            style={{
              left: `${s.x * 100}%`,
              top: `${s.y * 100}%`,
              width: `${s.w * 100}%`,
              color: ink,
              fontFamily: "var(--mono)",
            }}
          >
            <div style={{ fontSize: "6.4cqw", lineHeight: 1.05 }}>{stats[i]}</div>
            <div style={{ fontSize: "2.4cqw", opacity: 0.55, letterSpacing: "0.14em" }}>{labels[i]}</div>
          </div>
        ))}

        {z.proof && proof && (
          <div
            className="absolute truncate"
            style={{
              left: `${z.proof.x * 100}%`,
              top: `${z.proof.y * 100}%`,
              width: `${z.proof.w * 100}%`,
              color: z.proofHex ?? ink,
              opacity: 0.8,
              fontFamily: "var(--mono)",
              fontSize: "2.7cqw",
              letterSpacing: "0.06em",
              textAlign: z.align,
            }}
          >
            PROOF {proof}
          </div>
        )}

        {z.handle && (
          <div
            className="absolute"
            style={{
              left: `${z.handle.x * 100}%`,
              top: `${z.handle.y * 100}%`,
              color: ink,
              fontSize: "4.2cqw",
              fontWeight: 600,
            }}
          >
            @{handle}
          </div>
        )}

        {z.rank && (
          <div
            className="absolute"
            style={{
              left: `${z.rank.x * 100}%`,
              top: `${z.rank.y * 100}%`,
              color: z.proofHex ?? ink,
              opacity: 0.75,
              fontFamily: "var(--mono)",
              fontSize: "2.7cqw",
              letterSpacing: "0.14em",
            }}
          >
            RANK #{rank}
          </div>
        )}
      </div>
    </div>
  );
}
