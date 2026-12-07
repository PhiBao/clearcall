"use client";
import Link from "next/link";
import { useMarkets } from "@/lib/client/useMarkets";
import { FeaturedMarket } from "@/components/FeaturedMarket";
import { MarketLedger } from "@/components/MarketLedger";

export default function Home() {
  const { rows, loading, error } = useMarkets();
  return (
    <section aria-labelledby="markets-heading">
      <div className="page-header">
        <div>
          <div className="eyebrow">PREDICT pm-AMM · Solana devnet</div>
          <h1 className="h1" id="markets-heading">Verifiable prediction markets</h1>
          <p className="lead">Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right.</p>
        </div>
        <Link className="btn btn-primary" href="/create">Create a market ↗</Link>
      </div>
      <FeaturedMarket rows={rows} loading={loading} error={error} />
      <MarketLedger rows={rows} loading={loading} error={error} />
    </section>
  );
}
