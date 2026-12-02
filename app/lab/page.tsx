import { Mark } from "@/components/Mark";

const css = `
header.nav, .mobile-cta, footer.footer { display: none !important; }
body { background: #f2ede3; }
.lab section { position: relative; min-height: 100vh; overflow: hidden; display: flex; flex-direction: column; justify-content: center; }
.lab .tag { position: absolute; top: 64px; right: 24px; font-family: "JetBrains Mono", monospace; font-size: 10px; letter-spacing: .24em; text-transform: uppercase; opacity: .5; z-index: 6; }
.lab .wrap2 { width: 100%; max-width: 1180px; margin: 0 auto; padding: 0 40px; position: relative; z-index: 3; }

@keyframes wipe { to { clip-path: inset(0 0 0 0); } }
@keyframes rise { from { transform: translateY(110%); } to { transform: translateY(0); } }
@keyframes fade { to { opacity: 1; transform: none; } }
@keyframes slide { to { transform: translateX(-50%); } }

/* ---------- A · PAPER ---------- */
.v-a { background: #f2ede3; color: #0b0b0c; }
.v-a .top { position: absolute; inset: 0 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 20px 40px; border-bottom: 1px solid rgba(11,11,12,.16); z-index: 6; font-family: "JetBrains Mono", monospace; font-size: 10.5px; letter-spacing: .16em; text-transform: uppercase; }
.v-a .brand { display: flex; align-items: center; gap: 10px; font-family: "Inter Tight", sans-serif; font-weight: 700; letter-spacing: -.02em; font-size: 15px; text-transform: none; }
.v-a .brand svg { color: #0b0b0c; }
.v-a .grid2 { display: grid; grid-template-columns: 1fr 330px; gap: 56px; align-items: end; margin-top: 34px; }
.v-a h1 { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: clamp(50px, 7vw, 98px); line-height: .88; letter-spacing: -.022em; margin: 0; }
.v-a h1 em { font-style: normal; color: #ff3c00; }
.v-a .l1, .v-a .l2 { display: block; overflow: hidden; }
.v-a .l1 span, .v-a .l2 span { display: block; animation: rise 1.1s cubic-bezier(.22,1,.36,1) both; }
.v-a .l2 span { animation-delay: .1s; }
.v-a p { margin: 26px 0 0; max-width: 27em; font-size: 16.5px; line-height: 1.55; color: rgba(11,11,12,.72); opacity: 0; animation: fade .9s .5s forwards; }
.v-a .row { display: flex; gap: 10px; margin-top: 26px; align-items: center; opacity: 0; animation: fade .9s .6s forwards; }
.v-a .solid { background: #0b0b0c; color: #f2ede3; border-radius: 999px; padding: 15px 24px; font-size: 13.5px; font-weight: 600; }
.v-a .ghost { border: 1px solid rgba(11,11,12,.3); border-radius: 999px; padding: 14px 22px; font-size: 13.5px; }
.v-a .paper-card { border: 1px solid #0b0b0c; background: #faf7f0; border-radius: 14px; padding: 20px; box-shadow: 7px 7px 0 #0b0b0c; transform: rotate(-2.5deg); opacity: 0; animation: fade .9s .35s forwards; }
.v-a .pc-top { display: flex; justify-content: space-between; align-items: center; font-family: "JetBrains Mono", monospace; font-size: 9px; letter-spacing: .2em; text-transform: uppercase; color: rgba(11,11,12,.55); }
.v-a .pc-tier { border: 1px solid #ff3c00; color: #ff3c00; border-radius: 4px; padding: 3px 6px; }
.v-a .pc-r { font-family: "Instrument Serif", Georgia, serif; font-size: 54px; line-height: 1; margin-top: 10px; }
.v-a .pc-h { font-family: "JetBrains Mono", monospace; font-size: 11px; margin-top: 2px; }
.v-a .pc-f { font-family: "JetBrains Mono", monospace; font-size: 9px; letter-spacing: .1em; margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(11,11,12,.18); color: rgba(11,11,12,.55); }
.v-a .chart { position: absolute; left: 0; right: 0; bottom: 44px; height: 36vh; z-index: 1; clip-path: inset(0 100% 0 0); animation: wipe 2.6s .25s cubic-bezier(.22,1,.36,1) forwards; }
.v-a .chart svg { width: 100%; height: 100%; display: block; }
.v-a .line { fill: none; stroke: #0b0b0c; stroke-width: 2.2; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }
.v-a .dot { fill: #ff3c00; }
.v-a .years { position: absolute; bottom: 0; left: 0; right: 0; border-top: 1px solid rgba(11,11,12,.16); padding: 11px 0; font-family: "JetBrains Mono", monospace; font-size: 10.5px; letter-spacing: .22em; overflow: hidden; background: #f2ede3; z-index: 5; }
.v-a .years div { display: flex; gap: 30px; width: max-content; animation: slide 26s linear infinite; }

/* ---------- B · BROADCAST ---------- */
.v-b { background: #05060a; color: #f2f4f8; }
.v-b .ticker { position: absolute; top: 0; left: 0; right: 0; border-bottom: 1px solid rgba(217,255,0,.28); color: #d9ff00; font-family: "JetBrains Mono", monospace; font-size: 10.5px; letter-spacing: .18em; overflow: hidden; padding: 7px 0; z-index: 6; }
.v-b .ticker div { display: flex; gap: 28px; width: max-content; animation: slide 16s linear infinite; }
.v-b .hero-chart { position: absolute; inset: 0; z-index: 0; }
.v-b .hero-chart::after { content: ""; position: absolute; inset: 0; background: radial-gradient(58% 62% at 32% 46%, #05060a 30%, rgba(5,6,10,.86) 55%, transparent 78%); }
.v-b .hero-chart svg { width: 100%; height: 100%; }
.v-b .line { fill: none; stroke: rgba(217,255,0,.55); stroke-width: 1.8; vector-effect: non-scaling-stroke; stroke-linejoin: round; clip-path: inset(0 100% 0 0); animation: wipe 3s .2s cubic-bezier(.22,1,.36,1) forwards; }
.v-b h1 { font-family: "Inter Tight", sans-serif; font-weight: 700; font-size: clamp(50px, 7.6vw, 108px); line-height: .87; letter-spacing: -.055em; text-transform: uppercase; margin: 0; }
.v-b h1 span { color: #d9ff00; }
.v-b .sub { margin-top: 22px; max-width: 26em; font-size: 15.5px; line-height: 1.5; color: rgba(242,244,248,.6); }
.v-b .row { display: flex; gap: 10px; margin-top: 26px; }
.v-b .solid { background: #d9ff00; color: #05060a; padding: 15px 24px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
.v-b .ghost { border: 1px solid rgba(242,244,248,.28); padding: 14px 22px; font-size: 13px; text-transform: uppercase; letter-spacing: .08em; }
.v-b .stat { position: absolute; right: 40px; bottom: 40px; text-align: right; z-index: 4; }
.v-b .stat b { display: block; font-family: "JetBrains Mono", monospace; font-size: 58px; line-height: 1; color: #d9ff00; letter-spacing: -.04em; }
.v-b .stat span { font-family: "JetBrains Mono", monospace; font-size: 10px; letter-spacing: .2em; color: rgba(242,244,248,.45); }
`;

