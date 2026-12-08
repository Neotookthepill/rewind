import { candlesFor } from "@/lib/live";
import { RankedRun } from "@/components/cockpit/run";

export const dynamic = "force-dynamic";

export default async function RunPage() {
  const candles = await candlesFor("bitcoin", 5).catch(() => []);
  const closes = candles.map((c) => c.close);

  return <RankedRun candles={closes.length ? closes : [44, 46, 45, 49, 52, 50, 55, 58, 56, 61, 60, 63]} assetId="bitcoin" />;
}
