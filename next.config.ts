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
      // The wire, / and its tabs shared as /?view=<tab>, is served from
      // /wire/[view], which is cached after its first request. A page at /
      // read the query, so every visit was a fresh server render. A static
      // page at / would render during the build instead, and its backend
      // calls pushed the sitemap past its timeout and failed a deploy.
      // src/lib/wire-views.test.ts keeps this list in step with WIRE_VIEWS.
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "query", key: "view", value: "(?<view>latest|most-read|topics)" }],
          destination: "/wire/:view",
        },
        { source: "/", destination: "/wire/trending" },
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
