/** Human remaining-time label. Never renders a misleading "0h left" for sub-hour markets. */
export function remainingLabel(endTs: number, nowSec = Math.floor(Date.now() / 1000)): string {
  const s = endTs - nowSec;
  if (s <= 0) return "expired";
  if (s < 60) return `${s}s left`;
  if (s < 3600) return `${Math.floor(s / 60)}m left`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m left`;
  return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h left`;
}

export function isPastEnd(endTs: number, nowSec = Math.floor(Date.now() / 1000)): boolean {
  return endTs > 0 && endTs <= nowSec;
}
