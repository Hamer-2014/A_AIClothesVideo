import type { NextConfig } from "next";

import { resolveTurbopackRoot } from "./src/lib/workspace/turbopack-root";

const nextConfig: NextConfig = {
  output: process.env.NEXT_STANDALONE === "1" ? "standalone" : undefined,
  turbopack: {
    root: resolveTurbopackRoot(__dirname),
  },
};

export default nextConfig;
