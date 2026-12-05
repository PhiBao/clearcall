export default async function TrackRecord() {
  return (
    <section>
      <div className="page-header"><div><div className="eyebrow">Proof &amp; accuracy</div><h1 className="h1">Track record</h1><p className="lead">Verifiable accuracy + retained LP, read from chain — not a marketing dashboard. Per-user accuracy scoring (`winningSide` vs your position; reproducible) + LP retained + sharing land in T12. We never invent scores.</p></div></div>
      <div className="stat-strip" style={{ marginTop: 16 }}><div className="stat-cell"><div className="stat-label">Markets resolved</div><div className="stat-value num">on-chain</div></div><div className="stat-cell"><div className="stat-label">Accuracy</div><div className="stat-value num">verifiable</div></div><div className="stat-cell"><div className="stat-label">LP retained</div><div className="stat-value num">on-chain</div></div><div className="stat-cell"><div className="stat-label">Volume</div><div className="stat-value num">not invented</div></div></div>
      <div className="card" style={{ marginTop: 16 }}>
        <p className="muted text-sm">Connect/use a burner to see your on-chain activity. Accuracy = your side vs `winningSide`, verifiable on explorer. LP = retained shares + `claimLpResiduals` + protocol/creator fee share (2% split 50/50). No fake retention.</p>
        <a className="btn btn-ghost" href="/proof" style={{ marginTop: 12 }}>See proof</a>
      </div>
    </section>
  );
}
