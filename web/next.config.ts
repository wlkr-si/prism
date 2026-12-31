import { fileURLToPath } from "node:url"
import type { NextConfig } from "next"

const repository = fileURLToPath(new URL("..", import.meta.url))

const nextConfig: NextConfig = {
  output: "export",
  assetPrefix: "/prism",
  images: { unoptimized: true },
  outputFileTracingRoot: repository,
  turbopack: { root: repository },
}

export default nextConfig
