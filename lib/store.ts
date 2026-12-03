import fs from "node:fs/promises";
import path from "node:path";
import type { DB } from "./types";

const READ_ONLY_HOST =
  Boolean(process.env.NETLIFY) || Boolean(process.env.VERCEL) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
const RUNTIME_DIR = READ_ONLY_HOST ? "/tmp" : path.join(process.cwd(), "data");
const DB_PATH = path.join(RUNTIME_DIR, "db.json");
const SEED_PATH = path.join(process.cwd(), "data", "db.seed.json");

const empty = (): DB => ({ runs: {}, players: {} });

let queue: Promise<unknown> = Promise.resolve();

export async function readDB(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as DB;
    return { runs: parsed.runs ?? {}, players: parsed.players ?? {} };
  } catch {
    // First read on a read-only host (or a fresh clone): start from the seed.
    try {
      const seed = JSON.parse(await fs.readFile(SEED_PATH, "utf8")) as DB;
      const db = { runs: seed.runs ?? {}, players: seed.players ?? {} };
      await fs.mkdir(RUNTIME_DIR, { recursive: true });
      await fs.writeFile(DB_PATH, JSON.stringify(db));
      return db;
    } catch {
      return empty();
    }
  }
}

async function writeDB(db: DB): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 1));
  await fs.rename(tmp, DB_PATH);
}

/** Serialised read-modify-write so concurrent submissions never clobber each other. */
export function withDB<T>(fn: (db: DB) => Promise<T> | T): Promise<T> {
  const task = queue.then(async () => {
    const db = await readDB();
    const result = await fn(db);
    await writeDB(db);
    return result;
  });
  queue = task.catch(() => undefined);
  return task;
}
