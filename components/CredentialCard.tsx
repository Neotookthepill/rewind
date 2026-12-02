import { shortHash } from "@/lib/format";

type Props = {
  handle: string;
  rating: number;
  tier: { label: string; color: string };
  metricLabel?: string;
  metricValue?: string;
  runs?: number;
  streak?: number;
  hash?: string;
  date?: string;
};

export function CredentialCard({
  handle,
  rating,
  tier,
  metricLabel = "SCORE",
  metricValue = "—",
  runs,
  streak,
  hash,
  date,
}: Props) {
  return (
    <div className="cred">
      <div className="cred-top">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Rewind credential
          </div>
          <div className="cred-name">@{handle}</div>
        </div>
        <span className="cred-tier" style={{ color: tier.color }}>
          {tier.label}
        </span>
      </div>

      <div className="cred-rating" style={{ color: tier.color }}>
        {Math.round(rating)}
      </div>
      <div className="cred-label">Rating · earned, never bought</div>

      <div className="cred-grid">
        <div className="cred-cell">
          <div className="k">{metricLabel}</div>
          <div className="v">{metricValue}</div>
        </div>
        <div className="cred-cell">
          <div className="k">Runs</div>
          <div className="v">{runs ?? "—"}</div>
        </div>
        <div className="cred-cell">
          <div className="k">Streak</div>
          <div className="v">{streak !== undefined ? `${streak}d` : "—"}</div>
        </div>
        <div className="cred-cell">
          <div className="k">Proof</div>
          <div className="v">{hash ? shortHash(hash, 6) : "—"}</div>
        </div>
      </div>

      <div className="cred-foot">
        <span>REWIND · {date ?? new Date().toISOString().slice(0, 10)}</span>
        <span>DATA BY COINGECKO API</span>
      </div>
    </div>
  );
}
