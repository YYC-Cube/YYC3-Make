import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone" as const,
  // Make monorepo：portal 引用 workspace 包，需要 transpile
  transpilePackages: ["@yyc3-make/pipeline"],
}

export default nextConfig
