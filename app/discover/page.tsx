"use client";
import Link from "next/link";
import { useMarkets } from "@/lib/client/useMarkets";
import { MarketLedger } from "@/components/MarketLedger";

export default function Discover() {
  const { rows, loading, error } = useMarkets();
  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Live market ledger · real on-chain reads</div>
          <h1 className="h1">Discover</h1>
          <p className="lead">Every question is an on-chain pm-AMM market. No fabricated volume, no hidden fills.</p>
        </div>
        <Link className="btn btn-outline" href="/proof">See proof</Link>
      </div>
      <MarketLedger rows={rows} loading={loading} error={error} />
    </section>
  );
}
