export default async function TrackRecord() {
  return (
    <section>
      <h1 className="text-3xl font-bold">Track record</h1>
      <p className="muted text-sm" style={{ maxWidth: 60 + "ch" }}>Verifiable accuracy + retained LP, read from chain — not a marketing dashboard. Per-user accuracy scoring (`winningSide` vs your position; reproducible) + LP retained + sharing land in T12. We never invent scores.</p>
      <div className="card" style={{ marginTop: 16 }}>
        <p className="muted text-sm">Connect/use a burner to see your on-chain activity. Accuracy = your side vs `winningSide`, verifiable on explorer. LP = retained shares + `claimLpResiduals` + protocol/creator fee share (2% split 50/50). No fake retention.</p>
        <a className="btn btn-ghost" href="/proof" style={{ marginTop: 12 }}>See proof</a>
      </div>
    </section>
  );
}
