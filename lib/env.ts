/**
 * Runtime env lookup that survives Next/Webpack build-time inlining.
 *
 * Empirically (2026-12-07), literal `process.env.NAME` reads in server bundles
 * are replaced with build-time values (undefined for secrets added later), and
 * even `process.env[name]` reads a replaced build-time object. Reading through
 * a globalThis alias keeps a true runtime lookup on Vercel/Fly/local Node.
 * Server-only: never use for NEXT_PUBLIC_* client values.
 */
export function serverEnv(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name];
}
export function serverEnvBool(name: string): boolean {
  return serverEnv(name) === "true";
}
