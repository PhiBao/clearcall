import { SignerBar } from "@/components/SignerBar";
export default function Onboarding() {
  return (
    <section>
      <h1 className="text-3xl font-bold">Start in 60 seconds</h1>
      <ol className="muted" style={{ marginTop: 12, lineHeight: 1.8, maxWidth: 60 + "ch" }}>
        <li>1. Use a <strong>test-only burner</strong> (no wallet install) or connect a Solana wallet.</li>
        <li>2. On <strong>devnet</strong>, claim <strong>free test funds</strong> (PREDICT faucet: 1000 mUSDC + SOL). No real funds.</li>
        <li>3. <a href="/discover">Trade a market</a> or <a href="/create">create one</a>, then check <a href="/proof">on-chain proof</a>. First trade under 90 seconds.</li>
      </ol>
      <div style={{ marginTop: 20 }}><SignerBar /></div>
      <p className="text-xs muted" style={{ maxWidth: 60 + "ch" }}>What&apos;s Solana + pm-AMM? Solana is a fast, cheap chain; pm-AMM is an open prediction-market automated market maker. pm-AMM has <strong>no oracle</strong> and <strong>not audited</strong>; Clearcall adds transparent + optional verifiable resolution. Devnet only for the judge path.</p>
    </section>
  );
}
