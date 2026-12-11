import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  async rewrites() {
    return {
      // The wire's tabs are shared as /?view=<tab>. Serving them from their
      // own route keeps / cacheable; reading the query on / made every visit
      // a fresh server render. src/lib/wire-views.test.ts keeps this list in
      // step with WIRE_VIEWS.
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "query", key: "view", value: "(?<view>latest|most-read|topics)" }],
          destination: "/wire/:view",
        },
      ],
      afterFiles: [
        {
          source: "/research/agentic-evals",
          destination: "/research/agentic-evals/index.html",
        },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
