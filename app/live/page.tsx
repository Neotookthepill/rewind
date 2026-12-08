import { liveAssets } from "@/lib/live";
import { LiveTerminal } from "@/components/live-terminal";

export const dynamic = "force-dynamic";

export default async function LivePage() {
  const assets = await liveAssets();

  return (
    <main className="min-h-screen">
      <LiveTerminal assets={assets} />
    </main>
  );
}
