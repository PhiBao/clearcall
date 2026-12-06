// Seed Clearcall devnet markets + tester swaps. Reads PRIVATE_KEY from env/.env (never printed).
// Devnet test money only. Output: /tmp/opencode/seed-output.json (sigs + PDAs, no secrets).
const fs = require("fs");
const path = require("path");
const { Connection, Keypair, PublicKey, SystemProgram, Transaction } = require("@solana/web3.js");
const { AnchorProvider, Wallet } = require("@anchor-lang/core");
const { PmAmmClient } = require("@pm-amm/sdk");

const RPC = process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com";
const PROGRAM_ID = new PublicKey("GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y");
const USDC_MINT = new PublicKey("3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ");
const FAUCET = "https://pm-amm-devnet.vercel.app/api/faucet";

const A = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function b58decode(s) {
  let bytes = [0];
  for (const ch of s) {
    let v = A.indexOf(ch);
    if (v < 0) throw new Error("bad base58 in PRIVATE_KEY");
    let carry = v;
    for (let i = 0; i < bytes.length; i++) { carry += bytes[i] * 58; bytes[i] = carry & 0xff; carry >>= 8; }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  let z = 0; for (const ch of s) { if (ch === "1") z++; else break; }
  const out = Buffer.alloc(z + bytes.length);
  for (let i = 0; i < z; i++) out[i] = 0;
  for (let i = 0; i < bytes.length; i++) out[z + i] = bytes[bytes.length - 1 - i];
  return out;
}
function loadBuilder() {
  let key = process.env.PRIVATE_KEY;
  if (!key) {
    const envPath = path.join(process.cwd(), ".env");
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = line.match(/^PRIVATE_KEY=(.*)$/);
      if (m) { key = m[1].trim().replace(/^"|"$/g, "").replace(/^'|'$/g, ""); break; }
    }
  }
  if (!key) throw new Error("PRIVATE_KEY not found (env or ./.env)");
  const raw = b58decode(key.trim());
  if (raw.length !== 64) throw new Error("decoded PRIVATE_KEY length " + raw.length);
  return Keypair.fromSecretKey(raw);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function clientFor(kp, conn) {
  return PmAmmClient.fromProvider(new AnchorProvider(conn, new Wallet(kp), { commitment: "confirmed" }), PROGRAM_ID, USDC_MINT);
}
async function fund(conn, kp, label) {
  const pub = kp.publicKey.toBase58();
  try {
    const res = await fetch(FAUCET, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: pub }) });
    const text = await res.text();
    console.log(label, "faucet", res.status, text.slice(0, 120));
  } catch (e) { console.log(label, "faucet error", e.message); }
  await sleep(3000);
  const bal = await conn.getBalance(kp.publicKey);
  console.log(label, "pubkey", pub, "SOL lamports", bal);
  return pub;
}

const MARKETS = [
  { name: "Clearcall seed: SOL above $65 by Dec 7 2026?", durationSecs: 86400, initialPriceBps: 5000, depositUsdc: 50 },
  { name: "Clearcall seed: SOL above $70 by Dec 9 2026?", durationSecs: 172800, initialPriceBps: 5000, depositUsdc: 50 },
  { name: "Clearcall seed: BTC above $100k by Dec 31 2026?", durationSecs: 604800, initialPriceBps: 4000, depositUsdc: 50 },
  { name: "Clearcall seed: first seeded market resolves by Dec 8?", durationSecs: 172800, initialPriceBps: 6000, depositUsdc: 25 },
];

async function main() {
  const conn = new Connection(RPC, "confirmed");
  const builder = loadBuilder();
  const builderPub = await fund(conn, builder, "builder");
  const builderClient = clientFor(builder, conn);
  const seeded = [];
  for (const m of MARKETS) {
    if (Buffer.byteLength(m.name) > 64) throw new Error("name too long: " + m.name);
    const out = await builderClient.send.createMarket(m);
    console.log("created", m.name, out.marketPda, out.signature);
    seeded.push({ ...m, marketId: out.marketId, marketPda: out.marketPda, createSig: out.signature });
  }
  const swaps = [];
  // builder swaps (small, seeded)
  const builderTrades = [
    { i: 0, dir: "usdcToYes", amt: 2_000_000 },
    { i: 1, dir: "usdcToNo", amt: 2_000_000 },
    { i: 2, dir: "usdcToYes", amt: 1_000_000 },
  ];
  for (const t of builderTrades) {
    const sig = await builderClient.send.swap(new PublicKey(seeded[t.i].marketPda), t.dir, t.amt, 0);
    console.log("builder swap", t.i, t.dir, sig);
    swaps.push({ who: "builder", market: seeded[t.i].marketPda, dir: t.dir, sig });
  }
  // 3 fresh tester wallets: real devnet wallets, faucet-funded, one swap each
  for (let n = 0; n < 3; n++) {
    const kp = Keypair.generate();
    // Testers need devnet SOL for fees: builder sends 0.05 SOL, then faucet mints mUSDC.
    try {
      const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: builder.publicKey, toPubkey: kp.publicKey, lamports: 50_000_000 }));
      const fsig = await conn.sendTransaction(tx, [builder]);
      await conn.confirmTransaction(fsig, "confirmed");
      console.log("tester SOL funded", n, fsig);
    } catch (e) { console.log("tester SOL fund failed (honest)", n, e.message); }
    const pub = await fund(conn, kp, "tester" + n);
    const c = clientFor(kp, conn);
    const target = seeded[n % seeded.length];
    const dir = n % 2 === 0 ? "usdcToYes" : "usdcToNo";
    try {
      const sig = await c.send.swap(new PublicKey(target.marketPda), dir, 1_000_000, 0);
      console.log("tester swap", n, pub, target.marketPda, dir, sig);
      swaps.push({ who: pub, market: target.marketPda, dir, sig });
    } catch (e) {
      console.log("tester swap failed (honest)", n, e.message);
    }
    await sleep(1500);
  }
  const output = { builder: builderPub, seeded, swaps, at: new Date().toISOString() };
  fs.mkdirSync("/tmp/opencode", { recursive: true });
  fs.writeFileSync("/tmp/opencode/seed-output.json", JSON.stringify(output, null, 2));
  console.log("SEED-DONE", JSON.stringify({ markets: seeded.length, swaps: swaps.length }));
}
main().catch((e) => { console.error("SEED FAIL", e.message || e); process.exit(1); });
