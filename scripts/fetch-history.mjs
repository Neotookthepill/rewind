import fs0 from "node:fs";
// Load .env.local so `pnpm fetch` picks up the Analyst key without exporting it.
try {
  for (const line of fs0.readFileSync(".env.local", "utf8").split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim();
  }
} catch {}
#!/usr/bin/env node
/**
 * Prefetch daily price history from CoinGecko into data/history/{id}.json
 *
 * Without a key  -> public API, last 365 days.
 * With a key     -> pro API, full history where available (`days=max`).
 *
 * Usage:
 *   COINGECKO_API_KEY=cg_xxx node scripts/fetch-history.mjs
 *   COINGECKO_DEMO_KEY=CG-xxx node scripts/fetch-history.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");
const HISTORY = path.join(DATA, "history");

const KEY = process.env.COINGECKO_API_KEY || "";
const DEMO_KEY = process.env.COINGECKO_DEMO_KEY || "";
const BASE = KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const HEADERS = KEY
  ? { "x-cg-pro-api-key": KEY }
  : DEMO_KEY
    ? { "x-cg-demo-api-key": DEMO_KEY }
    : {};

const DAYS = KEY ? "max" : "365";
const MIN_POINTS = 200;
const SLEEP_MS = KEY ? 1200 : 2200;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, attempt = 0) {
  const res = await fetch(url, { headers: { accept: "application/json", ...HEADERS } });
  if (res.status === 429) {
    if (attempt >= 4) throw new Error("rate limited (429) after retries");
    const wait = 8000 * Math.pow(2, attempt);
    process.stdout.write(`  rate limited, waiting ${wait / 1000}s\n`);
    await sleep(wait);
    return get(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function main() {
  await fs.mkdir(HISTORY, { recursive: true });
  const universe = JSON.parse(await fs.readFile(path.join(DATA, "universe.json"), "utf8"));
  const assets = universe.assets;

  console.log(`source=${BASE} days=${DAYS} assets=${assets.length}`);

  const meta = [];
  const ok = [];
  for (const [i, a] of assets.entries()) {
    const label = `[${i + 1}/${assets.length}] ${a.id}`;
    try {
      const raw = await get(
        `${BASE}/coins/${a.id}/market_chart?vs_currency=usd&days=${DAYS}&interval=daily`,
      );
      const prices = (raw.prices || []).filter(
        (p) => Array.isArray(p) && p.length === 2 && Number.isFinite(p[1]) && p[1] > 0,
      );
      if (prices.length < MIN_POINTS) {
        console.log(`${label}: skipped (${prices.length} points)`);
        await sleep(SLEEP_MS);
        continue;
      }
      const payload = {
        id: a.id,
        category: a.category,
        source: KEY ? "coingecko-pro" : "coingecko-public",
        fetchedAt: new Date().toISOString(),
        days: DAYS,
        points: prices.map(([t, p]) => [Math.round(t / 1000), Number(p.toFixed(8))]),
      };
      await fs.writeFile(path.join(HISTORY, `${a.id}.json`), JSON.stringify(payload));
      ok.push(a.id);
      console.log(`${label}: ok ${prices.length} points`);
    } catch (err) {
      console.log(`${label}: FAILED ${err.message}`);
    }
    await sleep(SLEEP_MS);
  }

  // Metadata (names, symbols, logos) — one call for every id.
  try {
    const ids = ok.join(",");
    const markets = await get(
      `${BASE}/coins/markets?vs_currency=usd&per_page=250&page=1&ids=${ids}`,
    );
    for (const m of markets) meta.push({
      id: m.id,
      symbol: m.symbol,
      name: m.name,
      rank: m.market_cap_rank,
      image: m.image,
    });
  } catch (err) {
    console.log(`metadata FAILED: ${err.message}`);
  }

  await fs.writeFile(
    path.join(DATA, "meta.json"),
    JSON.stringify({ fetchedAt: new Date().toISOString(), assets: meta }, null, 1),
  );

  console.log(`\ndone: ${ok.length}/${assets.length} assets, ${meta.length} metadata rows`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
