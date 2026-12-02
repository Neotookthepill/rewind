import fs from "node:fs/promises";
import path from "node:path";
import type { DB } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const empty = (): DB => ({ runs: {}, players: {} });

let queue: Promise<unknown> = Promise.resolve();

export async function readDB(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as DB;
    return { runs: parsed.runs ?? {}, players: parsed.players ?? {} };
  } catch {
    return empty();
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
