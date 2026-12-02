import { getChallenge } from "@/lib/data";
import { utcToday } from "@/lib/seed";
import { Game } from "@/components/Game";

export const dynamic = "force-dynamic";

export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const params = await searchParams;
  const date = params.date ?? utcToday();
  const built = getChallenge(date);

  if (!built) {
    return (
      <div className="wrap" style={{ padding: "80px 24px" }}>
        <div className="eyebrow">No run available</div>
        <h1 style={{ fontSize: 40, letterSpacing: "-0.04em", marginTop: 12 }}>
          The market data isn&apos;t loaded.
        </h1>
        <p className="muted mt-16">
          Run <span className="mono">npm run fetch</span> to pull history from the Coingecko API.
        </p>
      </div>
    );
  }

  const { challenge } = built;

  return (
    <Game
      challenge={{
        id: challenge.id,
        date: challenge.date,
        candles: challenge.candles,
        windowStart: challenge.windowStart,
        windowEnd: challenge.windowEnd,
        category: challenge.category,
      }}
    />
  );
}
