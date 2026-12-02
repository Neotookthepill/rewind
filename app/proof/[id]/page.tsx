import Link from "next/link";
import { notFound } from "next/navigation";
import { getRun } from "@/lib/runs";
import { canonicalRunPayload } from "@/lib/seed";
import { explorerUrl } from "@/lib/solana";

import { Footer } from "@/components/Footer";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function ProofPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) notFound();

  const payload = canonicalRunPayload({
    date: run.date,
    handle: run.handle,
    assetId: run.assetId,
    decisions: run.decisions,
    equity: run.equity,
    score: run.score,
  });
  const payloadJson = JSON.stringify(payload);
  const memo = `rewind:v1:${run.date}:${run.hash}`;
  const anchored = run.anchor.status === "anchored" && run.anchor.signature;

  const verifySnippet = `// Recompute the credential hash from the public payload
const crypto = require("crypto");

const payload = ${JSON.stringify(payload)};

const hash = crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
console.log(hash);
// ${run.hash}`;

  return (
    <>
      <section className="wrap" style={{ padding: "52px 0 24px" }}>
        <div className="eyebrow">Proof · {run.date}</div>
        <h1 style={{ fontSize: "clamp(32px,4.6vw,48px)", letterSpacing: "-0.04em", marginTop: 12 }}>
          This run can&apos;t be edited.
        </h1>
        <p className="muted mt-16" style={{ maxWidth: "48em", fontSize: 15, lineHeight: 1.6 }}>
          The payload below is what was hashed. The hash is what was timestamped on Solana. Anyone can
          recompute it, and anyone can compare it to the transaction — no account, no trust in us.
        </p>
      </section>

      <section className="wrap split-2" style={{ alignItems: "start" }}>
        <div className="card card-pad">
          <div className="eyebrow">Credential</div>
          <div className="kv-list" style={{ marginTop: 10 }}>
            <div>
              <span className="k">Trader</span>
              <span className="v">
                <Link href={`/p/${run.handle}`}>@{run.handle}</Link>
              </span>
            </div>
            <div>
              <span className="k">Run</span>
              <span className="v">
                <Link href={`/r/${run.id}`}>{run.id}</Link>
              </span>
            </div>
            <div>
              <span className="k">Asset</span>
              <span className="v">
                {run.name} ({run.symbol})
              </span>
            </div>
            <div>
              <span className="k">Equity</span>
              <span className="v">${Math.round(run.equity).toLocaleString("en-US")}</span>
            </div>
            <div>
              <span className="k">Score</span>
              <span className="v">{run.score.toFixed(2)}</span>
            </div>
            <div>
              <span className="k">Hash</span>
              <span className="v">{run.hash}</span>
            </div>
            <div>
              <span className="k">Memo</span>
              <span className="v" style={{ fontSize: 11.5 }}>{memo}</span>
            </div>
          </div>
          <div className="mt-16" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <CopyButton value={run.hash} label="Copy hash" />
            <CopyButton value={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/proof/${run.id}`} label="Copy link" />
          </div>
        </div>

        <div className="card card-pad">
          <div className="eyebrow">Anchor</div>
          {anchored ? (
            <>
              <div
                className="mono"
                style={{ fontSize: 13, color: "var(--green)", marginTop: 10, wordBreak: "break-all" }}
              >
                {run.anchor.signature}
              </div>
              <p className="hint mt-8" style={{ marginBottom: 14 }}>
                Memo instruction on {run.anchor.cluster} · {new Date(run.anchor.at).toLocaleString("en-GB")}
              </p>
              <a
                className="btn btn-primary"
                href={explorerUrl(run.anchor.signature!)}
                target="_blank"
                rel="noreferrer noopener"
              >
                Open in explorer ↗
              </a>
            </>
          ) : (
            <>
              <div className="mono" style={{ fontSize: 13, color: "var(--dim)", marginTop: 10 }}>
                Local proof only
              </div>
              <p className="hint mt-8">
                The anchor signer isn&apos;t configured on this deployment, so the hash is recorded but
                not yet timestamped onchain.
                {run.anchor.reason ? ` (${run.anchor.reason})` : ""}
              </p>
            </>
          )}

          <div className="eyebrow mt-24" style={{ marginBottom: 8 }}>
            Verify it yourself
          </div>
          <pre className="code">{verifySnippet}</pre>
        </div>
      </section>

      <section className="wrap" style={{ padding: "24px 0 40px" }}>
        <div className="card card-pad">
          <div className="eyebrow">Hashed payload · canonical bytes</div>
          <p className="hint mt-8" style={{ marginBottom: 10 }}>
            These exact bytes are hashed. Whitespace matters — re-serialising with indentation will
            produce a different hash.
          </p>
          <pre className="code">{payloadJson}</pre>
        </div>
      </section>

      <Footer />
    </>
  );
}