const makePoints = (seed: number, amp: number, drift: number, count = 52) =>
  Array.from({ length: count }, (_, i) => {
    const y = 55 + Math.sin(i / 3.2 + seed) * amp + Math.sin(i / 1.5 + seed) * (amp / 3.2) - i * drift;
    return `${((i / (count - 1)) * 100).toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");

const YEARS = ["2013", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];
const TICKER = ["BTC 2022 −58%", "SOL 2021 +9,400%", "DOGE 2017 +8,200%", "LUNA 2022 −99%", "PEPE 2023 +4,100%", "NEAR 2021 +1,900%"];

export default function LabPage() {
  return (
    <div className="lab">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="v-a">
        <div className="top">
          <span className="brand">
            <Mark size={22} /> Rewind
          </span>
          <span>Daily run · 02 Dec 2026</span>
          <span>Data by Coingecko API</span>
        </div>

        <div className="wrap2">
          <h1>
                <span className="l1">
                  <span>Prove you can trade.</span>
                </span>
            <span className="l2">
              <span>
                Risk <em>nothing</em>.
              </span>
            </span>
          </h1>

          <div className="grid2">
            <div>
              <p>
                One run a day on real market history. The same tape for everyone, the asset hidden
                until the end. 90 seconds, zero dollars at risk, one score you can&apos;t edit.
              </p>
              <div className="row">
                <span className="solid">Play today&apos;s run →</span>
                <span className="ghost">How it&apos;s scored</span>
              </div>
            </div>

            <div className="paper-card">
              <div className="pc-top">
                <span>Credential</span>
                <span className="pc-tier">Rare</span>
              </div>
              <div className="pc-r">1117</div>
              <div className="pc-h">@wake</div>
              <div className="pc-f">13 runs · #1 · proof on Solana</div>
            </div>
          </div>
        </div>

        <div className="chart">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline className="line" points={makePoints(1, 11, 0.55)} />
            <circle className="dot" cx="100" cy="26" r="1.1" />
          </svg>
        </div>

        <div className="years">
          <div>
            {[...YEARS, ...YEARS].map((y, i) => (
              <span key={i}>{y} ◆</span>
            ))}
          </div>
        </div>
        <div className="tag">A · Paper</div>
      </section>

      <section className="v-b">
        <div className="ticker">
          <div>
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i}>{t} ▸</span>
            ))}
          </div>
        </div>

        <div className="hero-chart">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline className="line" points={makePoints(2.4, 20, -0.4, 60)} />
          </svg>
        </div>

        <div className="wrap2">
          <h1>
            Prove you can
            <br />
            <span>trade.</span>
          </h1>
          <p className="sub">
            90 days of real market history. 90 seconds. One score, measured against a perfect-foresight
            oracle, hashed and anchored on Solana.
          </p>
          <div className="row">
            <span className="solid">Play today</span>
            <span className="ghost">Leaderboard</span>
          </div>
        </div>

        <div className="stat">
          <b>65.9</b>
          <span>Top score today / 100</span>
        </div>
        <div className="tag" style={{ color: "#d9ff00" }}>
          B · Broadcast
        </div>
      </section>
    </div>
  );
}
