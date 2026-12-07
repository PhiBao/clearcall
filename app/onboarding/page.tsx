import Link from "next/link";
import { DevWalletCard } from "@/components/DevWalletCard";

export default function Onboarding() {
  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Get started · devnet test funds only</div>
          <h1 className="h1">Start in 90 seconds</h1>
          <p className="lead">No wallet install required. A burner session is created in your browser; it is test-only and never touches real money.</p>
        </div>
        <Link className="btn btn-primary" href="/">Browse markets ↗</Link>
      </div>
      <div className="featured-panel"><div className="featured-grid">
        <div className="card">
          <div className="eyebrow">Three steps</div>
          <ul className="quick-steps">
            <li><span className="step-num num">01</span><span>Use Burner in the header, or connect a wallet. Claim free devnet test funds.</span></li>
            <li><span className="step-num num">02</span><span>Pick YES or NO on a live market. See the exact pm-AMM quote, 2% fee and price impact.</span></li>
            <li><span className="step-num num">03</span><span>Open proof: resolution evidence, on-chain tx and honest limits.</span></li>
          </ul>
        </div>
        <div className="card card-paper">
          <div className="h3">Why Clearcall?</div>
          <p className="muted" style={{ marginTop: 8 }}>A pm-AMM prices the question, anyone can fund the liquidity, and anyone can check who was right. On Solana, cheap and fast. pm-AMM has no oracle and is not audited — we say so, and add transparent resolution.</p>
        </div>
      </div></div>
          <div style={{ marginTop: 16 }}><DevWalletCard /></div>
    </section>
  );
}
