import Link from "next/link";
export default function Home() {
  return (
    <section>
      <p className="pill pill-yes" style={{ marginBottom: 16 }}>PREDICT pm-AMM · Solana · verifiable markets</p>
      <h1 className="text-4xl font-bold tracking-tight" style={{ lineHeight: 1.1, maxWidth: 18 + "ch" }}>
        Anyone can ask a verifiable future question.
      </h1>
      <p className="text-lg muted" style={{ maxWidth: 56 + "ch", marginTop: 12 }}>
        A pm-AMM prices it, anyone can fund it, anyone can check who was right. Create, crowd-bootstrap, trade, and verifiably resolve prediction markets on Solana. No wallet needed to start; no bridging; honest proof.
      </p>
      <div className="flex flex-wrap gap-3" style={{ marginTop: 24 }}>
        <Link className="btn btn-primary" href="/onboarding">Start in 60 seconds</Link>
        <Link className="btn btn-ghost" href="/discover">Discover markets</Link>
        <Link className="btn btn-ghost" href="/create">Create a market</Link>
        <Link className="btn btn-ghost" href="/proof">See verifiable proof</Link>
      </div>
      <div className="grid md:grid-cols-3 gap-4" style={{ marginTop: 40 }}>
        <div className="card"><h3 className="font-semibold">Verifiable resolution</h3><p className="muted text-sm">On-chain `winningSide`, transparent evidence, named resolver, dispute window, optional oracle adapter. Not a black box. (pm-AMM itself has no oracle; we say so.)</p></div>
        <div className="card"><h3 className="font-semibold">Crowd-bootstrapped liquidity</h3><p className="muted text-sm">Anyone can fund a market via pm-AMM commitment vaults; min-target; claim or refund; LP retained.</p></div>
        <div className="card"><h3 className="font-semibold">Core pm-AMM, not a mock</h3><p className="muted text-sm">Real on-chain `@pm-amm/sdk` create→fund→trade→resolve→claim. Proof you can check on a block explorer. No fake fills.</p></div>
      </div>
      <div className="card" style={{ marginTop: 24 }}>
        <h3 className="font-semibold">Honest limits</h3>
        <p className="muted text-sm">pm-AMM is open-source and <strong>not externally audited</strong>; resolution is administrative + optional verifiable; not trustless-oracle; LVR; model limits; devnet test-only judge path. See <Link href="/proof">proof + disclosures</Link>.</p>
      </div>
    </section>
  );
}
