import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  webpack: (config, { webpack }) => {
    config.resolve = config.resolve ?? {};
    config.resolve.fallback = { ...(config.resolve.fallback ?? {}), fs: false, net: false, tls: false, child_process: false, zlib: false };
    config.plugins = [...(config.plugins ?? []), new webpack.ProvidePlugin({ Buffer: ["buffer", "Buffer"], process: "process/browser" })];
    return config;
  },
  transpilePackages: ["@anchor-lang/core", "@pm-amm/sdk", "@solana/web3.js", "@solana/wallet-adapter-react", "@solana/wallet-adapter-react-ui"],
};

export default nextConfig;
