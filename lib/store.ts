import fs from "node:fs/promises";
import path from "node:path";
import type { DB } from "./types";
import seed from "@/data/db.seed.json";

const READ_ONLY_HOST =
  Boolean(process.env.NETLIFY) || Boolean(process.env.VERCEL) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
/** Netlify only injects this when the Blobs runtime is actually wired up. */
const HAS_BLOBS = Boolean(process.env.NETLIFY_BLOBS_CONTEXT);
const RUNTIME_DIR = READ_ONLY_HOST ? "/tmp" : path.join(process.cwd(), "data");
const DB_PATH = path.join(RUNTIME_DIR, "db.json");
const SEED_PATH = path.join(process.cwd(), "data", "db.seed.json");

const BLOB_STORE = "rewind";
const BLOB_KEY = "db";

const empty = (): DB => ({ runs: {}, players: {}, bets: {}, ranked: {} });

const normalize = (value: Partial<DB> | null | undefined): DB => ({
  runs: value?.runs ?? {},
  players: value?.players ?? {},
  bets: value?.bets ?? {},
  ranked: value?.ranked ?? {},
});

/** The bundled seed, so a cold deploy still has a populated wall. */
function seedDB(): DB {
  return normalize(seed as Partial<DB>);
}

let queue: Promise<unknown> = Promise.resolve();

type BlobStore = { get: (k: string, o: { type: "json" }) => Promise<unknown>; setJSON: (k: string, v: unknown) => Promise<void> };

let blobStorePromise: Promise<BlobStore | typeof TIMEOUT | null> | null = null;
let blobsBroken = false;

const TIMEOUT = Symbol("timeout");

/** Never let a storage backend hang a request: fail fast and fall back. */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | typeof TIMEOUT> {
  return Promise.race<T | typeof TIMEOUT>([
    p.catch(() => TIMEOUT),
    new Promise<typeof TIMEOUT>((resolve) => setTimeout(() => resolve(TIMEOUT), ms)),
  ]);
}

async function blobs(): Promise<BlobStore | null> {
  if (!HAS_BLOBS || blobsBroken) return null;
  if (!blobStorePromise) {
    blobStorePromise = withTimeout(
      import("@netlify/blobs").then(
        (mod) => mod.getStore({ name: BLOB_STORE, consistency: "strong" }) as unknown as BlobStore,
      ),
      2000,
    );
  }
  const store = await blobStorePromise;
  if (!store || store === TIMEOUT) {
    blobsBroken = true;
    blobStorePromise = null;
    return null;
  }
  return store as BlobStore;
}

export async function readDB(): Promise<DB> {
  const store = await blobs();
  if (store) {
    const data = await withTimeout(
      store.get(BLOB_KEY, { type: "json" }) as Promise<Partial<DB> | null>,
      2000,
    );
    if (data === TIMEOUT) {
      blobsBroken = true;
    } else if (data) {
      return normalize(data);
    } else {
      const seeded = seedDB();
      await withTimeout(store.setJSON(BLOB_KEY, seeded) as Promise<void>, 2000);
      return seeded;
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
    const ok = await withTimeout(store.setJSON(BLOB_KEY, db) as Promise<void>, 2000);
    if (ok !== TIMEOUT) return;
    blobsBroken = true;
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
