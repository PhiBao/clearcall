import { defineConfig } from "vitest/config";
import path from "path";
export default defineConfig({
  test: { environment: "node", server: { deps: { inline: ["@anchor-lang/core", "@pm-amm/sdk", "@solana/web3.js", "@solana/spl-token"] } }, deps: { interopDefault: true } as any },
  resolve: { alias: { "@": path.resolve(__dirname, ".") }, conditions: ["node", "import", "module", "default"] },
});
