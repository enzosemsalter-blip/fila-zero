import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/**": ["./database/fila-zero.db"],
  },
};

export default nextConfig;
