import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Both stop `next dev` from writing its own AGENTS.md. Our rules are in CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
