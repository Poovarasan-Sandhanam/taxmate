import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Both stop `next dev` from writing web/AGENTS.md. Our rules are in the root AGENTS.md.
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
