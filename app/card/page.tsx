import { TradingCard, type CardTierKey } from "@/components/trading-card";

const CARDS: {
  tier: CardTierKey;
  rating: number;
  runs: number;
  streak: number;
  accuracy: number;
  run: { symbol: string; side: "LONG" | "CASH"; entry: string; exit: string; alpha: number; prices: number[] };
}[] = [
  { tier: "common", rating: 689, runs: 42, streak: 12, accuracy: 54, run: { symbol: "SOL", side: "LONG", entry: "182.40", exit: "215.00", alpha: 0.178, prices: [175, 178, 181, 179, 184, 188, 186, 191, 195, 193, 199, 203, 207, 211, 215] } },
  { tier: "uncommon", rating: 721, runs: 81, streak: 16, accuracy: 57, run: { symbol: "BTC", side: "CASH", entry: "64,200", exit: "62,000", alpha: 0.032, prices: [64200, 63900, 63500, 63000, 62400, 62700, 62100, 61800, 62200, 62000] } },
  { tier: "rare", rating: 784, runs: 142, streak: 24, accuracy: 61, run: { symbol: "ETH", side: "LONG", entry: "2,480", exit: "2,950", alpha: 0.19, prices: [2480, 2510, 2495, 2540, 2570, 2555, 2610, 2650, 2680, 2665, 2720, 2780, 2830, 2890, 2950] } },
  { tier: "epic", rating: 867, runs: 284, streak: 37, accuracy: 68, run: { symbol: "SOL", side: "LONG", entry: "138.20", exit: "170.00", alpha: 0.126, prices: [138, 141, 139, 144, 147, 145, 150, 153, 151, 156, 160, 158, 163, 167, 170] } },
  { tier: "legendary", rating: 931, runs: 512, streak: 61, accuracy: 74, run: { symbol: "BTC", side: "LONG", entry: "61,500", exit: "68,000", alpha: 0.248, prices: [61500, 62000, 61700, 62600, 63200, 62900, 63800, 64400, 64100, 65200, 65900, 65400, 66300, 67200, 68000] } },
  { tier: "god", rating: 987, runs: 1024, streak: 102, accuracy: 81, run: { symbol: "ETH", side: "LONG", entry: "2,320", exit: "3,100", alpha: 0.331, prices: [2320, 2360, 2345, 2410, 2455, 2430, 2510, 2580, 2560, 2640, 2720, 2700, 2810, 2930, 3100] } },
];

export default function CardLab() {
  return (
    <main className="min-h-screen bg-paper px-8 py-16 text-ink">
      <div className="mx-auto max-w-[1400px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">Card system · six materials</div>
        <h1 className="mt-3 font-serif text-[clamp(34px,4.6vw,60px)] leading-[0.95] tracking-tightest">
          Six tiers. One card.
          <br />
          <span className="text-vermilion">Earned, never bought.</span>
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {CARDS.map((c, i) => (
            <div key={c.tier} className="relative">
              <div className="absolute -left-2 -top-2 z-10 rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] tracking-widest text-paper">
                {String(i + 1).padStart(2, "0")}
              </div>
              <TradingCard
                handle="ones"
                rating={c.rating}
                tierKey={c.tier}
                rank={i + 1}
                runs={c.runs}
                streak={c.streak}
                accuracy={c.accuracy}
                run={c.run}
              />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
