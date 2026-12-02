import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import type { Anchor } from "./types";

const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function decodeBase58(input: string): Uint8Array {
  const bytes: number[] = [0];
  for (const char of input) {
    let carry = ALPHABET.indexOf(char);
    if (carry < 0) throw new Error("invalid base58 character");
    for (let i = 0; i < bytes.length; i++) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let i = 0; i < input.length && input[i] === "1"; i++) bytes.push(0);
  return new Uint8Array(bytes.reverse());
}

export function anchorConfigured(): boolean {
  return Boolean(process.env.SOLANA_SECRET_KEY);
}

export function anchorCluster(): string {
  const rpc = process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com";
  return rpc.includes("devnet") ? "devnet" : rpc.includes("testnet") ? "testnet" : "mainnet-beta";
}

async function sendMemo(hash: string, date: string): Promise<Anchor> {
  const at = new Date().toISOString();
  const secret = process.env.SOLANA_SECRET_KEY;
  if (!secret) {
    return { status: "local", reason: "no signer configured", at };
  }

  const signer = Keypair.fromSecretKey(decodeBase58(secret));
  const rpc = process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com";
  const connection = new Connection(rpc, "confirmed");

  const memo = `rewind:v1:${date}:${hash}`;
  const instruction = new TransactionInstruction({
    programId: MEMO_PROGRAM,
    keys: [{ pubkey: signer.publicKey, isSigner: true, isWritable: false }],
    data: Buffer.from(memo, "utf8"),
  });

  const balance = await connection.getBalance(signer.publicKey);
  if (balance < 10_000) {
    return {
      status: "local",
      reason: "signer wallet is not funded — fund it on devnet to anchor onchain",
      at,
    };
  }

  const transaction = new Transaction().add(instruction);
  transaction.feePayer = signer.publicKey;
  const { blockhash } = await connection.getLatestBlockhash("confirmed");
  transaction.recentBlockhash = blockhash;
  transaction.sign(signer);

  const signature = await connection.sendRawTransaction(transaction.serialize(), {
    skipPreflight: true,
    maxRetries: 3,
  });
  await connection.confirmTransaction(signature, "confirmed");

  return { status: "anchored", signature, cluster: anchorCluster(), at };
}

/**
 * Timestamp a run on Solana with a memo instruction.
 * Never throws and never blocks a submission for more than `timeoutMs`.
 */
export async function anchorRun(hash: string, date: string, timeoutMs = 8_000): Promise<Anchor> {
  const at = new Date().toISOString();
  try {
    const timeout = new Promise<Anchor>((resolve) =>
      setTimeout(() => resolve({ status: "local", reason: "anchor timed out", at }), timeoutMs),
    );
    return await Promise.race([sendMemo(hash, date), timeout]);
  } catch (err) {
    return {
      status: "local",
      reason: err instanceof Error ? err.message : String(err),
      at,
    };
  }
}

export function explorerUrl(signature: string): string {
  const cluster = anchorCluster() === "mainnet-beta" ? "" : `?cluster=${anchorCluster()}`;
  return `https://solscan.io/tx/${signature}${cluster}`;
}
