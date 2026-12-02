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
const KEY = process.env.COINGECKO_API_KEY || "";
const BASE = KEY ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
const HEADERS = KEY ? { "x-cg-pro-api-key": KEY } : {};

const files = (await fs.readdir(path.join(DATA, "history"))).filter((f) => f.endsWith(".json"));
const ids = files.map((f) => f.replace(/\.json$/, "")).sort();
console.log("ids:", ids.length);

const res = await fetch(`${BASE}/coins/markets?vs_currency=usd&per_page=250&page=1&ids=${ids.join(",")}`, {
  headers: { accept: "application/json", ...HEADERS },
});
if (!res.ok) { console.error("HTTP", res.status); process.exit(1); }
const markets = await res.json();
const assets = markets.map((m) => ({ id: m.id, symbol: m.symbol, name: m.name, rank: m.market_cap_rank, image: m.image }));
await fs.writeFile(path.join(DATA, "meta.json"), JSON.stringify({ fetchedAt: new Date().toISOString(), assets }, null, 1));
console.log("wrote", assets.length, "rows");
