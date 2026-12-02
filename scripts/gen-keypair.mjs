import { Keypair, Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";
import bs58 from "bs58";
import fs from "node:fs/promises";

const rpc = process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com";
const kp = Keypair.generate();
const secret = bs58.encode(kp.secretKey);

console.log("pubkey:", kp.publicKey.toBase58());
console.log("secret:", secret);

const env = `SOLANA_RPC_URL=${rpc}\nSOLANA_SECRET_KEY=${secret}\n`;
await fs.writeFile(".env.local", env, { flag: "a" });
console.log("appended to .env.local");

try {
  const connection = new Connection(rpc, "confirmed");
  const sig = await connection.requestAirdrop(kp.publicKey, LAMPORTS_PER_SOL / 2);
  await connection.confirmTransaction(sig, "confirmed");
  const balance = await connection.getBalance(kp.publicKey);
  console.log(`airdrop ok: ${balance / LAMPORTS_PER_SOL} SOL`);
} catch (err) {
  console.log("airdrop failed (faucet rate limit?):", err.message);
}
