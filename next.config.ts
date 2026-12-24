import type { NextConfig } from "next";
import "./src/env/server";
import "./src/env/client";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
