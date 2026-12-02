import fs0 from "node:fs";
// Load .env.local so `pnpm fetch` picks up the Analyst key without exporting it.
try {
  for (const line of fs0.readFileSync(".env.local", "utf8").split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim();
  }
} catch {}
import fs from "node:fs/promises";
import path from "node:path";

const DATA = path.resolve(process.cwd(), "data");
const HISTORY = path.join(DATA, "history");
const KEY = process.env.COINGECKO_API_KEY || "";
const BASE = KEY ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
const HEADERS = KEY ? { "x-cg-pro-api-key": KEY } : {};
const DAYS = KEY ? "max" : "365";

const targets = [
  ["dogecoin", "Meme"], ["bonk", "Meme"], ["dogwifcoin", "Meme"],
  ["fetch-ai", "AI"], ["bittensor", "AI"], ["render-token", "AI"],
  ["chainlink", "Infra"], ["the-graph", "Infra"], ["filecoin", "Infra"], ["internet-computer", "Infra"],
  ["pyth-network", "Infra"], ["ondo-finance", "RWA"], ["lido-dao", "DeFi"], ["ethena", "DeFi"],
  ["jupiter-exchange-solana", "DeFi"], ["raydium", "DeFi"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, attempt = 0) {
  const res = await fetch(url, { headers: { accept: "application/json", ...HEADERS } });
  if (res.status === 429) {
    if (attempt >= 5) throw new Error("429 after retries");
    const wait = 10000 * Math.pow(1.8, attempt);
    console.log(`  rate limited, wait ${Math.round(wait / 1000)}s`);
    await sleep(wait);
    return get(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

for (const [id, category] of targets) {
  const file = path.join(HISTORY, `${id}.json`);
  try { await fs.access(file); console.log(`${id}: already there`); continue; } catch {}
  try {
    const raw = await get(`${BASE}/coins/${id}/market_chart?vs_currency=usd&days=${DAYS}&interval=daily`);
    const prices = (raw.prices || []).filter((p) => Array.isArray(p) && Number.isFinite(p[1]) && p[1] > 0);
    if (prices.length < 200) { console.log(`${id}: skip (${prices.length})`); await sleep(5000); continue; }
    await fs.writeFile(file, JSON.stringify({
      id, category, source: KEY ? "coingecko-pro" : "coingecko-public",
      fetchedAt: new Date().toISOString(), days: DAYS,
      points: prices.map(([t, p]) => [Math.round(t / 1000), Number(p.toFixed(8))]),
    }));
    console.log(`${id}: ok ${prices.length}`);
  } catch (e) { console.log(`${id}: FAILED ${e.message}`); }
  await sleep(6000);
}
console.log("done");
