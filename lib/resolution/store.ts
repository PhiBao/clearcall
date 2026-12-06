export interface SavedResolution {
  market: string;
  side: "yes" | "no";
  evidence: string;
  tx: string;
  resolver: string;
  at: number;
}

const KEY = "clearcall.resolutions.v1";

function readAll(): SavedResolution[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedResolution[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResolutionRecord(rec: SavedResolution): SavedResolution[] {
  if (typeof window === "undefined") return [];
  const all = readAll().filter((r) => !(r.market === rec.market && r.tx === rec.tx));
  const next = [rec, ...all].slice(0, 50);
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full/blocked: record still shown in-session */ }
  return next;
}

export function listResolutionRecords(): SavedResolution[] {
  return readAll();
}

export function findResolutionRecord(market: string): SavedResolution | null {
  return readAll().find((r) => r.market === market) ?? null;
}
