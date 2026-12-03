import fs from "node:fs/promises";
import path from "node:path";
import type { DB } from "./types";
import seed from "@/data/db.seed.json";

const READ_ONLY_HOST =
  Boolean(process.env.NETLIFY) || Boolean(process.env.VERCEL) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
const RUNTIME_DIR = READ_ONLY_HOST ? "/tmp" : path.join(process.cwd(), "data");
const DB_PATH = path.join(RUNTIME_DIR, "db.json");
const SEED_PATH = path.join(process.cwd(), "data", "db.seed.json");

const BLOB_STORE = "rewind";
const BLOB_KEY = "db";

const empty = (): DB => ({ runs: {}, players: {} });

const normalize = (value: Partial<DB> | null | undefined): DB => ({
  runs: value?.runs ?? {},
  players: value?.players ?? {},
});

/** The bundled seed, so a cold deploy still has a populated wall. */
function seedDB(): DB {
  return normalize(seed as Partial<DB>);
}

let queue: Promise<unknown> = Promise.resolve();

type BlobStore = { get: (k: string, o: { type: "json" }) => Promise<unknown>; setJSON: (k: string, v: unknown) => Promise<void> };

let blobStorePromise: Promise<BlobStore | null> | null = null;

async function blobs(): Promise<BlobStore | null> {
  if (!READ_ONLY_HOST) return null;
  if (!blobStorePromise) {
    blobStorePromise = import("@netlify/blobs")
      .then((mod) => mod.getStore({ name: BLOB_STORE, consistency: "strong" }) as unknown as BlobStore)
      .catch(() => null);
  }
  return blobStorePromise;
}

export async function readDB(): Promise<DB> {
  const store = await blobs();
  if (store) {
    try {
      const data = (await store.get(BLOB_KEY, { type: "json" })) as Partial<DB> | null;
      if (data) return normalize(data);
      const seeded = seedDB();
      await store.setJSON(BLOB_KEY, seeded);
      return seeded;
    } catch {
      // fall through to the filesystem
    }
  }

  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return normalize(JSON.parse(raw) as Partial<DB>);
  } catch {
    try {
      const fromFile = normalize(JSON.parse(await fs.readFile(SEED_PATH, "utf8")) as Partial<DB>);
      await fs.mkdir(RUNTIME_DIR, { recursive: true });
      await fs.writeFile(DB_PATH, JSON.stringify(fromFile));
      return fromFile;
    } catch {
      return empty();
    }
  }
}

async function writeDB(db: DB): Promise<void> {
  const store = await blobs();
  if (store) {
    try {
      await store.setJSON(BLOB_KEY, db);
      return;
    } catch {
      // fall through
    }
  }
  await fs.mkdir(RUNTIME_DIR, { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db));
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
