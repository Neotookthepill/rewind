#!/usr/bin/env node
/**
 * Seed the local database with believable demo players and history.
 * Usage: node scripts/seed-demo.mjs [baseUrl] [days]
 */
const base = process.argv[2] || "http://127.0.0.1:4317";
const DAYS = Number(process.argv[3] || 14);

const today = new Date().toISOString().slice(0, 10);
const shift = (date, days) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

function optimalDecisions(prices) {
  const N = prices.length;
  const FEE = 0.001;
  const cash = new Array(N).fill(0);
  const long = new Array(N).fill(0);
  const fc = new Array(N).fill(0);
  const fl = new Array(N).fill(0);
  cash[0] = 1;
  long[0] = 1 - FEE;
  for (let i = 0; i < N - 1; i++) {
    const r = prices[i + 1] / prices[i];
    const ll = long[i] * r;
    const cl = cash[i] * (1 - FEE) * r;
    if (ll >= cl) { long[i + 1] = ll; fl[i + 1] = 1; } else { long[i + 1] = cl; fl[i + 1] = 0; }
    const cc = cash[i];
    const lc = long[i] * (1 - FEE);
    if (cc >= lc) { cash[i + 1] = cc; fc[i + 1] = 0; } else { cash[i + 1] = lc; fc[i + 1] = 1; }
  }
  let state = long[N - 1] >= cash[N - 1] ? 1 : 0;
  const out = new Array(N - 1).fill(0);
  for (let i = N - 1; i >= 1; i--) {
    out[i - 1] = state;
    state = state === 1 ? fl[i] : fc[i];
  }
  return out;
}

const degraded = (oracle, k) => {
  const out = [...oracle];
  const idx = new Set();
  while (idx.size < Math.min(k, out.length - 2)) idx.add(1 + Math.floor(Math.random() * (out.length - 2)));
  for (const i of idx) out[i] = out[i] === 1 ? 0 : 1;
  return out;
};

const momentum = (closes, n, lookback = 6) => {
  const out = [];
  for (let i = 0; i < n; i++) out.push(closes[i + 1] > closes[Math.max(0, i - lookback)] ? 1 : 0);
  return out;
};

const maCross = (closes, n, fast = 7, slow = 25) => {
  const out = [];
  const avg = (end, len) => {
    const from = Math.max(0, end - len + 1);
    let sum = 0;
    for (let i = from; i <= end; i++) sum += closes[i];
    return sum / (end - from + 1);
  };
  for (let i = 0; i < n; i++) out.push(avg(i, fast) > avg(i, slow) ? 1 : 0);
  return out;
};

const trendStop = (closes, n, ma = 10, stop = 0.9) => {
  const out = [];
  let pos = 0;
  let peak = closes[0];
  for (let i = 0; i < n; i++) {
    const from = Math.max(0, i - ma + 1);
    let sum = 0;
    for (let j = from; j <= i; j++) sum += closes[j];
    const mean = sum / (i - from + 1);
    if (pos === 1 && closes[i] < peak * stop) pos = 0;
    if (pos === 0 && closes[i] > mean) { pos = 1; peak = closes[i]; }
    if (pos === 1) peak = Math.max(peak, closes[i]);
    out.push(pos);
  }
  return out;
};

const noise = (n, switches) => {
  const out = new Array(n).fill(0);
  let pos = Math.random() > 0.5 ? 1 : 0;
  for (let i = 0; i < n; i++) {
    if (Math.random() < switches / n) pos = 1 - pos;
    out[i] = pos;
  }
  return out;
};

const players = [
  { handle: "wake", style: "discretionary", flips: 16 },
  { handle: "kelly", style: "ma", fast: 3, slow: 12 },
  { handle: "anon9g9", style: "momentum", lookback: 8 },
  { handle: "mistertape", style: "momentum", lookback: 4 },
  { handle: "vanta", style: "ma", fast: 10, slow: 40 },
  { handle: "chartgoblin", style: "noise" },
  { handle: "satoshi_jr", style: "hold" },
  { handle: "zeroedge", style: "contrarian", lookback: 5 },
  { handle: "turtletrader", style: "trendstop" },
];

let total = 0;
for (let d = DAYS - 1; d >= 0; d--) {
  const date = shift(today, -d);
  let ch;
  try {
    const res = await fetch(`${base}/api/challenge?date=${date}`);
    if (!res.ok) throw new Error(String(res.status));
    ch = await res.json();
  } catch (err) {
    console.log(`${date}: no challenge (${err.message})`);
    continue;
  }

  const closes = ch.candles;
  const n = closes.length - 1;
  const oracle = optimalDecisions(closes);

  for (const player of players) {
    // deterministic attendance: each player skips some days
    const skip = (d * 7 + player.handle.length) % 13 === 0;
    if (skip) continue;

    let decisions;
    if (player.style === "hold") decisions = new Array(n).fill(1);
    else if (player.style === "noise") decisions = noise(n, 12);
    else if (player.style === "momentum") decisions = momentum(closes, n, player.lookback ?? 6);
    else if (player.style === "contrarian") decisions = momentum(closes, n, player.lookback ?? 6).map((v) => 1 - v);
    else if (player.style === "trendstop") decisions = trendStop(closes, n);
    else if (player.style === "discretionary") decisions = degraded(oracle, player.flips ?? 16);
    else decisions = maCross(closes, n, player.fast, player.slow);

    const res = await fetch(`${base}/api/run`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ handle: player.handle, date, decisions }),
    });
    const data = await res.json();
    if (!res.ok) { console.log(`${date} ${player.handle}: ${data.error}`); continue; }
    total++;
    if (d === 0) {
      console.log(
        `${player.handle.padEnd(12)} today ${data.run.score.toFixed(1).padStart(5)}  rating ${data.player.ratingAfter}  ${data.player.tier.label}  streak ${data.player.streak}`,
      );
    }
  }
}
console.log(`\nseeded ${total} runs across ${DAYS} days`);
